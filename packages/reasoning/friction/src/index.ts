// Friction — Problem Identifier
// Question: "What problems and pain points exist in this industry?"
// Category: Reasoning — Analytical

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  ProblemLandscape,
} from "@parallax/shared";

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
  // TODO: Implement analytical reasoning
  // - Detect problems and pain points from corpus signals
  // - Classify by severity, frequency, and affected participants
  // - Identify root causes
  // - Flag problems that are accepted as normal (opportunity signals)
  // - Rank most cited problems

  throw new Error("Friction: not yet implemented");
}

export type { StructuredQuery, CuratedKnowledgeCorpus, ProblemLandscape };
