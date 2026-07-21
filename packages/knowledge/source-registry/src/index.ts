// Source Registry — Declarative Knowledge Source Catalog
// Category: Knowledge Infrastructure
// Responsibility: Catalog every knowledge source Retrieve can draw from.
// Configuration, not code. Adding/removing a source is an operational change.

import type {
  SourceRegistry,
  SourceRegistryEntry,
  StructuredQuery,
} from "@parallax/shared";

/**
 * The canonical source registry. Add or remove sources here —
 * Retrieve reads from this catalog at runtime.
 *
 * Each entry specifies:
 *   - source_id, name, type, reliability_tier
 *   - access method (api/download/query), endpoint, rate limits
 *   - relevance: which domains and dimensions this source covers
 *   - freshness_ttl_hours
 */
export const registry: SourceRegistry = [
  // ── Web Search ──────────────────────────────────────────────
  {
    source_id: "web_search",
    name: "Web Search API",
    type: "search_api",
    reliability_tier: 2,
    access: {
      method: "api",
      endpoint: "https://api.search.example.com/v1/search",
      rate_limit: { requests: 100, period: "day" },
    },
    relevance: {
      domains: ["*"], // universal — covers all industries
      dimensions: [
        "overview",
        "participants",
        "problems",
        "solutions",
        "trends",
        "risks",
        "market_size",
        "opportunities",
        "value_chain",
      ],
    },
    freshness_ttl_hours: 24,
  },

  // ── Wikipedia / Public Knowledge Bases ─────────────────────
  {
    source_id: "wikipedia",
    name: "Wikipedia",
    type: "public_dataset",
    reliability_tier: 2,
    access: {
      method: "api",
      endpoint: "https://en.wikipedia.org/w/api.php",
      rate_limit: { requests: 200, period: "day" },
    },
    relevance: {
      domains: ["*"],
      dimensions: ["overview", "participants", "value_chain", "trends"],
    },
    freshness_ttl_hours: 720,
  },

  // ── Government Data Portals ────────────────────────────────
  {
    source_id: "data_gov",
    name: "Data.gov",
    type: "government",
    reliability_tier: 1,
    access: {
      method: "api",
      endpoint: "https://catalog.data.gov/api/3",
      rate_limit: { requests: 50, period: "day" },
    },
    relevance: {
      domains: ["*"],
      dimensions: ["market_size", "trends", "risks", "overview"],
    },
    freshness_ttl_hours: 2160,
  },
  {
    source_id: "sec_edgar",
    name: "SEC EDGAR",
    type: "government",
    reliability_tier: 1,
    access: {
      method: "api",
      endpoint: "https://efts.sec.gov/LATEST/search-index",
      rate_limit: { requests: 10, period: "second" },
    },
    relevance: {
      domains: ["*"],
      dimensions: ["participants", "market_size", "risks", "overview"],
    },
    freshness_ttl_hours: 2160,
  },

  // ── Crunchbase ─────────────────────────────────────────────
  {
    source_id: "crunchbase",
    name: "Crunchbase",
    type: "structured_db",
    reliability_tier: 2,
    access: {
      method: "api",
      endpoint: "https://api.crunchbase.com/api/v4",
      rate_limit: { requests: 50, period: "hour" },
    },
    relevance: {
      domains: ["*"],
      dimensions: [
        "participants",
        "market_size",
        "opportunities",
        "solutions",
        "trends",
      ],
    },
    freshness_ttl_hours: 168,
  },

  // ── Academic Papers ────────────────────────────────────────
  {
    source_id: "openalex",
    name: "OpenAlex",
    type: "academic",
    reliability_tier: 2,
    access: {
      method: "api",
      endpoint: "https://api.openalex.org/works",
      rate_limit: { requests: 100, period: "day" },
    },
    relevance: {
      domains: ["*"],
      dimensions: [
        "overview",
        "problems",
        "solutions",
        "trends",
        "risks",
        "value_chain",
      ],
    },
    freshness_ttl_hours: 720,
  },

  // ── News API ───────────────────────────────────────────────
  {
    source_id: "news_api",
    name: "News API",
    type: "search_api",
    reliability_tier: 3,
    access: {
      method: "api",
      endpoint: "https://newsapi.org/v2/everything",
      rate_limit: { requests: 100, period: "day" },
    },
    relevance: {
      domains: ["*"],
      dimensions: ["trends", "risks", "participants", "solutions", "opportunities"],
    },
    freshness_ttl_hours: 24,
  },

  // ── Industry Reports ───────────────────────────────────────
  {
    source_id: "statista",
    name: "Statista",
    type: "structured_db",
    reliability_tier: 2,
    access: {
      method: "api",
      endpoint: "https://api.statista.com/v2",
      rate_limit: { requests: 30, period: "day" },
    },
    relevance: {
      domains: ["*"],
      dimensions: ["market_size", "trends", "overview"],
    },
    freshness_ttl_hours: 720,
  },

  // ── LLM Knowledge ──────────────────────────────────────────
  {
    source_id: "llm_knowledge",
    name: "LLM Background Knowledge",
    type: "llm_knowledge",
    reliability_tier: 3,
    access: {
      method: "query",
      rate_limit: { requests: 1000, period: "day" },
    },
    relevance: {
      domains: ["*"],
      dimensions: [
        "overview",
        "participants",
        "value_chain",
        "problems",
        "solutions",
        "trends",
        "risks",
      ],
    },
    freshness_ttl_hours: 720,
  },
];

/**
 * Get sources relevant to a structured query.
 *
 * Filtering strategy:
 * - All sources that have "*" (universal) in their domains are considered relevant
 * - Sources with specific domain tags are matched against the query's industry name
 *   and aliases (case-insensitive substring match)
 * - All dimension-tagged sources are included; the reasoning components will
 *   filter further within their own domain
 */
export function getSourcesForQuery(
  query: StructuredQuery
): SourceRegistryEntry[] {
  const industryTerms = [
    query.industry.name.toLowerCase(),
    ...query.industry.aliases.map((a) => a.toLowerCase()),
  ];

  return registry.filter((entry) => {
    // Universal source: covers all industries
    if (entry.relevance.domains.includes("*")) return true;

    // Domain-specific source: check if any industry term matches any domain
    return entry.relevance.domains.some((domain) =>
      industryTerms.some((term) => term.includes(domain.toLowerCase()))
    );
  });
}

/**
 * Look up sources by arbitrary domain and/or dimension filters.
 * Retained for direct queries by other components that may need
 * specific source subsets.
 */
export function lookup(filters?: {
  domain?: string;
  dimension?: SourceRegistryEntry["relevance"]["dimensions"][number];
  type?: SourceRegistryEntry["type"];
}): SourceRegistry {
  return registry.filter((entry) => {
    if (filters?.domain) {
      const domainLower = filters.domain.toLowerCase();
      const matchesUniversal = entry.relevance.domains.includes("*");
      const matchesSpecific = entry.relevance.domains.some(
        (d) => d.toLowerCase() === domainLower
      );
      if (!matchesUniversal && !matchesSpecific) return false;
    }
    if (filters?.dimension && !entry.relevance.dimensions.includes(filters.dimension))
      return false;
    if (filters?.type && entry.type !== filters.type) return false;
    return true;
  });
}

export type { SourceRegistry, SourceRegistryEntry };
