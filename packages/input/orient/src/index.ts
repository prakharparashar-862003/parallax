// Orient — Query Understanding Engine
// Question: "What industry is the user asking about?"
// Category: Input Processing

import type {
  RawUserInput,
  StructuredQuery,
  AmbiguousQueryError,
  UnrecognizedDomainError,
} from "@parallax/shared";

/**
 * Take raw free-text user input and normalize it into a structured query.
 * Disambiguate vague references, identify the target industry, classify user intent.
 */
export async function orient(input: RawUserInput): Promise<StructuredQuery> {
  // TODO: Implement NLP-based query understanding
  // - Parse free-text input
  // - Disambiguate industry references
  // - Identify NAICS code if possible
  // - Classify intent (specific_industry, discovery, ambiguous)
  // - Return structured query or throw AmbiguousQuery/UnrecognizedDomain

  throw new Error("Orient: not yet implemented");
}

export type { RawUserInput, StructuredQuery, AmbiguousQueryError, UnrecognizedDomainError };
