// Flow — Value Chain Analyzer Tests
// Tests structural reasoning: decomposes industry value chain.
//
// Run with: bun test

import { describe, test, expect, beforeAll } from "bun:test";
import { analyze } from "./index";
import { configureLLM } from "@parallax/shared";
import { fetchMockCorpus } from "@parallax/retrieve";
import type { StructuredQuery, ValueChain } from "@parallax/shared";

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

const VALID_MARGIN = ["low", "medium", "high"];

function validateValueChain(result: ValueChain): void {
  // Stages
  expect(Array.isArray(result.stages)).toBe(true);
  expect(result.stages.length).toBeGreaterThan(0);

  for (const stage of result.stages) {
    expect(typeof stage.stage).toBe("string");
    expect(stage.stage.length).toBeGreaterThan(0);

    expect(typeof stage.description).toBe("string");
    expect(stage.description.length).toBeGreaterThan(0);

    expect(Array.isArray(stage.players)).toBe(true);
    expect(stage.players.length).toBeGreaterThan(0);
    for (const p of stage.players) {
      expect(typeof p).toBe("string");
      expect(p.length).toBeGreaterThan(0);
    }

    expect(typeof stage.value_add).toBe("string");
    expect(stage.value_add.length).toBeGreaterThan(0);

    expect(VALID_MARGIN).toContain(stage.margin_characteristics);
  }

  // Value concentration
  expect(typeof result.value_concentration).toBe("string");
  expect(result.value_concentration.length).toBeGreaterThan(0);

  // Key dependencies
  expect(Array.isArray(result.key_dependencies)).toBe(true);
  expect(result.key_dependencies.length).toBeGreaterThan(0);
  for (const dep of result.key_dependencies) {
    expect(typeof dep).toBe("string");
    expect(dep.length).toBeGreaterThan(0);
  }

  // Revenue flows
  expect(typeof result.revenue_flows).toBe("string");
  expect(result.revenue_flows.length).toBeGreaterThan(0);
}

// ── Setup ────────────────────────────────────────────────────

beforeAll(() => {
  configureLLM({ useMock: true });
});

// ── Tests ────────────────────────────────────────────────────

describe("Flow — Restaurant SaaS", () => {
  let result: ValueChain;

  beforeAll(async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    result = await analyze(query, corpus);
  });

  test("produces complete value chain with multiple stages", () => {
    validateValueChain(result);
    expect(result.stages.length).toBeGreaterThanOrEqual(3);
  });

  test("stages have meaningful names (not placeholders)", () => {
    const stageNames = result.stages.map((s) => s.stage).join(" ").toLowerCase();
    const hasMeaningfulNames =
      stageNames.includes("payment") ||
      stageNames.includes("software") ||
      stageNames.includes("hardware") ||
      stageNames.includes("development") ||
      stageNames.includes("operation") ||
      stageNames.includes("platform") ||
      stageNames.includes("data") ||
      stageNames.includes("sales") ||
      stageNames.includes("distribution");
    expect(hasMeaningfulNames).toBe(true);
  });

  test("identifies at least one high-margin stage", () => {
    const highMarginStages = result.stages.filter(
      (s) => s.margin_characteristics === "high"
    );
    expect(highMarginStages.length).toBeGreaterThan(0);
  });

  test("value concentration describes WHERE margin pools", () => {
    const conc = result.value_concentration.toLowerCase();
    // Should describe concentration location
    const hasLocation =
      conc.includes("payment") ||
      conc.includes("processing") ||
      conc.includes("platform") ||
      conc.includes("software") ||
      conc.includes("data") ||
      conc.includes("development");
    expect(hasLocation).toBe(true);
  });

  test("key dependencies include critical inputs", () => {
    const deps = result.key_dependencies.join(" ").toLowerCase();
    // Should mention concrete dependencies
    const hasConcreteDep =
      deps.includes("payment") ||
      deps.includes("cloud") ||
      deps.includes("hardware") ||
      deps.includes("integration") ||
      deps.includes("restaurant") ||
      deps.includes("network") ||
      deps.includes("infrastructure");
    expect(hasConcreteDep).toBe(true);
  });

  test("revenue flows describe money movement", () => {
    const flows = result.revenue_flows.toLowerCase();
    expect(flows.length).toBeGreaterThan(50); // Should be a substantive description
    const hasFlowTerms =
      flows.includes("pay") ||
      flows.includes("fee") ||
      flows.includes("revenue") ||
      flows.includes("subscription") ||
      flows.includes("transaction") ||
      flows.includes("commission") ||
      flows.includes("flow");
    expect(hasFlowTerms).toBe(true);
  });
});

describe("Flow — Climate Tech", () => {
  let result: ValueChain;

  beforeAll(async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    result = await analyze(query, corpus);
  });

  test("produces complete value chain with multiple stages", () => {
    validateValueChain(result);
    expect(result.stages.length).toBeGreaterThanOrEqual(3);
  });

  test("stages reflect climate tech domain", () => {
    const stageNames = result.stages.map((s) => s.stage).join(" ").toLowerCase();
    const hasClimateRelevance =
      stageNames.includes("manufacturing") ||
      stageNames.includes("raw material") ||
      stageNames.includes("energy") ||
      stageNames.includes("carbon") ||
      stageNames.includes("development") ||
      stageNames.includes("deployment") ||
      stageNames.includes("measurement") ||
      stageNames.includes("verification") ||
      stageNames.includes("mrv");
    expect(hasClimateRelevance).toBe(true);
  });

  test("value concentration identifies profit pools", () => {
    expect(result.value_concentration.length).toBeGreaterThan(50);
  });

  test("key dependencies include policy and infrastructure", () => {
    const deps = result.key_dependencies.join(" ").toLowerCase();
    const hasKeyDep =
      deps.includes("policy") ||
      deps.includes("regulation") ||
      deps.includes("grid") ||
      deps.includes("infrastructure") ||
      deps.includes("mineral") ||
      deps.includes("supply") ||
      deps.includes("carbon price");
    expect(hasKeyDep).toBe(true);
  });
});

describe("Flow — Error handling", () => {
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
