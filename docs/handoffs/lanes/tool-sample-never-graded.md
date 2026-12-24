# Lane: a tool's own example is never a student's question (TOOL-SAMPLE-NEVER-GRADED)

Branch `claude/lane-tool-sample-never-graded`, from main `d542afea7`, main merged in at `3c11bfcef`. Nothing here is deployed. No stored data was read or changed.

## After #944 (main 0d0883f236ff, 23 December)

The owner said yes to 1, 2, 6, 10, 11's marking and 12 (Q286) and to 15 (Q284). On 24 December they said yes to merging 13b and 14 with #954 (Q398, relayed by the integrator); Q286 had not named those two. Checked on main 0d0883f236ff, in order, one commit each: 9, 1, 3, 4b, 2, 6, 10, 11, 12, then **13b**, 14, 15 all apply, and the switch ledger exits 0 after each. Lint exits 0 with 9 to 12 on. The full test run was not repeated on this main.

**Use `13b-data-model-is-named-after-944.patch` (sha f561f90a612f) in place of 13.** 13 no longer applies: #944 wrote records in the same two ledger files. Outside those records, 13b changes exactly the same lines as 13. Trees: 28b5230b2ec8 after 13b, 2db787e29a82 after 14, 0ef74fe77a54 after 15.

## The fault

Many tools carry a built-in example, so a demonstration can open with nothing written for it. When a question's numbers were missing, or sat under a name the platform does not read (`coeffs` for `coefficients`), the tool opened on that example. The shared grader, the same code on the device and the server, marked the student against it. Nobody was told.

Reproduced on unmodified main through the real import, Pre-Flight, the rendered tools and the server grader. Of the 93 student actions, given none of their data:

- 19 are refused at import and 50 are blocked by Pre-Flight.
- 24 are accepted. **17 of those show and mark the tool's example.** Each screen is byte for byte the example's. The other 7 have no example.
- For 15 of the 17, an answer the grader accepts on the author's question is marked wrong. `findInverse` still marks it right, because its answer is the input itself. For `solveInequalitySystem` the point tried fits both systems, so a wrong mark was not shown.

The device and the server always use the same example. The full table is at the end.

## What was built

| | What | When |
| --- | --- | --- |
| (a) | Import, Pre-Flight and the Path bank refuse a question whose tool or graph would use a number of its own: "This question has no numbers for the tool to use: `coefficients` is missing." A field nothing reads is named in a warning. | Always on |
| (a) | A teacher's preview says "Example only" above the example. | Always on |
| (b) | The student reads "This question is not ready. Tell your teacher." The tool is not mounted, so nothing can be drafted, sent or counted. | `refuseToolSamples` on |
| (c) | The server gives no verdict, reason `tool-data-missing`. A submission is held for review with no score, whatever form its answer has; a deadline closes it unmarked; section Recovery takes no mark from it. | `refuseToolSamples` on |

The switch is `refuseToolSamples` in the stored document `settings/serverGrading`. It is absent, so it is off. Only the root administrator can write it.

**Decisions**

- **A gap is an error, on every action.** A gap is a place where the tool would use a number of its own, or draw a picture with none (a sign chart whose factors are bare numbers had no critical points).
- **An unknown extra field is a warning, on every action.** Alone it changes nothing a student sees, and lessons carry notes and tags. When it holds the missing numbers, the gap beside it is the error, and the message names both.
- **A number that is written and cannot be read is a gap, agreed value or not.** `a: "1/2"` was read as "left out", so the line had slope 1; `[1, "1/2"]` was drawn as (x). The same for `"abc"`, a typeset minus, a blank, and the `null` import stored for one. Every number of every complete question is tested this way. `"0.5"` is read. The Matrix Lab and synthetic division read `"1/2"` themselves, so they keep it. Axis windows and slider limits are not checked: no answer is marked by them.
- **A family no engine knows is a gap.** `absoluteValue` or `parabola` on a graph question, or in a drawn picture, drew nothing, and the right vertex was marked wrong. A Transformations target with such a type was marked as the question's own family.
- **A matrix written as a bare grid is a gap.** `[[2, 1, 7], [1, -1, 2]]` was accepted and read by nothing, so the student got the tool's own system. Named entries, or three `rows` of four, are read.
- **A convention is not a gap.** `{ type: 'quadratic' }` is y = x² by agreement: a = 1, h = 0, k = 0. A misspelt `h` there is warned about, not refused.
- **A family, a base, a relation and a sequence's kind have no convention.** Left out, the engines put in a line (or a parabola, in the Transformations Lab), base 2, >= and arithmetic. Each is a gap, on the graph questions and in drawn pictures too. `type: 'geometric'` in a sequence is read by nothing, so it is a gap as well.
- **Half an inequality is a gap.** A missing `m`, `b`, `A`, `B` or `C` was read as 0, a region nobody wrote. So is a test point with one coordinate, a zero with no `root`, and a graph card with no graph, which was drawn as y = x.
- **A number under a name the engine does not read is a gap**, when the agreed 1 or 0 would stand in for it: a line with `slope` where the engine takes `a`, or a parabola written as ax² + bx + c where it takes h and k.
- **A parabola with no `orientation` is not a gap.** h, k and p alone mean x² = 4py, which opens up or down, and authors write it so. The count lists it to look at. An open interval end and a product of two matrices are treated the same way.
- **An input the tool picks inside the author's own mathematics is not a gap**, such as the x of a composition. It is shown on screen.
- **The switch ships off.** No committed lesson has a gap, so there is no case from them for shipping it on. The owner's count of stored lessons decides.

## The table of fields

[docs/architecture/TOOL_QUESTION_FIELDS.md](../../architecture/TOOL_QUESTION_FIELDS.md) has 667 rows over 29 sections: the 27 tools, the four graph questions together, and a drawn picture. Each row is a field a tool asks for and may not find, the value it uses then, and what the platform does.

It was recorded, not remembered. The real tools, graders and solution reviews ran on complete questions with each field taken out in turn, and every field asked for and absent was written down. `toolQuestionFields.test.mjs` records them again and fails on a field with no row. It also tests the rows: what each "Refused" says, both ways, and that each "its own import check asks for it" is true.

| Decision | Rows |
| --- | --- |
| Refused | 144 |
| Refused in the case the row names | 53 |
| Agreed meaning, or a part that is or is not asked for | 149 |
| Another name for a field with its own row | 60 |
| No default; its own import check, the grader or Pre-Flight stops it | 71 |
| The tool's pick inside the author's numbers, or worked out from them | 21 |
| Labels, windows, optional parts, ids and words | 169 |

What it cannot see: a field asked for only after a student does something, unless a render scene starts there, and a default inside a list of bare numbers. An empty place in such a list is refused separately.

## The count

`node scripts/report-tool-data-gaps.mjs --project <id> --confirm-project <id>` is for the owner's terminal only. It reads two collections by field mask, writes nothing and prints counts by district, with no name, id or question. It has not been run on any real project. It goes to the owner as its own patch, ahead of the fix.

It prints four counts, each by itself:

| Count | Meaning |
| --- | --- |
| WRONG: the tool does not get the question's numbers | This fault. |
| WRONG: a number line drawn over the author's numbers | `chooseNumberLine`: `src/problemGenerator.js` draws a target and choices for each student over the author's own. The screen and the mark both use the drawn target, so the student is asked and marked on a question the author did not write. Not fixed here. |
| LOOK AT: one number left out | The tool uses the agreed value (h = 0). Usually meant. If the author misnamed it, a right answer is marked wrong: shown for a composed function and for a radical's index and power. |
| CANNOT TELL: a line with slope 1 or intercept 0 | Import writes those for a number left out, so an honest y = 2x is counted too. An upper bound. |

It cannot count a line whose author wrote `h` (import dropped it, and stored nothing or `h: 0`), nor a function whose family was left out where import stored it as a line. A question under WRONG is not listed under LOOK AT as well.

Committed files: 484 JSON files with 534 stored tool questions, and 68 lessons compiled to 1,829 questions. **No lesson would show a tool's example.** Every place the scan flagged is a template whose numbers arrive when a version is built, a board stored without its `mode`, or a test fixture. Three files do not compile, for other reasons: one needs a tool that is switched off, and two are test fixtures without a title. The authoring checks add 18 "has no effect" warnings to committed lessons and refuse none. The count's own reading of 64 compiled lessons (1,795 questions) finds 0, 0 and 10 for its first three; the ten are eight matrix questions without an `operation` and two intervals without `maxClosed`.

## What a repair would be (listed, not done)

The owner has ruled against rescoring without his choice. For each question the count finds:

1. Put the numbers under the name the tool reads, or add them, through the ordinary question repair. The refusal message names the field.
2. List the attempts already marked on that question. Every one was marked against the example, the right marks included.
3. The owner chooses, per question: leave the marks, exclude the question, or regrade.

## Limits

- **With the switch on, an unready question stays unanswered.** It can count as a zero when the assignment closes, until the teacher fixes or excludes it. The student's message does not promise otherwise.
- **The reason does not reach the teacher's screens.** A held submission's reason is on the student's device and in the checkpoint; the teacher sees the problem in Pre-Flight and in the preview.
- **A stored lesson is not re-checked** until someone opens it in Pre-Flight or repairs it. The count finds them.
- With the switch off, a student opening a question with a gap waits for one settings read, up to 4 seconds. Then, or if the setting cannot be read, the screen opens as before. The server reads it for itself.
- The Response Inspector's replay and the preview of a recovered draft still show the old verdict. Neither writes a grade.
- A misspelt name inside a list, such as one card's `label`, is not named in the warning. No tool shows its own example for one.
- My Math Path has no such example: it does not issue a question whose data is missing (tested for every Path tool).
- With the switch off, each section Recovery action reads one more settings document.

## Found beside it (raise only)

- **A linear function's `h` is lost at import.** `{ family: 'linear', a: 2, h: 3, k: 5 }` becomes y = 2x + 5, not 2(x − 3) + 5, without a word. Seen in `constructGraph`, `findXIntercepts`, `findInverse`, `composeFunctions`, `writeGraphStory` and `investigateFunction`; `analyzeTransformations` and `operateOnFunctions` keep it. The cause is `authoringIntentV5Core.js:344`. The 11 such functions in the import lessons and `docs/` all use `analyzeTransformations`, so none is affected. It is the next patch, IMPORT-KEEPS-EVERY-NUMBER.
- **`solveLiteral` loses its key and its formula at import.** An author's `answer` is stored where neither grader looks, so every answer is marked wrong. Its own patch, SOLVELITERAL-KEEPS-ITS-KEY, with a read-only count for the owner. No committed lesson uses the action.
- **`chooseNumberLine` draws over its author's numbers** (see The count). Its own patch, NUMBER-LINE-USES-THE-AUTHORS-TARGET. No committed lesson uses the action.
- **With no family written, import stores a line.** `findVertex` with `{ a: 2, h: 2, k: -8 }` becomes y = 2x − 8, without a word. The stored question then has a family, so neither the refusal nor the count can see it. Same cause and same patch as the linear `h`. Until that patch, "a family has no convention" holds for what is stored, and at import only for the tools that keep the function as written.

## Polish notes

- A graph window given to the analysis actions (`findVertex` and the like) has no effect. The author is now told.

## Verify

```
node --test tests/platform/toolQuestionFields.test.mjs tests/platform/toolSampleNeverGraded.test.mjs tests/platform/toolDataMustHave.test.mjs tests/platform/toolDataCount.test.mjs
npm run test:challenge-finish      # includes tests/integration/toolDataGapsReport.test.mjs, in the emulator
npm run ledger:switches
```

The gate numbers go to the reviewer with the patch, so the commit they were run on is the commit reviewed.

## Later patches, each on its own

**To land, in this order, on main `c9734b4b6` + 7 (#940, tree `ea945049b2ea`).** Audit ten TAKE on all six. Full run of the final tree clean: 22,284 platform tests, 22,282 pass, 0 fail, 2 skipped; 704 of 704 emulator; Home 689.1 KB. 9, 1, 3 and 4b are open as #946, on hold until the owner answers on 1. Full run of 10 to 15 on top, final tree `67803533c5dc`: 22,313 platform tests, 22,311 pass, 0 fail, 2 skipped; 704 of 704 emulator; Home 689.1 KB. The owner is being asked about 1, 2, 6, 10, 11's marking and 12 together, and about 15.

| Patch file | Base tree | Resulting tree | sha256 | Against the audited cut |
|---|---|---|---|---|
| `9-function-notation-is-not-a-product.patch` | `ea945049b2ea` | `e4a881b32d72` | `81ffd12b78d2bb79fca432b4a54635ac656dd1e5b01855f11c3f5656b60bbdff` | new cut: only its ledger record changed |
| `1-solveliteral-keeps-its-key.patch` | `e4a881b32d72` | `962417b24d5a` | `c191d80d85c5119b6beb446aeef00ae8401ec409119f73f4df1944ca8bee0eda` | as audited |
| `3-literal-same-algebra.patch` | `962417b24d5a` | `bf23dd5fd180` | `e16f4b2a35d3c64524e093ef9e0ad87f3fdda729c4b16e2b2efd3fd0b6042906` | as audited |
| `4b-capitals-on-function-notation.patch` | `bf23dd5fd180` | `941060603147` | `ed812357b79cf7ab295d7f61dad30a8dc0752f6745cbe5f92a9965171001c702` | as audited |
| `2-import-keeps-every-number.patch` | `941060603147` | `d9724602921a` | `e29e7572a0183a17e2a6b0f7258985a57586204fb85b61334313a51093a967c1` | new cut: only its ledger record changed |
| `6-import-refuses-another-curve.patch` | `d9724602921a` | `e325c89e0378` | `1c41429e7c13fa146d486c53c42ce15c554b9b629e6db2884586f165205311fe` | new cut: only its ledger record changed |

The table below gives each patch as it was audited; its 2, 6 and 9 rows name the cuts before these.

Audit ten: the combined fix is TAKE, switch off, and final (full run 22,266 tests, 22,264 pass, 2 skipped).

The combined fix is commit `ffb0148502af`, base `3c11bfcef`, sha256 `ba00b6810b101155fe73732704712dc3427b0228449383b5499a5def22b6fd22`. Commits after it on this branch add only this page and patch files under `docs/handoffs/lanes/tool-sample-patches/`; land the commit, not the branch head. A patch's sha256 is that of its file, which is `git diff --binary --full-index` from its base.

| Patch | Base | Resulting tree | sha256 | State |
|---|---|---|---|---|
| `0-count-of-stored-questions.patch` | `3c11bfcef` | `0b64e1996524` | `9f39b8c92e0314634963ad91fff5b27e9692c8821cbc5e6788e37f46e57fd321` | the read-only count alone, for landing before the combined fix, which contains it; full gates queued |
| `1-solveliteral-keeps-its-key.patch` | `3c11bfcef` | `952a5f1d1ad5` | `c191d80d85c5119b6beb446aeef00ae8401ec409119f73f4df1944ca8bee0eda` | gated: 22,117 tests, 0 fail, 2 skipped; emulator 701/701; audit ten: take |
| `2-import-keeps-every-number.patch` | `3c11bfcef` | `4b4ef3b5c89a` | `f56dbc08b00d1ebdd69a3fca54c824cb647579f663ff7c236303775343a620b2` | gated: 22,133 tests, 0 fail, 2 skipped; emulator 699/699; audit ten: take |
| `3-literal-same-algebra.patch` | tree `b51925aa4c6c` (patch 1 on main `06dfdc163`) | `ec11933514de` | `e16f4b2a35d3c64524e093ef9e0ad87f3fdda729c4b16e2b2efd3fd0b6042906` | second cut, with the sign point audit ten raised; full gates queued; owner's yes (Q247) |
| `4-capitals-count-in-every-answer.patch` | tree `c3f94303b902` (patches 1 and 3 on #932) | `01221f4bb819` | `eddb344e3fb7e58b207c591f726713d49b7e76a60f203175eb91ffe053dd3550` | fourth cut: the third, moved onto #932, with one ledger record written again; full run queued |
| `4b-capitals-on-function-notation.patch` | patches 1, 3 and 9 on #932 | `5404953d028d` | `ed812357b79cf7ab295d7f61dad30a8dc0752f6745cbe5f92a9965171001c702` | patch 4 for landing after patch 9, in place of `4-`; sixth cut, on 9's seventh; with audit ten; full run going |
| `5-fraction-sums-keep-their-order.patch` | main `06dfdc163` | `33bb10452acb` | `8e2a95de0e180d0855b21ab4dcd863275ee2b32c5a33d7a37d75898e14286133` | full gates running; adds and removes marks; owner's yes (Q260) |
| `6-import-refuses-another-curve.patch` | tree `817d842f8014` (patch 2 on main `06dfdc163`) | `734d6bd34d23` | `595d09836d7818c8da0cb3c4147599dab8ea4ec68408b77cd2595ebe9e93b880` | third cut: the one test line audit ten asked for; audit ten TAKE, final: 22,186 platform tests, 22,184 pass, 0 fail, 2 skipped; 699 of 699 emulator; Home 692.1 KB on that base |
| `7-function-quotient-keeps-its-order.patch` | tree `9165fd6ac715` (#932, `8e5d4d91c`) | `3142aea81a79` | `07c0d108f9d589ec0cd05db036f0ceb98a56477be727b36debe3606d4e2bdda2` | the owner accepted the rule (Q261); same change moved onto #932; audit ten: TAKE; full run clean |
| `8-count-of-fraction-sum-keys.patch` | tree `33bb10452acb` (patch 5 applied) | `ab4b239fb72a` | `361f31e19a7679faf38cfa6fbb331805e42746c8bfe43f827c6167e1649e790f` | second cut, audit four: TAKE; read-only count for the owner's own terminal; never run on a real project |
| `9-function-notation-is-not-a-product.patch` | tree `9165fd6ac715` (#932, `8e5d4d91c`) | `f1ba986b7cc7` | `6af33460aad55aaff58325ba9e801bd069f1dd4c24adb593047b197c4b3d19bd` | seventh cut: a function's value is tried as three stand-ins, so every key typed back as itself is still right in every box, but for x<f(|x|) typed for f(|x|)>x; it also keeps piecewise rules and tells f(2)^2 from 2f(2); the third (`a3bcf17f8c62`) is withdrawn: it lost right answers to an inverse function's equation, f^{-1}(x)=x/2-3/2 for f^{-1}(x)=(x-3)/2; the owner accepted the rule (Q271); with audit ten; full run going |
| `10-data-model-keeps-its-family.patch` | tree `e325c89e0378` (the six patches above, then these in order) | `07fbe1f37500` | `c6ea3e34870e2e1f150904e11be32b27e453ef05d1825863c31ffa605af8b2d0` | an imported data question keeps the model, measure of fit and tolerances its author named; audit ten TAKE; full run clean |
| `11-exact-form-is-right.patch` | tree `07fbe1f37500` (the six patches above, then these in order) | `177238d44835` | `d5fed15c21df86311351e73cc74241f681d853bcdc0b56923817b64ce81131f2` | a fraction or a root is right for the key it equals; audit ten TAKE; full run clean |
| `12-import-keeps-the-marking-fields.patch` | tree `177238d44835` (the six patches above, then these in order) | `723c76555f60` | `46e78f945cdf1c5bb69b4d741bbe749e810365a2aa83360e3de7bb8f81d930a0` | the import keeps four marking fields; audit ten TAKE; full run clean |
| `13-data-model-is-named.patch` | tree `723c76555f60` (the six patches above, then these in order) | `987e89948439` | `a3066295ef7fdcc1b21c5aba0df3899a6b075f943503dc5d7d8dc80021207aba` | Pre-Flight asks for the data model by name (Q238); second cut: it stops only a new assignment, or a question being added or changed; anything else saved gets a warning; audit ten TAKE; full run clean |
| `14-empty-box-is-empty.patch` | tree `987e89948439` (the six patches above, then these in order) | `5a3c56104809` | `1f2faadd45e9fadea3a5b70ab76e8dfbf6837c86198587ea192931e27ccdc78c` | an answer box is empty until the student types; second cut: one test brought up to date; audit ten TAKE; full run clean |
| `15-inverse-same-algebra.patch` | tree `5a3c56104809` (the six patches above, then these in order) | `67803533c5dc` | `4be44ebf47ec65db90e3b105d761685838a1a51d53dc743795f8755b8edd9471` | an inverse function is right however its rule is written; audit ten TAKE; full run clean; waits for the owner's yes; ADDS MARKS |

**For the owner: patch 15 gives marks students do not get today.** Each answer below was typed into the real grader, on main `2e9ff54b9` and with patches 2, 6 and 10 to 15 on the landing set.

| The key | The student types | Today | With patch 15 |
|---|---|---|---|
| `f^{-1}(x)=2/x+1` | `f^{-1}(x)=1+2/x` | wrong | right |
| `f^{-1}(x)=(x-3)^2-3` | `f^{-1}(x)=x^2-6x+6` | wrong | right |
| `f^{-1}(x)=\frac{3x+1}{x-2}` | `f^{-1}(x)=3+\frac{7}{x-2}` | wrong | right |
| `f^{-1}(x)=2/x+1` | `f^{-1}(x)=2/(x+1)` | wrong | wrong |
| `f^{-1}(x)=\sqrt{x+3}+2` | `f^{-1}(x)=\sqrt{x+5}` | wrong | wrong |

The first is already right today when both are typed as built-up fractions. Only answers that begin with an inverse function change: `x^2-6x+6` for `y=(x-3)^2-3` stays wrong. Stored work is not marked again.

The capitals rule for literal questions alone (Q248) is not a patch of its own: patch 4 covers it. With patches 3 and 4 together, every test written for it passes. Patch 4 now needs patch 3 first: it uses its formula reader to keep the same algebra right. Checker group A changes `answerEquivalence.mjs` first; patch 4 is cut again when it is on main.

Patch 5 fixes a fault on main: in a box graded as an expression (`equivalentExpression`, or `rationalExpression` on My Math Path), the key `2/x+1` marks `2/(x+1)` right and the stacked fraction 2 over x, plus 1, wrong. None of the 91 such keys in the committed question files is read differently. Limits, by choice: a sum of fractions is never right for a single-fraction key, nor the reverse (the sum is often the question itself), and `(x+2)/x` stays wrong for `2/x+1`. An answer that leaves out its brackets, `x+1/x-2` for (x+1)/(x-2), was right and is now wrong. Patches 4 and 5 change one line apart in the same reader and write the same ledger record.

Patch 7 fixes the same fault in the function operations tool. It was left on purpose on 10 October 2026 (`61c6eae33`): "Shapes it allowed keep their old verdict." `1-1/x` stays wrong for (x-1)/x, although equal.

No lesson committed here uses `solveLiteral`. Its authoring card must stay off until the equal-formula patch is on main.

Land 3 with 4, and 2 with 6: the ledger counts from main, so one of a pair alone leaves the other's records to be written again.

Several of these write the same switch-ledger record file, so whichever lands second must have it regenerated.

Patch 2 and the combined fix both add `tests/platform/fixtures/toolActionData.mjs`, the same file, so whichever lands second must leave it out.

Raised by audit ten on patch 2, not fixed: a function written with only `base` and no family has no test. A fraction written as text is lost by the import, on main already: `{ family: 'linear', a: '1/2', k: 3 }` is drawn as y = x + 3.

Raised by audit ten on the combined fix, not a fault today: leaving `targetN` (sequence explorer) or `parentPoint` (transformations lab) out of the list of number fields turns no test red. The code reads both.

Raised by audit ten on the solveLiteral patch, not fixed:

- A key written `w = A/l` keeps only `A/l`, so a student who types `w = A/l` is marked wrong. A key written `A/l = w` is not turned round, so `A/l` is wrong there.
- The literal grader compares writing, not algebra. For `5/9*(F-32)`, `5(F-32)/9` and `5/9(F-32)` are wrong; for `A/l`, `A÷l` is wrong. True on main already, but students will now meet it.
- Two planted faults stay green: a key with two equals signs cut short, and `solveForLatex` dropped.

## The 93 actions

"None" is the question without any of the fields in the second column. "Misspelt" has them all under other names. "Partial" counts the versions with one field, or one number inside a field, missing or misspelt. The last two columns are after this patch; a partial version still accepted leaves the tool no number of its own to use.

| Action | Needs | None, on main | Misspelt, on main | Partial accepted, on main | Student's screen and server, on main | None, now | Partial accepted, now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| solveEquation | equation | **accepted** | **accepted** | one field only | no sample; server: no-readable-equation | **accepted** | – |
| solveStepByStep | equation | **accepted** | **accepted** | one field only | no sample; server: no-readable-equation | **accepted** | – |
| fractionAnswer | answer | **accepted** | **accepted** | one field only | random drill by design; device-graded | **accepted** | – |
| chooseNumberLine | choices, answer | Pre-Flight blocks | Pre-Flight blocks | 2 of 4 | never reached | Pre-Flight blocks | 2 of 4 |
| constructInterval | intervals | Pre-Flight blocks | Pre-Flight blocks | 1 of 4 | never reached | Pre-Flight blocks | 1 of 4 |
| writeInterval | intervals | Pre-Flight blocks | Pre-Flight blocks | 1 of 4 | never reached | Pre-Flight blocks | 1 of 4 |
| readGraph | graph, responses | import refuses | import refuses | 12 of 17 | never reached | import refuses | 12 of 17 |
| constructGraph | function | Pre-Flight blocks | Pre-Flight blocks | 8 of 8 | never reached | Pre-Flight blocks | 8 of 8 |
| investigateFunction | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 2 of 8 |
| analyzeDomain | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| analyzeRange | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| analyzeIncreasing | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| analyzeDecreasing | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| analyzeConstant | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| analyzePositive | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| analyzeNegative | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| findVertex | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| findXIntercepts | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| findYIntercept | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| findMaximum | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| findMinimum | function | import refuses | import refuses | 8 of 8 | never reached | import refuses | 8 of 8 |
| solveLiteral | equation, solveFor, answer | Pre-Flight blocks | Pre-Flight blocks | 4 of 6 | never reached | Pre-Flight blocks | 4 of 6 |
| solveSystem | equations | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| graphSystem | system | Pre-Flight blocks | Pre-Flight blocks | 0 of 8 | never reached | Pre-Flight blocks | 0 of 8 |
| solveInequalitySystem | inequalities, testPoint | **accepted** | **accepted** | 11 of 11 | the tool's example; the author's right answer: not shown wrong: the point tried fits both | Pre-Flight blocks | 8 of 11 |
| rowReduce | matrix | **accepted** | **accepted** | 12 of 12 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 12 |
| completeTable | table | Pre-Flight blocks | Pre-Flight blocks | 0 of 8 | never reached | Pre-Flight blocks | 0 of 8 |
| stateOrderedPair | answer | **accepted** | **accepted** | one field only | no sample; server: no-answer-key | **accepted** | – |
| multipleResponses | responses | Pre-Flight blocks | Pre-Flight blocks | 2 of 3 | never reached | Pre-Flight blocks | 2 of 3 |
| identifyQuantities | quantities, correctIndependentId, correctDependentId | import refuses | import refuses | 2 of 9 | never reached | import refuses | 2 of 9 |
| configureAxes | quantities, correctIndependentId, correctDependentId | import refuses | import refuses | 2 of 9 | never reached | import refuses | 2 of 9 |
| writeEquation | correctEquation | **accepted** | **accepted** | one field only | that part is not asked | **accepted** | – |
| classifyContinuity | relationshipType | **accepted** | **accepted** | one field only | that part is not asked | **accepted** | – |
| matchGraphsToStories | scenarios, graphs, correctMatches | import refuses | import refuses | 2 of 15 | never reached | import refuses | 2 of 15 |
| compareGraphs | graphs, fields | import refuses | import refuses | 5 of 10 | never reached | import refuses | 5 of 10 |
| writeGraphStory | function | Pre-Flight blocks | Pre-Flight blocks | 6 of 6 | never reached | Pre-Flight blocks | 6 of 6 |
| interpretPointInContext | point | **accepted** | **accepted** | one field only | point read from the author's graph and wording | **accepted** | – |
| buildMapping | pairs | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| plotRelation | pairs | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| classifyFunction | pairs | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| analyzeSequence | sequence.first, sequence.difference, targetN | **accepted** | **accepted** | 6 of 6 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 2 of 6 |
| findSequenceTerm | sequence.first, sequence.difference, targetN | **accepted** | **accepted** | 6 of 6 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 6 |
| findMissingTerm | sequence.first, sequence.difference, missingIndex | Pre-Flight blocks | Pre-Flight blocks | 4 of 6 | never reached | Pre-Flight blocks | 0 of 6 |
| writeRecursive | sequence.first, sequence.difference | **accepted** | **accepted** | 4 of 4 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 4 |
| writeExplicit | sequence.first, sequence.difference | **accepted** | **accepted** | 4 of 4 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 4 |
| compareSequences | left.first, left.difference, right.first, right.ratio, compareN | Pre-Flight blocks | Pre-Flight blocks | 8 of 10 | never reached | Pre-Flight blocks | 0 of 10 |
| partialSum | sequence.first, sequence.difference, sumN | Pre-Flight blocks | Pre-Flight blocks | 4 of 6 | never reached | Pre-Flight blocks | 0 of 6 |
| buildSequenceTable | sequence.first, sequence.difference | **accepted** | **accepted** | 4 of 4 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 4 |
| plotSequence | sequence.first, sequence.difference | **accepted** | **accepted** | 4 of 4 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 4 |
| connectRepresentations | sets, targetId | Pre-Flight blocks | Pre-Flight blocks | 6 of 9 | never reached | Pre-Flight blocks | 6 of 9 |
| findRepresentationMismatch | sets, targetId, mixedSet | Pre-Flight blocks | Pre-Flight blocks | 4 of 17 | never reached | Pre-Flight blocks | 4 of 17 |
| sortIntoOwnGroups | items, validSchemes | Pre-Flight blocks | Pre-Flight blocks | 3 of 9 | never reached | Pre-Flight blocks | 3 of 9 |
| sortIntoCategories | items, categories, validSchemes | Pre-Flight blocks | Pre-Flight blocks | 2 of 12 | never reached | Pre-Flight blocks | 2 of 12 |
| buildFunctionFromConstraints | constraints | Pre-Flight blocks | Pre-Flight blocks | 3 of 4 | never reached | Pre-Flight blocks | 3 of 4 |
| analyzeData | data.points | **accepted** | **accepted** | one field only | the tool's example; the author's right answer: wrong | Pre-Flight blocks | – |
| fitDataModel | data.points | **accepted** | **accepted** | one field only | the tool's example; the author's right answer: wrong | Pre-Flight blocks | – |
| predictFromModel | data.points, data.predictionX | **accepted** | **accepted** | 4 of 4 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 2 of 4 |
| calculateCorrelation | data.points | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| findInverse | function | **accepted** | **accepted** | 8 of 8 | the tool's example; the author's right answer: right (the answer is the input itself) | Pre-Flight blocks | 8 of 8 |
| composeFunctions | f, g, x | **accepted** | **accepted** | 22 of 22 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 18 of 22 |
| analyzeParabolaGeometry | parabola.h, parabola.k, parabola.p | **accepted** | **accepted** | 6 of 6 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 6 |
| factorPolynomial | coefficients | **accepted** | **accepted** | one field only | the tool's example; the author's right answer: wrong | Pre-Flight blocks | – |
| dividePolynomial | dividend, divisor | Pre-Flight blocks | Pre-Flight blocks | 0 of 4 | never reached | Pre-Flight blocks | 0 of 4 |
| longDivision | dividend, divisor | Pre-Flight blocks | Pre-Flight blocks | 0 of 4 | never reached | Pre-Flight blocks | 0 of 4 |
| syntheticDivision | dividend, candidateRoot | Pre-Flight blocks | Pre-Flight blocks | 0 of 4 | never reached | Pre-Flight blocks | 0 of 4 |
| multiplyPolynomials | leftBinomial, rightBinomial | Pre-Flight blocks | Pre-Flight blocks | 0 of 4 | never reached | Pre-Flight blocks | 0 of 4 |
| addSubtractPolynomials | operation, firstPolynomial, secondPolynomial | Pre-Flight blocks | Pre-Flight blocks | 0 of 6 | never reached | Pre-Flight blocks | 0 of 6 |
| solveInequality | factors, relation | Pre-Flight blocks | Pre-Flight blocks | 4 of 6 | never reached | Pre-Flight blocks | 1 of 6 |
| solveRadicalEquation | radicalEquation | Pre-Flight blocks | Pre-Flight blocks | 4 of 8 | never reached | Pre-Flight blocks | 4 of 8 |
| complexOperations | complex.z, complex.w, complex.operation | Pre-Flight blocks | Pre-Flight blocks | 2 of 14 | never reached | Pre-Flight blocks | 0 of 14 |
| analyzeComplex | complex.z | **accepted** | **accepted** | 0 of 4 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 4 |
| exponentialLogBridge | base, exponent | **accepted** | **accepted** | 4 of 4 | the tool's example; the author's right answer: wrong | Pre-Flight blocks | 0 of 4 |
| solveExponential | equation.base, equation.m, equation.c, equation.rhs | Pre-Flight blocks | Pre-Flight blocks | 2 of 8 | never reached | Pre-Flight blocks | 0 of 8 |
| solveLogarithmic | equation.base, equation.m, equation.c, equation.result | Pre-Flight blocks | Pre-Flight blocks | 2 of 8 | never reached | Pre-Flight blocks | 0 of 8 |
| analyzeTransformations | function | Pre-Flight blocks | Pre-Flight blocks | 6 of 8 | never reached | Pre-Flight blocks | 6 of 8 |
| constructLine | line.m, line.b | Pre-Flight blocks | Pre-Flight blocks | 0 of 4 | never reached | Pre-Flight blocks | 0 of 4 |
| modelingLab | labDefinition | Pre-Flight blocks | Pre-Flight blocks | 2 of 4 | never reached | Pre-Flight blocks | 2 of 4 |
| proveConstantRate | rows | Pre-Flight blocks | Pre-Flight blocks | 0 of 2 | never reached | Pre-Flight blocks | 0 of 2 |
| interpretExpressionMeaning | expressions, choiceBanks | Pre-Flight blocks | Pre-Flight blocks | 0 of 15 | never reached | Pre-Flight blocks | 0 of 15 |
| connectLinearRepresentations | source | Pre-Flight blocks | Pre-Flight blocks | 0 of 4 | never reached | Pre-Flight blocks | 0 of 4 |
| locateMatrixElements | matrices, targets | Pre-Flight blocks | Pre-Flight blocks | 5 of 11 | never reached | Pre-Flight blocks | 5 of 11 |
| operateOnMatrices | matrices, operation, left, right | Pre-Flight blocks | Pre-Flight blocks | 9 of 14 | never reached | Pre-Flight blocks | 9 of 14 |
| writeMatrixEquation | equations | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| solveMatrixEquation | equations | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| completeSingularSystem | equations, targets | Pre-Flight blocks | Pre-Flight blocks | 1 of 6 | never reached | Pre-Flight blocks | 1 of 6 |
| simplifyRadical | radical.radicand | Pre-Flight blocks | Pre-Flight blocks | one field only | never reached | Pre-Flight blocks | – |
| radicalToExponent | radical.base, radical.power, radical.index | Pre-Flight blocks | Pre-Flight blocks | 4 of 6 | never reached | Pre-Flight blocks | 4 of 6 |
| exponentToRadical | rationalExponent.base, rationalExponent.numerator, rationalExponent.denominator | Pre-Flight blocks | Pre-Flight blocks | 0 of 6 | never reached | Pre-Flight blocks | 0 of 6 |
| selectMultiple | options, correctChoices | Pre-Flight blocks | Pre-Flight blocks | 0 of 6 | never reached | Pre-Flight blocks | 0 of 6 |
| chooseFromDropdown | sentence, dropdowns | Pre-Flight blocks | Pre-Flight blocks | 1 of 8 | never reached | Pre-Flight blocks | 1 of 8 |
| placeTiles | tiles, lines, boxes | Pre-Flight blocks | Pre-Flight blocks | 1 of 9 | never reached | Pre-Flight blocks | 1 of 9 |
| matchTableGrid | columns, rows | Pre-Flight blocks | Pre-Flight blocks | 1 of 7 | never reached | Pre-Flight blocks | 1 of 7 |
| operateOnFunctions | f, g, operations | import refuses | import refuses | 12 of 22 | never reached | import refuses | 12 of 22 |

## Second job: polish rows (23 December 2026)

20 of the 25 rows have a patch; the list, the words and the five without are in [polish-rows-patches/README.md](polish-rows-patches/README.md). All 20 joined on main `0d0883f236ff` (tree `bad1a1e13c9a`): 22,329 tests, 0 fail, 2 skipped; emulator 708 of 708; the bank and release checks, lint, both builds and the switch ledger exit 0; student Home 686.4 KB and teacher Home 798.0 KB (main: 686.1 and 797.7). Each patch also applies alone on main `dc8f618d28a3`; the full run has not been repeated there.

**#954** (2, 6, 10, 11, 12, 13b, 14, 15) was rebuilt from these files on `dc8f618d28a3`: all eight trees match, final `489c6fcbcb86`.

**Patch 14 lands before the content fixes lane's PR-8** (the lead, 14:25 UTC). Both edit `algebra1Module3InequalityLessons.test.mjs`; that lane recuts PR-8 on top of 14.

**14 is now 14b (15:50 UTC).** #954 failed Theme Readability: the scene `math-box-placeholder` waited for an example inside an empty box, which 14 moves above it. `figureDescriptions.mjs` would have failed next, for the same reason. 14b (`becf86958ff5`) is 14 with four test files more and no other source change:
- the scene's question has an author's own hint, which is still drawn inside the box, so the scene and its wait are as they were;
- the figure check looks for the whole example on its line above the box, and for an empty box;
- the certification contract test holds the hint in place.

On main `dc8f618d28a3`: tree `ebdd31b01b28` after 14b, `e4f8b7afb528` after 15 (15 unchanged). `954-ADD-ON-CHECKS-FOLLOW-14.patch` is the same difference as one commit on top of #954 as it stands, and gives the same final tree. Checked: ledger 0, lint 0; forced colours for `assignment-tools` on desktop and phone; `figureDescriptions`, `studentUxPlatform`, `studentAccessibleNames` and the accessibility certification of `assignment-tools` pass; 3,283 related platform tests pass. Both faults were reproduced without the fix. Not run: the full platform suite, and the other browser jobs of #954.

**Audit ten: TAKE** for the add-on (`9c3e72f1a798`) and for 14b then 15. One line owed, which need not hold #954: `14-FOLLOW-UP-EXAMPLE-IS-DRAWN.patch` (`363a592a43fd`), one line in `figureDescriptions.mjs`, to land after either. It fails when the example's line is hidden, and passes on the real page.
