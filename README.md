# Parallax

> Don't waste your time researching. Spend your time building. We'll handle the research.

**Parallax** is a market intelligence platform that transforms founder research from weeks of scattered web browsing into a structured, evidence-based report — delivered in a fraction of the time.

Named after the astronomical phenomenon: the apparent displacement of an object when viewed from different positions. Each reasoning component in Parallax is one viewing angle. Together, they produce a multidimensional understanding that no single perspective could yield.

## Philosophy

1. **One question per component.** If it answers two, split it.
2. **Evidence-bound.** Every claim traces back to the knowledge corpus.
3. **Independent by default.** Reasoning components don't require each other's output.
4. **The user sees none of this.** Components are internal; only the final report surfaces.

## Component Overview

| # | Name | Category | Type | Question |
|---|------|----------|------|----------|
| 1 | Orient | Input Processing | — | What industry is the user asking about? |
| 2 | Discover | Input Processing | — | What industries might be worth exploring? |
| 3 | Retrieve | Knowledge Infrastructure | — | Gathers relevant information from sources |
| 4 | Source Registry | Knowledge Infrastructure | — | Catalogs available knowledge sources |
| 5 | Caching Layer | Knowledge Infrastructure | — | Avoids redundant fetches |
| 6 | Landscape | Reasoning | Structural | What is this industry and how does it work? |
| 7 | Cast | Reasoning | Structural | Who participates in this industry? |
| 8 | Flow | Reasoning | Structural | How does value flow through this industry? |
| 9 | Friction | Reasoning | Analytical | What problems and pain points exist? |
| 10 | Remedy | Reasoning | Analytical | How are problems currently solved? |
| 11 | Drift | Reasoning | Analytical | What forces are shaping this industry? |
| 12 | Exposure | Reasoning | Analytical | What could go wrong? |
| 13 | Scale | Reasoning | Analytical | How big is this market? |
| 14 | Prospect | Reasoning | Synthetic | What could be built here? |
| 15 | Verify | Quality Infrastructure | — | Validates claims against evidence |
| 16 | Compose | Presentation | — | Assembles the final report |
| 17 | Conductor | Orchestration | — | Coordinates pipeline execution |
| 18 | Pipeline State Store | Orchestration | — | Persists in-flight state |

## Development

```bash
# Install all workspace dependencies
bun install

# Type-check the entire monorepo
bun run typecheck

# Build all packages
bun run build
```

## Pipeline

```
User Input → [Orient | Discover] → Retrieve → [8 Reasoning Components] → Prospect → Verify × 9 → Compose → FinalReport
```

All 8 structural + analytical reasoning components run in parallel. Prospect optionally consumes upstream context. Verification is applied independently to each output. Compose never fails — missing sections are noted gracefully.
