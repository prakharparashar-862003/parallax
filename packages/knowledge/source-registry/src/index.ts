// Source Registry — Declarative Knowledge Source Catalog
// Category: Knowledge Infrastructure
// Responsibility: Catalog every knowledge source Retrieve can draw from.
// Configuration, not code. Adding/removing a source is an operational change.

import type { SourceRegistry, SourceRegistryEntry } from "@parallax/shared";

/**
 * The canonical source registry. Add or remove sources here —
 * Retrieve reads from this catalog at runtime.
 */
export const registry: SourceRegistry = [
  // TODO: Populate with real sources
  // Each entry should include:
  //   - source_id, name, type, reliability_tier
  //   - access method (api/download/query), endpoint, rate limits
  //   - relevance: which domains and dimensions this source covers
  //   - freshness_ttl_hours
];

/**
 * Look up sources by domain and/or dimension filters.
 */
export function lookup(
  filters?: {
    domain?: string;
    dimension?: SourceRegistryEntry["relevance"]["dimensions"][number];
    type?: SourceRegistryEntry["type"];
  }
): SourceRegistry {
  // TODO: Implement filtering logic
  return registry.filter((entry) => {
    if (filters?.domain && !entry.relevance.domains.some((d) => d === filters.domain)) return false;
    if (filters?.dimension && !entry.relevance.dimensions.includes(filters.dimension)) return false;
    if (filters?.type && entry.type !== filters.type) return false;
    return true;
  });
}

export type { SourceRegistry, SourceRegistryEntry };
