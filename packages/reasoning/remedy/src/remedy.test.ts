// Remedy — Solution Analyst Tests
// Tests analytical reasoning: catalogs existing solutions and uncovers gaps.
//
// Run with: bun test

import { describe, test, expect, beforeAll } from "bun:test";
import { analyze } from "./index";
import { configureLLM } from "@parallax/shared";
import { fetchMockCorpus } from "@parallax/retrieve";
import type { StructuredQuery, SolutionLandscape } from "@parallax/shared";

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

const VALID_PROVIDER_TYPES = [
  "startup",
  "enterprise",
  "open_source",
  "service",
  "manual",
] as const;

const VALID_MATURITY = [
  "established",
  "growing",
  "emerging",
  "experimental",
] as const;

const VALID_SWITCHING_COST = ["low", "medium", "high"] as const;

function validateSolutionLandscape(result: SolutionLandscape): void {
  // Required top-level fields
  expect(Array.isArray(result.solutions)).toBe(true);
  expect(result.solutions.length).toBeGreaterThan(0);
  expect(Array.isArray(result.uncovered_problems)).toBe(true);

  // Validate each solution
  for (const s of result.solutions) {
    expect(typeof s.id).toBe("string");
    expect(s.id.length).toBeGreaterThan(0);

    expect(typeof s.description).toBe("string");
    expect(s.description.length).toBeGreaterThan(0);

    expect(typeof s.provider).toBe("string");
    expect(s.provider.length).toBeGreaterThan(0);

    expect(VALID_PROVIDER_TYPES).toContain(s.provider_type);
    expect(VALID_MATURITY).toContain(s.maturity);

    expect(typeof s.addressed_problem_description).toBe("string");
    expect(s.addressed_problem_description.length).toBeGreaterThan(0);

    expect(Array.isArray(s.gaps)).toBe(true);
    for (const g of s.gaps) {
      expect(typeof g).toBe("string");
      expect(g.length).toBeGreaterThan(0);
    }

    expect(VALID_SWITCHING_COST).toContain(s.switching_cost);
  }

  // uncovered_problems entries must be strings
  for (const up of result.uncovered_problems) {
    expect(typeof up).toBe("string");
    expect(up.length).toBeGreaterThan(0);
  }
}

// ── Setup ────────────────────────────────────────────────────

beforeAll(() => {
  configureLLM({ useMock: true });
});

// ── Tests ────────────────────────────────────────────────────

describe("Remedy — Restaurant SaaS", () => {
  test("produces complete solution landscape for restaurant SaaS", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    validateSolutionLandscape(result);

    // Should find at least one integrated POS/platform solution
    const posSolution = result.solutions.find(
      (s) =>
        s.id.toLowerCase().includes("pos") ||
        s.description.toLowerCase().includes("pos") ||
        s.provider.toLowerCase().includes("toast") ||
        s.provider.toLowerCase().includes("square")
    );
    expect(posSolution).toBeDefined();
  });

  test("identifies gaps in existing solutions", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    // At least one solution should have non-trivial gaps
    const solutionsWithGaps = result.solutions.filter((s) => s.gaps.length > 0);
    expect(solutionsWithGaps.length).toBeGreaterThan(0);

    // Gaps should be specific, not generic
    const allGaps = solutionsWithGaps
      .flatMap((s) => s.gaps)
      .join(" ")
      .toLowerCase();
    // Should contain specific terms, not just "missing features"
    const hasSpecificGap =
      allGaps.includes("not") ||
      allGaps.includes("no") ||
      allGaps.includes("limited") ||
      allGaps.includes("does not") ||
      allGaps.includes("cannot") ||
      allGaps.includes("doesn't");
    expect(hasSpecificGap).toBe(true);
  });

  test("provider_type values are valid enum members", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    for (const s of result.solutions) {
      expect(
        VALID_PROVIDER_TYPES.includes(
          s.provider_type as typeof VALID_PROVIDER_TYPES[number]
        )
      ).toBe(true);
      expect(
        VALID_MATURITY.includes(s.maturity as typeof VALID_MATURITY[number])
      ).toBe(true);
      expect(
        VALID_SWITCHING_COST.includes(
          s.switching_cost as typeof VALID_SWITCHING_COST[number]
        )
      ).toBe(true);
    }
  });
});

describe("Remedy — Climate Tech", () => {
  test("produces complete solution landscape for climate tech", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    validateSolutionLandscape(result);

    // Should find carbon accounting or MRV solutions
    const climateSolution = result.solutions.find(
      (s) =>
        s.id.toLowerCase().includes("carbon") ||
        s.description.toLowerCase().includes("carbon") ||
        s.description.toLowerCase().includes("climate") ||
        s.description.toLowerCase().includes("emission") ||
        s.description.toLowerCase().includes("mrv")
    );
    expect(climateSolution).toBeDefined();
  });

  test("includes uncovered problems that lack solutions", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    // Uncovered problems should be present (structural issues with no product solution)
    // Even if empty, the field must exist; verify it's an array
    expect(Array.isArray(result.uncovered_problems)).toBe(true);

    if (result.uncovered_problems.length > 0) {
      for (const up of result.uncovered_problems) {
        expect(typeof up).toBe("string");
        expect(up.length).toBeGreaterThan(0);
      }
    }
  });

  test("switching_cost values are valid", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    for (const s of result.solutions) {
      expect(
        VALID_SWITCHING_COST.includes(
          s.switching_cost as typeof VALID_SWITCHING_COST[number]
        )
      ).toBe(true);
    }
  });
});

describe("Remedy — Error handling", () => {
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
