// Landscape — Industry Primer
// Question: "What is this industry and how does it work?"
// Category: Reasoning — Structural
//
// Extracts and organizes facts from the knowledge corpus to produce
// a foundational overview: description, mechanics, business models,
// key metrics, lifecycle stage, history, and regulatory environment.
// Every claim must be traceable to the corpus.

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  IndustryOverview,
} from "@parallax/shared";
import { analyzeWithLLM } from "@parallax/shared";

// ═══════════════════════════════════════════════════════════════
// System Prompt
// ═══════════════════════════════════════════════════════════════

export const LANDSCAPE_SYSTEM_PROMPT = `You are Landscape, a structural reasoning component in the Parallax market intelligence system.

Your question: "What is this industry and how does it work?"

You are given a curated knowledge corpus containing documents about a specific industry. Your job is to produce a structured JSON IndustryOverview.

CRITICAL RULES:
1. Only make claims supported by the provided documents. Cite specific sources.
2. If information is missing or unclear, say so explicitly rather than fabricating.
3. Label any speculation clearly: "Based on limited evidence..." or "This is inferred from..."
4. Be factual and precise. Avoid marketing language.
5. Every field must be populated — use "Information not available in the provided corpus" rather than empty strings.

OUTPUT FORMAT — valid JSON with exactly these fields:
{
  "description": "string — what the industry produces and who it serves",
  "mechanics": "string — how the industry operates day-to-day",
  "business_models": ["string — dominant ways money is made, with examples"],
  "key_metrics": [
    {
      "metric": "string — name of the metric",
      "typical_range": "string or null — typical values",
      "source": "string — which document supports this"
    }
  ],
  "lifecycle_stage": "nascent" | "growing" | "mature" | "declining",
  "history": "string — brief evolution of the industry",
  "regulatory_environment": "string — high-level regulatory summary"
}

Only return valid JSON. No explanation, no markdown fences.`;

// ═══════════════════════════════════════════════════════════════
// Core Analysis
// ═══════════════════════════════════════════════════════════════

/**
 * Produces a foundational overview of the target industry:
 * what it produces, how it operates, dominant business models,
 * key metrics, lifecycle stage, history, and regulatory environment.
 *
 * Every claim is traceable to the knowledge corpus via the LLM
 * abstraction, which enforces evidence-bound responses.
 */
export async function analyze(
  query: StructuredQuery,
  corpus: CuratedKnowledgeCorpus,
  context?: Record<string, unknown>
): Promise<IndustryOverview> {
  if (!corpus.sources || corpus.sources.length === 0) {
    throw new Error(
      "Landscape: corpus is empty — cannot produce an industry overview without source documents."
    );
  }

  const userPrompt = buildUserPrompt(query, corpus);
  const raw = await analyzeWithLLM(LANDSCAPE_SYSTEM_PROMPT, userPrompt, corpus);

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
      source.documents.map((doc) => `[${source.source_id}] ${doc.title ?? "untitled"}: ${doc.content.substring(0, 500)}...`)
    )
    .join("\n\n");

  return `Industry: ${query.industry.name}
Subdomains: ${query.subdomains.map((s) => s.name).join(", ") || "none"}
Depth requested: ${query.depth}

Knowledge corpus (${corpus.sources.length} sources, ${corpus.sources.reduce((sum, s) => sum + s.documents.length, 0)} documents):

${docSummaries}

Analyze this corpus and produce the IndustryOverview JSON.`;
}

const VALID_LIFECYCLE_STAGES = ["nascent", "growing", "mature", "declining"] as const;

function parseAndValidate(raw: string): IndustryOverview {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      `Landscape: LLM returned invalid JSON. Raw response starts with: ${raw.substring(0, 200)}`
    );
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Landscape: LLM response is not a JSON object");
  }

  const obj = parsed as Record<string, unknown>;

  // Validate required fields exist
  const required = [
    "description",
    "mechanics",
    "business_models",
    "key_metrics",
    "lifecycle_stage",
    "history",
    "regulatory_environment",
  ];
  for (const field of required) {
    if (!(field in obj)) {
      throw new Error(
        `Landscape: missing required field "${field}" in LLM response`
      );
    }
  }

  // Validate lifecycle_stage
  if (!VALID_LIFECYCLE_STAGES.includes(obj.lifecycle_stage as typeof VALID_LIFECYCLE_STAGES[number])) {
    throw new Error(
      `Landscape: invalid lifecycle_stage "${obj.lifecycle_stage}". Must be one of: ${VALID_LIFECYCLE_STAGES.join(", ")}`
    );
  }

  // Validate key_metrics structure
  if (!Array.isArray(obj.key_metrics)) {
    throw new Error("Landscape: key_metrics must be an array");
  }

  // Validate business_models
  if (!Array.isArray(obj.business_models)) {
    throw new Error("Landscape: business_models must be an array");
  }

  return obj as unknown as IndustryOverview;
}

export type { StructuredQuery, CuratedKnowledgeCorpus, IndustryOverview };
