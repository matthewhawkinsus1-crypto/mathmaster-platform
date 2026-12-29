# Lane: the printed worksheet, whole

Branch `claude/lane-worksheet-whole`, from `main` at `870b3d78159b`. Newest first. Every patch here **waits for the owner's yes**.

## 2026-12-29: the split of `pass3-student-screens-2`, cut for track 3

`slice-patches/workflow-split-on-track-3/`, two files for `git am` on track 3's full end `fb27995c347f`. An offer: the integrator places workflow files.

| File | sha256 | Tree after |
| --- | --- | --- |
| `WORKFLOW-03-The-student-screens-second-job-is-two-jobs` | `bf16dc607025c399701a10a215a65e50e71971166dfa8c7be945201bf1e8b04b` | `2dc0472e11db17c51f9f6622fbd957fb4c050b3d` |
| `WORKFLOW-04-Tests-that-hold-the-two-jobs` | `7745b6548bb0c56f6562ad044fd5458dd1c71fff8cce432ac46aaaf110a5e16a` | `15721e4313bcad6b1c7b60f231a8a74e12f30805` |

- 03 is the workflow file alone. **With 03 alone `pass3BrowserDriversInCi.test.mjs` is red,** as it holds which job runs what, so the two tests that hold it are 04. They land together.
- The planner names all three jobs: 7, 17 and 5 steps. The file's 78 `run: node` lines are the same before and after. Ledger 0 from `c7d76ab2144f`. 50 test files that read the workflows: 588 tests, 0 fail. The jobs were not run here.
- Left out: the step for `newStudentViewScreens` (`62ae933e`). 04 does not apply after it as it stands. Four comments still name the job `-2`: in `ciAreas.mjs`, `blankSubmit`, `newStudentViewBarText` and `newStudentViewSecureTest`.

## 2026-12-28: on main `e621c17f0d0d`, and on the fourth set `f80367512598`

**Every file is unchanged.** Ledger 0 for each, in one step from main. No browser job, by the lead's word. The trees below this section no longer count.

| File | Alone on main | On the set, in this order |
| --- | --- | --- |
| 4D `382750f9` | after the set | `ee5fc71c5565` |
| 22.R8 `c6e06b67` | after the set | `b8b8844cd659` |
| WORKFLOW `62ae933e` | `8abbce5ef3b1` | `d549bd0ca3e8` |
| WORKFLOW split `244fc55b` | after the set and the one above | `03c38e3a717e` |
| `OPENS-AT-ITS-TOP.R3` `6c803a93` | `a8200ab0fe6d` | `46895a6375fa` |
| `GRADE-CARD` `5dbf8648`; on the set `c88e6fcc` | `0d9884b3f6df` | `584b82ef1559` |
| `HEADING-WEARS-OUR-RING` `372e0a1e` | `f525c6a302df` | `4ac8c0f68081` |
| Owner: `CAN-REOPEN` `582bdfe7` | `e4ddc62e86cd` | `7135a628f57b` |
| Owner: `WHY-THIS-STEP` `8998b952` | `071b1997985c` | `bb0c45117f2c` |
| Owner: 24.R2 `680fbd93`; after 22 `ffc3d843` | `aae301a3e294` | `1d14d006b89a` |
| Owner: 25 `9d4d0e14`; after 22 `c87a4efe` | `951d65b30582` | `13330cafdb83` |

Near platform tests, everything together: on the set, tree `13330cafdb83`, 411 files, 4,312 tests, 0 fail. On main, tree `5432933a4762`, 403 files, 4,266 tests, 0 fail.

**4D has a yes:** the lead ruled on 26 December that O61 covers it as a fault; the owner can overrule.

## 2026-12-26, 23:20 UTC: on main `7205e19b49f0`, and on the fourth set `88e52fb3442d`

**Every file is unchanged.** Ledger 0 for each, in one step from main. No browser job was run, by the lead's word. No patch here adds a callable, a trigger, a server write or a browser list.

| File | Alone on main | On the set, in this order |
| --- | --- | --- |
| 4D `382750f9` | after the set | `eec3e53e4f4d` |
| 22.R8 `c6e06b67` | after the set | `1de01a504506` |
| WORKFLOW `62ae933e` | `e97910982507` | `322a375313c0` |
| WORKFLOW split `244fc55b` | after the set and the one above | `d75dbcf06931` |
| `OPENS-AT-ITS-TOP.R3` `6c803a93` | `38b69cec0866` | `1047104abba7` |
| `GRADE-CARD` `5dbf8648`; on the set `c88e6fcc` | `26668208d402` | `8cb1bf58041b` |
| `HEADING-WEARS-OUR-RING` `372e0a1e` | `14a917c833f7` | `be4ce877d970` |
| Owner: `CAN-REOPEN` `582bdfe7` | `3aa79e9e1aff` | `0d824294b18f` |
| Owner: `WHY-THIS-STEP` `8998b952` | `6a0b9339abb0` | `bd4640b5d891` |
| Owner: 24.R2 `680fbd93`; after 22 `ffc3d843` | `64b3c3630d46` | `d2594b0a43bf` |
| Owner: 25 `9d4d0e14`; after 22 `c87a4efe` | `84f02e7be7bc` | `81f9f58625c3` |

Near platform tests, everything together: on main, tree `ac9582a79262`, 391 files, 4,114 tests, 0 fail. On the set, tree `81f9f58625c3`: 408 files, 4,241 tests, 0 fail.

## 2026-12-26, 19:15 UTC: WORKFLOW, `pass3-student-screens-2` in two

`workflow-student-screens-in-three/WORKFLOW-SPLIT-PASS3-STUDENT-SCREENS-2.AFTER-62ae933e.patch`, `244fc55bb47cf5bf2011d3c6547ceb90de3a9f6671bf84e5f0f73d0b82b00b7e`. On the fourth set `a03ea60b50c3` with `62ae933edd46` before it: tree `87b82c2b8f88`, ledger 0. Tests and the workflow only. It does not apply without `62ae933e`, nor on bare main: Gate Rider's step comes with the set. **It needs the integrator's word.**

| Job | Drivers | Seconds, the Chromebook lane's run on tree `056678f60a8b` |
| --- | --- | --- |
| `pass3-student-screens-2` | the other 17, `stepAlgebraFirstOperand` (504) among them | 1,192 |
| `pass3-student-screens-3`, new | `feedbackReasons2`, `newStudentViewBarText`, `newStudentViewSecureTest`, `gateRider` (605), `blankSubmit` | 1,157 |

- Each has its own checkout, browser and server, and 35 minutes as before. The 79 `run: node` lines of the file are the same before and after. The planner names both.
- `ciLongJobSplits.test.mjs` now holds all 22 by name and command, once each, and neither half above 35 minutes. Four planted faults red: a step dropped, a step in both, 45 minutes, no server.
- 44 test files that read the workflows or the areas: 550 tests, 0 fail. **The worksheet audit: TAKE** (19:25). It ran both jobs once in the new form: 1,176 s and 1,124 s, all 22 commands pass.

## 2026-12-26, 16:05 UTC: Back from My Path and Tests; the fourth set's newer end tree

**`new-view-opens-at-the-top/NEW-VIEW-PAGE-OPENS-AT-ITS-TOP.R3.patch`,** `6c803a93f735b50e55b11ab3a34512265ad7091738fabc9befa3bbee3368d9af`, tree `2a9a52325e65` on main `f92c3c2183ee`, `a40d59ce3780` on the fourth set `a03ea60b50c3`. Ledger 0. **It takes the place of `0be8d24bd73f` and of R2 `507f804170fc`,** which both had the student polish audit's TAKE. Behind `NEW_STUDENT_VIEW`, which is off.

- **The fault the audit found:** Back from My Path put the list at its top. Seen, and Back from Tests too: 0 px, left at 224 on a phone and at 57 on a tablet and a laptop. Both pages load on demand. Their loading screen is short, so when the history entry was written the browser had 0 to keep.
- **R2:** the frame keeps the place itself, as it was at the press, and puts it back when the page has room. A student who scrolls or presses meanwhile has the page. The note says the fault on main is on phones too.
- **R3, a small case the audit found in R2:** Forward to a second visit of a page opened at the first visit's place. Each visit has its own now.
- The check's part for this: 42 of 42 at three sizes, and 42 of 42 in a browser with no key for its entries. Each new line was seen red on the version before it. **R3 has the audit's TAKE** (16:05). On tree `4c917fae8488` (the set, R3 and WORKFLOW): 69 platform files, 856 tests, 0 fail; `pass3-student-screens` asked 1, ran 1, passed, 8 of 8 commands, 1,627 s.

**4D, then 22.R8, on `a03ea60b50c3`:** `5a9f2a846d88`, `99eb1d05cc82`, ledger 0. Browser jobs on the second tree, those that draw a sheet or open the check before assigning: asked 4, ran 4, passed 4 (`app-urls` 1,385 s, `question-editor` 296, `every-question-renders` 313, `teacher-new-view` 749). The planner names 67, as it goes by `src/**`; `pass3-student-screens` passed on `c19e15946859` with both in; the other 62 were not run.

## 2026-12-26, 14:50 UTC: on main `f92c3c2183ee`, and on the fourth set `25d7b23ae8eb`

Nothing of this list is on main yet. Ledger 0 for each.

| Patch | sha256 | Tree on main | Tree on the fourth set | State |
| --- | --- | --- | --- | --- |
| 4D, then 22.R8 | `382750f9`, `c6e06b67`, same files | `7fb5475cada7`, then `09b3db42c541` | `2642c58ef3dc`, `0a7dbaf0264c` | TAKE; land after the fourth set |
| `NEW-VIEW-PAGE-OPENS-AT-ITS-TOP` (N38) | **cut again, code changed:** `0be8d24bd73f89f9a3622f07093b501f4ef08fb89d158c12acb876fc0029630c` | `f5b7bc06fbb9` | `f6788b65d16f` | to be read again |
| WORKFLOW | **cut again, smaller:** `62ae933edd469309c83813c537dbe7968f28c9047d5ebc41af96a0b7b226ed5c` | `5d9b18ff6850` | `ba1915aa908c` | to be read again |
| `GRADE-CARD-SAYS-IT-ONCE` | `5dbf8648` on main; `.ON-FOURTH-SET` `c88e6fcc` | `7569081aa3bb` | `77cd568f8cff` | records only between the two |
| `HEADING-WEARS-OUR-RING` | **cut again, records only:** `372e0a1ec17b1c5d7b00bdb31bb0243e6c2ad0e1e80233020754af45dd580e5c` | `a6fe0075a239` | `9f9e7e22ff0e` | |
| `CAN-REOPEN-NEEDS-A-PASS` | `582bdfe7`, same file | `e8dec358215b` | `fe1bf1e05fb0` | waits for the owner |
| `WHY-THIS-STEP-INSIDE-ITS-BOX` | `8998b952`, same file | `f5316880767d` | `e7c79f711b1e` | waits for the owner |
| 24.R2 | `680fbd93`, same file | `76cbf22fbed9` | `c0fd6296c027` | waits for the owner |
| `WORKSHEET-25-LINES-SET-WELL` (row 505) | **cut again, one line of code:** `9d4d0e14204de85c26aa82e8aa363110566fbe4968fdb671d0b14838c6b9e446` | `64ace12add94` | `4f7a59e54fa8` | waits for the owner |

All that does not wait for the owner, on the fourth set: tree `c19e15946859`. After 4D and 22, 24.R2 and 25 need their ledger records joined.

- **Platform tests,** everything of the table together on the fourth set, tree `4d78002e6dfd`: 399 files, 4,156 tests, 0 fail.
- **Browser:** `pass3-student-screens`, with the new step, on what does not wait for the owner, tree `c19e15946859` on the fourth set: asked 1, ran 1, passed, 8 of 8 commands, 1,602 s. The new step took 105.
- **First load,** the table together against the fourth set: 0 bytes at sign-in, student Home and teacher Home, file names held still.
- **After 4D and 22,** in `worksheet-after-4d-and-22/`, records and a note joined, no line of code changed: `WORKSHEET-24-AFTER-4D-AND-22` `ffc3d843b9bef91f698c1311109c227bd573d603dda5fd29a629f1d0c9a3db12`, tree `a8d03fcaff16`; then `WORKSHEET-25-AFTER-24` `c87a4efeef957f71b5c800b3f5a6eb1eb4c743ec0160ef0e6637a5ea7ad50400`, tree `6c010fb496aa`. The second also applies without the first: `0686ae4029fb`. Ledger 0 for each route.
- **The worksheet audit, 26 December, 14:53:** its words stand for 4D, 22.R8 and 24.R2; TAKE for WORKFLOW `62ae933e`; TAKE for 25 `9d4d0e14` on the owner's yes.
- **N38 is still a fault on main.** The view's own frame now scrolls a new page to its top, but before App has written its history entry. Measured on main alone: Back from an assignment puts the list at its top (0 px, left at 57) on a tablet and a laptop, and a Recovery opens 57 to 523 px down. With the patch, which takes the place of that scroll: all right, on a phone too.
- **WORKFLOW** now adds one step only, `newStudentViewScreens.mjs` in `pass3-student-screens`, which took 19 to 25 of its 35 minutes in CI today. The bar check stays where main has it.
- **WITHDRAWN: the question row at larger text** (`eff158cd` and its join, in `withdrawn/`). Main's new question frame cures the row. Of 72 places measured on main alone, one real overlap is left: 769x1024, the large-text student, browser text at 200%. With the row 167 lane's `dc63cf64` and this patch on top, a new overlap came. That lane is told.
- **Row 505's first cut (`55f7485b`) was red** in two tests of `worksheetPagesAsRead.test.mjs`: it used a call the tests' page does not have. The new cut uses a plainer one, with the same result in a browser. Its last whole pass, before that one line: 171 sheets, 3,069 pages to 3,066, nothing over a foot, no line that starts with a mark.
- **Row 497 is gone,** read on all 171 sheets.
- `student-teaching` on tree `07ee6e7c5f5f` ended red: one step, `referenceCards.mjs`, a first page that did not load in 15 seconds. No verdict; it was run for "Why this step?", which waits for the owner, so it is owed then. `polish-screens` passed on that tree.

## 2026-12-25, 23:52 UTC: the lines of a printed sheet (walk row 505)

`WORKSHEET-25-LINES-SET-WELL.OWNER-GATED.patch`, `55f7485bfe007b77ca949c5a3f955b485c523cbb9a708273852f13addde522c7`, tree `27fced8c155f` on `07714767a9ef` (the third set's new head), `d7ed269b4024` on the fourth set. **OWNER-GATED:** every printed sheet. No server function, no new words. Ledger 0.

![Before and after](worksheet-whole/lines-set-well-before-after.png)

- The title's letters stand as written; the instruction runs across the page; the mark after a formula stays with it; a paragraph does not end on one short word.
- Every built-in lesson, three sheets each, laid out in a browser: 171 sheets. On the first cut, 3,069 pages became 3,065, nothing crosses a page's foot and nothing runs wide. Student sheets, with the site's own type: 3 lines started with a mark, now none; 10 lines of one short word are gone.
- The final cut also keeps the air round a tall line on an answer key. The same pass on it, and the platform tests, are running.
- After 4D and 22, only its ledger records must be joined.

**N9: claim dropped, nothing pushed.** The empty-states lane's `REFUSED-SAVES-SAID-PLAINLY` covers it.

**Trees on `07714767a9ef`:** CAN-REOPEN `50aa5a16988b`, GRADE-CARD `98a662438093`, HEADING `b83d523e28e7`, OPENS-AT-ITS-TOP `263ebf440c6e`, WORKFLOW `a4ad34f19c2e`, WHY-THIS-STEP `06010855bfce`, 24.R2 `c6231c6c495d`.

**Runs:** CAN-REOPEN, 326 platform files, 3,366 tests, 0 fail. `pass3-student-screens` in its new form passed on tree `07ee6e7c5f5f` (base `1d0c8fcc1c88`), 1,376 s.

## 2026-12-25, 23:15 UTC: three rows of the new student view (N82, N42 with N115, N29)

`slice-patches/new-view-assignments-say-it-once/`, each alone on `1d0c8fcc1c88`. All behind `NEW_STUDENT_VIEW`, which is off. Server functions touched: none. First two: tree `4391c3ad9ac7` in either order.

| Patch | sha256 | Tree |
| --- | --- | --- |
| `CAN-REOPEN-NEEDS-A-PASS` (N82) | `582bdfe7555cb71887dd013ee1c783aba3b149a7add44f42f2633c18fcde0bcb` | `11f8363dc38b` |
| `GRADE-CARD-SAYS-IT-ONCE` (N42, and N115's results page) | `5dbf8648affb936004c950fcc1f6628b161fd3e71bbc48d2eac51217789ec46a` | `88d1411aafd1` |
| `HEADING-WEARS-OUR-RING` (N29) | `9b25433b51000e5994e36354b718aff4ccc271ac432643df632074d342b53ebc` | `411504c10731` |
| the same, `.AFTER-THE-QUESTION-ROW` | `768a407a02ac692bc96f5e4a18ab4da87c71f31e8a7e8369c63bbba55bf53e2d` | on this lane's other five and the two above: `7baa293a5c59` |

- **N82.** With no Late Pass held, "Can reopen" is empty and says "A Late Pass can reopen closed work. You do not have one right now. Your closed work is under Done." Each closed assignment is then in one tab with one button. With a pass held, nothing changes. **One result to know:** such a row now offers "Try again (no credit)", as other closed work does, where it said "See results"; its page still has both. ![Before and after](worksheet-whole/can-reopen-before-after.png)
- **N42, N115.** The large dash goes where a sentence already gives the reason, and a held grade is said once and explained once. **Left:** "Awaiting teacher release" before the first answer is in the workspace students use today. ![Before and after](worksheet-whole/grade-card-before-after.png)
- **N29.** The box is there only for a student using the keyboard; with a mouse none is drawn. It is kept, as a keyboard needs it, in the product's blue.
- Every new test was seen red without its change; one check that a planted fault got past was made stronger. Ledger 0 for each and for all together.
- The records of the grade card meet `N96-SECTION-NAMES-WHOLE`, and those of "Can reopen" meet the walk lane's `1-PHONE-ROW-SAYS-WHEN-DUE`. No line of code collides.

- **N82 is OWNER-GATED** (the lead, 22:49): it changes words. The line is with the lead.
- The platform tests that read these files are running; no count yet.

**On the fourth set** (tree `1b5c06bf98b3`, 82 commits on `1d0c8fcc1c88`; its commit 44 is the interval display, the same code and test lines as `b56985893d5c`):

| Patch | There |
| --- | --- |
| 4D `382750f9`, then 22.R8 `c6e06b67` | same files; trees `8b8bebdb6cad`, `908c241d0095`, ledger 0. **They land only after the fourth set** |
| 24.R2 `680fbd93` | same file, alone: `c74535fe6c38`. After 4D and 22 its note must be joined |
| `NEW-VIEW-PAGE-OPENS-AT-ITS-TOP`, WORKFLOW, `WHY-THIS-STEP` | same files, each alone: `2eecd3b6c8ee`, `0ba27402bced`, `1fafcb07a95b` |
| `CAN-REOPEN`, `HEADING-WEARS-OUR-RING` | same files, each alone: `d87bec8f6e44`, `494ad9040d67` |
| `GRADE-CARD` | records joined with N96: `.ON-FOURTH-SET`, `c88e6fcc0a6baf76257588f47ecc82276ecede9498a67c011f3deb9a78de80a9`, tree `4737c306d08b` |

The last three together: `ee9d3aba2584`, ledger 0.

**`polish-screens`** on tree `5fc6d5d43ccb` (base `692792e8d1e6`, with this lane's patches for the student's screens): asked 1, ran 1, passed. The three jobs on tree `07ee6e7c5f5f` (base `1d0c8fcc1c88`) are running.

## 2026-12-25, 22:55 UTC: everything on the third set, `1d0c8fcc1c88` (pull request 1015)

| Patch | On `1d0c8fcc1c88` |
| --- | --- |
| Question row: `dc63cf64`, then `eff158cd`, then the join | same files; tree `492425702e2f`, ledger 0 |
| `NEW-VIEW-PAGE-OPENS-AT-ITS-TOP` `98b28ce6` | same file; tree `75052d9279f7`, ledger 0 |
| `WORKFLOW-CI-RUNS-THE-NEW-VIEWS-SCREENS` | **cut again**, `6bbeeda570dc536fe150cd35f49921050735123ece9ae5d2982fb50d4ca5f3f5`, tree `96a0117f512a`: a neighbouring row of its test had a name more. 404 tests, 0 fail |
| `WHY-THIS-STEP-INSIDE-ITS-BOX` `8998b952` | same file; tree `c79dad8f8337`, ledger 0 |
| 24.R2 `680fbd93` | same file; tree `8a7e8be16246`, ledger 0 |
| 4D `382750f9`, 22.R8 `c6e06b67` | apply, trees `ce2eeb4056dc`, `5feca9ff61f3`, ledger 0; **not to land yet:** the interval display they stand on is not in this set |

The five patches for the student's screens, laid together: tree `07ee6e7c5f5f`, ledger 0 in one step.

**The job in its new form,** `pass3-student-screens`, ran once on the second set (tree `5fc6d5d43ccb`): 1,275 s here, of which the bar check 532 and the screens 150. Both passed. The job was red by one older step, `matrixLabFeedback`; it is red on `692792e8d1e6` by itself, and green on `1d0c8fcc1c88` by itself. The job runs again on the third set with everything in.

**"Why this step?":** the whole browser file 456 of 456; 300 platform files, 3,027 tests, 0 fail; first load 0 bytes.

## 2026-12-25, 22:10 UTC: "Why this step?" inside its box (walk row N27); N87 is not there any more

`why-this-step-heading/WHY-THIS-STEP-INSIDE-ITS-BOX.OWNER-GATED.patch`, `8998b952f05c7ce393ce3253ac319eb25e5c99a6deb6da10dbfb9764c0eb4dcf`, tree `603b66d8661c` on `692792e8d1e6`. **OWNER-GATED:** students see this box today, on Classwork, in both views; the walk page has it as the new view's only. No words change. The heading is the box's legend, which a browser draws across the edge. Red without the change on a laptop and a phone.

![Before and after, on a phone](worksheet-whole/why-this-step-before-after.png)

**N87, "Question complete" half under the lesson strip: not seen.** Reopened finished questions at three sizes, and one finished by a real Submit at four, in both student views: the label is whole and uncovered. Not tried: the last question of a section. Nothing built.

## 2026-12-25, 21:15 UTC: a page of the new student view opens at its top (polish walk row N38)

`new-view-opens-at-the-top/NEW-VIEW-PAGE-OPENS-AT-ITS-TOP.patch`, `98b28ce663ed042aa555f059214286b5184cbfa9450b9520e71a0434c6f24372`, tree `fb00b162378a` on `692792e8d1e6`. Behind `NEW_STUDENT_VIEW`, which is off; no new words.

- **The fault is wider than the row:** a phone, a tablet and a laptop alike. Grades, Home and an assignment's page opened as far down as the page before had been left. The Recovery lane met it too: the result page after a press on Grades opened 157 to 259 px down, a Recovery 158 to 562. That lane leaves the scroll to this patch.
- **The cure is in the view's own frame:** App writes one history entry for each page opened by a press, and the frame scrolls just after it. Scrolled before, Back would lose the student's place; the check caught that in the first try.
- `newStudentViewScreens.mjs` whole: 70 of 70 on the first cut; six lines more since, for the timed Recovery, run by themselves, 12 of 12 for Recovery. Three sizes, and two for a Recovery; without the change every "opens at its top" is red, and Back is green. Ledger, order test and lint 0.
- First load 0 bytes, and the whole built site is the same file for file with the switch off. 551 platform files that read these files, the browser checks or the source: 5,497 tests, 0 fail, on the cut before the timed Recovery was added to the browser check; the tests that read that check ran again, 66 of 66.
- **WORKFLOW: `WORKFLOW-CI-RUNS-THE-NEW-VIEWS-SCREENS.patch`,** `62161babbc4031acaf9aca634409fa9364e5613f56234bb01e5605e9bd9edc2e`, tree `1f7605feb640` on `692792e8d1e6`, by the lead's word of 21:38. No job ran that file. It goes in `pass3-student-screens`, 9 of its 35 minutes on CI. The bar check moves there too: it was in `pass3-student-screens-2`, which took 23 to 27 minutes before `blankSubmit` joined it, and the two question-row patches make the bar check minutes longer. **Land it with or before those two.** With it: three files that start the job, a row and seven names in `pass3BrowserDriversInCi.test.mjs`; 401 tests over the workflows and areas, 0 fail; three planted faults red. The job in its new form, and `polish-screens`, are queued on all of this together (tree `5fc6d5d43ccb`).

## 2026-12-25, 21:08 UTC: second pass of the printed sheets on the second joined set

Every built-in lesson, three sheets each, laid out in a browser on `692792e8d1e6` and compared with the pages the audit took (`b83311d74d2b`, on `ec2d0ec5700a`). **Nothing that prints has moved but the lessons' own words.**

- 165 sheets are in both. **147 are the same page for page, to the letter.** 18, of 6 lessons, differ only where a lesson was reworded ("in x and y", "in terms of x", the ticket-booth question's labels); one of them, the honors substitution lesson's student sheet, goes from 27 pages to 28.
- 6 sheets are new: the two lessons of our own, 12 to 17 pages each. No box over the foot, nothing too wide, no part without its picture.
- Over all 171: no question crosses the foot, none runs wide. Read by the layout, not looked at one by one.

**The question row is cut on the row 167 lane's new cut** (`dc63cf64e4c1`, which mends its own red): `NEW-VIEW-SAYS-WHERE-AT-LARGER-TEXT.patch` is now `eff158cdb04e2522d4b6a109e5ce72ece4d77107bdfad08f227d6116cae96554`, tree `689f83f03416` on `692792e8d1e6`; the join is the same bytes, now `JOIN-WITH-dc63cf64`, tree `070070904558`. The files at the end are the same as before.

## 2026-12-25, 20:45 UTC: the tests' cure, and the question row at larger text

**Set C is in the integrator's second joined set,** `92c7fee40ce2`. Its last browser jobs ended: 7 asked, 7 ran, 7 passed, on `1320d464eb1e`.

**On `692792e8d1e6`,** the set's newer head: the sheet's tests 128 of 128 there. 4D (`382750f9`, tree `c04da03c2ee5`) and 22.R8 (`c6e06b67`, tree `601aac27ede0`) are cut on it with the interval display: no line of code or test differs from what the audit took; 130 and 143 of the sheet's tests, 0 fail. 24.R2 (`680fbd93`, tree `1487dbafefc2`): 16 questions now, as one stood in a lesson that left. The two question-row patches apply unchanged, ledger 0.

**WITHDRAWN: the integrator mended the tests itself, in the same way.** The audit found this lane's rule for the word "press" too loose, rightly. **`WORKSHEET-TESTS-READ-OUR-OWN-LESSONS.patch`** (`1045f838f732`, tree `b2e72a73a140` on `92c7fee40ce2`), tests only. Eight worksheet tests were red there: two built-in lessons had become test lessons (`4c5d09c6e`), and they account for all eight. The sweeps read `tests/fixtures/lessons` too, so 171 sheets and 1,729 questions still hold. One number moves, 812 to 802 parts with choices, and one floor is stricter. It is valid whether the two lessons stay out or come back. With the audit.

**`new-view-question-row/`: the new student view, "Classwork, Question 3 of 4" under Previous** with the browser's own text at 150% or 200%. The view counts its layout in ems, so a tablet held upright, or a phone on its side, had the phone's layout and nobody's row: at 200% "Show progress" ran off the screen too. The row there is the tablet's now; a phone held upright keeps its own. Behind `NEW_STUDENT_VIEW`, which is off. On top of the row 167 lane's `85e273ffdf0b`.

| | sha256 | Tree on `92c7fee40ce2` |
| --- | --- | --- |
| `NEW-VIEW-SAYS-WHERE-AT-LARGER-TEXT.patch` | `8c8bc58c0f3fd6016731a87b9cdb107825091a649696f8b5dfb092131bc2438a` | `7ef0c3e979df` on `85b3896e3396` |
| `JOIN-WITH-85e273ff.RECORDS-ONLY.patch`, for one pull request | `c9e0228dff5dd8bc6f2d6bc5b2f341d038f724059d01d3ba7335c979df5d7e5a` | `ff8fb58001cf` |

Ledger 0 on its parent, and 0 over the two with the join; order test and lint 0; 328 platform files that read these files or the browser checks, 3,294 tests, 0 fail. `newStudentViewBarText.mjs` whole: 84 of 84 lines, and red without the change. Three planted faults red. `85e273ffdf0b` by itself leaves `touchSurvivesScreenshots.test.mjs` red, by one screenshot in its browser check; this patch mends that line. `pass3-student-screens-2`, which runs it, passed in CI's own steps at 21:27; `polish-screens` is running.

![Before and after, a tablet held upright at 150% text](worksheet-whole/question-row-at-150-before-after.png)

## 2026-12-25, 19:26 UTC: SET C, the printed worksheets as one series (Q542)

**READY.** Rows 9 and 13: 29 commits in `slice-patches/set-c/`, numbered for `git am`; this lane pushes to its own branch only, so there is no branch `claude/lanes-set-c`. Every commit is the file its audit took, unchanged. Audit's word on the whole: TAKE.

| | |
| --- | --- |
| Base | head of pull request 1013. Laid and tested on `3ddc815015ae`; goes on unchanged at `6a770f227557` (one line of one integration test) |
| End tree | `1320d464eb1e` on the first, `91439f693a5f` on the second |
| Order | 2, 2B, 3 (row 9); 4, 6, 4T, 4E, P, PT, 5, 5B, 7, 7G, 8, 9, 10, 11, 12, 14, 15, 16, 18, 19, 20, 21, 17, 13, 23.R2 (row 13); the join, records only |
| Ledger | 0 from the base in one step, on both; 0 for each on its parent; order test 0; lint 0 |
| Platform tests, end tree | 325 files that the set changes, that name its files or that scan the source: 3,278 tests, 0 fail, 0 skipped |
| `tests/tools`, plain checks | 2,161 of 2,161; 17 of 17 exit 0 |
| First load | 0 bytes by content on sign-in, student Home and teacher Home |
| Tests lost | none; every test name of the base is still there |
| Files shared with 1013 | `vite.config.js` only, two lines of ours in their own hunks |
| At release | no function, rule, index or workflow |
| Browser (rig `308fa23a5`, alarm proved, CI's fonts) | 7 asked: `teacher`, `question-editor`, `polish-screens` passed; `app-urls`, `every-question-renders`, `student-representations`, `teacher-new-view` passed as well, by 20:27. The audit ran five of its own |

**After set B, which brings `INTERVAL-KEEPS-BOTH-ENDS`:** 4D, then 22.R7, both at TAKE. **24** is at TAKE and OWNER-GATED.

## 2026-12-25, 16:27 UTC: the owner's yes to the rest; the whole order on `main` `ec2d0ec5700a`; 23, new

The owner said yes in the lanes lead's chat at 16:02 UTC to group 6: O61, O8, O57, O60, O27. So every patch here has a yes to build, and the merge is asked by number.

- **4 to 21, 17, 13 and 4D are cut again,** ledger records only, as polish set A brought a ledger file they all write. 4E no longer brings the title's colour: `main` has it. Every patch: ledger 0 on its parent, order test 0. Three new joins; from `main` over 2 to 23 in one step the ledger is 0. First load: 0 bytes by content on all three pages, `ec2d0ec5700a` against the tree after 23.
- **Near tests on the tree after 23:** 317 files that read what the order changes or scan the source, 3,159 tests, **1 fail, this lane's own:** PT's list of the sheet's loads did not name 23's new file. 23.R2 names it (tree `87c2d8fbd0d6`); that test passes, and the 258 files that scan the source or hold the sheet's tests ran again on R2: 2,481 tests, 0 fail. **On the tree after 22** (`0c5c56159ade`, with 4D and its partner): 320 files, 3,181 tests, 0 fail, 0 skipped; tools 2,063; the plain checks named here exit 0. On both, `tests/tools` 2,063 of 2,063; theme colours, answer acceptance, authoring boundary, authoring v5 and lint exit 0.
- **23, paper speaks of paper (O57).** The seven sentences in the table further down, in 44 built-in questions, are said for paper on the sheet, the teacher copy and the key. The lesson and the screen do not change. Four tests, ten planted faults, all red. No other word of any built-in question changes.
- **24, OWNER-GATED: nine more sentences,** in 17 built-in questions, that were not in the table he read. The audit found six of them. Built on 23, five tests, ten more planted faults, all red.

| On paper today | How many | In 24 |
| --- | --- | --- |
| Select a choice to see it drawn. (or ", then decide.") | 6 | Left out |
| Now use the Systems Workspace. | 2 | Left out |
| After you select one, the lab tells you which width and size that element counts. | 1 | Left out |
| Use the inverse workspace to undo f(x) = … | 2 | Undo f(x) = … |
| … explain each answer to yourself before you enter it. | 1 | … before you write it. |
| Choose the kind of change, then type how far (or the scale factor). | 1 | … then write how far … |
| Simplify √98 in the Radical Workshop. | 2 | Simplify √98. |
| Now without the workshop: simplify each difference. | 1 | Simplify each difference. |
| (The grid snaps to halves.) | 1 | Left out |

Left as they are: "use technology", "the matrix calculator" and "run linear regression", which a student does with a calculator beside the paper. DOL3 Review Honors, question 11, also asks for a line "by moving the slope and the intercept yourself"; new words alone may not mend it.

- **22 is cut again on 4D** (R7, `d0707729816b`, tree `0c5c56159ade`), before the shuffle, by the lead's word. Same code; ledger, order test, lint and theme colours 0; the sheet's own tests 143 of 143. 4D and 22 as one pull request need no join.
- **4B and 4C wait** for the choice-shuffle pair on this `main`.
- **Owed before READY:** the audit's word; CI's browser jobs on the end tree.

## 2026-12-25, 16:05 UTC: 2, 2B and 3 on `main` `bbd2fce5a9fd`

1 is on `main` already. 2 and 2B are the same files; **3 is cut again (R2), ledger records only.** Hashes and trees are at the top of `slice-patches/README.md`. Ledger 0 for each on its parent, and 0 from `main` over the set with the new one-record join (1 without it); the ledger-order test passes after each. On the tree after 3, every platform test that reads these files or scans the source: 264 files, 2,598 tests, 0 fail, 0 skipped. **CI's browser jobs on the tree after 3** (`aee0cde3f1db`, rig `308fa23a5`, alarm proved, CI's fonts): 6 asked, 6 ran, 6 passed: `teacher`, `teacher-drafts`, `question-editor`, `honors-ccmr`, `polish-screens`, `teacher-new-view`. The lead lists 2, 2B, 3 and the join as READY ON MAIN.

## 2026-12-24, 15:15 UTC: the firm base, checked for 1, 2, 2B and 3

Commit `0ebb7031917e`, tree `62ee00308b54`. The cheap check only; nothing was cut.

| Patch | On the firm base |
| --- | --- |
| 1 | **Already in it,** whole, inside polish set A. Not to be applied again |
| 2 | Applies, same sha256. Tree `a2111a9db49b`; ledger 0, order test 0, own tests 57 of 57 |
| 2B | Applies on 2, same sha256. Tree `79af3f75457a`; ledger 0, order test 0, own tests 58 of 58 |
| 3 | **Needs a new cut when its turn comes.** One ledger record clashes: `assignmentWorksheetPdf.js.json`, which set A brings for its one line there (a sheet printed from the dark theme is dark ink on white). 3's code and tests apply as they are; own tests 63 of 63. Held for the owner |

The joins 1 to 2B and 1 to 3 do not fit there, as 1 is in the base. If 2 and 2B land as one pull request they need a new records-only join; one after the other they need none.

## 2026-12-24, 14:55 UTC: this lane has stopped building

By the lead's rules of today. The integrator has since put printed worksheets on line 2 of the priority list. For 1, 2, 2B and 3 the next step is the cheap check on the firm base, tree `62ee00308b54`, when the lead names its ref; everything after 3 stays as it is. Until then nothing is built, cut or run here. Nothing was running. Every patch is audited, and waits.

`main` is `0949942742b6` (#990 to #993). Cheap check only: every patch file applies with the same sha256, ledger 0 with each of the seven joins and for 4B, 4C and 22 each on its parent, the ledger-order test passes, the sheet's own tests 139 of 139 (tree `b81f3a710a62`), no shared file. The trees in `slice-patches/README.md` stay those of `8397800f19fe`; the firm base is still to come. Of the open pull requests, only #871, #872 and #989 share a file with this lane: `vite.config.js`, with P.

## 2026-12-24 (UTC): 22.R6 is audited

The audit's word on `22.ON-4C.R6` (`ed95d787f0af`) is TAKE, passed on to this lane by the lead. It is not on the audit's own status page yet. **Nothing here is owed by this lane now: every patch from 3 on waits for the owner's answers** (O8, O57, O60, O61).

## 2026-12-24 (UTC): `main` is `8397800f19fe`

#988. It shares no file with this lane, nor with the shuffle pair. Every patch file applies with the same sha256; ledger 0 with each of the seven joins and for 4B, 4C and 22 each on its parent; the ledger-order test passes; the sheet's own tests pass after 22, 139 of 139 (tree `ebcdac874561`). New trees are in `slice-patches/README.md`. 
**The suite with everything in,** the shuffle pair's new cut and 22.R6 last, on `main` `45f9341d7e24` (tree `e595cd87967f`): 23,149 tests, 23,147 pass, 0 fail, 2 skipped for want of the emulator; `tests/tools` 2,051 pass; every plain check, build, budget and lint exit 0; ledger 0 for 22 on 4C. Not run there: browser and emulator jobs. It is not started again for this move.

## 2026-12-24 (UTC): `main` is `45f9341d7e24`

#954. It shares no file with this lane's own patches. Every patch file applies with the same sha256: whole-stack ledger 0 with each of the seven joins, ledger 0 for 4B, 4C and 22 each on its parent, the ledger-order test passes, and the sheet's own tests pass after 22: 139 of 139 (tree `e595cd87967f`). New trees are in `slice-patches/README.md`.

The choice-shuffle lane cut its pair again for this `main`: patch 1 `4047cd73c22c`, 2C `1ff2c000f49f`. 4B, 4C and 22 stand on those. The whole suite was not run again here; the run below, on `96734c77e0d3`, had the pair's cuts before these.

## 2026-12-24 (UTC): `main` is `96734c77e0d3`

#928, accessibility. It shares no file with this lane. Every patch applies with the same sha256, whole-stack ledger 0 with each of the seven joins; new trees are in `slice-patches/README.md`. It changes `LessonPreflightModal.jsx`, a screen the 16 pre-flight browser jobs open, so CI's run on the pull request is the word there. The runs below, on `df50a21a8c9c`, count.

**The suite on the whole order with 22.R6 last,** tree `5c5c7089309e` on this `main`: 23,044 tests, 23,042 pass, 0 fail, 2 skipped for want of the emulator; `tests/tools` 2,035 pass; every plain check, build, budget and lint exit 0; ledger 0 for 22 on 4C. Not run there: browser and emulator jobs.

## 2026-12-24 (UTC): what is missing from the paper, counted; 22, new

**On `main`, 641 of the 1,729 built-in questions print without something the screen shows: 502 without their choices, 82 without their cards or tiles, 57 without a graph. 467 more ask more than is printed. After this lane's patches: none.** This page first said "cannot be answered", which was too much. The audit confirms the count by its own method and read 60 of its 587 questions without choices or cards: 29 cannot be answered from the sheet, 8 can in part, 23 can in the student's own words. 13 of the 57 graphs are not needed for the answer, and 151 of the 467 lose only a word such as "Simplified". 4 cures most, then 5, 7, 8 and 15; the count after each is in `slice-patches/README.md`. 1 to 3 cure none of it.

**A correction.** "Every question prints whole" was true of the built-in lessons only. A teacher can write kinds of question that no built-in lesson holds, and some of those still lost a part without a word: a system's three planes, cards that match forms of a line, a scatterplot to run a regression on, a matrix to reduce.

**22 mends that. It waits for the owner's yes.**

- A question about three planes prints its choices. The lesson files in this repository hold six of these questions; the demo school's "Three Equations, Three Unknowns" has four.
- **It goes last, on 4C, by the lead's ruling, now R6;** 17, 13, 4D, 4B and 4C are the cuts on 21 the audit passed. **Mended after its audit.** A tool question with short words ("Solve and classify the system.", "Factor the quadratic as (x + p)(x + q).") printed without its equations and got no line. The tool's own numbers are looked for in the words now; if they are not there, the line. Twenty short prompts, on every built-in tool question of 25 kinds: all get it. R6 also hears that a value is not an equation to graph: "Graph the line, then find y when x = 2.", "Find the inverse, then solve f(x) = 5." R5 was silent there. A word problem with no formula does not, nor does any built-in question. The words may put it another way: "slope 2 through the origin", "y = 1 + 2x", "the cube root of 54". **Known limits:** where a tool holds a single whole number and nothing else, the same number in the words by chance hides the loss; and a wording nobody thought of may get the line without need, which is why it says "may".
- **Three built-in questions still lost something, also after 4C.** They ask to follow a value through a function machine, and "x = 5" was on the screen alone. It prints under "Given" now.
- Any kind of question that nobody has read on paper gets one line. The list of those that have been read is in `worksheetScreenOnly.js`. A kind added to the platform later gets the line by itself, and a new built-in lesson that holds one turns a test red until somebody has read it.
- No built-in question gets a line.

**The headings alone at the foot of a page,** "Practice" on page 3 and "Exit ticket (DOL)" on page 6 of the demo lesson: on `main` as the walk saw them; after 3 none.

![One question of the demo lesson, before and after](worksheet-whole/three-planes-before-after.png)

The picture is drawn in the browser. In the PDF the work boxes have no lines, before or after, until 13.

**Words for the owner to choose:**

| Where | Proposed |
| --- | --- |
| A question about three planes | The 3D model is on the screen only. Open this question in MathMaster to turn it. |
| A question the sheet may not hold all of | Part of this question may be on the screen only. Open it in MathMaster to see all of it. |

**By lesson, on `main`:**

| Lesson | Questions | Choices not printed | Cards or tiles not printed | Its graph not printed | Asks more than is printed |
| --- | --- | --- | --- | --- | --- |
| District DOL1 Technology Graph Analysis Review | 35 | 19 | 3 |  | 10 |
| Algebra1 DOL3 Review | 13 | 6 | 2 |  | 2 |
| Algebra1 DOL3 Review Honors | 16 | 8 | 2 |  | 3 |
| Algebra1 DOL5 Review | 26 |  |  |  | 12 |
| Algebra1 DOL5 Review Honors | 33 |  |  |  | 18 |
| Algebra1 DOL5 STAAR Format Practice | 14 | 7 | 7 |  |  |
| Algebra1 DOL5 STAAR Format Practice Honors | 18 | 8 | 10 |  |  |
| L2 Vertical and Horizontal Transformations of Linear Functions | 29 | 12 | 1 | 14 |  |
| L3 Slopes of Perpendicular Lines and Horizontal Vertical Lines | 29 | 12 | 2 |  | 12 |
| L3 Slopes of Perpendicular Lines and Horizontal Vertical Lines Honors | 29 | 13 | 1 |  | 12 |
| T1 L1 Solving Linear Equations | 37 | 13 | 2 |  |  |
| T1 L1 Solving Linear Equations Honors | 38 | 15 | 1 |  | 3 |
| T1 L3 Modeling and Solving Linear Inequalities | 41 | 17 | 6 |  |  |
| T1 L3 Modeling and Solving Linear Inequalities Honors | 39 | 19 | 4 |  | 2 |
| T2 L1 Solving Systems by Graphing | 34 | 15 | 4 |  |  |
| T2 L1 Solving Systems by Graphing Honors | 38 | 19 | 3 |  | 3 |
| T2 L2 Solving Systems by Substitution | 40 | 18 |  |  | 6 |
| T2 L2 Solving Systems by Substitution Honors | 39 | 14 | 1 |  | 6 |
| T2 L4 Graphing Inequalities in Two Variables | 35 | 11 |  |  | 6 |
| T2 L4 Graphing Inequalities in Two Variables Honors | 39 | 13 |  |  | 7 |
| T2 L5 Systems of Linear Inequalities | 33 | 14 |  | 1 | 4 |
| T2 L5 Systems of Linear Inequalities Honors | 38 | 16 | 1 | 1 | 5 |
| T1 L1-2 Properties of Integer Exponents | 21 | 6 | 1 |  | 9 |
| T1 L1-2 Properties of Integer Exponents Honors | 26 | 9 | 1 |  | 10 |
| T1 L3 Geometric Sequences and Exponential Functions | 18 | 6 | 1 |  | 3 |
| T1 L3 Geometric Sequences and Exponential Functions Honors | 23 | 7 | 1 |  | 6 |
| T1 L4 Rewriting Square Roots | 19 | 2 | 1 |  | 8 |
| T1 L4 Rewriting Square Roots Honors | 24 | 5 | 1 |  | 10 |
| District DOL2 Absolute Value and 3x3 Systems Review | 40 | 7 |  | 5 | 10 |
| L1 Absolute Value Transformations Bridge 20260828 | 20 | 7 |  | 12 | 1 |
| L1 Day1 Interval Domain Range | 17 | 2 | 1 |  |  |
| L1 Day2 Function Attributes Relations | 18 | 8 | 1 |  | 1 |
| L2 Day1 Parent Functions Key Attributes | 19 | 6 |  |  |  |
| L2 Day2 Transformations | 20 | 11 |  | 9 |  |
| L3 Inverse Linear Functions | 19 | 16 |  |  | 1 |
| L4 Operations on Functions Composition | 20 | 14 |  |  |  |
| T2 L3 Solving Systems with Matrices | 28 | 3 | 1 |  | 2 |
| L1 Operations on Polynomials | 32 | 7 | 2 |  | 14 |
| L2 Dividing Polynomials | 33 | 11 |  |  | 7 |
| L1 nth Roots | 35 | 12 | 1 |  | 20 |
| L2 Operations with Radical Expressions | 33 | 9 | 1 |  | 22 |
| L3 Rational Exponents | 31 | 8 |  |  | 20 |
| 1 Factoring Polynomials Honors | 31 | 7 | 1 |  | 23 |
| 2 Remainder and Factor Theorems Honors | 31 | 6 |  |  | 13 |
| 3 Radical Expressions Honors | 31 | 9 | 1 |  | 18 |
| 4 Rational Exponents Honors | 29 | 9 | 1 |  | 18 |
| 5 Solving Radical Equations Honors | 30 | 8 | 1 |  | 11 |
| 5 Solving Radical Equations Honors Step Algebra | 30 | 8 | 1 |  | 11 |
| 6 Unit Test Polynomials Radicals Honors | 19 | 1 | 1 |  | 14 |
| 1 Factoring Polynomials | 32 | 5 | 2 |  | 20 |
| 2 Remainder and Factor Theorems | 29 | 3 |  |  | 12 |
| 3 Radical Expressions | 28 | 1 | 2 |  | 21 |
| 4 Rational Exponents | 26 | 1 | 2 |  | 16 |
| 5 Solving Radical Equations | 27 | 4 |  |  | 3 |
| Algebra1 Thanksgiving Packet | 54 | 6 | 2 | 4 | 5 |
| Algebra1 Thanksgiving Packet Honors | 65 | 6 | 2 | 5 | 7 |
| Algebra2 Honors Thanksgiving Packet | 78 | 3 | 3 | 6 | 20 |

## 2026-12-24 (UTC): `main` is `df50a21a8c9c`, with 42 lessons changed; 20 is cut again

- **`main`** brought nine pull requests, among them new words in 42 built-in lessons (#959), which is what a sheet prints. Every patch from 1 to 4D applies, same files. Laid out again on the changed lessons, all 171 sheets: the same page counts, no sheet fails, nothing over a page's foot, and all 1,729 questions have an answer on the key after 2 with 2B.
- **4B and 4C** apply there too, same files, on the shuffle lane's new first patch (`623f969fb0f8`) and its 2C (`05b4de48d6f4`): ledger 0 at each on its parent, the sheet's tests 0 fail. **The suite on the whole order after 4C,** `57b73bf2569d`: 23,031 tests, 0 fail, 2 skipped; `tests/tools` 2,035 pass; plain checks and ledger exit 0.
- **1, 2 and 2B may land as one pull request or three:** the join 1 to 2B is cut. **Both teacher views print the same file after 2B alone,** worksheet, teacher copy and answer key. The 16 browser jobs that open the pre-flight pass on that tree, `62afd6ad58bc`, with rig `c37cab0f2`, no alarm.
- **First load** on `df50a21a8c9c`, by content: 0 bytes for the trees after 2B, 3, 20, 21, 17, 13 and 4D.
- **20.R2.** The audit laid out a long made-up question with two graphs: a page named the wrong graph, or said nothing. Mended, with its question as a test. Ten ways of breaking it all go red. 21, 17, 13 and 4D are cut again above it, same code.
- **The platform suite on the whole order after 4C,** `1a0b6e6661d2` on `60a4f37aa616`, with 20 as first cut: 22,690 tests, 0 fail, 2 skipped; `tests/tools` 2,031 pass; plain checks and ledger exit 0.
- **Emulators on the same tree after 4C:** all 39 node-side commands exit 0.
- **On `df50a21a8c9c`, each patch from 1 to 4D and each join:** ledger and `switchLedger.test.mjs` exit 0.
- **The suite after 4D, with 20.R2, on `df50a21a8c9c`,** tree `4de66f3d0501`: 23,013 tests, 0 fail, 2 skipped (they need the emulator); `tests/tools` 2,035 pass; plain checks and ledger exit 0.
- **The audit: TAKE on 20.R2 and 21.R2,** and its word stands on all the others, joins included. Its own suite after 13 with the join, tree `5412cdf3c559`: 23,004 tests, 0 fail, 2 skipped; first load 0 bytes. It could not break 20.R2 on all 171 sheets nor on 19 made-up long questions.

## 2026-12-24 (UTC): 1 to 3, what has run

- **Platform suite on the tree after 3,** `48782fea3ec3` on `5083a3cd6aac`: 22,503 tests, 0 fail, 2 skipped (they need the emulator), every shard exit 0; `tests/tools` 2,031 pass; the plain checks and the ledger on its parent exit 0.
- **Browser:** the 16 CI jobs that open the lesson pre-flight, on the tree after 3, `99ca72544c30` on `498674247c56`, the new teacher view's among them: 16 pass.
- **Emulators:** all 39 node-side commands on the tree after 3 exit 0, none skipped.
- **Platform suite on the tree after 2B,** `96f558b2f433` on `498674247c56`: 22,562 tests, 0 fail, 2 skipped; `tests/tools` 2,031 pass; plain checks and ledger exit 0. **1, 2 and 2B have had every check they are owed here.**
- **And on the tree after 3,** `99ca72544c30`: 22,567 tests, 0 fail, 2 skipped; the rest the same. **3 waits only for the owner's answer on the two sheets.**
- **Still running:** the suite and the emulator commands on the whole order after 4C, `1a0b6e6661d2` on `60a4f37aa616`.

## 2026-12-24 (UTC): `main` is `60a4f37aa616`; runs stay on `498674247c56`

- #965 and #966 share no file and no ledger record with this lane. Every patch applies with the same sha256; whole-stack ledger 0 with each of the six joins. New trees: `slice-patches/README.md`. They touch no printed page and no pre-flight, so runs on `498674247c56` count; its own CI is green.
- **Every patch alone on `498674247c56`, 1 to 4D:** build, first-load budget, ledger on its parent, ledger test and theme audit exit 0; first load by content 0 bytes, 20 and 21 among them. 4B and 4C have not been built there.

## 2026-12-24 (UTC): 20 and 21, new; `main` is `498674247c56`

- **20 mends row 506, this lane's own fault.** A page that goes on without the graph, cards or table it asks about says where they are: "Its graphs are on page 18." **It waits for the owner's yes, and 4 and all after it wait for it.** 1 to 3 do not.
- **21 is the rest of row 360.** "sqrt(x + 4)" under "Given" prints as a root: 10 equations. ">=" was mended already, in 9: the page draws ≥. **Waits for the owner's yes.**
- **The browser list on 1 to 4E is finished:** 58 of 63 pass; the 5 red are red on `main` here too, and none is a fault of a patch (`slice-patches/README.md`).
- **`main` moved** (#964, #925, #926). It shares no file with this lane's patches. All apply, whole-stack ledger 0 with each of the six joins. The choice-shuffle lane has cut its first patch again (`aeeedf96e9db`), and its second, `2C` (`05b4de48d6f4`). 4B and 4C apply on the pair, unchanged, ledger 0 at each on its parent.
- **Running for 1 to 3, what the yes covers:** the platform suite on `5083a3cd6aac` after 3; on `498674247c56` the emulator commands and 16 browser jobs after 3, then the suite after 2B and after 3. In already on `498674247c56`, each of the four: build, first-load budget, ledger on its parent, ledger test and theme audit exit 0, first load by content 0 bytes. No CI browser job opens a printed sheet; the 16 open the lesson pre-flight.
- **3 is held** until the owner accepts that those two sheets print. 1 and 2 with 2B are not.
- **Both teacher views print the same.** No patch here changes a screen. On `498674247c56`, after 3 and after 4D, one made-up lesson printed from the classic view and from the new one, as student worksheet, teacher copy and answer key: the same file, byte for byte, all six times.

![A page that goes on without its graphs, after patch 20](worksheet-whole/its-graphs-are-on-page-18.png)

## 2026-12-24 (UTC): the owner's yes (Q347), set against this lane's order

Read from `docs/commercial/owner-polish-eight-groups.md`, group G. Counts: all 57 built-in lessons, 171 sheets, laid out on `main` `5083a3cd6aac`.

| Patch | In the yes? | Row | Does it show anything the page does not say? |
| --- | --- | --- | --- |
| 1 | yes, earlier (group 8) | 359 | no |
| 2.R2 with 2B | yes | 358 | no: 0 of 1,729 questions without an answer on the key. 2 was cut again after the page named it (`13b236a0` is now `3acdf64e`), three tests only |
| 3 | yes | 193 (part), 386 | **one thing, for the better:** the page says two student sheets, Systems of Linear Inequalities and its honors version, still will not print. With 3 they print. Question 13 of each stands whole on one page, its words and three graphs; only its empty work box goes on to the next |
| 4, 6, 4E | **no, each waits** | | every part and choice; the first PDF; the title in the dark theme |
| 5, 5B, 7, 7G, 8, 9, 10, 11, 12, 16 | **no, each waits** | parts of 360, 361, 456, 506 | |
| 14, 15, 18 | **no, each waits** | 14 and 15: parts of 506 | |
| 13, 17 | **no: still the owner's choices** | 13: the rest of 361 | |
| 4D, 4B, 4C | **no, each waits** | | |
| P | no; no reader sees it. Waits for the word on `vite.config.js` | | |
| 4T, PT, 19 | tests only | | |

**506 is this lane's own fault, and is being mended.** `main` never parts a question over two pages, so none loses its picture there. Student questions that go on without a picture they began with:

| `main` | after 3 | after 4 to 4E | after 7G | after 16 |
| --- | --- | --- | --- | --- |
| 0 (two sheets do not print) | 0 (in 2 an empty work box goes on, and no question) | 23 | 4 | 15 |

Questions with only a table left behind are not in these figures. The older figure of 22 is a wider list, agreed with the audit. 1 to 3 stand without the mend; 4 and all after it wait for it. **After the mend, 20, the strict count is still 15:** the picture still stands on the earlier page for those 15, since most are drawn or written on and the rest would take half a page each time; every such page now says where it is.

## 2026-12-23 (UTC): `main` is `5083a3cd6aac`; the last full browser pass

- #901 changed teacher screens. It shares no file and no ledger record with this stack. Every patch file applies there strictly, unchanged; whole-stack ledger 0 with each of the five joins; every built-in key line is the same.
- The pass of CI's browser list for 1 to 4E that runs on `7ce89961f5ce` is the last full one. After it, only the jobs a later move truly reaches run again.

## 2026-12-23 (UTC): `main` is `7ce89961f5ce`; the lists stay on `716113f5d045`

- #951 changed step algebra's marking and screens. It shares no file and no ledger record with this stack. Every patch file applies there strictly, unchanged, to the top of the order; whole-stack ledger 0 with each of the five joins; every line of every built-in question's key is the same.
- What runs, runs on `716113f5d045` to its end. The platform suite now runs on the top of the order, after 4C.

## 2026-12-23 (UTC): 9 is through; `main` is `716113f5d045`

- The whole platform suite, `tests/tools` and the plain checks pass on 9 alone. With 1 to 4E and 16 that is all three.
- The audit's machine runs CI's browser list on the tree after 13. Here: the list for 1 to 4E, all 63 on `716113f5d045`, and the emulator commands on the tree after 13.

## 2026-12-23 (UTC): one order, 19, and what is still owed

- The audit's word on 9.R12 and all above it is TAKE. It found that no test holds the last step of 9's measuring; **19** is that test, on top, so 9's sum does not move.
- **One order:** 1 to 16, 18, 19; then 17 and 13, the owner's choices; then 4D, 4B and 4C, which wait for other lanes. New joins to 19 and to 13.
- **Owed before any of it is ready:** CI's whole browser list on the top of the order; the emulator commands, `test:rules` and `build:firebase`.

## 2026-12-23 (UTC): `main` is `6cfea1a5890e`; the stack to 16 is green

- The whole platform suite, `tests/tools` and the plain checks pass on the stack to 16 (on `dc8f618d28a3`). The one on 9 alone runs now, on `6cfea1a5890e`; until it is through, 9 and all above it stay marked not ready.
- Every patch file applies unchanged on both newer mains. 38 lesson files changed, and with them 59 printed questions; the sheets were counted again.

## 2026-12-23 (UTC): 9.R12

- 9.R11 went red on a test of patch 6's own, before it was offered to anyone: its new call stood between the wait for the fonts and the reading of the page. The call is part of that reading now. The test is not touched.

## 2026-12-23 (UTC): `main` is `dc8f618d28a3`

- #936 and #946 touch no file of this stack's; every patch file applies there unchanged. The browser list, 5 of 63 done and all passing, starts again there on the rig at `bbf2e9f94`.
- Maths fonts: the tree the browser jobs run on has its own copy of `node_modules`, and so has the one the sheet is measured on; the browser reported the KaTeX faces in use. Nothing waits for that.

## 2026-12-23 (UTC): 9.R10 withdrawn, 9.R11; 1 to 4E green

- **1 to 4E are green** on `0d0883f236ff`: the whole platform suite, `tests/tools` and the plain checks. CI's browser jobs on them still run.
- **9.R10 broke a test of `main`'s** (`mathLiveCompat`), found by the audit. It named a class of MathLive's; the near tests run here did not include that file. 9.R11 measures the formula instead. From now on the whole platform suite runs before anything is sent.
- In trying it, a first form measured before the maths fonts had come and gave 709 or 763 lines air by chance. It now waits for them, as the page's own measuring does: 763 in every run, in three font settings.

## 2026-12-23 (UTC): CI's fonts; 4B on the new shuffle pair

- The browser jobs so far were drawn in the wrong font and are not counted. All 63 run again for 1 to 4E, in CI's fonts, on `0d0883f236ff`. The printed sheet's words are in the machine's fonts too: Arial's widths for the body in both, but its headings were in Inter. Counted again in CI's fonts: same pages. Proof and a trial in a wider font: `slice-patches/README.md`, under Fonts.
- 4B is cut again for the shuffle lane's 1 with 2C-MIN, two lines of its own test. 4C is the same file.
- 18 says nothing about a graph whose answer a teacher typed as `\frac{1}{2}`, 1 1/2, √2 or 1,000. No built-in question has one.

## 2026-12-23 (UTC): 9 is cut again: a root no longer touches the line above it

- Found by the audit on the key of 3 Radical Expressions: √y above √(15a) read as y over 15a. `main` types its roots as text, so this was ours. 9.R10 gives 2 px of air to any answer line drawn taller than its type, whatever makes it tall. No two neighbouring answer lines on any of the 171 sheets are now closer than 2.7 px; 6 pairs were under 2. It costs 1 key page. Picture: `worksheet-whole/roots-apart.png`.
- 10 to 16, 13, 4D, 17, 18 and the joins are laid again on it. 4B and 4C apply as they are and wait for the shuffle lane.

## 2026-12-23 (UTC): 18, the key says the graph a question asks for

- From the paper walk: "Solve … Then graph its solution." gives the student a number line, and the key gave the inequality alone, on 42 questions. 18, held, on 16, adds the graph in the words the key already has for a number-line question. No student sheet changes.
- "Function or not: Functions: …" on the key is `main`'s: the name of the sort, then the name of its group. It reads oddly and is right. Left.

## 2026-12-23 (UTC): `main` is `0d0883f236ff`; P is cut again

- `main` moved twice (#942, #944). Every patch file applies there but P, whose import stood beside lines `main` reordered in `vite.config.js`. P.R5 keeps `main`'s order. Its ledger lines are unchanged, so nothing above it is cut again. P still waits for the integrator's word on that file.
- 17, below, is optional and held, outside the order: nothing is laid on it. The tightest three keys without it: `worksheet-whole/fractions-tightest-at-2px.png`.
- The full suites and CI's browser jobs start again on this `main`.

## 2026-12-23 (UTC): 17, air between stacked fractions; the full suite is green on 1 to 4E

- **17, new, held, on 16.** On the key, 1/8 right above 1/x⁹ could be read as one tall fraction. The gap is 8.5 px now and was 4.5. It costs 4 key pages of 738 and 8 teacher pages of 1,280; the student sheet does not change. Picture: `worksheet-whole/fractions-apart.png`.
- **1 to 4E:** the platform suite, `tests/tools` and the plain checks pass on `main` `5e709c6d28ac`. CI's browser jobs are running on the same tree; those finished pass. Still to do: the short list on `480698680928`.

## 2026-12-23 (UTC): `main` is `480698680928`; everything is laid on it

Every patch file applies there. The 21 files that moved are server functions, rules and their tests; none is ours.

## 2026-12-23 (UTC): `main` is `5e709c6d28ac`; the order is settled

- 1 to 4E, then P to 15, then 13, 4D, or 4B with 4C, each on top. 1 to 4E are the same files. The four files that moved on `main` are none of ours.
- **Two landing routes.** One pull request for each patch, in order, needs nothing more. Several as one need the records-only join of `slice-patches/README.md`, laid last.
- **No colour is added,** so no baseline patch is cut.
- **4E is cut a third time, its test only:** it holds the ink's contrast on white. Every other file is unchanged.
- **Open:** 22 student questions go on to a page without their picture: one list, agreed with the audit, in `slice-patches/README.md`. Proposed for the owner, not built: the words "its graph is on the page before" beside "Question · continued".
- **Fewer pages.** 9 brought 137 key pages at first and brings 4 now, the room a fraction needs. 16, held, on 15, takes the rest. After 16: student 1,083 pages, teacher 1,280, key 738; the long Honors packet 41, accepted as the target. 13, 4D, 4B and 4C stand on 16.

## 2026-12-23 (UTC): 4E turned a check of CI's red, and is mended

- `audit:theme-colors`, which nobody had run, refuses a new fixed colour. 4E, 5, 7, 7G, 10 and 13 each had one. The sheet now inherits the page's own ink and says each line's colour once; the audit is not touched. Everything from 4E on was cut again. Files and trees: `slice-patches/README.md`.
- From now on every cut here runs that audit and `switchLedger.test.mjs`.

## 2026-12-23 (UTC): the stack stands on the new `main`, each fault mended in the patch that brought it

- **By the lead's ruling, the patch 14 described below is split.** The limit at the page's foot is in 11, which broke it. The graph beside its parts is **7G**, new, before 8. The empty box under a printed answer, which `main` has too, is 14, by itself. 15, the system "graphed for you", stands on it. Everything from 8 on is cut again on `main` `c9734b4b6bbe`; 1 to 7 and 4D apply as they were.
- **From the rest of the paper walk.** An answer on a later page without its question: 7G keeps the answer with the graph, and any question that goes on to a further page now says there how it begins. The key's "cards 1, 4" where the sheet says "Figure 1": 2 wrote it and 7 brought the figures; mended in 9. "9.: False" and ">=": `main`'s; mended in 9.
- **Still open from that walk:** packet questions 40 to 45 ask for a graph and the key's number line is empty; four range questions of the graphs lesson cannot be read off an axis numbered in fifties, and the screen's axis is not compared yet; "Function or not: Functions: …" on the key; how much of the long packet's 50 pages is waste.
- **None of it is ready.** What runs and what has not run is at the end of `slice-patches/README.md`.

## 2026-12-23 (UTC): patch 14, what a walk over the paper found

- **The stack to 12 was not fit to show on paper, and two of the three reasons were this lane's.** A question's box crossed the line above the page's foot on 245 pages (patch 11), and long questions left their graph on the page before (3 and 4). An empty box under a printed answer is on `main` too.
- **Patch 14 mends all three,** held for the owner's yes. The graphs lesson goes from 40 pages to 31. A new test reads finished pages.
- **Two browser checks were red, and the fault was this lane's rig, not the app or the patches.** `studentShellLargeText` (targets, s5, targetsize, workviewheader) and `contrastReview` could not reach the secure exam's start screen; everything else in both passed. For these jobs CI serves port 5199 with `tests/browser/emulator/vite.config.mjs`, which stands in for the Test services; this lane's copy of the rig served the plain app there. `main` alone was red the same way, twice of two. With CI's own server, sealed in, and patches 1 to 4E, that screen passes both checks: exit 0 and exit 0, every scene named.
- **Patch 15, a graph the question says is there.** T2 L5, classwork 11, both versions: "Emma's system is graphed for you", with a marked point, over an empty plane. The sheet now prints the lines, both shaded sides and the point, read from the inequalities the question states, not from its key. Held; on top of 14.

![Before and after patch 14](worksheet-whole/2026-12-23-as-read.png)

**Words for the owner to choose: paper that speaks of the screen.** On `main` too: 20 sentences in 44 questions of the built-in lessons. The lessons' own words would stay as they are; only the sheet would say it otherwise. Nothing is built.

| On paper today | How many | Proposed on paper |
| --- | --- | --- |
| Use inequalities, or the All Real Numbers button where it applies. | 7 | Use inequalities, or write "all real numbers" where it applies. |
| Rewrite it (each inequality) with y alone in the tool first. | 19, in 8 wordings | Rewrite it (each inequality) with y alone first. |
| Write (enter) the inequality, model, system or both constraints in the tool. | 13, in 7 wordings | Write the inequality, model, system or both constraints. |
| Emma's system is graphed for you in the tool. | 2 | Emma's system is graphed for you. (Only once the graph is printed.) |
| Select the cell of each named element (click or tap it, or Tab to it and press Enter). | 1 | Circle each named element. |
| Click or tap a cell of the product, or Tab to it, to see which row and column it pairs. | 1 | Leave it out. |
| Use the workspace to do the same thing to both sides, one step at a time. | 1 | Do the same thing to both sides, one step at a time. |

## 2026-12-23 (UTC): 2, 4 and 5B cut again, tests only

- **A mistake of this lane's, found by the audit.** 2 and 4 had pointed five of `main`'s tests at a plain function beside the one the export calls, and 5B let one test read two files as one, so a fault in the export could pass them. The tests are back as `main` has them, with what each patch makes necessary and no more. **Use `2.R2`, `4.R2` and `5B.R5`.** Every planted fault goes red.
- **Every other patch file is unchanged and applies as it is.** Outside `tests/`, every tree is the same as before.
- Every test of `main`'s that the stack edits is in one table in `slice-patches/README.md`: old, new, and what `main`'s own copy does on the patched code.
- **The full suite has not run on the recut stack yet.** The counts below are from before it.
- **Browser checks, 1 to 4E on `main` `2e9ff54b9927`: 15 passes, 1 red.** `studentShellLargeText.mjs --check=targets,s5,targetsize,workviewheader` could not reach the secure exam's start screen within 180 seconds, on either size; the rest of it is ok. CI passed it on `main`. Traced since: see above. **1 to 4E are not ready until the rest of the checks and the full suite on the recut stack are in.**

## 2026-12-23 (UTC): no patch here is delivered until CI's browser checks have been run

By the lead's new rule. 1 to 4E come first: 92 of CI's 211 browser commands open a page that can load a file they change. They run behind the shared rig with the patches on `main` `2e9ff54b9927` (tree `82627f83…`); the other leg is `main`'s own CI run 51261092933 on that commit, all green, its three nightly jobs skipped. Then 4D, then 5 to 12.

## 2026-12-23 (UTC): every fix taken out again, on the newest cuts

- **Each fix removed once, its tests run: every one goes red.** 5: 23, 5B: 11, 7: 21, 8: 21, 9: 16, 10: 25 (with the two older tests it had broken), 11: 10, 12: 5, 13: 3, 4B: 14, 4C: 1; the guard PT: 6. One of patch 8's looked for a mark that is now the build plugin's; it was planted there instead, on the stack to 12 with PT, and goes red.
- **PT, the guard on the plugin's list, stands before 5.** The whole set was put together again from the pushed files, with no conflict; trees as in `slice-patches/README.md`.
- **Full suites:** the stack to 4E, 22,187 tests, 0 fail, 2 skipped (emulator): The stack to 12 with PT, 22,243 tests, 0 fail, 2 skipped. 4D, 13, 4B and 4C have had their own tests only.

## 2026-12-23 (UTC): the audit's second round, and patches 6 and 4T through the full suite

- **6 and 4T, on 1 to 4:** 22,185 tests, 1 fail, and that one was a scratch folder of this lane's in the tree. The shard it was in, run again whole without the folder: 0 fail. The audit says take both.
- **5 to 13, P, 4B and 4C are cut again** for what the audit found: a safety test that could not follow new loads, two tests that read code where it used to be, an answer rounded the wrong way (1.005 to 1.00), and arrowheads on patch 7's graphs. Names and hashes: `slice-patches/README.md`. They still wait for the integrator's word on patch P.
- **4D** stands on the interval patch's newest cut and was looked at on a finished page.

## 2026-12-23 (UTC): the lead's rulings, and the stack in two parts

- **What can stand now:** 1, 2, 2B, 3, 4, 6, 4T, 4E, and 4D once the student-screens lane's interval patch is in. **What waits for the integrator:** 5 to 13, because they need patch P, one line of `vite.config.js` with a small build plugin. By itself P leaves the built site the same, byte for byte. Names and hashes: `slice-patches/README.md`.
- **4E, new:** in the dark theme the sheet's title printed near white. It is on `main` today.
- **4D, new:** "[0, ∞)" printed "0, ∞)" on seven built-in questions. Paper uses the screen's own mend.
- **13, new, for the owner to decide by itself:** writing lines in the work boxes, which print empty today. They were in patch 11 and are taken out of it.
- **The five answers printed on today's number-line sheets** are removed by patch 1 alone: 17 of 22 such questions print an inequality under "Given" on `main`, none with patch 1.
- The worksheet audit changed its verdict on 4 to **take with changes**, for the intervals; 4D is that change.

![The title in the dark theme](worksheet-whole/2026-12-23-dark-theme.png)

![An interval's ends](worksheet-whole/2026-12-23-intervals.png)

![Writing lines, for the owner to decide](worksheet-whole/2026-12-23-writing-lines.png)

## 2026-12-23 (UTC): the audits' verdicts, and the stack is cut again

| Patch | Verdict | By |
| --- | --- | --- |
| 1, 2 | Take | audit two |
| 3 | Take, on the owner's yes | audit two |
| 2B | Take | the worksheet audit |
| 4 | Take with changes: a half-open interval (now 4D) | the worksheet audit |
| 6 | Take; it goes right behind patch 4 | the worksheet audit |
| 5, 7 | Not yet: both added to the first load; 5 printed a finished answer; 7 undid 4B | the worksheet audit |
| 5B | Take with changes: arrowheads | the worksheet audit |

All of it was right, and all of it is mended in new files: **6, 4T, 5, 5B, 7, 8, 9, 10, 11, 12, and 4B and 4C for the new order.** Names, hashes and trees are at the top of `slice-patches/README.md`. The first cuts of 5 to 10 are withdrawn. **Every new patch adds 0 bytes to the first load, by content, measured one by one.** None of the new files has been audited yet, and the full suite on 5 to 12 has not run.

**A correction, for patch 3.** I wrote that all 57 student sheets print on `main`. That is so only without the site's own stylesheet. With it, the student sheet of Systems of Linear Inequalities (`T2_L5`) and its honors version fail on `main` as well, so no copy of those two lessons can be printed today. My layout check loads the stylesheet now.

New in 11: the page itself, measured in the finished PDF. Its foot stands clear of what a printer cannot reach, and the room for the work is never alone on a page.

![The first cut and the re-cut](worksheet-whole/2026-12-23-recut.png)

## 2026-12-23 (UTC): patch 4 is delivered

`slice-patches/WORKSHEET-4-PARTS-AND-CHOICES.patch`: every part of a question in parts, with its choices. Full suite: 22,182 tests, 22,180 pass, 0 fail, 2 skipped, four shards at exit 0. First load 0 bytes by content, measured against `main` at `44403d0d1fe9`. Waits for the owner's yes.

## 2026-12-23 (UTC): patch 10 is cut, held for the owner

A teacher's own lesson, tried with three made-up ones: words, formulas and tables longer or wider than a page now print whole, and a picture is said to be missing. **It also corrects patch 8's count:** seven built-in questions still lacked a caption, so patch 8 left 1,722 of 1,729 whole and patch 10 makes it 1,729. Its full suite has not run yet. Next: margins and page breaks, measured in the PDF.

![A made-up lesson before and after](worksheet-whole/2026-12-23-any-lesson.png)

## 2026-12-23 (UTC): patch 9 is cut, held for the owner

The answer key is set for a reader: powers, minus signs, punctuation, decimals for money. No answer is changed. Its full suite has not run yet.

![The key before and after](worksheet-whole/2026-12-23-key-words.png)

## 2026-12-23 (UTC): patch 8 is cut, held for the owner

Questions answered step by step print every step. By this lane's rule all 1,729 built-in questions now print whole (corrected above: 1,722); what the rule can and cannot say is in `slice-patches/README.md`. Its full suite has not run yet. Next: the wording of the answer key, a teacher's own lessons, and the page itself measured.

![Four questions before and after](worksheet-whole/2026-12-23-steps.png)

## 2026-12-23 (UTC): patch 7 is cut, held for the owner

Cards to sort, figures to match, and the tiles, drop-downs and tables of the response formats are on the paper: 91 more questions, **1,659** of 1,729 whole. Its full suite has not run yet. The rest is in `slice-patches/README.md`.

![Five questions before and after](worksheet-whole/2026-12-23-cards.png)

## 2026-12-23 (UTC): patch 2B is delivered

`slice-patches/WORKSHEET-2B-WHOLE-ANSWERS.patch`: the answer key prints the whole answer to nine more questions. Full suite on 1, 2, 2B and 3 together: 22,177 tests, 22,175 pass, 0 fail, 2 skipped, four shards at exit 0. Patch 4's suite is running.

## 2026-12-23 (UTC): patches 5, 5B and 6 are cut, held for the owner

- **5 and 5B: the pictures.** Where the screen has a plane, a number line or a graph, the paper has one, with its ends, its lines' names and its axes' names. Truly whole: 1,318 to **1,568** of 1,729.
- **6: the first PDF.** After a page opened, the first PDF drew each letter of its bold mathematics low, like a subscript. It is on `main` today, and it is what someone trying the worksheet for the first time sees.
- Their full suite has not run yet. The numbers and what was run are in `slice-patches/README.md`.

![Six questions before and after](worksheet-whole/2026-12-23-room-to-draw.png)

![The first PDF before and after](worksheet-whole/2026-12-23-first-pdf.png)

## 2026-12-23 (UTC): the work container restarted

- **Patch 1 was not yet delivered at this point.** Shard 4 of its full suite had finished with exit 0. Shards 1 to 3 were cut off, so their counts are thrown away and they are running again from the start.
- **A draft is saved, not delivered:** `worksheet-whole/DRAFT-parts-not-run.patch.txt`, the labels and choices of questions answered in parts, on top of patch 1. **None of it has been run.** Do not apply it.

## 2026-12-23 (UTC): patch 3 is delivered

`slice-patches/WORKSHEET-3-PAGE-FLOW.patch`: a question taller than a page goes on over the next, and no question stops the export. On `main`, four built-in lessons cannot make a Teacher Copy and two of them no Answer Key. Full suite 22,142 tests, 22,140 pass, 0 fail, 2 skipped, four shards at exit 0. First load by content: 0 bytes. **It waits for the owner's yes.**

![A tall question before its answers, and the answers on the next page](worksheet-whole/2026-12-23-page-flow.png)

## 2026-12-23 (UTC): patch 2 is delivered

`slice-patches/WORKSHEET-2-ANSWER-KEY.patch`: the teacher's answer key prints an answer in words for every one of the 1,729 built-in questions; on `main`, 674 have none. Full suite 22,137 tests, 22,135 pass, 0 fail, 2 skipped, four shards at exit 0. First load by content: 0 bytes. The rest is in `slice-patches/README.md`. **It waits for the owner's yes, and should land right behind patch 1.**

## 2026-12-23 (UTC): browser runs, and the answer key at 0 bytes

- **Browser runs before 01:15 UTC had no network block.** Chromium opened a scratch page of mine, never the app. Its code is 40 files of worksheet and mathematics code, with no Firebase, sign-in or app shell among them, so it had no way to reach the live system. Requests were not logged at the time; that is read from the import graph. Runs since then use the block-and-log guard from the Safari and Firefox lane.
- **The answer key adds 0 bytes to the first load.** Its answers are worked out in the worker Pre-Flight already ships.

![The dialog: loading, done, and unable to load](worksheet-whole/2026-12-23-key-dialog.png)

## 2026-12-23 (UTC): patch 1 is delivered

`slice-patches/WORKSHEET-1-NUMBER-LINE.patch`: a number line question no longer prints the inequality the student is to work out. Full suite 22,113 tests, 22,111 pass, 0 fail, 2 skipped (they need the emulator), four shards at exit 0. Base, tree, sha256 and what was not run are in `slice-patches/README.md`. **It waits for the owner's yes.**

## 2026-12-23 (UTC): the answer key, what I found and a draft

**The claim.** 652 of the 1,729 built-in questions show no answer on the teacher's key, 22 more (number lines) only a drawn line, and the 11 relationship questions only part of theirs.

| Kind | No answer in words | Kind | No answer in words |
| --- | --- | --- | --- |
| Systems | 150 | Match figures or cards | 20 |
| Step-by-step algebra | 119 | Connect situation, graph and equation | 20 |
| Transformations | 55 | Mappings | 13 |
| Reading a function from its graph | 38 | Sequences | 11 |
| Polynomials (some modes) | 35 | Inverses 8, prove a rate 8 | 16 |
| Radical equations | 35 | Choose with a graph 7, simplify radicals 6 | 13 |
| Sort into groups | 32 | Explain a point 5, fit a line 4 | 9 |
| Tiles, choices, tables | 32 | Explain an expression 2, complete a table 1 | 3 |
| Graph analysis | 30 | Number line (line is drawn) | 22 |
| Graph a line (some) | 21 | **Total** | **674** |

**The answers already exist.** The platform works them out for the review a student sees after a question closes, for 453 of the 674. The key simply never asked. The draft prints those, and adds the rest.

**The draft** is now `slice-patches/WORKSHEET-2-ANSWER-KEY.patch`, on top of patch 1. Every built-in question has an answer on the key. Its own 6 tests pass:

- every answer to a question in parts (965 questions, two viewers) is marked right by the server's own marking;
- every card sort is marked right by the shared grader, with cards numbered as on the student's screen;
- every solved equation and inequality is true exactly where the key says, by the shared algebra engine.

**Not yet done on the draft:** a printed page looked at, the mutations, the build, the first-load measure, the switch ledger and the full suite. For the kinds not named above, the answer is what the platform's own review states; this test does not mark it again. **It is not delivered.**

## 2026-12-23 (UTC): two corrections to the claim below

**Truly whole is 566, not 583.** The parent access lane mended its count (script and list at `04c9f062fe17`): some questions keep words in places the first rules did not read, such as 8 "fill in from a list" questions. My run of the mended script gives the same list, line for line, and a second made-up viewer gives the same totals.

| All 1,729 built-in questions | Mended count | After looking at the graphs too |
| --- | --- | --- |
| Whole | 754 | **566** |
| Words are whole, but the graph or the place to graph is not | not counted | **188** |
| Parts missing | 816 | 816 |
| Cannot be done from the sheet | 159 | 159 |

Of the 188: 125 have no grid, 42 no number line, 17 no end dots, 10 no axis names, 2 no names on the graph, 2 a grid too small. A question can lose more than one.

**The answer key: 652 questions show no answer at all, not 674.** 674 print no answer in words, but the 22 number line questions among them do draw the solved line. The 11 relationship questions name only the two quantities and leave out the rest.

The lead has made the answer key its own slice, next after the number line patch and before the kinds of question on the student sheet.

## 2026-12-23 (UTC): step 1, the claim. Nothing is cut yet.

**The parent access lane's count is right for what it measured, and the real position is worse.** It counted words and choices. The printed pages also lose parts of graphs.

| All 1,729 built-in questions | Their count | Mine, same rules | After looking at the pages |
| --- | --- | --- | --- |
| Whole | 772 | 772 | **583** |
| Parts missing (labels or choices) | 806 | 806 | 806 |
| Cannot be done from the sheet | 151 | 151 | 151 |
| Words are whole, but the graph or the place to graph is not | not counted | not counted | **189** |

What the 189 lose (a question can lose more than one):

| Lost on paper | Questions |
| --- | --- |
| Told to graph, but no grid is printed (105 are systems of equations and inequalities) | 125 |
| Told to solve and then graph, but no number line is printed | 42 |
| The dots at the ends of a graph, open or closed, are not drawn | 18 |
| The names on the axes are not drawn | 10 |
| The names of points or lines are not drawn | 2 |
| The grid runs from -10 to 10, but the line needs 0 to 700 | 2 |

A student can sketch a grid by hand, so the first two rows are softer than the rest. The dots are not: in the 7 built-in questions with an open end, the dot decides the answer.

![Four printed pages today](worksheet-whole/2026-12-23-before.png)

Top left: questions 5 and 7 print the inequality the student is to work out. Top right: questions with no statements or choices to pick from. Bottom left: "The table shows", and no table. Bottom right: a restricted graph with no dots at its ends.

### The five that print the answer

Confirmed, exactly five: `m3l3-cw-5`, `m3l3-cw-7`, `m3l3h-cw-3`, `m3l3h-cw-4`, `m3l3h-cw-14`. All are number line questions in the lesson on modeling and solving inequalities, regular and honors. **The student's screen does not show that inequality;** only paper does. No other "Given" line states something the question's own words leave for the student.

### Order

Paper prints in the screen's order.

### How it was done

- Their script, unchanged, with two made-up viewers: both gave the same table.
- Every question also went through the importer and worksheet builder into one file, and `picture-loss-count.mjs.txt` compared it with what the sheet draws. The two wrong grids were counted by a separate check that compared the printed grid with the question's own.
- 12 lessons were printed as real PDFs by the product's own renderer in Chromium, 196 pages. I looked at contact sheets of pages from 8 of them, not at every page.
- The scripts are in `worksheet-whole/`. They write a temporary file into the checkout they are given, so use a scratch one.

**Not checked:** teachers' own lessons, My Math Path questions, and paper from a real printer. No live system or student data was touched. No test suite was run, because no product code has changed.

### Next

1. The five number line questions, alone, with a test over every built-in question.
2. Answer labels and choices (806 questions), then cards and simple tables, then pictures and grids.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher copy or answer key of a lesson on exponents | "n²/n¹⁰" prints with its exponent in pieces, n^1^0 | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `appendRichText`; fixed by patch 7 | built-in lesson L3_Rational_Exponents |
| The same | An answer written with a caret prints it: "= 1/n^8", "x^4" | yes | teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, answer lines; fixed by patch 9 | built-in lesson L3_Rational_Exponents |
| The worksheet, any export, the first one after the page is opened | Variables in bold mathematics print low, like subscripts: "4800 − 20m" with a low m. The second export is right | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`; fixed by patch 6 | built-in question m3l3-cw-14 |
| The worksheet, a step-by-step inequality | The "Given" box says the same line twice, as "Equation" and as "Inequality" | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdfModel.js`, `structuredGivenLinesFromResolvedQuestion`; fixed by patch 9 | built-in question m3l3-cw-14 |
| The worksheet, any question | The box for the work is meant to have writing lines, and prints empty | no | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`, `linedWorkspace`; patch 13, for the owner to decide | any built-in lesson |
| Answer Key PDF, exported from an assignment | 652 of the 1,729 built-in questions show no answer at all, among them every step-by-step algebra and systems question | yes | teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, `answerLinesFromResolvedQuestion` | built-in lessons, made-up viewer |
| Any worksheet PDF, "Given" box | An inequality is printed twice, once as "Equation" and once as "Inequality" (44 questions); 21 show `>=` or `<=` for ≥ or ≤ | yes | student, teacher | same file, `structuredGivenLinesFromResolvedQuestion`; the inequality printed twice is fixed by patch 9 | same |
| Worksheet PDF, radical equations (honors, step algebra) | `sqrt(x + 4)` or `nthRoot(3x + 4, 3)` in place of a root sign (10 questions); one shows bare dollar signs | yes | student, teacher | same function | same |
| Any worksheet PDF, page ends | A section heading alone at the foot of a page, with its first question on the next | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `buildPages` | same |
| Any worksheet PDF, answer boxes | The boxes are written to have ruled lines, and print empty | no | student, teacher | same file, `linedWorkspace`; patch 13, for the owner to decide | same |
| Worksheet PDF, some relationship questions | The situation is printed twice, one copy above the other (3 questions) | yes | student, teacher | `assignmentWorksheetPdfModel.js`, `printableQuestionFromResolved`; fixed by patch 11 | same |
| Worksheet PDF, steep exponential graph | Axis numbers such as 42.333333 | yes | student, teacher | `src/platform/resources/assignmentWorksheetVisuals.js`, `ticks`; fixed by patch 5 | same |
| Worksheet PDF, matrices | Each row of numbers sits in a full box, not between brackets | no | student, teacher | same file, `matrixNode`; fixed by patch 10 | same |
| Answer Key and Teacher Copy export, Systems of Linear Inequalities (T2_L5) and its honors version; Teacher Copy also for Graphing Inequalities in Two Variables (T2_L4) and its honors version | No PDF: a message that a question is taller than one printable page | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `buildPages` | same |
| Print Assignment dialog, while a PDF is being built | "Building PDF…" is pale grey on grey and hard to read | no | teacher | `src/components/teacher/TeacherAssignmentPdfDialog.jsx`, the export button | made-up student "Sample Student" |
| Any worksheet PDF with a decimal raised to a power written in words, such as 5.20^(2/3) | A small gap after the decimal point: the power is set on "20" alone | no | student, teacher | `src/components/common/mathSegments.js`, `splitProseFractionRuns` (shared with student screens, so not changed here) | built-in lesson 4_Rational_Exponents_Honors |
| Answer Key and Teacher Copy, the table of a modeling question (Modeling and Solving Linear Inequalities, classwork 1, and its honors version; Function Attributes Day 2, classwork 7) | A decimal shows as a fraction: (10, 125/2) where a teacher would write $62.50, and (0.5, 9/10) | yes | teacher | `src/platform/resources/assignmentAnswerKeyLines.js`, `relationshipTable` (patch 2B, not on `main`); fixed by patch 9 | built-in lessons, made-up viewer |
| Bringing in a lesson whose questions hold a picture (`image` or `imageUrl`), or a `scenario` on a question in parts | The lesson is accepted with no warning, and the picture or story is gone from the screen and the paper: "Use the picture. How tall is the tree?" and no picture | yes | teacher, student | the lesson reader, `src/platform/contract/authoringIntentV5Core.js` (outside this lane) | made-up lesson "Made-up lesson with pictures" |
| Printed worksheet, a question whose first words are taller than page 1 has room for | With patches 3 to 9, page 1 holds only the sheet's title. With patch 10 the words start on page 1 | no | student, teacher | `src/platform/resources/worksheetPageFlow.js` | made-up lesson |
| Printed worksheet, a question about quadrants | The screen names the four quadrants on the graph; the sheet does not. No built-in question asks it | no | student | `src/platform/resources/assignmentWorksheetVisuals.js` | none |
| Printed worksheet, a question with graphs to choose from | The screen shuffles the graphs; the sheet prints them as written. Found by the first-hour review; fixed by patch 12 | no | student, teacher | `src/MultiAnswerGrader.jsx`, `candidateGraphs` | none |
| Any worksheet made while the site is in the dark theme | The lesson's title is near white on white | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`, `pageNode`; fixed by patch 4E | any lesson |
| A label with an exponent to find, "x^5 · x^3 = x^?" | The question mark stands on the line: "x?". Paper and screen | no | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`; paper fixed by patch 4E, the screen told to its lane | built-in lesson L3_Rational_Exponents |
