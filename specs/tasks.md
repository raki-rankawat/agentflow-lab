# Development phases and acceptance criteria

Work on one phase at a time; update progress.md and stop for review. Dates are target windows, not guarantees. Prioritize a verified agentified website plus a useful offline MVP over stretch features.

## P1 — Init and shell (Dec 28) [R1/R3 foundation]
- P1.1 Inspect root and versions; initialize or adapt Vite React TS app without overwriting specifications. Ensure Node/npm compatible. Use Git scoped to this repo.
- P1.2 Configure Tailwind (Vite plugin with v4), install React Flow, icons, Recharts, Vitest, verify strict TS and ESLint. Add non-watch `npm test` script and one meaningful shell/helper smoke test. Keep lockfile.
- P1.3 Create minimal polished shell (navigation, title, source/no-data state, clear phase status only where necessary); include no simulated metrics. Placeholder pages explicitly say not implemented, or don't link unavailable features. Keep UI original. Set .gitignore for local-data/, .env*, node_modules/, dist/ and any local/private exports (including root agent-trace.json); allow a secret-free env example only if needed. Configure Vite dev-server deny patterns for local-data while preserving its existing default deny rules; verify a direct URL cannot read the file. Create initial project README with run commands.
- Gate: npm install compatible; npm run dev; browser shows shell and responsive empty state; lint, test, build run successfully. Specs preserved. Owner reviews and commits.

## P2 — Trace import/parser (Dec 29–30) [R1,R2]
- P2.1 Implement versioned types, schema guards, structured errors, 10 MiB local file import and preserve valid state on rejected files.
- P2.2 Implement pure normalization, parent links, time, stream handling, root selection; preserve seq references, unknown/orphan/incomplete diagnostics; small synthetic fixture and unit tests.
- P2.3 Display trace metadata, selected run, counts and raw trace listing (pagination or collapsed update rows). Add reset and optional synthetic sample selection. Verify owner's local original file without committing it.
- Gate: valid original trace yields 404 total raw events and 4 model spans, root s3 error with measured 424006.5 ms, successful s12, no Pizza executed edge; malformed/unsupported/empty/cycle/missing-end variants handled and tests pass. Exact findings recorded.

## P3 — Dashboard and graph (Dec 31–Jan 2) [R2–R4]
- P3.1 Metrics, outcome/error evidence card, inclusive duration chart and selected root.
- P3.2 Graph with origin/network IDs, edge grouping by remote_call, status/timing detail; no phantom edges for compile peers.
- P3.3 Nested timeline, filter, inspect source event/span and readable request/response previews and partial results. Improve keyboard, contrast and smaller-screen layout.
- Gate: show Harbor→Guesthouse successful despite root failure, identify final model timeout and elapsed duration. User can drill into s12/s379/s3 and inspect raw evidence. Validate with synthetic fixture too, lint/test/build.

## P4 — Deterministic test assertions (Jan 3–4) [R5]
- P4.1 Typed versioned suite and pure rules from testing.md; evidence references and explicit pass/fail/inconclusive.
- P4.2 Prebuilt demonstration suite, rule editing and Run test button; results stale if suite/run changes; validation and error states.
- Gate: baseline peer-pass/root-fail/latency-fail/model-count-pass; forbidden call behavior correctly differentiates execution vs catalog/skip; partial run and missing data inconclusive as appropriate; deterministic unit tests pass.

## P5 — Regression and offline MVP (Jan 5) [R6,R9]
- P5.1 Baseline/candidate import/selection, identical suite applied, metric deltas, transitions; compare warns on task mismatch or missing data.
- P5.2 Synthetic second trace and example comparison; safe aggregate JSON export if schedule allows.
- Gate: demo compare shows pass->fail regression and fail->pass improvement supported by synthetic fixtures, missing metric not zero, labels accurate, no LLM or network calls for offline analysis. All checks pass.
- Parallel planning note: no provider troubleshooting during P1–5. Review time remaining and cut optional features if Phase 6 needs time.

## P6 — Agentify and integrate official runtime (Jan 6–8) [R7,R10]
- P6.1 Inspect upstream commit/instructions, verify actual supported runtime and conformance APIs; plan artifact layout and licensing.
- P6.2 Agentify Lab read-only demo summary capability; expose conforming network JSON, official browser runtime, interaction UI, and public artifact paths. Use explicit consent and safe model/key configuration with owner. Implement real runtime-capture/export wiring only when supported; show existing export-import fallback otherwise.
- P6.3 Verify actual runtime agent action and if feasible approved cross-site demonstration; capture a real trace, run documented conformance checks, record evidence, version, limitations. See runtime-integration.md.
- Gate: genuine working agentic site, local or deployed test with real safe tool invocation, required public artifacts, privacy maintained, supported conformance evidence. If provider blocks: do not fake; report and prioritize only essential integration remediation with owner.

## P7 — Release, demo, submission (Jan 9–10; deadline Jan 11 17:00 CET) [R8]
- P7.1 Build deployable app; select public static HTTPS host and repo/license with owner approval. Verify URLs, discovery and conformance on deployed site.
- P7.2 Ensure public demo works without model inference for replay; verify runtime interface separately. Write README, screenshots, short demo script, English entry description.
- P7.3 Owner records and uploads public YouTube video under 2 min, checks submission form, shares public URL. Verify site/fixture/links in fresh browser; no private data; owner submits.
- Gate: actual judged deliverables and stage-one requirements verified. No auto-publication/submission. Reserve time for failure recovery.

## Standard follow-up prompt
"Read AGENTS.md and specs/progress.md, review the requirements and relevant phase specs. Implement Phase [N] only. Preserve existing behavior; run applicable tests/lint/build and carry out browser checks where possible. Update progress with results and stop. No unnecessary scope changes."
