# Trace schema and normalization contract (v1)

Grounded in the exported agent-trace.json, not a proposed protocol. Raw export is ~308 kB; 404 events, seq 0 through 403. The local clone may evolve. Treat this as a version-specific adapter, not a guarantee of upstream schemas.

## Envelope and common event fields
```ts
type EventPhase = 'start' | 'update' | 'end' | 'note'
type RawTraceV1 = {
  version: 1
  generatedAt?: string
  events: RawEvent[]
}
type RawEvent = {
  phase: EventPhase
  kind: string
  seq: number
  t?: number
  wall?: number
  id?: string
  parent?: string | null
  status?: string
  origin?: string
  startedAt?: number
  durationMs?: number
  [field: string]: unknown
}
```

Validation: envelope object, version exactly 1, array of events; each event object has recognized phase, nonempty string kind and finite nonnegative integer seq. Require nonempty id for start/update/end; notes may lack id and parent. Reject duplicate seq and structural invalidity with event indices; allow empty event array with explicit empty state. Missing/non-finite optional timing becomes unavailable plus warning (do not coerce strings). Unknown kinds or terminal statuses are retained and flagged only where necessary. Unsupported versions report clear version-specific error.

Observed phase semantics:
- start begins an operation and has id such as s12; status running.
- update changes metadata and may carry a streaming chunk. Many share the same id.
- end closes an operation, status ok or error in this capture; includes final duration and/or error. Other statuses must display unknown unless explicitly mapped.
- note is an observation, message or diagnostic; may have parent but no id. Do not create a span for each note.

Optional fields by kind (illustrative, inspect source for more):
| kind | fields |
|---|---|
| compile | origin, network, frontMan, peers, errors, warnings |
| run | input, streamToken, error |
| agent | agent, network, invocation, isTopFrontMan, answerChars, error |
| model_call | model, mock, toolNames, streamChunk, toolCalls, contentChars, finishReason, usage (can be null), verifiedReal, error |
| tool | tool, callId, toolKind, args, resultPreview |
| remote_fetch | origin, peerOrigin, url, network, fetchedUrls |
| remote_call | origin, peerOrigin, network, method, requestPayload, responsePreview, type |
| agent_result (note) | parent, network, agent, text |
| toolbox_skip / composition_skip / tool_result / action_catalog / presentation_proposal (notes) | reason, preview, target, tool or other diagnostic metadata |

## Normalize
1. Preserve raw immutable events and sort a copy by seq. A span is a logical operation grouped by id; require consistent kind and parent across records, or mark unknown and warn on conflict. Capture first start, ordered updates, one terminal end, note associations, raw seq references. Flag duplicate start/end and orphans. Never silently guess identity or duration.
2. Parent references link spans into a forest. Detect missing parents/cycles with diagnostics and avoid recursive loops. Root run = kind run with no parent; select by id. Do not attach pre-run compile span s0 to run s3 solely by chronology.
3. End status ok -> success, error -> failure, no end -> incomplete, others -> unknown. Root run outcome comes from its own end; a successful child does not convert an errored run to success. Preserve source error strings; an error on model, agent and run can be propagated, not three independent incidents.
4. Duration: finite nonnegative end.durationMs first; otherwise use end.t/start.t when both valid, annotate derivation. No end = incomplete, elapsed may be shown only as observed, not completed duration. Units ms, format seconds/minutes in UI, preserve raw precision.
5. Stream chunks require ordered update events; concatenate only update chunks for that span, not the duplicated last chunk often present on end. Label partial stream if incomplete/error. Prefer full agent_result when available and attributable; responsePreview/resultPreview may be truncated and aren't full content. Reconstruct only text actually present, never infer missing final answer.
6. Source/target graph: for each remote_call, identify caller network by ancestor agent and caller origin; target network and peerOrigin are from its metadata, corroborated by descendant peer agent. Identity = origin + network (distinct origins are not automatically merged). If missing, use explicit unknown/fallback identity; don't invent a successful edge. remote_fetch is a discovery/fetch event, not another remote call. Compile peers and toolbox listings show potential connections only.
7. Model call metric = distinct model_call span IDs, optionally completed/successful/failed/incomplete breakdown. Tool count = distinct tool spans (remote network tools included, show breakdown). Cross-site count = distinct remote_call spans. Raw event count includes update records; distinguish session count from selected run event count. Error spans = terminal errors, not number of root causes.
8. Keep raw seq/span IDs, raw status, and timing provenance visible for every metric and assertion. Unknown/missing values display N/A rather than zero where measurement is unavailable.

## Real baseline acceptance reference (verified observations)
- Envelope version: 1; events.length: 404 (full export). Run s3, model span IDs s7, s17, s22, s379; model spans successful 3, error 1.
- Root agent s4 (harbor_tours_assistant, localhost:8081, marrow_point_harbor_tours); peer agent s13 (tidewhistle_assistant, 127.0.0.1:8080, tidewhistle_guesthouse).
- Executed edge: s12 from Harbor Tours to Guesthouse; status ok; method fetch-and-run-locally, duration 196,220.3 ms approximately. s10 remote_fetch succeeded; s9 remote network tool succeeded. s19 website tool succeeded. The peer agent_result is note seq 375; it describes rooms, breakfast and parking.
- s379 final model attempt ends error at seq 401; s4 and s3 propagate error at seq 402 and 403. Final run error refers to a 300-second deadline. Actual root duration 424,006.5 ms; no successful final parent answer. Do not classify the peer as failed.
- s0 compile peers list includes Little Oven Pizza, but this alone is not a Pizza communication edge.
- Existing trace includes actual prompts, model endpoint, local origins and result text. Keep local-only; use sanitized fixtures.

For automated tests use small authored synthetic traces that mimic these structural properties. In Phase 2 verify the above against the actual local file; if exporter variants disagree, document rather than change parser outputs to match hard-coded numbers.
