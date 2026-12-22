# Audit ten: verdicts

Independent audit lane for the integrator, for grading and server-side correctness. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue, taken over from audit six: tool samples and import numbers (`claude/lane-tool-sample-never-graded`), blank submits and tool feedback (`claude/lane-blank-submit`), the built-in AI patches (`claude/lane-built-in-ai-design`),
answer keys, accepted forms and tool code from `claude/lane-content-fixes`, GRADER-FUNCTION-NAME-FORMS (`claude/lane-new-courses-geometry-precalc-calculus`), and patch 1 of `claude/lane-grades-6-8-tools`. Audited in the order they arrive gated.

| Patch | State |
| --- | --- |
| TOOL-SAMPLE-NEVER-GRADED | Read before its gates; **TAKE WITH CHANGES** (below) |
| HONORS-BUILDER-OFF, GRADER-FUNCTION-NAME-FORMS, BLANK-SUBMIT-SPENDS-NO-TRY, TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE, IMPORT-KEEPS-EVERY-NUMBER, content fixes, grades 6 to 8 patch 1 | Not cut yet on 22 December |

## Polish notes

Raised only; none of these holds a patch unless its row says so.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| A tool question without its numbers, switch off (after TOOL-SAMPLE-NEVER-GRADED) | "Opening Work View…" until one setting is read, up to 4 seconds on a bad connection, then the tool's example as today | A wait that changes nothing for the student while the switch is off | A student on such a question |

## TOOL-SAMPLE-NEVER-GRADED (`claude/lane-tool-sample-never-graded`, read at `e8f695d15`, rechecked at `89712743a`): TAKE WITH CHANGES; not gated by its lane yet

No patch file or sha256 has been given yet, so this is a reading of the branch, on its base `d542afea7b2f`. It does **not** merge cleanly with main `53cb8403cfd7`: #895 added the same switch ledger record file for `QuestionEngine.jsx`. The code itself merges.

**With the switch on, two kinds of student are still marked against the tool's own numbers.** Both shown through the real `ingestStudentSubmissions` in the emulator:

| Question | Student sends | Switch off | Switch on |
| --- | --- | --- | --- |
| Factoring, `coeffs` for `coefficients` | The example's answer | right, 100 | held, `tool-data-missing` |
| The same | The author's right answer | wrong, 0 | held, `tool-data-missing` |
| The same | An older app's plain answer, with "correct" from the browser | right, 100 | **right, 100** |
| f(x) = 3^x with its base misspelt, f(g(2)) | 9, the right answer | wrong, 0 | **wrong, 0** |
| The same | 4, from the tool's own base 2 | right, 100 | **right, 100** |

- **Owed:**
  1. Hold every submission on a question with missing numbers, whatever shape the response has. Today the check is only on the newer path.
  2. Treat a missing base as a missing number. All 113 exponential and logarithm functions in the committed JSON files have one.
  3. Two more silent choices: a sequence that does not say which kind it is becomes arithmetic (`{ type: 'geometric', first: 2, change: 3 }` is accepted, and 2·3^(n−1) is marked wrong); an inequality system with no `relation` is read as ≥.
  4. Tests that name which single fields must be refused. Today they ask the code under test. Five fields or checks deleted from it one at a time stay green (`compareN`, `h`, `quarterTurns`, `w`, the finite check).
  5. A test for the secure exam exemption: removing it stays green.
  6. A re-cut on current main.
- **Switch off, on the server: the same as today.** Identical output on 2,070 gradings (93 complete questions and every empty tool mode, 10 pieces of work each) and on 12 hostile or stale submissions. Only an exact `true` turns it on.
- **Not behind the switch, as the lane says:** import and Pre-Flight refuse such a question at once, and a teacher's preview says "Example only".
- **Stale or hostile clients, switch on:** the wrong tool or a newer contract is held, as today. Empty, oversized and unreadable tool work on such a question is held. A response with no tool work is the hole in item 1.
- **Planted faults:** 21, run against the lane's two test files at `e8f695d15`. 14 red, among them a new action and a new tool mode without a row, and the switch shipped on. 7 green: the six in items 4 and 5, and the 4-second limit turned into a refusal (raised, not owed). Three of the green ones were tried again at `89712743a` and are still green.
- **Nothing stored is changed or regraded.** With the switch turned on during an assignment, an older open app still shows its own verdict while the server holds the work for the teacher; read from the code, not tried in a browser.
- **Ran:** ledger (exit 0, both cuts); lint and build (exit 0), first load 691.2 KB against 691.0 KB, within baseline, all at `e8f695d15`; 134 tests in five files at `89712743a`, all pass.
- **Not finished:** the full platform suite. I stopped it at about 10,000 tests when the lane pushed again. It had two failures, both in `lessonSupportsAuthoringV5.test.mjs`; that file passes at `89712743a`.
- **Not run:** the full emulator suites, any browser driver. Both wait for the gated cut.
- The read-only count is audit four's.
