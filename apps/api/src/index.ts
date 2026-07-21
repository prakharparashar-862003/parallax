// @parallax/api — API Server
// Entry point for the Parallax API server.
// Serves as the gateway between the web UI and the pipeline conductor.

import type { RawUserInput, DiscoveryRequest, FinalReport } from "@parallax/shared";

/**
 * Start the API server. This will be called by the app entry point.
 * Exposes endpoints for:
 *   - POST /research — submit a new industry research request
 *   - GET /research/:id — poll for pipeline status/results
 *   - POST /discover — submit a discovery request
 */
export async function startServer(port: number = 3001): Promise<void> {
  // TODO: Implement API server
  // - Accept RawUserInput or DiscoveryRequest
  // - Route to Conductor.runPipeline
  // - Return request ID for polling
  // - Poll endpoint returns PipelineState → FinalReport when complete
  throw new Error("API server: not yet implemented");
}

export type { RawUserInput, DiscoveryRequest, FinalReport };
