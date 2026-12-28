# Lane: the solver on any question (DESIGN ONLY)

Branch: `claude/lane-solver-anywhere-design`, cut from `main` `0d98233056b03db7fdeea55a601d1b518bde6fb8`.
Reports to the integrator lead (`session_01L3q7PSFDwqr47go616HEWT`). Changes nothing under `src/`, `functions/`, `tests/`, `scripts/`, rules.

Deliverable: `docs/plans/2026-12-20-solver-on-any-question-design.md` and static HTML mock-ups in
`docs/plans/2026-12-20-solver-on-any-question-design/`. Must fit the accepted substitution design
(`docs/plans/2026-12-20-solver-typed-substitution-design.md` on `claude/lane-solver-substitution-design`, section 6).

## SLICE 3b: AUDIT TAKE (lanes lead, 04:05 UTC). The lead's checks passed: suite 21,590 passed and 0 failed, rules 414, finish 670/670 (one re-run for the #853 interference). A ready row on the lead's board at `873bc1c94`; do not touch that patch. **Hold slice 5 until slice 4's verdict;** nothing merges until the release is reported.

**The lead's question: the third skipped test in my platform runs.** It is `tests/platform/kGrading_classroomRegradePlan.test.mjs:507`, "the stored shapes and the old verdicts are the pre-K code's own". It is skipped with "commit 4dc216e is not in this clone": it checks its fixtures against that old commit (`PRE_K_COMMIT`, `tests/platform/helpers/classroomRegradeFixtures.mjs:34`), and this container's clone is shallow (`git rev-parse --is-shallow-repository` is `true`; `git cat-file -t 4dc216e` fails). It is the environment, not the slice: the same three skips appear in every one of my runs (3a, 3b and slice 4). The other two are `real callable transaction: approved grade, canonical export, receipt, reversal and denial agree` and `real callable uses canonical Challenge credit without attempts and preserves a fully waived missing grade`, which are presumably the two your runs also skip.

## MAIN MOVED, 26 December: `7205e19b49f0`, tree `3e2cb4993522` (District R1, #869). RE-BASED ONCE

- **THE LAST ORDER (the lead, 28 December, 02:01 UTC), on main `e621c17f0d0d`: `slice-patches/fourteen-last-order/`.** Base `41c9f09ae224`, rebuilt here. 0, 3B and 5C cut again, no line of mine changed; end tree `4abd8cddfc8c`, one step `5452de362c1c`. Audit two CONFIRMED, 02:13. The whole unit suite once on the end tree, 02:37 UTC: 27,522 tests in 2,955 files, 0 fail, 2 skipped. EMULATOR SUITES, on the lead's word of 02:40: the planner's 39 for the server files the fourteen change, once each on the end tree, 02:39 to 03:37 UTC: ran 39, 39 pass, 2,048 tests, 0 fail (3A's and 3B's own test is in `test:challenge-finish`). HELD: browser jobs, for the integrator; the integrator's word on `districtLaterScreens.js`. Not tried on this order yet: Start over, 99, 711, 102, 483.
- **MAIN MOVED AGAIN (the lead, 28 December, 01:06 UTC): `e621c17f0d0d`, tree `ed3346ee1ea3` (#1024), with both answer repairs in it. DO NOT RE-BASE YET:** wait for the fourth set's new end tree, then once. Every tree below is on the old main. Rules: `claude/lanes-lead`, `docs/handoffs/lanes/lane-rules.md`, last section.
- **ROW 60 CUT AGAIN (the lead, 27 December, 15:21 UTC): base `8575bec480e1`, rebuilt here. No file of mine moved, 5C `f4662a646453` neither.** End tree `58e85733d559`, one step `9735a0bae7d1`, ledger 0. The whole unit suite on it, once, 16:07 UTC: 27,306 tests in 2,932 files, 0 fail, 2 skipped. Browser jobs and the emulator suites of 3A and 3B wait for the lead.
- **THE ORDER IS FIXED (the lead, 27 December, 09:29 UTC): 65, 66, the fourth set, the eleven, 30, 60, then the fourteen. 5C CUT for it: `slice-patches/fourteen-after-row-60/`, `f4662a646453`,** end tree `126546b38449`, one step `3cc839892807`. Audit two CONFIRMED, 09:33. The whole unit suite once on the end tree, 10:11 UTC: 27,305 tests in 2,932 files, 0 fail, 2 skipped. Still to run, on the lead's word: browser jobs, and the emulator suites of 3A and 3B.
- **ROWS 30 AND 60 COME BEFORE THE FOURTEEN (the lead, 27 December, 09:26 UTC).** Base with both: `dca25390fcb3`, rebuilt here. The fourteen TRIED ONCE on it, nothing cut: thirteen and the ALTERNATIVE records apply as they are; **5C stops at one record, `QuestionEngine.jsx.json`,** and needs a records cut when the lead says so. With it joined for the try: last tree `126546b38449`, one step `3cc839892807`, ledger 0 at each step and in one step from the base. From main it is 1, for row 60's Bell Schedule only, known on its lane's page. No test run on it.
- **THE ORDER NOW, 27 December, 00:15 UTC:** main, ANSWER-KEPT `721e2925d01f`, UNCHANGED `a228a77881dc` (final), the fourth set, the eleven `116dc19acbfa` = `c925e7689171`. No file of mine changed; 5C is `2b6f77197ba5`; the fourteen `0b256c95e035`, one step `d7c47530670e`, ledger 0; all of mine `3220a49746d9`. The 27 December release is main as it is; the two repairs come first after it.
- **RE-BASED, 26 December, on the set's new end tree `88e52fb3442d`: `slice-patches/fourteen-on-main-7205e19b/README.md` has every file, tree and ledger exit. No file of mine changed.** All together with the eleven and the heights file: tree `b1ca09ca3991`; its near tests, 23:07 UTC: 7,483 of 7,483 in 701 files, 0 skipped. No browser job until the lead names a row.
- **The lead, 22:46 UTC:** work that lands after the fourth set waits for the set's new end tree; then re-base once. That is all of mine. Browser jobs only when the lead says, row by row. No new claim; nothing new in `src/QuestionEngine.jsx`. Nothing merges until the release of 27 December is done.
- Every tree number below is on the old main and no longer counts. The patches' own sha256 hold.
- **Looked at in the patches, nothing built:** none adds a callable, a trigger, a new server write or a role-wide browser list. `SOLVER-SUPPORT-0` changes `src/platform/district/districtLaterScreens.js` (told to the lead). Of the files mine change, main moved one, a document (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`).
- **At the re-base:** read every test of mine that says "as shipped" and name the switch it means; run the emulator suites of 3A and 3B, for main now stamps what the server creates.

## ANSWER-KEPT LANDS FIRST, 26 December, 19:33 UTC (the polish lane, on the lead's word, 19:30)

- `ANSWER-KEPT-FOR-ITS-QUESTION` `86492909d063` on main `f92c3c2183ee`; then the fourth set, then the eleven's new form `8e9f4881261b`. Tree of all: `8a0eeabb4c04`.
- **Mine on it:** Start over `c4666131b80c` (tree `c84d763bb400`), 711, 102 and 483 (after the heights file) go on as they are. **The fourteen: 5C cut again, records only,** `slice-patches/fourteen-after-answer-kept/`, last tree `f9b4b8fdd41a`, one step `f00602352101`, ledger 0.
- **Row 99: built, `slice-patches/balance-signs/`, `797213f61f69`, tree `acbb1a987272`, ledger 0. ITS ONE RUN, 19:57 UTC:** first load exit 0, no file's content different; near tests 1,598 of 1,598; browser jobs ran 3, 3 pass, no alarm (`capabilities`, `step-algebra-operand`, `substitution-browser`; CI picks no other of its certify jobs for this change). OWNER-GATED. **SECOND CUT, 20:18 UTC: `082c66a01124`, tree `14faacdc60e3`** (after Start over: `769d2d913858`): audit three found the minus rule wrong on "x-y plane", "3-d" and the like; its rule is in. Near tests 1,598 of 1,598, first load exit 0, ledger 0; the browser jobs ran on the first cut only. **Audit three, 20:21: TAKE once the owner says yes.** READY; waits for the owner only. A first run was stopped after its near tests (1 red, mine: a test reads the line I had changed; the line is back) and because the base changed.

## CLAIM, 26 December, 19:09 UTC: polish row 99, the balance's signs and gaps

- **CLAIM: row 99,** by the lead's word of 19:10: "4x +7" and "-3x -7" on the balance (a gap before the sign, none after), and short hyphens in a task typed as plain text. Cut on `a03ea60b50c3` + the eleven `ffce9dddcbb5`. Spacing and the sign's character only; nothing compared or stored changes. OWNER-GATED: it shows in today's view.

## THE ELEVEN LAND FIRST, 26 December, 17:57 UTC (the lead's ruling, 17:51)

- The question screen lane's eleven, `ffce9dddcbb5`, on `a03ea60b50c3`: tree `23bc202a86d2`.
- **Start over on top of them:** `slice-patches/start-over-after-the-eleven/`, `c4666131b80c`, tree `f17d706a465c`, ledger 0, near tests 1,080 of 1,080, no browser run. The old cut `0affa8e6c125` stays for a base without the eleven. Waits for X1.
- **The fourteen on top of them:** 5C clashed in one record file, cut again; the other thirteen are the same files. `slice-patches/fourteen-after-the-eleven/`, last tree `bb50897da179`, one step `6977232ef452`, ledger 0. With Start over too: `be010cdd7c45`.
- **Audit two, 18:01: both CONFIRMED,** Start over `c4666131b80c` and 5C `8c2226350bcb`, every tree the same. It runs the whole suites once on all of it and writes only if something is red.
- **For later:** Start over and the question screen lane's STEP-WORDS `f292cf9d60fc` clash in one record file (`StepByStepAlgebraCore.jsx.json`). Whichever lands second is cut again, records only. The fourteen go on after it as they are.
- Rows 711, 102 and 483 each apply on the eleven as they are (483 with the heights file first).

## CLAIM, 26 December, 16:21 UTC: polish row 483, the calculator over the answer box on a phone

- **CLAIM: row 483,** by the lead's word of 16:22 UTC: on a 360-wide phone the open Calculator covers the answer box and the number keys. Cut on `a03ea60b50c3`, after the heights lane's `NEW-VIEWS-SCHOOL-HEIGHTS` `6793c52d6efd` and `SUBMIT-PUTS-THE-KEYPAD-AWAY` `60a43348fc3f`. New view only; wording and pictures to the lead.
- **Row 678: not built.** The owner's line and a failing test (2 pass, 4 fail) are in `slice-patches/row-678/`; it waits for the integrator's written yes and the owner's.
- **Row 483: BUILT, 17:23 UTC, OWNER-GATED.** `slice-patches/phone-calculator/`, `28c013bbc7fd`, tree `feb891da3615` after the heights lane's two patches; ledger 0. Its README has the owner's question and the limits.
  - Its phone check: 30 of 30 on the patch; on the code before it, 12 of 21 and it stops there, as it should.
  - Browser jobs asked 3, ran 3, 3 pass, no alarm; heights check passes. **These ran before one last line was put back** (`return;` in `CalculatorPanel.jsx`, which a near test reads); after it: near tests 803 of 803 (the first run was 802, that one red), first load exit 0 with no file's content different, and the phone check again.
  - **SECOND CUT, 18:06 UTC: `dc7621e31afd`, tree `5231fa8cb04d`** (heights file only: `c76ebcb991b7`). Audit three: TAKE WITH CHANGES on the first; the calculator grew over the box after a fraction or an error. Mended. Phone check 48 of 48, the whole tools part 112 of 112, near tests 803 of 803, first load exit 0 and no file's content different, ledger 0. The three browser jobs ran on the first cut only.
  - **Audit three, 18:12: TAKE once the owner says yes.** `pass3-student-screens` on this cut, 18:38: asked 1, ran 1, pass, no alarm. The pictures are of this cut. **READY; waits for the owner only.**

## The free survey rows, looked at on `a03ea60b50c3`, 26 December, 16:20 UTC: one list, nothing built

"New" and "today" are the two student views. Laptop is 1366 by 768, phone is 360 by 740. A row says SEEN only where it was on a screen; CODE means read or run without a screen.

**Marking faults, real (all in grading code or question content, so the integrator's go-ahead comes first)**
- **678, RUN through the marker:** √(3x − 1) = 1, answer 2/3. A student who types 0.667 or 0.67 and then rightly calls it a solution is marked WRONG on that part (0.8 of 1), and one who calls it extraneous is marked RIGHT. With 2/3 typed as a fraction it is correct. The marker compares the word with the rounded number's own sides.
- **571, RUN:** "84 dollars" is refused where "$84" and "84" are right.
- **574, RUN:** the bank field that asks for combined like terms has no rule on form; `6x^2+6x-4x+5` is marked right.
- **626, RUN:** `2x^2-8x+12` for `y=2x^2-8x+12` is marked wrong because "y =" is missing. Whether that is wanted is a teacher's choice.

**Faults, real**
- **483, SEEN, phone, both views:** the open Calculator covers the answer box and the number keys. Its other half ("Show progress" on a row of its own) is gone in new, still there in today.
- **528, SEEN, laptop, both views:** after Enter on a question in Overview the focus is on the page itself, not on the question. Phones have no Overview.
- **403, CODE (run):** "Find 5.20^(2/3)." is split as "Find 5." and "20^(2/3)".
- **132, SEEN, laptop, new:** "More" opens over Hint and Read and holds one entry, "Start question over", beside the board's own "Start over".

**Wording, real**
- **71, SEEN, new, laptop and phone:** "This has one try — a hint is available. Hints never lower your grade. Your teacher can see you used one." The Hint panel's repeat was not opened.
- **131, SEEN, new, phone, More panel:** "This question counts 1.5 times a standard-weight question in this section's grade and in the assignment grade."
- **134, SEEN, new, laptop:** the key "move out →".
- **282, SEEN, new, laptop and phone:** help lines name "🔊 Read" and "🧮 Calculator" and neither can be pressed.
- **133, SEEN, laptop:** the jump is gone in new (261 against 269 px), still there in today (271 against 352). "Work View" is not explained in either.
- **258, CODE:** the STAAR review page always says "Congratulations, you reached the end of the test!", also with questions unanswered. My probe did not reach the page.
- **286, CODE (already built: the survey lane's `23-ROW-286-NO-GRAPH-PRAISED`):** "The graph is right but the interval notation is not" is said even where no graph was asked for.
- **560, CODE:** the old hover text stands in both algebra boards.
- **580, RUN for the mark only:** `-2^n` for `(-2)^n` is marked wrong; no message about the brackets was found.

**Looks, real**
- **126, SEEN, laptop both views, phone new:** Scratchpad, Hint, Read and Notes are emoji; Calculator and Full screen are drawn.
- **263, SEEN, laptop and phone, both views:** STAAR labels of 9 to 11 px, a plain "Items" list, our own buttons inside. Pink axes not seen.

**Gone, or mostly**
- **66, SEEN, new laptop and phone, today phone:** scientific calculator only: "=" is in the grid and the panel is inside the page. The small "↕" handle remains. The four-function one was not seen.
- **70, SEEN on an untouched classwork question, laptop, both views:** gone. The Warm-Up line was not looked at.
- **75: CORRECTED, NOT GONE.** My search missed it; the survey lane found the words in `src/QuestionEngine.jsx`, line 3905. Real by code, not seen on a screen.
- **299, SEEN, laptop, both views:** Close is at the top right; Save and Save & Close stand side by side.
- **298, SEEN in part, phone sideways (740 by 360), dark, new:** the keypad did not cover the header. A round scroll button covers part of the keypad button. The dark grid was not seen.

**Not settled: not seen, no claim either way**
- **572, CODE:** the plane has zoom buttons and Reset view and no way to move the window was found; not tried on a screen.
- **604, CODE:** a plane with no name of its own is called "Coordinate plane", and describes what it draws after that; not listened to.
- **185, CODE:** "No calculator is allowed for this skill." is still in the code; not seen.
- **99, 122, 186, 304, 394, 570:** not found or not looked at. **605, 606, 684, 736, 746, N84** (Plane Space, switched off): not looked at.

## Rows looked at after the report, 26 December, 16:10 UTC: nothing to build in them

- **Row 397, claimed 15:59 and given back: GONE on the base `a03ea60b50c3`.** In a Solver Race the two letter terms can be crossed out: three rounds with a negative number and one with a positive one, hints on and off, driven on the race test page. The marking engine still does not pair 5*x with 5x, which is what I had reproduced and claimed on, but the board pairs them itself. A patch was written and is not delivered: it would change nothing a student meets. **Lesson: see it on the screen before the CLAIM line.**
- **Row 260: GONE in the new student view.** On a two-part question with the first part typed and the device's storage refusing, "Your work is not being saved on this device: its storage is full. ..." shows whole at the foot of the screen (1366 by 768), and a second line stands at the top. In today's view the same line is still below the window; the new view replaces that screen.
- **Row 474:** true in the code by the page's own reading, but no question in the lessons and seed banks was found that offers a bare open interval such as (0, 5) as a choice. Left.

## BASE NOW, 26 Dec, 14:05 UTC: main `f92c3c2183ee`, by the lead's word. Every lane stopped overnight on a usage limit

- **On main already: the lost-work fix and the letter pair.** Dropped here.
- **The fourteen:** `slice-patches/restack-f92c3c21/`, tree `082fdbcd8137`, in one step `7e6f6d469836`, ledger 0. 4, 5C and 5D cut again, no added or removed line differs. To audit three.
- **Start over:** same file `0affa8e6c125`, tree `686eb0e32f9a`, ledger 0. Waits for the owner's word X1.
- **Row 711:** same file `2ec3197a21fa`, tree `b4b416b35204`, ledger 0. Audit two TAKE; waits for the owner.
- **Row 102, first half:** `slice-patches/split-message/`, `327e2ad0bfc5`, tree `61f1594f010e`, ledger 0. OWNER-GATED. Audit three, 14:52: TAKE WITH CHANGES; the change is made; CONFIRMED, 14:58. **Row 103: not found; to be closed.**
- **THE FOURTH SET LANDS FIRST (the lead, 14:11), and the fourteen share files with it:** `slice-patches/restack-after-fourth-set/` is the chain to use, tree `4a590b291a3f` on its end tree `25d7b23ae8eb`, in one step `c31d34d0dd40`, ledger 0. 3A `a9b757fadd8c`, 5C `185320eb29f1` and the ALTERNATIVE records are new; twelve files the same. **CONFIRMED by audit three, 14:52.** Start over and rows 711 and 102 share no file with the set.
- **Audit three, 14:12:** the fourteen of `restack-1d0c8fcc/` CONFIRMED, and the reading on held results is right. **Row 711 TAKE,** once the owner says yes. Its suggestion for 711's next cut: a test line that counts the sections told, since taking the mark off "Coming up next" alone turns nothing red.
- **THE FOURTH SET'S END TREE IS NOW `a03ea60b50c3`** (only `assignmentChromeJourneys.mjs` differs). Every file applies as it is. Trees there: the fourteen `fd72ac60366d`, in one step `468414a6f630`; Start over `da3f2e1ead42`; row 711 `a58297a1d11f`; row 102 `e252d23e22bc`; all of it `7fbbc95bc09d`.
- **THE ONE RUN, done 26 December, 15:55 UTC,** on the end tree of all, `837be7f81ce7` (the set as it was at `25d7b23ae8eb`, the fourteen, Start over, rows 711 and 102; row 102 was then its first cut, which differs in indentation only):
  - **Browser jobs asked 5, ran 5, 4 pass, 1 FAIL, no alarm.** `step-algebra-operand` and both halves of `polish-screens`, and the second half of `pass3-student-journeys`, pass. The first half fails in one script of eight, `assignmentChromeJourneys.mjs`, for the set's own old words. **That script again on the mended set with all of ours: no failure** (142 checks, then its last part, with the second server it needs, 21).
  - **Near tests 6,495 of 6,495** in 591 files, 0 skipped. **Tool job 21 of 21. First load exit 0,** no file's content differs. **Emulator suites asked 10, ran 10, 1,135 tests, all exit 0.**
- **READY: the fourteen.** Waiting for the owner only: Start over (X1), row 711, row 102 (audit three CONFIRMED `327e2ad0bfc5`, 14:58) and row 102's new sentence.
- **On the third set `1d0c8fcc1c88`, end tree `85d747ba09a5`, finished before the stop:** browser 3 of 3 (23:34), near tests 6,311 of 6,311 in 572 files (00:03), tool job 21 of 21, first load exit 0 (00:08). Its emulator suites were lost and are not counted.

## CLAIM, 25 Dec, 23:37 UTC: polish rows 103 and 102, step-by-step algebra

- **CLAIM: row 103,** the work panel changes width between moves on absolute-value and inequality steps, so the buttons slide; **and row 102, where the message of a refused step opens** (under the tool bar, a few words showing). File: `src/MultiRelationAlgebraCore.jsx` (first written here as `StepByStepAlgebraCore.jsx`, wrongly), cut on #1015's head. OWNER-GATED, by the lead's word of 23:37. To be seen on screen in the new view first, then built.
- **Not claimed: the words of row 102** ("That split is not equivalent to the original absolute-value relation. ..."). They are in `functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs`, which the server's marking loads, so they are asked for first. **With the lead, 23:38, for the owner:** old, "That split is not equivalent to the original absolute-value relation. Reconsider the bound and relation symbols before choosing your next step."; new, "Those two parts do not mean the same as the absolute value you started with. Check the numbers and the inequality signs in each part." Built only after his yes, as its own patch, offered to the integrator, with a test that no marking result moves.
- **Seen in the code on the way, not claimed:** in this same panel "Start over" clears the work at one press, where the other algebra board asks first.
- Rows 696, 708, 742 and N105 have patches or claims in other lanes since the walk page was gathered at 22:01.

## BASE NOW, 25 Dec, 22:38 UTC: `1d0c8fcc1c88` (#1015, the third joined set), by the lead's word

- **The lost-work fix is in it.** #1014 has merged; main is `e079f93ece87`.
- **The fourteen:** `slice-patches/restack-1d0c8fcc/`, tree `342a6a70b987`, in one step `076f73e7622b`. Ten files the same; 3B, 4, 5C, 5D and the ALTERNATIVE records cut again, records and one import's place only. To audit three.
- **Start over:** the same file, `0affa8e6c125` (`slice-patches/on-92c7fee4/`), tree there `153bb1e078f2`, ledger 0. Waits for the owner's word X1.
- **Row 711:** `slice-patches/path-unread/`, `2ec3197a21fa`, tree `15393e91c13b` (it replaces `b652f1bdfbf7`: only its browser check changed). OWNER-GATED, with pictures. Page checks pass in both student views; without the patch each finds 8 faults. **Audit two, 23:20: TAKE, once the owner says yes and the jobs are in.**
  - **It does not apply after the goal lane's 437, 417 and no-count patches:** one ledger record, `MyMathPathApp.jsx.json`; no line of code. Whoever lands second joins it.
  - **What audit two saw besides:** when nothing can be read, Practice History says "Answers 0, Correct 0%". The student screens lane's approved row 479 (`HISTORY-NO-ANSWERS-YET`) takes away the 0% and the empty-list line there; "Answers 0" and "Independent 0" stay. **Next, small, on top of that patch once it has landed:** leave the three tiles out while the history is unread. It is not cut now because it would clash with theirs.
  - The weekly card in My Progress already says its read failed and draws no streak then (read, not run).
- **End tree of all:** `85d747ba09a5`. Queue `$S/ci/chain26.sh`, log `chain26.progress` (begun again 22:55, after row 711's check was mended: three browser jobs, near tests, tool job, first load, ten emulator suites). **Browser jobs there: asked 3, ran 3, all pass, 79 scripts, no alarm (23:34);** `noDatabaseTextJourneys` is one of them. Trees: `$S/r2` (end), `$S/r0` (base), `$S/r1` (711), `$S/qN` (the fourteen on `a76f6c2ec6d0`, in use until `rig-14` ends).

- **#1015's head moved to `07714767a9ef`** (tree `8ef84cfa0259`; seen 23:34): two browser checks, no app file. Every file applies as it is, ledger 0 at every step. Trees: the fourteen `08c0b5b7d0b1`, in one step `60558bc3d02b`, Start over `9a676198ffec`, row 711 `93801630afe7`.

## CLAIM, 25 Dec, 22:20 UTC: polish row 711, "0 of 48 skills mastered" under "Can't reach MathMaster right now"

- **CLAIM: row 711,** My Math Path when the student's record cannot be read. Files: `src/components/student/MyMathPathApp.jsx`, `StudentLearningPath.jsx`, and the Mastery Overview and Progress tabs if they say the same. Shared by both student views and by the teacher's read-only view. The polish fixes lane's `PRACTICE-NOT-CHECKED` changes other lines of the first file; this is built to sit beside it.
- **Looked at first and left: row 713** (typed mathematics in worked solutions). The cause is the text in the question bank, not the screen: by a rough count, 89 of 364 Algebra I and 171 of 332 Algebra II worked solutions have a line of mathematics typed as plain letters, and up to 75 and 116 many-part questions have an answer line that gives fewer parts than were asked. The answer-checker survey lane has patches waiting on those files, and the bank must be published again. It is a content piece for one lane, in batches.
- **Also asked by the lead, 22:20:** `app-urls` (with `testInClassJourneys`) and `polish-screens` with the fourteen on `a76f6c2ec6d0`, tree `5507d0f83f22`: **asked 2, ran 2, both pass (22:47), 78 scripts, no alarm.** `polish-screens` took 28 min 37 s; CI stops it at 30.

## BASE NOW, 25 Dec, 20:00 UTC: `92c7fee40ce2` (the second joined set), by the lead's word

- **The letter pair is in it** (set E). #1013 has merged; main is `c87620a6588f`.
- **The lost-work fix `4b63d36e7130`** (tree `6871fea43afd`) and **Start over `0affa8e6c125`** on it (`7a76f722cdcb`): `slice-patches/on-92c7fee4/`, one ledger record joined in each.
- **The fourteen:** `slice-patches/restack-92c7fee4/` (tree `42984b78bea9`, in one step `cfb77dd834e8`). Three of our own tests went red on the new questions and the two lessons removed; the README there says what each now expects and why. **Audit three, 20:26: patches 1, 4 and 1B TAKE, the rest CONFIRMED,** 306 of 306 tests; no patch waits for an audit. Owed at patch 1's next cut: its test comment "Algebra I and grade 8 are unchanged" is not true, since grade 8 without the accommodation also goes from 2 to 3. No reason to cut for it.
- **Runs:** `$S/ci/chain25.sh`, log `chain25.progress`; end tree `1facf3f5ec5f`; trees `$S/q6`, `$S/qE`, `$S/qM`. **Browser jobs on the end tree: asked 3, ran 3, all pass, no alarm** (`step-algebra-operand` 20:16, `polish-screens` 20:38, `pass3-student-journeys` 20:47). The platform tests, tool job, first load and ten emulator suites run now.
- **Audit two, 20:51:** the lost-work fix `4b63d36e7130` CONFIRMED, TAKE; Start over `0affa8e6c125` CONFIRMED, TAKE once the owner settles the button's word. **The lost-work fix is READY on this base;** told to the lead.
- **The base moved to `692792e8d1e6`** (tree `d1b7a5b3fa03`; seen 20:52): eleven test files, no app or server file. **Every file of ours applies as it is; nothing is cut again.** Trees there: the lost-work fix `b56322fd5f66`, with Start over `d16e9c349430`, the fourteen `e004e6858cc9`, in one step `ff5539cdedbf`, all of it together `27feae5002d5`. Ledger 0 at every step and in one step for each set. The ten changed test files with our three, on the whole: 103 of 103 (20:55). The browser result stands, since no file the pages are built from differs. The queue goes on at `92c7fee40ce2`; a red there in one of those ten files is the base's own and is read against this run.
- **Near tests of the fourteen on `92c7fee40ce2`, 21:01: 5,342 tests in 466 files, 5,341 pass, 1 FAIL,** 0 skipped: `worksheetPrintsCards.test.mjs`, "figures to match print every figure, ..." ("36 questions"). It fails the same way on that base alone (8 of 9), and passes with everything of ours on the moved head `692792e8d1e6` (9 of 9), whose new commits change that file. The base's own, already mended there.
- **Near tests of the whole end tree on `92c7fee40ce2`, 21:13: 3,703 tests in 326 files, 3,702 pass, 1 FAIL,** 0 skipped: the same test, the same cause.
- **The queue on `92c7fee40ce2` is done, 21:47:** tool job 21 of 21; first load exit 0, no file's content differs, sign-in, student and teacher home; emulator suites on the fourteen asked 10, ran 10, 1,071 tests, 0 fail, 0 skipped (challenge-finish 811, callable-boundaries 153, my-path-journey 53, district-jobs 15, record-district 13, secure-exam-auto-finalize 11, classroom-regrade-report 7, callable-isolation 5, blank-attempts-count 2, warmup-reopen 1).
- **The base moved again, to `28507a816231`** (tree `5510b7af0109`; seen 21:48): two app files of the tool Work View (the rail's Submit), their test and records. **Every file of ours applies as it is; nothing is cut again.** Trees there: the lost-work fix `e6a0d7bde56b`, with Start over `e94fa7b134c5`, the fourteen `26c3cf54f6a0`, in one step `89c220899495`, all of it `6fffdf21c2f1` (`$S/qN`, tag `end-4`). Ledger 0 at every step. The tests that read the moved files, with ours and the order test: 419 of 419 in 32 files (21:50). **`polish-screens` there: asked 1, ran 1, pass, 59 scripts, no alarm** (22:16).
- **The base moved again, to `a76f6c2ec6d0`** (tree `696029594ccb`; seen 22:16): one browser check, `testInClassJourneys.mjs`, no app file. Every file applies as it is, ledger 0 at every step. Trees: the lost-work fix `8c0f94dcdfb4`, with Start over `0357a9f15daa`, the fourteen `5507d0f83f22`, in one step `31660faeeed3`, all of it `12cc8287919c`.
- **THE FOURTEEN ARE READY, 25 December, 22:18 UTC** (`slice-patches/restack-92c7fee4/`; in one pull request, with the ALTERNATIVE records last). The owner: O38 and O9 second half, both yes to go in with every switch off; the yes to merge is asked by number. 3B is grading code and is listed by itself. **Start over waits only for the owner's word X1.**
- **Next:** the fourteen when the whole queue is done.

## NEW BASE, 25 Dec, 18:25 UTC: `3ddc815015ae` (#1013), by the lead's word, until it merges

- The letter pair is row 14 of joined set E (finisher: the survey lane; audit two). On the new base: `slice-patches/on-3ddc8150/`; the second file is a new cut, `134aee050bd2`, one ledger record joined. The lost-work fix `47461b52ad77` and Start over `210c6bc80c3b` too, the same way. No code, test or note line changed.
- The fourteen: `slice-patches/restack-3ddc8150/`. New files: 3A `8a43ebb5ec64` (one import line's place, and two test cases audit three had asked for), 5C, 5D and the alternative records (places and records only); the other eleven are the same. **Audit three, 18:44: 3A TAKE, the other thirteen and the one-step records CONFIRMED,** 306 of 306 tests there. At 3A's next cut add one line to `kinds` in its held-work test: a Plane Space question (`plane-space-off`); the audit ran it and it holds. No reason to cut for it. Trees `4f07c8935b19`, in one step `10d588799014`. Own tests 292 of 292.
- **The new server package:** the base needs `npm ci` in `functions/` (done in `$S/d-1013`). A safety check refused my command to re-point four old scratch trees; by the lead's ruling of 18:47 nothing is removed, and the runs use new trees: `$S/p6` (the fourteen), `$S/pE` (end tree), `$S/pM` (the base). The 173 and 292 tests were run again with the package: all pass (18:47). `chain24.sh` runs there.
- **Audit two, 18:54, on this base:** the lost-work fix TAKE; Start over `210c6bc80c3b` TAKE, once first load and the button's word are in; the pair's words file `134aee050bd2` CONFIRMED (the same tree as set E's second part).
- **#1013's head moved to `6a770f227557`** (tree `cb866d289f51`; seen 19:27): one line of one emulator test, `tests/integration/myPathJourney/secureTestQuestions.test.mjs`. Every file of ours applies there as it is: the lost-work fix `15445531b6c6`, with Start over `994b862a4ea5`, the letter pair `d59c6348404b`, the fourteen `88b92fb68d83`. Runs begun on `3ddc815015ae` go on there; the `my-path-journey` suite may be red on it for that one line, and is then run again on the new head.
- **End tree of everything: `ce687444e279`.** Queue `$S/ci/chain24.sh`, log `chain24.progress`. Two browser jobs begun on `bbd2fce5a9fd` finish there; the emulator suites not yet begun moved here.

## NOW, 25 Dec, 16:30 UTC: the stop is lifted; three pieces, all on main `bbd2fce5a9fd`

| Piece | File, sha256, tree | The owner | Audit | Checks |
|---|---|---|---|---|
| **1. The letter pair** (wrong marking) | `slice-patches/letter-alone/`: `7dcef7d59c60`, `3da6e44c72ec`; `7dd52be29e40`, `fc48cf5e9e0d` | yes, O9 first half, 16:02 | **audit two CONFIRMED, TAKE, 16:28** | **READY, 17:38; see below** |
| **0. A FAULT ON MAIN, lost work: a question's dialog answered after the student has left it** clears the work they left | `slice-patches/QUESTION-DIALOG-AFTER-LEAVING.patch`, `7cfd30dd199f`, `7e3fa8cbcdd9`; lands before piece 2, which will be cut on top | no word or picture changes | **audit two: TAKE, 17:57**, once the counts, first load and jobs are in | unit 3 of 3; seen: main loses the step on laptop and phone, new view; with the patch it stays, both views, 28 of 28. Also when the teacher closes the section while it asks: main loses the step on the closed question, with the patch it stays, new view, laptop and phone, 12 of 12 (18:02). Applies on main's tip `6542e086487e` as it is; beside #1005 (`9021f5f255f5`), HELD-OWN-NUMBERS-KEEP-THE-ANSWER and O80 the code applies and only the ledger record needs a join. Near tests 3,150 in 268 files, 0 fail, 0 skipped; first load exit 0, no file's content differs (18:17). Browser jobs on the end tree: asked 3, ran 3, all pass (18:49). **READY, see below** |
| **2. "Start over" asks in our own dialog** (polish row 433, first half) | `slice-patches/START-OVER-ASKS-IN-OUR-DIALOG.patch`, `d3ab1ebb1f1f`, on top of piece 0: `6fe82666e6c0` | yes, group 15, 16:23, to the buttons "Start over" and "Keep my work"; **built with "Cancel", as the app's own question has it: that one word waits for him** | audit two on the cut before (`73a1c36a15c6`), 17:51: **TAKE**, once the jobs are green and the owner has settled the second button's word; this cut, on top of piece 0: **CONFIRMED, TAKE**, 18:04, on the same two conditions | unit 2 of 2, four breakages each red; **seen in the new student view and in today's, laptop and phone, 60 of 60 on top of piece 0 (17:58)**; main alone fails "asks in our own dialog" in all four; pictures: `slice-patches/start-over/`; near tests 2,781, 0 fail, 0 skipped (17:30) |
| **3. The solver as a support, fourteen patches**, every switch off | `slice-patches/restack-bbd2fce5/` (README, `ROWS.txt`), thirteen `a63fa0735c63`, with the setting's lock `3299c8e3ab1c`, in one step `a48706f90970` | yes, O38, 15:59; O9 second half, 16:02 | **audit three TAKE, 16:47**, every tree the same, first load 0; the jobs are owed | near tests 5,201 in 453 files, 0 fail, 0 skipped (17:56); tool job 21 of 21, first load exit 0, no file's content differs (18:05); the button's own page check exit 0 (18:09); the two-view check of Pre-Flight exit 0 (18:11); browser jobs on the end tree asked 3, ran 3, all pass (18:49); the emulator suites and all else run on the new base, `chain24.sh` |

- **End tree of all four:** `8ab7225b5d20` (`$S/n8a`), ledger 0. `polish-screens` runs there.
- **READY needs** the audit's word, `polish-screens` on the end tree and the counts. **The letter pair and the lost-work fix are READY; the others are not.**
- Row 687 of the walk page is already fixed on this main (read, `src/LiteralGrader.jsx`); told to the lead.

## READY ON MAIN

**The lost-work fix**, 25 December, 18:49 UTC: `slice-patches/on-3ddc8150/QUESTION-DIALOG-AFTER-LEAVING.patch`, sha256 `47461b52ad77b1efb3d3b27304979fdb3da2f307c9db8b705919390240e5874e`, tree `bbd87df794dc` on `3ddc815015ae` (#1013); for main `bbd2fce5a9fd` to `6542e086487e`, `slice-patches/QUESTION-DIALOG-AFTER-LEAVING.patch`, `7cfd30dd199f`, tree `7e3fa8cbcdd9`. The two differ in one ledger record only.

- **The fault:** "Start this question over?" answered after the student has left the question, or after the section has closed, clears that question's saved work. Driven on main, both ways. No word or picture changes, so there is no question for the owner but the merge. Website only.
- **Audit two:** TAKE on `7cfd30dd199f`, 17:57, once the counts, first load and jobs are in. They are. **On the new-base file `47461b52ad77`: CONFIRMED, TAKE, 18:54.** **On the new-base end tree `ce687444e279`: browser jobs asked 3, ran 3, all pass** (`polish-screens` 58 scripts, 19:16; `pass3-student-journeys` 18, 19:26; `step-algebra-operand` 1), no alarm, rig `308fa23a5`. Both of the lead's conditions are met.
- **Ran on `bbd2fce5a9fd`:** near tests 3,150 in 268 files, 0 fail, 0 skipped; first load exit 0, no file's content differs; its own browser part 28 of 28 in both student views, and 12 of 12 for the closed section; on the end tree with the lane's other patches (`8ab7225b5d20`), browser jobs asked 3, ran 3, all pass: `polish-screens` 54 scripts, `pass3-student-journeys` 18, `step-algebra-operand` 1; no alarm; rig `308fa23a5`.
- **On the new base so far:** ledger 0, order test 14 of 14, own and nearest tests. The wider runs there are under way, `$S/ci/chain24.sh`.
- **Not run:** the browser jobs outside those three that draw a question (the student runtime gates and others); no emulator suite (no server file changes).

**The letter pair**, 25 December, 17:38 UTC. In this order: `slice-patches/letter-alone/LETTER-ALONE-FINISHES.patch`, sha256 `7dcef7d59c60d27e51607ca4da5723ca601b2cb1acbafc1055476c7d9453f523`, then `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE.patch`, sha256 `7dd52be29e406175a2f2bfea00798aa568a59b039c68c06ccc5ed1d5f3b9977d`.

- **Trees:** on `bbd2fce5a9fd`, `3da6e44c72ec` then `fc48cf5e9e0d`; on main's tip `ec2d0ec5700a` (#1006, which shares no file), `64b1bb86a69c` then `fcc65a6c3d54`. Ledger 0 over both in one step, on each; own tests and the order test 80 of 80, on each.
- **The owner:** yes to the rule, O9 first half, 16:02 UTC, 25 December. The yes to merge is asked by number. **Audit two:** CONFIRMED, TAKE, 16:28; it also applied both on `ec2d0ec5700a`.
- **Ran on `fc48cf5e9e0d`:** 984 platform and tool test files that read a changed file or scan the source: 10,932 tests, 10,930 pass, 0 fail, 2 skipped (main's own). Tool job 21 of 21. First load exit 0. `polish-screens`: asked 1, ran 1, pass, 53 of 53 scripts, no alarm, rig `308fa23a5`. Nine emulator suites that load or run the marking: asked 9, ran 9, 994 tests, 0 fail (challenge-finish, callable-isolation, callable-boundaries, district-jobs, record-district, classroom-regrade-report, warmup-reopen, my-path-journey, secure-exam-auto-finalize). Click-through in today's student view: the board says what is left, one Simplify finishes it, credit 67% then 83%, no try spent (`board-laptop.png`, taken again).
- **Not run on this base:** the other 29 emulator suites (followed through their imports, none reaches a changed file; several start the server functions another way, so that is a reading, not proof), the rest of the platform suite (same reading), and the 38 browser jobs of 23 and 24 December, which passed 38 of 38 with these same two files' code on `60a4f37aa616` (old rig).
- **LAND WHEN NO CLASS IS WORKING AND NOTHING IS DUE THAT NIGHT:** a page opened before still says "solved"; the server then does not mark it right and it spends a try.
- **Grading code:** the first file changes `functions/shared/algebra/algebraAstEngine.mjs` and the website reads it too, so functions and website are released together.

## STOPPED BY THE LEAD, 24 Dec, 14:45 UTC (the owner's rules 5 and 7, as the lead gives them)

**The solver on any question is new work behind a switch: its runs are stopped, no new cut, nothing queued.** The letter pair's full set waits for the integrator's answer, through the lead. Nothing runs in the container.

**Where everything stood, all on main `8397800f19fe`** (every hash and tree: `slice-patches/restack-8397800f/ROWS.txt`; the letter pair: `slice-patches/letter-alone/README.md`):

| | Thirteen (tree `ce0ba8716d6a`) | Letter pair (tree `56400cbdfecd`) |
|---|---|---|
| Audit | CONFIRMED, 13:19 | both files CONFIRMED (words file 11:46); same files here |
| Near tests | 5,394 in 464 files, 0 fail | 1,770 in 157 files, 0 fail |
| Tool job, first load | 21 of 21, exit 0 (13:49) | 21 of 21, exit 0 (13:55) |
| 38 emulator suites | **21 done, all exit 0; 17 not run** (all 38 pass on `96734c77e0d3`) | not run |
| Platform suite | not run (on `45f9341d7e24`: 23,138 of 23,140 pass, 0 fail, 2 skipped; exit code lost) | not run |
| Browser | 1 job asked, 1 ran, pass, on `45f9341d7e24` | 1 asked, 1 ran, pass, on `45f9341d7e24`; 38 asked, 38 ran, pass, on `60a4f37aa616`, old rig |
| Click-through | - | not run on this cut |

- **Neither set is READY.** On main `0949942742b6` (#990 to #993), only whether the files apply was tried (14:47): **3B needs a new cut; left so, by the lead's word** (no cut before the firm base, main after polish set A with #993, tree `62ee00308b54`). The other twelve and both letter files apply. No test was run there.
- **25 Dec: THE LETTER PAIR, as first cut, on main `bbd2fce5a9fd`** (the base `0ebb7031917e` is dead; the lead's words 15:39 and 15:56). Same files, no new cut: `LETTER-ALONE-FINISHES` `7dcef7d59c60`, tree `3da6e44c72ec`; the words file `7dd52be29e40`, tree `fc48cf5e9e0d`; ledger 0 on each and over both in one step. **The question for the owner:** "An equation counts as solved only when the letter stands alone. So w + 0 = 5, w/1 = 5, −(−w) = 5 and 1·w = 5 are not finished yet. Yes or no."
  - **The owner's yes in the lanes lead's chat, 16:02 UTC, 25 December, O9 first half:** an equation is solved only when the letter stands alone, and 1 times the letter is not finished. That is this cut. The yes to merge is still asked by number.
  - **Also his yes, same chat:** O38 (group 1, 15:59): the thirteen may go in with every switch off. O9 second half (group 5, 16:02): a lesson's solver setting is locked once students have work, with a sentence that says so; not built yet.
  - **Under way,** queue `$S/ci/chain19.sh`, log `chain19.progress`: the 984 platform and tool test files that read a changed file or scan the source, the tool job, first load, `polish-screens`, nine emulator suites that load or run the marking, the click-through. With audit two for its word on this base.
  - **WRITTEN OPTION, NOT A CUT, for the integrator (both files are the integrator's): 1 times the letter still counts as finished.** `slice-patches/wip/letter-pair-option-one-times-the-letter.NOT-A-CUT.diff`, on top of the first file. Two files change besides the test. (1) `functions/shared/algebra/algebraAstEngine.mjs`, `isVariableAlone`: the letter, or ones times the letter, (1)(w), 1w, w·1; not w/1, w + 0, −(−w), (2/2)w. (2) `functions/shared/solverRaceEquivalence.mjs`, `gradeSolverRaceRelation`: the same reading, for linear and literal equations only; the value on the other side is judged as before. **(1) must not go without (2):** in a race 2x = 8 times 1/2 leaves (1)(x) = (1/2)(8); the board would call it solved and send it, and the race marks it wrong, which is today's fault on main and which the pair as first cut cures. Tried in scratch: the pair's own tests for the rule, formulas, stored work and the race pass (6 of 6); the two long ones (every built-in lesson, every race kind) passed with (1) alone and were not run again with (2). No ledger record, no audit, no suite. The words file would need one line looked at: which side it calls "the other side" when the letter is written 1·w.
- **The firm base** (`0ebb7031917e`, tree `62ee00308b54`; main `0949942742b6` with polish set A), cheap check only, 15:10. **Letter pair: both files apply, same sha256,** trees `2810bf5eb888`, `3956f3cce425`, ledger 0, own tests and the order test 80 of 80 in 5 files; no file shared with the base's changes. **Thirteen: five need a new cut, none made.** 3B: one code line both sides change, the signature of `ingestOneSubmission` in `functions/gradingFunctions.js` (the base adds `reviewedOnRow`, 3B adds `solverSupportDistrictOn`), and its ledger record. 4, 5B, 5C, 5D: a ledger record only. The other eight apply. Own tests not run: the chain does not stack without 3B.
- **The lead's rules since 14:46:** no full run for work that is not on `docs/handoffs/priority-list.md` (branch `claude/district-platform-phase2`); before anything new is built, a claim goes to the lead and the lead says it is posted; a lane with nothing on lines 1 to 3 stops.
- **To resume, only on the lead's word:** try every patch on the newest main first (`$S/stack5.sh`, `$S/near-next.sh`). If main were still `8397800f19fe`, `bash $S/ci/chain18.sh` goes on from the 22nd emulator suite. `$S` is in the container and can be lost; the patches are all here.

## NEWEST MAIN: `8397800f19fe` (#988; 24 Dec, 13:08 UTC). The chain to use: `slice-patches/restack-8397800f/`

- **3B is cut again (`4aad1eedc309`):** a join in one ledger file, no line of code or test changed. **Audit three CONFIRMED it and the whole set (13:19); no patch waits for an audit.** All else, the letter pair too, applies as the same files, ledger 0. Trees: thirteen `ce0ba8716d6a`, alternative `e4183b493b93`, letter pair on main `56400cbdfecd`, on the thirteen `17073ab3cfff`.
- The queue was `$S/ci/chain18.sh`, log `$S/ci/chain18.progress`; stopped, see above.
- **Near tests green (13:43):** thirteen 5,394 tests in 464 files, letter pair 1,770 in 157, 0 fail, 0 skipped.
- **The thirteen's platform suite on `45f9341d7e24`** (tree `fd582116cbdd`, ended 13:23): 23,140 tests, 23,138 pass, 0 fail, 2 skipped (main's own). Its exit code was lost, so it is not a verdict; it has not run on this main.

- **Lead's rule, 13:22:** the rig's `--only` runs nothing and exits 0 when a name matches no job. Before a browser result made with it is reported, compare the jobs asked for with the jobs that ran and say the number. **Checked back, 13:22: none of ours was empty;** each of the seven `--only` lists whose log is kept ran every job it named (6, 5, 38, 3, 1, 1 and 1).
- **Chance reds on main alone, to be reported as red with their count, neither ours nor clean:** `secureExamNavigation.mjs` "the record keeps the points beside the answers" (about 1 in 10) and `afterLastMiss.mjs` in `pass3-student-screens-2`.

## BEFORE THAT: `45f9341d7e24` (#954; 24 Dec, 11:18 UTC). `slice-patches/restack-45f9341d/`

- **5C (`214bb89110b6`), 5D (`422182334d22`) and the letter pair's words file (`7dd52be29e40`) are cut again:** a join in one ledger file each, no line of code or test changed; **audit two CONFIRMED the words file (11:46)**; **audit three CONFIRMED 5C, 5D and the whole set (11:57); no patch waits for an audit.** All else applies as the same files, ledger 0. Trees: thirteen `fd582116cbdd`, alternative `e77dabc30a7a`, letter pair on main `c91e8d8ea06b`, on the thirteen `6fd1187bf8a2`.
- **Near tests green (11:43):** thirteen 5,309 tests in 470 files, letter pair 1,703 in 165, 0 fail, 0 skipped.
- **The queue is `$S/ci/chain17.sh`, log `$S/ci/chain17.progress`** (run it again to resume); what runs where is in that folder's README. The thirteen's 38 emulator suites are done on `96734c77e0d3`: 38 of 38 (11:28).

## BEFORE THAT: `96734c77e0d3` (#928; 24 Dec, 09:42 UTC): `slice-patches/restack-96734c77/`

- **4 is cut again (`5b7220896893`):** a join in one ledger file, no line of code or test changed. **Audit three has CONFIRMED it and the whole set (10:18); no patch waits for an audit.** All else, the letter pair too, applies as the same files, ledger 0. Trees: thirteen `644884d9e7ba`, alternative `a1d4e9529b48`, letter pair on main `fe30277d2d3f`, on the thirteen `caeb8de95d3e`.
- **Near tests green (10:09):** thirteen 4,971 tests in 428 files, letter pair 1,254 in 116, 0 fail, 0 skipped. **Three browser jobs on `df50a21a8c9c`, rig `ea9fbd901`: 3 of 3 pass** (`teacher-case-review`, `teacher-new-view`, `pass3-student-journeys`), no alarm.
- **Lead's rule, 10:15:** a computed test list goes to `node --test` only through `$S/nodetest.sh` (stops on an empty list or a name that is not a platform or tool test file); near tests: `$S/near-next.sh`; one emulator file: `$S/emu-one.sh`, which now stops the same way. All were tried with bad input. The old scripts are in `$S/retired/` and refuse to run. **To say in the next report to the lead.**
- **The queue is `$S/ci/chain16.sh`, log `$S/ci/chain16.progress`** (run it again to resume); what runs where is in that folder's README. The letter pair's 38 browser jobs are done (38 of 38, `60a4f37aa616`, old rig).

## BEFORE THAT: `df50a21a8c9c` (nine merges; 24 Dec, 06:02 UTC): `slice-patches/restack-df50a21a/`

- **3B is cut again (`b83b483a3edc`), audit three TAKE, 06:12:** #958 added a caller, the teacher's count of a late answer, which would have dropped the solver flag; it now passes our switch, with an emulator test. 
- **1 is cut again too (`8228b719998c`):** #959 moved a grade 7 family onto a solving standard, and the solver would have written its answer; it is now excluded. 1B, 5A and the alternative records are cut again for ledger rows only. Near tests green (thirteen 5,924, letter pair 2,319, 0 fail, 06:52). **Audit three has taken 1 and confirmed all the rest (06:58); no patch waits for an audit.** At 1's next cut, its suggestion: in `solverSupportPolicy.test.mjs`, the "any other family" question gets `alignmentKeys: ['texas:7.11A']`, so that it goes red if 7.11A leaves the standards list. Browser runs that start now use rig `ea9fbd901` (`$S/rigfc`; only comments differ in its .mjs files from `c37cab0f2`), its alarm proved first; main `df50a21a8c9c` is green on its own CI (run 51521541943, 102 success, 0 failed, 3 skipped, as the lead read it at 08:12); 08:13: 29 of the letter pair's 38 jobs passed, none failed; the letter pair's 38 jobs are on the old rig. The rest and the letter pair are the same files, ledger 0. Trees: thirteen `a045feacb157`, alternative `ef45f68802a7`, letter pair on main `74e3592c45f1`, on the thirteen `981850ff3a74`.
- **The queue is `$S/ci/chain15.sh`, log `$S/ci/chain15.progress`** (run it again to resume). It waits for `chain14.sh`, which now has only the letter pair's 38 browser jobs left, on `60a4f37aa616`, and for the near tests (`$S/light17/progress`). `$S/n8a` thirteen, `$S/n8b` letter pair, `$S/n8m` main.

## BEFORE THAT: `60a4f37aa616` (#966, #965; 24 Dec, 02:39 UTC)

- Every patch applies as the same file (`slice-patches/restack-49867424/`, `letter-alone/`), ledger 0. Trees: thirteen `413c16435e7e`, alternative `c15a0288808b`, letter pair `fd8f0ee429db`.
- **THE THIRTEEN ARE DONE HERE (05:23): nothing red.** Platform suite 22,693 pass, 0 fail, 2 skipped (main's own two); emulators 38 of 38; browser jobs 5 of 5; tool job 21 of 21; first load 0 files differ. Next: the letter pair's 38 browser jobs, emulators, platform suite, click-through.
- **The queue is `$S/ci/chain14.sh`, log `$S/ci/chain14.progress`** (it replaced `chain13.sh`, of which only our page check and the two-view check had finished). Run it again to resume. `$S/n9a` thirteen, `$S/n9b` letter pair, `$S/n9m` main; `emu20A`, `emu20B`, `$S/light16`, `out/m20`.

## BEFORE THAT: `498674247c56` (#964, #925, #926; 24 Dec). The chain to use: `slice-patches/restack-49867424/`

- **4, 5C and 5D no longer applied and are cut again** (`145b720223d9`, `1917594013c6`, `88fc633ec708`): joins only, no code line of ours changed. **5E applied but no longer worked** (test files: main's harness now stands in for the same module, and the preview's switch stayed off); cut again, `d5b665f1393c`, with a platform test. **Audit three CONFIRMED all four (02:06);** no patch waits for an audit. Near tests: thirteen 5,190, letter pair 1,507, 0 fail. **Both teacher views checked for 4 and the letter pair: no difference** (README there). All else, the letter pair too, applies as the same files. Nothing of ours is on main. Trees: thirteen `72397f44fd90`, alternative `44d8dbb27299`, letter pair on main `730f290e9853`.
- **The queue is `$S/ci/chain13.sh`, log `$S/ci/chain13.progress`** (run it again to resume; it replaced `chain12.sh`). It waits for the thirteen's browser list on `5083a3cd6aac` (`$S/n8a`, `rig-n8a.log`), which was under way and stays there. Then on this main: tool job, first load, own check, 5 browser jobs, 38 emulator suites, platform suite for the thirteen (`$S/n9a`, `emu19A`); the same for the letter pair with 38 browser jobs and the click-through (`$S/n9b`, `emu19B`). Near tests: `$S/light15/progress`.
- **That list is finished (02:20): 72 of 76 pass;** 4 reds, the four `forced-colours` jobs, each the known local result exactly (`math-fixed-colour`, light, the self-test's only FAIL row; the walk itself passes). Our own page check on this main: exit 0 (02:24).

- **Owner's working rules (24 Dec, through the lead, 01:20 UTC):** every question for him goes to the lead by message, never in this lane's chat; check the decisions page first; if a permission check refuses something, stop and tell the lead. **With the lead since 01:23:** (A) the wider letter-alone rule, with 1 times the letter let through; (B) the solver setting stays locked once students have work. Neither is on the decisions page at `3ae908d2b`.

## BEFORE THAT: `5083a3cd6aac` (#901, a teacher sees their own classes; 19:27 UTC, 23 Dec). The chain to use: `slice-patches/restack-5083a3cd/`

- **4 did not apply** (one ledger record) and is cut again, `176029d02aab`; no line of ours changed. CONFIRMED by audit three (20:06). No patch waits for an audit. All else applies as the same files, the letter pair too. Trees: thirteen `ea19c4e3a6cd`, alternative `3da93c06d959`, letter pair on main `427f3f89461f`.
- **The queue is `$S/ci/chain12.sh`, log `$S/ci/chain12.progress`** (it replaced `chain11.sh`). Step 2 below goes on as it is: the six jobs on `716113f5d045`. Steps 3 and 4 had not started, so all of them run once on this main: `$S/n8a`, `$S/n8b`, `$S/light12/progress`, `out/m18`, `emu18A`, `emu18B`. **It is the last full pass** (lead, 19:45): later moves add only the jobs they truly reach, read from the driver, and the top tree's platform and emulator suites once.
- **The six on `716113f5d045`, 19:52:** `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line` and `accommodation-review` exit 0; `certify/capabilities` running. `teams-family-emails` exit 1, **the known local result, row for row** (rig's `KNOWN-LOCAL-RESULTS.md`): `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` exit 9 with `!!! REACHED` lines and every check `ok`; the drivers answer that address themselves, so nothing got out. Its third driver, `teamsFailureNotices.mjs`, exit 0.
- **Short checks on this main pass for both stacks (20:05), and our own check (20:09);** table in the chain's README. The six jobs on `716113f5d045` are done: five exit 0, one known local result.
- **THE LETTER PAIR IS CUT AGAIN for audit two's two changes:** `7dcef7d59c60` and `6cda862d4f9a`, trees on main `15504b851223`, `bb702a73272c`, on the thirteen `a4a14f610336`, `ef50b485e253`. `3f9f5fec53fa` and `66224dc54f1a` are dead. **Audit two CONFIRMED both, TAKE, 21:48,** on the owner's yes and green long runs. Run here: all 288 such files and `switchLedger.test.mjs`, 3,355 tests, 0 fail, exit 0 (21:24 UTC). CI's tool-test job with its plain checks: 21 of 21 commands exit 0; first load against `5083a3cd6aac`: 0 files differ in content (21:29 UTC). Still to run: the browser list, emulators, platform suite and click-through. `$S/n8b` stands on the new cut, so its browser list, emulators, platform suite and click-through (end of `chain12.sh`, `out/click2`) run on the new files. Retake `board-laptop.png` after the click-through.
- **Missed, and the rule from now on:** the 20:24 words patch turned `systemsBackSubstitutionStall.test.mjs` red, and I had run only a ring of tests of my own choosing. Before any cut is reported, run every `tests/platform` and `tests/tools` file that names a changed file.
- **Browser list for the thirteen, 21:29:** 15 of 76 done, all exit 0 (`rig-n8a.log`).
- **Before that, audit two CONFIRMED the earlier cut (20:05).** Its board was clicked through in the browser: the last Simplify earns its credit (README there). 
- **`browser-keyboard-sweep/phone-2` and `phone-3` on `716113f5d045` have no recorded result:** they ended, but I had paused the runner (`kill -STOP`) to change the queue, and that loses what is in hand (lead, 19:48: never do it; stop the runner and run the same line again). They are among the jobs that run on this main.

## MAIN `7ce89961f5ce` (#951, step credit is for progress; 19:13 UTC, 23 Dec)

- **The thirteen and the alternative records apply as the same files** (`slice-patches/restack-c31cb695/`), ledger exit 0; none touches a file #951 changed. Trees: thirteen `ffebfda2e869`, alternative `e0c4f4cbeeec`. Near tests with #951's own: 429 of 429.
- **The letter pair: the words patch is cut again,** `997881f8c412`, for a ledger record both sides created; it shares `src/StepByStepAlgebraCore.jsx` with #951, in other lines. To audit two. Trees: on main `8ad221f1845a`, on the thirteen `248e14227899`. Tests 204 of 204. The last Simplify our rule asks for earns step credit (README there).
- **The queue is `$S/ci/chain11.sh`, log `$S/ci/chain11.progress`** (it replaced `chain10.sh`; lead's rulings of 19:24 and 19:28: a job not started that reaches the step solver, multi-relation algebra or linear intercepts, or marks a step through a server, runs once on the newest main).
  1. The two jobs running at 19:26 finish on `716113f5d045`.
  2. **Six jobs stay on `716113f5d045`** (`$S/n7a`): `interactive-capability-certification/certify/capabilities`, `student-pass3-emulator-journeys/pass3-graph-feature-rush`, `student-pass3-emulator-journeys/pass3-systems-rush-screens`, `student-pass3-emulator-journeys/pass3-graph-the-line`, `student-teacher-journeys/accommodation-review`, `student-teacher-journeys/teams-family-emails`. A search of each one's driver, helpers and pages under `tests/browser` finds none of: step algebra, multi-relation, linear intercepts, radical, `equationWorkspacePlanner`, `stepAlgebraDriver` (ignoring case; `$S/split.py`).
  3. **Moved: the other 76, once, on `7ce89961f5ce`** (`$S/n8a`), among them those that had passed on an older main; jobs with no earlier pass first. The search errs on the wide side: many are named only through a shared helper.
  4. Before them, on that main: short checks for both stacks (`$S/light11/progress`) and our own check (`out/m17`). After them: the thirteen's 38 emulator suites (`emu17A`) and platform suite; then the letter pair whole (`$S/n8b`; 74 browser jobs, `emu17B`, platform suite).
- Browser list at 19:24: 7 of 82 done, all exit 0.

## WHERE IT STANDS (18:25 UTC, 23 Dec): everything runs on main `716113f5d045` (#949, odd root powers in step algebra)

- **Chain to use: `slice-patches/restack-c31cb695/`.** It and the letter pair apply on this main as the same files, ledger exit 0 at each step and for the alternative form. No patch of ours touches the two marking files main changed. Trees: thirteen `86630d145106`, alternative `f94dcdb8a700`, letter pair on the thirteen `5b8260056c7b`, on main `85c85c0c4335`. Main's new `stepAlgebraOddRootPowers.test.mjs`, `switchLedger.test.mjs` and our own tests: 157 of 157 on the thirteen, 86 of 86 on the letter pair. No patch waits for an audit.
- **Moved here by the lead's rulings of 18:25 and 18:27:** a job not started runs once on this main; a finished one that opens the step solver, the systems workspace, the Representation Bridge or Pre-Flight runs again.
- **THE LIST IS FIXED ON THIS MAIN (lead's yes, 18:33).** When main moves, stop and restart nothing. Finish, then run on the newest main only: (a) the jobs a build comparison between `716113f5d045` and that main names, by searching drivers, helpers and pages; (b) jobs whose test server or real server functions run code the move changed; (c) the top tree's platform and emulator suites, once. Label each result with its main and tree.
- **Replaced by `chain10.sh`, above. The queue was `$S/ci/chain9.sh`, log `$S/ci/chain9.progress`.** Its light checks passed for both stacks (thirteen: near 844, tool-test job 21 of 21; letter pair: 619, 21 of 21; first load 0 files differ), and our own check, exit 0. Light checks for both stacks (`$S/light10/progress`); our own check (`out/m16`); the thirteen (`$S/n7a`): browser list of 82 (`rig-n7a.log`), the 72 that have not passed anywhere first and the ten below last, then 38 emulator suites (`emu16A`) and the platform suite; the letter pair (`$S/n7b`) the same way, list of 74 (`rig-n7b.log`, `emu16B`).
- **Finished on `c31cb695c453`** (thirteen, tree `31abebdf3ada`, CI's fonts, rig `5b720c821`), all exit 0, kept as evidence for that main: accessibility ratchet, contrast-and-targets, contrast-dark, keyboard-and-names, large-text 1 to 3, teacher-large-text 1 to 3, teacher-a11y-sweep 1. All eleven run again here: the lead's note names the first nine; the other two use the same drivers. Log: `rig-n7a-c31cb695.log`.

## MAIN `6cfea1a5890e` (#952)

Everything in `slice-patches/restack-c31cb695/` and the letter pair apply as the same files, ledger exit 0 at each step and for the alternative form. No patch of ours touches `functions/authoringFunctions.js` or its record. Trees: thirteen `68c7ffd9f467`, alternative `e39ded85fd25`, letter pair on the thirteen `2e3678f99709`, on main `2cc0f67e29f8`. Main's three changed tests and `switchLedger.test.mjs`: 43 of 43 on each stack. By the lead's 17:20 word the runs stay on `c31cb695c453`.

- **Our browser lists are not short:** they are what `ci.mjs <checkout> --base <main>` gives with no `--only`: 82 jobs for the thirteen, 74 for the letter pair. All 38 emulator suites of CI's workflow are queued for each.
- **Mains with green CI to cite:** `c9734b4b6bbe`, `480698680928`, `0d0883f236ff`, `dc8f618d28a3`. `c31cb695c453` will never have one, so a red there is run on main alone here.
- Our own check in the new student view on `c31cb695c453`, CI's fonts: exit 0 (17:05).

## MAIN `c31cb695c453` (its queue is replaced by the one above) (#948, #941; 16:32 UTC, 23 Dec). The chain to use: `slice-patches/restack-c31cb695/`

- **3A, 3B and 5E did not apply and are cut again** (`a6f885a95177`, `6d943029fc16`, `5337062bc454`); CONFIRMED by audit three at 17:02. No patch waits for an audit. **At 3A's next cut fold in `slice-patches/wip/3A-at-its-next-cut-two-more-kinds-of-held-work.diff`** (test only, asked for by audit three, not a condition). No product line of ours changed; 3A gains the held-work test that was owed. All else applies as the same files. Trees: thirteen `31abebdf3ada`, alternative `ab85c4ec4ed2`, letter pair on main `c5cdd030f375`.
- **The queue is `$S/ci/chain8.sh`, log `$S/ci/chain8.progress`; everything in it runs on this main and stays there, whatever main does next** (lead's yes, 16:49). In order: light checks for both stacks (`$S/light9/progress`; all exit 0 at 17:01); our own check (`out/m15`); for the thirteen (`$S/n7a`) the browser list (`rig-n7a.log`), 38 emulator suites (`emu15A`), the platform suite; the same for the letter pair (`$S/n7b`, `rig-n7b.log`, `emu15B`). Resumable: run the script again.
- **Why the thirteen's list moved:** of its 82 jobs, 28 open the teacher-workflow harness, whose `fakeServer.js` main changed, and up to 54 do that or load a changed lesson, draft, bank or server file (matched by file name, on the wide side). Jobs whose drivers import `accessibilityTeacherScreens.mjs` also list Administration's "Path content coverage", the one built file that differs (lead, 16:55; I had missed it). It changes nothing here: the whole list runs on this main.
- **Kept from the thirteen's list on `dc8f618d28a3`** (tree `fd9deb75a7b8`): `browser-accessibility-ratchet` and `browser-accessibility-contrast-and-targets`, both exit 0. They run again on this main because both load files main changed.
- **The browser lists use the shared rig at `5b720c821`,** which has the per-job layer this lane suggested and refuses a stray `node_modules/node_modules`.

## WHERE IT STANDS (15:30 UTC, 23 Dec): main `dc8f618d28a3`, chain `slice-patches/restack-0d0883f2/`

- **Everything applies on this main as the same files;** main changed no file of ours. Trees in the README there. All audits stand on the bytes.
- **All that was still to run now runs here, one thing at a time: `$S/ci/chain6.sh`, log `$S/ci/chain6.progress`.** It replaces every earlier chain script. Order: light checks for both stacks (`$S/light8/progress`); our own check in the new student view; then for the thirteen (`$S/n5a`) CI's browser list, 38 emulator suites (`emu14A`), the platform suite; then the same for the letter pair (`$S/n5b`, `emu14B`).
- **The browser lists run on the shared rig at `0464cf0ad`** (`ci.mjs --shards 2`, results under `$S/rigwork/ci/`, logs `rig-n5a.log`, `rig-n5b.log`): CI's fonts, math fonts, warmed server. The planner names 82 jobs for the thirteen and 74 for the letter pair. The list on `c9734b4b6bbe` was dropped at 5 of 85, under a quarter done (lead, 15:20).
- **Light checks on this main, all exit 0 (15:43).** Thirteen: near tests 479 of 479, tool-test job 21 of 21, first load 0 files differ. Letter pair: 255 of 255, 21 of 21, 0 files differ. Our own check in the new student view, CI's fonts: exit 0 (15:47).
- **The first browser job was red at 16:14 for a fault of this machine, and is not counted:** `browser-accessibility-ratchet`, every page dead with `Cannot read properties of null (reading 'useState')`, two copies of React. A stray link of mine, `node_modules/node_modules`, sat in the shared packages; the shared rig binds that folder as it is. The link is gone. The rig here also has one local change (`ci-job.sh`): each job gets a layer of its own over the packages, because the harnesses keep their build caches in `node_modules/.vite-<name>` and two jobs side by side would share them. List started again at 16:15; the same job passes its first screens with no page error.
- **The timeout in `unansweredChoiceGates` is not ours.** Six cold starts, nothing else running, alternating, `c9734b4b6bbe`: first page 6,091, 6,041 and 5,426 ms with the thirteen; 6,267, 5,640 and 5,702 ms on main alone; every run exit 0. The limit is 8,000 ms. The page asks for 862 files with ours and 856 without; the six are small modules of the button that a built site leaves out while its switch is off.

## FONTS (lanes lead, 14:12 UTC, 23 Dec): what of ours was drawn in the wrong one

These containers draw in Inter; CI draws in DejaVu Sans, which is wider. A layout check that passed here in Inter is **not counted**. From 14:12 every browser job here uses CI's fonts (`tests/browser/support/ciFonts.conf`), and no step runs without them (`$S/ci/inner.py`; each job writes `fonts.txt`).

- **The browser itself is asked (14:46, on the lead's word; `$S/ci/fonts.mjs`, the shared rig's test at `d0076d4e5`):** before the first step each job reads which font Chromium draws for seven lists, writes them to `fonts.txt`, and runs nothing if one differs from CI's. Shown once on each of the four trees in use (`rc5b`, `n5a`, `let`, `n5b`): all as CI draws them. `system-ui`, the rush rounds' list and the Math Tools Lab's: DejaVu Sans. `sans-serif` and `"Segoe UI", sans-serif`: Liberation Sans. `serif`: Liberation Serif. `monospace`: DejaVu Sans Mono (not known for CI). With the font file taken away it refuses. **So the jobs run between 14:12 and 14:46, checked by `fc-match` only, stand:** same trees, same font file, same browser.
- **Math fonts (lead, 14:58): no browser job of the runner is affected.** Our worktrees link `node_modules`, but each job runs in a copy with the packages mounted as a real folder inside it. Shown once on three trees (`rc5b`, `n5a`, `let`), on the plain server and the teacher-workflow harness: the KaTeX files answer 200 from inside the copy, and a page with formulas loads `KaTeX_Main`. A job now refuses to start if either `node_modules` is a link. Pictures and walks made outside the runner may have been drawn without the math fonts; they are already marked to be taken again.
- **One red in the reruns, by chance:** `student-runtime-3` on `c9734b4b6bbe`, `unansweredChoiceGates.mjs`, its first page only: `page.goto: Timeout 8000ms exceeded`. That driver run again: red once more on the same line on a cold server, then green cold and green warm; main alone, green cold and green warm. Other jobs were running beside all of these. The job's other eight drivers passed.
- **Kept, "drawn in Inter", they measure no box:** `submit-and-finish`, `step-algebra-operand` (thirteen, `c9734b4b6bbe`).
- **Not counted, running again:** the other 23 browser jobs finished before 14:12 on `c9734b4b6bbe`, and `teacher` and `teacher-case-review`, which were in flight. All browser jobs of `2e9ff54b9927` are not counted either; the same jobs run on the newer base.
- **Run again and PASSES in CI's fonts (14:24, on `0d0883f236ff`):** our own `solverSupportNewStudentView.mjs`, exit 0, all 16 scenes, large text among them. 5F's proof stands on this run.
- **5F's one layout part is needed in CI's fonts too (14:46, on `0d0883f236ff`).** It was made for a fault seen in Inter, so it was proved again: our check in CI's fonts on two scratch copies of the thirteen. With the old scroll put back, red at 200% text, "the equation box" is covered. With only the step clear of the pinned card taken out, red at 200% text, "the equation" is covered. In both, all eleven scenes before it pass; with 5F as it is, all 16. The rest of 5F answers behaviour faults.
- **Not touched:** platform and tools tests, first load, ledger, server suites. No browser job of the letter pair had started.
- **Pictures:** every picture of this lane, in `solver-anywhere-design/`, `slice-patches/letter-alone/` and `slice-patches/solved-board-words/`, is drawn in Inter. The ones for the owner are to be taken again.

**The queue is now `$S/ci/chain5.sh`** (it replaced `chain4.sh`; same order after the browser list): `listF13.txt`, results `progressF13.tsv`, outputs `out/f13/`.

## NEWEST MAIN: `0d0883f236ff` (#944). The chain to use is `slice-patches/restack-0d0883f2/`

- **4 did not apply** (one ledger record) and is cut again, sha256 `a95cf48761d7`, with a note and a test on what #944 means for the setting: once students have work, a teacher can turn the solver neither on nor off in that lesson. No product line changed. With audit three, who asked for it. All else applies as the same files. Trees: thirteen `a0aba4045ab1`, alternative `c7656e6ba86d`, letter pair on main `39074a521730`.
- **`n5a`, `n5b` and `n5m` now stand on this main,** so everything below that has not started runs here, not on `474dd9eef5ed`: the emulator suites, the nearest browser jobs, `pass3-secure-screens`, the platform suite. Main's own `setupGuardJourneys.mjs` is added to the thirteen's list.
- Light checks (`$S/light7.sh`, `$S/light7/progress`): the thirteen pass at 14:20: near tests 414 of 414, tool-test job 21 of 21, first load 0 files differ. The letter pair passes too: near tests 190 of 190, tool-test job 21 of 21, first load 0 files differ.

## MAIN MOVED AGAIN: `474dd9eef5ed` (#942, 13:05 UTC, 23 Dec). Its chain is `slice-patches/restack-474dd9ee/`

- **5C did not apply** (`vite.config.js`, import order) and is cut again, sha256 `55945eb1a877`; CONFIRMED by audit three (13:26), with ledger, trees and first load 0 checked there. No patch waits for an audit. All else applies as the same files. Trees: thirteen `588190112fa2`, alternative `e717b58c08d9`, letter pair on main `e483e04f93fc`. Ledger exit 0 throughout. Told the lead.
- The 85 and 72 browser jobs still finish on `c9734b4b6bbe`. **Everything below that says it will run on `480698680928` with `n5a`, `n5b` or `n5m` now runs on `474dd9eef5ed`:** those trees were moved before any of it started, and the lead agreed. The lead wants to know if the plain `pass3-secure-screens` run now passes here. The thirteen's list has two more jobs: `pass3-student-screens-2`, and our own browser check inside the new student view.
- The full platform suite on this main, both stacks: added at the end of `chain4.sh` (`$S/ci/platform.progress`).
- Light checks on this main, both stacks: all exit 0 at 13:50 (near tests 367 and 144, tool-test job 21 of 21 each, first load 0 files differ). Table in the README there.
- On `480698680928`: CI's tool-test job, 21 of 21 exit 0 for the thirteen and for the letter pair on main. Near tests: thirteen 313 of 315, letter pair 90 of 91; every one that failed is an emulator suite started without the emulator.
- `secureExamNavigation.mjs` on this main no longer resizes the window, so the known local red may pass here in the plain run.

## THE CHAIN ON MAIN `c9734b4b6bbe` (23 Dec 2026, 10:45 UTC): the chain to use, all thirteen

`slice-patches/restack-c9734b4b/`: README (what is new, trees, hashes), ROWS.txt. Last tree of the thirteen `b6c587fe7728`; five cuts re-cut for ledger records only (3A, 3B, 4, 5C, 5D). Audit three CONFIRMED all thirteen on this main at 11:00 UTC. It sent five kinds of work the server holds (#939), with a solver flag and without: held with its reason and nothing of ours, each time. **At 3A's next re-cut, add a test for that** (welcome, not a condition; not worth a new hash by itself). Letter-alone pair on this main: same files, trees `7a25df510165` then `c2666f4d5aca`; `tests/tools` 2,029 of 2,029, own tests 10 of 10. Audit two: TAKE, 11:31 UTC.

**Running, in order (`$S/ci/chain4.sh`, resumable; it replaced `chain3.sh` at 12:59 UTC, 23 Dec, on the lead's 13:00 yes: all 38 emulator suites on the newest main `480698680928` only, for both stacks, none on `c9734b4b6bbe`):**
1. The thirteen, 85 browser jobs on `c9734b4b6bbe` (`$S/rc5b`; `progress.tsv`, then `progressN13.tsv`).
2. The thirteen, 38 emulator suites on `480698680928` (`$S/n5a`; `emuM13/progress`).
3. The nine emulator-backed browser jobs nearest cuts 0, 3A and 3B on `480698680928` (`listM13.txt`, `progressM13.tsv`).
4. `pass3-secure-screens` as CI runs it and again with the shared rig's `--still-window`, on `480698680928`: main alone (`$S/n5m`), then the thirteen (`still-*.log`, `still.progress`).
5. The letter pair (on main alone): 72 browser jobs on `c9734b4b6bbe` (`$S/let`; `progressNL.tsv`), then 38 emulator suites (`$S/n5b`; `emuML`), the same nine jobs (`progressML.tsv`) and the still-window run, all on `480698680928`.

**The lanes lead's ruling, 11:36 UTC:** main is now `5e709c6d28ac` (#940; everything applies there as it is, last tree `37d522ab0396`, letter pair `b3b64e4c847a`).
1. Finish the run on `c9734b4b6bbe` and label its results with that base.
2. Then on `5e709c6d28ac`, for both stacks: `tests/tools`, the plain checks, `switchLedger.test.mjs`, and what `functionOperationsMath.mjs` touches, its browser jobs included.
3. Main's CI runs (51305968648 on `c9734b4b`, 51319766208 on `5e709c6d`) are not to be cited as green until the lead says so.
4. The words flaw on a reopened finished question ("w is not alone yet" under a board already marked right; `src/StepByStepAlgebraCore.jsx`, the `finalFormProblem` line): mend it in the wider-rule cut if the owner's answer brings one; if not, a cut of its own after the run, to audit two.

**The lanes lead's ruling, 12:55 UTC (it replaces steps 2 and 3 above):** main is now `480698680928` (#943 and #902: `functions/functionsCommon.js`, `functions/testCycleFunctions.js`, a new `functions/shared/heldSecureQuestions.mjs`, `firestore.rules`, and tests). Main's CI run 51305968648 on `c9734b4b6bbe` is GREEN and may be cited as the main-alone leg for work run on that commit. `5e709c6d28ac` will never have a CI result. Run 51336252151 on `480698680928` is not to be cited yet.
- **Everything applies on `480698680928` as it is, switch ledger exit 0 at each step (12:55).** No file of ours is one main changed: we do not touch `functionsCommon.js`, `testCycleFunctions.js` or `firestore.rules`. Trees: thirteen `0e54d0b493e3`, with the alternative records `cb3b86ef01fe`, letter pair on the thirteen `3dc71314e501`, letter pair on main `a6de4327a9a9`.
- Finish the run on `c9734b4b6bbe`, labelled with that base.
- On `480698680928`: near tests of the thirteen, 313 of 315 pass; the two that failed are emulator suites I put in a run without the emulator (`secureTestOnHold`, `solverSupportRecord`: they refuse to start), so neither is checked there yet; step 2 above runs them (`test:challenge-finish`). CI's tool-test job, then the letter pair: running (`$S/light5/progress`).
- Still to run there: the rules suite, the emulator suites that read a changed file, and the emulator-backed browser jobs nearest our patches (cuts 0, 3A, 3B and the letter-alone cut touch `functions/`).

**Browser jobs of the thirteen on `c9734b4b6bbe`, at 12:54:** 12 of 85 done, 11 exit 0. The one red is the known local result (`backtrackJourney`, `pass3-secure-screens`: the browser refuses to resize a fullscreen window; the same two checks fail on main alone here).

**What was finished on `2e9ff54b9927` before the switch:** the thirteen: CI's tool-test job, 21 commands, all exit 0; browser jobs, 25 of 85, 24 exit 0, one the known local result; two more were left to finish. The letter pair: the same tool-test job, all exit 0. The other browser jobs were not started there.

## THE CHAIN ON MAIN `2e9ff54b9927` (23 Dec 2026): superseded by the chain on `c9734b4b6bbe`

`slice-patches/restack-2e9ff54b/`; its README has how they can land and what 5F does. 3A is cut again for a ledger record main started; 5F is the fix the lead ordered after the walk; the other eleven are the same bytes.

| Patch | Tree after it | Ledger | File | sha256 |
| --- | --- | --- | --- | --- |
| `0-DISTRICT-SWITCH` | `907036dedc02b8d7c88b99253ece7da5aa1e85ee` | exit 0 | same file as restack-44403d0d | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` |
| `1-RESOLVER` | `f71be80f4755cba83668c20bc322b91548da00b5` | exit 0 | same file as restack-44403d0d | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` |
| `2-SETUP-CHECK` | `23b9c5f07e2de623b9308fbf964eeee34a0ed462` | exit 0 | same file as restack-44403d0d | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` |
| `3A-RECORD` | `753fcc3f7941c4420cb81cd2552756120bfea414` | exit 0 | NEW | `58af43b41db1d157b64a679a8442d1bde921327be51b69846a078fc836b532ae` |
| `3B-CALLER` | `7db45593b047a3e1d2393d931d09da0cc2603d5a` | exit 0 | same file as restack-44403d0d | `529557d61f5c0f1e4f377e79a504230c4a1b4c81e839d8504256f67f8fe5a0d7` |
| `4-PREFLIGHT-SETTING` | `0000df754f3a221230388614e2b4cd7c11525f35` | exit 0 | same file as restack-44403d0d | `9991bc218d521638e473d8e8996f0473d7536bc0e631af8725fc1ea30318a008` |
| `1B-V5-QUESTIONS` | `631a47bf80f6d9623f9d06edb27f52eee287595e` | exit 0 | same file as restack-44403d0d | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` |
| `5A-THE-16-QUESTIONS` | `6b45c291b885ee30c5db93d50b54a9a5df99b0ac` | exit 0 | same file as restack-44403d0d | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` |
| `5B-PANEL` | `b4cc6100ad9145d874093313b37ef5db4cb8b6a3` | exit 0 | NEW (two test lines) | `aef2911184404f432fed3950bdc4628e2363025a77867780e93927816e6938ba` |
| `5C-BUTTON` | `09041faadbeecc1ab60222029483cde04d610b80` | exit 0 | same file as restack-44403d0d | `53b2e6b323a29739316cd98b92b298b2091964486218774a42e29ed8bab2131e` |
| `5D-STUDENT-LESSON` | `694539840d705eea1bba2dab74d49737152fd9fc` | exit 0 | same file as restack-44403d0d | `78cde004d7cf43212dd051a7255a1dc0fb53ff64a4c9120b307b9a24a6f8b144` |
| `5E-PREVIEW` | `16c13a5f087416ff6d2ddfd785663856b28dd8b6` | exit 0 | same file as restack-44403d0d | `7d828217c2c10e92a6cbfc62aae1f2ca0ecef412ebd88ffc6b20c696e411cb5b` |
| `5F-PANEL-AFTER-THE-WALK` | `503a1bc4401779c40b28d536989d14ab02576f23` | exit 0 | NEW | `a479e78c05488a07ac07a1b74b0ae169a6b80d83a7ad150c9ba198a0fcc7e3ed` |
| `ALTERNATIVE (against main)` | `e8ffbfff03faf4246c78cdd8855b744a512fb55f` | exit 0 | NEW | `42b99a0fe74f6b9386a0d62d709c8a6871a3001362840aeb85ae0cb0c37b8c4b` |

**CI's browser jobs on the thirteen (the lead's rule of 07:46 UTC):** all 85, as the workflow files write them, two at a time, in the sealed rig, on tree `e7396cf5bccd`. Product code is the same on the new tree. Main's side is CI run `51261092933`, green. At 09:45 UTC: 15 done, 14 exit 0; one red, `secureExamNavigation.mjs`, the known local result (the browser refuses a resize), the same two failures on main alone here. Queue: `$S/ci/queue.py`, results `$S/ci/progress.tsv`. After it: the letter-alone pair on main, on the checks that open Step Algebra.

**A gap of mine, found by audit two at 09:57 UTC:** CI's "Tool tests, audits, builds and lint" job and 34 of its 38 emulator suites were never in my list of long suites. `tests/tools` passes on the thirteen, 2,029 of 2,029; it was red in three tests on LETTER-ALONE-FINISHES, which is cut again (`cebaa97c…`, code the same). The queue (`$S/ci/chain2.sh`, which replaces `chain.sh`) now runs, after the thirteen's browser jobs: the platform suite, then all 38 emulator suites on the thirteen (`$S/ci/emu13/progress`); then the letter pair's 72 browser jobs, platform suite and 38 (`$S/ci/emuL/progress`). The tool job: `$S/tj-let/progress`, `$S/tj-13/progress`.

**5B cut again, 09:45 UTC,** after audit three: two test lines stricter (`EDITED-CHECKS.md` in the folder lists every check the cuts edit).

**Audit three, 09:52 UTC:** 5B `aef29111…` CONFIRMED, 5F TAKE, 3A and the alternative records patch CONFIRMED; the two entries of `EDITED-CHECKS.md` broken by themselves and held. No patch here waits for an audit. Next, by itself (`$S/ci/chain.sh`): the browser jobs, then the platform suite once on tree `503a1bc44017` (`$S/ci/suite.txt`), then the letter-alone pair's 72 browser jobs on main. Long suites on all thirteen (tree `e7396cf5bccd`, on main `2e9ff54b`), 06:07 to 07:17 UTC, 23 December: lint, manifest, build, budget and first load exit 0; platform exit 0 (22,300 tests, 22,298 pass, 0 fail, 2 skipped); rules exit 0 (453); boundaries exit 0 (104); isolation exit 0 (5); finish exit 0 (707). Not run on this main: the letter-alone pair, and the ALTERNATIVE records patch on top.

**For cut 4's note, a proposal, not cut** (the lead's order): a teacher can tick the setting on a lesson where no question will show the button, and View as Student never shows it. The smallest true sentence, for the owner to word: "Only some solving questions show the button, and View as Student does not show it."

## THE CHAIN ON MAIN `44403d0d1fe9` (23 Dec 2026): superseded by the chain on `2e9ff54b`

`slice-patches/restack-44403d0d/`. Main's Honors change added rows to two ledger records that 4 and 5B also write, so those two are cut again; no line of their code or tests differs.

| Patch `SOLVER-SUPPORT-…` | Audit | Tree after it | Ledger vs parent | sha256 |
| --- | --- | --- | --- | --- |
| `0-DISTRICT-SWITCH` | audit two; same bytes | `5e2466965d85085edecbabb36c1a7fa06d1469f8` | exit 0 | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` |
| `1-RESOLVER` | audit two; same bytes | `b909ed2bc5a498e38826ed04dd23df0e33aaef38` | exit 0 | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` |
| `2-SETUP-CHECK` | audit two; same bytes | `bbf1beed02d75e65280170236c8637eb8e10f1d6` | exit 0 | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` |
| `3A-RECORD` | audit two; same bytes | `3c99a7373bd4a619cfb76c07d866c418a964c27d` | exit 0 | `9bf609a7324009aa6e88acb3311c091f83fb0e13099a614a943ed42824f1b843` |
| `3B-CALLER` | audit two; same bytes | `af5b9289a1f65d2455798c2675aeae448cd93045` | exit 0 | `529557d61f5c0f1e4f377e79a504230c4a1b4c81e839d8504256f67f8fe5a0d7` |
| `4-PREFLIGHT-SETTING` | audit two; same code, ledger rows joined | `3cb972b6d54a74c178caceaf77e87cb2182dc800` | exit 0 | `9991bc218d521638e473d8e8996f0473d7536bc0e631af8725fc1ea30318a008` |
| `1B-V5-QUESTIONS` | audit two; same bytes | `58f21ab2a6119e75c3bcd4e8421e761ae5820439` | exit 0 | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` |
| `5A-THE-16-QUESTIONS` | audit two; same bytes | `bd00461085c3096438b77024838546e012b7a4cb` | exit 0 | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` |
| `5B-PANEL` | audit two; same code, ledger rows joined | `568f0d56bedbee1feb11104e909eb3c3250a5c3f` | exit 0 | `9299ae39dcb73ab4802cbe3378bb7f74c0807145a91ac81fadc1daf94ebffd6a` |
| `5C-BUTTON` | TAKE, audit three; same bytes | `9da39cb6db26fa9879893c7511d5daed3328692e` | exit 0 | `53b2e6b323a29739316cd98b92b298b2091964486218774a42e29ed8bab2131e` |
| `5D-STUDENT-LESSON` | CONFIRMED, audit three (`726a73fa3`); same bytes | `02a5b7255248529302c2fe8c973e4d73fdf09d89` | exit 0 | `78cde004d7cf43212dd051a7255a1dc0fb53ff64a4c9120b307b9a24a6f8b144` |
| `5E-PREVIEW` | TAKE, audit three; same bytes | `ad942a59c221acfd361f51ca7f3cae29035557d2` | exit 0 | `7d828217c2c10e92a6cbfc62aae1f2ca0ecef412ebd88ffc6b20c696e411cb5b` |

**On newer mains** (`761c10b81bf7`, `3a13c5140e3c`, `e9327740ce0d`) everything applies exactly as cut, every ledger exit 0; on the second, the nearest tests pass 327 of 327. Nothing needs a new cut. Student Home has 989 compressed bytes left (the integrator's count; 786 in my build): the button's 70 count against that when it is switched on. The integrator's open-a-question-on-its-work fix will meet 5D on one line.

**How they can land:** as twelve pull requests, as three (0 to 4; 1B; 5A to 5E), or as one with `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS.patch` applied last (ledger records only). The twelve alone in one pull request fail the ledger from 1B on. The README has the table.

The 77 test files nearest these cuts and main's change: 916 of 916.

**Fix B and its words: audit two says TAKE, both** (`167f7cc93`). Its corrections are in: 20 questions, not 13; the rule is wider than the owner's Q254 words; a one-try question loses its only try; two test lines. Hashes and trees: `slice-patches/letter-alone/README.md`. The owner has not yet answered on the wider rule.

**The long suites on this main:** fix B with its words first, then the twelve. Tree `7757206b5b9a`, started 03:21 UTC: lint, manifest (280 = 280, identical), build and budget exit 0; first load exit 0, no file's content differs. **Every suite on fix B with its words exit 0, ended 04:15 UTC:** platform 22,168 tests, 22,166 pass, 0 fail, 2 skipped (the two real-callable tests that skip on main too); grade authority 14 of 14; canonical persistence 35 of 35; classroom regrade 7 of 7; path release 4 of 4; challenge finish 699 of 699. **Every suite on the twelve (tree `ad942a59c221`) exit 0, 04:15 to 05:21 UTC:** lint, manifest (280 = 280, identical), build, budget; first load by content, no file changed; platform 22,292 tests, 22,290 pass, 0 fail, 2 skipped; rules 452 of 452; callable boundaries 101 of 101; isolation 5 of 5; challenge finish 707 of 707. The run of the twelve on `06dfdc16` was stopped part-way through the platform suite when main moved: lint, manifest, build, budget and first load had exited 0 there. On `5f52032a` the twelve's platform suite had exited 0 at 02:37 UTC (22,257 tests, 22,255 pass, 0 fail, 2 skipped).

## THE CHAIN ON MAIN `06dfdc16382a` (23 Dec 2026): superseded by the chain on `44403d0d`

`slice-patches/restack-06dfdc16/`. Audit three's page: `audit-three.md` at `e5f5d6d26`, `claude/lane-audit-three`.

| Patch `SOLVER-SUPPORT-…` | Audit | Tree after it | Ledger vs parent | sha256 |
| --- | --- | --- | --- | --- |
| `0-DISTRICT-SWITCH` | audit two; same bytes | `beb96861ded11214f8fc5299594cd8eb1b621406` | exit 0 | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` |
| `1-RESOLVER` | audit two; same bytes | `4863871c20d3b91f12354600f45b5ce9838aeb28` | exit 0 | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` |
| `2-SETUP-CHECK` | audit two; same bytes | `0b905edaee58c3887798b20c9f87074fd441667f` | exit 0 | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` |
| `3A-RECORD` | audit two; same bytes | `b47611c66ad31e5a94417ce4f5d1ec263426578f` | exit 0 | `9bf609a7324009aa6e88acb3311c091f83fb0e13099a614a943ed42824f1b843` |
| `3B-CALLER` | audit two; same bytes | `a436c0458392854df1becbc8d5c4bd4651416449` | exit 0 | `529557d61f5c0f1e4f377e79a504230c4a1b4c81e839d8504256f67f8fe5a0d7` |
| `4-PREFLIGHT-SETTING` | audit two; same bytes | `a9a91a2068f65ee6938e92015f7a6c85644f1ee1` | exit 0 | `7592316d0772b441eb1755a4bf28c678afc5db48d99425e7214197e053498c94` |
| `1B-V5-QUESTIONS` | audit two; same bytes | `b097e3d4c4e263cf4884ada2c21801564e996bb5` | exit 0 | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` |
| `5A-THE-16-QUESTIONS` | audit two; same bytes | `ff1c264166fc999b83a1fa77625e0c4bcf7d1591` | exit 0 | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` |
| `5B-PANEL` | audit two; same bytes | `b1b6e790863a15cfd2816be094d17b70e30ed241` | exit 0 | `8a678eb6305f725108b316eaf1ab7e344e0ed762a8fe69640bfe92b42cf71c00` |
| `5C-BUTTON` | TAKE, audit three; same bytes | `0c2fde33556c7459cac19a241f67f6f7a87ee826` | exit 0 | `53b2e6b323a29739316cd98b92b298b2091964486218774a42e29ed8bab2131e` |
| `5D-STUDENT-LESSON` | TAKE WITH ONE CHANGE, audit three; **the change is in, to read** | `7d14c777ce54f2dceca477632dd8e68834aff9ed` | exit 0 | `78cde004d7cf43212dd051a7255a1dc0fb53ff64a4c9120b307b9a24a6f8b144` |
| `5E-PREVIEW` | TAKE, audit three; same bytes | `64f63879c65454c92f341709c6b1748c1ace8934` | exit 0 | `7d828217c2c10e92a6cbfc62aae1f2ca0ecef412ebd88ffc6b20c696e411cb5b` |

**5D's two new tests** (no code changes):
1. Audit three's: only the lesson and Recovery hand the question its calculator setting. It is all that keeps the button out of Live Challenge. Goes red when Live Challenge hands the settings over.
2. Mine, for the audit's other break that stayed green: a quiz is refused by the first, cheap check, by role and by policy, so it fetches no file. Goes red when "quiz" is let through.

**Fix B on this main:** both patches of `slice-patches/letter-alone/` apply unchanged, ledgers exit 0: trees `a08613ee078e` and `56fbb140efd1` on main, `d862c4d7c643` and `10d86d28f84f` on the twelve.

**The long suites** moved to `44403d0d`.

## THE CHAIN ON MAIN `5f52032a5c5c` (23 Dec 2026): superseded by the chain on `06dfdc16`

The integrator said yes to 5C, 5D and 5E (23 Dec 01:10 UTC), so nothing is held any more. Cuts and the preview branch's steps: `slice-patches/restack-5f52032a/`.

| Patch `SOLVER-SUPPORT-…` | Audit | Tree after it | Ledger vs parent | sha256 |
| --- | --- | --- | --- | --- |
| `0-DISTRICT-SWITCH` | same bytes as audited | `f02b88db65f23d6130c2acc708e0edd9e1052b61` | exit 0 | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` |
| `1-RESOLVER` | same bytes as audited | `640160e0d144b95eb16968791b88e6d9e8509fa7` | exit 0 | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` |
| `2-SETUP-CHECK` | same bytes as audited | `f84760bcafeb4f76dfdad5f3941bd9c55f8c89f7` | exit 0 | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` |
| `3A-RECORD` | same bytes as audited | `f3a80f8bd47d20b49ba7fce7f7cc0895025b2710` | exit 0 | `9bf609a7324009aa6e88acb3311c091f83fb0e13099a614a943ed42824f1b843` |
| `3B-CALLER` | same bytes as audited | `5b965fd756ae95dd95d61b2d7fb0d5faf5654a80` | exit 0 | `529557d61f5c0f1e4f377e79a504230c4a1b4c81e839d8504256f67f8fe5a0d7` |
| `4-PREFLIGHT-SETTING` | same bytes as audited | `77257cff6941f98d2502482bc9c0edc5f7f3566e` | exit 0 | `7592316d0772b441eb1755a4bf28c678afc5db48d99425e7214197e053498c94` |
| `1B-V5-QUESTIONS` | same bytes as audited | `8ad6f2540f5570fe3a87c9bf554af4721371fd82` | exit 0 | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` |
| `5A-THE-16-QUESTIONS` | same bytes as audited | `984a60d901bf2aa2206403fb70a162f5ec553f7d` | exit 0 | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` |
| `5B-PANEL` | same bytes as audited | `fa65562972a760ffb048a69ce64b6f2d3af18a2f` | exit 0 | `8a678eb6305f725108b316eaf1ab7e344e0ed762a8fe69640bfe92b42cf71c00` |
| `5C-BUTTON` | **new, to audit two** | `72f8f32b838dab920d7947f4f79ceca0325a2915` | exit 0 | `53b2e6b323a29739316cd98b92b298b2091964486218774a42e29ed8bab2131e` |
| `5D-STUDENT-LESSON` | **new, to audit two** | `f0f3fdd6a7c45b7e320df84e93431e19284a1118` | exit 0 | `65fa8a2611ab6bc241113e84eb40e9d13a7ad6c333ff7cdc05098cf1aeddb522` |
| `5E-PREVIEW` | **new, to audit two** | `aa3bd655c90e8e37c5a31f0f131588da6ee615bd` | exit 0 | `7d828217c2c10e92a6cbfc62aae1f2ca0ecef412ebd88ffc6b20c696e411cb5b` |

Only 5C needed a change of place: its two lines in `vite.config.js` sit beside the new teacher-help switch. Solver tests and those next to them 225 of 225; browser check exit 0, 12 cases; the site as shipped is byte for byte 5A's; first load by content against `5f52032a` 0 / 0 / 0.

**Full gates on the twelve:** queued behind the platform run on the words patch; not started when this was written.

## THE CHAIN ON MAIN `870b3d78159b` (22 Dec 2026): superseded by the chain on `5f52032a`

Cuts: `slice-patches/restack-870b3d78/`. 5C, 5D and 5E are **held** in `slice-patches/wip/held-for-the-integrator-870b3d78/` until the integrator answers. 0 to 5A are byte for byte the files the audit read.

| Patch `SOLVER-SUPPORT-…` | Audit two (`audit-two.md` at `05fe4b71d`, `claude/lane-audit-two`) | Tree after it | Ledger vs parent | sha256 |
| --- | --- | --- | --- | --- |
| `0-DISTRICT-SWITCH` | CONFIRMED | `994d86f5cfef362364e24930a818e25e392e7a16` | exit 0 | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` |
| `1-RESOLVER` | TAKE | `75fbacba4700b718a1e2dae93f8a34090ba77198` | exit 0 | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` |
| `2-SETUP-CHECK` | TAKE | `4ae7b61ccd1c43505471572c741db2cbd52cbae1` | exit 0 | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` |
| `3A-RECORD` | CONFIRMED | `335b31c154acf7c02b2e26547090b1e5d9ed2bf7` | exit 0 | `9bf609a7324009aa6e88acb3311c091f83fb0e13099a614a943ed42824f1b843` |
| `3B-CALLER` | CONFIRMED | `e3bf3d51fb8fe2575eec09cee1ac754c86987d16` | exit 0 | `529557d61f5c0f1e4f377e79a504230c4a1b4c81e839d8504256f67f8fe5a0d7` |
| `4-PREFLIGHT-SETTING` | CONFIRMED | `fad1ba586818e1a3a97e1bdcf41e4b8008175d2e` | exit 0 | `7592316d0772b441eb1755a4bf28c678afc5db48d99425e7214197e053498c94` |
| `1B-V5-QUESTIONS` | TAKE | `6af59816a52bf3ea368c521169a54917103965da` | exit 0 | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` |
| `5A-THE-16-QUESTIONS` | TAKE | `8e958fda6bb47e4dbaa8379f91b7686924afc45c` | exit 0 | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` |
| `5B-PANEL` | TAKE (its page at `6bb4665ea`), on the re-cut before this one; since then one test line the lead ordered | `5a18220843c3ff3e45ff36ce9f2018689bafbc42` | exit 0 | `8a678eb6305f725108b316eaf1ab7e344e0ed762a8fe69640bfe92b42cf71c00` |
| `5C-BUTTON` | **held**, no verdict | `0fdb1c888ad14c8ee0e0f0390d1763049ee936cb` | exit 0 | `e4bf89b146a831062fcecf8003e0497fe9960e4a14842908bc44841a2e109ce4` |
| `5D-STUDENT-LESSON` | **held**, no verdict | `6db965479559e7a9024f2ddce805f006ecdc368e` | exit 0 | `01dd6d634cc01598478c91c7a141a77f1edba5bcd693b39dfd86a5d15e210fef` |
| `5E-PREVIEW` | **held**, no verdict | `34946f2b42a7d7f8b003a524f7fa8b238177967c` | exit 0 | `6ac3a4d3419d114524766541bc6eecf88dc4f5b47e7a064d16f21259f2f00b92` |

The lead: the TAKEs wait on the audit's own full platform run. **Land cut by cut:** squashed into one, the ledger exits 1 until the records are rewritten.

**What changed in 5B:**
1. No word about a result or about help before a move (an equation typed already solved).
2. Tests hold the refusal of equations for the relation board, and that a move is kept for leaving and coming back. Each goes red when its rule is removed.
3. The result is drawn as the board draws it: w = −9 − 16, not `w = -(9)-(16)`.
4. Beyond the audit, and read by it: "This question counts as done with help" shows only while the try being worked is marked. With the audit's change alone it would still have shown on a second try, which is not marked.
5. By the lead's order after the TAKE: a test line holds which board counts as the relation board. Making that check always false, or turning it round, goes red.

**What changed in the held 5C and 5D:** my full platform run on `3c11bfce` ended **exit 1, seven tests red**, all from 5C and 5D, none from the nine cuts: they held the exact words of lines I had rewritten. No test was changed; the code was. 5C now marks the attempt only where a `multiAnswer` question is submitted, the one type the rules admit. The seven pass, and the site as shipped is byte for byte 5A's.

**Full gates** on tree `f4daaa74e242` (all twelve; the final tree `34946f2b42a7` adds that one test line, which passes there), started 22:54 UTC: **every one exit 0**, ended 23:57 UTC. Lint, build, first-load budget; functions manifest 280 = 280, every definition identical; first load +0 raw on all three pages, no file's content differs; platform 22,241 tests, 22,238 pass, 0 fail, 3 skipped; rules 447 of 447; callable boundaries 101 of 101; isolation 5 of 5; challenge-finish 707 of 707.

**First load, by content, names held still, against `870b3d78`, every switch off:** 0 / 0 / 0, no file changed. With the button on (preview only): sign-in 0, each home page +70 bytes gzipped, owed before it could go in the site.

**Browser check** (`node tests/browser/solverSupportNewStudentView.mjs`, in 5E, not in CI): exit 0, 12 cases, phone and laptop.

**For the owner,** on the owner page: should a second try count as done with help while the solved board is still open? Recommended: yes. Built as "no" until he answers.

## THE CHAIN ON MAIN `3c11bfcefb1f` (22 Dec 2026): superseded by the chain on `870b3d78`. The owner answered Q218, so slice 5 is un-parked

**The owner's answer** (about 20:30 UTC, `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`): finish the button for his preview only, the district switch off for every district; 16 questions; the locker-plans and delivery-driver refusals kept.

Cuts are in `slice-patches/restack-3c11bfce/`. 5C, 5D and 5E are **held** in `slice-patches/wip/held-for-the-integrator-3c11bfce/` until the integrator answers (its README has the steps for the preview branch). Every row below is from a fresh checkout of `3c11bfce`: the patch applies (exit 0) and gives the tree it was built as.

| Patch `SOLVER-SUPPORT-…` | Against the audited chain | Tree after it | Ledger vs parent | sha256 |
| --- | --- | --- | --- | --- |
| `0-DISTRICT-SWITCH` | a table row and a note | `eca070dac6595451822d2f6619ea23b586e9adcc` | exit 0 | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` |
| `1-RESOLVER` | rework: imports nothing | `4fe55197bddda08a79717ad8351545c4ef97d230` | exit 0 | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` |
| `2-SETUP-CHECK` | rework: imports nothing | `4b31bf592847ee6e57200118e2ad53522d7bedf5` | exit 0 | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` |
| `3A-RECORD` | no change of code | `d3b79117186635abcf345c64f978a3e652389169` | exit 0 | `9bf609a7324009aa6e88acb3311c091f83fb0e13099a614a943ed42824f1b843` |
| `3B-CALLER` | no change of code | `747dc165f83644e1f58559ec39b627a32715f440` | exit 0 | `529557d61f5c0f1e4f377e79a504230c4a1b4c81e839d8504256f67f8fe5a0d7` |
| `4-PREFLIGHT-SETTING` | no change of code | `fe6913a5a1dfe843e746eaef01062fa3b9586a37` | exit 0 | `7592316d0772b441eb1755a4bf28c678afc5db48d99425e7214197e053498c94` |
| `1B-V5-QUESTIONS` | rework | `e6b434bf2f7cebb8d76e545bf5d29c40a1f85003` | exit 0 | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` |
| `5A-THE-16-QUESTIONS` | new | `9952a7ef893912f205ca1c735b787ab7ad5b7404` | exit 0 | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` |
| `5B-PANEL` | new | `1d8166220a899d8824cbf1655715c608546e8796` | exit 0 | `e35999ab950be6fd80e42c4c659646ec0315efbb271844315d7de7d330491391` |
| `5C-BUTTON` | **held** | `7fcc78d9f97d1a9eae881d3aba3794a5dd60e4fb` | exit 0 | `7e17bab3d44094d3ce2f09ce34b37f34cb83ca09afe6b7bedc7c58d26d64dd13` |
| `5D-STUDENT-LESSON` | **held** | `a2d0673ea48fe9d2e851b1d36165bfb9f8eb384e` | exit 0 | `532f05195884aa9d858819b6ab7b7d7ba24220ea964a9d67dd34ec688ea7da4c` |
| `5E-PREVIEW` | **held** | `e7f17e5023ef41e804c55f1ca66791caf36a284b` | exit 0 | `4e937c35c3b7b702587bfed3d6ee556d3bf9d6b15c5bcdf2dd3ad41d30e8e54c` |

**To audit:** 1, 2, 1B, 5A, 5B, then 5C, 5D, 5E. Cut 0 goes on main without E1 under it; whichever of the two merges second is re-cut.

**"His preview only" is three locks** (`tests/platform/solverSupportButtonGate.test.mjs`, in 5C):
1. The site holds no button. The test builds it with the release's own command and settings and searches every built file, lazy scripts and names included; built with the switch on, the same search finds everything. A second test fails if the switch or its line in `vite.config.js` is changed.
2. The district switch is off for every district.
3. The server drops the mark when the district's switch is off.

The teacher's checkbox (cut 4) has lock 2 only: its code is in the site, drawn for no district. The repository is public, so anyone who takes the preview branch can run the preview, with made-up people; "he alone" is true of the live site, not of the code.

**First load, by content with names held still, against `3c11bfce`, every switch off:** 0 / 0 / 0, no file changed; the build is byte for byte 5A's. With the button on (preview only): sign-in 0, student and teacher home +60 bytes gzipped each. That is owed before the switch could ever be on in the site.

**Found by pressing it in a browser, and fixed:**
- The solver's mark never reached the server: the device's attempt policy drops support keys it does not know. Every attempt would have counted as the student's own. The mark is now put back as the attempt is queued: 5B's `solverSupportMark.js`, and one line in `src/app/student/gradingControls.js`, so **5D is two files, not one line**.
- A wrong answer wiped the solver's board and took the page away from "Not quite". The board now stays.

**Open, not fixed:**
- Work that is never submitted and is closed by the deadline carries no solver mark. It carries no hint mark today either: `App.jsx` sends the checkpoint without what help was used.
- An operation placed but not finished (the board is still asking for its optional simplifying) is not counted as a move.

**Checks:** solver, set-up and gate tests pass at every cut; 43 mutants, 42 caught; the other (the hook chosen without its switch) leaves the built site unchanged, because nothing then reads its answer. `node tests/browser/solverSupportNewStudentView.mjs`: exit 0, 11 cases, phone and laptop, reading what the made-up server stored. It is not in CI (that needs `ciAreas.mjs`). Pictures: `solver-anywhere-design/`.

**Full gates on this chain:** lint, manifest, build, budget and first load exit 0; the platform suite **exit 1**, seven red, all from 5C and 5D (see the section above). The other suites were stopped when the chain was cut again.

**Lines touched in shared files** (on `3c11bfce`, before → after):
- `functions/shared/submissionIngestion.mjs`: 90, 569, 571 (added lines), 847, 936, 949 (changed), 968 (11 added).
- `functions/shared/responseCheckpointFinalizer.mjs`: 25, 385, 386 (added), 427, 473, 484 (changed), 550 (11 added).
- `functions/gradingFunctions.js`: 178, 473, 592, 1149, 3152 (changed); 201, 203, 318, 319, 418, 468, 610, 612, 860, 861, 1016, 1084, 3095 (added).

**With the two neighbours:** on the Recovery lane's cut 1 draft (`f49e159b`) all twelve apply; only the record `gradingFunctions.js.json` needs both sides' rows kept. The blank-submit patches 0001 and 0002 (`b5f822a1`) go onto our chain with no code conflict; their ledger records were left out of that trial. No tests were run on either mix.

## THE CHAIN ON MAIN `53cb8403cfd7` (the lead's word, 22 Dec 16:02 UTC): superseded by the chain on `3c11bfce`

**No patch needed a change:** the seven files cut for `d542afea` apply as they are, cut 4 included.

| # | Patch (`slice-patches/restack-d542afea/`) | Tree after it on `53cb8403` | Ledger vs parent | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `SOLVER-SUPPORT-0-DISTRICT-SWITCH.patch` | `4dc17e8be6703b63e1222fda73777f6a968b5522` | exit 0 | `b4df75ad7f0d8410882d650fc9b7985617051ed13f239964468535625706ba90` |
| 2 | `SOLVER-SUPPORT-1-RESOLVER.patch` | `e8ab48fea4f3b208cd2282983efd69c40c58f3d9` | exit 0 | `79315f30dea50606b5c0b32c0ba1ede3ba106465db285d1f206fa1fe6d28bfb8` |
| 3 | `SOLVER-SUPPORT-2-SETUP-CHECK.patch` | `8e579dc600a7281af3a130aa3db13bbd7507a706` | exit 0 | `97dbc976c4fb7bf8b91c681aa7818154e1bb59de273d7415d5c02905fd348e87` |
| 4 | `SOLVER-SUPPORT-3A-RECORD.patch` | `e61b56e34e0e94fee89f92ea21c7a235e872d3d5` | exit 0 | `ba9a8ba81cf27ede43d25901b297ff8d74a754e7ae3dac53579b887b6de3cab7` |
| 5 | `SOLVER-SUPPORT-3B-CALLER.patch` | `3c74d779256954618dcbc8cb1654d50e8206c9ca` | exit 0 | `f9c97b2a5e2c9fab68ce1ee3e810dfc173bcf2f0d11c2549e80d4a70c4288978` |
| 6 | `SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch` | `70db2bdd62dea7844e1e9149750d0a575492625b` | exit 0 | `7ab09a53346089de9e1c13ba8d9aae8f532a80815e0816d25fe536cb7eb4ab26` |
| 7 | `SOLVER-SUPPORT-1B-V5-QUESTIONS.patch` | `55bf6d29ca5471a225a22a9eaacff4e4fb231a43` | exit 0 | `913fbaf16a385b171e5db139d3e26068c07a735ec9c793677e205248bff87e60` |

**Gates on the final tree there** (16:07 to 17:04 UTC, one at a time, each command's own exit code): **every one exit 0**, table below. (The run on `d542afea`, started 15:13, was stopped at 16:02 when the target moved. Until then: lint, manifest, build, budget, first load, platform 22,188 pass and 0 fail, rules and boundaries all exit 0; isolation and challenge-finish did not run to the end.)

| Gate on `53cb8403` + the seven | Result |
| --- | --- |
| lint; build; first-load budget | exit 0 each; budget within baseline |
| functions manifest | exit 0; 280 = 280, every definition identical |
| first load vs `53cb8403` | exit 0; raw +0 on all three pages, 0 files differ with hashes normalised; gzip −8 / −37 / −44 |
| platform suite | exit 0; 22,191 tests, 22,188 pass, 0 fail, 3 skipped |
| rules | exit 0; 439 of 439 |
| callable boundaries | exit 0; 101 of 101 |
| callable isolation | exit 0; 5 of 5 |
| challenge-finish | exit 0; 682 of 682 |

**Audit:** the lead's audit CONFIRMED all seven on `53cb8403`, cut 4's delta included (message of 17:12 UTC).

**On main `4d3a1e29f206`** (#896, #897), checked at 17:13 UTC, no full re-run by the lead's word: the seven apply in order (`git apply --check` exit 0 each), the ledger check exits 0 for each against its parent, final tree `8e7147471b5203c2268ff244213df7b2f5d1d352`. `writingStandard.test.mjs` on the final tree: exit 0. Trees per cut: `slice-patches/restack-d542afea/ROWS-ON-4d3a1e29.txt`.

## For the student-view-places lane

The earlier instructions here are replaced. What that side takes is `SOLVER-SUPPORT-5D-STUDENT-LESSON.patch`, two files under `src/app/student/`, on top of 5C, once the integrator says who writes it. The steps for the preview are in the README beside it.

## THE CHAIN ON MAIN `d542afea7b2f` (the lead's ruling A, 22 Dec 15:12 UTC): the same files, now used on `53cb8403`

Patches in `slice-patches/restack-d542afea/`. **Only cut 4 is re-cut;** the other six files are byte for byte those of `restack-c874fbe1/`. All seven applied in order to a fresh checkout of `d542afea` give these trees:

| Cut | Tree after it | Ledger vs parent | sha256 of the patch |
| --- | --- | --- | --- |
| 0-DISTRICT-SWITCH | `abf49abba04b6109c71a66b5b48b6ca5507edb98` | exit 0 | `b4df75ad7f0d8410882d650fc9b7985617051ed13f239964468535625706ba90` |
| 1-RESOLVER | `beffb25f38c3b1da76cbfe3ca97f8a8b02bffad2` | exit 0 | `79315f30dea50606b5c0b32c0ba1ede3ba106465db285d1f206fa1fe6d28bfb8` |
| 2-SETUP-CHECK | `4c95f72fe158ac1bad7b61d218a4c738c7931d3f` | exit 0 | `97dbc976c4fb7bf8b91c681aa7818154e1bb59de273d7415d5c02905fd348e87` |
| 3A-RECORD | `76c676b7ea6640c54a76af41d869090859fb0749` | exit 0 | `ba9a8ba81cf27ede43d25901b297ff8d74a754e7ae3dac53579b887b6de3cab7` |
| 3B-CALLER | `10779b70a3c2bc41dadb353d6530b9fe682057f0` | exit 0 | `f9c97b2a5e2c9fab68ce1ee3e810dfc173bcf2f0d11c2549e80d4a70c4288978` |
| 4-PREFLIGHT-SETTING | `c3c13941d9289d0ee96f7b0ae15c86ad06e86b5a` | exit 0 | `7ab09a53346089de9e1c13ba8d9aae8f532a80815e0816d25fe536cb7eb4ab26` |
| 1B-V5-QUESTIONS | `c797af2102bf07f30b9371f6ea4b703cb9b9ed8f` | exit 0 | `913fbaf16a385b171e5db139d3e26068c07a735ec9c793677e205248bff87e60` |

**Cut 4:** `src/` and `tests/` unchanged (patch-id `2f8c3892eea5…` before and after). Its record adds our two rows (`247c3f75`, `e535214e`) to main's four, whose text is untouched; main's last row gains the comma JSON needs before the row after it.

**Gates there:** stopped when the target moved; see the section above.

**Audit:** the lead's audit CONFIRMED all seven cuts on `c874fbe1` (message of 15:42 UTC): product code line for line but for the folded delta in 3a; the `useAnswerFormRules.js` entry in 1b's closing test judged a genuine need. Cut 4's re-cut is read as its own delta.

**Cut 0 and goal evidence E1 CONFLICT** (the lead's correction, 22 Dec 18:14 UTC; it replaces the earlier note here, which named only the pin). The lead's tester lane applied every audited cut together on main `4d3a1e29f206`: cut 0 does not apply after E1. They meet in:
- `functions/shared/districtFeatureGate.mjs`: the `studentGoals` / `solverSupport` lines;
- its record, `districtFeatureGate.mjs.json`;
- the goal-list pin in `districtLaterScreens.test.mjs`, which goes red: E1 adds a fourth name, `getGoalEvidenceReport`, to the three.

**The resolution the tester used:** E1's four-name `studentGoals` list, then our empty `solverSupport` list; both record rows; the pin naming all four. **Whichever merges second is re-cut for the code, the record and the pin.** E1 is not for main before 8 January and this chain waits on the owner, so nothing is cut now. Slice 0's own note gets the same words at its next re-cut. The conflict is the tester's finding; this lane has not re-run it.

## MAIN `d542afea` AND THE NEW STUDENT VIEW (the lead's questions of 22 Dec, 15:07 UTC; answered, nothing re-stacked)

**The seven patches on `d542afea7b2f`** (`git apply --check`, in order): 0, 1, 2, 3a, 3b and 1b exit 0. **4 exits 1**, on one file only: its ledger record `src/components/teacher/LessonPreflightModal.jsx.json`, which #894 now also adds. Its code and tests apply without it, and its text uses none of the renamed words. The join is main's four rows plus our two (`247c3f75`, `e535214e`); tried in scratch: ledger exit 0, tests 17 of 17. To do at the next re-stack.

**What a browser check in the new student view needs.** Read on `d542afea`, then tried in a throwaway tree (the chain + slice 5's source, `?studentView=new`, 390x844 and 1366x768): the button, the panel, Start and the board all work inside the frame, with no page error and no sideways scroll. One prompt, one move-free pass; not a certified check.
1. **Slice 5.** The seven slices draw nothing for a student; the button and the panel are slice 5, parked. Its source applies unchanged on `d542afea` + the seven.
2. **One line in `src/app/student/assignmentWorkspaceView.jsx`** (slice 5 passes `assignmentToolPolicy` where the calculator setting is passed). That folder is held by the build lanes, so they must agree to it or make it. Nothing in `nextView` or `src/app/student/next` changes.
3. **A harness config of ours:** `newStudentView.vite.config.mjs` plus one module swap, the district stand-in for `districtLaterScreens.js` (it exists in slice 5).
4. **A question the resolver admits:** the fixture has none. Seeded from the driver through `window.__mmHarnessStore`: `toolPolicy.solverSupport: true` and a `multiAnswer` A.5A item in Classwork. No fixture edit needed.
5. **`fakeServer.js` passes no `solverSupportDistrictOn`**, so there the attempt is never recorded as supported. One argument, if the preview must show that; the emulator suite already proves it.
6. **What to assert:** the button in Classwork and Practice; none on a DOL, a test or with the setting off; board, Close and Submit reachable above the phone's two bottom bars; the large-text student 910005; both views. Wait a moment after a scripted scroll before a picture.
7. **The owner must look as a student.** A teacher's preview never draws the new view, and it hands the question no course, which our resolver refuses.

## Fixes A and B (both cut): "the variable is isolated" while it is not (main `870b3d78159b`, 23 Dec 2026)

The lead's order of 23 Dec 00:36 UTC. Polish walk row 354 and audit two's row are this fault.

**Seen on main in a browser.** `3w + 9 = 2w − 16`, subtract 2w, subtract 9, each kept as written: the board shows 3w − 2w = −9 − 16 and says "The requested variable is isolated. The equation is solved; further simplification is optional." Submit marks it **right, full credit**. The same with a lesson question, `m3l1-cw-3` (−3x + 14 = 18 − 5x): it ends at (−3x + 5x)/2 = (−14 + 18)/2, "solved", right.

**Corrected 23 Dec:** the words on Solver Race below are wrong. A race has its own marker, which marks these boards wrong; I had asked the lesson's grader.

**It is marking.** `equationIsSolved` (`src/platform/algebra/committedEquationFacts.js`) feeds only the board's words and hint, but it is a cached copy of `isSolvedEquation` (`functions/shared/algebra/algebraAstEngine.mjs`), which the shared grader calls (`gradeEquationObjective`, `functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs`): lesson credit, Solver Race and its auto-submit. The cause is one line under it: `expressionIsVariable` simplifies the side first, so 3w − 2w reads as w. A question that asks for simplified final form takes 3w − 2w = −25 too. "Done with help" does not use it.

**How many can reach it**, by one route (variable terms to one side, numbers off it, divide, each step kept as written), so a lower bound: 13 of the 52 Step Algebra questions in the built-in lessons that open this board, in 4 lessons; the grader marks all 13 right. In Solver Race, both "variable on both sides" kinds; that is from the grader, not pressed in a browser. The path bank: 0 of 3.

**Two fixes, not the same decision:**
- **A. The words only,** marking unchanged: `src/StepByStepAlgebraCore.jsx`, the message after a move (shown and withheld), with a small text-only "stands alone" check beside `equationIsSolved`. For example: "Solved: the left side simplifies to w. Combine the like terms to see w alone." It says what is left without telling a student that accepted work is wrong.
- **B. The rule itself,** the integrator's: `expressionIsVariable` reads the side as written (brackets aside). Then 3w − 2w = −9 − 16 is not finished and Submit waits; w = −9 − 16 stays finished, as the engine's own note wants (x = 21 − 6 is solved). It changes marks, and needs a decision on work already stored.

**What is delivered, 23 Dec: `slice-patches/letter-alone/`, two patches in order, both TAKE (audit two). LAND WHEN NO CLASS IS WORKING AND NOTHING IS DUE THAT NIGHT.** The count above is now 20, not 13. The owner answered the rule (Q254, "Accept 253 and 254"): like terms not combined is not solved, nothing regraded.
1. `LETTER-ALONE-FINISHES` (fix B) changes marks. It also ends the live Solver Race fault audit two found: the board sent rounds the race marked wrong (220 of 516 boards on main, 0 with it).
2. `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE`: what stays true of fix A. Fix A itself is **withdrawn** (audit two: TAKE WITH CHANGES; its full suite had passed).

Owed: the integrator's word on `algebraAstEngine.mjs`, the owner's word on the wider rule, and his yes to the merge by number.

**The nine cuts:** none touches either function. 5B does not rely on it: its result line shows only when the letter stands alone as written.

## Outside hosts: what my browser checks could reach (the lead's question, 23 Dec)

- **The solver's browser check (5E):** every request to another host was refused by the driver itself, on every page. It was **not logged**, and there was no second lock.
- **The scratch pages** for the two equations (fixes A and B), and the earlier probes: **no block at all.** Nothing stood in the way but the session's own network rules. What they attempted is not known.
- **Now:** `solver-anywhere-design/rig/blocked.mjs` goes in front of an unedited driver. Two locks (Chromium's host rules; every request and WebSocket refused and logged), both shown to hold before a page opens, and pages read as online.
- **Run again behind it, 23 Dec 01:44 to 01:50 UTC:** the 12 cases (19,978 local requests, 12 pages) and the equation pages on the joined tree (9,770, 12 pages), all passing. **Outside hosts attempted: none.** Logs beside the rig.
- **The race page,** 23 Dec 02:21 UTC, through the repository's own race driver: `https://apis.google.com/js/api.js`, attempted four times, **refused four times**. No other host.

## Polish notes

Raise only; seen on made-up data in the local harness. Newest at the top.

**The solver walk, 23 Dec: the first 25 rows, worst first.** The twelve cuts on `e9327740ce0d`, their switch on in a local copy only, on the made-up school. Behind the rig of `claude/lane-safari-firefox-walk` (`1e75a77c0`), proved sealed first; its log holds no outside request from these pages. The rig says that log has gaps; the sealed network is the lock. Walked: 1366x768 and 390x844; 200% text; dark mode; keyboard. **Which build (the lead's rule of 06:03 UTC):** every one of these rows was seen on the pages the repository's own browser check serves (`tests/browser/solverSupportNewStudentView.vite.config.mjs`), not on the rig's demo school (`SCHOOL=1` was never used) and not on the preview's own build. No row rests on the school's data or on a stand-in's error or empty state: they are about words, layout, keys and what an attempt records. "On main today" means also seen with the district's switch off, or in a file these cuts do not change. Not walked: the whole solver by keyboard to the end; the owner's preview branch; Safari and Firefox.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **switch on only; mended in 5F.** The solver's "Your equation" box: type an answer above, open the solver, type an equation, press Enter twice | The first Enter jumps to Submit; the second submits the question. A try is spent on a student who meant Start | yes | student | `src/QuestionEngine.jsx:3941` takes Enter from any one-line box in the question; the panel's box is one | the demo lesson, 3(w + 3) = 2(w − 8), answer 99 |
| **switch on only.** Assignment review, step 3 Delivery: tick "Solve it step by step" on Solving Linear Equations (M3 T1 L1) | It can be ticked, but none of that lesson's 37 questions will show the button, and nothing says so. Only 16 built-in questions take it | yes | teacher | `src/components/teacher/SolverSupportSetting.jsx` | that built-in lesson, imported |
| **switch on only.** Tick it, save, open View as Student | The button never appears in a teacher's preview, so a teacher cannot see what they turned on | yes | teacher | `solverSupportCandidate.js` (`executionScope`) | the same lesson; on a question that takes the solver this is read from the code, not walked |
| **on main today.** Any number box in dark mode, empty | The example "-7" is as bright as a typed answer, so an empty box looks answered. The solver's "Simplified expression" box too. In light mode it is grey | yes | student | `src/index.css:208` to `219`; not traced | an empty box beside one with −7 typed: `walk-dark-example-looks-typed.png` |
| **switch on only; mended in 5F.** Open the solver at 200% text, 1366x768 | The equation box opens under the pinned "Your task" card; what the student types is hidden | yes | student | `SolverSupportPanel.jsx` (it scrolls to Start, not to the box) | the demo lesson, 3(w + 3) = 2(w − 8): `walk-large-text-equation-box-hidden.png` |
| **on main today.** Any question at 200% text, 1366x768 | The pinned bars at the top and the bottom leave about a third of the screen for the work. The step solver's equation slides under "Your task" | yes | student | not traced | the step solver, 3w + 9 = 2w − 16 |
| **on main today.** Any question at 200% text on a phone (390x844), scrolled down | The tool bar at the bottom is cut in half by the menu, which wraps to two rows; the end of the question is cut off under the top bar | yes | student | not traced | the same |
| **switch on only.** Submit a second try with the solved board still open | The screen no longer says "done with help", and the try is recorded as the student's own work, with the solved answer still showing | no | student, teacher | built this way until the owner answers the second-try question | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only.** A teacher looks for who used the solver | Nothing on a teacher screen says a question was done with help, though the student is told it counts that way (audit three found it; not walked again) | yes | teacher | a later slice | none |
| **switch on only.** Solve 3w + 9 = 2w − 16, keeping each step as written | The board says "solved" over 3w − 2w = −9 − 16, but the panel shows no result and does not say "done with help". The letter-alone patch settles it | yes | student | `SolverSupportPanel.jsx` (`solverSupportResult`) | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only; mended in 5F.** Press Start on a phone (390x844) | The page does not move: only the + − × ÷ buttons show, and the equation is below the screen | yes | student | `SolverSupportPanel.jsx` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only; mended in 5F.** Press Start with the keyboard | The keyboard's place is lost: a screen reader is back at the page, not on the board. The next Tab does reach the board | no | student | `SolverSupportPanel.jsx` | w + 9 = −16 |
| **on main today.** The step solver by keyboard, after placing a move on both sides | The same loss. The message says to Tab to a term, but from there Tab went to other parts of the page and did not reach one in 20 presses | no | student | `src/StepByStepAlgebraCore.jsx`; the 20 presses were in the solver panel, the lost place on both | w + 9 = −16 |
| **switch on only; mended in 5F.** Close the solver, then open it again | The equation and every move are gone, with no warning; the question still counts as done with help | yes | student | `SolverSupportPanel.jsx` | w + 9 = −16 |
| **switch on only.** Make a move, then look for Undo | Undo in the tool bar stays grey for solver moves. The panel's only way back is Start over. In a lesson's own step solver, Undo works | yes | student | not traced | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only.** Submit a wrong answer with the solver open | "Not quite" is drawn under the solver, a whole board away from the answer box it speaks of | no | student | `src/QuestionEngine.jsx` | 99 |
| **switch on only.** The board's messages in the solver | "cancel them directly — hints are off", while a Hint button sits right below | no | student | `src/StepByStepAlgebraCore.jsx:1686` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver where hints are off | "Cancellation is active directly on the equation." No student would know what to do | yes | student | `src/StepByStepAlgebraCore.jsx:3160` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver, before a move | "Choose an operation. The value field will activate automatically." It reads like a note to a programmer | no | student | `src/StepByStepAlgebraCore.jsx:3280` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver, under the equation | A thick grey line, meant as a balance beam, looks like a stuck scroll bar | no | student | `src/StepByStepAlgebraCore.jsx:3172` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver at 200% text on a phone | "LEFT SIDE" and "RIGHT SIDE" are covered or cut off, and the equation is smaller than the words around it | no | student | not traced | 3w + 9 = 2w − 16 |
| **switch on only.** The solver's box with "w =" typed | "MathMaster could not read what you typed for the right side yet. Enter only the expression for that side, without an equals sign." The box asks for a whole equation | yes | student | `setupCheck.js` passes on the shared message | "3w+9=" |
| **switch on only.** The solver's box with w + 1 = w + 2 | Start is offered for an equation that has no solution | no | student | `setupCheck.js` | w + 1 = w + 2 |
| **switch on only.** The setting's explanation in the assignment review | Seven sentences of small grey print under one tick box, with a blank line's space inside the box | no | teacher | `SolverSupportSetting.jsx` | the same lesson |
| **on main today.** Assignment review, bottom bar | "Back to Creator" is a plain grey browser button beside a styled blue one; clearest in dark mode | yes | teacher | `src/components/teacher/LessonPreflightModal.jsx` (not traced) | the same lesson |
| Step Algebra, (5x − 3x)/2 = (−14 + 18)/2, with the letter-alone patch on, after pressing Simplify (audit two saw it) | The board says to simplify the left side, but Simplify highlights only the right side's fraction; the left side is offered lower down, to type | no | student | `src/platform/algebra/simplify/` (not traced) | a made-up equation |
| Solver Race, a round with the variable on both sides (10x − 9 = 5x − 24), after subtracting 5x | 5x − 5x stays on the right and cannot be crossed out; Simplify does take it | no | student | not known (seen on main; the round writes 5*x) | made-up race rounds |
| A question after a wrong answer (demo student, Classwork, submit a wrong number) | Under "Not quite. You have 2 tries left." it says only "Focus on: w." | yes | student | `src/QuestionEngine.jsx` (not traced) | one number box labelled w |
| The worked solution after the last try | The answer reads "w: -25", not "w = -25" | no | student | not known | the same question |
| A question on a laptop, scrolled down (1366x768) | Page text shows faintly at both sides of the pinned "Your task" card, over grey bands | yes | student | not known | demo school lesson |
| A question on a phone in the new view (`?studentView=new`, 390x844) | Two bars stacked at the bottom, tools and Submit over the places bar, and two at the top: a little over half the screen is left for the work | yes | student | not known | demo school lesson |
| A number answer box (any question) | The example "-7" sits in the box in large type, under a line that already says "For example -7": it can be taken for an answer already typed | yes | student | not known | demo school lesson |
| Pre-Flight, "Tips by section" (teacher, creating an assignment) | "Tips should teach the mathematics, not narrate the interface… tool/workflow-aware tips": a note to the builders, not help | yes | teacher | not known | demo school lesson |
| A DOL question on a phone (new view, 390x844) | "Show progress" sits alone on a row of its own under the back and next buttons | no | student | not known | demo school DOL |
| A question on a phone with accommodations on, when a reminder appears | "Warm-Up is active — start now" covers the question until it is closed | yes | student | not known | demo student with every accommodation |
| The end of a one-question DOL | "You completed all 1 Exit ticket (DOL) question." | yes | student | not known | demo school DOL |
| Ours, not opened: Pre-Flight, "Tools for this assignment" (cut 4) | One checkbox followed by a paragraph of five sentences | no | teacher | `src/components/teacher/LessonPreflightModal.jsx` | demo school lesson |

## THE RE-STACK ON MAIN `c874fbe1` (the lead's word, 22 Dec 13:40 UTC): superseded by the chain on `d542afea`

Base `c874fbe1d87fd1da27a9a654b16f88f609092950`, tree `1fb6268768d277e16d63d7d7aa2ba56172a9791b` (goal setting S1, S1b, S1c merged, switch off). Patches in `slice-patches/restack-c874fbe1/`, one commit each, each on the previous head, each reproducing its tree from a fresh base. Every earlier chain is superseded.

| Cut | Head | Tree | sha256 of the patch |
| --- | --- | --- | --- |
| 0-DISTRICT-SWITCH | `e4709371252e` | `e61a80b5924d7b60854058f957c0745f2ff718b6` | `b4df75ad7f0d8410882d650fc9b7985617051ed13f239964468535625706ba90` |
| 1-RESOLVER | `d742bac1f413` | `cbe1eac82f59553bfcc1fd0180cd44cacb15eaba` | `79315f30dea50606b5c0b32c0ba1ede3ba106465db285d1f206fa1fe6d28bfb8` |
| 2-SETUP-CHECK | `2a1641773fcd` | `5ed2135e8cd52e50fca35e72f99aa0af64fe12de` | `97dbc976c4fb7bf8b91c681aa7818154e1bb59de273d7415d5c02905fd348e87` |
| 3A-RECORD | `02146d648170` | `7efb483ebf8da322be42d65cf134d5d4c46102c9` | `ba9a8ba81cf27ede43d25901b297ff8d74a754e7ae3dac53579b887b6de3cab7` |
| 3B-CALLER | `759cef3710bc` | `c7187a0f2eded358b6845f4af203e55092713f44` | `f9c97b2a5e2c9fab68ce1ee3e810dfc173bcf2f0d11c2549e80d4a70c4288978` |
| 4-PREFLIGHT-SETTING | `5c5e1cf78abf` | `e65a012c4c4b767cc7a0b1b9f6dcb5d3c4c449ae` | `2109eba9b183f351adb4f3a5cb62bd9d0c844fdf55ea5ed0fe4c1e0035fc875e` |
| 1B-V5-QUESTIONS | `028c0676f187` | `4003eac620cb1ce9ef2c63fb0d49d3a8575b047c` | `913fbaf16a385b171e5db139d3e26068c07a735ec9c793677e205248bff87e60` |

**What changed from the d65260fb chain:**
- **0:** joined with goal setting S1. `studentGoals` keeps its three callables and main's ledger row byte for byte; `solverSupport: []` and its row sit beside them. A new pin (`districtLaterScreens.test.mjs`) goes red if the goal list is ever emptied (checked by mutation).
- **3a:** the delta's code line and its row `cef74509` are folded in.
- **3b:** the delta's pins are folded in. The role pin goes red when the role is read from the envelope (checked by mutation).
- **4:** applied as it was; the diff of `src/` and `tests/` has the same patch-id.
- **1b:** the closing test lists `answerForm`, and also the new module `useAnswerFormRules.js`, which the same test checks. Slice 1's own ledger row is kept, where the earlier cut replaced it. The resolver is unchanged.
- **Records:** main filed its merged rows to `on-main/`, so the records of `submissionIngestion.mjs` and `gradingFunctions.js` hold only our rows. No row of main is dropped or changed.

**Ledger, real exit codes, each cut against its parent:** 0 for all seven. Against main: 0 for cuts 0 to 4. **1b against main: exit 1** (1 hunk with no box, 6 rows gone): with slice 1 not on main, `solverSupportPolicy.js` is one new file there, not 1b's hunks. So 1b opens after slice 1 is merged; if the chain were opened as ONE pull request, that file would need one row for the whole new file.

**Gates on the finished stack** (head `028c0676`, 13:42 to 14:38 UTC, one at a time; each command's own exit code): **every one exit 0.**

| Gate | Result |
| --- | --- |
| lint | exit 0 |
| functions manifest vs `c874fbe1` | exit 0; 280 = 280, every definition identical |
| build | exit 0 |
| first-load budget | exit 0; within baseline |
| first load vs `c874fbe1`, byte for byte | exit 0; raw +0 on all three pages, 0 files differ once hashes are normalised; gzip +5 / +22 / +21 (hashes in file names) |
| platform suite | exit 0; 22,189 tests, 22,186 pass, 0 fail, 3 skipped |
| rules | exit 0; 420 of 420 |
| callable boundaries | exit 0; 101 of 101 |
| callable isolation | exit 0; 5 of 5 |
| challenge-finish (holds our emulator tests) | exit 0; 682 of 682 |

The full gates ran once, on the finished stack, as ordered: the cuts in between have their ledger checks only.

**The five delta mutants, all re-run on this base** (the finished stack; both suites green unmutated first: 23 of 23, and 8 of 8 on the emulator; the file restored after): **5 of 5 red.**

| Mutant | Red test | What it printed |
| --- | --- | --- |
| The role read from the envelope as sent | caller test 6 | a flag is stored: actual `true`, expected `undefined` |
| A finished record stamped | caller test 7; record test 22 (source pin) | actual `isMathematicallyIndependent: false`, `solverSupportUsed: true`; expected `true` and no flag. Source pin: 2 stamps, expected 1 |
| The hold carrying the ignored-flag note | emulator test 7 | "nothing is logged for a held item": one `solver-support-flag-ignored`, reason `malformed`, expected `[]` |
| The hold skipped when the flag is present | emulator test 7 | actual `accepted`, expected `needs-review` |
| The role check removed | emulator test 8 | actual `accepted`, expected `needs-review` |

**The lead's rulings (22 Dec, 14:39 UTC):** the lead rebuilt all seven trees and they match. The stack applies unchanged over S1-GOAL-NEEDS-EVIDENCE. Slice 1's row stays in 1b. The chain stays seven cuts, 1b opening after slice 1; no single-row variant. The goal-list pin is kept.

## THE AUDIT ON THE d65260fb CHAIN, AND WHAT IT OWES (lanes lead, 22 Dec, 00:04 to 04:54 UTC; received at 04:58)

**Verdicts:** slices 0, 1, 2, 3a and 4 are TAKE. 3b is TAKE WITH A DELTA. 1b is TAKE WITH ONE CHANGE.
- The audit read 1b's last five commits ((a), (b), (c)) only now. The earlier TAKE was the 14-commit delta 3. (a) and (b) are right; (c) is right for ∝ and wrong for invisible characters after a TeX sign.

**Slice 0's ORDER NOTE, for its row:**
- A district record rewritten by code that knows `solverSupport` stores `solverSupport: false`, and code from before slice 0 then calls that record invalid ("Unknown feature switch").
- So records are rewritten only after the functions carrying slice 0 are deployed, and the functions are not rolled back past slice 0 afterwards.
- Cosmetic, to fix when slice 0 is next touched: `notes/solver-support-slice0.md` still says it was cut on `e281c2f33` + GOALS-0.

**THE S1 TRAP, for the re-stack (goal setting S1 lands first; slice 0 is recut on the main that has it, when the lead says):**
- Slice 0's cut carries the old empty `studentGoals: []` as context. Resolving the conflict by taking slice 0's side whole would UNGATE the three goal callables (`getMyGoal`, `setMyGoal`, `suggestMyGoals`).
- The recut must keep `studentGoals: [the three names]` and add `solverSupport: []`.
- Ledger rows go in key order (`dcc12d8b…` before `f9a22be2…`), and both readiness tests are kept.
- Slice 0 gets a test that pins that `studentGoals`' list is non-empty, so the trap turns a test red.

**For the re-stack, from the audit's trial on main `3df8f1da` (the ledger filing #883 is in):**
- 1, 2 and 4 apply as they are.
- 3a needs its records re-made (`submissionIngestion.mjs.json`; one commit passes through `attemptPolicy.mjs.json`), and so does 3b (`gradingFunctions.js.json`).
- 0 needs `districtFeatureGate.mjs.json` re-made and, with S1 under it, real joins in the gate, `districtReadiness.test.mjs` and the switch table.
- **1b's closing test is red on today's main:** #879 made the answer screen read `answerForm` on a field. List it as unable to carry work (it can only name one of two set forms; the words shown are the platform's own), one line with its reason in the note.

**What was owed, now done** (gates EVERY ONE GREEN, 05:05 to 08:18 UTC; detail after item 3):
1. **SOLVER-SUPPORT-3B-DELTA** on 3b's head `8e5a99f9`: 2 commits, head `8fc3771f`, tree `1bfa81eb2268`, sha256 `55fd7c38e4f0c90eaaef44ea81a64deaf5370aa2c65666e3fbd21d3cb663dc35`.
   - The admission reads the role from the stored question first.
   - Four pins: builder role; emulator technique hold, with nothing logged, for an admitted and a malformed flag; builder finished record; emulator DOL claimed as Classwork.
   - The golden is byte-identical. Mutations 5 of 5 red, each by its own behavioural pin.
   - Ledger: 3a's row `1499a43d` is re-keyed as `cef74509`. `--check` against main and against 3a's parent: exit 0, nothing unboxed, nothing gone. **CORRECTED:** against the delta's own parent (and 3a's head) the check **FAILS, exit 1** ("1 hunks have no box", "1 of this branch's recorded hunks are gone"). My first report said exit 0: my loop expanded `$?` after a `$(git rev-parse …)` in the same `echo`, so it printed git's exit code, not the check's.
   - **The record also DROPPED TWO OF MAIN'S ROWS**, `48600e91…` and `5b108acc…` (#866's technique hold and its import). How: I rewrote the whole record with Python's `json.dump`, which reformats every line. The tool tells the base's rows from the branch's own by exact line text (`splitAtBase`). The reformatted rows no longer matched main's, so the next `--write-pending --prune` took them as this branch's, found them gone, and dropped them.
   - **Rule for the re-stack:** never rewrite a record wholesale. Edit only our own rows' lines in place, and after every `--prune` diff the record's keys against main's: main's rows must all remain.
   - **Corrected (third commit, `1ea12728`, tree `13142faaf5fc`, sha256 `113d11c0…0109`):** the two rows are restored byte for byte and the note is corrected; the code is unchanged.
   - **RULED (lead, 05:15): the delta is NOT A CUT.** In the re-stack, its code line and its row (keyed against 3a's parent) fold into 3a, and its four pins into 3b. The patch stays as the source of code, marked NOT A CUT in FINAL-ROWS.txt.
2. **4 re-stacked** on the delta: head `949cf903`, tree `afaa5f3cfedd`, sha256 `d4ff85cd…6a53`. Its diff is byte-identical, ledger included. Ledger `--check --base 8fc3771f` exit 0.
3. **1b re-stacked, with its one change** (an invisible character read as a space, never removed; the three labels pinned, red without the fix; the row re-keyed `101b7a7f` → `3194d840`): 21 commits, head `9bb03d4a`, tree `07f4b1580d9b`, sha256 `3a7f9f4b8866b8939ee33dc1cc70a2cba7a5b52f8bfcb697730977a69f90c624`.
   - 50 of 50 tests pass; the count is unchanged (19 / 11).
   - Ledger `--check --base 949cf903` exit 0.

**Gates on the changed cuts** (each in its own checkout; first load compared against its parent's build):
- **3B-DELTA:**
  - lint exit 0; platform 22,033 tests, 22,030 pass, 0 fail; build exit 0; budget within baseline; manifest vs `d65260fb` 277 = 277, every definition identical;
  - first load vs 3b: +0 raw, +0 gzip, 0 files differ, on all three;
  - emulators one at a time: rules 414/414, challenge-finish 673/673, callable-boundaries 80/80, callable-isolation 5/5.
- **4:**
  - lint exit 0; platform 22,042 tests, 22,039 pass, 0 fail; build, budget and manifest as above;
  - first load vs the delta: +0 raw, 0 files differ, gzip +1 / +18 / +46 (renamed chunk hashes; byte-for-byte what cut 4 had on the old chain).
- **1b:**
  - lint exit 0; platform 22,072 tests, 22,069 pass, 0 fail; build, budget and manifest as above;
  - first load vs 4: +0 raw, +0 gzip, 0 files differ, on all three.

The patches are in `slice-patches/final-d65260fb/` (`FINAL-ROWS.txt` lists the corrected chain). 0, 1, 2, 3a and 3b are unchanged.

**Plan rulings (04:49 UTC):**
- pr-16: the narrow rule `promptHoldsInequality` is kept in the resolver (18, not 19).
- q13: OPEN, to the integrator for the owner.
Both are recorded in the plan.

## THE PLAN WORK AFTER THE RECUT (the lanes lead's rulings of 17:02 UTC on 21 Dec): ALL FOUR ITEMS DONE (04:58 UTC, 22 Dec)

All four are in `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/after-q91-q92-design-plan.md`.

1. **Story questions.**
   - The 8 are tabled one by one: lesson, id, prompt, what the student writes, what is drawn.
   - Finding: **pr-16 should stay refused.** Its prompt holds the inequality, so typing it with "=" gives the answer. The old item gate refused it for that; the proposal is to keep that narrow rule in the resolver (`promptHoldsInequality`), giving 18, not 19.
   - **q13 (both copies)** is a graph-reading item; whether to keep it is the owner's call.
   - The fate of `solverSupportItem.js` and its tests is stated.
2. **The smaller always-loaded part, measured in scratch:** raw ≤ 0 on all three pages with 0 new first-load files.
   - Variant g is −22 / −22 / +0, only way D's App changing.
   - Variant f is −15, with `testCyclePreflight` +7.
   - QuestionEngine +2.45 KB raw; the entry chunk 21.3 KB, lazy.
   - The scratch diff is under `slice-patches/wip/`; nothing is cut.
3. **The marker traced:**
   - M1's strip is `copyCommon`'s key list (`authoringIntentV5Core.js:241`).
   - A repair that omits the key unmarks the question (`platformOwnedFields.js:43-55`).
   - #862's lesson import rejects extra keys.
   - M4: nothing constrains `toolPolicy`'s keys (`firestore.rules:2132-2139`).
   - M6 is a CLIENT change (`authoringContract.js`), not a callable.
   - No slice touches the integrator's list, except M5 if it needs a new screen id.
4. **The 218 ms traced:** a first Start is 203 ms (after fix 1), a second Start on the same page 73 ms. About 130 ms is first use: half of it is mathjs simplify's first run, and React's first mount is another large share. A warm-up before Start is the design; not built.

## THE FINAL RECUT: ON MAIN `d65260fb4b86` (the lead's word, 22:34 UTC). Built at 22:36; EVERY GATE GREEN at 04:46 UTC on 22 Dec

| Cut | Head | Tree | sha256 | test:platform | Emulator suites (one at a time) |
| --- | --- | --- | --- | --- | --- |
| 0 | `c39fdf15e40b` | `32488f39e6f9` | `13ac3dbe9c40acffbb747988ea5685ad1efcb1f1b069e4133d8170996c2f8493` | 21,961 / 0 fail | |
| 1 | `f397154e8285` | `8d95ac81de62` | `26b657796cda2814e78bb1dcfcdae24b72e0cd75a04e8e5e667bce7d14519d52` | 21,981 / 0 | |
| 2 | `90ca2f51e618` | `cee5169cc05b` | `3ebbe9c701f7e9a1765d3f68626c4e2b26ad0917b24add49b13f292c062ae56d` | 22,007 / 0 | |
| 3a | `ada70f8a3bb7` | `f6560c310062` | `04fb022624dc36b98d9f2b9df55cbfc3dc46976981ad96e9a0d9dda6110053e5` | 22,023 / 0 | rules 414/0; challenge-finish 668/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 3b | `8e5a99f93cc3` | `e15d1c9c4242` | `6b6e3cbc763ee278626c3a779dfd6c0c7c4602eadaabb6acef568f8b5c5ab59c` | 22,028 / 0 | rules 414/0; challenge-finish 671/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 4 | `f2ea4ee3609c` | `d0787938bbb0` | `5db5474252d0546ce2229962b74cbe1d0d92fb0bc2f3ab6ff15bc1bec25e673b` | 22,037 / 0 | |
| 1b | `204575e64aad` | `6e6925883ab5` | `86fce7283667de44ed1834d08d0d30788380637b6bfb7bb02400f5b19f0cc502` | 22,066 / 0 | |

**Every cut:**
- lint 0; build:firebase 0; first-load budget within baseline;
- functions manifest identical to `d65260fb`;
- first load against its parent: raw +0 on all three pages, 0 files differing in content;
- ledger `--check --base <parent's head>` exit 0.

No answer-history failure.

**The worker restart:** the session's worker restarted at about 03:47 UTC, during cut 1b. Its lint had finished (exit 0); its platform suite was re-run from the start at 03:53, followed by the rest of its gates.

**The stray process:** at 00:37 a stray test process of mine was found and killed. It had looped since 08:36 UTC on 21 Dec, from a second-delta mutation run, and wrote nothing. It cost runs a core, not results.

Main moved under the 9899965b chain. In order:
- #868 merged at 16:49 (main `ac744965`, tree identical to `9899965b`'s);
- #867 at 18:05;
- #866 at 19:11 (`ce4c0e42`);
- #862 at 20:32 (`09b0271d`);
- then #874 and #875: main `d65260fb4b86cd62c34f55a128e2282b074ec09a`, tree `36e8cfa94363`. **This is the final base for tonight.**

The 9899965b chain's green gates stand as proof of the code on that base. Functions dependencies were reinstalled for `d65260fb` (`npm ci`; `pdfjs-dist` 4.10.38 is new with #862).

**The chain:** in `slice-patches/final-d65260fb/`; base, head, tree and sha256 for each are in `FINAL-ROWS.txt`. Each patch is on the previous head and reproduces its tree. Heads:
- 0 `c39fdf15`, 1 `f397154e`, 2 `90ca2f51`, 3a `ada70f8a`, 3b `8e5a99f9`, 4 `f2ea4ee3`, 1b `204575e6`.

**Per cut:**
- **1, 2, 3b, 4, 1b** apply unchanged: the same patch-id as the 9899965b chain outside `docs/plans/switch-ledger/`.
- **0:** the code applies plainly. Its added and removed lines are identical; only the context changed under #862. The ledger record `districtFeatureGate.mjs.json` is joined: #862's 5 rows + ours = 6.
- **3a:** the added and removed lines are identical. Three import-line conflicts with #866 (`learningDesignSwitches.mjs` and `testTheAnswerChoices.mjs` imports on the same lines) were resolved by keeping #866's lines, then 3a's. `attemptPolicy.mjs` ends identical to main, as 3a intends. Ledger records joined: `attemptPolicy.mjs.json` is main's own again; `submissionIngestion.mjs.json` holds #866's rows + ours.
- **3b:** `gradingFunctions.js.json` holds main's 3 rows (#864's 2, #866's 1) + our 18.
- **Ledger:** `--check --base <parent's head>` exits 0 for all seven, each in its own checkout.

**Semantics** (the full answers are in the 22:37 message):
- Slice 0's `solverSupport` belongs in `DISTRICT_FEATURES` (it has screens), not #862's `SERVER_ONLY_FEATURES`.
- #866's `listClassTechniqueStages` is off the ingest path.
- #866's technique hold returns before 3a's stamps.
- 3a's byte-for-byte golden holds unchanged (16/16), so the switch-off output equals the new main's.
- Slice 4's files are untouched by main; #866's technique Pre-Flight only reads `toolPolicy.calculator`.

## THE CHAIN TO BE OPENED: ON #868's HEAD `9899965b3f63` (the switch-ledger filing, on main `c451f27e`). Built at 17:01 UTC; EVERY GATE GREEN at 22:31 UTC

| Patch (`slice-patches/chain-9899965b/`) | Commits | Base | Head | Tree | sha256 |
| --- | --- | --- | --- | --- | --- |
| 0 district switch | 3 | `9899965b` | `69f56143` | `1d75b876c561` | `9da68a8c44137624e5ae804a57019afaf1ee7b390c02ceb89b16acaaa287e9e0` |
| 1 resolver | 7 | `69f56143` | `36aa0a2f` | `ce7549a018a2` | `1c3667fc77ef3ecb9b80b3f77ecc88c48a407fb559b541175f3742ee3fda3ef3` |
| 2 set-up check | 11 | `36aa0a2f` | `7e08e080` | `91565e426633` | `9f5bd296df2f831f6aaded64e4f9fd16d0d2cac13fcd91349bf6a3376adbf3d1` |
| 3a record | 9 | `7e08e080` | `a75bb7eb` | `b401b26f75ec` | `de61e4457a7f30f9f9af53a1d51480e6e64dbdf66bc98ba6bd39cd17a25a26c3` |
| 3b caller | 6 | `a75bb7eb` | `70ddc653` | `58e91d5f1f32` | `5e2f4787b9067687288832a6c31579507b065e0f81ffce9479cde8aa57dc4b59` |
| 4 Pre-Flight setting | 3 | `70ddc653` | `33375f3b` | `6adc01484555` | `8c2f1d59de0fc6497b79a0dee757623fff597740f927d974c36ed7f726beabf2` |
| 1b (with (a)(b)(c)) | 19 | `33375f3b` | `b162b99f` | `37e132d8976c` | `785829ae6c9741b053c069163a092f93bc579bd034ab53c4a142dd999763c066` |

**Gates per cut** (lint 0; build:firebase 0; first-load budget within baseline; functions manifest identical to `9899965b`; first load against its parent raw +0 on all three pages with 0 files differing in content; ledger `--check --base <parent's head>` exit 0):

| Cut | test:platform | Emulator suites |
| --- | --- | --- |
| 0 | 21,746 / 0 fail | |
| 1 | 21,766 / 0 | |
| 2 | 21,792 / 0 | |
| 3a | 21,808 / 0 | rules 414/0; challenge-finish 668/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 3b | 21,813 / 0 | rules 414/0; challenge-finish 671/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 4 | 21,822 / 0 | |
| 1b | 21,851 / 0 | |

No answer-history failure in any run.

**Main moved again while the gates ran: `d65260fb`** (seen at 22:31 UTC).
- #868 is merged.
- Also merged: #862 (lesson import), #866, #874, #875 and others.
- On `d65260fb`, slice 0's second commit does not apply plainly. ONE add/add: `docs/plans/switch-ledger/functions/shared/districtFeatureGate.mjs.json`, which main re-added (#862's merge, `2d21d12c`). Joining the rows in key order would settle it, as for `gradingFunctions.js.json`. **Not rebuilt: awaiting the lead's word.**

The lanes lead's 16:16 and 16:45 messages (received at 16:58):
- #865 and #864 (R5-PRE) merged at about 15:50 UTC: main `c451f27ec1bf1a0a81fcde3cc6d143cdc4362b54`.
- Next to land is #868, the switch-ledger filing (branch `claude/pr-switch-ledger-filing`, head `9899965b3f63e39105e57310b94f172ce4555433`).
- The chain on its head is what will be opened. The `f3156b0b` recut stays as the "same change" proof.

**The chain:** 0 → 1 → 2 → 3a → 3b → 4 → 1b (with (a)(b)(c)), each `git am -3` on the previous head. The patches are in `slice-patches/chain-9899965b/`; base, head, tree and sha256 for each are in `CHAIN-ROWS.txt`. Every patch reproduces its tree.

**Code is identical to the `f3156b0b` recut outside `docs/plans/switch-ledger/`, cut by cut.** The same `git patch-id --stable` of `git diff parent head -- . ':!docs/plans/switch-ledger'`, and the same text with line numbers stripped:
- 0 `8ac45ade`, 1 `5b80473a`, 2 `9676fd82`, 3a `0b38b7f3`, 3b `ace632af`, 4 `2f8c3892`, 1b `96f86491`.

**Ledger records against the filing:**
- Of the live records on the old base, only slice 0 modifies any. `districtFeatureGate.mjs.json`, `districtFeatures.mjs.json` and `districtLaterScreens.js.json` were deleted by the filing; slice 0 now ADDS each with only its own rows (1, 1 and 2). `pathToolContracts.mjs.json` is net-unchanged by slice 0.
- 3b's `functions/gradingFunctions.js.json` (which #864 also added) is joined in key order: #864's 2 rows + our 18 = 20.

**Ledger check per cut:** `node scripts/switch-ledger.mjs --check --base <parent's head>`, each run in that cut's own checkout, exits 0 for all seven, with none unboxed, none (e) and none gone.
- The script's default run is the check; `--check` is accepted and ignored.
- `--head` does not switch which ledger files it reads, hence one checkout per cut.

**#864 against 3b:**
- No text overlap in `ingestStudentSubmissions`.
- In behaviour, 3b's district read (caught, so off) runs just before #864's `refuseUnissuedDistrict`. For an unissued caller with claimRequired on, that is one extra read before the refusal; same outcome, nothing written.
- #864's `districtTenancy.mjs` change only adds an export; slice 0's gate is untouched.

## THE OWNER ANSWERED Q91 AND Q92 (recorded by the integrator on the decisions page at about 10:10 UTC; relayed by the lanes lead at 11:07 UTC)

- **The owner's words, as recorded:** "I accept your recommendations to open questions". The lead read the record and did not see him type it.
- **Q91:** story questions ARE admitted to the solver support, with the warning as written. That is 8 more questions; pr-9 and pr-10 stay refused by name. On the byte cost NEITHER way is chosen: the estimate for the smaller always-loaded part comes first.
- **Q92:** yes to the marker design for error-analysis questions. The district switch stays off until the marker exists.
- **Next:** the design-only plan is at `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/after-q91-q92-design-plan.md`. The lead reads it and rules before any build. Slice 5 stays parked.

## SLICE 1b DELTA-3: AUDIT TAKE, NOTHING OWED (lanes lead, 10:45 UTC)

- Tree `caac375e` both ways; the same 11; 16 audit mutations red; first load +0.
- The heading, placeholder, caption, candidate-label, stimulus and label items are all refused. The two wording-only items are still offered (the marker's job, Q92).
- QuestionEngine's own texts (hints, scaffold, attemptFeedback, solutionReview, supportHints) need no rule: they are supports, already recorded as support.
- `sectionTitle` belongs with the marker; that sentence is now in the Q92 note.

## MAIN MOVED AGAIN (lanes lead, 12:33 UTC)

- #857 (Solver Race fixes) merged at 12:30:44 UTC: main `32db78572d2947bcaffb4c42465f97160b7b6a2f`. Since then, main is at `c451f27e` (seen at 16:17 UTC).
- The recut stays on `f3156b0b`. Each cut is checked to apply on `32db7857`.

## THE AUDITED STACK RECUT ON MAIN `f3156b0b` (2026-12-21 16:13 UTC). Rows true against main; NOT a step towards opening

**Main moved** (lanes lead, 10:16 and 10:30 UTC):
- The second release is done; production serves `e281c2f33c48`.
- Between 10:14 and 10:20 UTC, #853, #850, #851, #852, #855, #854, #856, #858 (GOALS-0), #859, #860 and #861 were merged.
- main is `f3156b0b3927023562dc2a7988ade0728235befc`. Both of this stack's old parents (#858 and #850) are on it.
- A failure in pathAnswerHistory or the answer-history reduction and capture tests is no longer the known chance failure. None occurred in any run below.

**The new recipe:** main `f3156b0b` + the patches below, in this order, each `git am` on the previous head. There are NO hand-resolved conflicts. GOALS-0 and #850 are no longer in the recipe (they are on main). The patches are in `slice-patches/recut-f3156b0b/`; the audited patches in `slice-patches/` are untouched.

| Patch | Commits | Base | Head | Tree | sha256 |
| --- | --- | --- | --- | --- | --- |
| `SOLVER-SUPPORT-0-DISTRICT-SWITCH.patch` | 3 | `f3156b0b` (main) | `85cba312` | `ef8247b6f6d3` | `2a3ed35edb6c86e2fe2a4f2748360792d55cd0e817a8ac07a0b573d276be8ade` |
| `SOLVER-SUPPORT-1-RESOLVER.patch` | 7 | `85cba312` | `0097f032` | `1e616dc372d8` | `a6a46755a9acc98d719f3d10e50522f20fa6efe2d14a3ebf990c50ec5098d60d` |
| `SOLVER-SUPPORT-2-SETUP-CHECK.patch` | 11 | `0097f032` | `4f278cbe` | `6a8cd589c127` | `6ec23d14a7d8c17a150863805ac708a5028c7befa2bf6602fb24159c86fdaa41` |
| `SOLVER-SUPPORT-3A-RECORD.patch` | 9 | `4f278cbe` | `a271089e` | `dceada0b9ebb` | `f6bdf9eb8a3455859809309eaf41751940776b019a7fcd9da4897817d7cd0328` |
| `SOLVER-SUPPORT-3B-CALLER.patch` | 6 | `a271089e` | `568ac536` | `8e3bfba95b1e` | `4b2ca50ddd0a07cae713bc6f8ff02247a0c9ac39c6678e3b0fe227ebe3e37752` |
| `SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch` | 3 | `568ac536` | `ba30acaa` | `b54ee7a72ada` | `be92f83c60c6c08a120d86dbc66b06ce303d7677d1a5725b078d95b97fa521b3` |
| `SOLVER-SUPPORT-1B-V5-QUESTIONS.patch` (whole, through delta 3, plus the audit's three small things (a)(b)(c) as 5 commits at the end) | 19 | `ba30acaa` | `549dfa4a` | `84083c642299` | `54a8f9fb90143517159227285b5304fa92288b0a96196ce33738615cf0b9e1c3` (supersedes `3552f89f`, sent at 16:14 without them) |

Full hashes: base, head and tree in `slice-patches/recut-f3156b0b/RECUT-ROWS.txt` (each reproduced by `git am` on a fresh base).

**What changed against each old patch, hunk by hunk.** The comparison is per file, with hunk headers and index lines stripped.
- **Every cut applies unchanged** (the same hunks, line numbers aside, in every file) **except slice 2's notes.**
- **Slice 2** is now cut on slice 1, so the old add/add in `notes/solver-support.md` is gone. Its first notes commit appends slice 2's block (after one blank line) to slice 1's notes file, and its later commit renames that file to `solver-support-slice2.md`, as it always did. The result is the audited result: the old base `9e95cae0` also has no `solver-support.md`, and its `solver-support-slice2.md` holds slice 1's notes too.
- I kept it faithful to what was audited. Separating the two notes files is a docs-only change, if wanted.
- The bases differ, and that is all: slice 0 was on GOALS-0 `b7274281`; slices 1 and 2 were each on `e281c2f3`; 3a and 4 were on slice 0 `d708b75e`; 1b was on `9e95cae0`. All now chain.

**Gates per cut** (each on its own head):

| Cut | lint | test:platform | build:firebase | first-load budget | functions manifest vs main | first load vs its base | ledger (`--base` = its base) | emulator suites |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 21,660 / 0 fail | 0 | within baseline | 272, identical | raw +0, 0 files differ (gzip +1/+11/+27: hash names only) | 4 hunks: (b) 1, (c) 3 | |
| 1 | 0 | 21,680 / 0 | 0 | within | identical | +0, 0 differ | 1 hunk (b) | |
| 2 | 0 | 21,706 / 0 | 0 | within | identical | +0, 0 differ | 1 hunk (b) | |
| 3a | 0 | 21,722 / 0 | 0 | within | identical | +0, 0 differ | 15 hunks (b) | rules 414/0; challenge-finish 667/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 3b | 0 | 21,727 / 0 | 0 | within | identical | +0, 0 differ | 18 hunks (b) | rules 414/0; challenge-finish 670/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 4 | 0 | 21,736 / 0 | 0 | within | identical | +0, 0 differ | 4 hunks (b) | |
| 1b (with (a)(b)(c)) | 0 | 21,765 / 0 | 0 | within | identical | +0, 0 differ | 5 hunks (b) | |

No ledger re-box was needed at any cut.

**1b's three small things (the audit, 10:47 UTC)**, as separate commits at the end of 1b: (a) unreadable; (b) the scan widened; (c) zero-width characters and ∝. Then the notes and a re-box. Mutations: 9 of 9 red. The recount: **still 11, the same list.** Details are in the 1b notes.

**On main `32db7857` (#857)**, with plain `git am` and no three-way: every cut applies cleanly. Head trees: 0 `5dbe2bfd2d6b`, 1 `46ec21bb838c`, 2 `cfe7e022f478`, 3a `b9b00d628920`, 3b `7f236b7bbbf9`, 4 `e57f49b7d37c`, 1b `24b0ace890eb`.
- **#857's files** (`stepAlgebraWorkspaceGrading.mjs`, `MultiRelationAlgebraCore.jsx`, `pathToolContracts.mjs`, `solverRace*.mjs`, `inequalityRepresentationPolicy.mjs`) are reached by **neither the set-up check (15 modules) nor the resolver (9)**, nor by the parked panel's own graph (16).
- The step board the panel mounts (`StepByStepAlgebraCore`, 226 modules, handed in by the host) reaches two of them: `stepAlgebraWorkspaceGrading` and `inequalityRepresentationPolicy`.
- So the differential was re-run on `32db7857` with the stack applied: `checkSolverSetup` over the 5,834 cases is **identical**.

**Neighbours now on main, checked for a semantic clash:**
- **#850** on main is content-identical to `eaa98027` (the commit our old base used).
- Of the new merges, only **#858** (GOALS-0, slice 0's old base) shares files with the stack.
- **#854** touches `QuestionEngine.jsx`. The parked slice 5's `QuestionEngine.jsx` and `assignmentWorkspaceView.jsx` hunks still apply cleanly on the recut head. The only conflict is the add/add in the ledger record file `QuestionEngine.jsx.json`, as before. #854's own change (the worked example played when wanted) shares no state with the solver block.
- **#856** and **#859** change `stepAlgebraEquivalence`, `algebraRelationFoundation` and `typedSubstitution`. Slice 2's set-up check reaches the first two, so I ran a differential: `checkSolverSetup` over every equation-like piece of every built-in prompt and field label, each with each of its letters and with none. 5,834 cases, old base against new: **identical**.
- Neither PR changes any prop the panel hands the step board (`onStateChange`, `onSlip`, `onWorkStepsChange`, `onEquationChange`, `embedded`, `showPrompt`, `hintsAllowed`, `workspaceDifficulty`).
- Slice 4 against FORM-AND-PATH-SHAPE-GUARD: that is not on main; nothing to do.

Slice 5 stays parked. No slice 6. Nothing is opened until the owner answers Q91 and Q92.

## SLICE 1b THIRD DELTA READY FOR AUDIT: SOLVER-SUPPORT-1B-DELTA-3 (2026-12-21 10:38 UTC)

| | |
| --- | --- |
| Delta 3 | `slice-patches/SOLVER-SUPPORT-1B-DELTA-3.patch`, 3 commits on the second delta's head `5ab96851`, sha256 **`a78e91c36f6cbc471dbd3e0a36cdb0cd683ec163aed09e251f18ebcdbe0485e7`** |
| Whole 1b, recut | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 14 commits on `9e95cae0`, sha256 **`fbd15092366892bd568863919eb87d6bafb307eee15fc29f704c7abfcee0e0ea`**. It supersedes `36d20258…a4a6`. Deltas 1 and 2 stay as they are |
| Head / tree | `246de74827a362be75e840d247cb8eae6b792dcb` / **`caac375ec37a5b4c6d1aa7541c79353b1b2eaf06`**, reproduced both ways |
| 1. Heading | `question.heading` (the h2, `MultiAnswerGrader.jsx:547`) goes through the sign test (`drawnTextHoldsEquation`); one present but not a string refuses (`drawnTextNotText`). Kai's item is refused. 0 built-in questions carry a heading |
| 2. Placeholder | `field.placeholder` is read (`answerFormatHints.js:261-262`, drawn at `MultiAnswerGrader.jsx:500` and `:522`). My census: 44 fields in 23 questions (the lead counted 24); none admitted. Also, a field with `options`, `choices` or a `checkpoint` refuses (`fieldDrawsMore`), an empty list included |
| 3 and 5. Graphs and figures | Read WHOLE: every string anywhere inside `graph`, `visual`, `figure` and each candidate graph (its id, label and graph), plus `graphTitle`. That covers caption, curve and point labels, axis labels and units, `equationLatex`, highlight label, Read-aloud texts, and vertex, angle and ray labels. The walk is bounded (depth 12, 5,000 leaves); past either, unknown means no. The 2 admitted questions with a figure and graph pass (neither is among the 11). This corrects my delta-2 note, which said no admitted question carried a figure |
| 4. Signs | Entities are decoded, then NFKC; the relation block U+2241–U+2277, ∼ ∽ ⋚–⋝ ⩵ ⩶ ⩽ ⩾ ꞊; the TeX relation family (`\doteq \sim \simeq \cong \lesssim \coloneqq \ll \not` …); the HTML relation family (`&les; &leqslant; &nlt; &lE; &cong; &colone; &NotEqual;` …). **A run of signs is one sign:** NFKC makes ⩵ "==", and "x == 3", "x = = 3" and "x <= 3" were passing before. A 100 KB text is read in milliseconds |
| 6. The class | Closed by a **source-pinned test**. It enumerates every `question.` / `field.` / candidate property, destructuring included, read by MultiAnswerGrader, QuestionVisual and the 11 modules they hand a question or field to. That set must equal a commented list (each entry RULE, or why it cannot carry work), and each RULE is probed against the resolver. A second pin covers every module the two screen files load. A new drawn property or a new import turns it red (mutation-checked). What it cannot see is stated in the notes: a renamed parameter or computed key inside an already-listed module; and QuestionEngine's own texts outside this screen (hints, scaffold, solutionReview, attemptFeedback, supportHints, sectionTitle), listed as open. The allow-list view, in three lines in the notes: it is the safer long-term shape; it would keep all 11 but drop 2 of the 19 admitted and the `numericTolerance` fields; and every benign new key would have to be added by hand |
| 7. Recount | **Still 11, the same list.** Shape tally unchanged (19 / 296 / 4 / 34); no instanced question refused; `structuralOnListed === 4` over all eight structural reasons |
| Tests / mutations | V5 file: 27 tests (47 with slice 1's), all passing. Mutations **20 of 20 red**: heading not read; graphTitle not read; drawn non-string allowed; placeholder not read; options, choices and checkpoint allowed; graph, visual, figure and candidateGraphs each not walked; walk stops at arrays; no depth bound; no size bound; no NFKC; a run of signs not one sign; the Unicode range cut; the TeX sim, cong and doteq family dropped; the entity list cut back; the screen draws a new question property; the screen draws a new field property; the screen loads a new module |
| Gates on this head | lint 0; ledger 3 hunks, all (b); test:platform **21,680 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against `9e95cae0`: all three pages raw +0, gzip +0, 0 files differ |

Slice 5 stays parked. Its work-in-progress patch is on `5ab96851` and is not rebased (not for audit).

## SLICE 1b SECOND DELTA: AUDIT TAKE WITH ONE CHANGE (lanes lead, 09:54 UTC)

- Both routes give `b5bc707d`; the recount gives the same 11; 15 audit mutations are red; no slow regex; the first load is +0.
- The required change is the third delta above.

## SLICE 5: PARKED, NOT CUT (lanes lead's ruling, 08:31 UTC). For the owner (with Q91) and the integrator

**State, kept as work in progress, NOT a ready patch:**
- `slice-patches/wip/SOLVER-SUPPORT-5-WIRING.WIP-NOT-FOR-AUDIT.patch`: 11 commits on 1b's head `5ab96851`, sha256 `3eb90803…6465`. It holds way (D)'s commit, the wiring, fix 1 (the host hands the panel its step board) and the architecture-guard host entry.
- `slice-patches/wip/SOLVER-SUPPORT-5-OPTION-E.WIP-NOT-FOR-AUDIT.diff`: option (e) as a working-tree diff over that head, measured only, sha256 `34950791…e05b`.
- No gate run is in progress.

**The fact for Q91:** wiring it costs either about 0.5 KB on every first load (a) or about 20 KB on every question open (e).

All numbers are raw / gzip bytes, measured against 1b's head `37d413ac`. The panel code is the same since then; the second 1b delta changes no first-load byte.

| Option | signIn | studentHome | teacherHome | New first-load files | QuestionEngine chunk (lazy; every question open) | Fetched only when the cheap checks pass | Lead's ruling |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (a) everything behind one dynamic import (fix 1 included) | +47 / +19 | +520 / +391 | +571 / +435 | 1 (`questionRuntimePolicy`, split out of `testCyclePreflight`: −7,418 there, +7,494 as its own file) | +1,921 / +412 | `solverSupportEntry` 18,189 / 7,147, plus `assignmentAiService` (already its own chunk) | refused: adds to the first load |
| (b) (a) plus one codeSplitting pin in the build config | +0 / +0 | +386 / +116 | +434 / +149 | 0 (but `algebraAstEngine`, `stepAlgebraEquivalence` and `typedSide` split into new lazy chunks, named in the preload lists) | about +1.9 KB | as (a) | dropped: not zero, and fragile |
| (e) only the district flag behind `import('./services/assignmentAiService.js')`; resolver, set-up check and panel static in QuestionEngine | +0 / +3 | −15 / +27 | −15 / +52 | 0 (way (D)'s −22 in App; +7 in `testCyclePreflight` for one more export; renamed export letters in five importers) | **+19,981 / +6,878** | `assignmentAiService` 3,664 only | the owner's trade |

**Timing (the 100 ms budget).** This was measured on a production build of the harness at 390 px with 4× CPU slowdown, median of 9, before fix 1:
- Start → board: 218 ms.
- A move on the panel's board: 146 ms, against 161 ms for the native step solver's move.
- So there is no regression, but the 100 ms budget is not met by the board itself.
- Fix 1 changes only where the board's code is loaded from (it is already in QuestionEngine), not its rendering. It has not been re-timed.

**Checked, not built:**
- **(ii) The entry's graph outside QuestionEngine's chunk graph** (read from the build's own chunk graph at `e914d7e6`): only the five new modules (`solverSupportPolicy.js`, `setupCheck.js`, `solverSupportItem.js`, `SolverSupportPanel.jsx`, `solverSupportEntry.js`), plus `assignmentAiService.js` and `districtLaterScreens.js` (already their own chunk). Every module that was split (`questionRuntimePolicy`, `algebraAstEngine`, `stepAlgebraEquivalence`, `typedSide`) is ALREADY in QuestionEngine's graph. The bundler splits them anyway because it groups modules by the set of entries that reach them. It does not credit modules the importer has already loaded: its avoidRedundantChunkLoads pass removes chunk loads, not module splits.
- **(i) A smaller always-loaded part under (e)** (only the cheap checks and the button in QuestionEngine; the panel, set-up check and resolver behind the dynamic import; the shared modules handed in by the host):
  - It would avoid the split only if the entry statically reached NO existing module.
  - The resolver (slice 1) imports `questionRuntimePolicy`, `activityPolicies`, `classModel` and `calculatorPolicy`. The set-up check (slice 2) imports `algebraAstEngine`, `typedSide`, `stepAlgebraEquivalence` and the parser modules.
  - Handing those in would mean rewriting slices 1 and 2 (both TAKE) to take their dependencies as arguments. Short of that, the entry still reaches them and they split, as (a) and (b) showed.
  - Estimate: it would reach about +0 on the first load and keep QuestionEngine near +2 KB. The cost is reopening two audited slices and a dependency-injection shape in both.

## SLICE 1b SECOND DELTA READY FOR AUDIT: SOLVER-SUPPORT-1B-DELTA-2 (2026-12-21 09:48 UTC)

| | |
| --- | --- |
| Delta 2 | `slice-patches/SOLVER-SUPPORT-1B-DELTA-2.patch`, 4 commits on the first delta's head `37d413ac`, sha256 **`9666d71adec92b0aaeb0208963fddcd4ec2980f1a844471b6b06bf6cfcada183`** |
| Whole 1b, recut | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 11 commits on `9e95cae0`, sha256 **`36d20258c814da14e8f81d7b90e542905294964b441d552d4e466f416132a4a6`**. It supersedes `31e90592…b49c`. The first delta's patch (`6e815659…3ac3`) stays as it is |
| Head / tree | `5ab968513a61ca9b1ec60f0d991a06c7b675b423` / **`b5bc707d718af488de349b551057224f0767e93d`**, reproduced both ways (`git am` on a fresh `37d413ac`, and on a fresh `9e95cae0`) |
| 1. Stimulus | Any truthy `question.stimulus` refuses, with the reason `carriesStimulus`. It is drawn at `MultiAnswerGrader.jsx:559` (`PathQuestionStimulus`). Tested with steps, a table, panels, `{}`, a string and an array. The audit's "Find the mistake in Maya's work" is now refused. 0 of 1,729 built-in questions carry one |
| 2. Signs | The look-alikes ＝ ﹦ ⩽ ⩾ ≦ ≧ ≈ ≡; the TeX commands `\le \leq \leqq \leqslant \ge \geq \geqq \geqslant \ne \neq \lt \gt \approx \equiv`; and the HTML entities `&lt; &gt; &le; &ge; &ne; &equals;` in any case, with their decimal and hex numeric forms and `&amp;` escaping to any depth. Expression content is any letter or digit in any script (θ, full-width ２) |
| 3. TeX | Each command counts only as a whole word. `\left`, `\leftarrow`, `\leftrightarrow`, `\neg` and `\gets` are not signs, so "3\left(x+1\right)" passes. With a real sign added, it refuses. Both directions are tested |
| 4. Field text | Each of `label`, `prompt` and `id` that is present is read (`MultiAnswerGrader.jsx:57`, `:63`, `:180`) |
| 5. Non-strings | A label, prompt or id that is present but is not a string refuses, with the reason `fieldTextNotText`. Arrays are not joined |
| 6. Over-refusals | "w (w > 0)", "a ≠ 0", "units = cm" and an HTML tag in a label are left failing closed and listed in the notes. None occurs in the built-in lessons |
| 7. Carriers | Each was checked against the render path (`QuestionEngine.jsx:2874` → `MultiAnswerGrader` → `QuestionVisual`). **Drawn, so refused:** `table` (`QuestionVisual.jsx:32`; `displayTable.js:33` reads only `question.table`), `matrices` (`:36`, drawn `:72`–`:83`) → `carriesTable`; `mathDisplay` and `supportingMath` (`:31`, drawn `:47`–`:71`) → `carriesMathDisplay`. **Not drawn, so not refused and listed in the notes:** `tableData`, `tables`, `figure.table` (the figure model never reads it), and a field's own `table`. A source test pins those four. **Open for you:** `figure` itself is drawn (`QuestionVisual.jsx:38`, a geometry drawing) and is not refused. No admitted question carries one, so refusing it would cost nothing |
| 8. Recount | Instanced by the platform's own generator: **still 11, the same list**. The shape tally is unchanged (19 / 296 / 4 / 34). No instanced question is refused by the new rules. The tripwire still pins `structuralOnListed === 4` over every structural reason, so the rules cost none of the 11 |
| Tests / mutations | `solverSupportPolicyV5.test.mjs`: 20 tests (40 with slice 1's), all passing. Mutations, **16 of 16 red**: stimulus check removed; stimulus only with `steps`; look-alikes dropped; entities not decoded; `&amp;` decoded once; numeric entities not decoded; the TeX lookahead removed; `leqq`/`geqq` dropped; only the label read; id not read; non-strings allowed; non-string label read through `String()`; matrices allowed; mathDisplay allowed; supportingMath allowed; ASCII-only content |
| Gates on this head | lint 0; ledger 3 hunks, all (b) (`--base 9e95cae0`); test:platform **21,673 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against `9e95cae0`: all three pages raw +0, gzip +0, 0 files differ |

Slice 5 is rebased on `5ab96851` (11 commits; clean). It is still held for the ruling below, and its row goes only after this delta is taken.

## SLICE 5 FIRST LOAD: RULED (lanes lead, 08:29 UTC)

- (a) and (c) refused.
- (b) was allowed to be tried and measured only. My measurement crossed the ruling: one pin reached +386 / +434 raw with 0 new first-load files. That fails condition 7, so (b) is STOPPED and nothing is cut.
- Option (e) was sent at 08:29 and awaits the lead's ruling.
- The architecture-guard edit is accepted as an intended allow-list edit, provided the mutation (a second unlisted host turns the test red) is shown in the row.

## SLICE 1b FIRST DELTA: AUDIT TAKE WITH ONE CHANGE (lanes lead, 07:49 UTC)

- Both routes give tree `f2eaaf32`; the recount gives the same 11; 13 audit mutations are red; the first load is +0.
- The required change is the second delta above.

## SLICE 5: HELD FOR A RULING ON THE FIRST LOAD (2026-12-21 08:29 UTC). Sent to the lanes lead at 08:27 and 08:29

Slice 5 is rebased on 1b's delta head `37d413ac`. The local branch `build/solver-support-panel-4` (scratch worktree wt8, never pushed) is at head `037d8ca1`.

**What the gates found at `c51bc89e`:**
- lint 0; build:firebase 0; functions manifest identical (272).
- test:platform 21,680 pass, **1 fail**: the architecture guard's list of step-solver hosts. The panel is now added there on purpose, with its comment (`037d8ca1`).
- First load against `37d413ac`: **NOT byte-exact**. studentHome +1,078 raw, teacherHome +1,081, signIn +92, and 2 new files.
- Cause: the bundler (rolldown) gives each module the set of entries that reach it. The new dynamic entry reached the step solver's whole graph through the panel, so shared modules were split out of first-load chunks.

**Fix 1 (`cbe5aa65`).** The host hands the panel its board, as it already does for ShowTheStep (`QuestionEngine.jsx:187`).

**The options, measured.** (b) and (e) were built in scratch only, and nothing in them is committed. Each is raw / gzip, against `37d413ac`.

| Option | studentHome first load | teacherHome first load | signIn | New first-load files | QuestionEngine chunk (lazy) |
| --- | --- | --- | --- | --- | --- |
| (a) fix 1, all behind the dynamic entry | +520 / +391 | +571 / +435 | +47 / +19 | 1 (`questionRuntimePolicy` split out of `testCyclePreflight`) | +1,921 / +412 |
| (b) one codeSplitting pin in the build config (not my territory) | +386 / +116 | +434 / +149 | +0 / +0 | 0 (but `algebraAstEngine`, `stepAlgebraEquivalence` and `typedSide` split instead) | about +1.9 KB |
| (e) only the district flag behind a dynamic import of `assignmentAiService.js`; resolver, set-up check and panel static in QuestionEngine | −15 / +27 | −15 / +52 | +0 / +3 | 0 (way D's −22, +7 in `testCyclePreflight`, renamed exports) | **+19,981 / +6,878, for every student, switch on or off** |

In (a), the entry chunk (fetched only after the cheap checks pass) is 18,189 / 7,147.

**Recommendation:** (e) if "the first load gains zero bytes" binds; otherwise (a).

**The cut is held for the lead's ruling.** The gates are re-running on `037d8ca1`. The diff for (e) is kept at `scratchpad/cfg/variant-e.diff` (scratch only).

## SLICE 1b DELTA READY FOR AUDIT: SOLVER-SUPPORT-1B-DELTA (2026-12-21 07:44 UTC)

| | |
| --- | --- |
| Delta patch | `slice-patches/SOLVER-SUPPORT-1B-DELTA.patch`, 2 commits on 1b's head `48cc6aa6`, sha256 **`6e815659518428b36301b0eb30386ee51288c91e8f947431a19b5a14f3513ac3`** |
| Whole 1b, recut | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 7 commits on `9e95cae0`, sha256 **`31e905921cf29cc3b97957ee2a473f81cc6cfa01c9c9f586ded7a87d755cb49c`**; supersedes `60557052…0edf` |
| Head / tree | `37d413ac79807aa480c7fb6d7bd730f8e8bde925` / **`f2eaaf329ebda506f5e487a319a7af4a25b0e2fb`** (reproduced both ways: the delta by `git am` on a fresh `48cc6aa6`, the whole by `git am` on a fresh `9e95cae0`) |
| 1. Two more by name | `practice|m3l1h-pr-9` ("Parameters") and `practice|m3l1h-pr-10` ("Build an equation"), with the reasons beside them: their equations are in the answer labels |
| 2. Tripwire | Reads the answer-field labels and the prompt; the wording adds "infinitely many", "no solution" and "solution type". It also pins that, on the built-in lessons, the structural rules touch only questions already on the list (q21 by its table, pr-9 and pr-10 by their labels): **they cost none of the 11**. A test only |
| 3. Structural refusals (runtime, fail closed) | `labelHoldsEquation`: a relation sign (`= < > ≤ ≥ ≠ \le \ge \ne`) with a letter or digit on both sides of it, in any answer label (reason `labelHoldsEquation`). Tested both ways: "w =", "x =", "k =", "= x", "The value of x + y", "JK (units)", "Answer", empty and "< 5 >" pass; "4(2x − k) = 8x − 12 has … when k =", "x + 2 < 7 when x is", "y ≥ 3 for", "2x \le 9 when", "a = b" and "1=1" refuse; one equation label among bare ones refuses. A question with a truthy `table` refuses (reason `carriesTable`). No wording heuristics at runtime |
| 4. Hardening | `type` must be exactly the string `multiAnswer` (`' multiAnswer '`, `'multiAnswer '`, `'MultiAnswer'` and `['multiAnswer']` refuse). Any truthy `secure` refuses (`1`, `'yes'`, `'false'`, `{}`, `[]`); falsy passes |
| 5. Base recipe | In the row above: slice 1's block, ONE BLANK LINE, slice 2's block (else tree `77b54938`) |
| 6. Notes for the owner | The key does not follow a copy into another section; of the audit's three constructed OFFERED items, the label rule now stops the label-equation one, and the "which step is wrong" and "who is correct" items still pass unless they carry a table; "Lee got x = 5 for 2x + 3 = 13. What should x be?" still passes, and only the marker closes it; the systems precision (the check accepts one of the item's two-letter equations as given and solves for the chosen letter in terms of the other: usable without substituting, but no answer handed over) |
| 7. Recount after the delta | **Still 11, the same list**: dol5-review q08, q10, q20, q23; the Honors copy's q08, q20, q23; m3l1h-pr-15; m3t2l1h-pr-16; m3t2l2h-pr-15, pr-16. That is 5 single-equation and 6 systems items. Shape tally: admitted 19, notATypedResponse 296, excludedItem 4, role 34 |
| Tests / mutations | `solverSupportPolicyV5.test.mjs`, 13 tests (33 with slice 1's). Mutations 9, all red: label rule removed; table rule removed; label right side only; label left side only; label "=" only; secure only `=== true`; type trimmed and coerced; pr-9 off the list; tripwire wording dropped. The last cannot be isolated: with pr-9 off the list, the label rule refuses it at runtime too |
| Gates on this head | lint 0; ledger 3 hunks, all (b); test:platform **21,666 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against the base: all three pages raw +0, gzip +0, 0 files differ |

## SLICE 1b: AUDIT TAKE WITH ONE CHANGE (lanes lead, 06:25 UTC); the owner's Q91 and Q92 (06:21 UTC)

**The integrator (05:30 UTC):** the reach and the error-analysis gap are with the owner as **Q91 and Q92**. Nothing of slices 0 to 5 is opened before the owner answers. Way (D) and its re-pin are accepted on the lead's conditions.

**The design documents for the owner (design only, each under two pages):**
- Q91: `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/q91-story-items-what-the-check-tells-a-student.md`. What the set-up check would tell a student about their own equation on a story item, sentence by sentence. It never says whether the equation is right; every sentence is verified against the code.
- Q92: `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/q92-error-analysis-marker.md`. A `studentTask: "errorAnalysis"` marker: authoring, the built-in lessons, the lesson builder, AI-built questions, and two choices for an unmarked legacy question (B recommended: the teacher confirms the list in Pre-Flight). The district switch stays off until it exists.

**The audit's counts** were confirmed by its own run: 353 / 34 / 185 / 111 / 23 / 13 / 11 in 5 lessons. Correction: **of the 13, 7 are single-equation and 6 are systems items; of the 11, 5 single and 6 systems** (dol5-review-q10; q23 in both copies; m3t2l1h-pr-16; m3t2l2h-pr-15; pr-16). The notes are corrected.

**The change (built as a delta on `48cc6aa6`, row below):**
- `m3l1h-pr-9` and `pr-10` refused by name (equations in their answer labels);
- the tripwire reads labels, and its wording adds "infinitely many", "no solution" and "solution type";
- structural runtime refusals: an equation or relation in an answer label, and a table;
- hardening: the type exactly `multiAnswer`, and any truthy `secure` refuses;
- the owner's points in the notes;
- the recount re-run: still 11, the same list.

**The base recipe, exactly:** the add/add in `docs/plans/switch-ledger/notes/solver-support.md` is resolved as **slice 1's block, ONE BLANK LINE, slice 2's block**. Without the blank line, the tree is `77b54938`, not `dc6c894e3e0f`.

## SLICE 1b READY FOR AUDIT: SOLVER-SUPPORT-1B-V5-QUESTIONS (2026-12-21 06:16 UTC)

The resolver also reads an assignment's own question shape (Assignment V5), failing closed. This follows the lanes lead's ruling (b) of 05:01 and the rulings of 05:04. Slice 1 is not recut, and its tests are untouched and green.

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 5 commits, sha256 **`60557052330f07a06c9cd4a4404e17c756177d1d58fc729088f7fbb6ec680edf`** |
| Base | **`9e95cae0`, tree `dc6c894e3e0f`** (0 to 4 with GOALS-0, plus #850; how it is built is in the slice 5 section below). This base rather than slice 1's head, because slice 5, which wires 1b, sits on it, and the recount uses slice 2's set-up check |
| Head / tree | `48cc6aa632f1` / **`ae6bbfc8c6d40807db8ea1c76a32d39282014308`** (reproduced by `git am` on a fresh `9e95cae0`) |
| Code | `src/platform/policies/solverSupportPolicy.js` only. A question with a `type` other than the bank's `response` is read in the V5 shape (`isAssignmentV5Question`, `v5SolvingStandardOf`, `v5QuestionRefusal`); the bank's reading is unchanged beside it. It is offered only if all of these hold: a solving standard from `standard` or `alignments` (the shared `SOLVING_SUPPORT_STANDARDS`); `multiAnswer` (`SOLVER_SUPPORT_V5_TYPES`) with every answer field `number` (`SOLVER_SUPPORT_V5_INPUT_PROFILES`; the others dropped, with the reasons in the notes); not secure; its own role Classwork or Practice; its family not on the bank's excluded or not-yet lists; and not on `SOLVER_SUPPORT_V5_REFUSED`. Every other type is refused: an unknown type, an unknown profile, mixed fields, and every solver or workspace type |
| Error analysis | The DOL5 Review q21 item ("Kai … made one error") is refused by name in both copies, keyed by section id + question id (the lesson files carry no lesson id), with the reason beside each. **Tripwire test:** the resolver over all 57 built-in lessons; it fails if an admitted question reads like error analysis (the wording of the bank's excluded families) and is not on the list. The durable fix, an authoring marker, is proposed in the notes and not built |
| The recount | In the notes, per lesson. Built-in lessons: **353** questions with a solving standard (16 lessons, all Algebra I). Refused: role 34, type 185, input profile 111. Admitted by shape: **23**. Of these, 13 hold an equation the set-up check carries and 10 hold none (stories). With q21 (2 copies) refused by name, **11** show the button, in 5 lessons. Against the design's bank numbers (16 / 1 / 4 / 14): the design counted My Math Path's bank, and assignments store the V5 shape. My Math Path and secure exams (`RichQuestionRuntime`) are not wired by slice 5 |
| For the owner (in the notes) | The story items: what admitting them would mean (the set-up check never compares the student's equation with the question or the key, so the student learns nothing from the panel about whether their equation is right), with the 10 items listed. The error-analysis marker proposal. **The risk, stated plainly: a teacher-written or AI-built error-analysis item with these properties would pass**, because those assignments go through the same gates with no marker to refuse on. The 4 systems items kept: the student writes the one equation (the substitution stays theirs) |
| Tests / mutations | `tests/platform/solverSupportPolicyV5.test.mjs`, 10 tests. Mutations: 15 on the V5 reading and 4 on the refused list, all red. The tripwire's real failure mode is red too: with the list emptied, the item leaks and both tests fail |
| Gates on this head | lint 0; ledger 2 hunks, all (b) (loaded by nothing on this base); test:platform **21,663 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against the base: all three pages raw +0, gzip +0, 0 files differ |

## SLICE 5: BUILDING ON WAY (D), and HELD on a finding in the resolver's question gate (2026-12-21 04:59 UTC)

**Base** (for the audit to reproduce): start at `3519ab57` (= `d708b75e` + 3a + 3b). Apply with `git am -3`: `SOLVER-SUPPORT-1-RESOLVER.patch`, then `SOLVER-SUPPORT-2-SETUP-CHECK.patch` (one add/add conflict in `docs/plans/switch-ledger/notes/solver-support.md`, which both slices create; resolved by keeping both sections), then `SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch`, then #850's one commit (`git format-patch -1 eaa98027d24d`). Result: `9e95cae0`, tree **`dc6c894e3e0f`**. The focused solver tests (67) pass on it.

**Commit 1 (way D), done** (branch `build/solver-support-panel`: `829635d0` code and tests, `433a125f` its ledger records; two commits because nothing is amended):
- the screen passes `assignmentToolPolicy={assignment?.toolPolicy}`; QuestionEngine reads the calculator through `assignmentCalculatorModeFrom` (`src/platform/policies/assignmentToolPolicy.js`);
- **byte-exact against the base's build: signIn raw +0 (gzip +1); studentHome raw −22 (gzip −6); teacherHome raw −22 (gzip +10, from hash names); one file differs, `App-HASH.js` 298,243 → 298,221**;
- the five calculator test files pass, 37 of them in the two re-pinned files;
- ledger 5 hunks, all (c).

The two re-pinned assertions, before and after:

| File | Before | After |
| --- | --- | --- |
| `assignmentCalculatorSetting.test.mjs` | `assert.match(engineElement, /assignmentCalculatorMode=\{assignment\?\.toolPolicy\?\.calculator \|\| null\}/);` | `assert.match(engineElement, /assignmentToolPolicy=\{assignment\?\.toolPolicy\}/);` + added `assert.doesNotMatch(engineElement, /assignmentCalculatorMode=/, …)` |
| `assignmentCalculatorSetting.test.mjs` | `assert.match(engine, /^\s*assignmentCalculatorMode = null,$/m, 'QuestionEngine takes the prop');` | `assert.match(engine, /^\s*assignmentCalculatorMode: assignmentCalculatorModeProp = null,$/m, 'QuestionEngine takes the prop');` + added `assert.match(engine, /^\s*assignmentToolPolicy = null,$/m, …)` |
| `graphingCalculatorPromptPreflight.test.mjs` | `assert.match(engine, /assignmentCalculatorMode=\{assignment\?\.toolPolicy\?\.calculator \|\| null\}/);` | `assert.match(engine, /assignmentToolPolicy=\{assignment\?\.toolPolicy\}/);` + added `assert.doesNotMatch(engine, /assignmentCalculatorMode=/, …)` |

The memo assertions (`assignmentCalculatorMode,` in the memo, and its dependency list) are untouched and still hold.

Strictness (condition 1). Each mutation was applied to the base and run against the OLD assertions, then to the head and run against the NEW ones. Every mutation that turns the old red turns the re-pinned assertions alone red:

| Mutation | Old assertions on the base | New re-pinned assertions alone on the head |
| --- | --- | --- |
| the screen passes another value | red | red |
| the screen passes nothing | red | red |
| a non-null default at the screen | red | red |
| a second calculator input at the screen | red | red |
| a non-null default in the engine | red | red |
| the memo stops re-resolving on it | red | red |

Head-only seams, all red with the new tests: both props at the screen; a non-null toolPolicy default; the engine bypassing the helper; the helper reading another key; the old prop winning over the toolPolicy; an empty toolPolicy falling back to the old prop.

The new file `tests/platform/assignmentToolPolicyProp.test.mjs` holds:
- the behaviour test: `resolveCalculatorPolicy` gives the same result for absent, null and `{}` toolPolicy, a toolPolicy with no calculator key, and every stored mode, through both props, over 5 roles and 3 question shapes;
- the precedence (the toolPolicy wins);
- that the Recovery runner's three sites and the harness still pass the old prop.

**The wiring is written (held, committed on the branch as work in progress, not cut):**
- `solverSupportCandidate.js`: the cheap checks (the setting is a plain `true`, the student scope, no assessment context, the role and activity policy Classwork or Practice and not secure, a course);
- `solverSupportEntry.js`, fetched by dynamic `import()` only when they pass; it imports `SOLVER_SUPPORT_STUDENT_OFFERED` from `assignmentAiService.js`, the resolver and the panel;
- `SolverSupportPanel.jsx`: the two sentences first, the set-up, Start, the board at level 5 with no hint and no grading, and the result shown, not copied;
- the flag rides on the attempt's `supportUsage` at the first submitted move (`onWorkStepsChange` with a step, or `onSlip`), keyed to the attempt count;
- `2f(x)` is now refused as function notation in `setupCheck.js`, with its test moved to the notation list.

**THE FINDING (why it is held).** The resolver's question gates (slice 1, accepted) read the path bank's item shape. `solvingStandardOf` reads `assessedConstruct` and `alignmentKeys`. `isTypedResponseQuestion` wants `type` `response` (or none) with `responseFields`. QuestionEngine's assignment questions are the V5 shape: `standard` and `alignments`; types `multiAnswer` (with `answerFields`), `stepAlgebra`, `systemsWorkspace` and others. Measured on all 57 built-in lessons (1,729 questions, through the import, Pre-Flight and `getStoredAssignmentQuestions`, as an assignment holds them): **the resolver finds a solving standard on 3 questions, and 0 pass its typed-response gate. So on every built-in lesson the button would never appear.** Read by the V5 fields, **353** of those questions carry a solving standard (319 in Classwork or Practice). By type: `multiAnswer` 148, `stepAlgebra` 93 (already a solver), `systemsWorkspace` 62, `responseFormats` 14, `system` 10, `figureMatch` 10, `intervalNumberLine` 10, `contextInterpretation` 5, `expressionMeaning` 1. The design's counts (16 / 1 / 4 / 14) came from the bank, where this shape holds; QuestionEngine does not render the bank's `response` type (My Math Path and secure exams do, through `RichQuestionRuntime`).

**Needs the lead's ruling** (slice 1 is accepted, "do not touch"). The resolver would have to read the V5 assignment shape too:
- the standard from `standard` and `alignments`;
- a typed response as `multiAnswer` with an `answerFields` entry whose `inputProfile` is number, expression, equation, set or orderedPair;
- types that are already a solver or a workspace (`stepAlgebra`, `systemsWorkspace`, `system`, `algebra`, …) still refused;
- the excluded and not-carried-yet lists keyed to the V5 family ids as well.

The reach on real assignments, and so what the owner was told, would then need recounting.

## SLICE 5, WAY (D) MEASURED: replace the calculator prop with the whole `toolPolicy` (2026-12-21 04:48 UTC). HELD: condition 2 needs a ruling

The lead's (D): at `assignmentWorkspaceView.jsx:1545`, `assignmentCalculatorMode={assignment?.toolPolicy?.calculator || null}` becomes `assignmentToolPolicy={assignment?.toolPolicy}`, and lazy QuestionEngine derives both values. The prototype (the base `92198d63`, 2 files, +4/−2):
- workspace view: the one line replaced;
- QuestionEngine: it takes `assignmentToolPolicy = null` and still the old prop (renamed inside). `const assignmentCalculatorMode = assignmentToolPolicy ? (assignmentToolPolicy.calculator || null) : assignmentCalculatorModeProp;` gives exactly the old value for an absent, null or empty toolPolicy and for each stored mode.

| Condition | Result |
| --- | --- |
| 1. Hosts and readers | **Hosts:** `assignmentWorkspaceView.jsx:1545` (first load; replaced); `SectionRecoveryRunner.jsx:528`, `:898` and its pinned engine at `:280` (**lazy**, `lazyScreens.js:67`: it keeps the old prop, and the solver is never offered in Recovery); `tests/browser/assignmentGraphingCalculatorMain.jsx:60` (a browser harness, keeps the old prop). **Readers:** QuestionEngine only (`:350`, `:1349`, `:1352`). The resolver's own input `resolveCalculatorPolicy({ assignmentCalculatorMode })` (`calculatorPolicy.js:253`) and the Pre-Flight mirror (`graphingCalculatorPromptPreflight.js:112`) are untouched. QuestionEngine keeps accepting the old prop, because the Recovery runner and the harness pass it, and a host that passes neither gets `null` as today |
| 2. Calculator unchanged; existing calculator tests untouched and green | **Behaviour: unchanged by construction**, and testable as asked. **Tests: two existing calculator tests are source pins of the old line, and turn red** (63 of 65 pass in the five calculator test files): `tests/platform/assignmentCalculatorSetting.test.mjs:251` and `:254`–`:257` ("the student assignment screen forwards…": the regex for the old prop in the workspace element, and the destructured `assignmentCalculatorMode = null,` in QuestionEngine); `tests/platform/graphingCalculatorPromptPreflight.test.mjs:230` ("the mirror holds": the same regex). **(D) cannot keep them untouched:** they pin the text (D) replaces. The edit would be the regexes for the new spelling, plus a pin that QuestionEngine reads only `.calculator` of the toolPolicy for the calculator, so the mirror's guard against a second calculator input stays meaningful |
| 3. First load, byte-exact against slice 4 | **signIn raw +0 (gzip +1); studentHome raw −22 (gzip −23); teacherHome raw −22 (gzip −17). One file differs: `App-HASH.js` 298,243 → 298,221.** Passes (raw ≤ 0) |
| 4. Re-renders | `QuestionEngine` is `memo(lazy(…))` (`lazyScreens.js:25`), so props compare by identity. `assignment` is `activeAssignmentData = activeRuntimeRepair?.assignment`, a `useMemo` on the raw snapshot (`App.jsx:2575`), so its `toolPolicy` is the same object until the assignment snapshot changes. When it changes, `lessonQuestions` (`activeQuestions`, memoised on the same value, `App.jsx:2584`) changes too, so QuestionEngine re-renders then already. **No extra re-render** |
| 5. lessonSupports | Not explored |

**Held for the lead:** conditions 1, 3, 4 and 5 pass. Condition 2 passes for behaviour, but not for "existing tests untouched": two source-pin assertions in two existing calculator tests must be re-pinned. If the lead allows that edit, I build slice 5 on (D). If not, (A) (+58 raw / +18 gzip) goes to the owner as measured.

## SLICE 5: STOPPED ON RULING A, the measured first-load change, for the owner (2026-12-21 04:46 UTC)

The lanes lead's rulings (04:50 UTC by the lead's clock):
- **A (b):** read the setting on the lazy side, with no first-load change, no new read and no new listener; otherwise stop and report the smallest first-load change, in bytes, for the owner.
- **B (a), narrowed:** the student gate is exported from `assignmentAiService.js`, reached by dynamic `import()` only after the cheap checks pass.

**What I found.** Nothing on the lazy side holds the assignment's `toolPolicy`:
- `QuestionEngine` (lazy) receives `assignmentId`, the question, `lessonSupports` and `assignmentCalculatorMode`, never `toolPolicy`.
- No context or module store holds the student's assignments; they live in `App`'s state from the class-assignments listener (`studentAssignmentScope.js`).
- The Firestore SDK's local cache does hold the document, but no code reads it (`getDocFromCache` is used nowhere).

**Measured, byte-exact against slice 4's build** (`flexact.mjs`, the base `92198d63`):

| Way | Change | First load |
| --- | --- | --- |
| (A) **one line in `src/app/student/assignmentWorkspaceView.jsx`** (in the App chunk), after `assignmentCalculatorMode=…` at :1545: `assignmentSolverSupport={assignment?.toolPolicy?.solverSupport === true}` | 1 line | **App chunk only: raw +58, gzip +18** (studentHome and teacherHome; signIn +0). One file's content differs |
| (B) read the cached document on the lazy side (`getDocFromCache(doc(db, 'assignments', id))` in QuestionEngine) | 3 lines in a lazy file | **raw +868 / +863, gzip +153 / +166**, 15 and 19 files differ: the SDK function joins the shared Firestore code, and the minified names shift across the chunks |

So **(A) is the smallest first-load change: +58 raw / +18 gzip in `App-HASH.js`.** Per the ruling it goes to the owner through the integrator; nothing is built on it. The Recovery runner passes nothing (never offered there). Another way would change accepted slices: Pre-Flight could also write the setting into a field the host already passes, such as `lessonSupports`. That would mean recutting 3a and 4, so I have not explored it.

## SLICE 4: AUDIT TAKE, nothing owed (lanes lead, 04:42 UTC; tree `fcb225e7fb4a` reproduced, the lead's checks running). Do not touch that patch.

The audit's facts, recorded; no recut is needed for any of them:
1. The test file has 9 tests (the row is corrected).
2. Merge order: slice 0 with GOALS-0 lands before or with slice 4 (in the row).
3. The ledger join with FORM-AND-PATH-SHAPE-GUARD is in key order, not appended (in the row; my resolution sorted by key).
4. On-then-off leaves `draft.toolPolicy = {}`, so Escape asks before closing, the same as the calculator setter.
5. Locked over a stored `true` saves `true` back. An optional later wording: "(saved on; it has no effect here)".
6. Design page line 153 is punctuated differently from mock-up 14; the code follows the mock-up.

## SLICE 5 (the wiring): DESIGN NOTES ONLY, files listed for the lead before any code (2026-12-21 04:44 UTC)

The lead's go for slice 5 is notes only: the list of files, and whether any is under `functions/` or in the integrator's territory. The lead reads the integrator's page and rule before anything is built.

**Files slice 5 would touch:**

| File | What | First load | Territory |
| --- | --- | --- | --- |
| `src/platform/algebra/solverSupport/SolverSupportPanel.jsx` (new) | The panel: the set-up check (slice 2), then `StepByStepAlgebraCore` or `MultiRelationAlgebraCore` as the router picks; hints off, level 5, no worked example, `onStepGrade` null, no tries spent; the two sentences before the first move; the result line | 0: `lazy()` from QuestionEngine | Mine |
| `src/QuestionEngine.jsx` | Calls the resolver (`solverSupportOffer`, slice 1) with the course from `useRuleCourse()`, which is `ruleCourseFor({ user })` through `CourseRuleContext` exactly as the calculator rule reads it (`QuestionEngine.jsx:1343`). Draws the "Solve it step by step" button by the answer box. Sets `solverSupportUsed: true` in the attempt's `supportUsage` at the panel's first submitted move, once per attempt, through the `supportUsage` that `attemptSupportUsageFrom` already spreads first (`QuestionEngine.jsx:1458`), so `supportUseMemory.js` (first load) is not changed | 0: QuestionEngine is lazy (`QuestionEngineGate.jsx`, `app/lazyScreens.js:25`) | **Not in the integrator's list.** But it is the device side of the record: what it sets is exactly what 3a's admission reads, so I flag it |
| **Open point A:** how the assignment's setting reaches QuestionEngine | QuestionEngine is given `assignmentId`, not `toolPolicy`. Its host for assignments, `src/app/student/assignmentWorkspaceView.jsx:1545`, already passes `assignmentCalculatorMode={assignment?.toolPolicy?.calculator \|\| null}`. A matching prop for the solver setting there is one line, but **that view is imported statically by `App.jsx`: it is in the first load**, so the prop costs some bytes in the App chunk. Options: (a) that one prop, with a ruling on the bytes; (b) pass nothing new: QuestionEngineGate (lazy) reads the setting from the assignment the host already holds, if one can reach it without a first-load change (to be checked); (c) another way the lead prefers. The Recovery runner (`SectionRecoveryRunner.jsx`) passes nothing, so the solver is never offered in Recovery | (a) adds first-load bytes | Mine |
| **Open point B:** the student-side district gate | `laterScreenOn('student.solverSupport')` lives in `districtLaterScreens.js`, whose test allows exactly one importer (`assignmentAiService.js`), because a second importer makes it its own file, and every first load lists the files it may fetch later. Options: (a) export the student gate from `assignmentAiService.js` as slice 4 did, which pulls the teacher's AI service chunk into the student's QuestionEngine graph (later bytes, not first load); (b) a ruling to allow a second importer, if the byte-exact compare shows no first-load change; (c) the lead's choice | 0 if (a) | Mine |
| Tests | `tests/platform/solverSupportPanel.test.mjs` (offer and refusal per condition through QuestionEngine; the flag at the first submitted move only, once, never at open, set-up, Start or close; the panel imports no answer or grading module; the **T7 gate**: the button cannot render unless both builders stamp the record, `withSolverSupportRecord`, pinned by source); browser drivers at 1366 and 390 (mock-ups 11 to 13) and the 100 ms budget at 4x CPU on 390 px | n/a | Mine |

**Not touched:** nothing under `functions/` (3a and 3b already store the flag; `practiceMastery.mjs` is not needed, because the stored `isMathematicallyIndependent: false` already keeps the attempt out of the Recovery gate); no rules or indexes; no `district*` file; nothing in `functions/shared/serverGrading`, `functions/gradingFunctions.js`, `src/platform/grading` or the grader components; `supportUseMemory.js` and `evidenceClassification.js` (first load) unchanged.

**The open points for slice 5 that stand:**
1. `2f(x)` is read as a product (open point 1 of slice 2, above).
2. The exact course id, through `ruleCourseFor`, with a fail-closed test for an old course spelling.
3. A Test Cycle and a secure exam get no solver, end to end.

**Depends on:**
- #850 (no shake for a step that is not a mistake): **open, not merged** (checked 04:44 UTC).
- Slices 0 to 4 on `main`.

## SLICE 4 READY FOR AUDIT: SOLVER-SUPPORT-4-PREFLIGHT-SETTING (2026-12-21 04:03 UTC)

The teacher's switch in Pre-Flight. Cut on `d708b75e` (main `e281c2f33` + GOALS-0 + slice 0), not on 3a/3b.

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch`, 3 commits, sha256 **`e7304e6676c0f22e6a78000ac62aa9bccd159c2214f0d1da85809a8abea2d16a`** |
| Head / tree | `92198d6366adb92a939aff7f651c02a1d576d294` / **`fcb225e7fb4a4d751a9a45a8d794c096113c9ff0`** (reproduced by `git am` on a fresh `d708b75e`) |
| Code | New: `src/components/teacher/SolverSupportSetting.jsx` (94 lines). `LessonPreflightModal.jsx`: **+2 lines, 2 hunks**: `@@ -84,0 +85` the import, and `@@ -1865,0 +1867` the one render line after the Calculator fieldset. `assignmentAiService.js`: **+3 lines, 1 hunk** (`@@ -9,0 +10,3`): `SOLVER_SUPPORT_OFFERED = laterScreenOn('teacher.solverSupport')`, read there so `districtLaterScreens.js` keeps its one importer (its test holds that). The preflight model (`preflightV5Review.js`) and the schema are untouched |
| Default and old assignments | Stored as `toolPolicy.solverSupport: true` only when the teacher turns it on. The schema writes no default, so an assignment saved without it carries no key and reads off; only a plain `true` is on. Turning it off removes the key, except over an assignment stored on, which is saved `false` |
| Lock | Drawn only when the district switch is on (off for every district). Then it is locked (shown, disabled, "(locked off: this assignment has no Classwork or Independent Practice section)", and shown off even over a stored true) unless the assignment has a Classwork or Independent Practice section |
| Switch off = base | **Byte for byte against the base tree** (`d708b75e`, a one-time comparison): the stored V5 (`buildPreflightReviewedAssignmentV5` + `canonicalV5PersistencePatch`) of **all 57 built-in lessons** (`teacher-import-jsons`) by sha256, and the review's **whole server-rendered markup** (`LessonPreflightModal`) for three lessons, one of them the only built-in lesson with no Classwork or Practice section: **all identical**. In the committed tests (same tree, so no lesson edit breaks them): untouched and on-then-off save the same bytes with no key; on adds only the key (calculator choice kept); the review draws nothing of it |
| Recovery warning | Mock-up 14's text, word for word, with "in Independent Practice they do not count toward unlocking Recovery" marked |
| Server | **No server change.** Assignments are saved by the client (Firestore). No callable, rule or function reads or validates `toolPolicy` on save, so nothing to stop for. The record (slice 3) reads only a plain `true`, and applies its own role and secure checks. Functions manifest: 272/272 identical |
| Tests / mutations | `tests/platform/solverSupportPreflight.test.mjs`, **9 tests** (corrected by the audit; the row first said 10); mutations 10/10 red (off stores false, truthy reads on, locked shows a stored on, practice not a role, district gate removed, not disabled, warning reworded, the calculator dropped, the modal forcing it on, the service forcing it on) |
| Gates | lint 0; ledger 4 hunks, all (b) (`--base d708b75e`); test:platform on this head **21,577 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against slice 0: 0 files differ in content, raw +0 on all three pages (gzip +4 / −3 / −10: hash names only) |
| With 3a and 3b | Applies cleanly by `git am -3` on 3b's head `3519ab57` (not tested there) |
| **Merge order** (from the audit) | `laterScreenOn` throws for an unknown key, so slice 4 without slice 0 makes `assignmentAiService.js` throw on import, and with it `AssignmentIntakeBase`, `AssignmentQuestionEditorBase` and `AssignmentAiHealth`. **Slice 0 (with GOALS-0) must land before or with slice 4** |
| Against FORM-AND-PATH-SHAPE-GUARD | Tree `f03d3b0f10ec` reproduced (#852's head `b7edad65c` + that patch, sha256 `221443a2…83f8`). The code applies cleanly, `LessonPreflightModal.jsx` included (both hunks). **One conflict**: `docs/plans/switch-ledger/src/components/teacher/LessonPreflightModal.jsx.json`, which both cuts add. It is resolved by joining the rows **in key order** (not appended): 8 from that cut, 2 from this one, no key shared |

## SLICE 3a: AUDIT TAKE (lanes lead, 01:29 UTC, on sha256 `fd9b2062…b9b9`, tree `bbfb6547e786`). A ready row; do not touch that patch.

The lead's own checks pass: ledger 0 with `--base` at slice 0, lint, build, build:firebase, first load within baseline, platform suite 21,585 passed and 0 failed, rules 414, challenge-finish 667 of 667, callable-boundaries 80, callable-isolation 5.

**The missing-attempt failure is explained and is not this lane's.** The reduction test's job, run with fake clocks, cuts the capture test's record when both run in parallel on one emulator. Pull request #853 closes it (forced reproduction: `main` red 5 of 5, #853 green 5 of 5).

**3b** received (sha256 `5c7a702c…0b6e`, tree `6ca0ef06f258`); it is with the lead's audit as grading code.

## SLICE 4 GO (lanes lead, 02:44 UTC): the teacher's Pre-Flight setting

Base `d708b75e` (main + GOALS-0 + slice 0), not on 3a/3b; say whether it also applies with them. Conditions:
- default false, and old assignments read false;
- locked (shown, not settable) unless the role is Classwork or Practice AND the district switch is on;
- switch off: the Pre-Flight screen and the stored assignment are byte-identical to `main` for every assignment (built-in lessons: stored V5 documents by sha256, and the modal's DOM for a sample);
- the Recovery warning text as designed;
- zero first-load bytes, byte-exact;
- no server function changes (if the server must validate `toolPolicy.solverSupport` on save: STOP and tell the lead).

Collision: `LessonPreflightModal.jsx` and the preflight model are also changed by FORM-AND-PATH-SHAPE-GUARD (`claude/lane-answer-checker-survey`, sha256 `221443a2…83f8`). Keep the diff in those files minimal, list the exact hunks, and try a three-way apply against that cut's tree `f03d3b0f10ec`.

## SLICE 3b READY FOR AUDIT: SOLVER-SUPPORT-3B-CALLER (2026-12-21 02:43 UTC)

The caller, in `functions/gradingFunctions.js` (the integrator's file, go-ahead 20:54 UTC). A patch on 3a's head `062475a9`.

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-3B-CALLER.patch`, 6 commits, sha256 **`5c7a702cfa821691dab15e618711fa0c3890231f1615f3718e7696ae33bb0b6e`** |
| Head / tree | `3519ab57fd204ff04771ec24a80c5041240c7547` / **`6ca0ef06f2586688ca92afd4a221ddedeceb7d9c`** (reproduced by `git am` on a fresh `062475a9`) |
| Code | `gradingFunctions.js` +22/−5, nothing else under `functions/` or `src/`. `ingestStudentSubmissions` and `sweepStudentResponseCheckpoints` read `districtFeatureEnabled("solverSupport", request.auth).catch(() => false)` once per request. The scheduled `finalizeStudentResponseCheckpoints` reads it once per run with no caller, inside `withEachDistrict` (the district is read as the stamp reads it; two districts: every no-argument read is the walked district's, the known issue of the no-argument stamp calls). `ingestOneSubmission` and `finalizeOneResponseCheckpoint` take `solverSupportDistrictOn = false` and hand it only to their builder. An ignored flag is logged once, after the transaction commits: `logger.info("solver-support-flag-ignored", descriptor)`. The descriptor is reset at the top of the transaction body, so a retry logs its own last attempt only |
| (a) switch off = `main` | The switch is off for every district, so the builders store `main`'s documents (3a's golden, 639 scenarios). In the emulator, through the real callers, every flag variant stores its control's documents. Functions manifest against `e281c2f33`: 272/272, every definition identical. `districtWrappedGrading` (41 callables, every caller, the whole database compared) unchanged |
| A refusal found and fixed | The first gate run caught a behaviour change. Reading the switch with `request.auth` made a sign-in naming an unknown district refused (permission-denied) by ingest and the sweep, where `main` answers it; ingest's no-input case also changed from invalid-argument to permission-denied for that student. Now a read the district rules refuse is off, never a refusal of the call. `districtWrappedGrading` passes again, and its earlier failure is the mutation |
| (b) no query clause | The diff adds no `.where(`, `.collection(`, `.doc(` or `.get(` (pinned: no line naming the solver support reads anything). The `studentsOfClassFilter` clause is not in this base; 3b's hunks are the argument pass-through and the log call only |
| (c) the cost of the read | **None.** `districtFeatureEnabled` reads the district profile in memory: 0 Firestore read calls, counted in the emulator by wrapping the read methods. An ingest of one submission makes **6 read calls with the switch off and 6 with it on**. Limit, stated: a read added on both sides would not show in that parity count, so the source test pins the three read lines character for character |
| (d) recovery | `applyWorkspaceDraftRecovery` passes nothing; pinned by a source test, and 3a's golden shows the recovered draft stores `main`'s documents with the switch and the setting on |
| S4 in the emulator | Switch on (the gate's test stand-in), setting on: a Classwork right answer with the plain flag stores exactly `supportUsage.solverSupportUsed: true` and `isMathematicallyIndependent: false` on the grade record beyond its control. On the evidence event it stores exactly those two plus `performance.isMathematicallyIndependent` and the telemetry row. Status, attempts, credit and score are unchanged. Setting off, or a malformed flag: the control's documents, and one log line each with reason (`assignmentOff`, `malformed`), assignment, student, question index, question id and attempt index, never the answer |
| Tests / mutations | `tests/platform/solverSupportCaller.test.mjs` (5) and 3 new emulator tests (6 in the suite). Unit mutations 8/8 red: ingest reads with no auth, ingest does not pass, builder not given, finalizer forced on, no reset, log removed, sweep from the request, recovery passes it. Emulator mutations 3/3 red: switch not passed, log removed, a read behind the switch (8 reads against 6) |
| Gates on this head | lint 0; ledger 18 hunks, all (b) (`--base 062475a9`); test:platform **21,589 pass, 0 fail, 3 skipped**; build:firebase 0; test:rules 414/0; test:challenge-finish **670 pass, 0 fail**; callable-boundaries 80/0; callable-isolation 5/0; manifest 272/272 identical; first load byte-exact against 3a: all three pages raw +0, gzip +0, 0 files differ |

## SLICE 3a READY FOR AUDIT: SOLVER-SUPPORT-3A-RECORD (2026-12-21 00:27 UTC)

The record of an attempt made with the solver as a support. **It stores nothing new today:** no caller passes the district switch until 3b, and the switch is off. Cut on `main` `e281c2f33` + GOALS-0 + slice 0 (`d708b75e`); it does not apply on bare `main`.

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-3A-RECORD.patch`, 9 commits, sha256 **`fd9b2062dea4ef075e3a58e850058909df99f38bf965283adf247eedfa17b9b9`** |
| Head / tree | `062475a992efe6426a06354fb2eb5758fb947945` / **`bbfb6547e7866d6eadcd461e6483414a1c1117a3`** (reproduced by `git am` on a fresh `d708b75e`) |
| Code | `functions/shared/solverSupportRecord.mjs` (new, server-only, imports nothing): `admitSolverSupportFlag`, `withSolverSupportRecord`, `withSolverSupportEvidence`, `solverSupportIgnoredDescriptor`. `submissionIngestion.mjs` and `responseCheckpointFinalizer.mjs`: one admission, one stamp on the stored record, one on the evidence event, and the descriptor in the return. The input `solverSupportDistrictOn` defaults to false. Nothing else under `functions/` or `src/` changes |
| Zero first-load bytes | The first byte-exact compare found +358 raw (attemptPolicy and others) and then +287 (the App chunk, from `attemptEvidenceEvent.mjs`). Both were fixed: `attemptPolicy.mjs`, `attemptEvidenceEvent.mjs`, `practiceMastery.mjs` and every `src/` file are `main`'s text, and the stamps happen in the server-only builders. **Byte-exact against slice 0: signIn, studentHome, teacherHome raw +0, gzip +0, 0 files differ** |
| What an admitted attempt costs (3b on) | The stored `isMathematicallyIndependent: false` already gives mastery 0.75 (`SUPPORTED_CREDIT`), no independent success, not counted for the Recovery gate (`attemptWasIndependent` reads it), and "Supported attempt" for the teacher. Each is tested both ways. The Recovery gate's own key and the device side move to slices 5/6 |
| Golden | 639 scenarios through both builders: 4 roles × 4 assignments × 9 flags × 2 answers × 2 builders, plus a recovered draft per role and flag, plus the recorders. Made on `main` `e281c2f33`. Switch not passed or off: 0 differ. Switch on: exactly the admitted Classwork/Practice, setting-on, not-secure, plain-true scenarios differ, in exactly the listed fields; no score, status, attempt count or credit moves |
| Recovered draft (lead's ask) | Per role and flag, with the switch and the setting on, the stored output equals `main`'s golden. The recovery envelope is pinned as `record: null` with no `supportUsage`. Its mutation is red |
| The in-transit edge | Confirmed by the integrator as a stated, logged consequence: a flag that is not admitted is dropped and the work kept (refusing the submission would lose a student's work). The descriptor names where and why |
| Emulator suite | `tests/integration/solverSupportRecord.test.mjs` (own prefix, class and assignment). Real `ingestStudentSubmissions` (setting off and on) and `sweepStudentResponseCheckpoints`: every flag variant stores its control's documents |
| Tests / mutations | 16 unit tests; all 14 mutations on the record and builder lines red, plus 4 on the evidence stamp |
| Gates on this head | lint exit 0; ledger 15 hunks, all (b) (`--base d708b75e`); test:platform **21,584 pass, 0 fail, 3 skipped**; build:firebase 0; test:rules 414/0; test:challenge-finish **667 pass, 0 fail**; callable-boundaries 80/0; callable-isolation 5/0; functions manifest against `e281c2f33`: 272/272, every definition identical |
| The earlier finish failure | On `15dfaf47` one test failed: `tests/integration/studentAnswerHistoryCapture.test.mjs:191`, "stamping and the switch on: both attempts are kept, the wrong one first, with the district, and the teacher's decision beside them". Assertion `deepEqual` on `record.attempts`: only `[1, false, '7', 'submission']` was found, and `[2, true, '9', 'submission']` was missing. It ran as part of `test:challenge-finish`, where node runs every `tests/integration/*.test.mjs` file in parallel on one emulator; outside it, only my own short unit-test and mutation runs in other worktrees were running, with no emulator (slice 2's suite was waiting for these gates). It passed alone on that head, and it passed in this head's full run. Base runs without 3a (the lead's ask), 2026-12-21 00:52 UTC: on `d708b75e` (main + GOALS-0 + slice 0), the file alone **3/3 green** (4 pass, 0 fail each) and the whole `test:challenge-finish` **3/3 green** (664 pass, 0 fail each). With 3a (`062475a9`): the file alone **3/3 green**, and the full suite once green (667/0). Since the failure it passed in 11 runs (4 of them full): once alone on `15dfaf47`, plus the nine runs above and this head's full gate run. One failure in 12 runs; it was never reproduced, with or without 3a, so it cannot be told apart from a shared-emulator chance failure. 3a's builders store `main`'s documents for that test's envelopes (no flag: the golden's `none` scenarios) |

## SLICE 2: AUDIT TAKE, nothing owed (lanes lead, 23:32 UTC, on sha256 `6ce3fd2f…b44f`, tree `33895445e30d`). Do not touch that patch.

**Open points for slice 5 (the wiring), not a recut now:**
1. **A coefficient before function notation.** `2f(x) = 10` is read as the product 2·f·x. The audit thinks a student most likely means two times f at x, and would refuse a digit-preceded `f`, `g` or `h` applied to a lone letter or number, with the both-readings sentence. Left as built: no bank solving item uses function notation, and the student must first choose x from [f, x]. The lanes lead decides it with the owner's view when slice 5 comes. **The one-line change it would be:** drop `0-9` from the lookbehind of `FUNCTION_NOTATION` in `src/platform/algebra/solverSupport/setupCheck.js`, so `(?<![A-Za-z0-9.\\)])` becomes `(?<![A-Za-z.\\)])`. The test case `'y=2f(x)'` then moves from the products list to the notation list.
2. **Wording nit.** A bare `sqrt x = 3` gets the sentence that names sin and log. When the file is next touched, a bare root gets its own first half (for example "The solver can't solve when a letter is under a root written as sqrt.").

## SLICE 3b: GO-AHEAD RECEIVED (integrator, its lead page 20:54 UTC; relayed by the lanes lead 21:49 UTC)

YES: I cut it, in `functions/gradingFunctions.js`, as its own small patch on top of 3a, audited by the lanes lead. The integrator's conditions, each to be proved in the row:
- (a) with `solverSupport` off for the district, every path stores and answers exactly what `main` does (a golden per function; the functions manifest stays at 272);
- (b) it adds NO query clause. The calculator-techniques lane pins that file's one `where(...studentsOfClassFilter(classId))` call site, so expect one recut on whichever merges second. 3b's diff is the argument pass-through and the log call only;
- (c) the delivery states the cost of the `districtFeatureEnabled` read per request, counted in the emulator test;
- (d) `applyWorkspaceDraftRecovery` passes nothing, pinned by a test.

The lanes lead adds:
- emulator S4 (admitted) lands with 3b;
- the ignored-flag log line carries assignment, student, question, attempt index and the failed condition, and no answer text;
- the scheduled paths read the district as the stamp does, with the one sentence on two districts.

Order: the slice 2 row, then the 3a row, then 3b on 3a's head.

**Built** on the new 3a head (branch `build/solver-support-caller-2`, `524149b0`): 21 lines added and 5 removed in `gradingFunctions.js`; `tests/platform/solverSupportCaller.test.mjs` (5 tests); emulator S4, the log line and the read count added to `tests/integration/solverSupportRecord.test.mjs`. All 8 mutations red; ledger 18 hunks, (b). Gates follow 3a's; the row follows.

## SLICE 2 RE-CUT FOR THE SECOND AUDIT DELTA: SOLVER-SUPPORT-2-SETUP-CHECK (2026-12-20 23:29 UTC)

Audit on `51f0e0b2`: TAKE WITH ONE CHANGE. The lanes lead narrowed its own function-notation ruling (20:18 UTC). Made as new commits on `b9845795e9d0` (no rebase). **Supersedes `7148df88…e6ff736`.**

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-2-SETUP-CHECK.patch`, 11 commits, sha256 **`6ce3fd2f627051a0378ab3bc9e4164049cad7a066d4968474f4fa5d1ccf2b44f`** |
| Head / tree | `35cfde7e7781bde9c0675e3135b79e95f1d73f79` / **`33895445e30dbf41d4c88459d3cd438f32afe616`** (reproduced by `git am` on a fresh `e281c2f33`) |
| 1. Function notation narrowed | Only `f`, `g` or `h` applied to a bracket holding one letter or one number, and not preceded by a letter, a digit, `.`, `)` or `\`. Every other letter(letter) or letter(number) is a product. Ready or choose: `A = l(w)` (equation `A = l*(w)`), `d = r(t)`, `y = m(x) + b`, `y = a(2)`, `y = x(3)`, `y = a(b)`, `y = m (x)`, `y = m\left(x\right)`. Products: `af(x)`, `2f(x)`, `2.f(x)`, `(2)f(x)`, `(a)g(t)`. Still notation: `f(x)`, `g (2)`, `3+h(t)`, `f\left(x\right)` |
| 2. Its sentence | "If you mean f times x, write f*x. If f(x) is function notation, write the expression it stands for in place of f(x): the solver can't read function notation." It uses the letters typed, and no value |
| 3. Bare runs | When the match is a bare run (no backslash, no bracket), the sentence adds: "If sinx means letters multiplied, put * between them: s*i*n*x." It names the whole run typed and uses `*`. `\sin x`, `sin(x)`, `\log(x)`, `sin{x}` and `\ln x` keep the plain sentence |
| 4. sqrt, cbrt, abs | Bare only: `sqrtx`, `absx`, `cbrtx`, `sqrt x`, `abs x`, `3sqrt2x`, `cbrt8` are refused as `inFunction` with no letters offered. `\sqrt{x}` and `sqrt(x)` stay `underRoot`, `\sqrt{2}x = 4` stays READY, and `\sqrt x` stays unreadable as before |
| 5. Converted once | The notation check reads the same converted texts as the tree. The test pins one `latexToExpression(` call site (a timing test flakes under load), and putting back the second conversion turns it red. On `"f" + 50,000 spaces + "(x) = 1"`, the check now costs about one conversion (1.16 s against 1.03 s for the bare conversion, measured under load). `latexToExpression` is unchanged |
| 6. Middle dot | U+00B7 is read as `*` in this reader only: `2·x = 6` gives the equation `2*x = 6` |
| Tests | 27 (was 20), all pass |
| Mutations | All 18 on new lines red (notation letter set, the three lookbehind classes, both sentence halves, the hint, `*` vs `·`, the bracket and command exclusions, the whole run, each of sqrt/cbrt/abs, the backslash lookbehind, the bracket lookahead, the bare-root use, the middle dot, the second conversion). One control on a pre-existing line survives (the `COMMAND_FUNCTIONS` replace) |
| lint | `npm run lint` exit 0 |
| ledger | exit 0, 1 hunk, (b) loaded by nothing |
| test:platform | on this head: exit 0, **21,586 pass, 0 fail, 3 skipped** |
| build / first load | `build:firebase` exit 0. Byte-exact against `e281c2f33`: signIn, studentHome and teacherHome raw +0, gzip +0, 0 files differ |

## SLICE 3b PLAN (the caller, `functions/gradingFunctions.js`: the integrator's file; NOT written until its go-ahead) (2026-12-20 20:17 UTC)

3a is built and stores nothing new, whatever a device sends: the input `solverSupportDistrictOn` defaults to false, and no caller passes it (a test in 3a holds that no backend file names it). 3b is the few lines that pass it, plus the log line. **With `solverSupport` off for every district (today), 3a + 3b store exactly what `main` stores**: the switch is read as false, and the goldens prove it.

The paths that store through the two builders, read on `main` `e281c2f33`:

| Function | Path | 3b's change, exactly |
| --- | --- | --- |
| `ingestStudentSubmissions` (:1081) | `ingestOneSubmission` (:592) → `ingestion.buildIngestedAttempt` (:846) | Read once per request, at :1081: `const solverSupportDistrictOn = districtFeatureEnabled("solverSupport", request.auth);` (`districtFeatureEnabled` is already imported, :92). Pass it in the call at :1147. `ingestOneSubmission` gains the argument `solverSupportDistrictOn = false` and passes it to `buildIngestedAttempt`. After the build, and only when present: `if (built.solverSupportIgnored) logger.info("solver-support-flag-ignored", built.solverSupportIgnored);` |
| `applyWorkspaceDraftRecovery` (:3572) | `ingestOneSubmission` (:3727) | **Passes nothing, so false.** Recovered drafts never admit a flag, and the work is stored as today. Recovery is not one of the two roles, and the draft is the device's own copy |
| `finalizeStudentResponseCheckpoints` (:422, scheduled) | `finalizeOneResponseCheckpoint` (:178) → `buildCheckpointFinalization` (:310) | `finalizeOneResponseCheckpoint` gains `solverSupportDistrictOn = false`, passes it to the builder, and logs the descriptor as above. The caller at :472 passes `districtFeatureEnabled("solverSupport")`: no caller here, so the district is read as the stamp reads it |
| `sweepStudentResponseCheckpoints` (:3089) | `finalizeOneResponseCheckpoint` (:3149) | Passes `districtFeatureEnabled("solverSupport", request.auth)`: the teacher's district |
| `expediteCheckpointsOnSectionClose` (:519) | only sets `candidateFinalizeAt`; the scheduled finalize stores | none |
| `advanceSectionRecovery` (:1240) | reads stored practice evidence (`attemptWasIndependent`) | none (3a already counts the key) |

**Two districts with request-district off (one sentence, not a fix):** every no-argument read, which includes the scheduled finalize, reads the CURRENT district's switch. A second district's checkpoint would be admitted or refused by the current district's switch, until requests carry their district. That is the known issue of the 98 no-argument stamp calls.

**Emulator S4 in 3b:** the same suite with the switch set through `districtFeatureGate`'s test switches (`switchesForTest`) and the assignment's setting on. A Classwork or Practice attempt with a plain flag stores exactly the listed fields beyond its control: `supportUsage.solverSupportUsed: true`, `isMathematicallyIndependent: false`, and on the evidence event the telemetry row. Dol, test and secure assignments still store the control's documents and log the reason.

**S5 / S6 as built in 3a.**
- **S5:** a malformed flag (`"true"`, `1`, an object, `false`, `null`) is treated as ABSENT: removed, with reason `malformed`. A flag on an attempt the server grades wrong is the plain flag: admitted only under the four conditions, and with 3a never. Sent twice is the same as once. Never a crash, never a partial write: the emulator suite sends each variant through the real ingest twice and through the sweep, and compares every document.
- **A flag "on the wrong question id":** the flag rides on its own envelope, so it applies only to the question that envelope names. An envelope whose question id does not match the server's question is refused by the existing ingestion check before any record is built (`submissionIngestion.mjs:179-180`), with or without a flag.
- **S6** (a flag on an assignment in another district's class): moot while request-district is off. The caller's district is the one district, and there is no second district's class to send from.

## NOTE FOR SLICE 5 (the wiring), from the slice 1 audit (2026-12-20 20:17 UTC)

The resolver's course gate wants the exact course id. The caller must pass the class's course the way the calculator path already does (`ruleCourseFor`, `functions/shared/courseCalculatorRule.mjs`). A class whose stored course is an old spelling then fails closed: no solver. Slice 5 has one test for it. Also carried: the Test Cycle warning (refused only through its secure mode and role; an end-to-end test that a Test Cycle and a secure exam get no solver).

**Times:** the times in this file's rows come from `date -u` and are right. The times I typed by hand into my messages at 19:40, 20:28 and 21:00 were wrong, about an hour ahead. From now on every message time comes from `date -u`.

## SLICE 2 RE-CUT FOR THE AUDIT DELTA: SOLVER-SUPPORT-2-SETUP-CHECK (2026-12-20 20:15 UTC)

**Re-cut at 2026-12-20 20:17 UTC for one notes line** (what a student reads for `cost`; documents only): sha256 **`7148df88795c562300d7dd16ef3e1c69cb12cc6e69effeadfa9249785e6ff736`**, head `b9845795e9d0`, tree **`3dd79a908f8d21287592f327b8539c42a38c657b`**, ledger 0. This supersedes `51f0e0b2…a231` below.

Audit: TAKE WITH ONE CHANGE, plus one ruled in, on sha256 `de05d99e…ea77`. Made as new commits on `a6cc098d7336` and the notes commit `f83ef485` (no rebase).

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-2-SETUP-CHECK.patch`, 8 commits, sha256 **`51f0e0b29f8bd05ab43b02be9bd4c0c9e24eba4ec57ac08dc2682f7b8608a231`** |
| Head / tree | `531447a921264fd08bf725e75381e793b44a9217` / **`a59ef265ee4f292088859b8f4f6f4c14bb1d55fc`** (reproduced by `git am` on a fresh `e281c2f33`) |
| 1. Functions without brackets (owed) | A function name standing as a function is read **before** the letters are split, and refused as `inFunction`. That covers the command (`\sin`, `\log`…) and the bare name before a space, a letter, a digit, a brace, a bracket or a backslash. Cases refused with no letters offered: `\sin x = 1`, `\log x = 2`, `\ln x = 1`, `\cos x + 2x = 1`, `2\sin x = 1`, `\tan x = x`, `sin x = 1`, `\sin(x) = 1`, `\log(x) = 2`, `lnx = 2`. **Letters plainly meant as letters stay letters:** `s·i·n·x = 1` written with signs, and `s i n x = 1` with spaces, are READY. **The price, stated:** `cost = 5n` (c·o·s·t typed as one run) is refused. Its sentence names no letter ("…an equation with a function such as sin or log in it yet"), because the word is found before any letter is read |
| 2. Function notation (ruled in) | A single letter applied directly to a bracket that holds one letter or one number is refused as `functionNotation`, naming it: "Write the expression that f(x) stands for in place of f(x): the solver can't read function notation." Refused: `f(x) = 11`, `h(x) = 3x`, `g(t) = 5`, `f(2) = 2x`, `f\left(x\right) = 11`. Still products: `2(x)`, `a(x+1)`, `(x)(3)`, `2a(b+1)`, `\pi(5)^{2}h` |
| 3. Sentences | `\leqslant`, `\geqslant`, `⩽`, `⩾`, `≦` and `≧` are now refused as `inequality`. `x^{1/2}` and `x^{\frac{1}{2}}` are refused as `underRoot`: any power strictly between 0 and 1, read by evaluating a letter-free exponent. `x^{-1}` is refused as `inDenominator` (any negative power). `x^{2-1}` stays READY |
| Tests | 20 (was 17): 3 new tests hold every case above, both ways |
| Mutations | All 6 new rules red when removed: the function word, function notation, a negative power, a fractional power, `\leqslant`-type commands, and the slanted signs |
| lint | exit 0, no finding in the slice's files (one unneeded `\[` escape in the function-word class was removed in the last code commit; same pattern) |
| ledger | exit 0, 1 hunk, (b) |
| test:platform | on `94065981` (this head minus the escape fix and its re-box): exit 0, **21,583 tests, 21,580 pass, 0 fail, 3 skipped**. On this head: `solverSupportSetupCheck` and `switchLedger`, 34/34 |
| build / first load | `vite build` exit 0; byte-exact against `e281c2f33`: all three pages identical, 0 files differ (on `94065981`; the escape fix is in a file nothing imports) |

## SLICE 1 RE-CUT FOR THE AUDIT DELTA: SOLVER-SUPPORT-1-RESOLVER (2026-12-20 19:33 UTC)

Audit: TAKE WITH ONE CHANGE, on sha256 `be61998c…448c`. Made as new commits on `46fbe2d7593349fb25c738456c87df147a9e851b` (no rebase).

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-1-RESOLVER.patch`, 7 commits, sha256 **`8302a99cd3a15ca8b14556951d2d21cd4d1bec0287aacdc2d5f92b792929066a`** |
| Head / tree | `08a656bf49be605d70dbe8861db1f029bed55052` / **`523407e54725ba43c87444f301ef8bb7c74aff06`** (reproduced by `git am` on a fresh `e281c2f33`) |
| The delta | `0c2e2859` (code and tests), `08a656bf` (re-box; the audit's Test Cycle warning in the notes) |
| 1. Course | A missing, empty or unknown course refuses (`COURSE_UNKNOWN`). Only an id on the platform's own list passes, `functions/shared/classModel.mjs` `COURSES`, exactly as spelled, and it is passed through. A student with no class gets no solver. Tests: grade 6 and grade 7 items with course null, absent, `''`, `"Grade 7"`, `"grade 7"`, `" grade7"`, `"grade9"`, `"geometry"` and `7` all refuse. The reach test now passes each bank's **own** course with the rule on. With the accommodation: Algebra I 16, grade 8 2, grade 7 4, grade 6 4. Without it: grade 7 **0** and grade 6 **0** (Algebra I 16 and grade 8 2 are unchanged), all asserted |
| 2a. Families | Compared trimmed and in any case on both sides (`MathMaster:A.5B:…`, padded ids and upper-case ids are still excluded; the not-carried list likewise) |
| 2b. Two gates | The calculator's `activityPolicy` must itself be `classwork` or `practice` and not `secure: true` (`ACTIVITY_NOT_ALLOWED`). Test, quiz, DOL, review, corrections and warm-up policies, a `secure` practice policy, `{}`, `null` and a string all refuse while role and mode say practice |
| 3. Roles | Matched to the platform's reader: `normalizeActivityRole` (`functions/shared/activityPolicies.mjs:146`, trimmed and lower case), called with **no fallback**, so an unknown role is not quietly made Classwork. `' Practice '` and `'CLASSWORK'` pass; `'homework'`, `' test '` and `''` refuse |
| Mutations | All six new rules are red when removed: course, activity gate, secure only, family case, role exact, role falling back to Classwork. The 12 earlier refusals are unchanged and still red |
| lint | exit 0, no finding in the new files |
| ledger | exit 0, 1 hunk, (b) |
| Focused | `solverSupportPolicy`, `courseCalculatorRule` and `switchLedger`: 50/50 |
| test:platform | exit 0: **21,583 tests, 21,580 pass, 0 fail, 3 skipped** (run alone; the earlier attempt beside slice 0's suite hit my 50-minute limit with 0 failures) |
| build / first load | `vite build` exit 0; byte-exact against `e281c2f33`: all three pages raw and gzip identical, 0 files differ |

**Slice 2 re-cut** for the warning only (one documents-only commit, `f83ef485`: the audit's Test Cycle warning added to `notes/solver-support-slice2.md`; no code changed): sha256 **`b77cc0872a44af66d48f5b53c7d5d3b6025397683fb60006cb913e311d0ab669`**, head `f83ef4853535c36b8c293db4472be280fa290e88`, tree **`c7bd0e686fcb70e4e610f127486c74ba81056acd`** (reproduced), ledger 0.

## SLICE 0 READY FOR AUDIT: SOLVER-SUPPORT-0-DISTRICT-SWITCH (2026-12-20 18:53 UTC)

Rulings recorded (lanes lead, 17:10 UTC; integrator's lead page, 17:05 UTC section): **Q77 confirmed** (Q65 chooses this design; the other lane's slice 9 is not built). Slice 0: go-ahead to cut, with the integrator's conditions. Slice 3: go-ahead to build as a patch, not to open; it goes to the owner first; the plan is below, sent before any code. Order: 1 (audit), 2, 0, then the slice 3 plan, then 4.

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-0-DISTRICT-SWITCH.patch`, 3 commits, sha256 `c91ec3f780886c534b1809419c6ff59fb8d4f7baa1b4774f179e43db947f4a1b` |
| Base | `main` `e281c2f33` + GOALS-0 (`slice-patches/GOALS-0.patch` on `claude/lane-goal-setting-build`, sha256 `1e27409a…5e88`, applied with `git apply`; tree `ced929180c6c`, as named) |
| Head | `d708b75efd83b8253dc773b8ff1cc32ce3473e85` |
| Tree | `d3b579a9b0a0d2bc039f4bd336156fe4fb123140` (reproduced: GOALS-0 then this patch, on a fresh `e281c2f33`) |
| On bare `main` | **does NOT apply**: every edit sits beside GOALS-0's `studentGoals` lines. A bare-`main` variant would only move the anchors; I can cut it if #858 is not to land first |
| Product files | `functions/shared/districtFeatures.mjs` (+7: `solverSupport`, `requires: null`), `functions/shared/districtFeatureGate.mjs` (+4: `solverSupport: []`, no callable), `src/platform/district/districtLaterScreens.js` (+7: the later copy `solverSupport: false`, and the screens `student.solverSupport` and `teacher.solverSupport`). **Not changed:** `districtProfileData.mjs` (no profile stores it, so it reads off) and `districtProfile.js` (the first-load copy of the switches; the switch is later-only, as `newTeacherViewDistrict.test.mjs` now lists). Nothing else in those files moves |
| Tests | `districtProfile` (pinned off), `districtLaterScreens` (both screens off), `districtRecord` (the newest four ids, and solverSupport off in the current record), **`districtReadiness` (new: a record stored before solverSupport reads it off, stays valid, and line 1 says "features not stored, read as off: solverSupport")**, and the four "every switch but the off ones" lists (`districtConnectors`, `districtWithoutTeamsWalkthrough`, `gradebookContract`, `newTeacherViewDistrict`) |
| Readiness | solverSupport needs no line of its own: it stores nothing and has no deletion policy (studentGoals' line 14 is about its typed words' time-to-live). The readiness report already carries any feature a record does not store as `info` on line 1, and the new test pins it for solverSupport. If you want a line of its own, say what it should judge |
| Switch table | `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` gains the `DISTRICT_FEATURES.solverSupport` row. `switchLedger.test.mjs` failed without it, and passes with it |
| lint | exit 0. The two findings in touched test files already exist on `main` (an unused `info` parameter) |
| ledger | `node scripts/switch-ledger.mjs --base <GOALS-0 commit b72742817d36>` exit 0: 4 hunks. (c) the switch entry, off for every district; (c) the empty gate list; (c) the later copy; (b) the two screen ids nothing asks yet. **Computed against `main` + GOALS-0**, which is what `main` will be once #858 merges: against bare `main` the ledger merges these lines with GOALS-0's into one hunk per file, and re-boxing them would rewrite GOALS-0's records. Notes: `notes/solver-support-slice0.md` |
| test:platform | exit 0: **21,571 tests, 21,568 pass, 0 fail, 3 skipped**. The 592 district tests and the ledger and gate tests pass on their own as well |
| build | `vite build` exit 0, inside both comparisons |
| **First load, byte-exact** (the housekeeping lane's tool) | **slice 0 against `main` + GOALS-0:** signIn, studentHome and teacherHome raw +0, **0 files differ in content** (names normalised); gzip −5 / −2 / −2, from content-hash names only. **GOALS-0 against bare `main`, the number you asked for:** raw +0, 0 files differ in content; gzip +1 / +20 / +42, also from hash names only. So **neither the `studentGoals` entry nor the `solverSupport` entry reaches a first-load file's content**. `DISTRICT_FEATURES` is not in a first load. Only the content hashes of later chunks change, and first-load files name those chunks, so gzip moves by a few bytes either way. Nothing to keep off |
| Server functions | none new, none changed |

## SLICE 3 PLAN (the record `solverSupportUsed`): exact stored fields and the proof plan, BEFORE any code

Built as a patch only. It is NOT opened: it goes to the owner first. The lanes lead's audit reads `attemptPolicy.mjs` as grading code.

### Exact stored fields (nothing else is written anywhere)

| Where | Field | When | Otherwise |
| --- | --- | --- | --- |
| A question record (`grades/{studentId}`, through `normalizeQuestionRecord`, `recordQuestionStep` and `recordQuestionAttempt` in `functions/shared/attemptPolicy.mjs`) | `supportUsage.solverSupportUsed: true`, and `supportUsage.isMathematicallyIndependent: false` | only when an **admitted** flag arrives (see "Admitted" below). The field is written by a conditional spread, like `spotTheMistakeUsed` (:14), so it is never written as `false` | **absent**: the record is byte-identical to `main`'s |
| An attempt evidence event (`buildAttemptEvidenceEvent`, `functions/shared/attemptEvidenceEvent.mjs`) | `supportUsage.solverSupportUsed: true` (conditional), `isMathematicallyIndependent: false`, and one `supportTelemetry` row `{ stage: 'used', supportType: 'solverSupport', reducesMathematicalIndependence: true }` | the same | absent; the event is byte-identical |

**Not changed:**
- `supportUsageByAssignment`: `mergeSupportUsage` merges accommodations only;
- `studentAnswerHistory`: it stores the response only;
- every other collection;
- no new collection, no rules change, no index.

**Computed from the stored record, not stored:**
- `practiceMastery.mjs` `MATH_SUPPORT_KEYS` gains `solverSupportUsed`, so `attemptWasIndependent` is false and the attempt does not count toward the Recovery gate;
- `src/platform/mastery/evidenceClassification.js` gains it in `MATH_SUPPORT_FLAGS` and `'solverSupport'` in its telemetry types, so the attempt reads "Supported attempt";
- mastery reads the stored `isMathematicallyIndependent: false` (`masteryScoring.mjs:104-111`, through `mathematicalIndependence`), so it credits 0.75 and the attempt is not an independent success. `functions/lib/mathPath.js` is not changed: its `mathematicalIndependence` already honours a stored `false`.

**Device side** (in this slice, wired to nothing): `src/platform/supports/supportUseMemory.js` `attemptSupportUsageFrom` takes `solverSupportUsed` and folds it into `isMathematicallyIndependent`.

### Admitted, or ignored and logged (the device is not trusted)

One pure function in a new file, `functions/shared/solverSupportRecord.mjs`: `admitSolverSupportFlag({ supportUsage, assignment, activityRole, runtimeMode, districtFeatureOn })`.
- **It keeps the flag only when all of these hold:** the district switch is on; the server's copy of the assignment says `toolPolicy.solverSupport === true`; the question's role is `classwork` or `practice`; the runtime mode is not secure.
- **Otherwise** it returns `supportUsage` with the key removed, and the caller logs `solver-support-flag-ignored` with the assignment id, the question index and the reason. No student text is logged.

It is called at every point where a device's `supportUsage` enters storage:
- `functions/shared/submissionIngestion.mjs`, the three places (:720, :744, :781);
- `functions/shared/responseCheckpointFinalizer.mjs`, where a checkpoint's `supportUsage` is finalised (:403, :481).

**The district for a scheduled finalizer** (no caller): it is read the way the stamp reads it, from the stored record's `district` when stamping is on, else the current district. With the switch off for every district, every flag is ignored today.

**One edge for your ruling:** a teacher turns the setting off while a submission made WITH the solver is still queued. That flag is then ignored, and the attempt is stored as independent. Ignoring is your rule (2); the alternative would trust a flag the device could only use against itself.

### Existing server functions whose STORED output can change (only with an admitted flag)

`ingestStudentSubmissions`, `finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose` and `advanceSectionRecovery`. The last one reads practice evidence, through `practiceMastery`. None changes what it grades. `node scripts/functions-manifest.mjs --compare main` will list exactly the functions whose code changes, and the row will name them.

### Proof plan

1. **Byte for byte, per function, in the emulator.** A new suite, `tests/integration/solverSupportRecord/`, built on the existing harness that runs the callables as written. Seeded with **fixed ids and a fixed clock, never masking patterns**: the #843 `sessionId` flake came from a mask that matched only ids with a digit.
   - For each of the five functions, scenario **S0** (no flag) writes documents, and these are compared byte for byte with a **golden** produced by the same suite run on `main` `e281c2f33`. The command to regenerate it is in the suite's header, and the golden is checked in.
   - Then **S1** (flag, district off), **S2** (flag, assignment setting off) and **S3** (flag, role `test`, and a secure mode) must store exactly S0's golden, byte for byte, and must log `solver-support-flag-ignored` with its reason.
2. **Admitted, S4** (everything on): the stored documents differ from S0 in exactly the fields of the table above, and nothing else. A structural diff asserts the list.
3. **No number moves except Q65's**, each with its own test:
   - score, status, points and attempt count are identical with and without the flag (`recordQuestionAttempt`, `recordQuestionStep`);
   - the gradebook projection and `gradeEntryStorage` outputs are identical;
   - `classPointRewards`, `latePassStore`, `myTeamsPassFacts` and `rewardActionStore` outputs are identical on a fixture sweep (each imports `attemptPolicy`);
   - mastery credits **0.75 of a right answer** (`masteryScoring`);
   - a flagged success does **not** add an independent success (`masteryRule`);
   - `attemptWasIndependent` is false, so the Recovery gate does not count it (`practiceMastery` and `assignmentPracticeEvidence`);
   - `evidenceClassification` says "Supported attempt".
4. **Mutations:** each new line, removed in turn, turns a test red: the conditional spread, the independence term, `MATH_SUPPORT_KEYS`, each admission condition and each call site.
5. **The T7 gate test** (it fails if the feature can be on while `attemptPolicy` does not fold `solverSupportUsed` into `isMathematicallyIndependent`) lands with this slice, so slice 5 cannot be turned on without it.
6. **Gates:** lint, ledger (every hunk boxed: (b) for the code that only an admitted flag reaches; the call sites (c) with the byte-identity suite as their test), `test:platform`, `test:rules` (unchanged; it is run to show it), the new emulator suite, build, the byte-exact first load and `functions-manifest --compare main`.

**Integrator territory touched:** none by the list. `attemptPolicy.mjs` is read as grading code by your audit, as you ruled. `submissionIngestion.mjs` and `responseCheckpointFinalizer.mjs` are the ingestion and finalizing paths that grading leans on, so I flag them for the same reading.


## SLICE 2 READY FOR AUDIT: SOLVER-SUPPORT-2-SETUP-CHECK (2026-12-20 17:46 UTC)

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-2-SETUP-CHECK.patch` on this branch, 4 commits, sha256 `de05d99ef3984a1755de0c881c9af27d8d7edeb36b72e01ac4288bd25cf7ea77` |
| Base | `main` `e281c2f33` (cut alone; slice 1's patch applies cleanly on top of it, tree `4db9881ede5d`) |
| Head | `a6cc098d7336ed91f731c708b3af96ebb8c36aaf` (local `build/solver-support-setup`) |
| Tree | `2831b017c1cda592556515c21188220f89355f90` (reproduced by `git am` on a fresh `e281c2f33`) |
| Files | `src/platform/algebra/solverSupport/setupCheck.js` (new, 267 lines), `tests/platform/solverSupportSetupCheck.test.mjs` (new, 17 tests), `docs/plans/switch-ledger/src/platform/algebra/solverSupport/setupCheck.js.json` (one entry, box b), `docs/plans/switch-ledger/notes/solver-support-slice2.md` (its own file, so it never collides with slice 1's notes) |
| Imported by | nothing (a test pins it) |
| lint | exit 0; no finding in either new file |
| ledger | exit 0: 1 hunk, (b), none unexplained |
| test:platform | on this head: exit 0, **21,580 tests, 21,577 pass, 0 fail, 3 skipped** |
| build | `vite build` (that is `npm run build`) with the fixed stamp, exit 0, inside the comparison |
| First load, byte-exact | same tool and method as slice 1, against a clean `e281c2f33`: signIn, studentHome and teacherHome identical in raw and gzip (431525 / 2172516 / 2519070 raw), **0 files differ** |
| Mutations | each of the 15 refusal and readability lines removed in turn turns a test red (this includes the step-solver reader line and the linear net, each with its own case) |
| Server functions | none |
| Integrator territory | none changed. It **reads** `functions/shared/algebra/latexToExpression.mjs`, `safeMath.mjs`, `serverGrading/stepAlgebraRouting.mjs` and `src/platform/algebra/typedSide.js` (which reads `serverGrading/stepAlgebraEquivalence.mjs`); nothing under `serverGrading` changes |

**What it does.** `checkSolverSetup(typed, letter)` gives exactly one of four outcomes for what the student typed (MathInput's LaTeX or plain text):

- **unreadable**, in the step solver's own words (`unreadableSidesMessage`, naming the side);
- **refused**, with a named reason: no or several `=`; an inequality or an absolute value (S5); no letter (never evaluated); the letter not in the equation; squared (S11, until LATEX-EXPONENT; `b^2`, `(b)^2` and `b^2` all refused); a cube or higher power (S6); under a root; in an exponent; inside a function; in a denominator; times itself (`x·x`, `(x−2)(x−3)`, `x(x+1)`); not linear (the last net);
- **choose**, when there are several letters and none is picked for the student;
- **ready**, with the equation the board will open on (single letters, a product written before a bracket) and the workspace the router picks.

No sentence ever says right, wrong or correct (a test reads every sentence). A side the hardened parser reads but the step solver could not hold (`3!`) is unreadable, never refused. An entry past 4,000 characters is unreadable, and is not slow.

**Known limit, on purpose:** `f(x) = 2x + 3` reads as f times x. Function notation is not on any solving item, and the student sees the equation drawn as the board holds it before they start.

**Next:** I wait for your audit of slices 1 and 2. Then slice 4 (the Pre-Flight setting) on `main`, kept small in the files #852 is changing, as you ruled. Slices 0 and 3 wait for the integrator's go-ahead.

## SLICE 1 READY FOR AUDIT: SOLVER-SUPPORT-1-RESOLVER (2026-12-20 17:09 UTC)

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-1-RESOLVER.patch` on this branch, 5 commits, sha256 `be61998cad9788dfdd20af488d82cf7588f7f8a92bf21e33258dab238b0a448c` |
| Base | `main` `e281c2f33` |
| Head | `46fbe2d7593349fb25c738456c87df147a9e851b` (local `build/solver-support-resolver`, not pushed as a branch) |
| Tree | `99742986b5796388dc4a1bb7f27ed5b13b9e441b` (reproduced by `git am` of the patch on a fresh `e281c2f33`) |
| Files | `src/platform/policies/solverSupportPolicy.js` (new, 171 lines), `tests/platform/solverSupportPolicy.test.mjs` (new, 16 tests), `docs/plans/switch-ledger/src/platform/policies/solverSupportPolicy.js.json` (one entry, box b), `docs/plans/switch-ledger/notes/solver-support.md` |
| Imported by | nothing (a test fails the day a file under `src/` or `functions/` imports it) |
| lint | `npm run lint` exit 0; no finding in either new file |
| ledger | `npm run ledger:switches` exit 0: 1 hunk, (b) loaded by nothing, none unexplained |
| test:platform | on `1bf045e7` (this head minus the re-boxed ledger record, which is documents only): exit 0, **21,579 tests, 21,576 pass, 0 fail, 3 skipped**. On this head: `switchLedger`, `solverSupportPolicy` and `courseCalculatorRule` re-run, 46 of 46 |
| build | `vite build` (that is `npm run build`) with the fixed stamp, exit 0, inside the comparison below |
| First load, byte-exact | the housekeeping lane's `slice-patches/tools/first-load-exact-compare.mjs` (from `claude/lane-integrator-housekeeping`), run against a clean `e281c2f33`. signIn 19 → 19 files, raw 431525 → 431525, gzip 136889 → 136889; studentHome 193 → 193, raw 2172516 → 2172516, gzip 707116 → 707116; teacherHome 232 → 232, raw 2519070 → 2519070, gzip 820793 → 820793. **0 files differ (names normalised)** |
| Mutations | each of the resolver's 12 refusal lines removed in turn: every one turns a test red. Dropping `course` turns the grade 6/7 case red |
| Server functions | none, new or changed |
| Integrator territory | none (reads `functions/shared/questionRuntimePolicy.mjs` and `src/platform/policies/calculatorPolicy.js`, changes neither) |

**What it does.** `solverSupportOffer(context)` answers "may Solve it step by step be offered here?" by an allow-list. Anything missing, unknown or unreadable means no, each with a named reason. Every condition must hold:

- the district switch is on: `districtFeatureOn`, passed in, default `false` (slice 0 will supply it);
- the assignment's `toolPolicy.solverSupport` is exactly `true`;
- the host is `assignment`;
- the role is `classwork` or `practice`;
- the runtime mode resolves to `practice` (a missing mode resolves to secure, so it is refused);
- verdicts are not withheld (`false`, exactly);
- the standard is on `SOLVING_SUPPORT_STANDARDS` (by `assessedConstruct` or a `texas:` key);
- the item is not one of the six T5 exclusions;
- the item is not on `SOLVER_SUPPORT_NOT_CARRIED_YET` (8 families the solver cannot reach yet, each named);
- it is a plain typed-response question (no tool type, not multiple choice, and no inequality answer until T6);
- `resolveCalculatorPolicy` says `available` for this student and question. This is called, not copied, with the course passed by name.

**Reach on the banks with every switch on** (pinned by a test): Algebra I 16, grade 8 2, grade 7 4, grade 6 4. These are exactly the design's counts.

**Found by the full suite, fixed here:** `courseCalculatorRule.test.mjs` ("no screen that asks a calculator resolver leaves out the course") caught my first cut. It spread the inputs, so the course was not visible to the contract. The resolver now passes `course` by name.

**Next:** slice 2 (the set-up check) is built and its gates are running; its row follows. I wait for your audit before you take either.

## BUILD PLAN for the solver as a support (sent to the lanes lead 2026-12-20 16:14 UTC; waiting for the go; nothing built)

The owner said YES on Q65 (T1 to T7, T9); Q66 (T8) is unanswered, so nothing is built for it. Base for the first slice: `main` `e281c2f33`. Each slice is cut alone, gated, and given its own audit. Two switches: a **district feature `solverSupport`**, off for every district, and the assignment's `toolPolicy.solverSupport` (default `false`). With the district switch off, every screen and every answer is byte-identical to `main`.

| # | Slice | Files | Existing server function changed? | First load | Tests |
| --- | --- | --- | --- | --- | --- |
| 0 **(I: district* files)** | The district switch | `functions/shared/districtFeatures.mjs` (`solverSupport`, `requires: null`), `districtProfileData.mjs` (off for every district), `districtFeatureGate.mjs` (no callable), `src/platform/district/districtProfile.js` / `districtLaterScreens.js` (if a screen key is needed) | No | **Open point:** one feature entry is a few dozen bytes in whichever chunk already holds `DISTRICT_FEATURES`. If `npm run budget:exact` shows it on a first-load chunk, I ask for a ruling. The alternative is a build constant, which is not per district | A stored record without the feature reads it as off and stays valid (`districtRecord`, `districtRecords`, readiness: AGENTS "District records"). Every profile is off. An unknown key still throws |
| 1 | The resolver (pure) | `src/platform/policies/solverSupportPolicy.js`; `SOLVING_SUPPORT_STANDARDS` and the excluded-family list (T5) | No | 0: imported only from the lazy QuestionEngine chunk | One row per condition, each red when removed: district off; assignment off; role is only `classwork` or `practice` (`warmup`, `review`, `corrections`, `dol`, `quiz`, `test` no); secure mode; `verdictsWithheld`; Live Challenge; simulation; Recovery; Path; an item that is already a solver question; grade 6/7 without and with the calculator accommodation (calls `resolveCalculatorPolicy`); grade 8 without a calculator; the 6 pinned excluded items; 6.10B and 7.11B |
| 2 | The set-up check (pure) | `src/platform/algebra/solverSupport/setupCheck.js` (reads the engine, changes none of it) | No | 0 (lazy) | Every family of the first page's 4(c). The section 5 carried/refused cells on generated items. Squared set-ups are refused (S11) until LATEX-EXPONENT; cubes are refused; no letter is refused and never evaluated; unreadable goes through `typedSideReadable` (#841) |
| 3 **(attempt records: to the owner before it is opened; asks the integrator's go-ahead, because `attemptPolicy.mjs` is imported by `serverGrading/stepAlgebraStepVerification.mjs`)** | The record `solverSupportUsed` | `functions/shared/attemptPolicy.mjs` (three normalisers; folded into `isMathematicallyIndependent`), `functions/shared/attemptEvidenceEvent.mjs` (usedFlags row, `true`), `functions/shared/practiceMastery.mjs` (`MATH_SUPPORT_KEYS`), `src/platform/mastery/evidenceClassification.js`, `src/platform/supports/supportUseMemory.js` | **Yes, what they store (never what they grade), only when a device sends the flag:** `ingestStudentSubmissions`, `finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose` (checkpoint finalizer), and `advanceSectionRecovery` (the Recovery gate reads practice evidence). Proven with `node scripts/functions-manifest.mjs --compare main`, and today's fixtures byte for byte the same without the flag | 0 | With the flag absent: fixtures identical. With it present: not independent; score and status unchanged; `SUPPORTED_CREDIT` 0.75; not an independent success (`masteryRule`); `attemptWasIndependent` false. A mutation test for the independence formula and for `MATH_SUPPORT_KEYS` |
| 4 | The teacher's setting | `src/platform/contract/assignmentSchemaV5.js` (`toolPolicy.solverSupport: false`), `preflightV5Review.js`, `LessonPreflightModal.jsx` (lazy screen) | No | 0 (Pre-Flight is lazy; checked) | Default false; old assignments read false; round-trip; locked off with no Classwork or Practice section, or with the district off; the teacher's Recovery warning words (mock-up 14) |
| 5 | The panel and "Solve it step by step" | `src/platform/algebra/solverSupport/SolverSupportPanel.jsx` (`lazy()`), `QuestionEngine.jsx` (the button by the answer box, the result strip, the sentences) | No | **0**: `lazy()` from a button inside the already-lazy QuestionEngine; `check-first-load-budget.mjs` shows no change | Off: today's screen. Hints off; level 5; no worked example; `onStepGrade` null; no tries spent. The flag is set at the first submitted move, once per attempt, never on open, set-up, Start or close. The sentences appear before the first move. The panel imports no answer or grading module. **T7 gate:** a test fails if the button can render while `attemptPolicy` does not fold the flag into independence. Browser drivers at 1366 and 390. A 100 ms budget at 4x CPU on 390 px, for Start to the board and for a move to its verdict. **After 0 to 4 are on `main`, and #850** |
| 6 | The teacher's view | `src/platform/caseReview/attemptAnalysis.js`, `studentCaseReview.js`, `src/platform/history/evidenceTimelineService.js`, the gradebook response cell's supported mark | No | 0 (lazy teacher screens) | "Solved with the solver" shows only when the flag is set, where a hint's mark shows |
| 7 (later) | Lift S11 once LATEX-EXPONENT is on `main` | `setupCheck.js` (one rule) | No | 0 | Squared set-ups carried; A.8A square-root-property reached |

**Not in any slice:** `firestore.rules` and indexes (no new collection: the flag is a field of an existing attempt record); `functions/shared/serverGrading/`; `functions/gradingFunctions.js`; `src/platform/grading/`; the grader components; `districtTenancy.mjs`. No new server function.

**The solver design lane** (`claude/lane-solver-substitution-design`):
- **Reused:**
  - #850 (no shake): the panel's refusals follow its rule (shake only on a mistake), so slice 5 comes after #850.
  - Its accepted rules, which the resolver calls rather than copies: grades 6 and 7 follow the calculator rule; never where verdicts are withheld; never in a secure mode, Live Challenge or a simulation.
- **Not reused:** the typed-substitution engine. Support mode has no givens: the student writes the whole equation, so no substitution step is needed. It stays its own pull request.
- **Replaced:** its slice 9 ("solver on any question": `SOLVER_ON_ANY_QUESTION`, `toolPolicy.solver`, `scratchSolverPolicy.js`) is not built. The owner's Q44 and Q65 chose this design.

## Status

- 2026-12-22 18:20 UTC: the first-load rework saved on the branch by the lead's word (`slice-patches/wip/first-load-rework/`, NOT FOR AUDIT, NOT A CUT). The owner's page goes to him as of `bb932254`. HOLDING for his answers.
- 2026-12-22 18:19 UTC: the lead's correction on cut 0 and E1 recorded (a real conflict, not only the pin), and one line added to the owner page's appendix. HOLDING.
- 2026-12-22 18:18 UTC: the owner's page is corrected (commit `3057895f`: two decisions; the first-load rule stated as a rule). The first-load rework of cuts 1 and 2 is prepared IN SCRATCH ONLY, by the lead's word; nothing of it is published until the owner has answered decisions 1 and 2. Saved, marked NOT FOR AUDIT, in `slice-patches/wip/first-load-rework/` (README there). Measured by content on `4d3a1e29`:
  - the seven, reworked: 0 first-load files differ, raw +0;
  - with the button on the reworked cuts: raw +0 / −22 / −22, no new file, only App differs; question screen +2,373 raw;
  - with the button on the cuts as they stand: raw +47 / +521 / +572 and one new first-load file.
  - 1b has to be re-cut with them (it edits cut 1's file); 3a, 3b and 4 are unchanged.
- 2026-12-22 18:10 UTC: the owner's page is written: `docs/plans/2026-12-22-solver-support-owner-page.md` (the integrator takes it to him). Re-base nothing until the lead sends a new main. HOLDING.
- 2026-12-22 17:13 UTC: audit confirmed on `53cb8403`; the seven still apply on `4d3a1e29`. HOLDING.
- 2026-12-22 17:08 UTC: DELIVERED on main `53cb8403`: every gate exit 0 on the seven patches; the draft new-student-view check passes 8 of 8 with slice 5's parked source. HOLDING for the audit of cut 4's delta and the integrator's word on slice 5.
- 2026-12-22 16:07 UTC: the seven patches apply unchanged on `53cb8403`; full gates running there since 16:07. The section "For the student-view-places lane" is written. The owner's priority for the break: what a visiting coordinator or teacher meets first. Next: gate results, the draft driver's DOL case, one report to the lead.
- 2026-12-22 15:42 UTC: the audit confirmed the re-stack on `c874fbe1`; the pin's fourth name (E1) recorded. Gates on `d542afea` still running.
- 2026-12-22 15:13 UTC: cut 4 re-cut for `d542afea` and published (first section); full gates running there. Next: write the results in that section, report to the lead; then the tests-only draft of the new-student-view check.
- 2026-12-22 15:12 UTC: the lead's `d542afea` questions answered (first section); "Polish notes" opened. Next re-stack owes cut 4's record a join. HOLDING; slice 5 parked.
- 2026-12-22 14:41 UTC: all five delta mutants re-run on `c874fbe1`, 5 of 5 red (first section). HOLDING for the lead's audit; slice 5 parked, nothing opened.
- 2026-12-22 14:38 UTC: DELIVERED. The re-stack on `c874fbe1` has every gate green (first section) and is reported to the lead. HOLDING: slice 5 parked, nothing opened.
- 2026-12-22 13:42 UTC: the chain is re-stacked on main `c874fbe1` and published (first section). Full gates are running on the finished stack. To resume: read the gates' results, write them in that section, report to the lead.
- 2026-12-22 08:30 UTC: the lead's 05:15 and 05:34 items are done. (a) The note is corrected: the check against the delta's parent exits 1, and my loop had printed git's exit code. (b) #866's two rows are restored; how they were dropped is in the audit section, with the rule for the re-stack. The delta is re-cut as NOT A CUT (3 commits, `1ea12728`). The q13 graph rule is in the plan (refuses 2; count 16). HOLDING for the re-stack base.
- 2026-12-22 08:25 UTC: the d65260fb chain with 3B-DELTA, 4 and 1b is published (0, 1, 2, 3a, 3b unchanged) and every gate on the changed cuts is green; it is superseded by the re-stack, and 3B-DELTA is NOT A CUT (see 08:30) (section at the top). Reported to the lead per cut. Slice 5 is parked; q13 is OPEN. HOLDING: next is the re-stack on the goal-setting S1 base, when the lead sends it.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-22 04:58 UTC: the plan work after the recut is done (all four items; section above). Slice 5 is parked; nothing is opened. HOLDING for the lead's and the integrator's rulings.
- 2026-12-22 04:46 UTC: the FINAL recut on main `d65260fb` has every gate green on all seven cuts (section above). Slice 5 is parked. Next: the plan work, per the lead's 17:02 rulings.
- 2026-12-21 22:46 UTC: the FINAL recut on main `d65260fb` is built (section above); its gates are running, reported per cut. Slice 5 is parked.
- 2026-12-21 22:31 UTC: the chain on `9899965b` has every gate green (section above). Main is now `d65260fb`, where slice 0 meets one ledger add/add. Not rebuilt; holding.
- 2026-12-21 17:02 UTC: the chain on #868's head `9899965b` is built (section above); its gates are running, one cut at a time. Slice 5 is parked.
- 2026-12-21 16:13 UTC: the audited stack is recut on main `f3156b0b` (section above; every gate green). Slice 5 is parked. HOLDING.
- 2026-12-21 10:38 UTC: the 1b third delta is ready for audit (row above). Slice 5 is parked. HOLDING.
- 2026-12-21 09:49 UTC: slice 5 PARKED as work in progress (section above; not a ready patch); the 1b second delta is with the audit. HOLDING: no slice 6.
- 2026-12-21 09:48 UTC: the 1b second delta is ready for audit (row above). Slice 5 is rebased on it (local `e914d7e6`) and held for the ruling on option (e).
- 2026-12-21 08:29 UTC: slice 5 held for a ruling on the first load (section above); the gates are re-running on `037d8ca1`.
- 2026-12-21 07:44 UTC: the 1b delta is ready for audit (row above). Slice 5 is rebased on it (`c51bc89e`); its gates are starting.
- 2026-12-21 06:48 UTC: 1b audit TAKE WITH ONE CHANGE recorded; the delta is built and its gates are running. The Q91 and Q92 design documents are written (paths above). Slice 5 will be rebased on the new 1b head, then its row sent.
- 2026-12-21 06:16 UTC: slice 1b ready for audit (row above), with the lead's 05:04 rulings applied. Slice 5 is rebuilt on 1b: functionally green in the browser at 1366 and 390. Its timing budget is being measured on a production build of the harness.
- 2026-12-21 04:59 UTC: slice 5 commit 1 (way D) done: raw −22, calculator unchanged, strictness table. The wiring is written but HELD: the resolver's question gate (slice 1) reads the bank's shape, and on all 57 built-in lessons 0 questions pass it, so the button would never appear. Ruling needed.
- 2026-12-21 04:48 UTC: (D) measured: raw −22 on both homes, no extra re-render. It needs two existing calculator source-pin tests re-pinned (63 of 65 green). Held for the lead's ruling.
- 2026-12-21 04:46 UTC: slice 5 stopped on ruling A. Nothing lazy holds the setting. Smallest first-load change measured: one prop, +58 raw / +18 gzip in the App chunk; the cache read is +868 / +153. To the owner through the integrator; nothing built.
- 2026-12-21 04:44 UTC: slice 4 TAKE recorded, with the audit's six facts (row corrected: 9 tests; merge order; key-order join). Slice 5 design notes written (files, territory, two open points on bytes and the gate); no code. Waiting for the lead's read.
- 2026-12-21 04:10 UTC: 3b TAKE recorded; slice 5 held until slice 4's verdict. The third skip is named (above): a shallow-clone skip, not the slice.
- 2026-12-21 04:03 UTC: slice 4 ready for audit (row above). Waiting: 3b's audit and slice 4's.
- 2026-12-21 02:50 UTC: 3a TAKE recorded, with the flake's cause (#853). Slice 4 go recorded; building.
- 2026-12-21 02:43 UTC: slice 3b ready for audit (row above), all gates green on the final head. Next: slice 4 (the Pre-Flight setting), after the audits of 3a and 3b.
- 2026-12-21 00:52 UTC: the lead's flake runs done (in the 3a row). 3b's emulator suite green (6/6; 3 emulator mutations red); 3b full gates running on its final head.
- 2026-12-21 00:27 UTC: slice 3a ready for audit (row above), all gates green on the final head, first load byte-identical. The flake runs (base without 3a) and 3b's emulator run are under way.
- 2026-12-20 23:40 UTC: slice 2 audit TAKE recorded, with two open points for slice 5 (above). Asked for the studentAnswerHistoryCapture failure: exact case and three runs each on the base without 3a; queued after the 3a gates.
- 2026-12-20 23:29 UTC: slice 2 re-cut for the second audit delta (row above, final head, all gates green). 3b go-ahead recorded and 3b built on the new 3a head. Slice 3a: its full gates on `15dfaf47` were green apart from two things. The byte-exact first load showed +287 raw in the App chunk, from `attemptEvidenceEvent.mjs`, which the device loads; that file is `main`'s again and the builders stamp the evidence event (`withSolverSupportEvidence`; 639 scenarios identical to the previous cut, switch on and off). And one answer-history emulator test failed in the full run but passed alone (a shared-emulator flake, to be confirmed). Gates re-running on `062475a9`; the 3a row follows, then 3b's.
- 2026-12-20 20:17 UTC: rulings recorded (slice 0 TAKE; slice 1 TAKE; the 3a/3b split agreed). The 3b plan and the slice 5 note are above. Slice 2 re-cut for the `cost` notes line. Slice 3a's full gates are running.
- 2026-12-20 20:15 UTC: slice 2 re-cut for the audit delta (row above). Slice 3a built: builder golden and emulator suite green, full gates running (the row follows). Waiting for the ruling on 3b (the caller in gradingFunctions.js).
- 2026-12-20 19:33 UTC: slice 1 re-cut for the audit delta (row above), suite green. Slice 2 re-cut with the warning in its notes only. Waiting: the audit of 1 (delta), 2 and 0, and your go on the slice 3 plan.
- 2026-12-20 18:53 UTC: slice 0 (SOLVER-SUPPORT-0-DISTRICT-SWITCH) ready for audit, and the slice 3 plan (fields and proof) sent before code; rows above. Slice 1's audit delta is built, and its full suite is re-running alone (the first re-run ran beside slice 0's suite and hit my 50-minute limit with 0 failures).
- 2026-12-20 17:46 UTC: slice 2 (SOLVER-SUPPORT-2-SETUP-CHECK) ready for audit, row above. Waiting for the audit of 1 and 2.
- 2026-12-20 17:09 UTC: slice 1 (SOLVER-SUPPORT-1-RESOLVER) ready for audit, row above. Slice 2 built, gates running.
- 2026-12-20 16:14 UTC: build plan sent to the lanes lead (above); waiting for the go. Nothing built.
- 2026-12-20: **support page revised for the audit (CHANGES)**, section 9 of that page: the real cost said to student and teacher (0.75 mastery credit, no independent success, Practice answers do not count toward the Recovery gate; practiceMastery MATH_SUPPORT_KEYS in slice 5); flag set at the first submitted move, not at Start (T9); exclusion rule for named-error and property-revealing items (A.8A error-pm, A.5B error-negative-division, A.7B check-factor, A.3F classify-parallel, plus 8.8C special-case and flawed-step); counts 16 / 1 / 4 / 14; set-up warning lines; slice 3 no longer waits for SOLVER-PARSE-MEMO, has a 100 ms interaction budget at 4x CPU on 390 px; T7 a test gate. Mock-ups 12-14 updated. Next: the integrator takes it to the owner.
- 2026-12-20: **owner answered** (S1, S2, S4-S7, S11 accepted; A to D not built yet; Q44/S8 YES: the solver as a support on solving questions). **Second page written:** `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions.md` with mock-ups 11-14 in `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/` (390 px: no sideways scroll). Roles from `activityPolicies.mjs`: classwork and practice only; the student sets up; hints off, level 5 Open, no worked example; an attempt with the solver is a supported attempt (score unchanged, not independent: consistent with the worked example; S4 stays for the narrow tool only); Algebra I solving items: 35 = 18 carried, 2 after LATEX-EXPONENT, 11 refused (5 inequalities via T6), 4 already solver questions. Slices 1-7; slice 5 (the record, integrator's) must be live before the button. T1-T7 recommended, T8 (per-student accommodation) put apart. Next: the audit.
- 2026-12-20: **second audit round answered**: W offered only when the field is final (15 form-demanding items pinned as a fixture in slice G); the Algebra I sentence narrowed to single-number items, A.6A projectile item named as first S8 candidate; W's value said plainly; S9 = G only with S10's first parts or not at all; an honest view on A to D alone. Mock-ups 08 and 10 updated. Next: the integrator takes it to the owner.
- 2026-12-20: **revised for the integrator's audit (TAKE AS A DESIGN WITH CHANGES)**, all six points answered (page section 9). Reproduced the square-root fault (LaTeX `b^{2}=64` refused, `b^2=64` taken) and the cube routing in node; grade 6 recounted to 14; Algebra I bank read (245 items): no item where solving is only a means; the wider option W (solver after the student's own equation is checked) reaches 34 items, 22 carried, 1 scored part; recommendation: slices A to D first (switch off), then G (W). E/F and S3 deferred with S8. New S9 to S11. Mock-ups 09 (Pythagorean with Simplify) and 10 (option W) added, 08 updated; all 11 pages at 390 px have no sideways scroll. Next: the integrator's answer.
- 2026-12-20: **design page and mock-ups pushed** (head: see the commit that carries this line; the integrator is told the sha). Page `docs/plans/2026-12-20-solver-on-any-question-design.md`; 8 static HTML mock-ups plus `index.html` and `mock.css` in `docs/plans/2026-12-20-solver-on-any-question-design/`, checked in a browser at 1600 and 390 wide (no sideways scroll on the phone). Findings: no free solver exists today; squared set-ups (the accepted mock-up's own `150π = π(5)²h`) route to the relation workspace, so the panel must open what the router picks; `V = πr²h` for r is refused by the engine's square root; level 1 auto-simplifies and the strategic hint names the next move, so both are off in scratch. Questions S1 to S7 with recommendations, S8 put apart. Engine claims checked in node against main with the engine's own functions; nothing run in a browser against the real solver. Checks: `ciPlan` + `switchLedger` tests give the same 30 pass / 7 fail with and without this lane's files (the 7 are this container's shallow history and build flags, not the lane). Next: wait for the audit session's read; answer its findings on the page.
- 2026-12-20: started. Read AGENTS.md, two-leads.md, the lead page's latest State sections, the substitution design. Next: read the code (solver, mounts, tool policy, engine families), write the page and mock-ups.

## How to resume

Fetch this branch and read the section on `2e9ff54b9927` first. The working tree is rebuilt by applying the thirteen patches of `slice-patches/restack-2e9ff54b/`, in the table's order, to `2e9ff54b`.

**Next:** the long suites on the thirteen; audit three on 5F; the integrator's word on `algebraAstEngine.mjs`; the owner's word on fix B's wider rule; then the preview lane's steps (README beside the patches). Before the district switch could ever go on: the error-analysis marker (Q92), the teacher's "Solved with the solver" label, the +70 bytes on the home screens, and the owner's answer on second tries.
