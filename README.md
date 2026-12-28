# AgentFlow Lab

Import, inspect, test and compare v1 recordings up to 10 MiB locally without a provider or backend. The optional Runtime assistant uses a visitor-configured provider and reads only the bundled synthetic summary. See [RUNTIME.md](RUNTIME.md) for permissions, scripted verification, licenses and remaining live checks.

## Run locally

From the project directory in PowerShell, run `npm.cmd ci` on a fresh checkout, then `npm.cmd run dev`. Open the local URL printed by Vite. Stop with Ctrl+C.

- `npm.cmd run lint` checks source with ESLint.
- `npm.cmd test` runs the Vitest suite once.
- `npm.cmd run build` checks strict TypeScript and creates dist/.

## Smoke check

At desktop width and 375 px wide, verify Overview shows No data and No trace loaded with no metrics or horizontal scrolling. Tab to Trace requirements and press Enter twice to expand and collapse the format guidance.

Choose Try synthetic demo. Confirm 14 session events, 11 events for trip and one model call. Select retry and check incomplete status and N/A duration. Include the entire session to see compile records. Replace with malformed JSON and check that the current selection stays intact. Reset to clear the session.

For private verification select local-data/agent-trace.json via Import JSON. Confirm 404 session events, root s3 error at 424006.5 ms, four model calls and one remote call. Page through events and expand the s12 end record to check its ok status. Avoid sharing raw previews. Masking by field name cannot remove secrets embedded in arbitrary text.

Keep private exports in local-data/ only. Never put them in src/ or public/. Git ignores local-data/ and Vite denies direct access. Recheck the default deny list on Vite upgrades.

## Tested versions

Windows, Node 26.15.1, npm 11.21.3, Git 2.56.1.windows.2. React and React DOM 19.3.1, TypeScript 6.0.3, Vite 8.4.6, React plugin 6.4.0, Tailwind and its Vite plugin 4.3.5, Lucide React 1.96.0, React Flow 13.1.0, Recharts 3.11.3, Vitest 5.1.2 and ESLint 10.17.0. See package-lock.json for exact dependency versions. Review third-party notices before publishing.

## Phase 3 review

Open the synthetic demo and follow Trace & Graph. Select the city guide ? museum edge, inspect the request and agent result, and close with Escape. Use Tab to reach the equivalent network and call buttons. Search the timeline for answer and check the partial stream. On retry, verify the empty chart and graph messages.

With the original local trace, confirm the sole Guesthouse call s12 succeeded and inspect its execution method. Open s379 and s3 from Error evidence. Select end in the event phase filter and check #401 and #403. Compare the reported deadline with elapsed time. Repeat at 375 px and verify readable labels and visible keyboard focus. For more than 60 networks the graph uses a text list.

## Phase 4 review

Choose Try synthetic demo, open Assertions and press Run test. The trip preset should show three passes and one failure. Change the model limit to 0 and verify results clear before rerunning. Switch to retry and rerun for inconclusive results. Add a forbidden tool and check that a blank name blocks evaluation. Remove it or reset the suite.

Imported traces start with the Guesthouse example. Edit the target to fit other recordings. Tool and network identifiers match exactly. A missing tool only passes a prohibition when the capture supports an absence claim. Unassigned operations conservatively block such claims. Results refer only to the selected recording. No inference or external calls are involved.

## Phase 5 review

Choose Try synthetic demo, keep trip selected, follow Compare and choose Use synthetic candidate. Museum fallback handles an unsuccessful lookup. The peer success rule regresses and the root success rule improves. Duration changes by ?50.1 ms. Edit a rule in Assertions and check both columns update together.

Choose Another root from this trace to compare against retry. Expect missing task and incomplete evidence warnings, N/A deltas and lost evidence. For recorded data import a baseline through Import JSON, select its root, then use Import candidate and select the second root. A rejected candidate must preserve the previous selection.

Export summary JSON downloads aggregate metrics, transition types, statuses and aliased evidence with event numbers. Match rule numbers to the current editor order. Review before sharing. Clear candidate releases the second recording and Reset clears both. No agent runs are triggered.
