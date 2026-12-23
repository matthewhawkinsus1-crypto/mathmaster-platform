# The Honors builder is turned off (lane: built-in AI design)

**A teacher sees this change. It needs the owner's own yes to merge, and another to release.** The integrator reports the owner's yes to the design on 22 December 2026: "I accept your recommendations on AI-1 to AI-14". AI-12 is this one.

**Why.** "Build Honors Depth with MathMaster AI" is the one builder that sends a lesson to Google's AI. The legal research of 22 December calls stopping that its most urgent finding: Google's published cloud terms forbid its AI in a website "likely to be accessed by individuals under the age of 18". It is confident of the words, and less so that those terms cover our account. The builder also ignored "pause all AI" and appeared on no spending record.

**What a teacher sees.** Where the button was, in Pre-Flight, for an Honors class: "Building Honors depth with MathMaster AI is turned off. You can still write the Honors questions yourself. You can also copy the request below into an AI tool you use, then paste or upload what it gives you." Where MathMaster has no built-in Honors question for a topic, its message now ends "Write the Honors question yourself, or use the outside-AI Honors repair instead." It used to name the button. The built-in Honors extension (no AI), copy, paste and upload are as they were. A page opened before the release still shows the button; pressing it is refused, with nothing sent.

**Two locks, both off.** The server's setting: `platformSettings/honorsAiBuilder`, on only when `allowed` is exactly `true`; no document is off. The browser's: `HONORS_AI_BUILDER_ON`. Turning the builder back on takes both, so it cannot come back by accident.

**If it is ever turned on,** it obeys "pause all AI" and the district's budget, and each request writes one line to the spending record. A district with no budget set is counted and not refused, like the other AI callables. An answer that is cut off is charged what it used.

**The release.** Two parts. The function first (`authorHonorsAssignmentWithGemini`), then hosting. The function alone already stops every request to Google. `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI` only had three helpers moved into a shared file, word for word, and can wait for the next functions release.

Tests: `tests/platform/honorsAiBuilderOff.test.mjs`. That the two other callables behave as before: `tests/platform/assignmentAiMetering.test.mjs`, unchanged.
