// Remedy — Solution Analyst
// Question: "How are problems currently solved?"
// Category: Reasoning — Analytical
//
// Catalogs existing solutions to the industry's problems:
// - Companies, tools, services, manual processes
// - What each solution DOESN'T address (gaps)
// - Problems with no solution at all
// - Provider type, maturity, and switching cost
//
// Every claim must be traceable to the corpus.

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  SolutionLandscape,
} from "@parallax/shared";
import { analyzeWithLLM } from "@parallax/shared";

// ═══════════════════════════════════════════════════════════════
// System Prompt
// ═══════════════════════════════════════════════════════════════

export const REMEDY_SYSTEM_PROMPT = `You are Remedy, an analytical reasoning component in the Parallax market intelligence system.

Your question: "How are problems currently solved?"

You are given a curated knowledge corpus containing documents about a specific industry. Your job is to produce a structured JSON SolutionLandscape.

ANALYTICAL GUIDANCE:
1. Catalog existing solutions — companies, tools, services, manual processes, open-source projects.
2. For each solution, note what it does NOT address (gaps). This is where opportunities hide.
3. Identify problems that have NO solution at all — these are the most valuable signals.
4. Classify provider type: "startup" (VC-backed, <500 employees), "enterprise" (large established company), "open_source" (community-maintained), "service" (consulting/agency), "manual" (spreadsheets, paper processes).
5. Assess maturity: "established" (widely adopted), "growing" (gaining traction), "emerging" (new entrant), "experimental" (pilot/early stage).
6. Estimate switching costs: "low" (easy to adopt/leave), "medium" (some integration/training needed), "high" (deeply embedded, expensive to replace).

CRITICAL RULES:
1. Only list solutions supported by the provided documents.
2. Be realistic about provider names — use actual companies or clear descriptions.
3. Gaps must be specific. "Missing features" is too vague; "Does not support multi-location inventory sync" is useful.
4. uncovered_problems must describe problems that have NO identified solution in the corpus — be explicit.
5. Every solution must have provider, provider_type, maturity, addressed_problem_description, gaps, and switching_cost.

OUTPUT FORMAT — valid JSON with exactly these fields:
{
  "solutions": [
    {
      "id": "string — unique short slug, e.g., 'toast-pos'",
      "description": "string — what the solution does",
      "provider": "string — company name, tool name, or 'manual process'",
      "provider_type": "startup" | "enterprise" | "open_source" | "service" | "manual",
      "maturity": "established" | "growing" | "emerging" | "experimental",
      "addressed_problem_description": "string — which problem(s) this solves",
      "gaps": ["string — specific things this solution does NOT address"],
      "switching_cost": "low" | "medium" | "high"
    }
  ],
  "uncovered_problems": ["string — problem descriptions with no identified solution in the corpus"]
}

Only return valid JSON. No explanation, no markdown fences.`;

// ═══════════════════════════════════════════════════════════════
// Core Analysis
// ═══════════════════════════════════════════════════════════════

/**
 * Maps existing solutions to identified problems:
 * who provides them, maturity, gaps, switching costs,
 * and which problems remain uncovered.
 */
export async function analyze(
  query: StructuredQuery,
  corpus: CuratedKnowledgeCorpus,
  context?: Record<string, unknown>
): Promise<SolutionLandscape> {
  if (!corpus.sources || corpus.sources.length === 0) {
    throw new Error(
      "Remedy: corpus is empty — cannot catalog solutions without source documents."
    );
  }

  const userPrompt = buildUserPrompt(query, corpus);
  const raw = await analyzeWithLLM(REMEDY_SYSTEM_PROMPT, userPrompt, corpus);

  return parseAndValidate(raw);
}

// ═══════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════

function buildUserPrompt(
  query: StructuredQuery,
  corpus: CuratedKnowledgeCorpus
): string {
  const docSummaries = corpus.sources
    .flatMap((source) =>
      source.documents.map(
        (doc) =>
          `[${source.source_id}] ${doc.title ?? "untitled"}: ${doc.content.substring(0, 500)}...`
      )
    )
    .join("\n\n");

  return `Industry: ${query.industry.name}
Subdomains: ${query.subdomains.map((s) => s.name).join(", ") || "none"}
Depth requested: ${query.depth}

Knowledge corpus (${corpus.sources.length} sources, ${corpus.sources.reduce((sum, s) => sum + s.documents.length, 0)} documents):

${docSummaries}

Analyze this corpus for existing solutions. Pay special attention to:
- Companies, tools, and services that solve problems in this industry
- What each solution leaves unsolved (gaps)
- Manual processes or workarounds people use when no product exists
- Problems that appear to have NO solution at all

Produce the SolutionLandscape JSON.`;
}

const VALID_PROVIDER_TYPES = [
  "startup",
  "enterprise",
  "open_source",
  "service",
  "manual",
] as const;

const VALID_MATURITY = [
  "established",
  "growing",
  "emerging",
  "experimental",
] as const;

const VALID_SWITCHING_COST = ["low", "medium", "high"] as const;

function parseAndValidate(raw: string): SolutionLandscape {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      `Remedy: LLM returned invalid JSON. Raw response starts with: ${raw.substring(0, 200)}`
    );
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Remedy: LLM response is not a JSON object");
  }

  const obj = parsed as Record<string, unknown>;

  // Validate required fields
  if (!("solutions" in obj)) {
    throw new Error('Remedy: missing required field "solutions" in LLM response');
  }
  if (!("uncovered_problems" in obj)) {
    throw new Error('Remedy: missing required field "uncovered_problems" in LLM response');
  }

  // Validate solutions array
  if (!Array.isArray(obj.solutions)) {
    throw new Error("Remedy: solutions must be an array");
  }

  for (let i = 0; i < obj.solutions.length; i++) {
    const s = obj.solutions[i] as Record<string, unknown>;

    const solutionFields = [
      "id",
      "description",
      "provider",
      "provider_type",
      "maturity",
      "addressed_problem_description",
      "gaps",
      "switching_cost",
    ];
    for (const field of solutionFields) {
      if (!(field in s)) {
        throw new Error(
          `Remedy: solution at index ${i} missing required field "${field}"`
        );
      }
    }

    if (
      !VALID_PROVIDER_TYPES.includes(
        s.provider_type as typeof VALID_PROVIDER_TYPES[number]
      )
    ) {
      throw new Error(
        `Remedy: invalid provider_type "${s.provider_type}" at solution index ${i}. Must be one of: ${VALID_PROVIDER_TYPES.join(", ")}`
      );
    }

    if (
      !VALID_MATURITY.includes(s.maturity as typeof VALID_MATURITY[number])
    ) {
      throw new Error(
        `Remedy: invalid maturity "${s.maturity}" at solution index ${i}. Must be one of: ${VALID_MATURITY.join(", ")}`
      );
    }

    if (!Array.isArray(s.gaps)) {
      throw new Error(`Remedy: solution at index ${i} — gaps must be an array`);
    }

    if (
      !VALID_SWITCHING_COST.includes(
        s.switching_cost as typeof VALID_SWITCHING_COST[number]
      )
    ) {
      throw new Error(
        `Remedy: invalid switching_cost "${s.switching_cost}" at solution index ${i}. Must be one of: ${VALID_SWITCHING_COST.join(", ")}`
      );
    }
  }

  // Validate uncovered_problems
  if (!Array.isArray(obj.uncovered_problems)) {
    throw new Error("Remedy: uncovered_problems must be an array");
  }

  return obj as unknown as SolutionLandscape;
}

export type { StructuredQuery, CuratedKnowledgeCorpus, SolutionLandscape };
