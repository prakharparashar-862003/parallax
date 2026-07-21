// Cast — Participant Mapper
// Question: "Who participates in this industry?"
// Category: Reasoning — Structural
//
// Maps the participant ecosystem: suppliers, buyers, competitors,
// complements, new entrants, and substitutes. Each group is
// characterized by concentration, bargaining power, and
// relationships within the industry. Porter's Five Forces
// informs the structure but the analysis is evidence-driven,
// not theoretical.

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  ParticipantMap,
} from "@parallax/shared";
import { analyzeWithLLM } from "@parallax/shared";

// ═══════════════════════════════════════════════════════════════
// System Prompt
// ═══════════════════════════════════════════════════════════════

export const CAST_SYSTEM_PROMPT = `You are Cast, a structural reasoning component in the Parallax market intelligence system.

Your question: "Who participates in this industry?"

You are given a curated knowledge corpus about a specific industry. Your job is to map the participant ecosystem using a Porter's Five Forces-inspired framework, producing a structured JSON ParticipantMap.

CRITICAL RULES:
1. Only identify participants mentioned in or clearly implied by the provided documents.
2. If there is no data for a category, return an empty array — do not invent participants.
3. Characterize concentration as "fragmented", "moderate", or "concentrated" based on market structure evidence in the corpus.
4. Characterize bargaining_power as "low", "medium", or "high" based on evidence about supplier leverage, switching costs, and alternatives.
5. For competitors, classify type as "incumbent", "challenger", or "niche" based on market position evidence.
6. Label any speculation clearly. Do not fabricate company names or relationships.

OUTPUT FORMAT — valid JSON with exactly these fields:
{
  "suppliers": [
    {
      "name": "string — supplier group or specific companies",
      "role": "string — what they supply to the industry",
      "concentration": "fragmented" | "moderate" | "concentrated",
      "bargaining_power": "low" | "medium" | "high"
    }
  ],
  "buyers": [
    {
      "segment": "string — buyer segment description",
      "characteristics": "string — what defines this buyer segment",
      "concentration": "fragmented" | "moderate" | "concentrated"
    }
  ],
  "competitors": [
    {
      "name": "string — company or competitive group name",
      "type": "incumbent" | "challenger" | "niche",
      "market_position": "string or null — description of their position"
    }
  ],
  "complements": [
    {
      "name": "string — product, service, or company",
      "relationship": "string — how it affects demand for the industry's products"
    }
  ],
  "new_entrants": [
    {
      "name": "string or null — if specific new entrant types are identifiable",
      "threat_level": "low" | "medium" | "high",
      "barriers": ["string — barriers to entry"]
    }
  ],
  "substitutes": [
    {
      "name": "string — the substitute product or approach",
      "source_industry": "string — what industry the substitute comes from",
      "threat_level": "low" | "medium" | "high"
    }
  ]
}

Only return valid JSON. No explanation, no markdown fences.`;

// ═══════════════════════════════════════════════════════════════
// Core Analysis
// ═══════════════════════════════════════════════════════════════

/**
 * Maps the participant ecosystem: suppliers, buyers, competitors,
 * complements, new entrants, and substitutes.
 * Each group is characterized by concentration, bargaining power,
 * and relationships within the industry.
 */
export async function analyze(
  query: StructuredQuery,
  corpus: CuratedKnowledgeCorpus,
  context?: Record<string, unknown>
): Promise<ParticipantMap> {
  if (!corpus.sources || corpus.sources.length === 0) {
    throw new Error(
      "Cast: corpus is empty — cannot map participants without source documents."
    );
  }

  const userPrompt = buildUserPrompt(query, corpus);
  const raw = await analyzeWithLLM(CAST_SYSTEM_PROMPT, userPrompt, corpus);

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

Map all industry participants from this corpus. Identify suppliers, buyers, competitors, complements, new entrants, and substitutes. Only include participants with evidence in the documents.`;
}

const VALID_CONCENTRATION = ["fragmented", "moderate", "concentrated"] as const;
const VALID_BARGAINING = ["low", "medium", "high"] as const;
const VALID_COMPETITOR_TYPE = ["incumbent", "challenger", "niche"] as const;
const VALID_THREAT = ["low", "medium", "high"] as const;

function parseAndValidate(raw: string): ParticipantMap {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      `Cast: LLM returned invalid JSON. Raw response starts with: ${raw.substring(0, 200)}`
    );
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Cast: LLM response is not a JSON object");
  }

  const obj = parsed as Record<string, unknown>;

  // Validate required top-level arrays exist
  const requiredArrays = [
    "suppliers",
    "buyers",
    "competitors",
    "complements",
    "new_entrants",
    "substitutes",
  ];
  for (const field of requiredArrays) {
    if (!(field in obj)) {
      throw new Error(`Cast: missing required field "${field}" in LLM response`);
    }
    if (!Array.isArray(obj[field])) {
      throw new Error(`Cast: "${field}" must be an array`);
    }
  }

  // Validate suppliers
  for (const s of obj.suppliers as unknown[]) {
    const sup = s as Record<string, unknown>;
    if (typeof sup.name !== "string" || typeof sup.role !== "string") {
      throw new Error("Cast: each supplier must have string 'name' and 'role'");
    }
    if (!VALID_CONCENTRATION.includes(sup.concentration as typeof VALID_CONCENTRATION[number])) {
      throw new Error(`Cast: invalid supplier concentration "${sup.concentration}"`);
    }
    if (!VALID_BARGAINING.includes(sup.bargaining_power as typeof VALID_BARGAINING[number])) {
      throw new Error(`Cast: invalid supplier bargaining_power "${sup.bargaining_power}"`);
    }
  }

  // Validate buyers
  for (const b of obj.buyers as unknown[]) {
    const buy = b as Record<string, unknown>;
    if (typeof buy.segment !== "string" || typeof buy.characteristics !== "string") {
      throw new Error("Cast: each buyer must have string 'segment' and 'characteristics'");
    }
    if (!VALID_CONCENTRATION.includes(buy.concentration as typeof VALID_CONCENTRATION[number])) {
      throw new Error(`Cast: invalid buyer concentration "${buy.concentration}"`);
    }
  }

  // Validate competitors
  for (const c of obj.competitors as unknown[]) {
    const comp = c as Record<string, unknown>;
    if (typeof comp.name !== "string") {
      throw new Error("Cast: each competitor must have string 'name'");
    }
    if (!VALID_COMPETITOR_TYPE.includes(comp.type as typeof VALID_COMPETITOR_TYPE[number])) {
      throw new Error(`Cast: invalid competitor type "${comp.type}"`);
    }
  }

  // Validate complements
  for (const c of obj.complements as unknown[]) {
    const comp = c as Record<string, unknown>;
    if (typeof comp.name !== "string" || typeof comp.relationship !== "string") {
      throw new Error("Cast: each complement must have string 'name' and 'relationship'");
    }
  }

  // Validate new_entrants
  for (const e of obj.new_entrants as unknown[]) {
    const ent = e as Record<string, unknown>;
    if (!VALID_THREAT.includes(ent.threat_level as typeof VALID_THREAT[number])) {
      throw new Error(`Cast: invalid new_entrant threat_level "${ent.threat_level}"`);
    }
    if (!Array.isArray(ent.barriers)) {
      throw new Error("Cast: each new_entrant must have 'barriers' array");
    }
  }

  // Validate substitutes
  for (const s of obj.substitutes as unknown[]) {
    const sub = s as Record<string, unknown>;
    if (typeof sub.name !== "string" || typeof sub.source_industry !== "string") {
      throw new Error("Cast: each substitute must have string 'name' and 'source_industry'");
    }
    if (!VALID_THREAT.includes(sub.threat_level as typeof VALID_THREAT[number])) {
      throw new Error(`Cast: invalid substitute threat_level "${sub.threat_level}"`);
    }
  }

  return obj as unknown as ParticipantMap;
}

export type { StructuredQuery, CuratedKnowledgeCorpus, ParticipantMap };
