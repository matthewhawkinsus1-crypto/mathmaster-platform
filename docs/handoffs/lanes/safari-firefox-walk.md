# Safari and Firefox walk of the demo school

Branch `claude/lane-safari-firefox-walk`. Base: `main` `5f52032`. Newest first. Findings only. Local build and emulators only, made-up people only.

## 2026-12-31, 03:40 UTC: half of CI's browser jobs on all the track 10 lane's patches at once, Chromium

**Base** `87f598b05451`. **Tree** `1e40dec09b85` (the track 10 lane's). **Rig** `10102713930b`, CI's fonts, Chromium 159.0.8154.112. No Firefox in this one.

- **Asked 44, ran 44, passed 42, red 2.** Two at a time, in three stretches (the container's time limit stopped it twice); a job cut off partway was run again from its start.
- **Red: `theme-certification/forced-colours/phone` and `theme-certification/forced-colours-lab/phone`.** Both at `forcedColorsSelfTest.mjs`, first failing line `FAIL math-fixed-colour    light  found nothing`. Run again one at a time: the same line, both. It is the row in the rig's `KNOWN-LOCAL-RESULTS.md` that is red on `main` alone here too. `forcedColorsCertification.mjs` passes in both. **Control, 03:41 to 03:58 UTC, on the base tree `d2941fbe7e47` without the patches, one at a time: both red there too, at the same line.** `work-view-stage-4-certification/certify/iphone-landscape` passes on both trees. The two `desktop` sisters of the red jobs (the other half's) are red on the base tree at the same line, 03:59 to 04:14 UTC.
- **Reached a real address: none** (no `!!! REACHED` line).
- **Not run by these jobs, as in CI:** two nightly-only commands (`stepAlgebraOperandDraftJourneys.mjs` at slow speed, `familyPinContainment.mjs --slow`), and `workViewTerminalTransition.mjs`, which belongs to the chromebook job in the other half.
- **Packages:** nothing was installed, so `functions/` lacks six packages of its lock file and has `node-forge` 1.4.4 for 1.5.0. Neither red is a server check.
- **Not run:** the other 44 jobs (the track 10 lane has them), the unit suite, lint, the ledger.

## 2026-12-30, 19:55 UTC: Track 10, the Firefox half: what Firefox alone gets wrong

**Base** `225bf1b91d64`. **Tree** `223c3cfe13e9`: the integrator's trial list, then board rows 83, 81, 82, 78, 77 and 79, built with the track 10 lane's `make-tree.sh`, same hash as theirs. **Rig** `10102713930b` (`946e22f43098` or later), started with the demo school: "proved" in Chromium 159.0.8154.112 and in **Firefox 155.0**. Nothing got out. 1366x768 and 390x844. Firefox is Playwright's, on Linux: not a school's Firefox, and nothing here speaks for Safari. Nothing was installed.

### Faults seen in Firefox, worst first

| # | Where | What happens | Picture | How sure | Who |
|---|---|---|---|---|---|
| 1 | Grab the Graph (switch off), a student drags a handle, 1366 and 1280 wide, also 375, 360 and 320 | The equation over the grid takes a second line while the handle is held, the grid moves down under the mouse (8 px on a laptop, 23 px on a narrow phone), and the drag lands half a step off: a right answer is marked wrong. `GrabTheGraph.jsx`, the `data-grab-equation` line. In Chromium the grid moves 2 px at 1024 and stands still at the ten other widths tried: it hangs on the width of the letters, so another computer can differ | `pictures/firefox-grab-the-graph-grid-jumps.png` | 3 runs of 3 in CI's fonts | **cured** by the track 10 lane's patch 7, seen here, with its audit |
| 2 | New student view (switch off), a question on a laptop, by keyboard | Submit is drawn first in the tools and Tab reached it last: 11 presses from the answer box. **Cured** by the track 10 lane's patch 1: 5 presses, seen here | `pictures/firefox-submit-last-by-tab.png` (Chromium left, Firefox right) | seen before and after | cured, with its audit |
| 3 | The same screen | "Learning goal" is drawn under the work and is before the answer box for Tab. One press | the same picture | seen | left as it is by the lane |
| 4 | The guided student demo (switch off), 1366x768, step 3, "Now answer it" | The hint panel is taller in Firefox and pushes the answer box under the edge of the window, so nothing is ringed. In Chromium the box ends 25 px above the edge: any window a little shorter would do the same | `pictures/firefox-guided-demo-no-ring.png` | 3 runs of 3 | **cured** by the track 10 lane's patch 9, seen here, with its audit |
| 5 | Moving notes in the new student view (switch off), a graph example on a laptop | The drawing ends 3 px under the top of the buttons, 31 px in one step. In Chromium the same check is red on a phone, by 10 px, and not on a laptop | none | one run each | track 10 lane |
| 6 | A question with the calculator open, a new problem | Once in 6 runs an error in the console from the maths editor as the calculator closed. Nothing to see on the screen, and all else in that check passed | none | once in 6 | nobody yet |
| 7 | A question on a phone, 390 wide, the keypad under the answer | The arrow at the end of the key "move out →" is cut off: Firefox draws the key's letters wider | `pictures/firefox-phone-key-arrow-cut.png` (Chromium left, Firefox right) | seen in light and dark. **Not Firefox alone, and not only behind a switch:** in today's student view at 390 the key is cut in Chromium too | track 10 lane, patch 10 |
| 8 | New teacher view, Setup, 1366x768 | The last tab, "Demo", is out of sight at the right (the row of tabs scrolls), and "Ctrl K" in Find takes two lines. The lesson strip on Home is 89 px a row where its own check allows 84 | `pictures/firefox-setup-last-tab-out-of-sight.png` (Chromium above) | seen; in Chromium the same two begin at 1280 wide | track 10 lane, patch 11 for "Ctrl K" only |

### The track 10 lane's patches in Firefox

| Patch | Result |
|---|---|
| 1, Submit first (`2138f62aee7e`) | works: its own check 1 of 2 with the cure out, 2 of 2 with it; the calculator stays open when the window is narrowed and widened |
| 2, downloads (`a4bee9b44722`) | the contact history still saves, 5 of 5. The other seven places were not pressed |
| 3, no words selected (`b55e80fc4139`) | drags as without it. Fault 1 is not its doing |
| 4, the monitor's words (`ab5485d9eaa2`) | cut at 390 before, whole after, both views |
| 5, contact buttons apart (`023bc712fbe0`) | 0 px before, 12 after, at 390 in both views and at 900 in the usual one |
| 7, the grid stays still (`c7138a3eb966`, tree `02ae64159b2a`) | works. Its own check, 33 cases: without the cure 22 red in Firefox and 8 in Chromium; with it none in either. `grab-the-graph-grid-still.mjs`: 11 widths of 11. The drag that landed wrong is right 3 times of 3. The tool's other scenes are green in Firefox (a finger not tried). Measured on the first cut, `00a246f9737a`, same app code; on this one `mouse` and `stillGrid` were run again: green |
| 9, the guided demo's answer in sight (third cut `1f8e71f78382`, tree `fc579a5ba87c` on the walk tree) | works in both browsers: `demoStudentFirstFive.mjs` 178 of 178 in each. With the guide as it was: 2 red in Chromium (the short laptop), 3 in Firefox (both laptops). The "before" was run with the first cut, same driver; the picture is of the second. At 1366x768 in Firefox the hint is whole; the strip "Back to the demo" is still scrolled off the top: `pictures/firefox-guided-demo-with-patch-9.png` |
| 10, the way-out key whole (`5b40effbf31b`, tree `dd334897bf55`) | works: `mathKeypadToolbar.mjs` red at both sizes in both browsers without it, green with it. In Firefox at 390 the key takes two lines, 44 px high as its neighbours: `pictures/firefox-phone-key-before-after-patch-10.png` |
| 11, "Ctrl K" on one line (`70f781714ae1`, tree `7745e8b4882a`) | works at five widths in both browsers. No further tab is lost by it: `pictures/firefox-setup-before-after-patch-11.png` |

### What was walked

- **The lane's `tour.mjs`,** every place and tab, five roles, both sizes, both browsers: the same marks, no page error, nothing sideways.
- **Real sign-in** on the emulators, both sizes: ID and PIN, first time with a class code, a wrong PIN, a teacher's password: right in both. Google: not tested, the rig refuses its script. With all storage refused the form says nothing, in both (known).
- **Every date and time box** a place, a tab or one press reaches: typed into by keyboard, all right in Firefox.
- **Drivers in Firefox, green:** new student view (screens, frame, grades, answers, accessibility scan), goals' own screens apart from the lines below, moving notes (progress, examples, watch it), Plane Space (all five), the district administrator's screens, Your school, the demo path, Live Challenge (projector, shared device, hand-in when time ends).
- **Red for the test's or this machine's reason, each looked into:** Chromium-only tools (larger text, a finger, printing to PDF); several windows dragging or in full screen at once (right when run one at a time); a headless Firefox that stops on Tab at the page's end; a mouse that Firefox numbers 0; full screen that takes the whole pretend monitor; requests the rig refused; an error whose words Firefox leaves out of its console, which one Live Challenge check looks for.

### Two faults seen only in Chromium, by the way

- **Path Simulator, "Simulated date":** typed by keyboard, the date never goes in; the box empties itself. Choosing it from the calendar was not tried.
- **Contacts, "Date and time":** typed straight through, the year takes six figures ("202603") because the box has no last date. In Firefox both are right.

**Not done:** the AI features (a package is not installed here); larger text in the drivers; a finger; a secure Test to its end one window at a time (202 checks passed, none red, when the time limit came). **Fonts:** my first comparison of words and places was drawn in this machine's fonts, so it was run again in CI's.

**The comparison in CI's fonts, 20:56 UTC:** old views, four kinds of administrator, both student views, the new teacher view; both sizes; the new views also in dark and at 200% text. 418 screens in each browser. The same words but for clock times and one line at 200% ("Slide the table sideways to see every standard", which Firefox's wider table needs). No page error in Firefox alone, nothing wider than its screen in Firefox alone, the same accessibility findings. Firefox's letters are wider, so buttons stand elsewhere; rows 7 and 8 are what a person would notice.

## 2026-12-24, 14:56 UTC: a correction, and the new cut of the Firefox option

- **I wrote that a Test Cycle taken to the end passes in Firefox. That was one run.** Run seven times (`main` `45f9341d7e24` once, `8397800f19fe` six times), it is red twice, at "a Test in progress can be locked for review". In Chromium it has never been red here. The cause is part of the matter for secure Tests that is with the lanes lead.
- **`rig-engine-NOT-IN-USE.patch`, new cut, sha256 `74de6fd09c14e7d03249d47226ab6c80394941d5bcd0ba9e39dcd90d4756f74a`,** on the rig as it is now, with audit three's two changes: refused, exit 2, when the setting is on that puts Chromium under another browser's name; and a folder of its own for a run where some checks are not done. Both tried. The block is proved in Firefox 155.0 before the steps, as before. Not in use.

## 2026-12-24, 14:43 UTC: the `--only` cure is in the rig; every Firefox result has its version

- **The rig now refuses a name that matches no job,** after audit three's "take". On the rig as published: the page block and the sealed network proved in Chromium 159.0 and in Firefox 155.0; `alarm.sh` 61 of 61 and 59 of 59; a wrong name, exit 2, nothing run; a right name, 1 job of 1, pass. A lane that has `ea9fbd901` may keep it and report the number of jobs that ran.
- **Was it Firefox?** Every Firefox result of 24 December on this page carries 155.0 in its log. Two had only the name and were run again with the version printed, same result: large text at 1024 wide, and the tab that is not marked after Find. The setting that puts Chromium under Firefox's name was never on. The Live Challenge run with stand-ins says so where it stands.
- **The Firefox option for the rig** is with audit three again, with its two changes. Not in use.

## 2026-12-24, 13:41 UTC: the rig: CI's jobs in Firefox, a second patch for audit

**`rig-engine-NOT-IN-USE.patch`, sha256 `a631fbacf72f151c0554e29db802fad205373fe9cc42b7e6e929b0fc2ee72dc1`, on top of `rig-only-NOT-IN-USE.patch`.** `ci.mjs --engine firefox` runs CI's own browser jobs in another browser. It is never CI's condition, and its results have a folder of their own. Not in use, not audited yet.

- **The page block is proved in that browser before any step.** With the block broken on purpose in Firefox only, the job is refused, exit 97, and no step runs.
- **Chromium runs are as before:** `pass3-test-cycle-lifecycle` on `main` `8397800f19fe`, 1 job of 1 asked for: pass in Chromium and in Firefox.
- **Refused as well:** no browser folder given, exit 2; an unknown browser name.
- **`alarm.sh` on the patched rig:** 61 of 61 in Chromium, 59 of 59 in Firefox.
- **Not tried:** WebKit, `--still-window` together with `--engine`, more than one job at a time in the final form of the patch.

## 2026-12-24, 13:20 UTC: the rig: `--only` with a wrong name ran nothing and ended with 0

Found by the new-teacher lane; the fault is this rig's. Until the cure is in: **after `ci.mjs --only`, read the line "N browser job(s)" and say N when you report.**

- **`rig-only-NOT-IN-USE.patch`, sha256 `34ef8bc690bde58948aeb6a1122598b8382b24f8ecc5e609d3a90b4cb628912f`,** on this branch. A name that matches no job is refused, exit 2, nothing run. So is a list `a|b` where only one matches, and a job CI would not run for the change, with the reason. Not in use, not audited yet.
- **Tried:** a wrong name, a right and a wrong one together, an empty name, a job CI would skip: all exit 2. A right name: as before. The rig as it is: exit 0 on the wrong name.
- **My own results since 24 December from `--only`, looked at again:** none was empty. Jobs that ran: 4, 10 times 1, 5 in Chromium, 5 in Firefox, and 1 in each of three reruns.

## 2026-12-24, 13:14 UTC: `main` is `8397800f19fe`; all three patches apply

Unchanged, same sha256 (#988, 168 files): trees `611e6fbb6433`, with the notice `8cb9cf87c96a`; the held certification patch alone `bf424a8d640f`. They touch none of its files. For the two older-iPad patches the ledger check is clean and the 30 tests pass. Nothing else was run on them there, and the first load was not measured again.

## 2026-12-24, 13:05 UTC: Firefox: dark colours, large text, a Test to the end, Live Challenge

Playwright's Firefox 155.0 on Linux, Chromium as control. It is not Firefox on a school's device.

**Dark colours and 200% text, both new views,** `main` `96734c77e0d3`, rig `ea9fbd901`, 1366x768, 1024x768, 390x844.

- **No difference that Firefox alone shows.** 136 screens in dark colours and 131 in large text, where 1024 wide becomes the phone's layout; the words are the same on every one, drop-down lists left out.
- **The look of the math was compared this time:** every formula and answer box is within 3 pixels of Chromium's in width and height. The math font loaded in both.
- **The accessibility check (axe) finds the same in both:** nothing in dark colours, and in large text one thing, on Mastery, at all three sizes: an area that scrolls cannot be reached by keyboard.
- **Two flaws, in both browsers:** the last two polish notes.

**A Test taken to the end, on the real server functions and local emulators,** `main` `45f9341d7e24`, CI's own jobs and commands, in a private copy of rig `ea9fbd901` that can run them in Firefox.

| CI job | Chromium | Firefox |
|---|---|---|
| `pass3-test-cycle-lifecycle`: a whole Test Cycle, teacher and students, to the end | pass, every run | **corrected 24 December: 5 of 7 runs pass, 2 red at one check.** The rest of the job passes in all 7. Part of the matter for secure Tests that is with the lanes lead |
| `pass3-test-cycle-rich-tools`: the tools inside a Test | pass | pass |
| `pass3-live-challenge-shell`: Live Challenge played whole, a class of 40 included | pass | every game plays through; see below |
| `pass3-secure-screens` | pass | red; **one matter for secure Tests: with the lanes lead** |
| `pass3-student-screens-2`, 19 commands | one red, then green | 16 pass; 3 cannot run in Firefox |

- **Live Challenge:** the driver asks for things only Chromium has: freezing a page, slowing its processor, reading its memory. With those left out, all eleven scenes run to the end. What is still red there is the memory check, which had nothing to read, and Firefox's own words for a connection the test itself had cut. So freezing, a slow processor and memory were **not** tested in Firefox.
- **Not run in Firefox for the same reason:** `afterLastMiss` after its first part, `stepAlgebraFirstOperand`, `newStudentViewBarText`, `secureAccessParity`.
- **A chance red in Chromium, on `main` alone:** `afterLastMiss.mjs`, "phone factorings: wrong answers are marked", once in two runs. In the table of known results.

## 2026-12-24, 11:15 UTC: `main` is `45f9341d7e24`; all three patches apply

Unchanged, same sha256 (#954, tool samples): trees `d45ea7ad0874`, with the notice `3dcb8328c62b`; the held certification patch alone `adce8d024bc4`. They touch none of its 218 files. For the two older-iPad patches the ledger check is clean and the 30 tests pass. Nothing else was run on them there, and the first load was not measured again.

## 2026-12-24, 11:03 UTC: the walk is mended for today's `main`

`walk.mjs` now uses `main`'s own made-up lessons where the demo school's files are not there. On `main` `96734c77e0d3`, as it is:

- **63 of 63 school steps work, at each of the three sizes, in Chromium and in Firefox 155.** No step works in one only. The teacher part ran a second time, after its last mend; the rest is one run. Sign-in as before: 6 of 8 in both, the same two.
- **The checkout it was written for still works:** 64 of 64 at each size, in Chromium; the last mend, which touches only `main`'s branch of one step, came after that run.
- **What "assign, to the end" proves on `main` is less:** that school's Library lesson has no course, so the step ends at the app's own message, not at an assigned lesson. The three planes in 3D are not walked on `main` either; its school has no such lesson.
- **The held certification patch is audited: audit three says take.** It ran all 26 tools on 8 devices with it, every one exit 0. Its one remark, not a condition: when only the order of the values changed, "the same values in another order" would be clearer than "gone nothing; new nothing".
- **One more polish note,** the last row: messages over the menu on a phone.

## 2026-12-24, 10:42 UTC: a held test-only patch: the certification says which field changed

`slice-patches/HELD-certify-names-the-changed-fields.patch`, for the lanes lead and audit three. Not audited yet, not for landing before both say so.

| | |
|---|---|
| sha256 | `55a2437882950f86e5531255ca651267548d3dd3aa3fd640de6dfa9ca9f7dc40` |
| Base and tree after | `main` `96734c77e0d3`, tree `591731b0b085` |
| File | `tests/browser/workViewCertification.mjs`, 11 lines added, 1 changed. No app file, no server function, so nothing in the first load |
| What it does | adds to one finding's words the values that went and the values that came, after the turn and after turning back. No comparison, wait or expectation changes |

- **Planted faults, rig `ea9fbd901`:** Data Modeling Lab made to lose the chosen direction on a turn, and made to change it. The test as it is on `main` and the patched one are both green on the clean tool and both red on each fault. Patched, the finding ends with the field and its old and new value.
- **Also ran on it:** the whole job, `certify (android-landscape)`, all its tools: pass. Lint, the ledger, and 27 tests of the ledger and the Work View's phone frame: pass. Nothing else.

## 2026-12-24, 10:37 UTC: both new views in Firefox; the six stops; the unsteady certification job

**The new teacher view and the new student view, Firefox 155 against Chromium.** `main` `96734c77e0d3`, rig `ea9fbd901`, the repository's own made-up school on its dev server, 1366x768, 1024x768 and 390x844. The seal was proved in each browser first. It is Playwright's Firefox on Linux, not Firefox on a school's device.

- **136 screens in each, and the words on every one are the same,** drop-down lists left out. Nothing stopped, no "could not be shown", no sideways scroll in one only. Every place and tab of the teacher's view; the student's places, the Assignments tabs, an assignment with its tabs, a lesson, and `3/4` typed as an answer.
- **What moved is small and mostly the buttons' font:** on Students at 1024 the search box sits under the heading in Firefox and beside it in Chromium.
- **Two console errors are in both browsers** (Weekly Path): the made-up school has no stand-in for those server functions. **One is mine:** a math font was refused to the page because my checkout's packages were a link. The rig's README names that trap. So the look of the math was not compared here.
- **Opened, not worked in:** apart from the one typed answer nothing was saved, sent or graded. Dark colours, large text, secure Tests and Live Challenge play were not looked at in Firefox.
- **One flaw, in both browsers:** see the last polish note.

**The six steps that stop on `df50a21a8c9c` in both browsers: all six are the walk, none is the app.**

| Step | Why it stops |
|---|---|
| preview as a student; the student's work; inspect an answer; print the worksheet; print the answer key | each looks for "Two-Step Equations on the Balance", a lesson only the demo school's own files hold. The student page opens and lists the lessons `main`'s made-up school has |
| assign a lesson, to the end | `main`'s made-up Library lesson has no course or TEKS, so the app will not open its review. It says so in a red message, "Could not open assignment Preflight", with the reason, announced to a screen reader, for about 10 s. The walk waited for the review and took its picture later. Tried on `96734c77e0d3` |

The balance part does not start for the same reason as the first row: its student has no such lesson.

**`certify (android-landscape)`: not reproduced, cause not found.** It was red once, in CI, on `5083a3cd6aac`.

- **Ten plain runs of the job on `df50a21a8c9c`, alone, rig `ea9fbd901`: 10 pass.**
- **The one tool, Data Modeling Lab, with its state written down before and after the turn, 39 more runs: none changed.** 12 with the page's processor at full speed and slowed 4, 8, 12 and 16 times; 12 with the test's wait after a turn cut from 180 ms to 0, 20, 60 and 120; 15 beside 8, 16 and 32 busy programs on this 4-core machine. At 20 and 30 times slower the test stopped before the turn, so those say nothing.
- **What happens each time:** upright, the tool shows one step at a time, so fields leave the screen and no new value comes. Turned back, every field is as it was.
- **My guess was that the test looks too soon. That does not hold:** with no wait at all it still passes.
- **What would settle it:** the test says only that the state changed, not which field. If it printed the fields, the next red would say why. I have not changed the test.

## 2026-12-24, 09:38 UTC: `main` is `96734c77e0d3`; both older-iPad patches apply

Unchanged, same sha256 (#928, accessibility): trees `a0a793697ca2`, and with the notice `791d61002792`. The ledger check is clean and the 30 tests pass; they touch none of its 44 files. Nothing else was run on them there, and the first load was not measured again. My Firefox runs under way stay on `df50a21a8c9c`.

## 2026-12-24, 09:29 UTC: Firefox 155 walks the demo school as Chromium does

Playwright's Firefox 155.0 on Linux, no window, rig `ea9fbd901` with one line of `walk.mjs` changed (below). It is not Firefox on a Chromebook, on Windows or on a phone. The seal was proved in Firefox before each run, and nothing outside answered.

| The school's screens from | Steps, at each of 1366x768, 1024x768, 390x844 | Chromium | Firefox |
|---|---|---|---|
| `main` `5f52032` with the demo school's files, the checkout the walk was written for | 64 school steps | 64 work | 64 work |
| `main` `df50a21a8c9c` as it is | 58 school steps reached; the balance part (6 more) stops before its first step in both | 52 work | the same 52 work |
| `main` `df50a21a8c9c`, real sign-in on the emulators | 8 steps | 6 work, 1 fails, 1 not tested | the same |

- **No step works in one and fails in the other, on either `main`.** No page error in Firefox only, no page that scrolls sideways in Firefox only.
- **The 7 steps that fail on `df50a21a8c9c` fail in both browsers:** assign to the end, preview as a student, the student's work, inspect an answer, both prints, and the balance part. The walk was written for the demo school's own files, which `main` does not have. I have not looked at each one, so I do not call them faults of the app.
- **The one sign-in step that fails** (every kind of storage refused) fails in both. Google sign-in is not tested: the rig refuses its script.
- **What differs is small:** Firefox puts a space on each side of a pasted fraction's LaTeX, and the box shows the same fraction. Its date box is drawn its own way, and the date typed is kept. In this container Firefox has no WebGL, and the three planes were drawn all the same.
- **Most of what moved is the font, not the browser.** Buttons that name no font take the browser's own: here Arial's stand-in in Chromium and Inter in Firefox. Chromium given Inter wraps the same buttons in the same places. On a real device the font is another one again.
- **A slow start that is not Firefox's:** the demo school makes its data before it draws, about 6 s in Chromium and 8 to 9 s in Firefox, which counts that as loading. The walk gave a page 9 s and so stopped parts of the first run; it now gives 25 s. The real app's sign-in screen is drawn in about 0.25 s in both.
- **Two layout flaws seen on the way, in both browsers:** see the last two polish notes.
- **Not walked in Firefox:** the new teacher view, the new student view, secure Tests, Live Challenge, printing on paper, sound, a touch screen.

## 2026-12-24, 08:01 UTC: the older-iPad checks are finished

- **All 48 browser jobs ran on tree `4e2dc712ea52`** (`main` `498674247c56` with both patches, old rig): 44 pass, 4 red, all four the known `forced-colours` self-test. No alarm.
- **The new teacher view opens in Chromium copying old Safari,** with both patches on `df50a21a8c9c`: 96 screens, no error. Details: `older-safari.md`. It is not Safari.
- **Running now:** the four CI jobs that hold the new and grown drivers, on `df50a21a8c9c` alone, on the new rig: `teacher-new-view`, `teacher-case-review`, `app-urls`, `pass3-student-journeys`.

## 2026-12-24, 06:56 UTC: the rig's new alarm is in

- **The three alarm patches are in the rig, as one change,** after audit three's "take" on each. An answer a driver makes up itself no longer rings; real answers do. **Take the new rig at the start of a run, never in the middle of one.** The three patch files are taken off the branch, since the rig now holds them.
- **`alarm.sh` on the rig as published:** 61 of 61 in Chromium, 59 of 59 in Firefox 155.
- **By audit three:** the rig's own proof passes with the first two patches, and five of `main`'s jobs pass with all three, no alarm. **Not run by me on it:** any CI job, and WebKit.
- **Older iPads, tree `4e2dc712ea52`:** 34 of 48 browser jobs finished, all passed, on the rig as it was when they started.

## 2026-12-24, 05:56 UTC: a third alarm patch; `main` is `df50a21a8c9c`

- **`alarm-more-NOT-IN-USE.patch`, sha256 `7a09a62402e138b659d46646b2473ed8dd23d867736bb2b43548e59c86c3f4f2`, on top of the other two.** Two more kinds of connection are refused and logged. With all three, `alarm.sh` gives 61 of 61 in Chromium and 59 of 59 in Firefox 155. The new proofs go red without the cure: 8 in Chromium, 7 in Firefox. Not in use; audit three has not read this one yet. No CI job was run on it, and WebKit was not tried.
- **My two older-iPad patches apply unchanged on `df50a21a8c9c`:** trees `9860c80c5386`, and with the notice `645155fdade1`. Between `d8eef90ed5ac` and it `main` took eight pull requests, 468 files, none that my patches touch. The ledger check is clean and the 30 tests pass. Nothing else was run on them there, and the first load was not measured again.
- **Older iPads, tree `4e2dc712ea52`:** 23 of 48 browser jobs finished, all passed.

## 2026-12-24, 05:50 UTC: `main` is `d8eef90ed5ac`; both patches apply; audit three takes the alarm patches

- **My two older-iPad patches apply unchanged on `d8eef90ed5ac`** (#958, late answers): trees `38179276c93c`, and with the notice `6a98d0e5efeb`. The ledger check is clean, and their own 16 tests and the ledger's 14 pass. They touch no file #958 touches. Nothing else was run on them there, first load not measured again: the full checks are on `498674247c56`, tree `4e2dc712ea52`.
- **Audit three: take both alarm patches, together** (its page, 05:49 UTC). It ran `teams-family-emails` with both, and it passes; that job was red here by the old alarm's false ring. I have not run it. The rig in use is unchanged until the lanes lead says so.

## 2026-12-24, 05:14 UTC: the alarm's last cases, and a second patch

The alarm says `REACHED` when a real answer from outside comes back in a browser run. Both patches are for the rig only, and neither is in use.

- **`alarm-NOT-IN-USE.patch`, sha256 `2f96d59deb0adf6864cdaf113692f0cb8edb2abdcfca99d1b70ec085e31da322`.** The alarm itself, `block.mjs`, is unchanged since the second cut; the proofs grew. They are listed in `alarm.mjs`.
- **`alarm-gaps-NOT-IN-USE.patch`, sha256 `c6bf7207b5870022e2775e9754500b9ae6c35c55e792c2358fc673d058e59608`, on top of the first.** Two more kinds of connection are covered.
- **Proofs, `alarm.sh`:** first patch 45 of 45 in Chromium, 43 of 43 in Firefox 155. With the second, 50 of 50 and 48 of 48. The second patch's three proofs go red on the block without it.
- **Not run:** `teams-family-emails` on the new alarm, which waits for the browser jobs under way; two of the cases in Firefox; WebKit; any other CI job on either patch.
- **Older iPads, tree `4e2dc712ea52`:** 15 of 48 browser jobs finished, all passed.

## 2026-12-23, 19:42 UTC: `main` alone starts whole on `5083a3cd6aac`

- **All 85 browser jobs now run on `5083a3cd6aac`,** two at a time, and stay there if `main` moves again. By a search of each job's drivers, helpers and pages, 77 of the 85 name the step solver, multi-relation algebra, linear intercepts, a radical or a worked example, so splitting the list was not worth it.
- **On `716113f5d045` 11 of 85 jobs finished, all passed**, 9 of the accessibility ones and 2 others. Two more accessibility jobs were cut off by a mistake of mine: I paused the runner so that no new job would start, and the system ended it. Neither had shown a red. They run again with the rest.
- **What `5083a3cd6aac` changes in the build** against `7ce89961f5ce`, name and time held still: 14 files, 1 of them new, all in the teacher's screens and `App`. First load by content: sign-in +24 bytes, student Home +653, teacher Home +970.
- **My two patches apply** on it, same sha256: trees `6bd5a373c28e`, and with the notice `cdfa6df8b503`. They touch none of its files. The ledger and their own 15 tests pass; nothing else was run on them there.

## 2026-12-23, 19:19 UTC: `main` is `7ce89961f5ce`; what its build changes

Built against `716113f5d045`, name and time held still, 784 files each; one main built twice differs in nothing.

- **34 built files differ, and three of them in what they do:** `StepByStepAlgebraCore`, `MultiRelationAlgebraCore`, and `QuestionEngine` (which holds the linear-intercepts screen). The other 31 differ only in the short names the build gives to what files import from each other. I checked that by taking those names out and comparing the rest.
- **First load by content:** sign-in 0; student Home +8 bytes, teacher Home +8. None of the three files is in it, so the 8 bytes are those short names.
- **My two patches apply**, same sha256: trees `423ef1e70da3`, and with the notice `6a763b28542f`. They touch none of #951's files. The ledger and their own 15 tests pass; nothing else was run on them there.
- **My run of `main` alone stays on `716113f5d045`:** 9 of 85 jobs finished, all passed.

## 2026-12-23, 18:22 UTC: `main` alone, in CI's fonts, now in two parts

On `dc8f618d28a3` 36 of the 85 browser jobs finished, all passed. By the lead's rule the rest run on `716113f5d045`, which changed the marking of step algebra.

- **Never run yet, 49 jobs:** running now on `716113f5d045`, two at a time.
- **Finished, and run again after them, 25 jobs,** because they mark a step or open the step solver, a systems workspace, the Representation Bridge or a check of a lesson, or because I could not rule it out: `secured-tool-browser-contract`, `journeys`, `pass3-live-challenge-shell`, `pass3-test-cycle-rich-tools`, `pass3-student-screens`, `pass3-student-screens-2`, `radical-step-algebra/misses`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-workshop`, `response-formats`, `student-runtime`, `student-runtime-2`, `student-runtime-3`, `substitution-browser`, `work-view-matrix`, `work-view-opener-cover`, `certify/android-landscape`, `certify/android-narrow`, `certify/chromebook`, `certify/iphone-landscape`, `certify/iphone-portrait`, `certify/laptop`, `certify/tablet-landscape`, `certify/tablet-portrait`.
- **The last 11 run again too, at the end.** I first let them stand, by the names of their drivers. Two lanes read the drivers and found that the accessibility ones do open the step solver and the systems workspace, so my reading was not good enough. The whole list of 85 will then stand on one `main`.

## 2026-12-23, 18:19 UTC: `main` is `716113f5d045`

- **Two built files differ from `6cfea1a5890e`'s:** `stepAlgebraEquationVerdict` and `editorPreflightWorker`. Both mains were built with name and time held still, 784 files each, name hashes left out; one main built twice differs in nothing.
- **My two patches apply**, unchanged: trees `25c5c6411169`, and with the notice `45922e6b6b95`. The ledger, their own 15 tests and `main`'s new `stepAlgebraOddRootPowers` test (8) pass on them.
- **The patches' browser jobs have never been run:** CI would run 48 for the two together. They come after my run of `main` alone, on the newest `main` then.
- **`main` alone on `dc8f618d28a3`:** 35 of 85 jobs finished, all passed.

## 2026-12-23, 17:11 UTC: CI is green on `dc8f618d28a3`; `main` is `6cfea1a5890e`

- CI run `51364901775`: 101 passed, 0 failed, 3 nightly jobs skipped. `c31cb695c453` will have no CI result: its run was cancelled.
- My two patches apply on `6cfea1a5890e`, unchanged: trees `9c213f1428ce`, and with the notice `dafeebad8a3d`. The ledger and their own 15 tests pass; nothing else was run on them there.
- My run of `main` alone goes on on `dc8f618d28a3`: 16 of 85 jobs finished, all passed.

## 2026-12-23, 16:51 UTC: two jobs no longer share a build cache; `main` is `c31cb695c453`

The solver lane read in `ci-job.sh` that two jobs at once share the harnesses' build caches. **It is right, and it can do harm; it is cured.** Tried with two jobs on the demo-school harness, through the runner's own job script:

| The other job | Old rig | New rig |
|---|---|---|
| rebuilds the cache with the same packages (as two jobs of one checkout do) | 3 of 3 late screens open | not needed |
| prepares other packages (another checkout, or a harness file a patch changed) | **1 of 3 opens** | 3 of 3 |

- **What it could cause:** a red: screens that do not open, page errors. I saw no false pass. One is thinkable only where a check is content that something is absent.
- **My own results stand:** every pair I ran was from one checkout. The solver lane's red had a second cause, a stray `node_modules/node_modules`; the runner now refuses to start with one.
- **My two patches apply on `c31cb695c453`**, unchanged: trees `cc755dd1962d`, and with the notice `46ed251499c4`. The ledger and their own 15 tests pass. They touch none of the changed files. Nothing else was run on them there.
- **My run of `main` alone stays on `dc8f618d28a3`:** 14 of 85 jobs finished, all passed. When it ends, the jobs that drive the demo school through a submit or a mark, open Path coverage, or read changed lesson files are run again on the newest `main`.

## 2026-12-23, 15:32 UTC: `main` is `dc8f618d28a3`; the older-iPad patch is re-cut for one test entry

- **`open-on-older-safari.patch` has a new sha256:** `a0bbac88b485162f23e5ecd927083f42cdf8fea6740104f5d8b552b592f6c913`. The old one still applied, but its own test went red, as it is meant to: `main` added a look-behind pattern built from a named piece (`functions/shared/functionNotation.mjs`), and the test wants every such pattern tried. It is tried now, exactly as the app builds it, and the stand-in finds what the browser finds. **Only the test file changed; what the app gets is the same.** A break planted in the stand-in turns the test red on that pattern.
- **`device-too-old-notice.patch`** is unchanged and applies over it.
- **On this base:** CI's 21 plain checks and the switch ledger passed on the tree with the first cut of the patch, and both patches' tests pass after the re-cut. The built app opens, signs in and shows Students and Grades in Chromium made to refuse look-behinds; `main` alone does not open there. That is not Safari.
- **Not run on this base:** the full platform suite, and CI's browser jobs with the patches.
- **CI is green on `0d0883f236ff`:** run `51342505601`, 101 passed, 0 failed, 3 nightly jobs skipped.
- **My run of `main` alone moved to this base:** 11 of 85 jobs had passed on `c9734b4b6bbe`, under a quarter.

## 2026-12-23, 15:08 UTC: the rig will not start a driver without the math fonts

- **The fault** (student polish audit): with a linked `node_modules`, the dev server refuses the math fonts and formulas are drawn in another size. The audit saw it in the demo-school server; I see it in the plain one too.
- **The rig now asks for the font before each driver** and does not start it if the server refuses. Tried with a linked checkout (refused, code 97) and a real copy (served, the driver passes).
- **None of my results wait for this.** My checkouts do have a linked `node_modules`, but `ci.mjs` puts the real folder into each job, the rig's own servers serve files outside the checkout, my drivers with a server of their own ran in a checkout with a real folder, and the walk uses built pages.

## 2026-12-23, 15:02 UTC: a cold server no longer looks like a broken page, and CI's fixed-width font is known

- **The rig warms the dev server before each driver.** Two lanes saw `page.goto: Timeout 8000ms exceeded` on a first page, on `main` too. With all four cores busy the first page takes 10 to 11 s cold and about 4 s warmed. No test or time limit is changed. The README has the numbers and the limits.
- **`monospace` is DejaVu Sans Mono on CI**, as here: read from the date boxes in CI's own pictures of Attendance History and Parent Contacts. `ci.mjs` now judges it with the rest.
- **My run of `main` alone had three jobs at once, too many for four cores.** I stopped it and went on with two; the nine jobs that had passed are kept.

## 2026-12-23, 14:32 UTC: which fonts CI really draws

Settled from the pictures CI kept from its green run on `c9734b4b6bbe`. The table is in `rig/README.md`.

- **Correction to the entry on fonts below:** I said CI's font is wider than Inter. That is true of `system-ui` (DejaVu Sans) only. Most student and teacher screens ask for "Segoe UI" first, and CI draws those in Liberation Sans, which is narrower than Inter.
- **With the font file, the rig draws every one of these as CI does**, monospace aside, which no picture of CI's shows. The runs made since `933dde7ac` stand.
- **`ci.mjs` now asks Chromium itself**, logs each font, and runs nothing if one differs. Checked both ways. Its old log line came from another program and was wrong about `sans-serif`.

## 2026-12-23, 14:25 UTC: the secure exam's red is gone on the newest `main`, and CI is green on `480698680928`

- **`secureExamNavigation.mjs` passes in this container on `main` `0d0883f236ff` alone**, plain run, CI's fonts, and so does its whole job (960 steps). `main` changed the test in `474dd9eef5ed` to resize the page, not the window. The known-red row now says it holds for `c9734b4b6bbe` and earlier only.
- **CI is green on `480698680928`:** run `51336252151`, 101 passed, 0 failed, 3 nightly jobs skipped.
- **My two patches apply on `0d0883f236ff`**, unchanged, same sha256. Trees: `579b2bf340ad`, and with the notice `0605f703584b`. Nothing was run on them there.

## 2026-12-23, 14:09 UTC: the rig drew in the wrong fonts

**This container draws text in Inter; CI draws it in DejaVu Sans, which is wider. Until now `ci.mjs` and my drivers used the container's.** So layout checks that passed here were easier than CI's: large text, sideways scrolling, clipped words, button sizes.

- **Found by** testing the known-red row for `graphFeatureRushGame.mjs`. In CI's fonts the whole job passes on `main` `c9734b4b6bbe`, so the row is gone: the cause was the font, now proved.
- **Cured** in `ci.mjs`, `drivers.mjs` and `in.sh`, with the repository's own font file. Checked: with that file taken away, `ci.mjs` refuses to run the job.
- **The run of `main` alone starts again**, in CI's fonts. It had finished 62 of 85 jobs in Inter; the only reds were the known ones.
- **My own walk of the demo school was drawn in Inter too.** Its findings stand as what was seen; a screen that looked fine may be tighter in another font. It has not been walked again.

## 2026-12-23, 13:22 UTC: my two patches on `main` `474dd9eef5ed`

`main` moved a fourth time and changed `vite.config.js`, which my first patch also changes. Both patches still apply, files unchanged, same sha256. Trees: `open-on-older-safari` `12e3e5b75720`, `device-too-old-notice` over it `a57e669a6a5b`.

- **Ran on the tree with both, all pass:** CI's 21 plain checks, the switch ledger, and the patches' own tests (15). First load by content, names held still, against `main` alone: sign-in 0, student Home +105 bytes, teacher Home +105 (it was +93 on the base the patch was cut on). `index.html` itself +344, which the budget does not count. The budget check passes.
- **Not run on this base:** the full platform suite, and any browser or emulator job.

## 2026-12-23, 13:04 UTC: my two patches on `main` `480698680928`

Both apply, files unchanged, same sha256. Trees: `open-on-older-safari` `7d01cc39d38d`, `device-too-old-notice` over it `025408b6e4ed`. They touch `index.html`, `vite.config.js`, one new file under `public/` and two test files: nothing under `src/` or `functions/`.

- **Ran on the tree with both, all pass:** CI's 21 plain checks (tools tests, audits, both builds, the first-load budget, lint), the switch ledger (no hunk to record), and the two patches' own tests (15).
- **Not run on this base:** the full platform suite, and any browser or emulator job.

## 2026-12-23, 12:52 UTC: CI is green on `c9734b4b6bbe`, and `main` moved again

CI run `51305968648`: 101 jobs passed, 0 failed, 3 nightly jobs skipped. `5e709c6d28ac` will have no CI result: its run was cancelled when `main` moved to `480698680928` (two merges). My own run goes on on `c9734b4b6bbe`: 37 of 85 browser jobs finished, 36 pass, one is red by a known row.

## 2026-12-23, 11:48 UTC: the secure exam's last steps can run here, and `main` moved twice

- **`ci.mjs --still-window`**, opt-in: a second, marked run in which full screen does not change the window. The backtrack journey of `secureExamNavigation.mjs` then runs to its end on `main` `c9734b4b6bbe`, with no failure. The plain run still stands beside it. What it does not cover is in `rig/README.md`.
- **`main` is now `5e709c6d28ac`.** My run of every browser job is on `c9734b4b6bbe` and will be finished there: the 21 journeys jobs are done, 20 pass, one is red by a known row.
- **My two patches still apply on `5e709c6d28ac`**, unchanged files, same sha256: `open-on-older-safari` gives tree `5ef9970bf1d3`, `device-too-old-notice` over it `7313ad4c7f0d`. On that last tree the tools tests (2,031) and the switch ledger's own tests (14) pass. The browser checks and the full suite were not run again there.

## 2026-12-23, 10:05 UTC: the accessibility and theme commands on `main`

The 17 commands I had left out are 29 jobs in CI. On `main` `2e9ff54b9927` alone 25 pass; the four `forced-colours` jobs are red only by the known row (`forcedColorsSelfTest.mjs`), and their walk over the real screens passes in all four. The rest of `main`'s browser jobs are now running on UTC.

## 2026-12-23, 10:02 UTC: "could not reach the scene, secure-exam/start"

Two lanes saw `studentShellLargeText.mjs` time out on that one screen. **It is the rig's server, not the app and not a known red.** On port 5199 CI has a different server for each kind of job: the plain one, or for the accessibility jobs the repository's stubbed one (`tests/browser/emulator/vite.config.mjs`). `DRIVERS=1` had only the plain one.

- On `main` `2e9ff54b9927` alone, same command, only the server changed: with CI's it passes, with the plain one it times out on that screen at both sizes, with the lanes' exact message.
- `ci.mjs` starts CI's own server and needed no change: every accessibility job that opens the screen passed on `main`.
- The rig now has the stubbed server too, on 5197. `drivers.mjs` sends each driver to the one its CI job starts, and `in.sh` says so when you run a driver by hand.

## 2026-12-23, 09:51 UTC: the rig's clock

The student screens lane found `warmupReopenDraft.mjs` red on `main` alone in the rig. The cause was mine: `in.sh` ran everything on Chicago time, and that driver needs CI's UTC. `ci.mjs` was already on UTC and passes it.

- **`in.sh` now runs the repository's drivers on UTC**, and keeps Chicago for the walk and for your own scripts. `ci.mjs` takes the clock from the job in the workflow. `rig/README.md` has the table.
- **Checked:** the driver passes both ways as CI runs it, and goes red when a scratch copy of the workflow sets `TZ: America/Chicago`. A job on a machine other than Ubuntu is refused.
- **Also cured:** a stopped `ci.mjs` could leave its job running. Now the job ends with it.
- **The Chromium control below is not whole on this clock.** About 175 of its commands passed on Chicago time. All the other browser jobs of `main` are being run again on UTC with `ci.mjs`.
- The rig itself (`start.sh`), with its emulators on UTC, was started after this change and proved.

## 2026-12-23, 09:35 UTC: one more check that is red here and green on CI

`forcedColorsSelfTest.mjs`, case `math-fixed-colour`, light: red on `main` `2e9ff54b9927` alone, three times of three, as The Balance lane reported. The row, with the likely cause and what it does not cover, is in `rig/KNOWN-LOCAL-RESULTS.md`. Of the 29 accessibility and theme jobs, 16 have finished on `main` and all passed; the forced-colours jobs have not run yet.

## 2026-12-23, 08:18 UTC: a shared runner for CI's browser checks

`rig/ci.mjs`, for any lane: it runs, behind the seal, the browser jobs CI would run for a checkout's changes, as the workflows write them. How to use it is in `rig/README.md`; the checks that are red in this container only are in `rig/KNOWN-LOCAL-RESULTS.md`. The 17 commands I had left out are running on `main` `2e9ff54b9927`.

## 2026-12-23, 08:10 UTC: the Chromium control over the repository's drivers is complete

**191 of 193 pass here. The other two fail in this container and pass on CI. None of it points at the app.** CI has 210 browser commands; I left out 17 (accessibility, contrast, theme, large text, speed). This is the control for Firefox and WebKit, not a Safari result. Most ran on `main` `5f52032`; those that start their own server ran on this branch, which has the same source.

| Driver | What happened here |
|---|---|
| `graphFeatureRushGame`, scenario `inequality-phones` | Fails every time: it needs one prompt of one line and one of two at 360 px, and here every prompt fits on one line, probably a font difference. The nightly passed on `main` `c874fbe1d` on 22 December |
| `secureExamNavigation`, `backtrackJourney`, two sizes | Fails every time: the browser here refuses to resize a window it takes for minimized. The other 562 checks pass. CI passed at `e9327740c` on 23 December |

- Both fail the same with plain Playwright instead of the rig's engine file, so the rig is not the cause.
- `secureAccessParity` and `accommodationReviewQa` first failed because my runner did not start the server CI starts for them. Run as CI runs them, both pass.
- `teamsEmailPage` and `teamsReportCardPage` pass all their checks but the runner marks them red: the page block printed `REACHED`. **Nothing got out.** Those drivers answer the outside address themselves, inside the browser, with a made-up page. The README now says how to tell.
- `warmupReopenJourneys --slow` passed my 50-minute limit as one piece. Its ten journeys all passed, five in that run and five in shards, as CI splits it.

## 2026-12-23, 06:14 UTC: the rig can now serve the preview's own build

- **`SCHOOL=1` is not what a visitor to the preview sees.** It is the demo school built with the rig's settings, without the server stand-ins the preview's command adds. The rig's README says so at the top.
- **New: `PREVIEW=1`** runs `npm run demo:school -- --new-student-view`'s own script from a checkout of `claude/preview-new-student-view`, unchanged, behind the same seal, on 5430. The proof opens its front page and its teacher and tries to get out from there. Proved in Chromium at `19a69d6ac`.
- **One screen in both builds of that commit**, Parent Contacts, "Message a family" (`rig/preview.mjs`): the rig's build shows a programmer's error (`pictures/message-a-family-rigs-own-build.png`), the preview does not (`pictures/message-a-family-previews-own-build.png`).
- **My 64 demo-school steps, checked again.** The walk now names every server function a step asked for that has no stand-in. 7 of the 64 rested on one: in the math box, submit, two boxes, ordered pair and back button; the Warm-Up; the exit ticket reaching the student and being turned in. The functions are `ingestStudentSubmissions` and `reconcileAssignmentActivityProjection`. **The preview's own build has no stand-in for them either**, so a visitor gets the same. Those 7 show screens and say nothing about work being saved on the server. The other 8 of the 72 steps are sign-in on the emulators and use neither build.
- **All 64 also work on the preview's own build** at 1366x768. The first lesson there opens with a worked example on top, on purpose; my step now closes it.
- **The two iPad-size findings are there in the preview too** (1024x768): messages over "Create & Assign", and a Math Tools Lab tool over the tool list.
- **The 63 steps with old Safari copied** (mine and the audit's) are the same steps without the storage one, so the same 7 apply. They were not repeated on the preview's build.
- **The full platform suite on both old-iPad patches together:** 22,174 tests, 22,171 pass, 2 skipped (they need an emulator), 1 fails: `testsAffected`, which fails on `main` here too because this copy's history is short.
- Not done: the preview at 390x844, nor most parts of it at 1024x768; the live-key check on the preview's build was not tried with a key planted.

## 2026-12-23, 05:00 UTC: older iPads, re-checked on today's main, with a held cure

`safari-firefox-walk/older-safari.md`, patch `slice-patches/open-on-older-safari.patch` (waits for the owner). On `main` `e9327740c`, with old Safari copied in Chromium: without it nobody gets past sign-in; with it, sign-in on the real functions and 20 of 20 lesson steps work. No source file changes. +93 bytes on both Homes, 0 on sign-in.

## 2026-12-23, 04:45 UTC: corrections after the audit

Audit: `ll-audit-browser-walk.md` on `claude/lane-ll-audit-browser-walk`. Nothing got out. What changes here:

- **The rig:** `in.sh` trusted a saved process number and after a restart could have run a command on the real network. It now asks the network itself every time. The page block no longer dies on a new window, or where a driver allows service workers. The README no longer says a clean log proves anything by itself.
- **The honest count is 70 steps that work, 1 that fails and 1 not tested, of 72, at each size.** I had counted Google sign-in as working while the screen showed an error. Wherever this page says 71 of 72, read it so.
- **Which checkout the 64 school steps ran on:** `main` `5f52032`'s own `src` and `functions`, with the demo school's test files from `claude/district-platform-phase2` (fetched at `6f0e93e0d`) laid over `tests/browser/teacherWorkflow/`, and one file those need, `src/platform/algebra/committedWorkSteps.js`, which nothing in the app imports. So they show `main`'s screens at that commit. The auditor used another checkout, `f5ce6a633`, whose screens differ. **Neither tests the server:** Firebase is a stand-in there, so "marked Correct", "turned in" and "kept after a reload" say nothing about grading, saving or rules.
- **The iPad messages over "Create & Assign" go away by themselves in about 9 seconds**, unless a mouse rests on them. I had said "until they are closed".
- **Finding 1 reaches teachers too**, and `src/auth/authErrorText.js:36` is why it is silent. Two patches of the first-hour lane already cover it: `sign-in-numeric-error-code` (a message) and `sign-in-storage-refused` (sign-in works; waits for the owner). I cut none.

## 2026-12-23, 04:35 UTC: what will differ in Safari and Firefox, read from the code

**Still nothing seen in Safari or Firefox.** Neither engine is here.

- **`safari-firefox-walk/engine-list.md`**: 15 places, ranked by what a teacher on an iPad meets first, each with file and line and how sure I am.
- **The one that matters most: on Safari older than 16.4 the app does not open.** The sign-in page works, then everybody gets "Something went wrong on this screen", and reloading cannot help. Shown two ways: the build tool's own data puts the cut-off at 16.4, and Chromium made to refuse those files gives this screen for a student and a teacher (`pictures/old-safari-imitated.png`). iPads that stop at iPadOS 15 cannot get past it.
- **The walk scripts take any engine name.** `STANDIN=1` runs the Firefox and WebKit code paths on Chromium; the block is proved that way for both names. It proves the scripts, not the browsers. The Firefox-named walk gave 71 of 72 at two sizes and 70 of 72 at 1024x768, where my own step closed one of two pop-up messages; fixed, and that part passes. The WebKit-named walk is running.
- **`PRETEND=`** makes Chromium copy a documented Safari habit. With a pressed button not taking the keyboard, and no `requestIdleCallback`, all 33 steps tried still pass at 1366x768.
- **`captureToolResponses`** was red because of my runner (next entry). The driver control has 163 passes so far and is not finished.

## 2026-12-23, 02:05 UTC: the container restarted; the driver control goes on

- **`captureToolResponses` was red because of my runner, not the product.** CI gives it a tool name and my runner dropped it. Run as CI runs it, both ways pass. The runner now takes every command, argument and setting from the workflows (`rig/jobs.py`).
- The walk on the merged rig: 71 of 72 steps in Chromium at each size, the same one failing (finding 1).
- The restart stopped the drivers part-way. The 38 passes so far are kept and the rest are running; no totals yet.

## 2026-12-23, third entry: one rig for every lane

**`safari-firefox-walk/rig/`, one command: `bash start.sh`.** Its `README.md` has the rules, what stops what, and the limits. It joins my sealed network and real build with audit three's and the first-hour lane's guards, and the question-screen lane's network card. It replaces the files the entries below describe.

- **Lanes must use the sealed network and the page block, and must not rely on a browser switch.** The Chromium here is a wrapper that sends traffic through the machine's proxy.
- **A block must be proved by a refused call before any page opens.** `start.sh` does it, each lock on its own, web sockets and Java included.
- **My first proof (the 01:00 entry) had the offline fault.** The browser called itself offline then. Sign-in did reach the emulators and Home did open, with no class because none existed, but it did not show that a screen holding data opens. The new proof does: Students and Grades open on a made-up class.
- **Real functions or fakes:** only the 8 sign-in steps, and the proof, run on the real rules and functions. The other 64 steps are the demo school with fake Firebase modules: they test screens, typing, files and layout, not the server.
- **Not proved:** Firefox and WebKit are still missing, so the page block has been proved in Chromium only. `run.sh` proves it in each engine before the walk.

## 2026-12-23, second entry: the Chromium control, ready for the other two engines

**Still no Safari or Firefox result.** Firefox and WebKit are not in the container; the download waits for a person's yes. Everything below is Chromium.

**Correction:** the Chromium here is 159.0.8154.112. The entry below says 153, which I read from Playwright's list and had not checked.

### What is ready

- **The walk**, 72 steps at each of 1366x768, 1024x768 and 390x844, takes an engine name: `rig/run.sh firefox`. It first shows the block holds in that engine. 64 steps are the demo school (fake Firebase modules), 8 are real sign-in on the emulators.
- **The comparison**, `rig/differences.mjs`, prints only what differs from Chromium. Checked: the control against itself gives 0 differences; a copy with five planted faults gives five.
- **The control:** 71 of 72 steps work at every size. The one that fails is finding 1.
- **The network block:** no request reached a real host in any of these runs. In the app's own walk it refused one kind, Google's sign-in script.

### Findings so far (Chromium, so not differences between engines)

| # | Severity | What | Steps | Picture | Where, my guess |
|---|---|---|---|---|---|
| 1 | SERIOUS for whoever has it, probably few | **With site storage refused, a student with the right ID and PIN cannot get in.** The server accepts the PIN. With session storage refused the form stays as it was and says nothing. With local storage refused the app opens, then shows "Something went wrong on this screen". With only the database refused, sign-in works. | Make `localStorage` or `sessionStorage` throw, as a browser set to block all site data does; sign in with ID and PIN | `pictures/storage-refused-silent.png`, `pictures/storage-refused-crash.png` | `src/auth/authService.js:134` (`setPersistence`), whose comment expects the session "simply will not persist"; `src/firebase.js:16` (the multi-tab cache) |

I made the refusal by script. Ordinary private windows usually allow storage, so I expect this only where a person or a policy blocks all cookies. What Safari itself does with that setting is not checked.

### The repository's drivers

CI runs 196 drivers that open a browser. **47 use CDP, Chromium's debugging session, themselves** and cannot run whole on another engine: `driver-cdp.txt` lists every driver and the commands it uses. A few more may use it through `tests/browser/support/touchEmulation.mjs`; the runner notes that as it happens.

The Chromium control is finished: see the entry at the top.

### Not walked, or only in part

- **Google sign-in:** the block refuses the script it needs. Third-party cookies therefore were not tested.
- **The secure Test:** left to the repository's own drivers, not in my walk.
- **Tools:** all 27 in Math Tools Lab open and draw. Beyond opening I used only the math box, the graphing grid, the balance board, the scratchpad and the calculator.
- **Sound** and read-aloud: only whether the engine offers them. Nothing was listened to.
- **Printing** makes a PDF file; I checked that it is one, not how it looks.

## 2026-12-23, 01:00 UTC: the rig is safe to use; the two engines are not here

**No Safari or Firefox result exists yet.** No difference has been looked for, and no journey has been walked in any engine.

### Engines (Playwright 1.63.0 on Ubuntu 24.04, x86_64)

| Engine | Build | State |
|---|---|---|
| Chromium 153 | 1243 | already in the container |
| Firefox 155.0 | 1543 | missing |
| WebKit 26.6 | 2359 | missing |

**Browsers downloaded: none.** The lead said yes; the session's own permission check then refused the command before it ran, because it cleared the container's `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` setting. A person has to approve it. Other downloads: npm packages (`npm ci`, root and functions) and the Firestore emulator 1.19.8, fetched by the repository's Firebase tools.

WebKit under Playwright on Linux is not Safari on a Mac or an iPad. One check on a real device is owed whatever this walk finds.

### The rig

The real app, built with the repository's own `vite.config.js` in `firebaseProduction` mode. Only `src/firebase.js` and `src/firebaseApp.js` are swapped, through `tests/browser/emulator/swapModules.mjs`. Real rules and real functions, on the Auth, Firestore and Functions emulators, project `demo-browser-walk`. No file under `src/` changed. Copies are in `safari-firefox-walk/rig/` for reading; they ran from a scratch folder, whose path is written `<scratch>`.

Two blocks, one behind the other:

1. The browser refuses and logs every request that is not to this machine, web sockets included.
2. The browser, the emulators and the functions run in a network namespace that has only the loopback address.

### Proof (Chromium, 1366x768)

| Check | Result |
|---|---|
| Six calls to real Google and Firebase hosts from a blank page, before the build was opened | all refused and logged |
| Opening a real Firestore address as a page | refused and logged |
| One such call with the first block taken away | refused by the namespace |
| A made-up teacher signs in on the real build | reached the teacher's Home; sign-in, role and data calls went to 127.0.0.1 only |
| Non-local requests the build itself tried in that sign-in | none |

Log: `safari-firefox-walk/rig/proof-requests.jsonl`. Picture: `safari-firefox-walk/proof-after-sign-in.png`.

### Not done, and known limits

- At this entry the rig held one made-up teacher, no class, no student.
- Google sign-in has not been tried here. Firebase's pop-up normally loads a script from a Google address, which the block refuses, so it may not be walkable in this rig.
- No repository browser driver has been run on Firefox or WebKit.
- The Storage emulator is not running.

## Differences

**Firefox 155: none in what works,** 24 December, both `main`s: see that day's entry. **Safari: not looked for.** WebKit does not start here yet.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Library, Assign to class, Save Dates, at 1024x768 | Two pop-up messages sit over the blue "Create & Assign" button on the last step. It cannot be seen or pressed until they go, about 9 seconds, or for as long as a mouse rests on them. Picture: `pictures/ipad-assign-button-covered.png` | yes | teacher | the message stack; `LessonPreflightModal.jsx` for the button | demo school, Two-Step Equations — Practice |
| Math Tools Lab, Graphing, at 1024x768 | The tool is drawn over the list of tools, so the names under it cannot be pressed. Picture: `pictures/ipad-tool-over-list.png` | yes | teacher | not looked up | demo school |
| A lesson on a phone, 360 wide (and 390 wide in Firefox 155 here): a question whose task text takes four lines | The second row of Language Tools is cut through the middle: only the top half of "Read a part" shows at the edge of the task band. The band does scroll, but nothing says so. Seen in Chromium at 360 and in Firefox at 360 and 390. Picture: `pictures/phone-read-a-part-cut.png` | yes | student | the band's limit of a quarter of the screen, `src/components/student/MathToolMobileLayout.css:276`, still so on `df50a21a8c9c`; the screen itself was seen on `5f52032`, whose demo school has that lesson | demo school, 3×3 Systems: Planes & Elimination, Classwork Q1 |
| A lesson on a phone, 390 wide: a short task with a fraction in it | The bottom of the fraction touches the "Vocabulary" button under it. Seen in Chromium and Firefox 155, on `df50a21a8c9c`. Picture: `pictures/phone-fraction-touches-button.png` | no | student | not looked up | the lesson with "Write 6/8 in lowest terms", Classwork Q1 |
| New student view, Assignments, open one, at 1024x768 | In the Sections table "Classwork" breaks in the middle of the word, "Classwo / rk", and "Warm-Up" takes two lines. Whole at 1366. Seen in Chromium and Firefox 155 on `96734c77e0d3`. Picture: `pictures/new-student-view-classwork-broken.png` | yes | student, visitor; not students today, the view is off | `src/components/student/next/studentNextScreens.css:80` lets a title break anywhere; read, not proved | Systems of Equations — Lesson 3, student Oakley Garza |
| Classic teacher view on a phone, 390x844: Library, Assign to class, Save Dates on a lesson the app cannot open | Two messages fill the top of the screen and lie over the menu, so no other screen can be opened until they go, about 10 seconds, or are closed one by one. Both have a close button. Chromium and Firefox 155, `96734c77e0d3`. Picture: `pictures/phone-messages-over-menu.png` | no | teacher | the message stack, `src/ui/Toast.jsx`; the same stack as the first note | main's made-up school, Quadratics — Lesson 1 |
| New teacher view on a phone, 390x844: open a screen with Find (Ctrl K, "Readiness") rather than by its tab | The row of tabs stays at its start, so the tab you are on is out of sight to the right and no tab looks chosen. At ordinary text size. Chromium and Firefox 155, `45f9341d7e24`. Picture: `pictures/phone-no-tab-marked.png` | no | teacher, visitor | `src/components/teacher/next/TeacherTopBar.jsx:85`; nothing in that file scrolls the row | main's made-up school |
| New teacher view on a phone, 390x844, with the browser's text at 200%: Plan, Assignments and Library; Families, Failure notices; Setup, Schedule | The search boxes, the class list and the course-level lists run off the right edge and are cut there; the page does not scroll sideways to show the rest. Chromium and Firefox 155, `96734c77e0d3`. Picture: `pictures/phone-large-text-boxes-cut.png` | no | teacher | not looked up | main's made-up school |
