// Cast — Participant Mapper Tests
// Tests structural reasoning: maps industry participant ecosystem.
//
// Run with: bun test

import { describe, test, expect, beforeAll } from "bun:test";
import { analyze } from "./index";
import { configureLLM } from "@parallax/shared";
import { fetchMockCorpus } from "@parallax/retrieve";
import type { StructuredQuery, ParticipantMap } from "@parallax/shared";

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

const VALID_CONCENTRATION = ["fragmented", "moderate", "concentrated"];
const VALID_BARGAINING = ["low", "medium", "high"];
const VALID_COMPETITOR_TYPE = ["incumbent", "challenger", "niche"];
const VALID_THREAT = ["low", "medium", "high"];

function validateParticipantMap(result: ParticipantMap): void {
  // All six categories must be arrays
  expect(Array.isArray(result.suppliers)).toBe(true);
  expect(Array.isArray(result.buyers)).toBe(true);
  expect(Array.isArray(result.competitors)).toBe(true);
  expect(Array.isArray(result.complements)).toBe(true);
  expect(Array.isArray(result.new_entrants)).toBe(true);
  expect(Array.isArray(result.substitutes)).toBe(true);

  // At least some participants should be found
  const totalParticipants =
    result.suppliers.length +
    result.buyers.length +
    result.competitors.length +
    result.complements.length +
    result.new_entrants.length +
    result.substitutes.length;
  expect(totalParticipants).toBeGreaterThan(0);
}

// ── Setup ────────────────────────────────────────────────────

beforeAll(() => {
  configureLLM({ useMock: true });
});

// ── Tests ────────────────────────────────────────────────────

describe("Cast — Restaurant SaaS", () => {
  let result: ParticipantMap;

  beforeAll(async () => {
    const query = makeQuery("restaurant SaaS");
    const corpus = await fetchMockCorpus("restaurant SaaS");
    result = await analyze(query, corpus);
  });

  test("produces complete participant map", () => {
    validateParticipantMap(result);
  });

  test("identifies suppliers with valid attributes", () => {
    expect(result.suppliers.length).toBeGreaterThan(0);
    for (const s of result.suppliers) {
      expect(typeof s.name).toBe("string");
      expect(s.name.length).toBeGreaterThan(0);
      expect(typeof s.role).toBe("string");
      expect(s.role.length).toBeGreaterThan(0);
      expect(VALID_CONCENTRATION).toContain(s.concentration);
      expect(VALID_BARGAINING).toContain(s.bargaining_power);
    }
  });

  test("identifies buyers with valid segments", () => {
    expect(result.buyers.length).toBeGreaterThan(0);
    for (const b of result.buyers) {
      expect(typeof b.segment).toBe("string");
      expect(b.segment.length).toBeGreaterThan(0);
      expect(typeof b.characteristics).toBe("string");
      expect(b.characteristics.length).toBeGreaterThan(0);
      expect(VALID_CONCENTRATION).toContain(b.concentration);
    }
  });

  test("identifies competitors with valid types", () => {
    expect(result.competitors.length).toBeGreaterThan(0);
    for (const c of result.competitors) {
      expect(typeof c.name).toBe("string");
      expect(c.name.length).toBeGreaterThan(0);
      expect(VALID_COMPETITOR_TYPE).toContain(c.type);
    }
  });

  test("new entrants have threat levels and barriers", () => {
    for (const e of result.new_entrants) {
      expect(VALID_THREAT).toContain(e.threat_level);
      expect(Array.isArray(e.barriers)).toBe(true);
    }
  });

  test("substitutes have source industry and threat level", () => {
    for (const s of result.substitutes) {
      expect(typeof s.name).toBe("string");
      expect(s.name.length).toBeGreaterThan(0);
      expect(typeof s.source_industry).toBe("string");
      expect(s.source_industry.length).toBeGreaterThan(0);
      expect(VALID_THREAT).toContain(s.threat_level);
    }
  });

  test("complements reference relationship effects", () => {
    for (const c of result.complements) {
      expect(typeof c.name).toBe("string");
      expect(c.name.length).toBeGreaterThan(0);
      expect(typeof c.relationship).toBe("string");
      expect(c.relationship.length).toBeGreaterThan(0);
    }
  });
});

describe("Cast — Climate Tech", () => {
  let result: ParticipantMap;

  beforeAll(async () => {
    const query = makeQuery("climate tech");
    const corpus = await fetchMockCorpus("climate tech");
    result = await analyze(query, corpus);
  });

  test("produces complete participant map", () => {
    validateParticipantMap(result);
  });

  test("suppliers have climate-relevant roles", () => {
    expect(result.suppliers.length).toBeGreaterThan(0);
    const allRoles = result.suppliers.map((s) => s.role).join(" ").toLowerCase();
    const hasRelevantRole =
      allRoles.includes("mineral") ||
      allRoles.includes("semiconductor") ||
      allRoles.includes("equipment") ||
      allRoles.includes("data") ||
      allRoles.includes("material");
    expect(hasRelevantRole).toBe(true);
  });

  test("competitors are climate tech relevant", () => {
    expect(result.competitors.length).toBeGreaterThan(0);
    const allNames = result.competitors.map((c) => c.name).join(" ").toLowerCase();
    // Should include recognizable climate tech company types
    const hasRelevantCompany =
      allNames.includes("carbon") ||
      allNames.includes("climate") ||
      allNames.includes("energy") ||
      allNames.includes("watershed") ||
      allNames.includes("climeworks") ||
      allNames.includes("persefoni");
    expect(hasRelevantCompany).toBe(true);
  });
});

describe("Cast — Error handling", () => {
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
