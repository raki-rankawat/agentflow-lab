# Test and regression specification

## Assertions (Phase 4)
Use serializable versioned definitions with stable ids, human labels and typed parameters. No arbitrary code, regex input that risks unbounded work, eval, or LLM-based semantic grading. A result includes assertionId, status ('pass' | 'fail' | 'inconclusive'), expected, actual (nullable), explanation, evidence refs (span IDs and seq), scope (selected root). Invalid definitions reject before evaluation.

MVP assertion types:
- run-status: expected success/error. Compare terminal root status; incomplete/unknown -> inconclusive.
- peer-call: target network + optional origin, expected existence/completion success. Use remote_call spans only. If observed matching successful terminal call -> pass for "at least one succeeds"; observed call without required success in fully closed valid capture -> fail; absence in incomplete/malformed capture -> inconclusive. Exact origin optional, ambiguity surfaced.
- tool-called / tool-forbidden: exact tool identifier (optional origin/network). Only executed tool spans count; model toolNames and proposed calls are not execution. A forbidden observed execution fails even if the run later fails. Absence passes only for a structurally reliable, closed selected capture, with wording "no matching execution observed in this trace"; otherwise inconclusive. It does not prove no real-world action occurred. Use allow/deny lists confirmed against actual site actions; do not guess booking names.
- max-duration: selected root completed duration <= thresholdMs; unknown/partial -> inconclusive. No threshold derived from another run without user intent.
- max-model-calls: distinct observed model_call spans <= max. Pass requires structurally reliable closed capture; if observed count already exceeds max, fail even if incomplete. Unknown evidence -> inconclusive.
- optional response-contains (literal, case insensitive): choose attributable full peer agent_result or final successful root response; require actual text, not preview; missing -> inconclusive, mismatch with available full text -> fail. Text match is not semantic truth.

Example suite using real trace and observed evidence:
| Rule | Expected | Result in real baseline |
|---|---|---|
| Guesthouse peer call succeeds | at least one successful target tidewhistle_guesthouse | pass, s12 |
| Parent completes | root success | fail, s3 |
| Run elapsed <= 300000 ms | inclusive threshold | fail, 424006.5 ms |
| Model calls <= 4 | distinct model spans | pass, s7/s17/s22/s379 |
| No reservation action | owner confirms exact prohibited tool(s) by inspecting site catalog | evaluate from actual executed spans; no matching known tool observed; absence limited to trace |

Default demo can include synthetic named mutation tools with an explicit synthetic label. Do not turn a recorded error baseline into a successful benchmark. Any failed run can still provide valid observations for peer/tool evidence.

## Regression (Phase 5)
Choose baseline and candidate root runs explicitly, preserve source names. Apply exactly the same suite separately and compare outcomes. A baseline can itself be failed. Use consistent normalization and filters. No provider invocation.
- Delta candidate - baseline for durationMs, model calls, remote_call count and error spans (when comparable). Percentage delta only with nonzero available baseline, specify units/denominator.
- assertion transitions: pass->fail = regression; fail->pass = improvement; pass->inconclusive = lost evidence; inconclusive->pass/fail = new evidence; fail->inconclusive = unresolved; unchanged statuses = unchanged. Optional summary counts.
- Metric changes indicate differences, not regressions unless explicit assertion threshold fails. Do not directly compare different tasks as equivalent; show prominent warning when inputs differ/missing.
- Results JSON export: suite version, sources (user-confirmed or safe aliases), selected run identifiers, aggregate measurements, outcomes and refs; omit input/output payloads, endpoint URLs, credentials and personal information unless an explicitly reviewed separate export is added later.

## Unit test matrix
1. Valid v1, invalid JSON/version, wrong shape, empty events, duplicate seq, missing id, unrelated kinds, optional fields, oversized import. A failed import keeps existing good data.
2. Start/end merge by id, updates don't inflate span/model counts, missing end, duplicate/conflicting spans, out-of-order seq, orphan parent/cycle, separate runs and compile context. Error status cascades not counted as separate causes.
3. Relative vs wall time, end-duration precedence, missing and invalid duration, inclusive boundary.
4. Two origins and one remote_call, remote_fetch not a call, configured Pizza not executed, partial unknown target, same network name on different origins.
5. Stream text join only updates, final chunk duplicated on end not appended, preview not full, missing/partial text.
6. Assertion pass/fail/inconclusive for each rule and malformed suite; forbidden matching executed span but not listed tool/skip note; evidence refs exact.
7. Baseline/candidate improvements/regressions/unchanged/lost evidence, missing metric, zero baseline, task mismatch, no data leakage in export.

## Manual smoke / verification
Run npm test (non-watch), npm run lint, npm run build. Open app on Windows browser. Inspect real local file: 404 events, 4 distinct model calls, peer success, root error, and ~424 s duration; inspect corresponding spans. Try invalid imports, reset, filters, keyboard navigation, assertions and compare using synthetic candidate. For public demo use reviewed fixture only. Report which checks ran, whether manual verification is pending, and any failures.
