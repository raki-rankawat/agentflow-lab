# AgentFlow Lab submission draft

## English project description

**AgentFlow Lab helps developers find where an agent conversation broke down.**

A travel assistant asks a museum when it opens. The museum answers, yet the visitor gets no final response. In our synthetic example, the museum call succeeded before the parent run hit its deadline. A single failure indicator hides that distinction.

AgentFlow Lab opens a v1 runtime recording in the browser. Follow a directed call to its evidence, inspect the nested timeline, and distinguish a partial model stream from a completed answer. Configure checks for peer success, tool use, run outcome, duration and model count. When the evidence is incomplete, the Lab can return an inconclusive result.

Compare two recordings with identical rules. In the second museum example the parent finishes, but the museum lookup fails. Seeing both changes helps developers decide whether a fix actually addressed the original problem.

The offline workflow requires no API key. The optional browser assistant exposes one read-only action over the bundled synthetic example. Its tool has no access to imported recordings. Visitors choose whether to enable provider connections. The Lab tests recorded behavior and makes no guarantee about factual accuracy.

## Judge walkthrough

1. Open the public site in a fresh browser. Choose **Try synthetic demo** and keep **trip** selected. Expect 14 session events, 11 run events and an 80.1 ms failed root.
2. Open **Trace & Graph**. Follow city_guide to museum and inspect peer events #4 and #6. Expand the agent result at #5. Inspect the partial stream on answer.
3. Open **Assertions** and select **Run test**. Expect three passes and one failure.
4. Open **Compare** and choose **Use synthetic candidate**. The parent improves while the peer regresses. The candidate takes 30 ms, a decrease of 50.1 ms.
5. The separate runtime path needs a browser-compatible model provider. After authorizing connections, use the built-in settings privately. Ask “Which call succeeded and why did the synthetic run fail?” Inspect the runtime snapshot and confirm the successful website_get_demo_trace_summary tool event. This final step still requires live verification before submission.

## Recording script · target 105 seconds

Record the running site in a clean browser with your own narration. Use the synthetic fixtures only. Keep keys, account information and settings off camera. Record the runtime segment only after a real successful run.

**0–12 seconds · Overview**

“I built AgentFlow Lab to answer a debugging question. If my assistant fails, how can I tell whether the other agent actually did its job?”

**12–32 seconds · Synthetic demo and graph**

“I’ll open a synthetic museum visit. The run failed. But follow this arrow and you can see the museum returned its opening day. Here’s the result, with the original event number.”

**32–50 seconds · Timeline**

“The final model call started an answer and stopped. The parent reported a deadline error. These durations overlap, so adding every bar together would give a misleading total.”

**50–73 seconds · Assertions and comparison**

“I can turn that investigation into repeatable checks. Three pass and one fails. Now I’ll compare a second recording. The parent finishes faster, but the museum call fails. The same rules show both changes.”

**73–98 seconds · Verified live interaction only**

“I’ll ask the Lab assistant what happened in the synthetic example. Here’s the read-only tool it used. I can open a snapshot of this new conversation and inspect the tool event itself.”

**98–105 seconds · Close**

“That’s the workflow I wanted as a developer. Follow the evidence, turn it into a test, and check the next run.”

## Capture and submission checklist

- [ ] Capture the synthetic Overview with outcome and source badge visible.
- [ ] Capture the directed graph and peer evidence. Confirm labels remain readable.
- [ ] Capture comparison with both the regression and improvement visible.
- [ ] Verify public HTTPS, discovery headers, browser interaction and official conformance. See RUNTIME.md.
- [ ] Confirm judge access without a paid barrier and check the entry form for Otari-specific questions.
- [ ] Add actual site URL and public YouTube URL. Check both signed out. Keep the video under two minutes.
- [ ] Review asset rights and remove unsupported claims. Include a repository URL only after separate publication approval.
- [ ] Owner submits through Devpost before 11 January 2027 at 16:00 UTC (17:00 Milan). Keep the site available for judging.

[Official contest rules](https://cognizant-agenticweb.devpost.com/rules)
