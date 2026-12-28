# Product requirements

## Problem and audience
Independent agentic websites can delegate tasks across sites, but debugging is difficult: an upstream agent can fail even when a peer completed its work. Developers need evidence about which network ran, what happened, where time went, and whether an integration still meets expectations across runs.

## Product promise
Open a runtime trace, understand the execution, check repeatable assertions, compare a baseline and candidate, and ultimately run or inspect an agent network through the official browser runtime. All analysis of recorded traces is deterministic and does not require an LLM.

## Baseline evidence (28 Dec 2026)
Our origin hosted Marrow Point Harbor Tours and a peer hosted Tidewhistle Guesthouse. A read-only guesthouse question produced an exported v1 JSON trace with 404 raw events and four model calls. The guesthouse remote_call (s12) finished successfully and returned a result; the top-level run (s3) ended in error with a deadline message. The recorded elapsed run duration is 424,006.5 ms; the message refers to a 300-second limit, which is not the measured duration. This is a useful failure case, not a fully successful end-to-end live run.

## Scope / priorities
| ID | Priority | Requirement |
|---|---|---|
| R1 | Must | Import user-selected v1 runtime JSON, validate it, display errors, preserve raw event evidence; allow replacement/reset. |
| R2 | Must | Derive run and span metrics without double counting streaming updates or nested duration; handle incomplete traces. |
| R3 | Must | Present run outcome, elapsed time, distinct model calls, tools, successful/failed cross-site calls, and error evidence with filters and drill-down. |
| R4 | Must | Draw directed communication between observed caller/peer networks; distinguish discovered/allowed peers from executed calls. |
| R5 | Must | Evaluate configurable deterministic assertions (pass, fail, inconclusive) with observed value and source event/span references. |
| R6 | Must | Compare a selected baseline run and candidate run, apply the same suite, display metrics deltas and assertion regressions; no hidden re-execution. |
| R7 | Must | Agentify the Lab itself: a public conforming network description, browser runtime, and interactive agent UI that accesses a small safe Lab capability; demonstrate working official-runtime integration. |
| R8 | Must | Static public HTTPS deployment, accessible recorded demo, documentation, test instructions, and contest submission materials. |
| R9 | Should | Support reviewed demo fixtures, export a results JSON without private payloads, and share reproducible test definitions. |
| R10 | Could | Add official live capture from a supported callback/export interface and rerun with an explicitly chosen provider, retaining consent. Prefer this if supported without risking R7. |

## Non-goals
No custom multi-agent protocol, API gateway, backend, MongoDB, user accounts, hosted secret store, model training, provider switching as a prerequisite, arbitrary JS assertion execution, payments/reservations, enterprise-scale observability, or claims of automatic factual verification.

## Stories and success
- Developer imports a failed run and identifies successful peer communication versus parent failure.
- Developer checks whether a peer was contacted, if a prohibited tool ran, whether the run completed and its latency threshold passed.
- Developer compares two recordings with the same assertions, finds changes and sees missing metrics flagged honestly.
- Judge opens a public demo, explores recorded traces without model credentials, then sees the Lab's genuine agentic capability working via official browser runtime.
- Private files stay local unless the developer explicitly exports or supplies approved test data.

## Constraints / open decisions
- Deadline confirmed by official Devpost as 11 Jan 2027 16:00 UTC, 17:00 CET in Milan. Internal release target: 9 Jan.
- React app remains separate from the upstream clone. No network calls from the offline features.
- Host, license choice, public trace sample rights/redaction, live integration API and eligible provider are decisions for later phases; confirm licenses and actual conformance.
- The official rules require a publicly reachable working agentic website; a trace dashboard alone is not enough. See submission.md.
