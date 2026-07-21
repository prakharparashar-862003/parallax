// Retrieve Integration Tests
// Tests the full Knowledge Infrastructure pipeline:
// Retrieve → Source Registry → Mock Provider, with Caching Layer.
//
// Run with: bun test

import { describe, test, expect, beforeAll } from "bun:test";
import { retrieve, configure, CorpusTooThinError } from "./index";
import { clear } from "@parallax/cache";
import type { StructuredQuery, CuratedKnowledgeCorpus } from "@parallax/shared";

// ── Test Helpers ────────────────────────────────────────────

function makeQuery(
  industry: string,
  depth: "summary" | "comprehensive" = "comprehensive"
): StructuredQuery {
  return {
    industry: {
      name: industry,
      naics_code: "722513", // Limited-service restaurants
      aliases: [industry.toLowerCase()],
    },
    subdomains: [],
    intent: "specific_industry",
    confidence: 0.95,
    depth,
  };
}

function countDocs(corpus: CuratedKnowledgeCorpus): number {
  return corpus.sources.reduce((sum, s) => sum + s.documents.length, 0);
}

function hasSource(corpus: CuratedKnowledgeCorpus, sourceId: string): boolean {
  return corpus.sources.some((s) => s.source_id === sourceId);
}

// ── Setup ────────────────────────────────────────────────────

beforeAll(() => {
  // Ensure we're using mock provider (default)
  configure({ useMock: true });
  // Clear cache between test suites
  clear();
});

// ── Tests ────────────────────────────────────────────────────

describe("Retrieve (Mock Provider)", () => {
  test("returns a non-empty corpus for restaurant SaaS", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await retrieve(query);

    expect(corpus).not.toBeNull();
    expect(corpus.industry).toBe("Restaurant SaaS");
    expect(corpus.sources.length).toBeGreaterThan(0);
    expect(countDocs(corpus)).toBeGreaterThan(0);

    // Verify corpus structure
    expect(corpus.query_id).toBeTruthy();
    expect(corpus.fetched_at).toBeTruthy();
  });

  test("returns a non-empty corpus for climate tech", async () => {
    const query = makeQuery("climate tech");
    const corpus = await retrieve(query);

    expect(corpus).not.toBeNull();
    expect(corpus.industry).toBe("Climate Tech");
    expect(corpus.sources.length).toBeGreaterThan(0);
    expect(countDocs(corpus)).toBeGreaterThan(0);
  });

  test("second call with same query returns from cache", async () => {
    // Clear cache first to ensure first call is a miss
    clear();

    const query = makeQuery("Restaurant SaaS");

    // First call — cache miss
    const start1 = Date.now();
    const corpus1 = await retrieve(query);
    const time1 = Date.now() - start1;

    // Second call — should hit cache
    const start2 = Date.now();
    const corpus2 = await retrieve(query);
    const time2 = Date.now() - start2;

    // Both should return valid data
    expect(countDocs(corpus1)).toBeGreaterThan(0);
    expect(countDocs(corpus2)).toBeGreaterThan(0);

    // Same industry
    expect(corpus2.industry).toBe(corpus1.industry);

    // Cache hit should be faster (or at least not materially slower)
    // The mock data is instant so times are tiny, but validate the
    // second call didn't produce different data.
    expect(corpus2.sources.length).toBe(corpus1.sources.length);
    expect(countDocs(corpus2)).toBe(countDocs(corpus1));

    // The second call should return the exact same object from cache
    // (same query_id since cached)
    expect(corpus2.query_id).toBe(corpus1.query_id);
    expect(corpus2.fetched_at).toBe(corpus1.fetched_at);
  });

  test("different depths produce different cache keys", async () => {
    clear();

    const summary = makeQuery("Restaurant SaaS", "summary");
    const comprehensive = makeQuery("Restaurant SaaS", "comprehensive");

    const corpusSummary = await retrieve(summary);
    const corpusComprehensive = await retrieve(comprehensive);

    // Different cache keys should mean different query_ids
    expect(corpusSummary.query_id).not.toBe(corpusComprehensive.query_id);
  });

  test("source metadata is populated correctly", async () => {
    const query = makeQuery("Restaurant SaaS");
    const corpus = await retrieve(query);

    // Check for expected sources
    expect(hasSource(corpus, "web_search")).toBe(true);
    expect(hasSource(corpus, "wikipedia")).toBe(true);
    expect(hasSource(corpus, "crunchbase")).toBe(true);
    expect(hasSource(corpus, "data_gov")).toBe(true);
    expect(hasSource(corpus, "news_api")).toBe(true);

    // Verify source metadata on the first source
    const webSource = corpus.sources.find((s) => s.source_id === "web_search")!;
    expect(webSource.source_type).toBe("search_api");
    expect(webSource.reliability_tier).toBe(2);
    expect(webSource.fetched_at).toBeTruthy();
    expect(webSource.documents.length).toBeGreaterThan(0);

    // Verify document metadata
    const firstDoc = webSource.documents[0];
    expect(firstDoc.content).toBeTruthy();
    expect(firstDoc.content.length).toBeGreaterThan(100);
    expect(firstDoc.title).toBeTruthy();
    expect(firstDoc.url).toBeTruthy();
    expect(firstDoc.relevance_score).toBeGreaterThan(0);
    expect(firstDoc.relevance_score).toBeLessThanOrEqual(1);
  });

  test("reliability tiers are valid", async () => {
    const query = makeQuery("climate tech");
    const corpus = await retrieve(query);

    for (const source of corpus.sources) {
      expect([1, 2, 3]).toContain(source.reliability_tier);
      expect([
        "search_api",
        "public_dataset",
        "structured_db",
        "government",
        "academic",
        "llm_knowledge",
      ]).toContain(source.source_type);
    }
  });

  test("throws CorpusTooThinError for unknown industry", async () => {
    configure({ useMock: true, minDocuments: 1 });
    clear();

    const query = makeQuery("completely unknown industry xyz 123");

    await expect(retrieve(query)).rejects.toThrow(CorpusTooThinError);
  });

  test("respects configurable minDocuments threshold", async () => {
    clear();

    // Restaurant SaaS mock data has >20 documents
    // Set threshold absurdly high to trigger error
    configure({ useMock: true, minDocuments: 9999 });

    const query = makeQuery("Restaurant SaaS");

    await expect(retrieve(query)).rejects.toThrow(CorpusTooThinError);

    // Reset for other tests
    configure({ useMock: true, minDocuments: 5 });
  });

  test("cache invalidate prevents cache hit", async () => {
    clear();

    const query = makeQuery("Restaurant SaaS");

    const corpus1 = await retrieve(query);

    // Invalidate the cache for this key
    const { invalidate } = await import("@parallax/cache");
    invalidate("Restaurant SaaS:comprehensive");

    // Second call should be a cache miss (new fetch)
    const corpus2 = await retrieve(query);

    // Both should have data but different query_ids (fresh fetch)
    expect(countDocs(corpus2)).toBe(countDocs(corpus1));
    expect(corpus2.query_id).not.toBe(corpus1.query_id);
  });
});
