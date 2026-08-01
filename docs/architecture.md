# Parallax — Canonical Architecture

*Version 1.0 — ratified architecture. All future development follows this document.*

---

## Product Identity

Parallax takes its name from the astronomical phenomenon: the apparent displacement of an object when viewed from different positions. The same object — an industry — reveals different truths depending on the angle you view it from.

Each reasoning component in Parallax is one viewing angle. Together, they produce a multidimensional understanding that no single perspective could yield.

> Don't waste your time researching. Spend your time building. We'll handle the research.

---

## Design Principles

Every component in Parallax — present and future — follows these principles:

1. **One question.** A reasoning component answers exactly one question. If it answers two, split it. Infrastructure components have one responsibility. No God components.

2. **Category-first.** Before designing any component, determine its category: Reasoning, Input Processing, Knowledge Infrastructure, Quality Infrastructure, Presentation, or Orchestration. The category determines the component's constraints and contract shape.

3. **Evidence-bound.** Every claim in every output must be traceable to supporting information in the knowledge corpus. Speculation must be labeled as such. This is non-negotiable.

4. **Independent by default.** Reasoning components must not require another reasoning component's output to function. They take the knowledge corpus as primary input. If a component benefits from upstream analysis, it receives it as optional context — never as a hard dependency.

5. **Named for its function.** Every component has a single-word name that describes what it does. The name is its identity in logs, contracts, and team conversation.

6. **Clean contract.** Every component has a well-defined input type, output type, and error surface. Internals are opaque to the rest of the system.

7. **The user sees none of this.** Components, categories, contracts — these are internal. The user only sees the final report.

---

## Component Categories

| Category | Purpose | Characteristics |
|---|---|---|
| **Input Processing** | Translate user intent into structured system targets | NLP/classification, not reasoning |
| **Knowledge Infrastructure** | Gather, store, and manage information | No analysis; provide raw material for reasoning |
| **Reasoning** | Produce understanding from evidence | Each answers one question; structural, analytical, or synthetic |
| **Quality Infrastructure** | Validate reasoning outputs against evidence | Mechanical checking, not analysis |
| **Presentation** | Assemble outputs into user-facing reports | Only user-facing category |
| **Orchestration** | Coordinate execution and manage state | Plumbing; no business logic |

---

## Reasoning Types

Reasoning components fall into three types, which determine their relationship to the knowledge corpus:

| Type | Nature | Examples | Independence |
|---|---|---|---|
| **Structural** | Extracts and organizes facts from documents | Landscape, Cast, Flow | Fully independent — different extraction lenses on the same corpus |
| **Analytical** | Detects patterns and signals across documents | Friction, Remedy, Drift, Exposure, Scale | Independent by default — different signal detection tasks |
| **Synthetic** | Reasons across multiple dimensions to produce higher-order insights | Prospect | Benefits from optional upstream context; must still function from raw corpus alone |

---

## Component Specification

### Input Processing

---

#### Orient — Query Understanding Engine

**Category:** Input Processing

**Question:** *What industry is the user asking about?*

**Responsibility:** Take raw free-text user input and normalize it into a structured query. Disambiguate vague references, identify the target industry, classify user intent.

**Input:**
```
RawUserInput: {
  text: string,              // free-text, e.g. "SaaS analytics for restaurants"
  session_context?: {        // optional: previous queries, user profile
    previous_queries?: string[],
    user_domain?: string
  }
}
```

**Output:**
```
StructuredQuery: {
  industry: {
    name: string,            // canonical industry name
    naics_code?: string,     // industry classification code if identifiable
    aliases: string[]        // alternative names
  },
  subdomains: Array<{
    name: string,
    scope: "broad" | "narrow"
  }>,
  intent: "specific_industry" | "discovery" | "ambiguous",
  confidence: 0.0-1.0,      // how confident Orient is in this identification
  depth: "summary" | "comprehensive"
}
```

**Infrastructure dependencies:** None

**Error surface:** `AmbiguousQuery` (multiple possible industries, returns candidates), `UnrecognizedDomain` (no industry matched)

---

#### Discover — Industry Discovery Engine

**Category:** Input Processing

**Question:** *What industries might be worth exploring?*

**Responsibility:** When the user has no specific industry in mind, generate candidate industries based on available signals. Divergent operation — produces breadth, not depth.

**Input:**
```
DiscoveryRequest: {
  signals?: {
    skills?: string[],
    interests?: string[],
    capital?: "bootstrapped" | "seed" | "venture",
    trend_preferences?: string[],
    exclude_domains?: string[]
  }
}
```

**Output:**
```
CandidateIndustries: {
  candidates: Array<{
    industry: { name: string, aliases: string[] },
    summary: string,          // 2-3 sentence description
    signals: {                // why this was suggested
      trend_relevance?: "rising" | "stable" | "declining",
      founder_accessibility?: "low_barrier" | "moderate" | "capital_intensive",
      knowledge_richness?: "well_documented" | "moderate" | "opaque"
    }
  }>,
  ranked: boolean
}
```

The user selects one candidate, which Orient then resolves into a `StructuredQuery`.

**Infrastructure dependencies:** Caching Layer (for previously discovered industry lists)

**Error surface:** `InsufficientSignals` (not enough to generate meaningful candidates — prompts user for more)

---

### Knowledge Infrastructure

---

#### Retrieve — Knowledge Retrieval Engine

**Category:** Knowledge Infrastructure

**Responsibility:** Given a structured query, gather relevant information from trusted sources. This is the research librarian — it knows where to look and how to fetch. Does not synthesize, analyze, or draw conclusions.

**Input:**
```
StructuredQuery  // from Orient
```

**Output:**
```
CuratedKnowledgeCorpus: {
  query_id: string,
  fetched_at: string,        // ISO timestamp
  industry: string,
  sources: Array<{
    source_id: string,
    source_type: "search_api" | "public_dataset" | "structured_db" | "government" | "academic" | "llm_knowledge",
    reliability_tier: 1 | 2 | 3,   // 1=authoritative, 2=reputable, 3=supplementary
    fetched_at: string,
    documents: Array<{
      content: string,
      url?: string,
      title?: string,
      publication_date?: string,
      relevance_score: 0.0-1.0
    }>
  }>
}
```

**Infrastructure dependencies:** Source Registry (determines where to fetch), Caching Layer (avoids redundant fetches)

**Error surface:** `SourceUnavailable` (a source is down — continues with remaining sources), `CorpusTooThin` (below minimum document threshold for meaningful analysis)

---

#### Source Registry

**Category:** Knowledge Infrastructure

**Responsibility:** Declarative catalog of every knowledge source Retrieve can draw from. Configuration, not code.

**Structure:**
```
SourceRegistry: Array<{
  source_id: string,
  name: string,
  type: "search_api" | "public_dataset" | "structured_db" | "government" | "academic" | "llm_knowledge",
  reliability_tier: 1 | 2 | 3,
  access: {
    method: "api" | "download" | "query",
    endpoint?: string,
    rate_limit?: { requests: number, period: "second" | "minute" | "hour" | "day" }
  },
  relevance: {
    domains: string[],         // NAICS codes or industry categories this source covers
    dimensions: Array<"overview" | "participants" | "value_chain" | "problems" | "solutions" | "trends" | "risks" | "market_size" | "opportunities">
  },
  freshness_ttl_hours: number
}>
```

**Why separate:** Adding or removing a source is an operational change, not a code change. The registry evolves independently of the retrieval logic.

---

#### Caching Layer

**Category:** Knowledge Infrastructure

**Responsibility:** Cache retrieval results per industry with dimension-aware freshness policies.

**Default TTLs:**
- Market data: 720 hours (30 days)
- Company/funding data: 168 hours (7 days)
- News/current events: 24 hours
- Government statistics: 2160 hours (90 days)
- LLM knowledge: 720 hours (30 days)

**Interface:** Transparent to Retrieve — sits between Retrieve and external sources. Retrieve doesn't know whether a result came from cache or live fetch.

---

### Reasoning Components

All reasoning components share a common contract shape. They take the knowledge corpus as primary input, produce a typed structured output, and may optionally receive upstream context.

---

#### Landscape — Industry Primer

**Category:** Reasoning — Structural

**Question:** *What is this industry and how does it work?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
IndustryOverview: {
  description: string,           // what the industry produces, who it serves
  mechanics: string,             // how the industry operates day-to-day
  business_models: string[],     // dominant ways money is made
  key_metrics: Array<{
    metric: string,              // e.g. "average revenue per user"
    typical_range?: string,
    source?: string
  }>,
  lifecycle_stage: "nascent" | "growing" | "mature" | "declining",
  history: string,               // brief evolution of the industry
  regulatory_environment: string // high-level regulatory summary
}
```

---

#### Cast — Participant Mapper

**Category:** Reasoning — Structural

**Question:** *Who participates in this industry?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
ParticipantMap: {
  suppliers: Array<{
    name: string,
    role: string,
    concentration: "fragmented" | "moderate" | "concentrated",
    bargaining_power: "low" | "medium" | "high"
  }>,
  buyers: Array<{
    segment: string,
    characteristics: string,
    concentration: "fragmented" | "moderate" | "concentrated"
  }>,
  competitors: Array<{
    name: string,
    type: "incumbent" | "challenger" | "niche",
    market_position?: string
  }>,
  complements: Array<{
    name: string,
    relationship: string        // how it affects demand for the industry's products
  }>,
  new_entrants: Array<{
    name?: string,
    threat_level: "low" | "medium" | "high",
    barriers: string[]
  }>,
  substitutes: Array<{
    name: string,
    source_industry: string,
    threat_level: "low" | "medium" | "high"
  }>
}
```

---

#### Flow — Value Chain Analyzer

**Category:** Reasoning — Structural

**Question:** *How does value flow through this industry?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
ValueChain: {
  stages: Array<{
    stage: string,               // e.g. "Raw material extraction"
    description: string,
    players: string[],           // types of entities at this stage
    value_add: string,           // what this stage contributes
    margin_characteristics: "low" | "medium" | "high",
    bottlenecks?: string[]
  }>,
  value_concentration: string,   // where most margin/profit pools
  key_dependencies: string[],    // critical inputs or relationships
  revenue_flows: string          // how money moves between stages
}
```

---

#### Friction — Problem Identifier

**Category:** Reasoning — Analytical

**Question:** *What problems and pain points exist in this industry?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
ProblemLandscape: {
  problems: Array<{
    id: string,
    description: string,
    who_feels_it: string[],      // which participants experience this
    severity: "annoyance" | "pain" | "critical",
    frequency: "rare" | "regular" | "constant",
    root_causes: string[],
    accepted_as_normal: boolean  // is this seen as "just how it is"?
  }>,
  most_cited: string[]           // problem IDs most frequently mentioned
}
```

---

#### Remedy — Solution Analyst

**Category:** Reasoning — Analytical

**Question:** *How are problems currently solved?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
SolutionLandscape: {
  solutions: Array<{
    id: string,
    description: string,
    provider: string,            // company, tool, service, or "manual process"
    provider_type: "startup" | "enterprise" | "open_source" | "service" | "manual",
    maturity: "established" | "growing" | "emerging" | "experimental",
    addressed_problem_description: string,  // which problem(s) this solves
    gaps: string[],              // what this solution doesn't address
    switching_cost: "low" | "medium" | "high"
  }>,
  uncovered_problems: string[]   // problem descriptions with no identified solution
}
```

---

#### Drift — Trend Detector

**Category:** Reasoning — Analytical

**Question:** *What forces are shaping this industry?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
TrendAnalysis: {
  trends: Array<{
    id: string,
    description: string,
    category: "technological" | "regulatory" | "consumer_behavior" | "economic" | "demographic",
    direction: "accelerating" | "stable" | "decelerating" | "emerging",
    evidence_strength: "well_documented" | "growing_consensus" | "early_signal",
    time_horizon: "now" | "1-2_years" | "3-5_years" | "5+_years",
    impact_magnitude: "transformative" | "significant" | "moderate" | "minor"
  }>
}
```

---

#### Exposure — Risk Assessor

**Category:** Reasoning — Analytical

**Question:** *What could go wrong?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
RiskAssessment: {
  risks: Array<{
    id: string,
    description: string,
    category: "market" | "execution" | "regulatory" | "technology" | "macro",
    likelihood: "low" | "medium" | "high",
    impact: "low" | "medium" | "high",
    mitigable: boolean,
    mitigation_approaches?: string[]
  }>,
  risk_profile: "low_risk" | "moderate_risk" | "high_risk"  // overall assessment
}
```

---

#### Scale — Market Sizer

**Category:** Reasoning — Analytical

**Question:** *How big is this market?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:** None

**Output:**
```
MarketSize: {
  tam?: {
    value: string,
    currency: string,
    year: number,
    source: string,
    methodology: "reported" | "estimated" | "projected"
  },
  sam?: { value: string, currency: string, year: number, source: string, methodology: string },
  som?: { value: string, currency: string, year: number, source: string, methodology: string },
  growth_rate: {
    historical?: { rate: string, period: string, source: string },
    projected?: { rate: string, period: string, source: string }
  },
  geography_breakdown?: Array<{ region: string, share: string }>,
  unit_economics?: {
    typical_revenue_model: string,
    typical_margins?: string,
    customer_acquisition_cost?: string,
    lifetime_value?: string
  },
  data_quality_note: string      // honest assessment of how reliable these numbers are
}
```

---

#### Prospect — Opportunity Scout

**Category:** Reasoning — Synthetic

**Question:** *What could be built here?*

**Primary input:** `StructuredQuery` + `CuratedKnowledgeCorpus`

**Optional context:**
- `Friction.output` — ProblemLandscape
- `Remedy.output` — SolutionLandscape
- `Drift.output` — TrendAnalysis
- `Flow.output` — ValueChain

Prospect is the only reasoning component that accepts optional upstream context. When available, it uses structured analysis to identify higher-quality opportunities. When unavailable (upstream component failed or timed out), Prospect works from the raw corpus alone — its output may be less incisive but will still be produced.

**Output:**
```
OpportunityAnalysis: {
  opportunities: Array<{
    id: string,
    description: string,          // what the opportunity is
    rationale: string,            // why it exists (gap, inefficiency, trend, underserved segment)
    source_signal: string,        // where this insight came from
    buildable_business_types: string[],  // e.g. "SaaS platform", "marketplace", "service business"
    required_capabilities: string[],
    feasibility: "low_barrier" | "moderate" | "ambitious",
    risks: string[]
  }>,
  most_promising: string[],      // opportunity IDs the scout considers strongest
  methodology_note: string       // whether upstream context was available for this analysis
}
```

---

### Quality Infrastructure

---

#### Verify — Evidence Verification Engine

**Category:** Quality Infrastructure

**Responsibility:** For every claim produced by every reasoning component, verify it has supporting evidence in the knowledge corpus. This is a mechanical operation — it asks "does the corpus support this claim?", not "is this claim correct?"

**Input:**
```
VerificationRequest: {
  component: string,             // which reasoning component produced this
  output: object,                // the component's output
  corpus: CuratedKnowledgeCorpus
}
```

**Output:**
```
Verified<T>: {
  data: T,                       // the original reasoning output, unchanged
  evidence: Record<string, Array<{  // claim_id → supporting citations
    source_id: string,
    document_index: number,
    excerpt: string
  }>>,
  confidence: Record<string, number>,  // claim_id → 0.0-1.0
  flags: Record<string, Array<"well_supported" | "weakly_supported" | "speculation" | "contradicted">>,
  gaps: Array<{
    question: string,            // a question the corpus couldn't answer
    why_important: string
  }>,
  cross_component_contradictions?: Array<{
    claim_a: { component: string, claim_id: string, text: string },
    claim_b: { component: string, claim_id: string, text: string },
    nature: string               // description of the contradiction
  }>
}
```

Verify is applied independently to each reasoning component's output. One component's weak evidence doesn't contaminate another's annotations. Cross-component contradictions are detected when all verified outputs are compared.

**Infrastructure dependencies:** CuratedKnowledgeCorpus (read-only)

---

### Presentation

---

#### Compose — Report Composer

**Category:** Presentation

**Responsibility:** Transform all verified reasoning outputs into a polished, readable market intelligence report. This is the only user-facing component.

**Input:**
```
CompositionRequest: {
  query: StructuredQuery,
  verified: {
    landscape: Verified<IndustryOverview>,
    cast: Verified<ParticipantMap>,
    flow: Verified<ValueChain>,
    friction: Verified<ProblemLandscape>,
    remedy: Verified<SolutionLandscape>,
    drift: Verified<TrendAnalysis>,
    exposure: Verified<RiskAssessment>,
    scale: Verified<MarketSize>,
    prospect: Verified<OpportunityAnalysis>
  },
  evidence_summary: {
    total_claims: number,
    well_supported_pct: number,
    weakly_supported_pct: number,
    speculation_pct: number
  }
}
```

**Output:**
```
FinalReport: {
  executive_summary: string,
  sections: [
    { title: "Industry Overview", content: string, confidence: "high" | "medium" | "low" },
    { title: "Participant Ecosystem", content: string, confidence: "high" | "medium" | "low" },
    { title: "Value Chain", content: string, confidence: "high" | "medium" | "low" },
    { title: "Problem Landscape", content: string, confidence: "high" | "medium" | "low" },
    { title: "Solution Landscape", content: string, confidence: "high" | "medium" | "low" },
    { title: "Trends & Forces", content: string, confidence: "high" | "medium" | "low" },
    { title: "Risk Assessment", content: string, confidence: "high" | "medium" | "low" },
    { title: "Market Size & Growth", content: string, confidence: "high" | "medium" | "low" },
    { title: "Opportunities", content: string, confidence: "high" | "medium" | "low" }
  ],
  appendix: {
    sources: Array<{ source_id: string, name: string, type: string, reliability_tier: number }>,
    methodology: string,
    confidence_summary: { ... },
    gaps_acknowledged: string[]
  }
}
```

**Error surface:** `MissingSection` (a reasoning component didn't produce output — report is generated with a noted gap rather than failing entirely)

---

### Orchestration

---

#### Conductor — Pipeline Coordinator

**Category:** Orchestration

**Responsibility:** Coordinate execution through all components. Manage ordering, parallelism, error handling, retries, and state. The conductor knows the pipeline but contains no business logic.

**Execution plan:**

```
Phase 1: [Orient]  OR  [Discover → user selection → Orient]
           │
Phase 2: [Retrieve]
           │
Phase 3: [Landscape] [Cast] [Flow] [Friction] [Remedy] [Drift] [Exposure] [Scale]
           │  (all run in parallel)
           │
Phase 4: [Prospect]  ← optional context from Friction, Remedy, Drift, Flow
           │
Phase 5: [Verify] × 9  (applied to each reasoning output, in parallel)
           │
Phase 6: [Compose]
           │
         User receives FinalReport
```

**Key properties:**
- Phase 3 runs all structural and analytical reasoning in parallel
- Phase 4 (Prospect) runs after Phase 3 because it may consume optional context
- Phase 5 verifies all outputs in parallel
- If any component in Phase 3 fails, the others continue. Prospect receives only the context that succeeded.
- If Prospect fails, Phase 5 still verifies the other 8 outputs. Compose generates a report with the Opportunities section noted as unavailable.

**Infrastructure dependencies:** Pipeline State Store (tracks progress and partial results)

---

#### Pipeline State Store

**Category:** Orchestration

**Responsibility:** Persist the state of in-flight research requests — current phase, per-component status, partial results, error details, retry counts.

**Structure (logical):**
```
PipelineState: {
  request_id: string,
  status: "orienting" | "retrieving" | "reasoning" | "verifying" | "composing" | "complete" | "failed",
  phases: Record<string, {
    status: "pending" | "running" | "complete" | "failed" | "skipped",
    started_at?: string,
    completed_at?: string,
    error?: { code: string, message: string }
  }>,
  outputs: Record<string, object>,  // partial outputs keyed by component name
  created_at: string,
  updated_at: string
}
```

---

## Complete Data Flow

```
USER INPUT
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: INPUT PROCESSING                                   │
│                                                             │
│  ┌──────────┐     ┌──────────┐                              │
│  │  Orient  │ OR  │ Discover │ → user picks → Orient        │
│  └────┬─────┘     └──────────┘                              │
│       │ StructuredQuery                                     │
└───────┼─────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: KNOWLEDGE INFRASTRUCTURE                           │
│                                                             │
│  ┌──────────┐    ┌────────────────┐    ┌─────────┐          │
│  │ Retrieve │───→│ Source Registry │    │  Cache  │          │
│  └────┬─────┘    └────────────────┘    └─────────┘          │
│       │ CuratedKnowledgeCorpus                              │
└───────┼─────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: STRUCTURAL + ANALYTICAL REASONING (parallel)       │
│                                                             │
│  ┌───────────┐ ┌──────┐ ┌──────┐ ┌──────────┐              │
│  │ Landscape │ │ Cast │ │ Flow │ │ Friction │  ... etc     │
│  └─────┬─────┘ └──┬───┘ └──┬───┘ └────┬─────┘              │
│        │          │        │          │                     │
│        │    8 unverified outputs                            │
└────────┼──────────┼────────┼──────────┼─────────────────────┘
         │          │        │          │
         │   ┌──────┘        └──────┐   │
         │   │  (optional context)  │   │
         ▼   ▼                     ▼   ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 4: SYNTHETIC REASONING                                │
│                                                             │
│  ┌──────────┐                                               │
│  │ Prospect │ ← optional: Friction, Remedy, Drift, Flow     │
│  └────┬─────┘                                               │
│       │                                                     │
│       │ 9 unverified outputs total                          │
└───────┼─────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 5: QUALITY INFRASTRUCTURE (parallel per component)    │
│                                                             │
│  ┌────────┐ ┌────────┐ ┌────────┐       ┌────────┐         │
│  │ Verify │ │ Verify │ │ Verify │  ...  │ Verify │  (×9)   │
│  └───┬────┘ └───┬────┘ └───┬────┘       └───┬────┘         │
│      │          │          │                 │              │
│      │    9 verified outputs                               │
└──────┼──────────┼──────────┼─────────────────┼──────────────┘
       │          │          │                 │
       ▼          ▼          ▼                 ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 6: PRESENTATION                                       │
│                                                             │
│  ┌─────────┐                                                │
│  │ Compose │                                                │
│  └────┬────┘                                                │
│       │ FinalReport                                         │
└───────┼─────────────────────────────────────────────────────┘
        │
        ▼
      USER
```

---

## Error Handling & Degradation

Parallax must never fail completely because one component failed.

**Per-component failure mode:**
- If a reasoning component fails or times out, its output is marked `unavailable` with an error code
- The Pipeline State Store records the failure
- Conductor continues with remaining components
- Verify skips unavailable components
- Compose generates the report with unavailable sections noted: *"This section could not be completed. [Brief reason.] The rest of the report is unaffected."*

**Minimum viable report:**
- Landscape must succeed for the report to be meaningful (it provides the industry definition)
- If Landscape fails, the pipeline terminates with a user-facing error
- All other components are individually optional — the report can ship with gaps

**Retry policy:**
- Retrieval: retry once on source timeout (different source), no retry on source unavailability
- Reasoning: no retry (deterministic given the same corpus — retrying won't change the outcome)
- Verification: retry once on transient error
- Composition: retry once on transient error

---

## Component Summary

| # | Name | Category | Type | Question |
|---|------|----------|------|----------|
| 1 | Orient | Input Processing | — | What industry is the user asking about? |
| 2 | Discover | Input Processing | — | What industries might be worth exploring? |
| 3 | Retrieve | Knowledge Infrastructure | — | (gathers relevant information from sources) |
| 4 | Source Registry | Knowledge Infrastructure | — | (catalogs available knowledge sources) |
| 5 | Caching Layer | Knowledge Infrastructure | — | (avoids redundant fetches) |
| 6 | **Landscape** | Reasoning | Structural | What is this industry and how does it work? |
| 7 | **Cast** | Reasoning | Structural | Who participates in this industry? |
| 8 | **Flow** | Reasoning | Structural | How does value flow through this industry? |
| 9 | **Friction** | Reasoning | Analytical | What problems and pain points exist? |
| 10 | **Remedy** | Reasoning | Analytical | How are problems currently solved? |
| 11 | **Drift** | Reasoning | Analytical | What forces are shaping this industry? |
| 12 | **Exposure** | Reasoning | Analytical | What could go wrong? |
| 13 | **Scale** | Reasoning | Analytical | How big is this market? |
| 14 | **Prospect** | Reasoning | Synthetic | What could be built here? |
| 15 | Verify | Quality Infrastructure | — | (validates claims against evidence) |
| 16 | Compose | Presentation | — | (assembles the final report) |
| 17 | Conductor | Orchestration | — | (coordinates pipeline execution) |
| 18 | Pipeline State Store | Orchestration | — | (persists in-flight state) |

---

## Notes for Implementation

1. **Reasoning component independence is the key architectural invariant.** Prospect's optional context is the only exception. Any future reasoning component that needs another's output as a hard dependency should be treated as a design smell — it may indicate that the two components should be one, or that the dependent component is actually synthetic.

2. **The Source Registry is the highest-priority operational concern after the pipeline works.** Without a well-curated registry, every reasoning component is starved of quality input. The registry should be versioned, reviewable, and easy to contribute to.

3. **Verify is the quality gate.** The evidence density KPI comes directly from Verify's output. If Verify reports low confidence across most components, either retrieval is weak or the reasoning components are over-claiming — both are actionable.

4. **Compose can evolve independently of everything else.** The report format, tone, structure, and delivery mechanism can change without touching any reasoning or infrastructure component. This is deliberate — presentation preferences will change faster than analysis quality.
