// Prospect — Opportunity Scout
// Question: "What could be built here?"
// Category: Reasoning — Synthetic

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  OpportunityAnalysis,
  ProblemLandscape,
  SolutionLandscape,
  TrendAnalysis,
  ValueChain,
} from "@parallax/shared";

/**
 * Synthesizes opportunities from problem gaps, solution gaps,
 * trends, and value chain inefficiencies. Optionally consumes
 * upstream reasoning context when available.
 *
 * Optional context (from upstream components):
 *   - context.friction: ProblemLandscape
 *   - context.remedy: SolutionLandscape
 *   - context.drift: TrendAnalysis
 *   - context.flow: ValueChain
 *
 * When context is unavailable (upstream failure), Prospect
 * works from the raw corpus alone.
 */
export async function analyze(
  query: StructuredQuery,
  corpus: CuratedKnowledgeCorpus,
  context?: {
    friction?: ProblemLandscape;
    remedy?: SolutionLandscape;
    drift?: TrendAnalysis;
    flow?: ValueChain;
  } & Record<string, unknown>
): Promise<OpportunityAnalysis> {
  // TODO: Implement synthetic reasoning
  // - Identify gaps, inefficiencies, underserved segments
  // - Cross-reference problems without solutions
  // - Leverage trends to spot emerging opportunities
  // - Map opportunities to buildable business types
  // - Assess feasibility and required capabilities
  // - Note whether upstream context was available (methodology_note)

  throw new Error("Prospect: not yet implemented");
}

export type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  OpportunityAnalysis,
  ProblemLandscape,
  SolutionLandscape,
  TrendAnalysis,
  ValueChain,
};
