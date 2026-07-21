// Landscape — Industry Primer Tests
// Tests structural reasoning: extracts industry overview from corpus.
//
// Run with: bun test

import { describe, test, expect, beforeAll } from "bun:test";
import { analyze } from "./index";
import { configureLLM } from "@parallax/shared";
import { fetchMockCorpus } from "@parallax/retrieve";
import type { StructuredQuery, IndustryOverview } from "@parallax/shared";

// ── Test Helpers ────────────────────────────────────────────

function makeQuery(
  industry: string,
  depth: "summary" | "comprehensive" = "comprehensive"
): StructuredQuery {
  return {
    industry: {
      name: industry,
      aliases: [industry.toLowerCase()],
    },
    subdomains: [],
    intent: "specific_industry",
    confidence: 0.95,
    depth,
  };
}

const VALID_LIFECYCLE_STAGES = ["nascent", "growing", "mature", "declining"];

function validateIndustryOverview(result: IndustryOverview): void {
  // All required fields must exist and be non-empty
  expect(typeof result.description).toBe("string");
  expect(result.description.length).toBeGreaterThan(0);

  expect(typeof result.mechanics).toBe("string");
  expect(result.mechanics.length).toBeGreaterThan(0);

  expect(Array.isArray(result.business_models)).toBe(true);
  expect(result.business_models.length).toBeGreaterThan(0);
  for (const bm of result.business_models) {
    expect(typeof bm).toBe("string");
    expect(bm.length).toBeGreaterThan(0);
  }

  expect(Array.isArray(result.key_metrics)).toBe(true);
  expect(result.key_metrics.length).toBeGreaterThan(0);
  for (const km of result.key_metrics) {
    expect(typeof km.metric).toBe("string");
    expect(km.metric.length).toBeGreaterThan(0);
  }

  expect(VALID_LIFECYCLE_STAGES).toContain(result.lifecycle_stage);

  expect(typeof result.history).toBe("string");
  expect(result.history.length).toBeGreaterThan(0);

  expect(typeof result.regulatory_environment).toBe("string");
  expect(result.regulatory_environment.length).toBeGreaterThan(0);
}

// ── Setup ────────────────────────────────────────────────────

beforeAll(() => {
  configureLLM({ useMock: true });
});

// ── Tests ────────────────────────────────────────────────────

describe("Landscape — Restaurant SaaS", () => {
  test("produces complete industry overview for restaurant SaaS", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    validateIndustryOverview(result);

    // Industry-specific assertions
    expect(result.description).toContain("SaaS");
    expect(result.description.toLowerCase()).toContain("restaurant");
    expect(result.business_models.some((bm) => bm.toLowerCase().includes("subscription"))).toBe(true);
    expect(result.lifecycle_stage).toBe("growing");
  });

  test("key metrics reference sources", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    // At least one metric should have a source reference
    const sourcedMetrics = result.key_metrics.filter((km) => km.source);
    expect(sourcedMetrics.length).toBeGreaterThan(0);
  });

  test("business models are concrete, not generic", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    // Should mention concrete business model terms
    const allModels = result.business_models.join(" ").toLowerCase();
    const hasConcreteTerm =
      allModels.includes("subscription") ||
      allModels.includes("transaction") ||
      allModels.includes("saas") ||
      allModels.includes("processing") ||
      allModels.includes("hardware") ||
      allModels.includes("marketplace");
    expect(hasConcreteTerm).toBe(true);
  });
});

describe("Landscape — Climate Tech", () => {
  test("produces complete industry overview for climate tech", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    validateIndustryOverview(result);

    expect(result.description.toLowerCase()).toContain("climate");
    expect(result.lifecycle_stage).toBe("growing");
  });

  test("key metrics are populated with climate-specific data", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    const allMetrics = result.key_metrics.map((km) => km.metric).join(" ").toLowerCase();
    const hasClimateMetric =
      allMetrics.includes("carbon") ||
      allMetrics.includes("climate") ||
      allMetrics.includes("energy") ||
      allMetrics.includes("emission") ||
      allMetrics.includes("investment");
    expect(hasClimateMetric).toBe(true);
  });

  test("lifecycle_stage is valid", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    expect(VALID_LIFECYCLE_STAGES).toContain(result.lifecycle_stage);
  });
});

describe("Landscape — Error handling", () => {
  test("throws on empty corpus", async () => {
    const query = makeQuery("some industry");
    const emptyCorpus = {
      query_id: "test-empty",
      fetched_at: new Date().toISOString(),
      industry: "some industry",
      sources: [],
    };

    await expect(analyze(query, emptyCorpus)).rejects.toThrow(/empty/i);
  });
});
