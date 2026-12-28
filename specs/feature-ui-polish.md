# Feature UI-01 — Professional workspace navigation and interface polish

**Project:** AgentFlow Lab  
**Type:** New feature / presentation and UX refinement  
**Status:** Proposed; owner implementation approval required  
**Target:** Before hackathon demo recording and final submission  
**Production reference:** https://agentflow-lab.netlify.app/

## 1. Goal

Turn the existing long, vertically stacked workspace into a polished developer platform organized into five dedicated sections. Improve navigation, readability, evidence discovery and responsiveness without changing the trace parser, assertion/comparison algorithms, privacy boundary or the official agent runtime.

This is an additive specification for the existing project. Read AGENTS.md, specs/progress.md, specs/ui.md, specs/architecture.md, specs/testing.md and specs/runtime-integration.md first. Inspect the actual code and current component/state organization before proposing changes. Where this feature differs from the original UI specification, use this document for presentation only; existing functional and security contracts remain authoritative.

### Current problem
The deployed interface places the overview, charts, graph, timeline, rule editor, regression comparison, raw events and runtime assistant on one long page. Its features work, but important actions require scrolling. Judges and developers should be able to find each workflow immediately.

### Success
A user can import a trace once, navigate between all five sections, inspect evidence, run assertions, compare a candidate and return to the same trace without losing state. The offline demo works without any LLM. The assistant retains its existing real browser runtime and restricted read-only synthetic tool.

## 2. Information architecture

| Section | Contents and primary actions |
|---|---|
| Overview | Selected run summary, four or five primary metric cards, root outcome, elapsed duration, model and remote-call counts, error evidence, concise key finding, inclusive duration chart, direct links to detailed workflows. |
| Trace & Graph | Interactive React Flow network graph, selected network/edge details, nested span timeline, kind/status/search filters, evidence inspector, paginated raw events. Display timestamps with sensible precision and durations with appropriate units. |
| Assertions | Existing configurable rule editor, Run tests, result summary (Pass / Fail / Inconclusive), evidence-linked results, clear stale-state behavior, and existing add/remove/reset suite controls. |
| Regression Testing | Existing baseline/candidate selectors, import and synthetic candidate actions, metric deltas, assertion transitions, evidence links and safe summary export. Warn on noncomparable inputs. |
| AI Assistant | Existing official runtime UI, current read-only synthetic demo capability, provider consent/settings and runtime status. Keep the existing question example and explicit scope. Never auto-start a provider connection. |

Trace and candidate state, selected root, suite definitions, results, filters and active evidence should be shared or retained as appropriate, not reinitialized on section change. Preserve all existing valid actions; use one source of truth for the active trace and root.

## 3. App shell and interaction requirements

### UI-01.1 — Desktop layout
- Persistent left sidebar, approximately 240–260 px on normal desktop widths. Keep the existing AgentFlow Lab name, purple brand mark and dark palette.
- Five navigation items in this order: Overview (layout-dashboard), Trace & Graph (network), Assertions (list-checks), Regression Testing (git-compare), AI Assistant (bot). Use existing Lucide icons, visible labels and a clear active state. No decorative badges or dummy features.
- Main column with a clear page title and a compact shared top bar. Show the trace source (No data, Recorded import, Synthetic demo), selected root when available, and reachable Import/Replace JSON, Try synthetic demo and Reset actions. Use sensible wrapping or an overflow menu at narrow widths. Root/source changes update all relevant sections.
- Do not repeat the same page title or source controls within every panel. Keep main content readable with consistent padding, max-width where appropriate, and denser but comfortable data rows.
- Footer/sidebar bottom may contain minimal product name/version only if factual. Avoid fake account controls, settings, notification counts or buttons that do nothing.

### UI-01.2 — Navigation and state
- Follow the project's existing URL/hash approach where feasible; avoid adding a router dependency just for five sections. Prefer stable hash-based navigation compatible with static Netlify paths (e.g. #overview, #trace, #assertions, #compare, #assistant).
- Support back/forward and internal links. Existing anchors (#communication, #timeline, #raw and any others discovered) should route or focus the correct section rather than break. Update document title and active navigation. Invalid section values return to Overview.
- When a user navigates from an error, assertion or comparison evidence link, open Trace & Graph and select/scroll to the relevant span or event; retain useful selection. For candidate evidence, preserve its origin and display the correct candidate trace or an existing dedicated evidence detail (never silently show baseline evidence).
- No full page reloads during normal section changes. Import/replace/reset behavior remains consistent. A deliberate reload may lose in-memory traces; do not persist private files or results to browser storage merely to make navigation work.
- Preserve the existing runtime mounting, explicit opt-in and cleanup behavior. Inspect actual integration before moving it. Prevent duplicate runtime initialization, duplicate listeners, lost active session or automatic provider calls when switching sections. Do not change upstream runtime code or settings.

### UI-01.3 — Responsive/accessibility behavior
- At smaller widths, use an accessible collapsible/drawer navigation with all five labels; never hide an essential section. Opening/closing and selecting items should work by keyboard and touch, with focus return and Escape behavior.
- Main content scrolls without page-wide horizontal overflow. Graphs and large tables may have their own bounded scroll where needed; evidence and controls remain reachable.
- Use semantic landmarks, clear heading hierarchy, aria-current for active navigation, meaningful button labels, visible keyboard focus and status text as well as color.
- Check normal desktop (~1440px), smaller laptop (~1024px) and mobile (~390px) widths. Avoid tiny text, collapsed controls or unreadable data.

## 4. Visual direction

Original, professional developer-tool interface. Keep the current dark design identity instead of replacing it with a generic marketing dashboard.

- Background: dark slate/charcoal near #0d111a; panels near #131b29; subtle neutral borders; primary purple/indigo near #635bff. Treat these as suggested design tokens, not mandatory new colors; reuse current tokens and verify contrast.
- Consistent typography and hierarchy: page title, brief actionable subtitle when useful, panel headings, dense tabular data and legible labels. Prefer concise copy, generous panel padding and restrained shadows.
- Selective use of success green, warning amber and failure red, each accompanied by clear text or icon. Use neutral labels for synthetic/recorded source.
- Show a purposeful empty state in each data-dependent section when no trace is loaded, with an Import JSON or Try synthetic demo action; no fabricated metrics, charts or results.
- Maintain existing graphs/charts and evidence. Avoid gratuitous imagery, animated grids, gradients, excessive badges, new UI kits or visual-only controls.

### Suggested desktop layout (concept, not implementation)
```text
+------------------------+--------------------------------------------------+
| AgentFlow Lab          | Run source: Synthetic demo     Import JSON      |
|                        | Selected run: trip              Reset            |
| Overview               +--------------------------------------------------+
| Trace & Graph          | Run overview                                      |
| Assertions             |                                                   |
| Regression Testing     | [Run outcome] [Elapsed] [Model calls] [Peer calls]|
| AI Assistant           |                                                   |
|                        | Error evidence                                    |
|                        | Inclusive durations                               |
|                        | View communication graph →                        |
+------------------------+--------------------------------------------------+
```

## 5. Implementation tasks

- **UI-01.1:** Inspect Git status and component structure; establish current lint/test/build baseline; identify existing state owners, anchors and runtime lifecycle. Report any conflict before editing.
- **UI-01.2:** Build/reuse a shared AppShell, responsive Sidebar, navigation state and shared trace controls. Modularize the existing panels into five section views with stable component keys. Keep pure domain logic unchanged.
- **UI-01.3:** Refine each section's layout and visual hierarchy. Implement evidence navigation and meaningful empty states. Preserve existing source labels, result semantics, accessibility and privacy warnings.
- **UI-01.4:** Run tests, add focused navigation/state regression tests using existing test setup or minimal dependency-free helpers, and verify production build plus deployed artifact layout locally. Record actual browser checks, or precise manual checks if browser unavailable. Update README and specs/progress.md with UI-01 result.
- **UI-01.5:** Stop for owner review. Do not push, publish, deploy, execute a real LLM request, change provider settings or claim runtime conformance.

## 6. Acceptance criteria

### Functional regression checks
- All five sections navigable from the sidebar; active label and URL reflect the section. Back/forward works; old relevant anchors resolve correctly.
- Import the real local v1 trace if available: session events = 404, selected root s3 = error, model calls = 4, successful Guesthouse remote call s12, duration = 424006.5 ms. No phantom Pizza call. Do not expose the real trace in the demo or commit it.
- Try synthetic demo: baseline trip = error, elapsed 80.1 ms, museum peer success, one model call. Run default suite = 3 pass, 1 fail, 0 inconclusive. Use synthetic candidate = 30 ms, peer-call regression, root-status improvement. Derive values from actual fixtures, not hardcoded UI.
- Switch Overview → Assertions → Compare → Trace & Graph → Overview without losing selected run, rule edits, test results or candidate selection. Evidence navigation selects the correct source. Invalid import preserves the currently valid trace. Reset and replacement retain existing semantics.
- Every page has the correct empty/loading/error state. Existing export output and sensitive-field masking remain intact.
- Assistant is visible in its dedicated section, off by default, starts only with explicit consent and can access only the bundled synthetic summary through the existing tool. Navigation does not start it or transmit data. No live model/provider checks without separate owner approval.
- Netlify production build serves public manifest and network JSON, official runtime/actions/bridge/discovery assets at their existing paths. No route changes replace these assets with SPA fallback HTML; no private traces or secrets in build or Git.
- npm run lint, npm test and npm run build pass. Report exact test count and outcomes. Verify desktop and mobile layouts and keyboard interaction (or report browser verification pending with checklist).

### Out of scope
No new runtime/network capabilities or partner calls, backend/database, provider changes, analytic schema modifications, chart framework migration, auth/account system, deployment changes unless necessary to preserve existing behavior and explicitly approved, live inference, or reimplementation of working features.

## 7. Definition of done and release boundary

UI-01 is done when acceptance checks pass, the task is logged in specs/progress.md, the owner has reviewed the local application and diff, and no existing functionality is broken. Work on a separate feature branch if the owner chooses. The owner commits/merges/pushes after review; Netlify deployment and actual runtime/conformance verification remain separate release steps.

If a criterion is blocked, clearly report it instead of marking the feature complete. A polished UI does not establish live agent execution or official conformance.
