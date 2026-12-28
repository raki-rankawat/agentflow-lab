# Interface specification

## Design direction
Clear developer-tool dashboard, original, restrained dark slate/charcoal surfaces, high contrast, blue/indigo primary accent, amber for incomplete/warnings and red for failures. Light theme optional. Avoid excessive animations, decoration, or unnecessary library complexity. Use real trace data, compact spacing, consistent typography, useful empty states, accessible labels.

## App shell
Left navigation or compact top tabs: Overview, Trace & Graph, Assertions, Compare, Runtime (when implemented). Header: AgentFlow Lab, source label (no data / recorded import / synthetic demo / live), selected run, Import JSON and Reset. Main content presents meaningful actions and state. Before import show a clear import dropzone/button, file format and demo option when available. Do not display fake metrics on empty state.

## Overview
- Run result, elapsed duration, total distinct model calls plus completion breakdown, remote calls successful/failed, tool calls. Full export events count; distinguish selected run scope. Error evidence and raw sequence links.
- A visual call-duration chart (model calls, remote call, tool) labeled as inclusive durations; do not imply additive percentages of total. Show missing data honestly.
- Key finding for real example: peer succeeded, root timed out; cite s12 and s3. Distinguish recorded deadline message from measured elapsed time.
- User input and selected run origin, model(s), time info. Avoid exposing keys; private data only on local view.

## Trace & Graph
- Graph nodes for observed network identities with clear origin labels, expandable individual agents/invocations. Directed edge from caller to peer, color and status text, call count. Selecting edge/node selects relevant spans/evidence. No executed edge for merely configured peers.
- Timeline with nested span tree by parent; root plus model, tool, remote fetch/call and agent. Filters by kind, status, text, and raw phase. Collapse streaming updates by default. Raw events view with seq, kind, phase, timestamp and expandable detail (read-only safe text). Keep detail inspectable on smaller screens.
- Detail panel shows status, duration, ids/parent, origin, model or tool name, request/response where available, error and source references. Label previews and partial output. Do not follow logged URLs.

## Assertions
- Show prebuilt suite for example scenario; editable typed rule controls (not code). Rule label, kind, target, comparator/expected value and optional inclusive maximum elapsed.
- Run suite button evaluates the current selected captured run only. Table status, actual vs expected, concise explanation, evidence seq/span IDs. Allow editing/removing/resetting definitions; reject invalid config. Highlight inconclusive separately.
- Summary counts Pass/Fail/Inconclusive; no claim that a passing assertion suite proves correctness. No results before evaluation or while suite/run changed (clear or mark stale).

## Compare
- Two inputs or pick previous/imported runs as baseline and candidate; display source and run IDs. Identical suite used for both, show metric values and signed deltas with units; unavailable is N/A.
- For each assertion: baseline outcome, candidate outcome, transition, evidence. Flag regression for pass -> fail; pass -> inconclusive is lost evidence, not proven failure. Provide explicit interpretation.
- Export short machine-readable summary on demand (no raw user data or secrets by default).

## Runtime
- Visibly separate from recorded/synthetic import. Explain safe capabilities, user consent, provider configuration via official runtime where applicable, and unavailable/connected/running/error states. Don't call external agents on page load. Phase 6 docs govern scope.
