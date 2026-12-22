# Lane: the places without a lane of their own, in the new student view (slices 6 and 7)

Branch `claude/lane-student-view-places`. My Path and its sessions, Recovery, the Test Cycle with its Corrections and reviews,
Tests, and My Rewards. The patches are the delivery. The rest of this branch is the
**combined copy** below.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed and nothing reads or writes production data.

## State, 22 December

**Slice 6 is GATED on the copy of 79088cd2d** (`main` `4d3a1e29f`): full platform suite 22,223 tests, 22,221 passed, 0 failed, 2 skipped,
exit 0. It is now cut on `main` `32a5b9bb4` and the frame lane's newer patches. The app's lines are the same; `SV-6-1` differs in one step of
its browser driver, which read a line of the harness that SV-0 changed. On this cut: lint, the switch ledger (exit 0), exact builds with
the switch off, 4,914 student-view and related node tests, and every part of its browser driver, at 1366 x 768 and 390 wide, light and
dark, by keyboard. The full suite is running on this cut too. It rests on patches of other lanes that are not all gated yet: the frame
lane's 1c to 2d, `05-D`, `05-E`, `05-F` and the hide join. **Slice 7 is not built:** it waits for question 2 below.

**Two faults of this lane, fixed in this cut:**

- **My Rewards opened by its address or a refresh** came up in today's look: its own card, "My Rewards" under "Rewards". It was
  drawn through the screen swap, which settles on today's look when the frame is not here yet. It is now chosen in a fold, like the
  other four. The driver checks that every place is in the new look; the old way turns that red.
- **"Start session" on a phone looked dead** when the skill had too few questions: the reason was above the screen. The message now
  stays under the top bar. Checked at 390 wide; without the rule the check is red.

**"Hide grade" now covers these places** (the owner's answers 181 and 198, as the lead passed them on). One choice, the frame lane's
`useGradesHidden`, for every place. Masked: "Grade so far" and "This week's grade" on My Path; on a Test Cycle page the sentence
("Your test was 52%") and every score row; on a test's results, from there or from Tests, the score, its count, and a practice
test's score estimate with what it says about a benchmark. The skill counts stay. The browser part `hide` presses it once on Grades
and names each place, at both widths, hidden and shown again. Each mark taken out turns it red.

**An older cut of this slice broke two tests** that read today's source lines (`studentOpenPaths`, `pathHorizontalViewportLock`):
its full run was stopped before them. They now read the line as it ships, with the switch off, and pass.

**One test fails on this stack before this slice, as meant:** `studentNextGradeHidden.test.mjs`, the screens lane's guard. It passes
in the combined copy, with the join.

## The patches

Under `slice-patches/`, on rows 1 to 21 of the combined copy below (tree `500feb802`). Checked in a clean worktree with
`git apply --index`.

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 6 | `SV-6-1-places.patch` | `985cffa650cc9532724c93e11bbf0e02523cda9f2918a77c5533bd95a5d3626d` | `a7ee19b7156f7b453217bb9f8dc40650936d391e` |
| 6 | `SV-6-2-mount.patch` | `231e4621809747ece606dd48b685fe2186b88553957d6146927d69ba028474d1` | `dcca3f4f733c61c3623f34d4c126acb8734c7502` |

`SV-6-3-first-load-check.patch` (`3cc25c2114f156486e7ac6fc1ab3efd6840de93fd8c19aa6f5ff2335f341373d`) goes on top of the whole copy, tree `b8c45a5ce`. With the switch on, the first-load check
counts the frame and the new Home, which it did not see. With the switch off its output is the same. Five planted faults red.

`SV-6-1-places.patch` is new files only, with the two lists that run its browser check. `SV-6-2-mount.patch` is every line changed
in a file that already exists, with its ledger records. Pictures: `slice-patches/pictures/SV-6/`.

## The combined copy

This branch's files, apart from `slice-patches/` and this page, are `main` `32a5b9bb4` with every student-view lane's current patch
on it, in the integrator's landing order. Not gated, not to be merged: it is for the preview and for finding clashes early. Made
again whenever a lane pushes. Tree without `slice-patches/` and this page: `b8c45a5ce7cedde5c49387fd31fe05aeb9ed7779`.

| # | Patch | From | sha256 | Tree after it | Conflicts |
| --- | --- | --- | --- | --- | --- |
| 1 | `SV-0-secure-test-takes-the-frame-away.patch` | frame `67a3d825e` | `52fde61b878072761c9ddbb1f050f3f19f75a4d45002a1b6cd00be05703180b7` | `6fa297d73bbd` | none |
| 2 | `TV-1-no-places-over-a-practice-test.patch` | frame `67a3d825e` | `6a615e9457ff2eff25a45fcac855305ab68723b55added2d5aecb69f5dd04e39` | `d116438e4a3f` | none |
| 3 | `T-1-secure-navigation-check.patch` | frame `67a3d825e` | `8ae4454d87a8cdbb3ec200829966e37e9312ee5c2e49cf907988d9b2633a4bb8` | `bf8594bc34a3` | none |
| 4 | `SV-3-1-screens.patch` | screens `d83c0dc3a` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | `25961aa511c9` | none |
| 5 | `base-SV-3-2-mount.patch` | screens `d83c0dc3a` | `172a07c1d754e8e0e4f3bdc1888da25625a7f2372d09d8569f796cbd600513c1` | `97a72f0db33f` | with SV-0 and TV-1: the test list, one ledger record. The screens lane's `SV-3-2-mount` with both sides kept |
| 6 | `SV-3-3-hide-guard.patch` | screens `d83c0dc3a` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | `a2957966464d` | none |
| 7 | `SV-3-4-audit.patch` | screens `d83c0dc3a` | `3780581b15c479eca7e1ddc7e8e144a2311a1c51c6c681066adfd37020e219ef` | `e2d88e714570` | none |
| 8 | `SV-4-1-screen.patch` | screens `d83c0dc3a` | `615ba8089487d1904e868878ed51106fb58e3ee5299eeed71a0ba127a76ef1ed` | `f41137a3a699` | none |
| 9 | `base-SV-4-2-mount.patch` | screens `d83c0dc3a` | `998116e116ae4c9ea04b0cdd74892a39fddedf7f493687f17b4fc7c0f3d1ec57` | `0ca7b2e82120` | with SV-0: the test list. The screens lane's `SV-4-2-mount` with both sides kept |
| 10 | `SV-4-2b-estimate.patch` | screens `d83c0dc3a` | `13806370ef9685dc36065020e9962df2b65860fbed3c5aa1917798a4046a0ead` | `1494b09497d0` | none |
| 11 | `base-05-A-on-SV-4.patch` | question frame `34b83401a` | `d44a116fcb94a5e69bae517b331f701695feab9aea4e03bdced4d5c2749b117f` | `c5b51eed2b17` | with T-1 and `main`: the workflow's list, one ledger record. The question frame lane's `05-A-on-SV-4` with both sides kept |
| 12 | `base-05-C-frame-chrome-up-place.patch` | question frame `34b83401a` | `b630ba337abd8ae1ca17cb5087319d6679e13048717c526868160a6e56634c30` | `35261e67ff3b` | with SV-0: one ledger record. The question frame lane's `05-C-frame-chrome-up-place` with both sides kept |
| 13 | `SV-1c-frame-top-bar-more-full-screen.patch` | frame `67a3d825e` | `3e066bd02fe809c05a831acd4f8b8c4acef77efb2b24c563f20c7ffeec26eebf` | `7bf8028aaa3b` | none |
| 14 | `SV-2a-late-pass-for-the-new-view.patch` | frame `67a3d825e` | `4fd14e1d6347543452546d42a36ce7bf3cfa6b783edefe422bbff45054b4987a` | `7638a32fbbb9` | none |
| 15 | `SV-2b-grades.patch` | frame `67a3d825e` | `4fef9e05cd2e15725f70eac690742d388f2b07967889f9b4fb1c493e3676f2ad` | `09c38821c5f3` | none |
| 16 | `SV-2c-late-passes.patch` | frame `67a3d825e` | `b4eb9151daf56fc3010b23f2c8b9fdd99fdb7ccc25df14a8e50d61271e50b987` | `6cf3afea0621` | none |
| 17 | `SV-2d-hand-over-the-way-out.patch` | frame `67a3d825e` | `bf660996ef1e4a80faa9087d6629b8cc0b8fedf136c20f922f1f5ddbf4f6c603` | `ce4877abb9c9` | none |
| 18 | `SV-2b-join-hide.patch` | screens `d83c0dc3a` | `7dcd9c134b97562ac73f98722be5deeae9ac85eb8dc0bdb733a614c0b4c5d8bd` | `20fe62be2a4a` | none |
| 19 | `base-05-D-one-full-screen.patch` | question frame `34b83401a` | `c824a6194d8ab57dedf0bc534d37149965ab00043b3552b741315a6bb7dd2d1e` | `e331ac96bd2c` | with 1c: one line of its browser check, said twice. The question frame lane's `05-D-one-full-screen` with both sides kept |
| 20 | `05-E-short-window.patch` | question frame `34b83401a` | `622f39736f9b8064c349ab91542df366690031842427e4b89a123c346a485029` | `ba14d022f7e3` | none |
| 21 | `05-F-follow-ups.patch` | question frame `34b83401a` | `40b1c2b147a63db385eeaba784dfdf6faf55fcfb91f683150054ae07ef958c3f` | `500feb802b42` | none |
| 22 | `SV-6-1-places.patch` | this lane | `985cffa650cc9532724c93e11bbf0e02523cda9f2918a77c5533bd95a5d3626d` | `a7ee19b7156f` | none |
| 23 | `SV-6-2-mount.patch` | this lane | `231e4621809747ece606dd48b685fe2186b88553957d6146927d69ba028474d1` | `dcca3f4f733c` | none |
| 24 | `base-SV-4-3-on-SV-6.patch` | this lane | `9b680564082ba58eda406f15fa1413461aed21f11914b3c29f298196d5382e52` | `39e6b49d1ceb` | their `SV-4-3` (`3049886f`) was cut on this lane's older Rewards line. This is it with the old line replaced, cut again for `SV-4-2b` and 1c |
| 25 | `SV-6-3-first-load-check.patch` | this lane | `3cc25c2114f156486e7ac6fc1ab3efd6840de93fd8c19aa6f5ff2335f341373d` | `b8c45a5ce7ce` | none |

Rows 1 to 17 give the frame lane's own published trees (`35261e67` before 1c, `ce4877ab` after 2d). A row named `base-` is another lane's
patch with both sides of a clash kept; all of these clashes are in ledger records, test lists or browser checks, none in the app's code.

**Checked on 22 December, on the whole copy:** 4,914 student-view and related node tests pass, 0 fail; lint; the switch ledger exits 0;
every part of this lane's browser driver. The full platform suite is running. The other lanes' browser drivers were not run here.

**With the switch off, the copy is `main` + TV-1, byte for byte** (`diff -r`). TV-1 is the owner's yes to Q189: today's navigation is not drawn
over a running practice test. The one Rewards file that differed before no longer does.

**What this copy brings:** the frame lane's SV-0, TV-1 and T-1 first, and its new 1c to 2d. The rail's "Assignments" now goes to the list from a
Test Cycle page, a Corrections page and a Recovery (tried here, by keyboard; on a phone the bar is hidden in a Recovery question). The
first-load sizes and the timings below were measured two copies ago.

**Still to come:** `05-D` cut again on the new 1c: until then a phone has no Log Out while a question is open. `SV-4-3`, which the screens
lane may cut again with its work on the time to Home. `05-G` waits for `A11Y-M`.

`latePassFinish.test.mjs` needs `functions/node_modules`. In a fresh container, `node --test tests/platform/latePassFinish.test.mjs`
stops with `ERR_MODULE_NOT_FOUND: Cannot find package 'firebase-admin'`; after `npm ci --prefix functions` it passes. Nobody's code.

**The goal panel, tried on top.** The goal lane's five student patches (63e0ee940) applied cleanly on the copy before this one, and their
`studentGoalNewView.mjs` passes, 76 of 76. The panel is in My Progress: slice 6 puts a box round `MyMathPathApp` and hands it App's
props as they are (a test holds that), so `myGoal` is not lost. They are not in the copy: goals are off for every district.

## How it works

**These screens stay today's screens.** The same component is drawn with the same props, so what it reads, saves and grades is
today's. Around it goes one element, which has a box and the new look only while the frame is on the page. Beside it a small part
tells the frame two things that today's screen marks:

- its own Back button. The top bar's Up names where that button goes, and presses it;
- the box round an open question. The question lane's frame lays it out: task, work and tools side by side on a laptop, the dock on
  a phone. Previous and Next are today's.

The box is a later file, fetched with the place. If it cannot load, the place opens as today's.

If the frame is absent (a secure Test in progress, a failed download, a teacher's preview), there is no box, no style and nothing
beside the screen, and today's Back button is in view. The screen is never mounted again when the frame comes or goes.

## What a student sees with the switch on

- **My Path:** its five tabs in one line under the top bar; the week's sessions two across on a laptop.
- **A Path session, a Recovery, Recovery practice:** the question frame, and one way out in the top bar.
- **Test Cycle:** Up goes from an answer review to Corrections or the Test's page, and from there to the list.
- **Tests, My Rewards:** the name is in the top bar once, and the cards use the page's width.

## Nothing else differs from today

| Rule | How it holds |
| --- | --- |
| Reads, listeners, server calls, writes | Counted for all eight places that open in the test school, against today's view: equal. One read fewer is not this slice's: today's Home reads Path coverage, and slice 4's Home does not |
| What an answer sends | A Path answer's whole message is compared with today's: equal, laptop and phone |
| Saved work | A Recovery answer is saved, and is there after leaving by Up and coming back |
| Grades 6 and 7 have no calculator | Driven in a Path session for both, on both kinds of question; Algebra I still has one |
| Held results | No number is added or moved: each result is drawn by today's code |

**A secure Test.** The screens it is taken on have no line changed (`SecureExamContainer`, `SecureExamQuestionPlayer`,
`SecureExamNavigator`, `SecureExamSubmitReview`, `StudentSecureExamDashboard`; a test holds it).

| Rule | How it holds |
| --- | --- |
| No way out that today does not have | Driven, both views side by side, 1366 and 390: see below |
| No new look reaches it | A test: every rule of the stylesheet needs the frame. Driven: every control and heading has today's place, size, colour and words at 1366 and 390 |
| Never mounted again, so its timer and answers stay | A test: one mount while the frame goes and comes back |
| Tab-leaving, copy and paste, pausing, the timer, autosave, submitting, releasing answers | Untouched files, and no call added. **Not driven again here** |

### Finding 24: the rail open during a Test

**On `main` with the switch on, a student can leave a running Test by the rail.** `StudentFrameChrome.js` compares the Test's id with
`true`, so the frame never stands down. The frame lane's 1c fixes it, and the fix, its test and its faults are theirs. This slice
needs 2d, which has 1c in it, so its driver never met the fault.

**What this page claimed, and what it had checked.** "A secure Test is as today" rested on a *practice* Test, on the 2d stack: the
same controls in the same places once started. It had not tried to leave, and had not started a class Test. Both are now driven
(`--part=leave`), from Home by the page's own buttons, in both views:

| Tried | Class Test | Practice Test |
| --- | --- | --- |
| Rail, bottom bar, More, any control named after a place | None on the page | None added; **today's own row of buttons is there, see below** |
| Tab and Shift+Tab, 45 presses | Reaches what it reaches today, and no place | The same |
| The browser's Back, twice | Stays, "Your test is still open" | The same |
| A typed address | The browser asks first, as today. A student who says yes has left, as today | The same |

With `main`'s comparison put back, the first row goes red for both kinds at both sizes. **Not driven:** the integrity events the
server records. The harness plays the Test in memory.

**Found in today's view, on `main` now, for every student.** A *practice* Test (ACT, SAT and the like, from Tests) runs under today's row of
coloured buttons (`App.jsx`, the `secureExams` screen). Pressing Grades leaves the running Test with nothing asked. Class Tests have no such
row. The new view keeps this as it is, because nothing may differ from today. Raised for the integrator and the owner.

One thing differs during a secure Test and is the frame's, not this slice's: the app uses the whole window (`#root`, slice 1b).

## First load: what a student downloads before Home draws

Measured on 22 December on this combined copy. Bytes as downloaded. The check used to count only the first line. With `SV-6-3` it
counts all of it when the switch is on, and then fails, as it should: 33.9 KB over the baseline, allowance 8.0 KB. In a browser, the
frame and the new Home, with what they import, are all that is fetched beyond the first line before Home draws.

| Before Home draws | Today's view | New view |
| --- | --- | --- |
| The first load the check always counted | 707,529 | 697,445 |
| The frame (frame lane) | none | 11,093 |
| The new Home (screens lane) | none | 27,607 |
| **All of it** | **707,529** | **736,145: 28,616 more** |

The check's limit is 709,627 (baseline 701,435 and 8,192). The first line alone is 12,182 under. All of it is 26,518 over.
Today's Home left the new view's first load with the screens lane's `SV-4-3`. Slice 6 itself adds 67.

**What Home does not need before it draws.** Sizes of the built files. None is built. The frame's was estimated here at 2,000 to 2,500: too high.

| Lane | What could wait | Saves about |
| --- | --- | --- |
| Screens | TEAMS grades (`myTeamsGrades`, `useMyTeamsGrades`) | 3,400 |
| Screens | Late Pass (`latePass`, `latePassCandidates`, its hook). `studentNextWork` takes one constant from it | 5,000 |
| Screens | `ClassPointsCelebrations`, `BuildStamp` | 900 |
| Frame | The More sheet, account panel, log-out: **left as it is**, confirmed by the integrator, so that Log Out never waits for a download | 0 (600 possible) |
| Question frame | Its slot, needed only in an assignment | 900 at most |

With the rest, about 10,200 less: some 725,900, still about 16,300 over the limit and 18,400 more than today. The rest is the new
Home and the frame themselves. The baseline is the owner's to decide; nothing here raises it.

**The integrator's ruling:** the screens lane defers Late Pass, the celebration and the build stamp; the question frame lane its
slot; each a small patch after its slices land. The rest, and a baseline for the new view, go to the owner at switch-on.

**Time until Home is drawn: the new view is later.** Production builds of the test harness from this copy, nothing cached, processor
slowed four times: the student performance suite's own Chromebook and phone settings. Medians.

| | Today's view | New view | Later by |
| --- | --- | --- | --- |
| Chromebook, the student's first assignment on screen (9 runs) | 2,288 ms | 2,884 ms | 596 ms |
| Chromebook, Home complete (9 runs) | 2,874 ms | 3,052 ms | 178 ms |
| Phone, 390 wide, first assignment (3 runs) | 2,163 ms | 2,898 ms | 735 ms |
| Phone, 390 wide, Home complete (3 runs) | 2,806 ms | 3,205 ms | 399 ms |

- "Complete" is when "Second chances" is on screen. Today's Home draws in two steps, the first useful one early. The new Home draws
  its frame and nearly all of itself in one step.
- Two builds of the same code differed by up to about 350 ms between medians of five runs, so the 178 ms is within the noise. The
  first-assignment difference is not: all nine new runs were later than today's median by more than 450 ms.
- With 5 Mbps and 60 ms added (this lane's setting), five Chromebook runs: first assignment 5,802 against 6,189 ms; complete 6,429
  and 6,429. Three phone runs: 5,718 against 6,361; 6,272 against 6,641.
- **Fetching the frame and Home at the very start does not help.** Tried, as a build only: 2,939 ms against 2,884. So the time is not
  the download but the work before Home's first drawing.
- **Correction.** This page said there was no difference. That timed the Open Recovery button, which today's Home draws last.
- To repeat it: `slice-patches/time-to-home.mjs`; the build commands are at its top.
- Not measured: a real Chromebook, the real server.

**For the screens and frame lanes:** the target, no later than today, is met on neither size for the first useful thing. The new Home
could draw what it has while the rest is worked out, as today's does.

## With the accessibility fixes

Tried on 22 December: all their patches (`A11Y-0` to `A11Y-S`, c57558e38, in their order) on the combined copy of bc4302155.

- **"Decluttered interface" on My Path (answer 191, their `A11Y-Q`): holds in the new view**, at 1366 and 390 wide. Gone: the class
  points, the reason lines, the count of skills mastered, "Also open to you" and "Coming up next". Kept: the four sessions with Start, days
  left, "Browse all topics", which opens the whole list from the keyboard. Support off again: all back. This lane adds nothing for it.
  Checked by hand with a temporary script; it becomes a part of this lane's browser driver once `A11Y-Q` is in the copy.
- **One sentence is then untrue**, on today's screen too: "MathMaster picked these for you and says why", with the why hidden.
  `WeeklyPathGoalPanel.jsx`; raised with the accessibility fixes lane.
- **Larger text (`A11Y-M`):** every text size in `studentPlaces.css` uses `--mm-px`; there is no large-text rule in it. Not tried on screen.
- **Landing together:** the code goes in without a clash. What clashes: one passage of a browser test, `newStudentViewBarText.mjs`
  (`A11Y-M`; keep its text size and the frame lane's "five places"), and ledger records from `A11Y-B` on. Whichever lands second is cut again.

## With the polish fixes

Their two Test patches (4d7e730f5) were tried on the copy; this slice draws neither part itself, so they need nothing here.

- **`START-TEST-CALM`:** on the new Test Cycle page, at 1366 and 390 wide, "Start Test" is the primary blue and "Secure" the grey label
  with a lock. Its ledger record for `TestCycleCard.jsx` clashes with slice 6's; the code does not. Whichever lands second is cut again.
- **`TEST-TOOL-DIRECTIONS-NAMED`:** goes on clean, records too. The button itself was not opened in a Test here.
- With both on, this driver's `secure` and `leave class` parts pass.

## Departures from the approved design

- **My Path, Tests, My Rewards and the Test Cycle page keep today's cards.** They are placed, sized and aligned for the frame, not
  redrawn. There is no mock-up of them.
- **A Path question the session draws itself, and a Corrections question,** keep their own card in place of the three columns. They
  have no task strip or tool column to lay out.
- **Live Challenge** is unchanged inside the frame, as the design check says.

## Questions for the owner

1. "Hide grade" on My Path, the Test Cycle and the practice estimate: answered yes (181, 198), built.
2. **Slice 7, the web manifest** (an icon on an iPhone's Home Screen opens MathMaster without Safari's bars). It cannot follow the
   switch: every student would get it. Recommended, as in the plan: when the new view goes on for the district, and after the
   platform's address (decision 66) is on `main`. The iPhone tip is true only with the manifest, so it waits with it.

## Raised for other lanes

- **Frame lane:** on a Test Cycle page the rail's "Assignments" does nothing when pressed: it counts as the place the student is on.
- **Frame:** Live Challenge can hand its way out to Up through 2d too. Not built here.
- **Question frame:** drawn work as an answer is nobody's. Their page says it is a new way to answer, with its own storage and
  marking, so it is not built.

## Polish notes

Raised only, not fixed.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| My Path, a skill whose question bank is short, Start session | Start is offered, then refused (now said where the student is looking): "does not have enough published course practice" | A button that cannot work | Students, both views |
| My Rewards with fewer than 100 points | "Trade 100 points for a pass" looks pressable and is not | Disabled does not look disabled | Students, both views |
| A Path question | "TEKS A.5A" and "CCMR connection · 4 assessments" beside the title | A teacher's words on a student's page | Students, both views |
| A Recovery, with notices waiting | "2 Recovery opportunities" covers the tools or the Submit button | It hides the thing being used, to announce what is open | Students, both views |
| My Path on a phone | The five tabs take two rows | Looks wrapped by accident | Students, both views |
| A Path question before an answer is typed | "Check my answer" is white on pale grey | Hard to read | Students, both views |
| My Rewards, the Practice Pass card | Five sentences in one card | Reads as terms and conditions | Students, both views |
| My Path beside Recovery | Two different blues for the main button | Two products' buttons | Students, both views |
| Recovery on a phone | "Submit" and "Submit Exit ticket Recovery" one above the other | Two submits; the difference is not said | Students, new view |
| Rewards, and Grades' "Report card (TEAMS)" | "TEAMS" | The district's software, not a student's word | Students, both views |

**The lead's six points, on the combined copy.** Gone: the second row of coloured buttons, on Home and every other place; "All work saved" twice (the
bar says it once on a laptop; More says it on a phone); the tall headers on Home, where the first useful line is now about 106
pixels down; and one name for each place. An earlier version of this page said two names and a doubled heading were still there. That
was wrong for My Path and Tests, whose second heading is only for screen readers. It was true of My Rewards opened by its address,
and is fixed. Not this lane's: "TEAMS" on Grades.
