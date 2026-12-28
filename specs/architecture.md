# Architecture and engineering contract

## Stack
React + strict TypeScript + Vite + Tailwind CSS (use the Vite plugin if using Tailwind v4); @xyflow/react for graph, lucide-react for icons, Recharts for useful chart views, Vitest for domain tests, ESLint. Use npm and commit package-lock.json. Verify version compatibility instead of blindly pinning outdated versions. Prefer native browser File API and JSON parsing. No backend for MVP.

## Structure (adapt gently to Vite defaults)
```
src/
  App.tsx
  main.tsx
  index.css
  components/             # shell, common controls, accessible states
  features/
    traces/               # importer, schema validation, timeline UI
    dashboard/            # metrics UI, error and detail view
    graph/                # node/edge rendering
    testing/              # assertion editor/results, comparison
    runtime/              # Phase 6 adapter and agent UI
  domain/
    trace/                # types, validation, normalize, selectors
    assertions/           # typed definitions, evaluation
    comparison/           # pure baseline vs candidate algorithms
  utils/
  fixtures/               # synthetic, reviewed public fixtures only
  test/                   # setup or domain test helpers
public/                   # static assets; Phase 6 conforming agent artifacts
specs/
local-data/               # ignored, original trace (deny dev-server access)
```

## Data flow
User file or approved demo fixture -> size/type guard -> JSON parse -> versioned structural validation -> normalized events and spans -> derived run model -> UI / graph / tests / regression.

Phase 6: supported official runtime adapter -> capture/export v1 JSON where supported -> same parser and pipeline. Do not couple domain code to runtime implementation.

## Interfaces (suggested, exact signatures may evolve)
- parseTrace(input: unknown): ParseResult — discriminated success {trace, warnings} or failure {issues}; no exceptions for routine invalid input.
- normalizeTrace(trace: TraceV1): NormalizedTrace — immutable events, spans, index, root runs, diagnostics.
- selectRun(normalized, runId): RunView — selects only descendants of that root; compile events with null parent are session context, not part of run timing.
- deriveMetrics(run): RunMetrics — pure selectors, timing provenance and availability flags.
- buildCommunicationGraph(run): GraphModel — observed network-level nodes and remote call spans grouped as edges with evidence IDs; display agent invocations in detail view.
- evaluateSuite(run, suite): AssertionResult[] — pure, deterministic, no network/eval.
- compareRuns(baseline, candidate, suite): ComparisonResult — signed deltas and classified assertion transitions.
- RuntimeAdapter (Phase 6): implement only verified APIs, expose supported status, run/capture capability and normalized trace source; no guessed imports.

## State
React state + context or lifted reducer is enough. Store one current normalized trace, selected root run, UI filter state, assertion suite and optional baseline/candidate snapshots. Do not duplicate derived metrics in state. Memoize selectors by trace/run. Retain private traces in memory only; reset/removal releases references. Do not import local-data files as modules or copy them into public/dist. Explicitly deny dev-server access to local-data and preserve the Vite version’s default deny rules. Optional export is user initiated, no telemetry.

## Correctness & robustness
- Raw event count, span count, run outcome, model count and error count are different concepts.
- Validation uses unknown and type guards or a small schema library; no unsafe uncontrolled any. Preserve extra fields, treat unknown event kinds as data.
- Timestamps are trace-relative numeric values (milliseconds), not universal dates. Only wall is Unix ms; treat as contextual. Prefer explicit terminal duration; otherwise derive if valid. Nested durations overlap; never sum all spans as elapsed time.
- Bound import to 10 MiB initially; show actionable errors without destroying current good trace. File extension is a hint, content is authoritative. Render strings as text. No raw HTML, eval, or arbitrary fetch.
- Stable sorting, efficient Map indices, reachable-parent traversal with cycle detection. Paginate/filter raw events; collapse updates by default. Keep 404-event baseline responsive without a worker; consider a worker only if measured need.
- Accessible desktop-first responsive layouts; keyboard controls, status text as well as color, empty/retry states. Do not require screenshots to understand errors.

## Quality gates
npm run lint, npm test (non-watch), npm run build. A focused browser/manual smoke test. Never mask failures. Add deterministic tests for domain logic in each phase. Record exact package/tool versions and any dependency/licensing concerns in the implementation README.
