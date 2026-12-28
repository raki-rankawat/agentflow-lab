# AgentFlow Lab

**Debug, test and understand AI agent communication.**

[Open the live demo](https://agentflow-lab.netlify.app/) · [Try the walkthrough](#how-to-use) · [Check conformance status](#cognizant-integration-and-conformance)

AgentFlow Lab is a browser-based trace inspector and testing workspace built for the **Cognizant Open Agentic Web Hackathon**. Follow a request across agents, check whether it met its requirements and compare the outcome with a second run. The bundled demo works without an API key.

## Problem statement

A city guide asks a museum agent for opening hours. The museum answers successfully, yet the guide misses its deadline. A final error message tells you little about where the time went. A successful response from the museum tells you even less about whether the overall task succeeded.

Independent agents produce nested calls, partial results and separate completion events. Debugging requires connecting those records. Testing a change adds another challenge. A faster run might have skipped or failed a required step.

## Our solution

AgentFlow Lab reconstructs runs from recorded events and connects each summary to the underlying spans and event sequence. Inspect the call path, turn expectations into repeatable assertions, then apply the same checks to a baseline and a candidate. The comparison shows which behaviors improved and which regressed.

## Key features

| Workspace | What you can do |
| --- | --- |
| Overview | Import and validate a version 1 JSON trace up to 10 MiB. Select a run to inspect its outcome, elapsed time, call counts and errors. |
| Trace & Graph | Explore recorded agent calls in an interactive graph. Filter the nested span timeline and inspect individual events, partial results and errors. |
| Assertions | Check run and peer success, required or forbidden tools, elapsed time and model call limits. Review passing, failing and inconclusive results. |
| Regression Testing | Compare two runs, inspect changes in metrics and assertion outcomes, and export a summary as JSON. |
| AI Assistant | Ask a visitor-configured model to explain the bundled synthetic run through a single read-only tool. |

Trace import, analysis, assertions and comparison run locally in the browser.

## Application Screenshots

These views follow the bundled synthetic museum visit from the first error to a comparison with an alternative run. Select any screenshot to inspect it at full size.

### Run overview

The museum call succeeded, but the trip exceeded its deadline after 80.1 ms. The dashboard traces the error through the model, agent and parent run.

![Overview with run metrics and three linked error events](docs/screenshots/overview.png)

### Agent communication

The graph shows one recorded call from the city guide to the museum. The peer responded successfully in 28 ms.

![Directed communication graph from city_guide to museum](docs/screenshots/agent-graph.png)

### Span timeline

Selecting the failed model call reveals its partial response and the source events behind the 49 ms span.

![Nested run timeline and evidence for the failed answer span](docs/screenshots/span-timeline.png)

### Assertion results

Three checks pass. The run status check fails, with links to the events that explain the outcome.

![Assertion table comparing expected and recorded behavior for four rules](docs/screenshots/assertions.png)

### Regression comparison

The fallback finishes 50.1 ms faster and restores run success, but the museum call now fails. The comparison flags both changes.

![Baseline and candidate metrics with a peer call regression and run status improvement](docs/screenshots/regression.png)

## Architecture

The dashboard uses the same analysis pipeline for files, examples and explicitly imported runtime snapshots. The assistant has a separate path to a fixed synthetic summary.

```mermaid
flowchart TD
    Files["JSON trace files"] --> Parser["Trace parser and validator"]
    Demo["Bundled synthetic traces"] --> Parser
    Runtime["Cognizant browser runtime"] -->|User imports snapshot| Parser
    Parser --> Runs["Normalized runs and spans"]
    Runs --> Analytics["Analytics engine"]
    Runs --> Tests["Assertion testing engine"]
    Runs -->|Baseline and candidate| Compare["Regression engine"]
    Tests -->|Same suite on both runs| Compare
    Analytics --> UI["React dashboard"]
    Tests --> UI
    Compare --> UI
    UI -->|Explicit consent| Chat["AI Assistant"]
    Chat <--> Runtime
    Runtime <-->|Chat and tool results| Provider["Visitor-configured model provider"]
    Runtime --> Tool["Read-only summary tool"]
    Demo -->|Generated at development time| Summary["Bundled museum run summary"]
    Summary --> Tool
    Tool -->|Synthetic evidence only| Runtime
```

The [trace analysis code](src/domain/trace) reconstructs spans from events. The [assertion engine](src/domain/assertions) evaluates rules against a selected run, and the [comparison engine](src/domain/comparison) evaluates differences across runs. The graph draws communication edges from recorded remote calls. A configured peer alone does not establish that a call occurred.

## Technology stack

- **Interface** — React, strict TypeScript, Tailwind CSS, React Flow and Lucide.
- **Assistant** — Cognizant Open Agentic Web browser runtime and a JavaScript site action.
- **Development and testing** — Node.js, npm, Vite, ESLint, Vitest and the Node.js test runner.
- **Hosting** — Netlify static hosting.

## Getting started

Use Git, Node.js 24.x or 26.x and npm. The dashboard needs no backend, database or model provider.

```sh
git clone https://github.com/raki-rankawat/agentflow-lab.git
cd agentflow-lab
npm ci
npm run dev
```

Open the local URL printed by Vite. Stop the development server with Ctrl+C. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

### Checks and production build

```sh
npm run lint
npm test
npm run runtime:test
npm run build
```

The build type-checks the project and writes static assets to `dist/`. For a production build with additional release checks, run `npm run release:check` from the Git checkout. The local runtime tests are separate from the official site checker.

## How to use

1. In **Overview**, select **Try synthetic demo**. The `trip` run ended with a deadline error after **80.1 ms**.
2. Open **Trace & Graph** and follow the call to the museum. Compare event **#6**, where the peer succeeded, with **#12**, where the parent run failed.
3. In **Assertions**, select **Run test** with the default rules. Three checks pass and the run success check fails. The peer fulfilled its part of the task.
4. In **Regression Testing**, select **Use synthetic candidate**. The *Museum fallback* run finishes successfully in **30 ms**, but its museum call fails. Review the two changed checks before deciding whether the faster run is an improvement.
5. Select **Export summary JSON** to save the comparison. To try your own recording, choose **Import JSON** and select a [version 1 trace](specs/trace-schema.md).

**Optional AI explanation** — Open **AI Assistant**, review the connection notice and select **Allow connections and start assistant**. Configure your provider in the model settings. Ask “Why did the synthetic trip fail even though the museum answered?” This step can use provider credit. The tool always reads the bundled example, regardless of the run selected in Overview.

## Cognizant integration and conformance

The site publishes an [agent manifest](https://agentflow-lab.netlify.app/agent-manifest.json) and [network configuration](https://agentflow-lab.netlify.app/agentflow_lab.network.json). The official browser runtime hosts the `trace_guide` assistant on the `agentflow_lab` network. Its [site action](public/site-actions.js) exposes the read-only `get_demo_trace_summary` tool. There are no partner agents configured for this assistant.

| Verification | Result | Scope |
| --- | --- | --- |
| Stage 1 scripted conformance | Passed | The official checker exercised the page and confirmed that the assistant returned the synthetic tool result. Scripted mode skips real inference. |
| Manual Otari interaction | Successful | The author confirmed a real model interaction through Otari. |
| Automated P2 real-model verification | Incomplete | Insufficient provider credit prevented completion. The manual interaction does not establish a P2 pass. |

To repeat the scripted check with the official repository checked out beside AgentFlow Lab, run this from the Lab root with Chrome available.

```sh
node ../agentic-web/conformance/check_site.mjs https://agentflow-lab.netlify.app/ --scripted-only
```

See [runtime integration notes](RUNTIME.md) for the upstream revision, setup and permissions.

## Privacy and security

- **Imported traces stay local.** The dashboard processes recordings in browser memory. It treats logged content as untrusted text. Field masking can miss secrets in free-form text, so review anything you share.
- **Connections require consent.** Visitors supply their own provider credentials through runtime settings. The provider can receive chat messages, conversation context and synthetic tool results. Never paste private traces or secrets into chat. Remove saved credentials after using a shared device.
- **The tool has limited access.** It reads only the [bundled synthetic summary](public/demo-summary.js). It cannot inspect uploaded files, change dashboard state or export data.
- **Runtime snapshots can contain messages.** Importing one into Overview is an explicit action. Resetting the inspector does not clear the assistant session.

## Limitations and future improvements

**Current limits** — Analysis covers recorded version 1 traces up to 10 MiB. It does not continuously monitor agents or rerun their requests. Missing evidence can leave checks inconclusive. Passing assertions establish only the behaviors tested and cannot prove that a model answer is factually correct.

**Possible future work** — Save reusable assertion suites, compare trends across multiple runs and support additional trace formats. These capabilities are outside the current release.

## Author and acknowledgements

**Rakesh Rankawat** created AgentFlow Lab for the Cognizant Open Agentic Web Hackathon.

Thanks to **Cognizant AI Labs** for the [official agentic-web repository](https://github.com/cognizant-ai-labs/agentic-web), browser runtime and conformance checker.

Original Lab code is available under the [MIT License](LICENSE). The bundled upstream components retain their [Apache 2.0 license](public/agentic-web-LICENSE.txt).
