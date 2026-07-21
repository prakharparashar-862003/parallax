// Flow — Value Chain Analyzer
// Question: "How does value flow through this industry?"
// Category: Reasoning — Structural
//
// Traces the value chain from upstream to downstream:
// identifies stages, players, margin characteristics,
// bottlenecks, and where value concentrates.
// Maps how money, goods, and information move through the industry.

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  ValueChain,
} from "@parallax/shared";
import { analyzeWithLLM } from "@parallax/shared";

// ═══════════════════════════════════════════════════════════════
// System Prompt
// ═══════════════════════════════════════════════════════════════

export const FLOW_SYSTEM_PROMPT = `You are Flow, a structural reasoning component in the Parallax market intelligence system.

Your question: "How does value flow through this industry?"

You are given a curated knowledge corpus about a specific industry. Your job is to decompose the value chain, identify where margin concentrates, describe dependencies, and map revenue flows. Produce a structured JSON ValueChain.

CRITICAL RULES:
1. Decompose the industry into 4-7 logical value chain stages, from upstream (raw inputs) to downstream (end customer).
2. Only describe stages supported by the provided documents.
3. For each stage: specify what value is added, what types of players operate there, margin characteristics, and any bottlenecks.
4. Identify where value (profit margin, pricing power, strategic control) concentrates — this is where the "profit pools" are.
5. Map revenue flows: how does money move between stages?
6. If information is missing, say so — never guess about margins or dependencies.

OUTPUT FORMAT — valid JSON with exactly these fields:
{
  "stages": [
    {
      "stage": "string — name of this value chain stage",
      "description": "string — what happens at this stage",
      "players": ["string — types of entities operating at this stage"],
      "value_add": "string — what this stage contributes to the chain",
      "margin_characteristics": "low" | "medium" | "high",
      "bottlenecks": ["string or null — factors that constrain this stage"]
    }
  ],
  "value_concentration": "string — where most margin/profit pools are concentrated and why",
  "key_dependencies": ["string — critical inputs or relationships the industry depends on"],
  "revenue_flows": "string — how money moves between stages, who pays whom"
}

Only return valid JSON. No explanation, no markdown fences.`;

// ═══════════════════════════════════════════════════════════════
// Core Analysis
// ═══════════════════════════════════════════════════════════════

/**
 * Traces the value chain from upstream to downstream:
 * identifies stages, players, margin characteristics,
 * bottlenecks, and where value concentrates.
 */
export async function analyze(
  query: StructuredQuery,
  corpus: CuratedKnowledgeCorpus,
  context?: Record<string, unknown>
): Promise<ValueChain> {
  if (!corpus.sources || corpus.sources.length === 0) {
    throw new Error(
      "Flow: corpus is empty — cannot map value chain without source documents."
    );
  }

  const userPrompt = buildUserPrompt(query, corpus);
  const raw = await analyzeWithLLM(FLOW_SYSTEM_PROMPT, userPrompt, corpus);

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

Decompose this industry into its value chain stages. Trace how value flows from upstream inputs to the end customer. Identify where margin concentrates, what the key dependencies are, and how revenue flows between stages.`;
}

const VALID_MARGIN = ["low", "medium", "high"] as const;

function parseAndValidate(raw: string): ValueChain {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      `Flow: LLM returned invalid JSON. Raw response starts with: ${raw.substring(0, 200)}`
    );
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Flow: LLM response is not a JSON object");
  }

  const obj = parsed as Record<string, unknown>;

  // Validate required fields exist
  const required = [
    "stages",
    "value_concentration",
    "key_dependencies",
    "revenue_flows",
  ];
  for (const field of required) {
    if (!(field in obj)) {
      throw new Error(`Flow: missing required field "${field}" in LLM response`);
    }
  }

  // Validate stages array
  if (!Array.isArray(obj.stages)) {
    throw new Error("Flow: stages must be an array");
  }
  if (obj.stages.length === 0) {
    throw new Error("Flow: stages array must not be empty");
  }

  for (const s of obj.stages as unknown[]) {
    const stage = s as Record<string, unknown>;
    if (typeof stage.stage !== "string" || typeof stage.description !== "string") {
      throw new Error("Flow: each stage must have string 'stage' and 'description'");
    }
    if (!Array.isArray(stage.players)) {
      throw new Error("Flow: each stage must have 'players' array");
    }
    if (typeof stage.value_add !== "string") {
      throw new Error("Flow: each stage must have string 'value_add'");
    }
    if (!VALID_MARGIN.includes(stage.margin_characteristics as typeof VALID_MARGIN[number])) {
      throw new Error(
        `Flow: invalid margin_characteristics "${stage.margin_characteristics}"`
      );
    }
  }

  // Validate value_concentration
  if (typeof obj.value_concentration !== "string") {
    throw new Error("Flow: value_concentration must be a string");
  }

  // Validate key_dependencies
  if (!Array.isArray(obj.key_dependencies)) {
    throw new Error("Flow: key_dependencies must be an array");
  }

  // Validate revenue_flows
  if (typeof obj.revenue_flows !== "string") {
    throw new Error("Flow: revenue_flows must be a string");
  }

  return obj as unknown as ValueChain;
}

export type { StructuredQuery, CuratedKnowledgeCorpus, ValueChain };
