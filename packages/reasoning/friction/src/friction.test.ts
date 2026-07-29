// Friction — Problem Identifier Tests
// Tests analytical reasoning: identifies problems and pain points from corpus.
//
// Run with: bun test

import { describe, test, expect, beforeAll } from "bun:test";
import { analyze } from "./index";
import { configureLLM } from "@parallax/shared";
import { fetchMockCorpus } from "@parallax/retrieve";
import type { StructuredQuery, ProblemLandscape } from "@parallax/shared";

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

const VALID_SEVERITY = ["annoyance", "pain", "critical"] as const;
const VALID_FREQUENCY = ["rare", "regular", "constant"] as const;

function validateProblemLandscape(result: ProblemLandscape): void {
  // Required top-level fields
  expect(Array.isArray(result.problems)).toBe(true);
  expect(result.problems.length).toBeGreaterThan(0);
  expect(Array.isArray(result.most_cited)).toBe(true);
  expect(result.most_cited.length).toBeGreaterThan(0);

  // Validate each problem
  for (const p of result.problems) {
    expect(typeof p.id).toBe("string");
    expect(p.id.length).toBeGreaterThan(0);

    expect(typeof p.description).toBe("string");
    expect(p.description.length).toBeGreaterThan(0);

    expect(Array.isArray(p.who_feels_it)).toBe(true);
    expect(p.who_feels_it.length).toBeGreaterThan(0);
    for (const w of p.who_feels_it) {
      expect(typeof w).toBe("string");
      expect(w.length).toBeGreaterThan(0);
    }

    expect(VALID_SEVERITY).toContain(p.severity);
    expect(VALID_FREQUENCY).toContain(p.frequency);

    expect(Array.isArray(p.root_causes)).toBe(true);
    expect(p.root_causes.length).toBeGreaterThan(0);
    for (const r of p.root_causes) {
      expect(typeof r).toBe("string");
      expect(r.length).toBeGreaterThan(0);
    }

    expect(typeof p.accepted_as_normal).toBe("boolean");
  }

  // All most_cited IDs should reference actual problems
  const problemIds = new Set(result.problems.map((p) => p.id));
  for (const citedId of result.most_cited) {
    expect(problemIds.has(citedId)).toBe(true);
  }
}

// ── Setup ────────────────────────────────────────────────────

beforeAll(() => {
  configureLLM({ useMock: true });
});

// ── Tests ────────────────────────────────────────────────────

describe("Friction — Restaurant SaaS", () => {
  test("produces complete problem landscape for restaurant SaaS", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    validateProblemLandscape(result);

    // Industry-specific: should find high turnover (73% documented in corpus)
    const turnoverProblem = result.problems.find(
      (p) => p.id.toLowerCase().includes("turnover")
    );
    expect(turnoverProblem).toBeDefined();
    expect(turnoverProblem!.severity).toBe("critical");
    expect(turnoverProblem!.who_feels_it.length).toBeGreaterThan(0);
  });

  test("distinguishes accepted-as-normal from actively-complained problems", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    // At least one problem should be accepted as normal
    const acceptedProblems = result.problems.filter((p) => p.accepted_as_normal);
    expect(acceptedProblems.length).toBeGreaterThan(0);

    // At least one problem should NOT be accepted as normal
    const complainedProblems = result.problems.filter((p) => !p.accepted_as_normal);
    expect(complainedProblems.length).toBeGreaterThan(0);
  });

  test("all severity values are valid enum members", async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    const result = await analyze(query, corpus);

    for (const p of result.problems) {
      expect(VALID_SEVERITY.includes(p.severity as typeof VALID_SEVERITY[number])).toBe(true);
      expect(VALID_FREQUENCY.includes(p.frequency as typeof VALID_FREQUENCY[number])).toBe(true);
    }
  });
});

describe("Friction — Climate Tech", () => {
  test("produces complete problem landscape for climate tech", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    validateProblemLandscape(result);

    // Industry-specific: should find regulatory uncertainty (cited by 47% of founders)
    const regulatoryProblem = result.problems.find(
      (p) =>
        p.id.toLowerCase().includes("regulat") ||
        p.description.toLowerCase().includes("regulat")
    );
    expect(regulatoryProblem).toBeDefined();
  });

  test("identifies climate-specific root causes, not generic ones", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    // At least one problem should have climate-specific root causes
    const climateKeywords = [
      "carbon",
      "climate",
      "emission",
      "energy",
      "grid",
      "renewable",
      "policy",
      "regulation",
      "ira",
      "capex",
      "mrv",
    ];
    const hasClimateRootCause = result.problems.some((p) =>
      p.root_causes.some((rc) =>
        climateKeywords.some((kw) => rc.toLowerCase().includes(kw))
      )
    );
    expect(hasClimateRootCause).toBe(true);
  });

  test("severity values are valid", async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    const result = await analyze(query, corpus);

    for (const p of result.problems) {
      expect(VALID_SEVERITY.includes(p.severity as typeof VALID_SEVERITY[number])).toBe(true);
      expect(VALID_FREQUENCY.includes(p.frequency as typeof VALID_FREQUENCY[number])).toBe(true);
    }
  });
});

describe("Friction — Error handling", () => {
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
