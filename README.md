# AgentFlow Lab

Phase 1 provides the empty workspace for an agent communication debugger. Trace import and analysis are pending. No provider, API key or backend is needed.

## Run locally

From the project directory in PowerShell, run `npm.cmd ci` on a fresh checkout, then `npm.cmd run dev`. Open the local URL printed by Vite. Stop with Ctrl+C.

- `npm.cmd run lint` checks source with ESLint.
- `npm.cmd test` runs the Vitest shell test once.
- `npm.cmd run build` checks strict TypeScript and creates dist/.

## Smoke check

At desktop width and 375 px wide, verify Overview shows No data and No trace loaded with no metrics or horizontal scrolling. Tab to Trace requirements and press Enter twice to expand and collapse the format guidance.

Keep private exports in local-data/ only. Never put them in src/ or public/. Git ignores local-data/ and Vite denies direct access. Recheck the default deny list on Vite upgrades.

## Tested versions

Windows, Node 26.15.1, npm 11.21.3, Git 2.56.1.windows.2. React and React DOM 19.3.1, TypeScript 6.0.3, Vite 8.4.6, React plugin 6.4.0, Tailwind and its Vite plugin 4.3.5, Lucide React 1.96.0, React Flow 13.1.0, Recharts 3.11.3, Vitest 5.1.2 and ESLint 10.17.0. See package-lock.json for exact dependency versions. Review third-party notices before publishing.
