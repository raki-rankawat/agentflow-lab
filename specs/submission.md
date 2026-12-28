# Release and hackathon submission

## Official requirements
Sources checked 28 Dec 2026:
- https://cognizant-agenticweb.devpost.com/rules
- https://cognizant-agenticweb.devpost.com/
- https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md

Deadline: 11 January 2027 16:00 UTC (= 17:00 CET Milan). Aim for release by January 9 and submission by January 10.

The contest requires a publicly reachable functioning website compliant with the prescribed Open Agentic Web specification, including agent network JSON, browser runtime and an interaction interface; the agent network must provide real website/agent interaction. Conformance is assessed as a first gate before scored judging. Additional reusable tooling is encouraged. Include an English project description, one or more screenshots, and a public YouTube demo under two minutes showing the running site with the entrant personally explaining it. Official entry form and rules are authoritative; recheck before release. If using Otari, follow its additional submission prompts. The demo must remain accessible to judges through the judging period, with no paid access barrier.

## Positioning
AgentFlow Lab is the debugging and testing layer for an interoperable agentic web. Why it matters: agents from different websites may communicate successfully even when the parent response fails. Trace observability, evidence-linked assertions and comparison improve developer trust and repeatability. Do not claim to verify truth, guarantee safety, or prove interoperability beyond demonstrated evidence.

## Deliverables
- Public HTTPS URL and functioning Lab agent network/runtime/interaction interface.
- Reviewed public demo fixture(s) available without uploading a private trace or configuring a provider; visible recorded/synthetic label.
- Documented source repository if owner approves publishing, dependency/upstream license notices, reusable parser and assertions where appropriate. Select an appropriate open-source license with owner approval; check third-party assets and notices.
- README: installation, commands, architecture, example usage, offline/live distinction, limitations, supported schema, verification, conformance evidence and next steps.
- Screenshots: overview, graph, assertions/comparison. No secrets; no unauthorized third-party logos/content.
- Public video link; user narrates/explains personally. English description, reproducible test instructions and any provider instructions without keys. Judge-access test in fresh browser session.
- Do not claim conformance or live success if unverified; seek owner decision if blocked.

## Suggested 100–115 second video outline
0–15s: Introduce AgentFlow Lab and cross-site multi-agent debugging problem.
15–40s: Import approved recorded/synthetic demo. Show exception where appropriate: peer success versus parent failure. Explain evidence IDs and distinction between recorded vs live.
40–65s: Explore graph/timeline; inspect the peer call and model timing.
65–85s: Run assertions and compare two clearly labeled recordings; show improvement or regression, not animation as proof.
85–105s: Demonstrate genuine Lab agent interaction via official runtime, one safe read-only action and source evidence.
105–115s: Explain impact, public repository/site and next steps.
Adjust to actual implementation and what ran successfully.

## Final checks
- [ ] App loads in fresh browser; all public resources serve correct files, not fallback HTML.
- [ ] Import, timeline, graph, tests, compare and agent interface work as described.
- [ ] npm run lint / npm test / npm run build pass; conformance result recorded.
- [ ] Original trace, .env, keys and private data absent from tracked/public files; approved fixture only.
- [ ] User checks licenses, screenshots, description, video and Devpost form before mandatory submit.
- [ ] Verify public links and access; no invented claims.
