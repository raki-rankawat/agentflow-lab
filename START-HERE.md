# AgentFlow Lab — Start here

Specification pack v1.0 | 28 December 2026

AgentFlow Lab is a developer-facing trace inspector and test lab for interoperable AI agents. This pack is the source of truth for Codex, not an implemented app.

## Windows / VS Code
1. Create or open your Desktop/agentflow-lab folder (separate from Desktop/agentic-web). Unzip the pack so AGENTS.md and specs/ are directly inside the project root. If you already created the app, merge these documents into it instead of replacing existing files.
2. Open that folder in VS Code (File > Open Folder). Check PowerShell: `node -v`, `npm -v`, `git --version`. Use a supported Node LTS compatible with the selected Vite version; confirm requirements from official Vite docs. Do not install a second Node version unless needed.
3. In Extensions (Ctrl+Shift+X), search for Codex, install the official OpenAI extension, and open the Codex sidebar. Sign in with your ChatGPT account. Enable workspace editing/command execution with scoped permissions and review approvals. Official setup: https://developers.openai.com/codex/ide
4. Paste this as your very first prompt:
   > Read AGENTS.md, START-HERE.md, and all specs/*.md. Inspect this project folder and check Node, npm and Git. Implement Phase 1 only from specs/tasks.md. Preserve the spec files and existing code; do not change the sibling agentic-web repo. Initialize React + TypeScript + Vite + Tailwind, install the specified dependencies and test tooling, create the application shell, run lint, tests and build, update specs/progress.md, report exact results and stop for my review. Do not use LLM providers or start Phase 2.
5. Review the proposed changes and approve ordinary dependency installation as appropriate. Start the server in a separate terminal with `npm run dev` if Codex hasn't already; open the URL it prints. Run the stated manual checks. Review the diff, then make a checkpoint using Git.
6. For Phase 2, put your existing `agent-trace.json` in `local-data/` after Git ignore rules are in place. Do not put the unreviewed trace in public/ or committed fixtures. Codex may inspect this local file without uploading it elsewhere.
7. For subsequent phases, start a fresh focused Codex task as needed; its first instruction should be to read AGENTS.md and specs/progress.md and implement only the requested phase. See specs/tasks.md for gates.

## Folder layout (before implementation)
```
agentflow-lab/
  AGENTS.md
  START-HERE.md
  specs/
    requirements.md
    architecture.md
    trace-schema.md
    ui.md
    testing.md
    tasks.md
    runtime-integration.md
    submission.md
    progress.md
```

By design, there is no generated application or raw trace in this zip. Phase 1 scaffolds the app. A nonempty root already containing these docs must not be cleared by create-vite. Codex may scaffold in a fresh temporary directory inside the project, copy only absent scaffold files, and remove only its own temporary directory after verification; or create the equivalent minimal config directly. If package.json exists, adapt it rather than re-scaffolding.

## Operating loop
Specify → implement → test → review → checkpoint → next phase. Use the same specification pack for continuity. Phase 1–5 offline means no agent inference (npm dependency installation is still needed initially). Codex coding assistance uses its own service, not your application's LLM provider.

## Source links
- Official repo: https://github.com/cognizant-ai-labs/agentic-web
- Agentic Web specification: https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md
- Official contest rules: https://cognizant-agenticweb.devpost.com/rules
- Contest overview: https://cognizant-agenticweb.devpost.com/
- Codex IDE: https://developers.openai.com/codex/ide
