# Every teacher AI request can go to one company, Anthropic (lane: built-in AI design)

**Nobody sees a change. Two locks, both off.** The owner, 22 December 2026, as the integrator reports it: "The AI is Anthropic API and it is open." Turning it on is the owner's yes, and removing the other two providers is another.

**The locks.** `platformSettings/aiProvider {provider: "anthropic"}`, read by the server on each request (no document: today's two providers), and `ANTHROPIC_KEY_BOUND` in `functions/lib/config.js`. While that is false no function names the new secret, so a deployment asks for nothing new. With the document alone, a request is refused in plain words and nothing is sent. A garbled or unreadable document refuses too: the server never guesses which company gets a teacher's words.

**What it covers.** Build and notes (`authorAssignmentWithAI`), one-question repair (`repairAssignmentQuestionWithAI`), Honors depth (`authorHonorsAssignmentWithGemini`, which also keeps its own two locks), the lesson draft (`draftAssignmentFromLesson`) and the administrator's self-test. All go through `functions/lib/anthropicModel.js`. The requests, the instructions and what is accepted back are today's. Teachers only: nothing a student types is sent (AI-8).

**What it obeys from the first day.** "Pause all AI", the district's AI switch, and the monthly budget. On Anthropic the $25 month (AI-14) holds every district, one with no budget document included; today's providers only count such a district. An answer that is refused or cut short is charged what it used. One lost partway is charged the most it could have cost, because the real figure is not known. The self-test is not on the meter; it obeys the pause.

**Off, what is different.** One more small read on each request. The library `@anthropic-ai/sdk` 1.20.0 is installed with the functions and loaded only when Anthropic is asked. Because `functions/package.json` changes, the next functions release rebuilds every function.

**Read on 22 December 2026, from the source:**

| What | Where | What it says |
|---|---|---|
| Training | anthropic.com/legal/commercial-terms, B | "Anthropic may not train models on Customer Content from Services." |
| Young people | anthropic.com/legal/aup (effective 8 December 2026) | Products serving minors, including ones that let them use it directly, "must comply with the additional guidelines" |
| Those guidelines | support.claude.com article 9307344 | For products minors "directly interact with": extra safety features, child-privacy law stated publicly, saying plainly that it is an AI. Only teachers reach ours |
| Keeping requests | platform.claude.com, API and data retention | "Covered Models" are kept at least 30 days. **The model chosen here is one of them.** For others the page says both "not retained by default" and that standard retention is 30 days |
| The model | platform.claude.com, pricing | "Start with Claude Opus 5.6 for most workloads" |
| The price | the same page | A million tokens: $4 read, $5 written to the cache, $0.20 read from it, $20 written |
| Speed limits | platform.claude.com, rate limits | Lowest tier: 4,000 requests and 2,000,000 tokens a minute. Far above our use |

Not read: privacy.claude.com, which this session's network does not allow. So nothing here rests on it. Whether MathMaster's own pages must name Anthropic is for the legal lane.

**One choice for the owner before turning it on.** The model chosen, `claude-opus-5-6`, is the one the documentation says to start with. It is a "Covered Model": what is sent is kept for at least 30 days, and Anthropic may review it for safety. `claude-opus-5-5` costs the same and is not one. **Do not read that as "nothing is kept":** an ordinary account's own setting is described as 30-day retention, and the page that would settle it, on privacy.claude.com, could not be read here. The quotes are in `docs/plans/2026-12-22-built-in-ai-design.md`, "Which Anthropic model". What is sent is a teacher's lesson request, never a student's name or work. Changing the model is one line, `ANTHROPIC_MODEL` in `functions/lib/anthropicModel.js`.

**What a lesson costs. An estimate, not a measurement.** The request is 106,199 characters, 101,717 of them the same sheet. No provider was called, so its tokens are not counted: about 35,000 is a guess from three characters to a token. With an answer of 15,000 tokens, a lesson costs about $0.44 with no cache and about $0.31 when the sheet is in the cache. So $25 is roughly 55 to 80 lessons. The cache lasts five minutes, and only the same course on the same day shares it. `scripts/anthropic-dry-run.mjs --send` counts the tokens for real, in the owner's terminal.

**Not known yet.** Whether a whole lesson is written inside the 280 seconds MathMaster waits. The dry run's `--build` times one. If it is longer, the limit must be raised before the switch.

Tests: `tests/platform/anthropicProvider.test.mjs`. The owner's steps: `docs/handoffs/lanes/anthropic-key-steps.md`.
