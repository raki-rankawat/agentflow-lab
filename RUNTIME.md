# AgentFlow Lab browser assistant

## Scope and trust boundary

The offline inspector in src/App.tsx keeps recordings in React state. Import, analysis, test edits, comparison and export stay under visitor control. The assistant starts only after the visitor selects **Runtime assistant** and **Allow connections and start assistant**. Starting can use saved provider settings. Offline inspection remains usable after a startup error.

One front agent, trace_guide, can call website_get_demo_trace_summary. The read takes no parameters and returns the synthetic museum outcome, duration, error, peer result and references. scripts/demo.mjs derives public/demo-summary.js exclusively from src/fixtures/sample.ts at generation time. Run `npm run runtime:demo` after changing that fixture and review the public output. The site action imports only this function. It has no connection to private traces or the editor. No writes, partner imports or bridge actions are configured. Other sites can load the network at /agentflow_lab but cannot invoke the Lab read through the bridge.

The runtime sends messages and tool output to the visitor's chosen provider. The approved upstream defaults are Otari and alibaba/qwen3.8-flash. No keys belong in the repository or chat. The official runtime may store a key in a cookie accessible to other sites on the same local hostname. Use an isolated, low-limit credential only after approval. Delete the saved setup and close the tab afterwards. The provider must allow browser CORS. Usage may cost money.

## Provenance

- [Official repository](https://github.com/cognizant-ai-labs/agentic-web/tree/3655714f0182f834c561b78ba012a9c604b569c1) at 3655714f0182f834c561b78ba012a9c604b569c1. The sibling checkout is read-only.
- Apache 2.0 license copies in public/agentic-web-LICENSE.txt and public/runtime/LICENSE.txt. public/runtime is the unmodified agentify-website runtime, based on nsdeploy 53a787c. See public/runtime/README.md for upstream changes.
- Adapted the skill's manifest, links, network, mounting, styles, action and test templates for React, a single local read and scripted tests. scripts/scripted_model.mjs is copied from the skill. The upstream builder generates the resolved network, bridge and discovery artifacts. Never hand-edit generated files.

## Local verification in PowerShell

Use Node 26 as tested. From the project root, with the pinned sibling checkout available, run the following. Omit --check only when regenerating after source changes.

```powershell
$skill = '../agentic-web/skills/agentify-website'
node "$skill/scripts/build_network.mjs" public/agentflow_lab.hocon --manifest public/agent-manifest.json --check
npm.cmd run runtime:test
npm.cmd run build
node "$skill/scripts/serve_site.mjs" dist --port 8197
```

In another terminal run the following while the production preview is open.

```powershell
node ../agentic-web/skills/agentify-website/scripts/check_partner.mjs http://127.0.0.1:8197/agentflow_lab
node ../agentic-web/conformance/check_site.mjs http://127.0.0.1:8197/ --files-only
```

The scripted Node checks run the actual registry, runner and engine with fixed model responses. They verify the read, its receipt, the v1 trace structure, root completion and absence of peer calls. They do not prove model behavior or browser startup. The file check passed file criteria on loopback with an HTTP warning and returned overall FAIL (exit 1) because the page check was skipped. For a browser check with no real inference, keep the same local server running and use the explicit scripted-only flag.

```powershell
node ../agentic-web/conformance/check_site.mjs http://127.0.0.1:8197/ --local-site --scripted-only
```

The checker starts on Overview using generic discovery. The AI Assistant link reveals the consent launcher. Once the visitor allows connections, the Lab marks the actual runtime controls with data-agent-check roles input, send, key and key-save. The launcher only mounts the runtime. Avoid start verbs such as “Try” on unrelated buttons while chat loads. The scripted check verifies browser execution using a stand-in model. A real request requires separate approval.

After live testing is authorized, use the runtime's AI model settings and ask “Which call succeeded and why did the synthetic run fail?” Verify an actual website_get_demo_trace_summary tool result, successful museum call and failed synthetic parent. Choose **Replace overview with runtime snapshot** to inspect the separate assistant run. This copies trace.export() through the same file reader and 10 MiB guard. It replaces the existing inspector session. The official JSON download and manual import also work as a fallback. Keep any exported recording private. Reset clears inspector state only.

## Release limitations

[Contest rules](https://cognizant-agenticweb.devpost.com/rules) reference the specification at submission start. Both [the November 10 revision](https://github.com/cognizant-ai-labs/agentic-web/blob/fd872b9221aeb8ff762b75a5badbf84b23c133cc/docs/worldwide_agentic_web_mvp_spec.md) and the pinned specification describe two agents, internal delegation and an approved second origin in section 6. The pinned Stage 1 checker explicitly accepts one agent. This approved single-agent design covers the narrower file criteria. The local scripted browser check passed. Broader interoperability, real inference and the updated deployment remain unverified.

Serve dist/ over HTTPS with no SPA fallback for missing artifacts. Set Access-Control-Allow-Origin: * only on /agent-manifest.json, /agentflow_lab.network.json, /links.json, /agent-mcp.json, /.well-known/nsdeploy.json and /.well-known/nsdeploy-agent.json. Allow framing of /bridge/action-bridge.html. Serve /runtime/sandbox-worker.js with the following Content-Security-Policy.

```text
default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

Use the official server above for local file checks. Vite development hosting is for UI work. Public listing in the upstream agentic websites directory or NANDA Index requires separate owner approval.
