// ============================================================================
// Parallax Shared Type System
// Version 1.0 — canonical type definitions per architecture.md
// Every type contract defined here is the single source of truth.
// No package should redefine types that belong in @parallax/shared.
// ============================================================================

// ---------------------------------------------------------------------------
// Input Processing Types
// ---------------------------------------------------------------------------

/** Raw free-text user input as received from the user interface. */
export interface RawUserInput {
  text: string; // free-text, e.g. "SaaS analytics for restaurants"
  session_context?: {
    previous_queries?: string[];
    user_domain?: string;
  };
}

/** Structured query produced by Orient after disambiguating user input. */
export interface StructuredQuery {
  industry: {
    name: string; // canonical industry name
    naics_code?: string; // industry classification code if identifiable
    aliases: string[]; // alternative names
  };
  subdomains: Array<{
    name: string;
    scope: "broad" | "narrow";
  }>;
  intent: "specific_industry" | "discovery" | "ambiguous";
  confidence: number; // 0.0-1.0 — how confident Orient is in this identification
  depth: "summary" | "comprehensive";
}

/** Request to Discover when the user has no specific industry in mind. */
export interface DiscoveryRequest {
  signals?: {
    skills?: string[];
    interests?: string[];
    capital?: "bootstrapped" | "seed" | "venture";
    trend_preferences?: string[];
    exclude_domains?: string[];
  };
}

/** Candidate industries produced by Discover for user selection. */
export interface CandidateIndustries {
  candidates: Array<{
    industry: {
      name: string;
      aliases: string[];
    };
    summary: string;
    signals: {
      trend_relevance?: "rising" | "stable" | "declining";
      founder_accessibility?: "low_barrier" | "moderate" | "capital_intensive";
      knowledge_richness?: "well_documented" | "moderate" | "opaque";
    };
  }>;
  ranked: boolean;
}

// ---------------------------------------------------------------------------
// Knowledge Infrastructure Types
// ---------------------------------------------------------------------------

/** A single document retrieved from a knowledge source. */
export interface KnowledgeDocument {
  content: string;
  url?: string;
  title?: string;
  publication_date?: string;
  relevance_score: number; // 0.0-1.0
}

/** One source's worth of retrieved documents. */
export interface KnowledgeSource {
  source_id: string;
  source_type:
    | "search_api"
    | "public_dataset"
    | "structured_db"
    | "government"
    | "academic"
    | "llm_knowledge";
  reliability_tier: 1 | 2 | 3; // 1=authoritative, 2=reputable, 3=supplementary
  fetched_at: string;
  documents: KnowledgeDocument[];
}

/** The complete corpus of knowledge gathered by Retrieve for a single query. */
export interface CuratedKnowledgeCorpus {
  query_id: string;
  fetched_at: string; // ISO timestamp
  industry: string;
  sources: KnowledgeSource[];
}

/** A single entry in the Source Registry catalog. */
export interface SourceRegistryEntry {
  source_id: string;
  name: string;
  type:
    | "search_api"
    | "public_dataset"
    | "structured_db"
    | "government"
    | "academic"
    | "llm_knowledge";
  reliability_tier: 1 | 2 | 3;
  access: {
    method: "api" | "download" | "query";
    endpoint?: string;
    rate_limit?: {
      requests: number;
      period: "second" | "minute" | "hour" | "day";
    };
  };
  relevance: {
    domains: string[]; // NAICS codes or industry categories this source covers
    dimensions: Array<
      | "overview"
      | "participants"
      | "value_chain"
      | "problems"
      | "solutions"
      | "trends"
      | "risks"
      | "market_size"
      | "opportunities"
    >;
  };
  freshness_ttl_hours: number;
}

/** The Source Registry: a declarative catalog of knowledge sources. */
export type SourceRegistry = SourceRegistryEntry[];

/** Cache configuration for the Caching Layer. */
export interface CacheConfig {
  default_ttls: {
    market_data_hours: number; // default: 720
    company_funding_hours: number; // default: 168
    news_events_hours: number; // default: 24
    government_stats_hours: number; // default: 2160
    llm_knowledge_hours: number; // default: 720
  };
  max_entries: number;
  eviction_policy: "lru" | "ttl" | "fifo";
}

// ---------------------------------------------------------------------------
// Reasoning Output Types — Structural
// ---------------------------------------------------------------------------

/** Landscape — Industry Primer */
export interface IndustryOverview {
  description: string;
  mechanics: string;
  business_models: string[];
  key_metrics: Array<{
    metric: string;
    typical_range?: string;
    source?: string;
  }>;
  lifecycle_stage: "nascent" | "growing" | "mature" | "declining";
  history: string;
  regulatory_environment: string;
}

/** Cast — Participant Mapper */
export interface ParticipantMap {
  suppliers: Array<{
    name: string;
    role: string;
    concentration: "fragmented" | "moderate" | "concentrated";
    bargaining_power: "low" | "medium" | "high";
  }>;
  buyers: Array<{
    segment: string;
    characteristics: string;
    concentration: "fragmented" | "moderate" | "concentrated";
  }>;
  competitors: Array<{
    name: string;
    type: "incumbent" | "challenger" | "niche";
    market_position?: string;
  }>;
  complements: Array<{
    name: string;
    relationship: string;
  }>;
  new_entrants: Array<{
    name?: string;
    threat_level: "low" | "medium" | "high";
    barriers: string[];
  }>;
  substitutes: Array<{
    name: string;
    source_industry: string;
    threat_level: "low" | "medium" | "high";
  }>;
}

/** Flow — Value Chain Analyzer */
export interface ValueChain {
  stages: Array<{
    stage: string;
    description: string;
    players: string[];
    value_add: string;
    margin_characteristics: "low" | "medium" | "high";
    bottlenecks?: string[];
  }>;
  value_concentration: string;
  key_dependencies: string[];
  revenue_flows: string;
}

// ---------------------------------------------------------------------------
// Reasoning Output Types — Analytical
// ---------------------------------------------------------------------------

/** Friction — Problem Identifier */
export interface ProblemLandscape {
  problems: Array<{
    id: string;
    description: string;
    who_feels_it: string[];
    severity: "annoyance" | "pain" | "critical";
    frequency: "rare" | "regular" | "constant";
    root_causes: string[];
    accepted_as_normal: boolean;
  }>;
  most_cited: string[]; // problem IDs most frequently mentioned
}

/** Remedy — Solution Analyst */
export interface SolutionLandscape {
  solutions: Array<{
    id: string;
    description: string;
    provider: string;
    provider_type: "startup" | "enterprise" | "open_source" | "service" | "manual";
    maturity: "established" | "growing" | "emerging" | "experimental";
    addressed_problem_description: string;
    gaps: string[];
    switching_cost: "low" | "medium" | "high";
  }>;
  uncovered_problems: string[];
}

/** Drift — Trend Detector */
export interface TrendAnalysis {
  trends: Array<{
    id: string;
    description: string;
    category:
      | "technological"
      | "regulatory"
      | "consumer_behavior"
      | "economic"
      | "demographic";
    direction: "accelerating" | "stable" | "decelerating" | "emerging";
    evidence_strength: "well_documented" | "growing_consensus" | "early_signal";
    time_horizon: "now" | "1-2_years" | "3-5_years" | "5+_years";
    impact_magnitude: "transformative" | "significant" | "moderate" | "minor";
  }>;
}

/** Exposure — Risk Assessor */
export interface RiskAssessment {
  risks: Array<{
    id: string;
    description: string;
    category: "market" | "execution" | "regulatory" | "technology" | "macro";
    likelihood: "low" | "medium" | "high";
    impact: "low" | "medium" | "high";
    mitigable: boolean;
    mitigation_approaches?: string[];
  }>;
  risk_profile: "low_risk" | "moderate_risk" | "high_risk";
}

/** Scale — Market Sizer */
export interface MarketSize {
  tam?: {
    value: string;
    currency: string;
    year: number;
    source: string;
    methodology: "reported" | "estimated" | "projected";
  };
  sam?: {
    value: string;
    currency: string;
    year: number;
    source: string;
    methodology: string;
  };
  som?: {
    value: string;
    currency: string;
    year: number;
    source: string;
    methodology: string;
  };
  growth_rate: {
    historical?: { rate: string; period: string; source: string };
    projected?: { rate: string; period: string; source: string };
  };
  geography_breakdown?: Array<{ region: string; share: string }>;
  unit_economics?: {
    typical_revenue_model: string;
    typical_margins?: string;
    customer_acquisition_cost?: string;
    lifetime_value?: string;
  };
  data_quality_note: string;
}

// ---------------------------------------------------------------------------
// Reasoning Output Types — Synthetic
// ---------------------------------------------------------------------------

/** Prospect — Opportunity Scout */
export interface OpportunityAnalysis {
  opportunities: Array<{
    id: string;
    description: string;
    rationale: string;
    source_signal: string;
    buildable_business_types: string[];
    required_capabilities: string[];
    feasibility: "low_barrier" | "moderate" | "ambitious";
    risks: string[];
  }>;
  most_promising: string[];
  methodology_note: string;
}

// ---------------------------------------------------------------------------
// Quality Infrastructure Types
// ---------------------------------------------------------------------------

/** A single evidence citation linking a claim to a source. */
export interface EvidenceCitation {
  source_id: string;
  document_index: number;
  excerpt: string;
}

/** Verification flag classification. */
export type VerificationFlag =
  | "well_supported"
  | "weakly_supported"
  | "speculation"
  | "contradicted";

/** A gap in the knowledge corpus — a question that couldn't be answered. */
export interface KnowledgeGap {
  question: string;
  why_important: string;
}

/** Cross-component contradiction between two claims. */
export interface CrossComponentContradiction {
  claim_a: { component: string; claim_id: string; text: string };
  claim_b: { component: string; claim_id: string; text: string };
  nature: string;
}

/** A reasoning output wrapped with verification metadata. */
export interface Verified<T> {
  data: T;
  evidence: Record<string, EvidenceCitation[]>;
  confidence: Record<string, number>;
  flags: Record<string, VerificationFlag[]>;
  gaps: KnowledgeGap[];
  cross_component_contradictions?: CrossComponentContradiction[];
}

/** Request to the Verify engine for a single component's output. */
export interface VerificationRequest {
  component: string;
  output: object;
  corpus: CuratedKnowledgeCorpus;
}

// ---------------------------------------------------------------------------
// Presentation Types
// ---------------------------------------------------------------------------

/** Request to Compose for assembling the final report. */
export interface CompositionRequest {
  query: StructuredQuery;
  verified: {
    landscape: Verified<IndustryOverview>;
    cast: Verified<ParticipantMap>;
    flow: Verified<ValueChain>;
    friction: Verified<ProblemLandscape>;
    remedy: Verified<SolutionLandscape>;
    drift: Verified<TrendAnalysis>;
    exposure: Verified<RiskAssessment>;
    scale: Verified<MarketSize>;
    prospect: Verified<OpportunityAnalysis>;
  };
  evidence_summary: {
    total_claims: number;
    well_supported_pct: number;
    weakly_supported_pct: number;
    speculation_pct: number;
  };
}

/** A single section of the final report. */
export interface ReportSection {
  title: string;
  content: string;
  confidence: "high" | "medium" | "low";
}

/** The complete user-facing market intelligence report. */
export interface FinalReport {
  executive_summary: string;
  sections: ReportSection[];
  appendix: {
    sources: Array<{
      source_id: string;
      name: string;
      type: string;
      reliability_tier: number;
    }>;
    methodology: string;
    confidence_summary: Record<string, unknown>;
    gaps_acknowledged: string[];
  };
}

// ---------------------------------------------------------------------------
// Orchestration Types
// ---------------------------------------------------------------------------

/** Status of a single phase within the pipeline. */
export type PhaseStatus = "pending" | "running" | "complete" | "failed" | "skipped";

/** Status of the overall pipeline. */
export type PipelineStatus =
  | "orienting"
  | "retrieving"
  | "reasoning"
  | "verifying"
  | "composing"
  | "complete"
  | "failed";

/** Phase detail within the pipeline state. */
export interface PhaseState {
  status: PhaseStatus;
  started_at?: string;
  completed_at?: string;
  error?: { code: string; message: string };
}

/** Full pipeline state as persisted by the Pipeline State Store. */
export interface PipelineState {
  request_id: string;
  status: PipelineStatus;
  phases: Record<string, PhaseState>;
  outputs: Record<string, object>;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Error Types
// ---------------------------------------------------------------------------

export interface AmbiguousQueryError {
  code: "ambiguous_query";
  message: string;
  candidates: Array<{ name: string; confidence: number }>;
}

export interface UnrecognizedDomainError {
  code: "unrecognized_domain";
  message: string;
  attempted_industry?: string;
}

export interface InsufficientSignalsError {
  code: "insufficient_signals";
  message: string;
  missing_dimensions: string[];
}

export interface SourceUnavailableError {
  code: "source_unavailable";
  message: string;
  source_id: string;
  remaining_sources: string[];
}

export interface CorpusTooThinError {
  code: "corpus_too_thin";
  message: string;
  document_count: number;
  minimum_required: number;
}

export interface MissingSectionError {
  code: "missing_section";
  message: string;
  section: string;
  reason: string;
}

/** Union of all domain errors in the Parallax system. */
export type ParallaxError =
  | AmbiguousQueryError
  | UnrecognizedDomainError
  | InsufficientSignalsError
  | SourceUnavailableError
  | CorpusTooThinError
  | MissingSectionError;

// ============================================================================
// Reasoning Component Contract
// ============================================================================

/**
 * Base contract for all reasoning components.
 * Every reasoning component (structural, analytical, synthetic) follows this shape.
 */
export interface ReasoningComponent<TInput extends StructuredQuery = StructuredQuery, TCorpus extends CuratedKnowledgeCorpus = CuratedKnowledgeCorpus, TOutput = unknown> {
  analyze(query: TInput, corpus: TCorpus, context?: Record<string, unknown>): Promise<TOutput>;
}
