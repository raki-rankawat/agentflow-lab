# AgentFlow Lab

Import, inspect, test and compare v1 recordings up to 10 MiB locally without a provider or backend. The optional AI Assistant uses a visitor-configured provider and reads only the bundled synthetic summary. See [RUNTIME.md](RUNTIME.md) for permissions, scripted verification, licenses and remaining live checks.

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

Open the synthetic demo and follow Trace & Graph. Select the city guide → museum edge, inspect the request and agent result, and use Close to dismiss the evidence panel. Use Tab to reach the equivalent network and call buttons. Search the timeline for answer and check the partial stream. On retry, verify the empty chart and graph messages.

With the original local trace, confirm the sole Guesthouse call s12 succeeded and inspect its execution method. Open s379 and s3 from Error evidence. Select end in the event phase filter and check #401 and #403. Compare the reported deadline with elapsed time. Repeat at 375 px and verify readable labels and visible keyboard focus. For more than 60 networks the graph uses a text list.

## Phase 4 review

Choose Try synthetic demo, open Assertions and press Run test. The trip preset should show three passes and one failure. Change the model limit to 0 and verify results clear before rerunning. Switch to retry and rerun for inconclusive results. Add a forbidden tool and check that a blank name blocks evaluation. Remove it or reset the suite.

Imported traces start with the Guesthouse example. Edit the target to fit other recordings. Tool and network identifiers match exactly. A missing tool only passes a prohibition when the capture supports an absence claim. Unassigned operations conservatively block such claims. Results refer only to the selected recording. No inference or external calls are involved.

## Phase 5 review

Choose Try synthetic demo, keep trip selected, open Regression Testing and choose Use synthetic candidate. Museum fallback handles an unsuccessful lookup. The peer success rule regresses and the root success rule improves. Duration changes by −50.1 ms. Edit a rule in Assertions and check both columns update together.

Choose Another root from this trace to compare against retry. Expect missing task and incomplete evidence warnings, N/A deltas and lost evidence. For recorded data import a baseline through Import JSON, select its root, then use Import candidate and select the second root. A rejected candidate must preserve the previous selection.

Export summary JSON downloads aggregate metrics, transition types, statuses and aliased evidence with event numbers. Match rule numbers to the current editor order. Review before sharing. Clear candidate releases the second recording and Reset clears both. No agent runs are triggered.

## Architecture and limits

React and strict TypeScript render the local inspector. src/domain/trace validates version 1 JSON and groups operations by span ID. src/domain/assertions evaluates typed rules on a selected root. src/domain/comparison applies one suite to both recordings. React Flow draws observed calls. The official runtime has its own data source and an explicit snapshot handoff to the importer. Missing evidence can make checks inconclusive. An offline replay does not execute agents.

## Netlify release preparation

Run `npm.cmd run release:check` in the Git checkout with Node 26. It builds dist/, checks the static file inventory against tracked public files, validates the demo and checks license notices and header definitions. These checks cannot identify every possible secret in arbitrary text. Review the build before publication.

netlify.toml selects the build command and dist/ output. public/_headers scopes discovery CORS and restricts the sandbox worker. Publish only dist/ after approval. Verify the actual HTTPS headers and discovery files on the deployed host, including .well-known paths. Run the separate runtime checks in [RUNTIME.md](RUNTIME.md). Local file checks alone cannot establish browser conformance. See [SUBMISSION.md](SUBMISSION.md) for judge instructions, draft description and recording script.

## Licensing

Original Lab code is under [MIT](LICENSE). Vendored runtime and upstream template material retain their Apache-2.0 terms and notices as described in RUNTIME.md. Production builds include LICENSE.txt, third-party.md, agentic-web-LICENSE.txt and runtime/LICENSE.txt. Private recordings are excluded.

## UI-01 local review

Start with npm.cmd run dev and open the printed local URL. Section hashes are #overview, #trace, #assertions, #compare and #assistant. A reload clears the in-memory workspace. Navigation keeps the selected root, suite, candidate, filters and evidence in memory. Selecting a different root clears stale assertion results. Reset clears the inspector independently of the assistant.

1. At 1440 × 900 and 1024 × 768, verify the 248 px sidebar stays visible while scrolling, all five labels fit and the toolbar wraps without clipping. Check each empty section. Confirm the document title and current link follow navigation, Back and Forward. Try #communication, #timeline, #raw, #baseline and an unknown hash.
2. At 390 × 844, open navigation with Enter, tab through the drawer, press Escape and check that focus returns to the menu button. Reopen and select a section by touch. Verify only the graph and wide tables need horizontal scrolling. Check keyboard focus, readable rows and all toolbar actions.
3. Load the synthetic demo. Choose trip, edit an assertion label and run tests. Expect three passes, one failure and zero inconclusive. Choose the 30 ms synthetic candidate under Regression Testing. Expand Evidence in the candidate column and select lookup. Confirm the candidate panel identifies visit. Select the baseline peer reference to open Trace & Graph. Search for answer and inspect its partial stream.
4. Go through Overview, Assertions, Regression Testing and Trace & Graph again. Check the same root, edited label, results, regression, improvement, filter and selected evidence. Reject malformed JSON and check that state remains. Replace the trace, then reset and check that old evidence is gone.
5. Visit AI Assistant twice without starting it. Verify Assistant off, a single consent control and no provider calls. Leave it off during offline review.
