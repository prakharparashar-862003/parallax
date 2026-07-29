// Friction — Problem Identifier
// Question: "What problems and pain points exist in this industry?"
// Category: Reasoning — Analytical
//
// Detects patterns across the knowledge corpus to identify:
// - Recurring complaints, frustrations, and pain points
// - Problems accepted as "just how it is" (opportunity signals)
// - Who feels each problem and how severe it is
// - Root causes and frequency patterns
//
// Every claim must be traceable to the corpus.

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  ProblemLandscape,
} from "@parallax/shared";
import { analyzeWithLLM } from "@parallax/shared";

// ═══════════════════════════════════════════════════════════════
// System Prompt
// ═══════════════════════════════════════════════════════════════

export const FRICTION_SYSTEM_PROMPT = `You are Friction, an analytical reasoning component in the Parallax market intelligence system.

Your question: "What problems and pain points exist in this industry?"

You are given a curated knowledge corpus containing documents about a specific industry. Your job is to produce a structured JSON ProblemLandscape.

ANALYTICAL GUIDANCE:
1. Look for complaint language, frustrations, recurring pain points across documents.
2. Distinguish between problems "accepted as normal" (people don't complain because they assume it can't change) vs. actively complained about problems.
3. Identify who feels each problem — be specific about participant types.
4. Assess severity: "annoyance" (minor friction), "pain" (costly or time-consuming), "critical" (existential threat to the business).
5. Assess frequency: "rare" (occasional), "regular" (weekly/monthly), "constant" (daily/always present).
6. Trace root causes — what underlying conditions create each problem?

CRITICAL RULES:
1. Only make claims supported by the provided documents. Cite specific sources.
2. If information is missing, note it but don't fabricate problems.
3. Be specific and grounded. Avoid generic "the industry is competitive" — name actual pain points.
4. Every problem must have a severity, frequency, who_feels_it, root_causes, and accepted_as_normal.
5. most_cited must rank problem IDs by how frequently they appear across documents and sources.

OUTPUT FORMAT — valid JSON with exactly these fields:
{
  "problems": [
    {
      "id": "string — unique short slug, e.g., 'high-turnover'",
      "description": "string — clear description of the problem",
      "who_feels_it": ["string — specific participant types affected"],
      "severity": "annoyance" | "pain" | "critical",
      "frequency": "rare" | "regular" | "constant",
      "root_causes": ["string — underlying causes"],
      "accepted_as_normal": true | false
    }
  ],
  "most_cited": ["string — problem IDs ranked by how frequently mentioned across sources"]
}

Only return valid JSON. No explanation, no markdown fences.`;

// ═══════════════════════════════════════════════════════════════
// Core Analysis
// ═══════════════════════════════════════════════════════════════

/**
 * Identifies pain points across the industry:
 * who feels them, how severe, how frequent, root causes,
 * and which are accepted as "just how it is."
 */
export async function analyze(
  query: StructuredQuery,
  corpus: CuratedKnowledgeCorpus,
  context?: Record<string, unknown>
): Promise<ProblemLandscape> {
  if (!corpus.sources || corpus.sources.length === 0) {
    throw new Error(
      "Friction: corpus is empty — cannot identify problems without source documents."
    );
  }

  const userPrompt = buildUserPrompt(query, corpus);
  const raw = await analyzeWithLLM(FRICTION_SYSTEM_PROMPT, userPrompt, corpus);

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

Analyze this corpus for problems and pain points. Pay special attention to:
- Complaint language and frustrations
- Problems that seem "accepted as normal" (no one is trying to change them)
- Root causes and who is affected
- Which problems are most frequently cited across different sources

Produce the ProblemLandscape JSON.`;
}

const VALID_SEVERITY = ["annoyance", "pain", "critical"] as const;
const VALID_FREQUENCY = ["rare", "regular", "constant"] as const;

function parseAndValidate(raw: string): ProblemLandscape {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      `Friction: LLM returned invalid JSON. Raw response starts with: ${raw.substring(0, 200)}`
    );
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Friction: LLM response is not a JSON object");
  }

  const obj = parsed as Record<string, unknown>;

  // Validate required fields
  if (!("problems" in obj)) {
    throw new Error('Friction: missing required field "problems" in LLM response');
  }
  if (!("most_cited" in obj)) {
    throw new Error('Friction: missing required field "most_cited" in LLM response');
  }

  // Validate problems array
  if (!Array.isArray(obj.problems)) {
    throw new Error("Friction: problems must be an array");
  }

  for (let i = 0; i < obj.problems.length; i++) {
    const p = obj.problems[i] as Record<string, unknown>;

    const problemFields = [
      "id",
      "description",
      "who_feels_it",
      "severity",
      "frequency",
      "root_causes",
      "accepted_as_normal",
    ];
    for (const field of problemFields) {
      if (!(field in p)) {
        throw new Error(
          `Friction: problem at index ${i} missing required field "${field}"`
        );
      }
    }

    if (!VALID_SEVERITY.includes(p.severity as typeof VALID_SEVERITY[number])) {
      throw new Error(
        `Friction: invalid severity "${p.severity}" at problem index ${i}. Must be one of: ${VALID_SEVERITY.join(", ")}`
      );
    }

    if (!VALID_FREQUENCY.includes(p.frequency as typeof VALID_FREQUENCY[number])) {
      throw new Error(
        `Friction: invalid frequency "${p.frequency}" at problem index ${i}. Must be one of: ${VALID_FREQUENCY.join(", ")}`
      );
    }

    if (!Array.isArray(p.who_feels_it)) {
      throw new Error(`Friction: problem at index ${i} — who_feels_it must be an array`);
    }

    if (!Array.isArray(p.root_causes)) {
      throw new Error(`Friction: problem at index ${i} — root_causes must be an array`);
    }

    if (typeof p.accepted_as_normal !== "boolean") {
      throw new Error(
        `Friction: problem at index ${i} — accepted_as_normal must be a boolean`
      );
    }
  }

  // Validate most_cited
  if (!Array.isArray(obj.most_cited)) {
    throw new Error("Friction: most_cited must be an array");
  }

  return obj as unknown as ProblemLandscape;
}

export type { StructuredQuery, CuratedKnowledgeCorpus, ProblemLandscape };
