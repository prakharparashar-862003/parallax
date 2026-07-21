// Discover — Industry Discovery Engine
// Question: "What industries might be worth exploring?"
// Category: Input Processing

import type {
  DiscoveryRequest,
  CandidateIndustries,
  InsufficientSignalsError,
} from "@parallax/shared";

/**
 * Generate candidate industries based on available signals when the user
 * has no specific industry in mind. Divergent operation — produces breadth, not depth.
 */
export async function discover(
  request: DiscoveryRequest
): Promise<CandidateIndustries> {
  // TODO: Implement industry discovery
  // - Use signals (skills, interests, capital, trends) to generate candidates
  // - Score and rank candidates
  // - Consult Caching Layer for previously discovered lists
  // - Return ranked CandidateIndustries or throw InsufficientSignals

  throw new Error("Discover: not yet implemented");
}

export type { DiscoveryRequest, CandidateIndustries, InsufficientSignalsError };
