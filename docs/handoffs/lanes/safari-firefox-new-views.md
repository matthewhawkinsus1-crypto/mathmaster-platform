# Safari and Firefox on the new teacher view and the new student view

Branch `claude/lane-safari-firefox-new-views`. Made-up demo school only, sealed rig (`claude/lane-safari-firefox-walk` @ 308fa23a5), CI's fonts. Newest first.

**READY, 31 December, 07:03 UTC: the nine patches 1, 2, 3, 5, 6, 7, 8, 10 and 11, on the integrator's end `d2941fbe7e47`, to `eb744f5cef9d`. The auditor: "READY without 4. Nothing more is owed to me." Patch 4 joins, to `1e40dec09b85`, when the owner says yes to B2. Patch 9 is not in this batch. With the keypad cure first: nine `30cda97030c6`, ten `8cca95973208`. Nobody has seen these in a real Safari.**

## 2026-12-31, 08:45 UTC: the switch ledger in one landing

From the end, each of the four sets as one commit: exit 0. From `main` with the end in the same landing: exit 1, so there is a records-only file for that way (README; `RECORDS-ONLY-one-landing-from-main.patch`), with it exit 0 for all four. Audit: TAKE, for that way only.

## 2026-12-31, 07:05 UTC: the long runs on all ten, `1e40dec09b85`, finished

| What | Result |
|---|---|
| CI's 88 browser jobs, Chromium, sealed | **83 pass, 5 red.** Every red is the base's own |
| The whole unit suite, `tests/platform` | 26,192 run: **26,190 pass, 0 fail, 2 skipped** |
| `tests/tools` | **2,175 of 2,175** |
| `pass3-student-journeys-2` with the keypad cure in, `8cca95973208` | **PASS** (926 s) |
| Emulator suites | **NOT run**, by the lead's ruling (below) |

**The five reds.** Four are `forced-colours` and `forced-colours-lab`, phone and desktop: `math-fixed-colour light found nothing`, red on the bare base `d2941fbe7e47` too, the same line (the Firefox half's runs); CI's own browser is older and passes it. The fifth is `pass3-student-journeys-2` (`resizeLoopJourneys.mjs`), red on the bare base in two other lanes' runs and green here once the keypad cure `af28d6324600` is in.

**Not run:** any long run on the nine without 4 (its tree differs from the ten by patch 4 only), and the unit suite with the keypad cure in. **Calls to real addresses:** all refused, none got out. In my half: 6 to `firestore.googleapis.com` and 9 to `www.google.com`, from the test pages `keyboardSweep.html`, `workViewCertification.html` and `feedbackReasons2.html`.

## 2026-12-31, 03:45 UTC: CI's 88 browser jobs on `1e40dec09b85`, so far

- **The Firefox half's 44 (Chromium, two at a time): 42 pass, 2 red:** `theme-certification/forced-colours/phone` and `forced-colours-lab/phone`, first failing line `FAIL math-fixed-colour    light  found nothing`, in `forcedColorsSelfTest.mjs`; the same again one at a time. That is the row in `KNOWN-LOCAL-RESULTS.md`, seen on an older main; run on the bare base `d2941fbe7e47` by the Firefox half, one at a time (03:59 UTC): **both red there too, the same line,** and `forcedColorsCertification.mjs` passes. So neither red comes from these patches.
- **Mine (one at a time): 36 of 44 done, 35 pass, 1 red (05:11 UTC; below).** `pass3-graph-feature-rush` passed (401 s, one run).
- **Refused calls from test pages:** `toolFocusAndUndo.html` and `keyboardSweep.html` with `?tool=representationMatch`, and `workViewCertification.html`. The last one, in `certify/iphone-landscape`: 1 call to each of two addresses on the base, 1 to each with the ten. The other pages were not compared on this base.
- **The two desktop sisters,** `forced-colours/desktop` and `forced-colours-lab/desktop`, on the bare base (04:14 UTC): red, the same line. They are still to come in my half.
- **Maths fonts:** no checkout the app ran from, here or on the Firefox half's machine, had a linked `node_modules`; "outside of Vite" counts 0 in every server log kept. Logs of most earlier walks were written over, so for those the evidence is the real folder only.
- **A red in my half, 05:11 UTC: `student-teacher-journeys/pass3-student-journeys-2`, one file of 15, `resizeLoopJourneys.mjs`: 0 of 3 rounds opened the number keypad.** Not from these patches: two other lanes had it red the same way on the bare base `d2941fbe7e47`, and one has cured it (`slice-patches/phone-keypad-mark/`, `af28d6324600`, audited TAKE). The cure and patch 1 change the same file, in other lines, and clash only in the switch record, so patch 1 has a joined file for after it: `on-end-d2941fbe7e47/1-after-keypad-mark-…` (sum in SHA256SUMS), tree with the cure and 1: `de39f5620587`. The ten with the cure: `8cca95973208`, ledger 0 from the end. **That job is queued on `8cca95973208`, to see it green with the ten in.** The joined file: audit TAKE (05:17 UTC), rebuilt by the auditor to the same trees. (For a few minutes this page gave a wrong sum for the ten with the cure, a commit id read as a tree.)
- **Emulator suites NOT run,** by the lead's ruling (below).

## 2026-12-30, 23:00 UTC: what is still owed before READY

CI's 88 browser jobs and the whole unit suite on `1e40dec09b85`: running, 44 jobs here and 44 with the Firefox half. The audit has taken the ten together. Two sets go in the READY message: the ten, `1e40dec09b85`, and the nine without 4, `eb744f5cef9d`, as 4 (B2) has no answer yet.

**Emulator suites NOT run**, by the lanes lead's ruling (30 December, 23:02 UTC): the ten change no file under `functions/`, no rules file and no index file. To see it, in the tree `long-run/make-tree.sh` builds: `git diff --name-only HEAD~1 HEAD -- functions '*.rules' '*indexes*.json' firebase.json` prints nothing (0 files).

## 2026-12-30, 22:53 UTC: the owner's yes to 5, 6, 10 and 11; the unit suite is green; all on the integrator's end

- **The owner said yes to B3, B4, B5 and B6** (the integrator's record at `061a242a2`): patches 5, 6, 10 and 11. Patch 4 (B2) is not answered; its words and B1's went to the lead today.
- **Whole unit suite on 1 to 7: 26,142 pass, 0 fail, 2 skipped. `tests/tools`: 2,174 of 2,174.**
- **1 to 8, 10 and 11 go on the integrator's end `d2941fbe7e47` together:** `1e40dec09b85`, ledger 0. Every tree is in the README. 9 needs board row 79.
- CI's 88 browser jobs run on that tree, in two halves (`safari-firefox-new-views/long-run/`).

## 2026-12-30, 21:35 UTC: every patch has the audit's TAKE

1 to 11. **4, 5, 6, 10 and 11 only after the owner's yes; none given yet.** 8 is READY (board row 105). The others wait for the long runs: the whole unit suite on 1 to 7 is running, then `tests/tools`, CI's other 85 browser jobs, the emulator suites. Current sums are in `SHA256SUMS`: 9 is `1f8e71f78382`, 10 is `5da67d3a7b27`.

## 2026-12-30, 21:13 UTC: 8 has the audit's TAKE; 9, 10 and 11 work in both browsers

- **8** (test only): TAKE on main. CI's whole student job with it: PASS on main (780 s) and on the integrator's end `d2941fbe7e47` (762 s), 0 calls to the live project on either, 3 before.
- **9** (guided demo, off): works in Chromium and Firefox; cut again to scroll less (`7c265ef5a5e9`), 178 of 178 in both; with the audit.
- **10** (the keypad's "move out →", OWNER-GATED): works. **The key is cut in today's student view at 390 in Chromium too**, so it is a live fault, small.
- **11** ("Ctrl K" on one line, OWNER-GATED): works, five widths.

## 2026-12-30, 20:57 UTC: the Firefox half's walk is done; patch 9 cut, not yet run

418 screens in each browser in CI's fonts, old and new views, Administration, both sizes, the new views also dark and at 200% text: no page error only Firefox has, nothing sideways, no missing words. Two small rows more, from Firefox's wider letters: the arrow of the keypad's "move out →" is cut at 390, and in the new teacher view's Setup at 1366 the last tab is out of sight and "Ctrl K" takes two lines. To be looked at. Patch 9, the guided demo: README.

## 2026-12-30, 20:55 UTC: the lead's two orders; the guided demo's cure; moving notes

- **CI's student-runtime job, once, on the integrator's end `ae1bfe9d3e2f`:** PASS (988 s). Blocked calls to the live project: 2, one page, `toolFocusAndUndo.html?tool=representationMatch`.
- **Patch 8, test only:** `familyPinContainment` asks nobody outside. README, last section.
- **Guided demo, step 3 (off):** red in Chromium too, in a laptop window 660 high. The guide rings only what is in sight and never brought the answer box there. The cure brings it in once, on a laptop only; my first cut did it on a phone too, where the guide's card then lay over the formula, so it was taken back there. To be run again before it is cut.
- **Moving notes, a graph example, 360x740:** 10 px of empty grid under the buttons, 6 of 6 steps, Chromium. The grid is as wide as its card with no limit to its height, and the heading takes three lines. No number or point is hidden. The files are on the ask-first list: the lead routes it, not mine to take.
- The unit suite and CI's other jobs on all seven wait for patch 8's job.

## 2026-12-30, 20:34 UTC: CI's four browser jobs pass on 1 to 6

Tree `cf952325685c`, CI's fonts, sealed: student-runtime (998 s), teacher (1,376 s), student, teacher-new-view: 4 of 4 pass. Next, one at a time: the lead's run on the integrator's end, the guided demo and moving notes, the unit suite and `tests/tools` on all seven, CI's other 85 browser jobs.

## 2026-12-30, 20:16 UTC: all seven have the audit's TAKE

4, 5 and 6 only after the owner's yes, not given yet. Patch 7 is `c7138a3eb966`; where 3 is on, `7-after-3-`, `4cdaa39f7396`, instead. All seven: tree `d2905c6ec976`, ledger 0. The whole unit suite on 1 to 5: 26,138 pass, 0 fail, 2 skipped (the earlier auditor). CI's student-runtime and teacher jobs pass on 1 to 6. Owed before READY: the unit suite and `tests/tools` on all seven, CI's other browser jobs, the emulator suites; all but the last are queued here.

## 2026-12-30, 20:05 UTC: patch 7 works in real Firefox

Red without it (22 of 33 cases in Firefox, 8 in Chromium), green with it in both, the drag lands right 3 of 3: the Firefox half. Cut again for its driver only: `c7138a3eb966`, tree `02ae64159b2a`. The app's code is the same.

## 2026-12-30, 20:00 UTC: the Firefox half's list taken in

Its page: `docs/handoffs/lanes/safari-firefox-walk.md` on `claude/lane-safari-firefox-walk`. New beside fault 7:

| Fault | Role, view, size, how | Known by | Patch |
|---|---|---|---|
| Guided demo, step 3: the open hint pushes the answer box under the window's edge, nothing is ringed | student demo (off), 1366x768 | real Firefox, 3 of 3 | to look at when the rig is free |
| Moving notes, a graph example: the drawing ends 3 px under the buttons, 31 in one step | student, new view (off), laptop; in Chromium on a phone, 10 px | one run each | to look at when the rig is free |
| Path Simulator, "Simulated date": typed by keyboard, the box empties itself | teacher, laptop | Chromium only | none from here: my patches change nothing in Chromium on a laptop |
| Contacts, "Date and time": the year takes six figures | teacher, laptop | Chromium only | none from here, the same |

Queue here: three more CI jobs on the six patches, then CI's student-runtime job once on the integrator's end `ae1bfe9d3e2f` (rebuilt, same hash), then 7's browser check, then the whole unit suite.

## 2026-12-30, 19:51 UTC: fault 7, Grab the Graph's grid moves under the hand

Found by the Firefox half in Firefox 155 in CI's fonts, 3 runs of 3; it takes back its earlier "80 of 80", which was in another font. While a handle is held the equation above takes a second line, the grid goes down (8 px at 1366, 23 at 375), and a drag to (2, −3) lands on (2, −2.5). Chromium: 2 px at 1024. **Worst of the list, but the switch is off:** nobody meets it, and it should not be turned on before the cure. Patch `7-`, tree `87ed8c1fadaa` alone on the trial list, ledger 0, built site the same. Its browser check waits for CI's jobs here to end; the Firefox half has it too.

CI's student-runtime job on the six patches: PASS (998 s).

## 2026-12-30, 19:28 UTC: the launch list's own browser checks, run again with nothing imitated

Of the twelve red under the imitated habits, on the walk tree `223c3cfe13e9`, Chromium:

| Check | Nothing imitated | So |
|---|---|---|
| stepAlgebraFirstOperand | pass | red by the habit: a digit typed in the same instant as the press is lost; small |
| warmupReopenJourneys | pass; `--slow` over 1,500 s | not told apart from a slow machine |
| assignmentChromeJourneys, newTeacherViewParityJourneys, workViewOpenerCover | pass | red by the habit or by load: still open, to run alone with the one habit |
| newStudentViewPlaces | pass | red by the imitation |
| toolFocusAndUndo | red too | not Safari's; the page never goes quiet on one tool; CI's own job will tell |
| newStudentViewQuestion | red, every line a page that did not open in time beside my unit tests | load, not a fault: the auditor had `--part=frame` alone, 170 of 170 |
| newStudentViewFrame, newStudentViewScreens, grabTheGraph | stopped, not run | CI's jobs first |
| responseInspectorJourneys | not run again | as `Dialog.jsx` says, on purpose |

Running now, one job at a time: CI's four browser jobs on all six (`cf952325685c`), then the whole unit suite on the same. The first run of the tests near 6 was stopped at its time limit: 3,796 passed by then, one file red for want of file watchers on this machine, green alone (14 of 14).

## 2026-12-30, 19:25 UTC: the audit's word on 1 to 5; 6 cut again, test only; 2, 4 and 5 in real Firefox

1, 2, 3: TAKE. 4, 5: TAKE after the owner's yes; no yes yet. 6 is now `7b7b5f0b786c347634163dd38f101e4cdb7c336a95af6346b8d029eb949182be`, tree `9816ea3884c5` alone, `cf952325685c` after the five: its test's made-up box now answers by the selector, as the reader asked; the code is unchanged. In Firefox 155 the other half saw 4 and 5 cured and 2 still saving. Owed before READY: the whole unit suite, CI's browser jobs and the emulator suites, now on all six.

## 2026-12-30, 18:58 UTC: 96 questions walked on a phone; fault 6 and its patch

**Walked at 390x844 in Chromium, old and new student view:** seven lessons, 96 questions, every answer format, matrices, polynomial division, radicals, STAAR mode, the moving example. As each opened: no page error, nothing sideways, nothing off the edge. The same in the new student view, all 96. Nothing was answered yet, only opened.

| # | Fault | Role, view, size, how | Known by | Patch |
|---|---|---|---|---|
| 6 | A tap on an answer box in eight tools zooms an iPhone's page in and leaves it zoomed | student, both views, iPhone, touch | the boxes' 15px seen in Chromium; the zoom read only, no picture possible here | `6-`, OWNER-GATED |

It stands after 1 in the list, before 2: it would meet every student with an iPhone, on every such question. The README has the measures.

**Small, no patch:** on "Construct the line" at 390 the count "0/2" all but touches the sentence beside it. In STAAR mode at 390 the help and pause buttons are 19x17 and "Items" is 41x20, small for a finger; that bar copies the real test's.

## 2026-12-30, 18:16 UTC: patches 1 and 3 seen in real Firefox

By the Firefox half, Firefox 155. **1 works:** its test is red without it and green with it; Submit is 5 presses of Tab from the answer box, 11 before. "Learning goal" is still out of order on one screen, a small matter 1 does not cure. **3 harms nothing:** the drag is 8 of 8 with and without. 2, 4 and 5 are not run in Firefox yet.

## 2026-12-30, 18:11 UTC: patch 5 cut again; its space follows the button, not a width

`5-OWNER-GATED-CONTACT-BUTTONS-APART.patch`, sha256 `023bc712fbe090c133456754d9e8d6d46a6515af46d366e01f6a6b96876ae32e`, tree on file 2 `c12198f5c595`; the five end at `8b70ba2daaa6`, ledger 0. The reader was right: the button drops in windows up to 1024 px too. The README has the measures. Near platform tests on the five, with 5's first cut: 6,151 of 6,151; the 126 that read Contacts pass with this one. First load 0 / -1 / -1. The laptop picture is the same pixel for pixel.

## 2026-12-30, 17:19 UTC: TRACK 10, the list so far, and batch 1

**THE LIST, worst first.** The walk tree is `223c3cfe13e9`; a fault's patch stands on the trial list alone.

| # | Fault | Role, view, size, how | Known by | Patch |
|---|---|---|---|---|
| 1 | Tab reaches Submit last, after six other buttons, though it is drawn first | student, new view (off), laptop, keyboard | seen in Firefox 155 by the Firefox half | `1-` |
| 2 | A saved file can be lost while Safari asks about it | teacher, both views, eight screens | read only | `2-` |
| 3 | A drag on a graph selects words, in Grab the Graph too | student, both views, touch or mouse | read only | `3-` |
| 4 | "No secure exam sessions yet." is cut off | teacher, both views, 390 wide | seen in Chromium. `pictures/track-10/4-monitor-words-before-after.png` | `4-`, OWNER-GATED |
| 5 | The export button touches the buttons under it | teacher, both views, 390 wide and in narrow windows | seen in Chromium. `pictures/track-10/5-contact-buttons-before-after.png` | `5-`, OWNER-GATED |

Patches: `slice-patches/safari-firefox-new-views/`, README there. Fonts: CI's.

**Walked:** every place and tab as student, teacher (both views) and administrator, 390x844 and 1366x768, in Chromium here and in Firefox by the other half: no page error, nothing sideways, no other fault that Firefox alone shows.

**The launch list's own browser checks with three habits of Safari's imitated in Chromium** (`PRETEND=clickfocus,nofullscreen,noidle`; imitated, not Safari): still running. What is red so far is not yet known to be a fault: a page that opened too slowly beside my own work; time limits; focus not given back to a button that Safari never gave it to, which `Dialog.jsx` says is on purpose; and "Full screen" looked for where the habit takes it away. Each is run again without the habits before it is called anything.

**Not walked yet:** a question answered on each changed tool, dialogs and forms at 390, Live Challenge on a phone, and what is behind the other switches.

## 2026-12-30, 15:38 UTC: TRACK 10 opened; the rig checked on the launch line, and mended for one ready row

Base: `225bf1b91d64` (tree `73912a073639`) on `claude/lane-after-release-set`. Auditor: the session the lanes lead named.

**The rig as it was, `8590bdb9345e`, on the bare tip:** school made, 15 of 15 ok, "proved", with `SCHOOL=1 DRIVERS=1`.

**With row 79 (the made-up school) on top it refused to start with `SCHOOL=1`:** that row makes the demo school's build keep the app's own Firebase settings as unused text, and the rig starts nothing whose build holds them. The stand-ins there call nobody; the refusal is right all the same. The rig's demo school is now built with made-up settings in their place: one new file, `schoolFirebaseApp.js`, and `school.vite.config.mjs`. The guard, the seal, the page block and `prove.mjs` are untouched.

| Checkout | Result |
|---|---|
| the tip, `SCHOOL=1` | 15 of 15 ok, "proved"; the demo school draws as a teacher and as a student, no page error |
| the walk tree below, `SCHOOL=1 DRIVERS=1` | "proved" |
| the tip with the settings planted in the app | refused, as it must be |

Without `SCHOOL=1` nothing changes. `PREVIEW=1` runs the preview's own build, not the rig's: with row 79 on, it will still refuse.

**Engines here: Chromium only.** Firefox and WebKit are not in this container, and I may not install them. Nothing below is a Safari or Firefox result.

**The walk tree** (`223c3cfe13e9`, never to be landed): the trial list, all 84 files from 02 on, in order; then rows 81, 82, 78 and 77 whole; row 79, its 18 files, two of them placed by hand in `vite.config.js`; row 83, 116 of 132 files. Ledger records were left out, as a walk needs none. **Not on it:** row 85; of row 83, 0029, 0052, 0095, SERVER-01, WORKFLOW-04 and Gate Rider's files, which no longer meet the trial's newest files.

## 2026-12-29, 21:14 UTC: THE SHARED RIG STARTS ON THE NEW BASE

`docs/handoffs/lanes/safari-firefox-walk/rig/` is now on this branch: the rig at `308fa23a5`, with the student walk lane's cure `RIG-MADE-UP-ADMINISTRATOR.patch` (`18a5faafce7c`, the student polish audit's TAKE of 25 December) and nothing else. One new file, `administrator.cjs`; `seed.mjs` and `inside.sh` changed; every other file is byte for byte `308fa23a5`, the seal, the page block, the guards, the proxy and `prove.mjs` among them.

**Why it stopped:** the app keeps only a fingerprint of the administrator's address, so the seed had nobody to sign in as. The rig's emulators, in memory only, take a made-up one.

| Checkout | Rig | School | Proof |
|---|---|---|---|
| `c7d76ab2144f` | `308fa23a5` as it was | "Sign in first" | not reached |
| `c7d76ab2144f` | this one | made | 15 of 15 ok, "proved" |
| `c7d76ab2144f`, `SCHOOL=1 DRIVERS=1` | this one | made | 15 of 15 ok; 5188, 5199, 5197 and 5420 answer |
| main `9c66336b559e` | this one | made | 15 of 15 ok, "proved" |

Both checkouts were clean after `stop`. `ci.mjs` never used the seed and is unchanged; here it only listed its jobs. Not tried: `PREVIEW=1`, Firefox, WebKit.

**To take it:** `git fetch origin claude/lane-safari-firefox-new-views && git worktree add --detach <scratch>/rig FETCH_HEAD`, then `RIG_TREE=<your checkout> RIG_WORK=<scratch>/work bash start.sh` in that folder. With no `RIG_TREE` the rig would serve this branch, not your work. Run `npm ci` in your checkout and in its `functions/` first.

## 2026-12-28, 01:09 UTC: the four on main `e621c17f0d0d`; one cut again, ledger records only

| Patch | File, sha256 | Alone on main | Alone after the fourth set (`f80367512598`) | State |
|---|---|---|---|---|
| SAFARI-KEEPS-THE-DOWNLOAD | `on-main-e621/`, `b75ecf855e389da7de9ce6690caab3ba6804764a0b48584f68a8366585e791c7`; after the fourth set `after-fourth-set-e621/`, `cb51ed1052b9b24b9f16616f6814947128e51c873a2b5cbc726752e3f58618aa` | `2b6b247b06b4` | `a62ecaf7d7f8` | READY; ledger records only moved |
| SAFARI-DRAG-SELECTS-NO-WORDS | `on-main-f92c/`, `f3a7e49ea949` | `3ccc5e0eabd0` | `6aa99cba8ab8` | READY; unchanged |
| NO-COUNTDOWN-IS-KEPT | `on-main-f92c/`, `2f2c7038df15` | `ac315f395798` | `9841d8d97af6` | N59, no yes yet; unchanged |
| BREAK-IT-DOWN-IN-SIGHT | `on-main-f92c/`, `b57b802769e2` | `9831bf989a40` | `95f466db763e` | N58, no yes yet; unchanged |

All four together: main `ab935d009c39`, after the fourth set `2647438f5bb5`. Ledger 0 on every one, in one step from main too. The audit: its words stand. Their own and the near platform tests on `ab935d009c39`: 5,816 tests, 5,816 pass, 0 fail, 0 skipped. No browser job and no whole suite, by the lanes lead's word.

## 2026-12-26, 23:02 UTC: all four apply unchanged on main `7205e19b49f0`

Nothing was cut again. Ledger 0 on every tree below, and in one step from main after the fourth set.

| Patch | File, sha256 | Alone on main | Alone after the fourth set (`88e52fb3442d`) | State |
|---|---|---|---|---|
| SAFARI-KEEPS-THE-DOWNLOAD | `on-third-set/`, `42eb71fdec0b`; after the fourth set `after-fourth-set/`, `8b2bedea2827` | `2de58d1cecb9` | `c91a3bc654fd` | READY |
| SAFARI-DRAG-SELECTS-NO-WORDS | `on-main-f92c/`, `f3a7e49ea949` | `ac768a64e6df` | `157a1c227f9a` | READY |
| NO-COUNTDOWN-IS-KEPT | `on-main-f92c/`, `2f2c7038df15` | `09c4d29a2cec` | `25b73e490f4d` | N59, no yes yet |
| BREAK-IT-DOWN-IN-SIGHT | `on-main-f92c/`, `b57b802769e2` | `553580fb24df` | `5e7c98bd187b` | N58, no yes yet |

All four together: main `6774062d59bb`, after the fourth set `4a1c11955a3c`. On `6774062d59bb`, their own tests and the near platform tests: 5,786 tests, 5,786 pass, 0 fail, 0 skipped. No browser job was run on this main, by the lanes lead's word, and nothing after the fourth set. Nobody has seen any of these in a real Safari or Firefox.

## 2026-12-26, 15:55 UTC: NO-COUNTDOWN-IS-KEPT cut again, nothing added to the first load

The lanes lead's ruling. `slice-patches/on-main-f92c/NO-COUNTDOWN-IS-KEPT.patch`, sha256 `2f2c7038df156645e51c49d7fdd0f478f458a851787157105c63f31de8261210`, tree alone on main `f92c3c2183ee` `1e90eee55e8d`, after the fourth set (`a03ea60b50c3`) `9cb236cf02bc`; ledger 0. `09fc4f09b260` is void. The audit: TAKE once the owner says yes (N59).

- **First load by content on this main: sign-in 0, student Home 2 bytes less, teacher Home 2 bytes less**, measured in two checkouts. The cut before it was 13 more.
- **What moved:** `DOLCountdown.jsx` alone. It loses a line that read a Date the way its last lines read it anyway, and an empty default style. Nine kinds of value give the same answer before and after. The strip, its words and the test are the same.
- All four together: main `07a64aa760ff`, after the fourth set `64aa4113325d`, ledger 0 on both.
- The near platform tests on `1e90eee55e8d`: 3,452 tests, 3,452 pass, 0 fail, 0 skipped. No browser job was run on this cut.

## 2026-12-26, 15:42 UTC: DONE ON MAIN `f92c3c2183ee`. Two READY, two wait only for the owner

The audit says TAKE for all four in these files; the last two once the owner says yes.

| Patch | File, sha256 | Alone on main | Alone after the fourth set (`a03ea60b50c3`) | State |
|---|---|---|---|---|
| SAFARI-KEEPS-THE-DOWNLOAD | `on-third-set/`, `42eb71fdec0b`; after the fourth set `after-fourth-set/`, `8b2bedea2827` | `f6994ff600eb` | `98c6eb61ee1e` | **READY** |
| SAFARI-DRAG-SELECTS-NO-WORDS | `on-main-f92c/`, `f3a7e49ea949` | `ec4a1141ef31` | `9b6691ba8c69` | **READY** |
| NO-COUNTDOWN-IS-KEPT | `on-main-f92c/`, `09fc4f09b260` | `f034e6387680` | `7efa04a335a5` | N59, no yes yet |
| BREAK-IT-DOWN-IN-SIGHT | `on-main-f92c/`, `b57b802769e2` | `5bf63b4e193d` | `90c2d60e3658` | N58, no yes yet |

All four: main `1f327a8931fb`, after the fourth set `ce350c3e1580`; ledger 0 on both.

- **Browser jobs, on the two READY ones together (`c7175f91ab20`): asked 5, ran 5, passed 5**, 79 commands, 0 alarms: `pass3-live-challenge-shell`, `student-runtime`, `polish-screens`, `polish-screens-2`, `student`.
- **The whole platform suite, on all four (`b5ebfd75dacf`): 24,706 tests, 24,703 pass, 1 fail, 2 skipped.** The one is NO-COUNTDOWN's own test, mended since in the test file alone; that file passes on `1f327a8931fb`, and the suite was not run again whole.
- **Not run on this main:** the `teacher` job, which holds BREAK-IT-DOWN's new phone journey (the journey itself passed by hand); CI's other browser jobs; first load. Nothing was run after the fourth set.
- Nobody has seen any of these in a real Safari or Firefox.

## 2026-12-26, 15:27 UTC: NO-COUNTDOWN-IS-KEPT cut again, its test only

`slice-patches/on-main-f92c/NO-COUNTDOWN-IS-KEPT.patch`, sha256 `09fc4f09b260a1315aec91d99051c9b3368d26d12a27d3fd9c0f2a06ee90cb90`, tree alone on main `f92c3c2183ee` `f034e6387680`, after the fourth set `c4fe7cda72f3`; ledger 0. `bbc020ed2e0a` is void: it applies, but its own test is red on this main. The app's code is the same, line for line. Owner-gated, N59.

**Why:** main's new student view has two clocks that do keep the plan, but ask it in another file (the live chip in the frame, and the new Home's "left"). The test only looked nearby. It now follows both to the plan; eight planted faults each turn it red.

All four together: main `1f327a8931fb`, after the fourth set `dc5d5b88f5ae`; ledger 0 on both; the five test files nearest them 25 of 25 on both.

**So far on main:** `pass3-live-challenge-shell`, `student-runtime` and `polish-screens` pass on the first two together (`c7175f91ab20`). `polish-screens-2` and `student` are not finished. The whole platform suite is not finished on `b5ebfd75dacf`; the one red seen in it is the test above.

## 2026-12-26, 14:24 UTC: the four open patches on main `f92c3c2183ee`

None of the four is on main yet. My earlier four (#1014) and the Live Challenge line (#1015) are.

| Patch | File | sha256 | Tree, alone | State |
|---|---|---|---|---|
| SAFARI-KEEPS-THE-DOWNLOAD | `slice-patches/on-third-set/` | `42eb71fdec0bfea7e35d9902d06df5d41afcfdb38227ee5f198811ede21d9e52` | `f6994ff600eb` | the same file applies |
| SAFARI-DRAG-SELECTS-NO-WORDS | `slice-patches/on-main-f92c/` | `f3a7e49ea949fbfa1c02ece80f0ee9d8fc313776489cb4fcbc24cfa94cdb4243` | `ec4a1141ef31` | cut again: ledger records only; code and test line for line |
| NO-COUNTDOWN-IS-KEPT | `slice-patches/supports-walk/` | `bbc020ed2e0afdcf8940020c00151b0f35feaa1509c2fc40c3c8bc747def29df` | `35a3a6c87c30` | the same file applies; owner-gated, N59 |
| BREAK-IT-DOWN-IN-SIGHT | `slice-patches/on-main-f92c/` | `b57b802769e2fbbed013771d8c66689035afc75363bb21b4a07ce9b91a43e52e` | `5bf63b4e193d` | cut again, with the audit; owner-gated, N58 |

Ledger 0 on each alone; the first two together tree `c7175f91ab20`, all four together `b5ebfd75dacf`, ledger 0 on both, lint 0. **Running:** every platform test on all four; `student-runtime`, `student`, `pass3-live-challenge-shell` and both halves of `polish-screens` on the first two together. The near run on the old tree `c464d4ba19ad` had one red of 5,333, and it was mine: BREAK-IT-DOWN's new phone journey took a picture without the touch helper. Cured in the new cut. The browser jobs of that tree were stopped and are not counted.

**After the fourth set** (`cb83a9a5b6`, end tree `25d7b23ae8eb`), each alone, ledger 0: SAFARI-KEEPS-THE-DOWNLOAD is a second file there, ledger records only, `slice-patches/after-fourth-set/SAFARI-KEEPS-THE-DOWNLOAD.patch`, sha256 `8b2bedea282704021c6cf6a4fe9cfe89ba01ed75cb8314793de21dec362ef0f8`, tree `3f989907fd05`. The other three apply unchanged: SAFARI-DRAG-SELECTS-NO-WORDS `e043e3ba1a26`, NO-COUNTDOWN-IS-KEPT `48123d77c4b8`, BREAK-IT-DOWN-IN-SIGHT `776ea692c009`. All four `eba467b5d9a3`, ledger 0. Nothing was run there.

**BREAK-IT-DOWN: the card now waits 0.3 seconds, not 0.5.** Chromium, 360x740, 375x667 and 390x844, a first key at nine moments from 0.15 to 0.9 s, and the opening tap held 80, 150 and 250 ms, three times each:

| Wait | Wrong first keys | Nothing typed | Opening taps that typed something |
|---|---|---|---|
| 0.2 s | 2 of 27 | 1 of 27 | 9 of 27, every one of the 250 ms holds |
| **0.3 s** | 2 of 27 | 2 of 27 | 0 of 27 |
| 0.5 s | 8 of 27 | 7 of 27 | 0 of 27 |

At 0.3 s in every run, both student views, with and without larger text and once with reduced motion: 5 wrong of 135 first keys; opening taps 1 of 135, a 250 ms hold. Every wait has a moment, about a tenth of a second wide, when a key can go wrong.

**What it does not do:** a question that opens its own keypad on arrival still shows no step, as today, until the keypad is closed: 1 of the 8 questions with steps that I opened, the same in both views. In the other 7 every step was in sight.

## 2026-12-25, 23:59 UTC: BREAK-IT-DOWN-IN-SIGHT is cut again; the keypad keeps its room

`slice-patches/supports-walk/BREAK-IT-DOWN-IN-SIGHT.patch`, sha256 `fff11353f6e8b8b0be667d2f287cef39e3398b14ed76031217e12c344ff8157e`, tree alone on `07714767a9ef` `627550a1b971`. **OWNER-GATED (N58), waiting for the audit's reading. The first cut, `71355b85b17a`, is void.** Ledger 0, `switchLedger.test.mjs` 14 of 14, lint 0.

The audit's form: while the keypad is open the card with open steps is back at its quarter, half a second after the press. Held by `taskCardRoom.test.mjs` and by a new phone journey, S4, in `supportEvidenceJourneys.mjs` (CI's `teacher` job). S4 is red without the rule, red without the half second (the tap typed "3"), and red on the base (0 of 2 steps in sight).

**What the audit asked me to drive** (Chromium, today's view, touch, finger down 80 ms):

| Case | Seen |
|---|---|
| A first key, nine moments from 0.15 to 0.9 s after the tap, at 360x740, 375x667, 390x844 | Right in 22 of 27. **A wrong key, "-" for "7", in 2: the finger was down just as the card moved, about 0.4 s after the tap.** Nothing typed in 3, all at 375x667 before the card moved |
| Submit pressed while the keypad is open, three sizes | Heard, 3 of 3; the card does not move, because the keypad stays |
| The √x button, a short press and a long one, three sizes | Heard, 6 of 6; the card grows after the finger is up |
| A question with eight boxes, from one box to another and back, two sizes | The right box, 4 of 4; nothing typed; the card stays at its quarter |

- **Not cured:** that wrong key, in a window of about a tenth of a second. The student sees it and can take it back.
- **What it costs that student:** the answer box starts 71 to 162 px lower on arrival (the audit's measure), and on a phone about 667 high or less it can start out of sight below the steps, until the student scrolls or presses "Hide steps".

**`polish-screens` on the earlier four together (`4cbec8781c62`): pass, 1,456 s.** With `student-runtime` that is two of its four jobs passed, `pass3-live-challenge-shell` red by the base's own line and passed with it, and `student` not run there: it runs on the new tree instead.

**Running on all four together on `07714767a9ef` (tree `c464d4ba19ad`, ledger 0):** the near platform tests; `student-runtime`, `pass3-student-screens-2`, `student`, `teacher`, `polish-screens`.

## 2026-12-25, 23:38 UTC: the third set is at `07714767a9ef`; the Live Challenge line is in it

Two commits on `1d0c8fcc1c88`, two browser test files, no app line. One is the offered line, letter for letter; that patch is spent. The open patches apply unchanged, same files and sha256. Trees, each alone: SAFARI-KEEPS-THE-DOWNLOAD `a7417e76d118`, SAFARI-DRAG-SELECTS-NO-WORDS `8b2cf64ebe6b` (both READY), NO-COUNTDOWN-IS-KEPT `09b66f973ba5` (owner-gated, N59); these three together `f9f08aadf535`. Nothing was run again there. BREAK-IT-DOWN-IN-SIGHT is not to be taken as cut.

## 2026-12-25, 23:28 UTC: the Live Challenge job passes with the one line; SAFARI-KEEPS-THE-DOWNLOAD is READY on the third set

`pass3-live-challenge-shell` with LIVE-CHALLENGE-WALK-READS-THE-NEW-WORDS `2ffbbc01e466`: asked 1, ran 1, passed 1, all eleven scenarios, 601 s, no alarm, on my four patches and this line together (tree `633ecb67490f`).

Two faults planted on the base with this line, "classic" only, each turned it red as it should:

| Planted | What the walk said |
|---|---|
| The old sentence back ("of 6") (`563bf393fcad`) | after a refresh the results no longer say "null" |
| After a refresh the results say "You placed null" (`cdebee1ad73f`) | after a refresh the results no longer say "You tied for 2nd of the 6 who answered" |

- **SAFARI-KEEPS-THE-DOWNLOAD `42eb71fdec0b` and SAFARI-DRAG-SELECTS-NO-WORDS `1e4860baa07a`: READY on `1d0c8fcc1c88`**, the audit says TAKE for both. Without the one line above, that job is red on this base with or without them.
- `student` and `polish-screens` on all four together (`4cbec8781c62`) are running; not finished.
- BREAK-IT-DOWN-IN-SIGHT still waits for the audit's form: its first idea made a tap on the answer box type a digit as well, so it was not cut.
- Nobody has seen any of these in a real Safari or Firefox.

## 2026-12-25, 23:09 UTC: a red browser job on the third set, and it is the base's own

`pass3-live-challenge-shell` FAILED here on all four patches together (tree `4cbec8781c62`): one finding, "classic: after a refresh the results no longer say "null"". Its other ten scenarios passed. **GitHub's own run on the base alone, `1d0c8fcc1c88`, fails with the same line**, so none of my patches causes it.

- **The reason:** the base's `2b6b723d9` changed the results line from "You tied for 1st of 4" to "You tied for 1st of the 4 who answered". The walk still looks for the old words (`tests/browser/liveChallengeShellQa.mjs`, line 891), finds nothing, and so has nothing to compare after the refresh. The screen itself is right.
- **One line, offered to whoever holds the set:** `slice-patches/on-third-set/LIVE-CHALLENGE-WALK-READS-THE-NEW-WORDS.patch`, sha256 `2ffbbc01e4661f1b181444de9d76a007c796fce096489fbac0fb61e0ab741a81`, tree alone on the base `7acb9d364353`. It asks for the whole new sentence, so the check is as strict as before. The job has NOT been run with it yet; it is queued on my four patches with this line (tree `633ecb67490f`).
- **SAFARI-KEEPS-THE-DOWNLOAD is not READY on this base** until that run is read.

**Near platform tests, all four on the third set (`4cbec8781c62`):** 5,332 tests, 5,332 pass, 0 fail, 0 skipped. `student-runtime` is running; `student` and `polish-screens` follow.

**First load, by content, against the third set:** SAFARI-KEEPS-THE-DOWNLOAD with SAFARI-DRAG-SELECTS-NO-WORDS: sign-in 0, student Home 0, teacher Home 0, no file changed. All four patches: 0, 12, 12 bytes more, the 12 from NO-COUNTDOWN-IS-KEPT, as before.

## 2026-12-25, 23:17 UTC: the audit has read all four; BREAK-IT-DOWN-IN-SIGHT is NOT to be taken as cut

- **BREAK-IT-DOWN-IN-SIGHT `71355b85b17a`: a fault I missed, found and measured by the student polish audit.** With the steps left open, a student who taps the answer box loses keys of the on-screen keypad: in today's view, keys in sight go from 18 of 25 to 6 at 360x740, and from 12 to 0 at 375x667; in the new view at 390x844, from 25 to 18. The audit is measuring a form that gives the room back while the keypad is open. I cut again when its result is in. The owner's N58 should wait for that form.
- SAFARI-KEEPS-THE-DOWNLOAD `42eb71fdec0b` and SAFARI-DRAG-SELECTS-NO-WORDS `1e4860baa07a` on the third set: TAKE. NO-COUNTDOWN-IS-KEPT `bbc020ed2e0a`: TAKE once the owner says yes; he has not yet. LIVE-CHALLENGE-WALK-READS-THE-NEW-WORDS `2ffbbc01e466`: TAKE once its job and two planted faults are in.
- `student-runtime` on all four together (`4cbec8781c62`): pass.

## 2026-12-25, 22:41 UTC: THE BASE IS THE THIRD SET, `1d0c8fcc1c88`; the four open patches there

| Patch | File | sha256 | Tree, alone | State |
|---|---|---|---|---|
| SAFARI-KEEPS-THE-DOWNLOAD | `slice-patches/on-third-set/` | `42eb71fdec0bfea7e35d9902d06df5d41afcfdb38227ee5f198811ede21d9e52` | `8efa055af8b0` | cut again: one ledger record; code and tests line for line. READY on the second set; its Live Challenge screen changed in this base, so that job runs again |
| SAFARI-DRAG-SELECTS-NO-WORDS | `slice-patches/on-second-set/` | `1e4860baa07a98705efb8720915fad906e89465131ef1ac7f7393c0c30797c84` | `73312e7d660c` | the same file, READY |
| BREAK-IT-DOWN-IN-SIGHT | `slice-patches/supports-walk/` | `71355b85b17a2ed1d10f3cc9e2999dc8cf21c826dd2bd44b547d37d643883d18` | `9aaca6e6792f` | the same file; owner-gated, N58 |
| NO-COUNTDOWN-IS-KEPT | `slice-patches/supports-walk/` | `bbc020ed2e0afdcf8940020c00151b0f35feaa1509c2fc40c3c8bc747def29df` | `2695c548db4a` | the same file; owner-gated, N59 |

All four together: tree `4cbec8781c62`, ledger 0, lint 0, seven nearest test files 42 of 42. **Running on that tree:** the near platform tests; then `polish-screens`, `student`, `student-runtime` and `pass3-live-challenge-shell`. First load is not measured again here. `BREAK-IT-DOWN-IN-SIGHT-ON-KEYPAD-12` does not apply on this base; it is cut again if the keypad patch lands first. On the older tree `8443ac35b402`, BREAK-IT-DOWN alone: browser jobs asked 3, ran 3, passed 3: `student-runtime`, `pass3-student-screens-2` and `polish-screens`.

## 2026-12-25, 21:59 UTC: the second joined set is at `a76f6c2ec6d0`; all four open patches apply unchanged

It moved from `28507a816231` by seven lines of one browser test. Same files, same sha256. Trees, each alone: SAFARI-KEEPS-THE-DOWNLOAD `4930c2dc7729`, SAFARI-DRAG-SELECTS-NO-WORDS `23fe1c92d303` (both READY, not in the set yet), BREAK-IT-DOWN-IN-SIGHT `ed538c70ebbd`, NO-COUNTDOWN-IS-KEPT `3ec51264aabc` (both owner-gated). Nothing was run again there.

**The two supports patches together, on `28507a816231` (tree `3ca2172c10e0`):** the 347 platform test files that read a changed file or the whole source, 3,493 tests, 3,493 pass. **Browser jobs:** `student-runtime` passed with BREAK-IT-DOWN alone (`8443ac35b402`); `pass3-student-screens-2` and `polish-screens` run on that tree, then `polish-screens`, `student` and `student-runtime` on both together.

## 2026-12-25, 21:37 UTC: SECOND PASS, a student with supports turned on. Under way

Base `28507a816231`, the second joined set. Rig `308fa23a5` with the audited cure, "proved". The new student view, made-up student Oakley Garza, 1366x768 and 390x844, CI's fonts. The student walk lane's Test and Live Challenge are not repeated.

**BREAK-IT-DOWN-IN-SIGHT, OWNER-GATED (N58), not audited, not ready.** `slice-patches/supports-walk/BREAK-IT-DOWN-IN-SIGHT.patch`, sha256 `71355b85b17a2ed1d10f3cc9e2999dc8cf21c826dd2bd44b547d37d643883d18`, tree `8443ac35b402`. One selector in `src/components/student/MathToolMobileLayout.css`, one test. Ledger 0; `switchLedger.test.mjs` 14 of 14; `taskCardRoom.test.mjs` 4 of 4, and red on the base without the change.

- **The fault:** on a phone, "Break it down" draws its numbered steps open, at the end of the task card, and the card is a quarter of the screen. In sight at 390x844: 0 of 2 steps, and 0 of 3. With the patch: 2 of 2, and 3 of 3.
- **What it costs:** that student's answer starts lower, by 62 pixels in the plain case and 278 in the worst seen (larger text, a question in stages). "Hide steps" gives the room back. No other student's screen changes.
- Pictures, 390 wide, before and after: `safari-firefox-new-views/pictures/break-it-down-plain-before-after.png`, and with larger text, two questions, `break-it-down-larger-text-before-after.png`.
- **With the student walk lane's keypad patch 12** (`35532248eafe`) it meets in one ledger record; the code lines are apart. If 12 lands first, use `BREAK-IT-DOWN-IN-SIGHT-ON-KEYPAD-12.patch`, sha256 `685913fa11fbd8463049534a385a9f562c43daf224c212a1398440da6f1f023f`.

**NO-COUNTDOWN-IS-KEPT, OWNER-GATED (N59), not audited, not ready.** Cut again on the lanes lead's ruling. `slice-patches/supports-walk/NO-COUNTDOWN-IS-KEPT.patch`, sha256 `bbc020ed2e0afdcf8940020c00151b0f35feaa1509c2fc40c3c8bc747def29df`, tree `1fccd2da95ad`. The first cut, `9a0e1b99c2db`, is void. `studentShellViews.jsx`, and one test that binds every clock on the student's own screens to the plan; both its tests are red on the base; ledger 0; lint 0.

- **The fault, in today's student view as well, by the code:** the plan's "Countdown clocks hidden", which inclusion turns on too, is not kept at the end of class. In the last five minutes the strip counts to the bell by the second: "The bell is in 3:41."
- **With the patch, for that student only:** "The bell is soon." Picture: `safari-firefox-new-views/pictures/pack-up-clock-before-after.png` (left: as every student sees it today; right: the plan, with the words of the patch).
- **First load: 12 bytes more** on student Home and teacher Home, sign-in 0. Four ways were built and measured: 28, 21, 22 and 12. I did not find 0: the strip itself is in the file that is loaded first.
- **The exit ticket's card** ("before the timer reaches zero") is no longer in this patch: the student walk lane's patch 10 says "Answer 1 question before time runs out." to everyone, which names no timer.
- **Not changed, with the owner as N60:** a timed test's header shows its clock to that student too.

**Looked at and sound so far, every support on at once and four mixes:** Home, Assignments, an assignment's page, eight questions, Vocabulary, Read a part, the hint card, the Scratchpad on graph paper, the calculator, a wrong answer, a similar problem worked out, Grades, My Math Path's pages, the exit ticket at both sizes, Recovery and its practice at both sizes; on the phone, four questions with each of eight supports by itself (larger text, high contrast, visual chunking, less clutter, keyboard access, graph read out, every part at once, Help me say it). No page error, nothing scrolls sideways.

**Not walked:** a My Math Path session (the stand-ins hold no practice questions); read aloud by ear, since the rig has no sound; Rewards and Tests' own pages; each support by itself on a laptop; the calculator, graph paper, extra time and idle supports by themselves.

## 2026-12-25, 21:29 UTC: THE LAST TWO ARE READY

**READY on `claude/pr-second-set-25-december` at `28507a816231`** (it moved from `92c7fee40ce2`; both apply unchanged, same files in `slice-patches/on-second-set/`). Audit: TAKE. Nobody has seen either in a real Safari or Firefox.

| Patch | sha256 | Tree after, alone |
|---|---|---|
| `SAFARI-KEEPS-THE-DOWNLOAD.patch` | `9ae72bf613118a245c113f87a977b3192c9cef81efe8633b0555804aec53c369` | `856a541ab495` |
| `SAFARI-DRAG-SELECTS-NO-WORDS.patch` | `1e4860baa07a98705efb8720915fad906e89465131ef1ac7f7393c0c30797c84` | `bdd49b244d7a` |

Both together: `57c9a401d271`, ledger 0.

- **CI's browser jobs, asked 15, ran 15, passed 15, on two trees.** On `b1e14e818e8e` (the two on `92c7fee40ce2`), 9: `polish-screens`, `teacher`, `teacher-case-review`, `student-representations`, `honors-ccmr`, `step-algebra-operand`, `radical-step-algebra` solves, versions and misses; 84 commands, every one exit 0, no alarm; an 85th is for the nightly only. On `a76dcb98a92a` (all six on #1013), 6: `pass3-live-challenge-shell`, `student-runtime-2`, `-3`, `-4`, `pass3-student-screens-2`, `pass3-secure-screens`.
- **Platform tests:** 500 files on `b1e14e818e8e`, 5,026 of 5,035, the nine reds the base's own. The integrator has mended those since: the same six files and my two, on the new tip, 54 of 54. The 500 files were not run again there.
- **First load by content,** on `92c7fee40ce2`: 0, 0 and 0.
- **Not run on `28507a816231`:** the browser jobs. It changes two lines of the Work View's Submit and tests, none in my files.
- **Not run at all:** the rest of CI's browser jobs and the emulator suites.

## 2026-12-25, 20:02 UTC: FOUR ARE IN THE SECOND JOINED SET; THE OTHER TWO CUT ON IT

**In `claude/pr-second-set-25-december` at `92c7fee40ce2`:** SAFARI-ROW-PRESS, IPHONE-BOX-ZOOM, TEACHER-RAIL-SCROLLS and ATTENDANCE-NO-DAY-TO-COME. Their files and tests are there as I cut them, but for `StudentNextAssignments.jsx`, where another lane's late-answers lines stand beside mine; the row's press is as I wrote it.

**Still to land, in `slice-patches/on-second-set/`,** cut on that base. Only their ledger records are cut again; code and tests are line for line what the audit took.

| Patch | sha256 | Tree after, alone |
|---|---|---|
| `SAFARI-KEEPS-THE-DOWNLOAD.patch` | `9ae72bf613118a245c113f87a977b3192c9cef81efe8633b0555804aec53c369` | `5e6d1da15c40` |
| `SAFARI-DRAG-SELECTS-NO-WORDS.patch` | `1e4860baa07a98705efb8720915fad906e89465131ef1ac7f7393c0c30797c84` | `15658c91d57b` |

Both together: tree `b1e14e818e8e`. Ran there: ledger from the base, exit 0; lint, exit 0; eight test files, 50 of 50. First load by content on this base: 0, 0 and 0. **The 500 near platform test files: 5,035 tests, 5,026 pass, 9 fail. All nine are the base's own:** the same nine, and no other, fail on `92c7fee40ce2` without my patches. They are in six files (`answerKeyAnswersEveryQuestion`, `choiceBoxKeysAreOptions`, `worksheetDrawsEveryPart`, `worksheetPagesAsRead`, `worksheetPrintsCards`, `worksheetPrintsWhole`). **NOT READY.** Of the 15 browser jobs, 5 passed on `a76dcb98a92a` (`pass3-live-challenge-shell`, `student-runtime-2`, `-3`, `-4`, `pass3-student-screens-2`), `pass3-secure-screens` finishes there, and the other 9, `polish-screens` among them, run on `b1e14e818e8e`.

## 2026-12-25, 18:29 UTC: CUTS FOR THE NEW BASE, #1013's head `3ddc815015ae`

By the integrator's order. In `slice-patches/on-1013/`. The cuts one folder up are for `main` and stay as they were.

| Patch | sha256 | Tree after, alone | Against the cut for `main` |
|---|---|---|---|
| `SAFARI-ROW-PRESS.patch` | `301f8dabe6fd38fb7b77cae722eb93bc95e04e15cc31b389e930d5cf2dd2288a` | `7dc4069188af` | the same file |
| `IPHONE-BOX-ZOOM.patch` | `ce50b362aa92e2b32106992622e57b951ed47c9957c1bde82e40f3e514ac7bc3` | `bb08d23e923a` | the same code and tests, line for line; its ledger record cut again |
| `TEACHER-RAIL-SCROLLS.patch` | `934b743737b158b5a229c47141210c2051426147ff53194f629e3faf6f918c69` | `6676e5562018` | the same code and tests, line for line; its ledger record cut again |
| `ATTENDANCE-NO-DAY-TO-COME.patch` | `9179a1b2cc54a0d982312992e2c19f561a8175e8a1ac31a21d0d8d2357618aab` | `b8276f55afcb` | the same file |
| `SAFARI-KEEPS-THE-DOWNLOAD.patch` | `39133cec7397664831d4ee56e0af52f89fd1891350ede52c17bda0eb6924796e` | `7a81fb9cf69e` | one screen more: `SupportEvidenceReportView.jsx`, free now that #1005 is in the base |
| `SAFARI-DRAG-SELECTS-NO-WORDS.patch` | `3839cb28d70d49dbb6bd17d8e351306cfd0261debf387ba0e1cfc4c70520702a` | `75885162629e` | two files more, one word each: `StepByStepAlgebraCore.jsx` and `MyMathPathWheel.jsx`, free now that #1005 and #1003 are in the base |

If the zoom patch lands before the rail patch, use `TEACHER-RAIL-SCROLLS-AFTER-IPHONE-BOX-ZOOM.patch` (`b1bf03565b5f68ca25e553982c563e55ad6ee7213a6f71f675d7e3a22034e749`). All six together: tree `a76dcb98a92a`.

**Ran on that tree:** ledger from the base over the set, exit 0; lint, exit 0; eleven test files nearest the change, 121 of 121; first load by content, 0, 0 and 0. The 483 platform test files that read a changed file or the whole source: 4,798 tests, 4,798 pass. **Running:** 15 of CI's browser jobs, `polish-screens` among them.

**#1013's head moved to `6a770f227557`** (25 December, 19:12 UTC): one line of one integration test, `secureTestQuestions.test.mjs`, which none of my patches touches. All six apply there unchanged, same sha256; trees, each alone: row press `c7f7361753c8`, zoom `d3eb2013d1f6`, rail `8d092a9a627a`, attendance `7d222efcca95`, download `a93ebb03027d`, drag `260e9c1ccd9e`; all six `282cff86aa4e`, ledger 0. Nothing else was run again there; the browser jobs finish on `a76dcb98a92a`. Passed so far: `pass3-live-challenge-shell`, `student-runtime-2`.

**The first four are row 11 of set A** (finisher: the accessibility lane). **The student-polish audit has read all six on this base: TAKE** (25 December, 18:33 UTC, by message). **The last two are not READY:** their jobs are running. The jobs that were running for them on `main` were stopped with this change of base; of those nine, `pass3-live-challenge-shell`, `student-runtime-4` and `teacher` had passed on `fc25d0f2b513`. `PastedRosterDialog.jsx` is still left to #885.

## NOBODY HAS SEEN ANY OF THESE PATCHES IN A REAL SAFARI OR FIREFOX (25 December, 18:13 UTC)

The lane that has Firefox has been stopped since 24 December on a question to the owner, by the lanes lead's word. This container has Chromium only. What each patch rests on, and what a real browser would still settle:

| Patch | The fault itself | Still to see on a real device |
|---|---|---|
| SAFARI-ROW-PRESS | Documented for Safari (WebKit bug 240961), copied in Chromium. Not seen in Safari | A Mac or iPad: press a tab, the search box and the first row in Assignments |
| IPHONE-BOX-ZOOM | Documented for Safari on an iPhone. Not seen; Chromium shows only the sizes | An iPhone: tap the class menu; the page stays still |
| SAFARI-KEEPS-THE-DOWNLOAD | Read in the code. Not seen | An iPad: export, wait ten seconds over the question, then save |
| SAFARI-DRAG-SELECTS-NO-WORDS | Read in the code. Not seen | A Mac or iPad: drag on a calculator's graph |
| TEACHER-RAIL-SCROLLS | Seen in Chromium: it is in every browser | An iPhone held sideways: scroll the side menu to Setup |
| ATTENDANCE-NO-DAY-TO-COME | Seen in Chromium by typing: it is in every browser. That an iPhone's picker gives a later day is by documentation | An iPhone: pick tomorrow in Attendance |

## 2026-12-25, 18:11 UTC: `main` is `6542e0864`; all six apply unchanged

#1007 adds a tool, Plane Space, and touches none of my files. Same patch files, same sha256. Trees, each alone: SAFARI-ROW-PRESS `3338db89eec0`, SAFARI-KEEPS-THE-DOWNLOAD `72ea5bfb179e`, IPHONE-BOX-ZOOM `29fbf0cfb43c`, TEACHER-RAIL-SCROLLS `46a84b3799f5`, ATTENDANCE-NO-DAY-TO-COME `b7ffb39bcb01`, SAFARI-DRAG-SELECTS-NO-WORDS `abae1956b266`. All six: `83de69ba8a6f`. Ran there: the ledger over the set, exit 0; ten test files nearest the change, 77 of 77, the two that read every file under `src/` among them. Not run again there: the browser jobs, the 414 files, first load. The browser jobs under way finish on `fc25d0f2b513`; of the nine, `pass3-live-challenge-shell` and `student-runtime-4` have passed.

## 2026-12-25, 16:28 UTC: THE CUTS TO USE, on `main` `ec2d0ec5700a`

This table replaces every hash and tree further down. All six together: tree `fc25d0f2b513`.

| Patch under `slice-patches/` | sha256 | Tree after, alone | What it does | App files | Audit |
|---|---|---|---|---|---|
| `SAFARI-ROW-PRESS.patch` | `301f8dabe6fd38fb7b77cae722eb93bc95e04e15cc31b389e930d5cf2dd2288a` | `92066f6044c8` | New student view, Assignments: a press on a row opens that row | `StudentNextAssignments.jsx`, `studentNextScreens.css` | TAKE |
| `SAFARI-KEEPS-THE-DOWNLOAD.patch` | `88014b01e57d6f1e3bee7ae30851a3735927bfb28b7787198625cdc9a13824c8` | `494ad3f71c63` | Exports and printed sheets: the file's address is kept 40 seconds | seven screens, one line each | TAKE |
| `IPHONE-BOX-ZOOM.patch` | `25ab563ef4ec901e1219a9b5dca984bb7ec6cd8779b236e5960faf036a1e907b` | `ca97109a742b` | New teacher view on an iPhone: boxes are 16px, so a tap does not zoom the page. Owner's yes, O86 | `teacherNext.css`, `next/TeacherRail.jsx` | TAKE |
| `TEACHER-RAIL-SCROLLS.patch` | `af6c6926e4df498de6ee1083fe4987c12906f8da970c61cce7502ca9c3286c24` | `530e5b8adc9c` | New teacher view: Plan and Setup are reached on a phone held sideways | `teacherNext.css` | TAKE |
| `ATTENDANCE-NO-DAY-TO-COME.patch` | `9179a1b2cc54a0d982312992e2c19f561a8175e8a1ac31a21d0d8d2357618aab` | `8318137a7c52` | New teacher view, Attendance: a day after today shows no students to mark. Owner's yes, O87 | `next/ClassAttendance.jsx` | TAKE |
| `SAFARI-DRAG-SELECTS-NO-WORDS.patch` | `6d671893d12b3149ec6313fb8e2985fa7fced6e6df8bc155e3421b6dc966d974` | `bb0e7a5a8069` | A drag on a graph or calculator selects no words in Safari | five components, one word each | TAKE |

If IPHONE-BOX-ZOOM lands before the rail patch, use `TEACHER-RAIL-SCROLLS-AFTER-IPHONE-BOX-ZOOM.patch` (`2cb4ce1c83a095a584b2a2f65d381b485da996220732cfd9f6f6f831e7d407a4`): the same change, both ledger records kept.

**What changed, by the lanes lead's three rulings:**

1. **First load: nothing added.** Built against `main` `bbd2fce5a`, by content, names held still, all six together: sign-in 0, student Home 0, teacher Home 0. The 21 and 45 bytes came from one file the seven export screens shared; the line is now written in each.
2. **IPHONE-BOX-ZOOM leaves every iPad alone,** at any window width. A width cannot tell a narrow iPad window from a phone, so the page is marked by the device's own name instead. In Chromium under each name, one window size: iPhone 16px on every box, iPad as today (`newTeacherViewPhoneBoxes.mjs`, 0 findings; on `main`, 3). CI does not run that file. **Limit:** an iPhone asked for the "desktop website" calls itself a Mac and still zooms.
3. **SAFARI-ROW-PRESS** has the audit's line 28. What a person sees in Chromium is as before: the first cut's one difference, the Open button not turning grey with a pointed-at row, is undone.

**Ran:** ledger from `main` over all six in one step, exit 0; lint, exit 0; eleven test files nearest the change, 121 of 121 (on the tree before `main` moved; it moved by one file, My Math Path's, which no patch touches). **On `fc25d0f2b513`:** the 414 platform test files that read a changed file or the whole source: 4,160 tests, 4,160 pass. CI's browser jobs, asked 4, ran 4, passed 4: `polish-screens`, `teacher-new-view`, `pass3-student-screens-2`, `browser-accessibility-new-teacher-view`; 78 commands, every one exit 0, no alarm. **The student-polish audit has read all six on this tree: TAKE** (its page, `ddffd8474`). 

**READY, 25 December, 17:34 UTC, `main` still `ec2d0ec5700a`:** SAFARI-ROW-PRESS, IPHONE-BOX-ZOOM (O86), TEACHER-RAIL-SCROLLS, ATTENDANCE-NO-DAY-TO-COME (O87).

**NOT READY YET:** SAFARI-KEEPS-THE-DOWNLOAD and SAFARI-DRAG-SELECTS-NO-WORDS. The four jobs do not open all of their screens. Running for them: `teacher-case-review`, `teacher`, `pass3-live-challenge-shell`, `student-representations`, `honors-ccmr`, `student-runtime-4`, then `student-runtime-2`, `student-runtime-3` and `pass3-secure-screens` (the calculators and graphs). Not asked for: the rest of CI's browser jobs and the emulator suites.

## 2026-12-25, 16:23 UTC: the audit's word; two patches cut again

**The student-polish audit read all six** (its page, `c12f303bb`): TAKE for SAFARI-KEEPS-THE-DOWNLOAD, TEACHER-RAIL-SCROLLS and SAFARI-DRAG-SELECTS-NO-WORDS; TAKE once the owner says yes for ATTENDANCE-NO-DAY-TO-COME (he has: O87); TAKE WITH CHANGE for the two below. The new cuts are in the table of the next section; the audit has not read them yet.

**The first cuts turned two of `main`'s tests red.** My run of 414 test files, on the old tree of six `334f64194c07`: 4,160 tests, 4,158 pass, 2 fail. Both are cured:

- **SAFARI-ROW-PRESS** (first cut `13e19b874827`): one expectation of `main`'s is edited, as the audit asked. `tests/platform/studentNextScreensStyles.test.mjs` line 28, old: `assert.ok(layers.length >= 2);`, new: `assert.deepEqual(layers.map((rule) => rule.selectors.join(', ')), ['.svn-dock']);`. The table no longer has a layer of its own, and the new line names the one left. It is red on `main`'s style sheet. Also new: the Open button turns grey again when its row is pointed at.
- **IPHONE-BOX-ZOOM** (first cut `5929f7f9b6bf`): `pxFontSizeRatchet.test.mjs` refuses a size written in px. It is now written the repository's way, 16px at the ordinary text size. No expectation of `main`'s is edited. As the audit asked, it now stops at 500px, so an iPad mini held upright is left alone, as the owner was told (O86).

**On the new tree of six, `87f2604cb908`:** the ledger from `main` in one step, exit 0; lint, exit 0; the two tests above, the ledger's own test and the patches' own tests, 55 of 55. **Running again on it from the start:** the 414 files and the four CI browser jobs. On the old tree one of those four, `browser-accessibility-new-teacher-view`, had passed; the other three had no result.

## 2026-12-25, 16:07 UTC: six fixes cut; waiting for the audit and CI's browser jobs

**No Safari or Firefox result is on this page.** This container has Chromium only; Firefox is on the earlier lane's machine: by the lanes lead's word, that lane walks both views in Firefox and this one fixes what it finds. What stands here is a reading of the code for habits Safari is documented to have, and Chromium made to copy them.

Base of all: `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`. Each applies alone. All six together: tree `87f2604cb908`.

| Patch under `slice-patches/` | sha256 | Tree after, alone | What it does | App files |
|---|---|---|---|---|
| `SAFARI-ROW-PRESS.patch` | `301f8dabe6fd38fb7b77cae722eb93bc95e04e15cc31b389e930d5cf2dd2288a` | `1c324650b83e` | New student view, Assignments: a press on a row opens that row. No button is stretched over a table row any more | `StudentNextAssignments.jsx`, `studentNextScreens.css` |
| `SAFARI-KEEPS-THE-DOWNLOAD.patch` | `ad94485e365547afa43a5a0318e3224e7e4224160b8ce243c00513768568fe5c` | `78008c69473a` | Exports and printed sheets: the file's address is kept 40 seconds, not let go at once or after one | seven screens, one line each; new `src/platform/files/releaseDownload.js` |
| `IPHONE-BOX-ZOOM.patch` | `afda5b0a293a7080138a40ba0750eb2b316ab35de155f1a3547d495f72e62564` | `3d58fb11c069` | New teacher view on an iPhone, or an iPad window as narrow as one: boxes are 16px there, so a tap does not zoom the page. **Owner's yes in the lanes lead's chat, 25 December, 16:09 UTC, O86** | `teacherNext.css` |
| `TEACHER-RAIL-SCROLLS.patch` | `af6c6926e4df498de6ee1083fe4987c12906f8da970c61cce7502ca9c3286c24` | `7c243dda7e4a` | New teacher view: the side menu scrolls where its eight places do not fit, so Plan and Setup are reached on a phone held sideways | `teacherNext.css` |
| `ATTENDANCE-NO-DAY-TO-COME.patch` | `9179a1b2cc54a0d982312992e2c19f561a8175e8a1ac31a21d0d8d2357618aab` | `cff28e5c2183` | New teacher view, Attendance: a day after today shows no students to mark. **Owner's yes in the lanes lead's chat, 25 December, 16:12 UTC, O87** | `next/ClassAttendance.jsx` |
| `SAFARI-DRAG-SELECTS-NO-WORDS.patch` | `6d671893d12b3149ec6313fb8e2985fa7fced6e6df8bc155e3421b6dc966d974` | `1d2aa8ca604f` | A drag on a graph or calculator selects no words in Safari | five components, one word each |

**The two that touch `teacherNext.css`** share one switch-ledger record. If the zoom patch lands first, use `TEACHER-RAIL-SCROLLS-AFTER-IPHONE-BOX-ZOOM.patch` (`25b86604344029542c56c0dbc3ef1f91003b5f1fdcbef8bdd036aed838f2a106`) in place of the rail patch: the same change, both records kept.

**Ran:**

- **Own tests:** each patch's test is red without its change. Eight breaks on purpose in the first three patches and three in the rail patch, every one red.
- **Safari's row habit copied in Chromium, with the patch:** every tab, field and button answers for itself, at 1366 and 1024 wide.
- **`newTeacherViewWidths.mjs`,** with its new step for a phone held sideways: `main` 4 findings, the rail patch 0. CI does not run this file.
- **Switch ledger** from `main` over all six in one step: exit 0; `switchLedger.test.mjs` 14 of 14. Lint: exit 0.
- **First load by content, names held still, on the first four patches:** sign-in 0, student Home +21 bytes, teacher Home +45; the budget check passes. Not measured again with the last two.

**Under way:** 414 platform test files that read a changed file or the whole source; CI's `polish-screens`, `teacher-new-view`, `pass3-student-screens-2` and `browser-accessibility-new-teacher-view`, all on the tree of six.

**Not run:** the rest of CI's browser jobs for these files, the emulator suites, and pressing every button of both views (begun; my script was too slow beside the other work, and its results are not used). **Owed:** the audit's word on all six.

**Left out on purpose, because open pull requests hold the files:** `SupportEvidenceReportView.jsx` (#1005) and `PastedRosterDialog.jsx` (#885) let a download's address go early; `StepByStepAlgebraCore.jsx` (#1005) and `MyMathPathWheel.jsx` (#1003) lack Safari's word for "select nothing". The tests name all four, so they are not forgotten.

### Walked so far, Chromium, 1366x768 and 390x844

Every place and tab: 32 teacher screens at each size; all 12 of the student's at each size. No page error, nothing scrolls sideways. Opened, not worked in.

### Buttons pressed, Chromium, 1366x768, all six patches in

38 screens of both new views, one button of each kind a screen, up to 22: 405 tried, 335 pressed. No page error, no broken screen, nothing scrolls sideways. Of the other 70, 38 are the hidden "Skip to main content" link, which is for the keyboard, and 32 had moved when my script looked again (students' names, Library folders, the Path Simulator's choices): not pressed. With Safari's habit of not focusing a pressed button copied, 404 tried: no page error and no broken screen there either. 40 presses read differently in the two passes, most because a screen was still loading or had moved. Seven of those were pressed again in both ways with a longer wait: the results are the same line for line, though one of the seven ("Open grades") was found in neither and one ("Marking periods") did not leave Setup in either. The other 33 were not looked at one by one.

**390x844, the same six patches, on `main` `ec2d0ec5700a`:** 38 screens tried, 390 presses each way. As Chromium does it 330 were pressed; with Safari's habit copied, 312. No page error, no broken screen, nothing scrolls sideways, in either. Not pressed: the hidden skip link on 36 screens, and what had moved when my script looked again (22 and 40). My script did not find the way to the student's Rewards and Tests behind More; their four buttons were pressed by a script of their own, as Chromium does it only, and all four work. 35 presses read differently in the two passes; those I read were screens still loading or lists that had moved, and I did not press them again.

**So, of "every tab and every button":** every tab was opened at both sizes. Not every button was pressed: one of each kind a screen, at most 22, and the ones that had moved were left.

## Questions for the owner

1. **Answered: yes (O86, 25 December, 16:09 UTC, in the lanes lead's chat; recorded on its page).** On an iPhone, may the boxes and menus in the new teacher view have slightly larger text (16px instead of 13 or 14), so the page stops zooming in when one is tapped? No other device changes. My recommendation: yes.
2. **Answered: yes (O87, 25 December, 16:12 UTC, in the lanes lead's chat; recorded on its page).** In Attendance, if a teacher picks a day after today, may the page show "This day has not come yet." and no students to mark? Today it saves the mark under that day. My recommendation: yes.

3. **Open (N58).** On a phone, a student whose plan has "Break it down" does not see the steps: they are under the edge of the task card. May the card grow to show them, until the student presses "Hide steps"? That student's answer then starts lower on the screen. My recommendation: yes.

4. **Open (N59).** A student whose plan hides countdown clocks still gets one in the last five minutes of every class: "The bell is in 3:41." May it say "The bell is soon." for that student? Nobody else's screen changes. It adds 12 bytes to the first page load. My recommendation: yes.
5. **Open (N60).** A timed test shows its clock to a student whose plan hides countdown clocks. Should it be hidden there too, with a warning near the end instead? Nothing is built. My recommendation: ask the people who write the plans first, because without a clock that student cannot pace a timed test.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| New student view, Assignments, on a Mac or iPad in Safari (laptop and tablet layout) | Whatever is pressed on the page, a tab, the search box or another assignment, the LAST assignment in the list opens. Only the side menu, the blue bar and "Continue" work. Safari long ignored "position: relative" on a table row (WebKit bug 240961); which version cures it is not known here. Copied in Chromium at 1366 and 1024, not seen in Safari; the red area in the picture is the last row's button. `safari-firefox-new-views/pictures/safari-last-row-covers-the-page.png` | yes | student, visitor; the view's switch is off today | `studentNextScreens.css:87` to `:91`; `StudentNextAssignments.jsx:140`. Cured by SAFARI-ROW-PRESS | main's made-up school, student Oakley Garza |
| New teacher view on an iPhone: tap the class menu (every screen) or any search, date or number box | The page jumps in and stays zoomed, so the right side is off the screen until it is pinched back. Safari does this for text under 16px; the class menu is 14 and most boxes 13. The picture is Chromium zoomed by the same amount. `safari-firefox-new-views/pictures/iphone-zoomed-after-a-tap-imitated.png`. The new student view's own boxes are already 16 | yes | teacher, administrator, visitor | `teacherNext.css:87`, `teacherWorkspace.css:158` to `:166`. Cured by IPHONE-BOX-ZOOM | main's made-up school, Class, Conduct |
| Files and exports: contact history, Classroom check, TEKS and mastery exports, Live Challenge results, grade files, case review, printed worksheet; in Safari, most of all on an iPad | The file may not be saved, with no message, if the page lets its address go before Safari has read it. Read in the code, no picture: nothing shows | yes | teacher, administrator | `ParentContactCenter.jsx:135`, `ClassroomSyncReview.jsx:52`, `TexasStandardsDashboard.jsx:44`, `LiveChallengeTeacher.jsx:204` at once; `GradeTransferCenter.jsx:97`, `StudentCaseReviewView.jsx:84`, `assignmentWorksheetPdf.js:368` after one second. Cured by SAFARI-KEEPS-THE-DOWNLOAD | none needed |
| New teacher view, a phone held sideways (844x390), every browser | The side menu is cut off after Students. Plan and Setup cannot be reached, and nothing scrolls to them. `safari-firefox-new-views/pictures/phone-sideways-rail-cut-off.png` | yes | teacher, administrator, visitor | `teacherNext.css:45` to `:52`. Cured by TEACHER-RAIL-SCROLLS | main's made-up school |
| New teacher view, Class, Attendance: type a later day in the day box, or pick one on an iPhone, whose picker is documented to allow it | The class is shown for that day and a mark is saved under it: here a student is Absent on Friday 18 December, on the 16th. Typed, it happens in every browser. `safari-firefox-new-views/pictures/attendance-marked-for-a-day-to-come.png` | no | teacher | `src/components/teacher/next/ClassAttendance.jsx:187`. Cured by ATTENDANCE-NO-DAY-TO-COME. Conduct also opens a later day, but records only for today | main's made-up school, Algebra II, Period 3 |
| Dragging on a calculator, the readiness wheel or a graph outside a question, in Safari | The words around it may be selected in blue. Read in the code, not seen. Graphs inside a student's question are already guarded | no | student, teacher | `CoordinatePlane.jsx:1005`, `GraphingCalculatorPanel.jsx:1264`, `CalculatorPanel.jsx:605`, `ResponsiveMathCanvas.jsx:19`, `CCMRReadinessWheel.jsx:89`. Cured by SAFARI-DRAG-SELECTS-NO-WORDS | none needed |
| Any question on a phone, a student with "Break it down" in the plan | The steps are not there to see: only "Hide steps", or nothing, shows at the edge of the task card. `safari-firefox-new-views/pictures/break-it-down-plain-before-after.png` | yes | student | `MathToolMobileLayout.css:291`, `supportTools/SupportToolsTray.jsx:203`. Cured by BREAK-IT-DOWN-IN-SIGHT, on the owner's yes | Room for the work, Classwork 1 and 4 |
| A question in stages on a laptop, a student with larger text | The last stage's name is cut at its end, "4. State the rang". The row scrolls; nothing says so | no | student | not looked up | same, Classwork 4 |
| Any page in the last five minutes of class, a student whose plan hides countdown clocks (or with inclusion on) | A yellow strip counts down to the bell by the second. `safari-firefox-new-views/pictures/pack-up-clock-before-after.png` | yes | student | `studentShellViews.jsx:74`. Cured by NO-COUNTDOWN-IS-KEPT, on the owner's yes | main's made-up school, Oakley Garza |
| An assignment while the exit ticket is open, the same student | "Answer all 1 question before the timer reaches zero", and no timer | yes | student | `assignmentWorkspaceView.jsx:1009`. The student walk lane's patch 10 | same |
| My Math Path: Path, Mastery Overview, CCMR, a student with High contrast | Nothing changes: thin grey edges, where the other screens have strong ones | no | student | the pages carry no such class. Given to the accessibility lane, row 308 | same |
