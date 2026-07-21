// Retrieve — Knowledge Retrieval Engine
// Category: Knowledge Infrastructure
// Responsibility: Gather relevant information from trusted sources.
// Does NOT synthesize, analyze, or draw conclusions.
//
// Pipeline: Cache → Source Registry → Fetch → Cache → Return
//
// The research librarian — knows where to look and how to fetch.

import type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  KnowledgeSource,
  SourceUnavailableError as SourceUnavailableErrorType,
  CorpusTooThinError as CorpusTooThinErrorType,
} from "@parallax/shared";
import { getSourcesForQuery } from "@parallax/source-registry";
import * as cache from "@parallax/cache";
import { fetchMockCorpus, hasMockData } from "./mock-provider";

// ── Configuration ───────────────────────────────────────────

export interface RetrieveConfig {
  /** Use mock data provider instead of real sources. Default: true for MVP. */
  useMock: boolean;
  /** Minimum number of documents required across all sources. Default: 5. */
  minDocuments: number;
}

const DEFAULT_CONFIG: RetrieveConfig = {
  useMock: true,
  minDocuments: 5,
};

let activeConfig: RetrieveConfig = { ...DEFAULT_CONFIG };

/**
 * Configure the retrieve module. Call once at startup.
 */
export function configure(config: Partial<RetrieveConfig>): void {
  activeConfig = { ...activeConfig, ...config };
}

// ── Error Classes ───────────────────────────────────────────

/**
 * Raised when a specific source cannot be reached.
 * Retrieve continues with remaining sources; this error is logged but
 * does not cause the overall retrieval to fail.
 */
export class SourceUnavailableError extends Error implements SourceUnavailableErrorType {
  code: "source_unavailable";
  source_id: string;
  remaining_sources: string[];

  constructor(sourceId: string, remainingSources: string[], cause?: unknown) {
    const msg = `Source "${sourceId}" is unavailable. Continuing with ${remainingSources.length} remaining source(s).`;
    super(msg, { cause: cause instanceof Error ? cause : undefined });
    this.name = "SourceUnavailableError";
    this.code = "source_unavailable";
    this.source_id = sourceId;
    this.remaining_sources = remainingSources;
  }
}

/**
 * Raised when the total document count across all successfully fetched
 * sources falls below the minimum threshold for meaningful analysis.
 */
export class CorpusTooThinError extends Error implements CorpusTooThinErrorType {
  code: "corpus_too_thin";
  document_count: number;
  minimum_required: number;

  constructor(documentCount: number, minimumRequired: number) {
    const msg =
      `Retrieved only ${documentCount} document(s), minimum required is ${minimumRequired}. ` +
      `The corpus is too thin to support meaningful analysis.`;
    super(msg);
    this.name = "CorpusTooThinError";
    this.code = "corpus_too_thin";
    this.document_count = documentCount;
    this.minimum_required = minimumRequired;
  }
}

// ── Cache Key ───────────────────────────────────────────────

function cacheKey(query: StructuredQuery): string {
  return `${query.industry.name}:${query.depth}`;
}

// ── Document Counter ────────────────────────────────────────

function countDocuments(corpus: CuratedKnowledgeCorpus): number {
  return corpus.sources.reduce((sum, s) => sum + s.documents.length, 0);
}

// ── Mock Fetcher ────────────────────────────────────────────

/**
 * Fetch using the mock data provider. Handles the case where no mock data
 * exists for the industry by falling through to returning an empty result
 * (which will then trigger CorpusTooThinError if below threshold).
 */
async function fetchFromMock(query: StructuredQuery): Promise<CuratedKnowledgeCorpus> {
  if (hasMockData(query.industry.name)) {
    return fetchMockCorpus(query.industry.name);
  }

  // No mock data: return an empty corpus that will fail the threshold check
  return {
    query_id: `empty-${cacheKey(query)}-${Date.now()}`,
    fetched_at: new Date().toISOString(),
    industry: query.industry.name,
    sources: [],
  };
}

// ── Real Fetcher (placeholder) ──────────────────────────────

/**
 * Fetch from real sources as registered in the Source Registry.
 * For the MVP, this is a placeholder — real API integration comes later.
 */
async function fetchFromSources(query: StructuredQuery): Promise<CuratedKnowledgeCorpus> {
  const sources = getSourcesForQuery(query);
  const results: KnowledgeSource[] = [];
  const warnings: SourceUnavailableError[] = [];

  for (const entry of sources) {
    try {
      // In a real implementation, this would dispatch to the appropriate
      // API client based on entry.type and entry.access.method.
      // For now, we throw to fall through to CorpusTooThinError,
      // which signals that real sources aren't wired yet.
      throw new Error(
        `Source "${entry.source_id}" (${entry.type}) not yet wired. ` +
        `Real API integration pending. Use mock provider for development.`
      );
    } catch (err) {
      const remaining = sources
        .filter((s) => s.source_id !== entry.source_id)
        .map((s) => s.source_id);
      const warning = new SourceUnavailableError(entry.source_id, remaining, err);
      warnings.push(warning);
      // Log but continue
      console.warn(`[Retrieve] ${warning.message}`, err instanceof Error ? err.message : String(err));
    }
  }

  const corpus: CuratedKnowledgeCorpus = {
    query_id: `${cacheKey(query)}-${Date.now()}`,
    fetched_at: new Date().toISOString(),
    industry: query.industry.name,
    sources: results,
  };

  return corpus;
}

// ── Main Retrieve ───────────────────────────────────────────

/**
 * The research librarian.
 *
 * Given a structured query, gathers relevant information from trusted sources.
 * The cache sits transparently in front — callers don't know whether the
 * result came from cache or a live fetch.
 *
 * @throws {CorpusTooThinError} if the total document count across all sources
 *   is below the configured minimum threshold.
 */
export async function retrieve(
  query: StructuredQuery
): Promise<CuratedKnowledgeCorpus> {
  const key = cacheKey(query);

  // 1. Check cache
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }

  // 2. Fetch from sources (mock or real, per config)
  const corpus = activeConfig.useMock
    ? await fetchFromMock(query)
    : await fetchFromSources(query);

  // 3. Validate minimum document threshold
  const docCount = countDocuments(corpus);
  if (docCount < activeConfig.minDocuments) {
    throw new CorpusTooThinError(docCount, activeConfig.minDocuments);
  }

  // 4. Cache and return
  cache.set(key, corpus);
  return corpus;
}

// ── Re-exports ──────────────────────────────────────────────

export type {
  StructuredQuery,
  CuratedKnowledgeCorpus,
  KnowledgeSource,
  SourceUnavailableErrorType,
  CorpusTooThinErrorType,
};
export { fetchMockCorpus, hasMockData } from "./mock-provider";
