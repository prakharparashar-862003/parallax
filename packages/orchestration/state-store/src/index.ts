// Pipeline State Store
// Category: Orchestration
// Responsibility: Persist the state of in-flight research requests —
// current phase, per-component status, partial results, error details, retry counts.

import type { PipelineState, PhaseState, PhaseStatus } from "@parallax/shared";

/**
 * Create a new pipeline state entry for a research request.
 */
export async function createState(requestId: string): Promise<PipelineState> {
  // TODO: Initialize and persist a new PipelineState
  // - Set status to "orienting"
  // - Initialize all phases as "pending"
  // - Record created_at and updated_at timestamps

  throw new Error("StateStore.createState: not yet implemented");
}

/**
 * Update the status of a specific phase within a pipeline.
 */
export async function updatePhase(
  requestId: string,
  phaseName: string,
  phaseState: Partial<PhaseState>
): Promise<void> {
  // TODO: Update phase status, timestamps, error info
}

/**
 * Store a partial output from a component.
 */
export async function storeOutput(
  requestId: string,
  componentName: string,
  output: object
): Promise<void> {
  // TODO: Persist component output keyed by component name
}

/**
 * Retrieve the full pipeline state.
 */
export async function getState(
  requestId: string
): Promise<PipelineState | undefined> {
  // TODO: Look up state by request ID
  return undefined;
}

/**
 * Update the overall pipeline status.
 */
export async function updateStatus(
  requestId: string,
  status: PipelineState["status"]
): Promise<void> {
  // TODO: Update the top-level status field
}

export type { PipelineState, PhaseState, PhaseStatus };
