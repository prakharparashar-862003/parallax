// Conductor — Pipeline Coordinator
// Category: Orchestration
// Responsibility: Coordinate execution through all components.
// Manage ordering, parallelism, error handling, retries, and state.
// No business logic — the conductor knows the pipeline but contains none.

import type {
  RawUserInput,
  DiscoveryRequest,
  FinalReport,
  PipelineState,
} from "@parallax/shared";

/**
 * Execute a full research pipeline from raw user input to final report.
 * Handles all 6 phases: Input → Retrieve → Reason → Prospect → Verify → Compose.
 */
export async function runPipeline(
  input: RawUserInput | DiscoveryRequest
): Promise<FinalReport> {
  // TODO: Implement pipeline orchestration
  //
  // Phase 1: Orient (or Discover → user selection → Orient)
  // Phase 2: Retrieve
  // Phase 3: Parallel reasoning — Landscape, Cast, Flow, Friction, Remedy, Drift, Exposure, Scale
  // Phase 4: Prospect (with optional context from Friction, Remedy, Drift, Flow)
  // Phase 5: Parallel verification — Verify × 9
  // Phase 6: Compose
  //
  // Key invariants:
  // - Phase 3 components run in parallel, failures don't block siblings
  // - Prospect receives only the context that succeeded
  // - If Prospect fails, the other 8 outputs are still verified
  // - Missing sections are noted in the report, not fatal
  // - If Landscape fails, the pipeline terminates

  throw new Error("Conductor: not yet implemented");
}

/**
 * Get the current state of a running or completed pipeline.
 */
export async function getPipelineState(
  requestId: string
): Promise<PipelineState | undefined> {
  // TODO: Query Pipeline State Store
  throw new Error("Conductor.getPipelineState: not yet implemented");
}

export type { RawUserInput, DiscoveryRequest, FinalReport, PipelineState };
