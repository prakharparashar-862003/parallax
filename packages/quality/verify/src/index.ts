// Verify — Evidence Verification Engine
// Category: Quality Infrastructure
// Responsibility: For every claim from every reasoning component,
// verify it has supporting evidence in the knowledge corpus.
// Mechanical operation — asks "does the corpus support this claim?"
// NOT "is this claim correct?"

import type {
  VerificationRequest,
  Verified,
  CuratedKnowledgeCorpus,
} from "@parallax/shared";

/**
 * Verify a single reasoning component's output against the corpus.
 * Returns the original output wrapped with evidence annotations,
 * confidence scores, flags, and gaps.
 */
export async function verify<T extends object>(
  request: VerificationRequest
): Promise<Verified<T>> {
  // TODO: Implement evidence verification
  // - For each claim in the component output, find supporting documents
  // - Extract excerpt citations from matching documents
  // - Compute confidence per claim based on source reliability and match quality
  // - Flag claims as well_supported, weakly_supported, speculation, or contradicted
  // - Identify gaps where the corpus couldn't answer important questions

  throw new Error("Verify: not yet implemented");
}

/**
 * Detect contradictions between claims from different reasoning components.
 */
export async function detectContradictions(
  verifiedOutputs: Record<string, Verified<object>>,
  corpus: CuratedKnowledgeCorpus
): Promise<Verified<object>[]> {
  // TODO: Implement cross-component contradiction detection
  // - Compare claims across components
  // - Flag contradictory claims with nature descriptions
  // - Annotate each Verified output with cross_component_contradictions

  throw new Error("Verify.detectContradictions: not yet implemented");
}

export type { VerificationRequest, Verified, CuratedKnowledgeCorpus };
