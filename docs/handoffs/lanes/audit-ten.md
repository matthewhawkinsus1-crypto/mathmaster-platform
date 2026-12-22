# Audit ten: verdicts

Independent audit lane for the integrator, for grading and server-side correctness. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue, taken over from audit six: tool samples and import numbers (`claude/lane-tool-sample-never-graded`), blank submits and tool feedback (`claude/lane-blank-submit`), the built-in AI patches (`claude/lane-built-in-ai-design`),
answer keys, accepted forms and tool code from `claude/lane-content-fixes`, GRADER-FUNCTION-NAME-FORMS (`claude/lane-new-courses-geometry-precalc-calculus`), and patch 1 of `claude/lane-grades-6-8-tools`. Audited in the order they arrive gated.

| Patch | State |
| --- | --- |
| HONORS-BUILDER-OFF | **TAKE** once the full run is clean; two small tests suggested |
| GRADER-FUNCTION-NAME-FORMS | **TAKE** once the full run is clean |
| GRADES-6-8-1-first-batch | **TAKE** once the full run is clean |
| GRADES-6-8-2-data-displays, server half | **TAKE** once a full run is clean |
| GRADES-6-8-3-place-a-point, server half | **TAKE** at the recut `93b2cbad996e…`, once a full run is clean |
| PROVIDER-MOVE | **TAKE WITH CHANGES**: tests only |
| LESSON-LINKS | **TAKE WITH CHANGES**: one gap in the code, and tests |
| INSTRUCTION-ALARMS, TEST-NETWORK-GUARD | **TAKE** once the full run is clean |
| TOOL-SAMPLE-NEVER-GRADED at `f40ac9822` | **TAKE WITH CHANGES** |
| BLANK-SUBMIT-SPENDS-NO-TRY, TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE | Read at `b369e071d`, no patch cut yet. One fault found in the first |
| IMPORT-KEEPS-EVERY-NUMBER, content fixes | Not cut yet |

## Polish notes

Raised only; none of these holds a patch unless its row says so.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| The web-link list in Pre-Flight, switch on (after LESSON-LINKS) | An e-mail address in a lesson, `name@school.edu`, is listed as the web link `school.edu`. Remove leaves `name@` in the text | It is not a web link, and what is left is broken | A teacher whose lesson names an e-mail address |
| A Live Challenge page left open over the release (after BLANK-SUBMIT) | After an empty answer: "Nothing was entered", with the answer still locked until the next retry, then "That round has closed" | Two messages that do not agree | A student on the older page; read from the code, not tried |
| A tool question without its numbers, switch off (after TOOL-SAMPLE-NEVER-GRADED) | "Opening Work View…" until one setting is read, up to 4 seconds on a bad connection, then the tool's example as today | A wait that changes nothing for the student while the switch is off | A student on such a question |

## The gates shared by the seven patches below

- Every patch file matches its stated sha256, and applies on its stated base to its stated tree. The five AI patches together give `e1ca0c98b0ec` on `53cb8403cfd7`, as their README says.
- **All seven also apply together on today's main, `4d3a1e29f`,** in this order: GRADER-FUNCTION-NAME-FORMS, HONORS-BUILDER-OFF, PROVIDER-MOVE, LESSON-LINKS, INSTRUCTION-ALARMS, TEST-NETWORK-GUARD, GRADES-6-8-1. Tree `6d7b91ca8c2c`.
- On that tree: ledger 0, lint 0, build 0, `release:path:verify` 0. First load within baseline (sign-in 133.7 KB, student home 692.0 KB, teacher home 803.1 KB).
- Emulator suites on that tree: `lesson-import` 6 of 6, `callable-boundaries` 101 of 101. `callable-isolation` 5 of 5.
- **Four of these were read before their lane had finished its gates:** PROVIDER-MOVE, LESSON-LINKS, INSTRUCTION-ALARMS and TEST-NETWORK-GUARD. The lane asked for them to wait, and I read that after auditing them. Their verdicts hold only for the sha256 given here; a new cut is read again.
- The lanes report their own full runs clean on `d542afea7b2f` for HONORS-BUILDER-OFF (22,085 passed, 2 skipped) and GRADER-FUNCTION-NAME-FORMS (22,086 passed, 2 skipped).
- **My own full platform suite has not finished.** It is running on `53cb8403cfd7` with HONORS-BUILDER-OFF and GRADER-FUNCTION-NAME-FORMS: 8,502 tests passed and none failed at the last look. The other five patches have had their own test files run, not the full suite.
- **With the lanes still to be cut** (grades 6 to 8 patches 2 and 3, tool samples at `f40ac9822`, blank submit at `b369e071d`): the code merges. The only conflicts are in seven switch ledger record files, where both sides add rows; keep both. 178 tests in six of their test files pass on the merged tree.

## HONORS-BUILDER-OFF (sha256 `45ff731ac6a2…`): TAKE once the full run is clean

- **Off is the change,** so it needs the owner's own yes to merge and another to release. The button becomes a sentence, and the server refuses with "Building Honors depth with MathMaster AI is turned off. Nothing was sent." A page left open over the release gets that same sentence.
- The server checks, in order: the district's AI setting, "pause all AI", this switch, the budget, the daily limit. Only an exact `true` turns the builder on, and a setting that cannot be read is off. Every request is settled, whether it works or fails.
- No key is logged, and no provider is called in a test. The prompt is the lesson request a teacher's page builds.
- **Planted faults:** 13. 9 red. 2 change nothing that can be seen. 2 green, and worth a small test each: the amount held for a request can be halved, and a district with no budget can be refused instead of only counted.
- Raised: a request that times out is settled to nothing, though the provider may still bill it.

## GRADER-FUNCTION-NAME-FORMS (sha256 `42347b479f0d…`): TAKE once the full run is clean

- **No wrong answer became right.** 110 cases by hand; then 240,000 random pairs, of which about 77,980 became right and none of those differ as numbers; then 120,000 pairs with functions the grader knows nothing about, 39,378 newly right and none that differ. No right answer was lost.
- Oversized, deeply nested and broken input is refused at once. There is no switch, as the integrator asked.
- **Planted faults:** 12. 8 red. 4 green: two are harmless or change nothing, one lets a power be written twice (`\sin^2(x)^3`), and one lets the stand-in letter clash with a letter already in the answer. The patch is right on both; no test holds it.
- Raised, still refused as today: `\ln\frac32` for ln(3/2), `\sin 30^\circ` for sin(30°), the point `(\sin x,\cos x)`, and `x\ln x` for ln(x)x.
- Raised, already so on main: `\ln3x` is marked right for ln(3)x, and `\ln(2)3` for ln(23).

## GRADES-6-8-1-first-batch (sha256 `593aac4082ef…`): TAKE once the full run is clean

- 25 My Math Path questions, 10 rewritten and 15 new. I wrote my own right and wrong answers and sent them through the real server grader on 24 draws of each question. Every right form was marked right and every wrong one wrong.
- Every story point fits the graph window and is accepted. The same point twice, one point, swapped points and points off by one are refused. Money is accepted with commas, a dollar sign or two decimals; one cent high is refused.
- **Planted faults:** the 4 I tried on the graph hints and directions are all red. Its three test files: 35 of 35.
- Raised, refused by design: an equation already solved or rearranged (`64-38=n`), and money rounded every year when the prompt says to round only the last answer (refused in 18 of 24 draws, where it gives a different amount).
- **Order:** PATH-BANK-KEYS lands first and this is cut again on top. Deploy Functions and Hosting before publishing the release.

## GRADES-6-8-2-data-displays (sha256 `ad03d5d3c489…`), server half: TAKE once a full run is clean

Audit eight has the screens; I have everything under `functions/`, the answer keys and the checks around them. Same split for the next patch.

- **The keys are right.** I worked out all 21 questions from only what the student is sent, on 60 draws each, and sent my answers through the real server grader. Every one was marked right. An answer one off, a fraction turned over, and every other choice were marked wrong. A fraction in lowest terms is accepted. Nothing that gives away the key was in what the student is sent.
- **Switch off, the same as today:** 8,418 server outputs are identical with patch 1 alone and with patches 2 and 3 added. They cover two draws of every question in the grades 6 to 8 banks, each with hostile and stale responses. Off, all 21 draft questions are refused.
- **Planted faults:** 10, all red. Among them: the switch shipped on or ignored, an unknown field let through to the student, and the new histogram check removed.
- Raised: a percent answer typed as a decimal (0.35 for 35) is refused; "35%" is accepted.

## GRADES-6-8-3-place-a-point (sha256 `93b2cbad996e…`), server half: TAKE once a full run is clean

**Recut:** both items owed below are closed. The code change is one line. I tried 18 kinds of blank, broken and odd key: only a number, or one written as text, is read. Marking half-placed work finished now fails a test. Ledger 0; 86 tests in six files pass; the same 8,418 server outputs are identical with the switch off. The rest of this section is the first cut, `51e781b0494b…`.

- **The marking is right.** All 6 questions on 60 draws each, worked out from the prompt: right places right, in any order. One place off, the next printed number, the opposite number and swapped labels are all wrong. Nine empty, broken, oversized and old-app responses are all wrong, and the key is never sent. The same place in a classroom assignment is marked the same way.
- **Owed on the first cut, now closed:**
  1. A blank answer key is read as 0. `{ label: 'A', value: ' ' }`, or `[]`, passes the check and the question is marked against 0. An empty text and a missing value are refused already.
  2. A test that a half-placed answer is not finished. Marking it complete stays green, and a deadline submits finished work. (13 planted faults, 12 red.)
- **When it meets BLANK-SUBMIT:** an answer with no point placed is correctly blank, and a point at 0 is not. The new screen's button uses `useSubmitLabel`, not `SubmitText`, so it says "enter an answer first" but does not look or act closed. The press itself records nothing. Whichever lands second should change it.
- Raised: "as close as you can to √n" also accepts the second-nearest tenth when it is within 0.1 of the root. The tool tells the student so.
- **Both patches:** ledger 0 against main, lint 0, their own 47 tests and 70 in six neighbouring files pass. Not run by me: the full suite, and the switched-off build, which audit eight is repeating.

## PROVIDER-MOVE (sha256 `559b4b92ab50…`): TAKE WITH CHANGES, tests only

- **As shipped, nothing goes to Anthropic.** It takes two locks, a setting and a line of code, and no function names the new key until the second is turned.
- **What a request can hold, traced field by field:** MathMaster's instructions, the lesson or question, and what the teacher typed. Nothing a student did reaches it. The teacher's own words are sent as typed, as today: a teacher who types a student's name sends it. (Lesson PDFs are cleaned of names first, also as today.)
- **Tried through the real library with a stand-in for the network,** 10 answers of mine: an error in the middle of a reply, an error first, an empty reply, a web page instead of a reply, broken JSON, a 400, a redirect, an unfinished turn, a reply with no text, and an ordinary reply. One request each, no second try, and neither the key nor the prompt was in any message, detail or log, with the library's own logging asked for.
- The model's name and prices match Anthropic's published ones. "Pause all AI", the district switch and the monthly limit are obeyed.
- **Owed, tests only.** Of 18 planted faults, 7 stay green. Each of these needs a test that goes red:
  1. A setting that cannot be read is taken as today's provider. The file's own rule is that it never guesses a company.
  2. The address can be moved by an environment variable.
  3. The library's logging is turned on.
  4. The provider's own words are passed on when a reply breaks off.
  5. A lesson draft asks which company to use on every round, not once.
  6. A lesson draft holds the budget for one round, not three.
  7. The effort setting is dropped from the request.
- **Raised:** the note in `anthropicModel.js` says every setting the library reads from the environment is given. `ANTHROPIC_CUSTOM_HEADERS` is still read (a header set there was sent), and so are the tracing settings, which can carry text if a tracer is ever added. Also, the amount held assumes two characters a token, which can be too little for text that is not in English.

## LESSON-LINKS (sha256 `8164a218e821…`): TAKE WITH CHANGES

- Its switch is off, and with it off no lesson is read for links.
- **Owed:**
  1. **A link in the Honors extension question is never asked about.** When an AI adds an Honors question, Pre-Flight keeps it apart from the lesson, and the check reads only the lesson. Shown with the real `separateHonorsDepthAiRepair`: an added question reading "Read https://evil.example/x then justify" gives an empty list, and Create goes on to publish it. This is still open with the Honors button off, because a teacher can paste an outside AI's answer.
  2. Tests for four places the check reads. Removing any of these stays green: the printed pages, the assignment details, a section's own words, the title of a Classroom link. (6 planted faults on this patch, 2 red.)
- **Raised:** a bare name with an ending not on its list is missed (`evil.tk/x`, `site.ai`, `docs.page`, `example.ca/x`); with `https://` in front, each is found. A 40,000-character string of `a.a.a.` takes 2.2 seconds to read.

## INSTRUCTION-ALARMS and TEST-NETWORK-GUARD (sha256 `3cb53d5aba29…`, `70f96d8e281f…`): TAKE once the full run is clean

- INSTRUCTION-ALARMS: a new action, a new name for one, a new question field, a new tool and a new section role each turn it red, 5 of 5.
- TEST-NETWORK-GUARD: 2 planted faults, 1 red. The green one lets a connection that names both a socket file and a port through; raised, not owed.

## BLANK-SUBMIT-SPENDS-NO-TRY (`claude/lane-blank-submit`, read at `b369e071d`): not cut yet; one fault

- **The mapping tool's rule throws away answers.** It ignores `fields`, and `fields` holds what the student chose for each analysis question. On a question that asks only those, a fully right answer is marked right by the grader but the screen's rule calls it blank, so Submit stays shut. With one of two right (50%), the server records nothing.
- **This blocks the patch,** by the integrator's word.
- **How I found it:** the rule says `fields` is only "the list of what the question asks for", but the comment above it in the same file says each entry holds a value. I built a mapping question with two analysis questions and sent both right, one right and both wrong through the screen's rule, the real grader and the function that records a submission.
- I kept each of 1,680 recorded values alone in turn, across the tools the lane has recordings for. No other tool loses an answer. The lane's own generated test missed this one because no recording has analysis questions.
- The rest of its server code is read and nothing else is owed so far. Its gates, a stale client and planted faults wait for the cut.

## TOOL-SAMPLE-NEVER-GRADED at `f40ac9822`: TAKE WITH CHANGES

The six items owed at `89712743a` (next section) are closed; I ran each again. Base `53cb8403cfd7`; it also merges with `4d3a1e29f`.

- **Switch off, the same as main:** 2,070 gradings, identical. **Switch on,** in the emulator through the real callable: every question with missing numbers is held, for 12 stale and hostile responses.
- **Planted faults:** 27. 24 red. 3 green: two change nothing, one is item 7.
- **Owed,** from going through every field each grader reads:
  1. A Transformations question with its exponential or logarithmic family on the question itself and no base is drawn with base 2.
  2. A Transformations match question with its family on the target is read as quadratic, and so is one with no family at all.
  3. An inverse or composition question whose functions have no type is read as linear: `{a: 3, h: 0, k: 1}` becomes 3x + 1.
  4. A matching question's exponential or logarithmic graph with no base is drawn with base 2.
  5. An inequality with no slope or no intercept is read as 0.
  6. A polynomial graph question with a root's value missing. Shown at the tool's own check, not through a full import.
  7. A test that a question replaced by the teacher is not held.
- **Not run:** the full platform suite, the full emulator suites, lint and first load. They wait for the gated cut.

## Earlier: TOOL-SAMPLE-NEVER-GRADED (`claude/lane-tool-sample-never-graded`, read at `e8f695d15`, rechecked at `89712743a`): TAKE WITH CHANGES; not gated by its lane yet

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
