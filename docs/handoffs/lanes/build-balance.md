# Build: The Balance That Breaks

Branch `claude/lane-build-balance`, cut from main `3c11bfcefb1f3108f362378d71496c258b475c64`. Newest first. Nothing here is merged or deployed, and nothing is written to production data.

**Kept out of Exit Tickets, Quizzes and Tests** (the owner's decision, Q257, 23 December 2026). Pre-Flight allows a Balance question in Warm-Up, Classwork and Practice sections and nowhere else. `balanceScaleKeptOutOfTests.test.mjs` fails if one can be added to any of the three. What it tries, and what it does not cover: `slice-patches/wip/held-for-the-integrator/README.md`.

## Stopped here, 24 December 2026, 14:45 UTC (the lead's order)

**The lead (14:44 UTC):** "by the owner's rule 7 ... The Balance That Breaks is a new tool behind a switch: it serves none of lines 1, 1b, 2 or 3 of the priority list. STOP NOW ... Do not cut again ... Nothing is lost: the stack waits as it is." The two notes it names, with rule 7 and the priority list, had not reached this lane when it stopped.

**Not ready, and nothing here is landed.** The patches, in `slice-patches/wip/held-for-the-integrator/`, all apply with these bytes on main `8397800f19fe` and on `45f9341d7e24`:

| # | sha256 | Tree on `45f9341d7e24` | Tree on `8397800f19fe` |
| --- | --- | --- | --- |
| 1 | `67aea7fe478d28504075da0e7644235ae0f2aa33813235de602c953d7370ed2c` | `d7621cafb33d` | `c1a13b4d2a38` |
| 2 | `d5e144a2021ef2bd04f7555a28ffa1c5e27d85ec7fdd9263c01af4fcb02cd8b5` | `e227f75416a3` | `ef55b0d7bbfd` |
| 3, **confirmed by audit one** | `088787b6eece60261d067e4c67b997caa5ac6191c554f70de5959670b5a50deb` | `254ae3a4c6ae` | `98efcb198fe3` |
| 4 | `74d15ff464a92d36bd604af0ef0eba83dbb1b9a6ea394e777a4e13f7eff4fe9e` | `191ec8acffb2` | `4f15bc9fd496` |
| the timing patch, another lane's | `5cb8a86404b04ea065ef86e0df04e57959fd4d87ec9c887f49f71e9158fdfe3c` | `1ab1c4ad1635` | `e31eb63a85ce` |
| 5 | `e1f45f589b2acf40b077064499d6feaa7dbc207481500c457353f48b2c7decd4` | `9112816dcbe2` | `0075deb94868` |

**Finished on the exact cut, main `45f9341d7e24`, whole stack, switch off:** plain checks, lint, ledger and tools tests, all 0; the full platform suite, 23,048 tests, 23,046 pass, 0 fail, 2 skipped; first-load budget 0; first load by content 0 bytes at all three; patches 1 to 4 built against main, 797 files, 0 differ. With the timing patch and patch 5 as well, one on-demand file differs, `workspaceAssignmentActions`, which is the timing patch's own.

**Stopped part way:** the emulator suites, 3 of 38 finished, all 0; the next was cut off, so it has no result. **Never started, all on `8397800f19fe`:** this tool's two server tests on the new cut, the byte check there, and teacher-new-view, question-editor and pass3-student-screens-2. The last full emulator run, 38 of 38 at 0 and the two server tests 6 of 6, is on `df50a21a8c9c`, with the earlier patch 3 (`1d357c443eca`); so are the 27 browser jobs.

**To pick it up:** try the patches on the main of the day; if they apply, run what is named above. Audit one: "TAKE when your full suite and browser list are in." Still wanted: the integrator's go-ahead for `vite.config.js`; audit three on the timing patch's new cut, and that patch on main before patch 5.

## Which browser results count (23 December 2026)

**The lead's ruling (14:12 UTC):** these containers draw text in Inter; CI draws it in DejaVu Sans, which is wider. A layout result made in Inter is **not counted**, pass or fail, and is run again in CI's fonts (`tests/browser/support/ciFonts.conf`). A check that only reads behaviour or data keeps its result, labelled. Pictures taken so far are in Inter.

This lane's runner did not set the fonts. It does now, and refuses to run a step without them.

- **Not counted, every one below that measures text, size or position:** the Lab's accessibility and contrast jobs, forced colours, Work View stage 4, the Work View matrix, the opener check, student-runtime and student-runtime-2. All run again on `0d0883f236ff`.
- **Kept, drawn in Inter, behaviour only:** Certify interactive capabilities, 0 off and 0 on (`5e709c6d28ac`); `toolFocusAndUndo.mjs` and `composedOutcomePolicy.mjs`, 18 of 18 (`c9734b4b6bbe`).
- **In CI's fonts so far, on `0d0883f236ff`:** the tool's own browser check, 10 of 10 at 1366 by 768.

**The font question settled** (the lead, 14:36 UTC): with that file these containers draw what CI draws. A layout red seen in Inter may be false, so a change made because of one is run again in CI's fonts before it stands. The runner now asks the browser itself for the seven font lists and stops if one is not CI's.

- **One change here came from such a red:** the rule that keeps the scale beside its buttons on a phone held sideways. In CI's fonts, on `0d0883f236ff`, Work View stage 4 for this tool exits 0 on all eight devices with the rule, and 1 without it, on android-landscape (740 by 360), the same finding as before. **The rule stands.**
- The other changes to patch 3 came from contrast, forced colours and a missing button, not from layout.

**The draft-write red did not come back.** `test:draft-persistence` went red once on `0d0883f236ff`, switch on, with another browser job beside it: "a single draft write took 4.40ms (budget 4ms)". Run one at a time, three times each: main alone 0, 0, 0; switch off 0, 0, 0; switch on 0, 0, 0. The worst single endpoint-drag write in the nine was 0.60 ms. The switch does not turn it red. That the other job caused it is likely, not shown.

**Red in CI's fonts, this tool's own, switch on only** (on `0d0883f236ff`): the Lab's contrast over gradients, 1 (off 0), and the same on a dark device, 1 (off 0). In CI's wider font "−1" is nearly as wide as its balloon, so the box around the writing touches the balloon's coloured edge: 2.69 to 1 in the light theme, 1.91 in the dark, where 4.5 is needed. In Inter both had passed. The check was not touched. **Patch 3 changes again:** balloons are wider, their writing is one smaller size, and a new test holds every worth inside its shape at that font's own widths (red with the old size). CI's two checks are being run again on it.

### A sixth time: `dc8f618d28a3` (#936, #946)

Patches 1, 2, 4 and 5 apply with the same bytes. Patch 3 needed its ledger record of `authoringIntentV5Core.js` joined with main's; no line of code moved. Hashes and trees: the held folder's README. The near tests pass, 634; the tool's own browser check, 10 of 10 in CI's fonts; the ledger on the whole stack, 0. All of CI's browser jobs start again on this main with this patch 3, so that every row has one base and one font.

**On `0d0883f236ff`:** the tools tests, 2,053 pass; the near platform tests, 1,722 pass; the 16 plain checks, lint and the ledger, exit 0. In CI's fonts there, switch off and on: the Lab's WCAG ratchet 0 and 0.

**The balloon fix is green** (on `dc8f618d28a3`, CI's fonts, run first by the lead's order of 15:23 UTC): the Lab's contrast over gradients, 0 off and 0 on; on a dark device, 0 and 0. A balloon's writing now reads at 14.36 to 1 in the light theme and 13.27 in the dark. The Lab's WCAG ratchet, 0 and 0. The full platform suite runs next on the whole stack; the new hash goes to audit one only when it has passed.

### A seventh time: `c31cb695c453` (#948, #941)

`functions/shared/submissionIngestion.mjs` moved, which patch 2 touches. It does not clash: main changed `decideSubmissionIngestion`, this patch adds one import and the hold in `buildIngestedAttempt`. Patch 2's code lines are the same; only its ledger record is joined with main's. Patches 1, 3, 4 and 5 are the same bytes. Ledger on the whole stack 0; the tool's tests with the ingestion and deadline tests, 121 pass. No other server file, Path bank, lesson file or `fakeServer.js` is touched. The browser list had only the three Lab jobs done, so the rest runs on this main.

**The full platform suite on the whole stack** (tree `abd84307a969a3f448193cd134105b52f470ec27`, `dc8f618d28a3`, switch off): exit 0 four times; 22,370 tests, 22,368 pass, 0 fail, 2 skipped. The five hashes went to the lead for audit one.

**On `c31cb695c453`:** off, 784 built files the same as main's by content, first load 0 bytes; on, +12 at sign-in, +246 student, +257 teacher; the budget check 0 both ways.

**Which jobs count where** (the lead, 16:52 and 16:55 UTC). One built file differs between the last two mains, Administration's Path coverage screen. The three Lab jobs do not open it, so they stand on `dc8f618d28a3`; every other job runs once, on `c31cb695c453`. The shared rig's build-cache fault is not this lane's: each checkout has its own packages and caches, and one job runs in it at a time. Each job now also starts with an empty build cache, as on CI.

**More on `c31cb695c453`,** switch off: the tools tests, 2,054 pass; the near platform tests, 1,722 pass; the 16 plain checks, lint and the ledger, exit 0; the tool's emulator tests, 6 pass; its own browser check, 10 of 10 with the switch forced on.

### An eighth time: `6cfea1a5890e` (#952)

The lead's ruling (17:20 UTC): nothing moves, a running list stays. All five patches apply with the same bytes. Trees after 1 to 4: `83f2906e8fa044708c5fac70d634d6ab8e8245ba`, `76ff9c35bc246d75191ba38a97f3da051c388fba`, `baf6da826b4b2bac8890ec22663fec0cb37c3138`, `d3a212e7551de6f1c65681a69c8a809e37a16735`; after EXIT-TICKET-TIMING-ENDS `10b8d3d75d8a7f5182e90914938738e68bd3acc6`; after patch 5 `3f38dcdc93fdfcaa6b154cdab98e1c5401f90034`. Ledger 0 on each parent and on the whole stack. The three platform tests that moved are green on the stack. No patch touches `functions/authoringFunctions.js` or its record.

**Is the list complete?** (asked at 17:20 UTC) Browser side, yes: the rig's list with no filter names 83 jobs for this stack, and this lane runs the same 83 with every driver in them, and the three release-tier capability shards besides. **Node side, it was short:** this lane had run eight of the emulator suites. All of them in `full-platform-suite.yml` run after the browser list (`build-balance-checks/allemu.sh`).

### A ninth time: `716113f5d045` (#949)

The lead's ruling (18:20 UTC): nothing moves. All five patches apply with the same bytes. Trees after 1 to 4: `0f10aa71b30778e9e419031f12fb32f682b065f7`, `ad69e8920025fa2d3f4d70a328973315e5fa5a28`, `8d8131c44dd011ca77f4d793bc21810234e2136c`, `971216b84e31455ac557b17f7fd02313412e4c51`; after EXIT-TICKET-TIMING-ENDS `51d53bc5592659a6ba1d2f90606a440a79acbfad`; after patch 5 `91339b3668bdddef306d370cc818ba3da83935bc`. Ledger 0 on each parent and on the whole stack; the new step algebra test is green on it.

**Built files that differ from `6cfea1a5890e`:** `stepAlgebraEquationVerdict.js` and `editorPreflightWorker.js`, with the build's own list; the first load is unchanged.

**The lead's ruling (18:25 UTC):** a job not yet started runs once on this main. A finished one stands on its own main unless it marks a step-algebra or radical step, opens the step solver, multi-relation algebra, the systems workspace, the Representation Bridge, the worked-example player or the checkpoint words, or runs the question editor's check or Pre-Flight; that one runs again here. (That a job which only loads the changed file stands is the lead's judgement, and the integrator may ask for more.) An emulator or platform suite stands with its main named, and the top tree owes one run on the newest main before READY.

**What that means here.** 17 jobs had finished, all exit 0 switch off and on but for the known self-test: the Lab's three accessibility and contrast jobs on `dc8f618d28a3`; its forced colours, Work View stage 4 on eight devices, the Work View matrix, the opener check, student-runtime and student-runtime-2 on `c31cb695c453`. All but student-runtime-2 open the step solver, the systems workspace or the Representation Bridge, and that one is not certain, so all run again. The whole list of 86 therefore runs on `716113f5d045`, then the 38 emulator suites, then the full platform suite once more.

### An eleventh time: `5083a3cd6aac` (#901)

**The lead's ruling (19:45 UTC):** stop nothing. **The pass now running is the last full pass of the browser list.** After it, on the newest main then: (a) the browser jobs a move truly reaches, by reading the driver and not by a wide word search (for #901, every job on the teacher test school, and jobs that open Home, the teacher workspace, the class bar, Pre-Flight or the student drawer); (b) jobs whose servers run changed code; (c) the top tree's platform and emulator suites once. A job not started that falls under (a) or (b) runs once, at the end, on the newest main. CI's own run on the pull request is the final word before a merge.

All five patches apply with the same bytes, and none shares a file with #901. Trees after 1 to 4: `0f8c666611d60a2952cec1b2f522268734c17660`, `8c7099c48a6f6d547b1fd710628d61afe42974d9`, `0fa94d40efae1cbe3f2aee998a08830ef7c66848`, `5c120edadbb0f83d876c84a78a90930071ec4d90`. Ledger 0 for each and for the four together; the tool's tests with #901's new one, 64 pass. **EXIT-TICKET-TIMING-ENDS (`bd7687ecd7ad…`), under patch 5, does not apply here:** its ledger record of `workspaceAssignmentActions.js` moved. Its lane has cut it again (the lead and that lane, 20:14 UTC): `06b166a781464343d50d13452285291f313f1af66f6225466c50957e098914cb`, only the ledger record changed, checked here; with audit three, not yet confirmed. On patches 1 to 4 it gives `149cc5fe80a96e41052bb14b63d60ffd0451de24`; with patch 5, same bytes, **the whole stack is `b82722af9dacd7552858c0b5e7d4459b25de08a8`**. Ledger 0 on each parent and on the whole stack as one commit; 83 near tests pass. If #962 lands first, only a ledger record is joined again.

**The browser list from here:** 46 jobs run now on `7ce89961f5ce`. 40 use the teacher test school and have not started on it; they run once, at the end, on the newest main then (`teacher-ids.json`): the 39 whose steps start its server, and `pass3-student-screens-2`, two of whose drivers start it themselves.

**The build comparison for #901** (the lead, 19:48 UTC): 14 built files differ, none a question tool or a marking file. Main's own first load moves by +24 bytes at sign-in, +653 student, +970 teacher, so a first-load figure is always given with its main. CI has one new command, `colleagueClassJourneys.mjs`, in the journeys workflow: it runs with the teacher jobs. `7ce89961f5ce` will have no CI result of its own.

### A tenth time: `7ce89961f5ce` (#951)

**The lead's rule for this and every later move (19:20 UTC):** stop nothing; the running list is fixed on its main. Check that the patches apply. After the list, run again on the newest main only the browser jobs a build comparison names, the jobs whose server marks a step, and the platform and emulator suites once on the top tree.

All five patches apply with the same bytes, and no patch touches a file #951 changed. Trees after 1 to 4: `ab9f8fa244f0253104f1084137b5e586acdaa923`, `0495070e82e073bbbaa46b5c64acf4f0382922b6`, `a9d1eb724edcfa7737cc98e4db06fc097b9c52d2`, `66ea570aeb5642d0cb8dd13f2a6809355973d871`; after EXIT-TICKET-TIMING-ENDS `915fcae0f9498cf262c8ea4fbef1a9579b76fb69`; after patch 5 `c6cf42c8a7dc631d26070fca5c02735fa5a435d3`. `switchLedger.test.mjs` 0 after each patch, `npm run ledger:switches` 0 on the whole stack; #951's own tests with the tool's, 185 pass.

**The lead's build comparison and ruling (19:24 UTC).** Between `716113f5d045` and `7ce89961f5ce`, 34 built files differ by hash and three in what they do: `StepByStepAlgebraCore`, `MultiRelationAlgebraCore` and `QuestionEngine` (the linear-intercepts screen). Main's own first load moves by 0, +8 and +8 bytes. After the running list ends, run again once on the newest main: (a) every browser job that opens the step solver, multi-relation algebra or linear intercepts, or reaches them through `equationWorkspacePlanner` or `stepAlgebraDriver`; (b) every job that marks a step through a test server or the real functions; (c) the top tree's platform and emulator suites once. A job that only opens other question screens stands, which is the lead's judgement and labelled so.

**The lead's saving (19:28 UTC):** a job not started yet that falls under (a) or (b) may run once, on the newest main, instead of twice. Say which were moved.

**Which were moved: the whole list.** `build-balance-checks/sort.py` follows each job's drivers, helpers and pages and searches them, ignoring case, for step algebra, multi-relation, linear intercepts, radical, the two helpers, whatever opens the tools as a set, and anything that marks through a server. It is broad on purpose. It finds something for 84 of the 86 jobs; nothing for `pass3-systems-rush-screens` and `teams-family-emails`, which had not started either and run with the rest. So from here every job runs on `7ce89961f5ce`, and the list stays there. The jobs never yet run in CI's fonts go first, and the ones that had finished on older mains go last.

**The browser list on `716113f5d045`** (began 18:29 UTC, CI's fonts): 13 of 86 jobs done, switch off and on: the Lab's three accessibility and contrast jobs, its forced colours at desktop and phone, and Work View stage 4 on eight devices. All exit 0 but the known forced-colours self-test. student-runtime-3 finished on `c31cb695c453` with the switch off, all exit 0; it had not run with the switch on. It runs both ways in this list.

**Red, switch on only, this tool's own** (`7ce89961f5ce`): pass3-student-screens, "Every draft-backed tool saves and restores its draft" (`toolDraftSyncSweep.mjs`), 1; switch off 0. It said: "[balanceScale] the sweep produced no stored record for this tool". The sweep works a tool by pressing the buttons that start with check, add, place, submit and the like. The pan buttons said "Put on the left pan", so it never made a move. The check was not touched. The tool now says "Place on the left pan", and "place" in its directions. The sweep then stores two records with six fields, and both pass the real draft check. **Patch 3 is new again:** `28f690f9092bc32e9e855b84aaf78c35723e5fc8f0527957a5b18b62c98a6e95`, four phrases and one line of test. The other four are the same bytes. On `5083a3cd6aac` the trees after 3 and 4 are now `66cdf5f162d087ef1bec635d964cb5ab52297b38` and `531d7f4b22bd4c4416e75db255723bd23522903a`, and the whole stack `60ca7c75f752b0bc1a63b1f6507949ebc3095f8b`; ledger 0. That job runs again with the switch on.

**Audit one on patch 3 `28f690f9092b`** (by the lead, 20:44 UTC): "DIFFERENCE CONFIRMED, READ RIGHT, TAKE when your full CI browser list is in"; it also reloaded the page after each pan move and the work was still there. For the day the switch goes on: `toolDraftSyncContract.test.mjs` goes red, because `toolDraftSyncFindings.json` has no row for The Balance. The change that turns the switch on must also run `toolDraftSyncSweep.mjs --write` and carry that file. The lead asks for every other test that goes red by design with it on: the platform and tools suites are being run with the switch on to find them.

**Red, switch on only, this tool's own** (`7ce89961f5ce`): the keyboard sweep, chromebook 2 of 3 (`keyboardSweep.mjs --gate`), 1; switch off 0. "balanceScale: mouseOnly 2": the two pans in the picture have a click and no key. Each press does what the button beside the picture does, and that button is reached by Tab. The check was not touched. The pans are now marked `role="presentation"`, as the app marks its dialog backdrops, because the picture is one image and a pan is no control of its own. The sweep on this tool alone then exits 0 at both sizes, with the same 22 Tab stops on a Chromebook. **Audit one should judge this one:** the marking tells the sweep the press is not a control; that the button does the same is held by the code reading in `balanceScaleRegistration.test.mjs` and by the tool's own browser check, which solves an equation by keyboard alone.

**Patch 3 is new again:** `2d4ee8f3066f92ca3bfb0bf08866bec54a341ae8b87965751cf8ccb594bb38c9`: one attribute, a comment, two lines of test. The other four are the same bytes. On `5083a3cd6aac`: after 3 `e63f49d8f4df1d6bb53edf93b26e3cb30f614e2c`, after 4 `fba69d1da362fae2fef9d23b7f8217b5d42d1cfc`, the whole stack `44542b35cae2c09d7a857606f266634718b78f55`; ledger 0.

**Done on `7ce89961f5ce`, CI's fonts, switch off and on, every step 0:** student-runtime-3 and -4, pass3-student-screens (on, after the change to "Place"), the three radical-step-algebra jobs, radical-workshop, response-formats, keyboard sweep chromebook 1.

**The lead's ruling on the pans (21:44 UTC), for audit one to confirm or overturn:** the marking is acceptable only as a redundant mouse target, and only if a check of behaviour holds it. For each pan, from the same board: press it with the mouse; reset, and press its button by keyboard alone; the two boards and stored drafts must be identical. The button must stand next to the picture in the tab order and have a name a screen reader speaks. Mutation: a pan that does something its button does not turns it red. If that cannot hold, the pans must not take the mouse. The pans get no keys of their own.

**Done:** `panIsItsButton` in `tests/browser/balanceScale.mjs`. Both pans, four boards (level, one pan changed, the same pan again, a different move): the whole tool, its words and its stored draft are the same by mouse and by key. "Next to the picture" is read this way: from the picture Tab meets only the controls beside it, and the two buttons follow each other; the choice of a move stands between, as it must be made first. Five broken versions each turn it red: the other side, nothing, sound turned on too, the amount changed too, the button renamed. It passed by itself. The check also loads its page once before it starts.

**Then a real fault, found by running the platform suite with the switch on** (asked for by the lead, 20:44 UTC): `studentToolWords.test.mjs` says a tool's last button reads "Check" where a press spends no try, such as in the teacher's preview, and "Submit" with its cost where it spends one. This tool always said "Submit". It says "Check my work" now, and the test passes with the switch on. **The other 17 tests that go red with the switch on are red by design;** what the switch's own change must do for each is in the held folder's README.

**Patch 3 is now `e6178defa424967b0d7030595e84512197b4001907a474e0b00d12f5daa2b8de`.** The tool's whole browser check passes on these bytes, 11 of 11, so it goes to audit one (23:03 UTC). On `5083a3cd6aac` the whole stack is `ac2309979b0f8c9490aad0d50916309ca5d8c8cc`; ledger 0.

**Keyboard sweeps chromebook 2 and 3, switch on, alone on `7ce89961f5ce`:** 0 and 0, "passed - 20 scenes" and "passed - 19 scenes", The Balance among the first. They had gone red in the overload with "page.reload: Timeout 8000ms" on three and five scenes of other tools. Switch off had been 0 and 0. The browser list goes on, two jobs at a time and nothing beside them.

**Audit one on patch 3 `e6178defa424`** (by the lead, 23:27 UTC): the pans may keep the mouse, and the green is earned, by the code and `panIsItsButton`, not by the attribute; the order of the controls is right; "Check my work" is right. **TAKE WITH ONE CHANGE, and two small additions; one more cut, then it only reads the difference.**

1. The change: "Start over" pressed by key switched itself off and focus fell to the page body, in the real app too. It uses `FocusSafeButton` now, as Transformations and the sort board do. The keyboard check holds it, and is red with a plain button.
2. A pan that goes dead after the first finished move got through `panIsItsButton`, because every board began at 0 moves. Two boards with a move already made are added; that fault is red now.
3. The comment "the picture is one image to a screen reader" was wrong: Chromium still lists the picture's texts under it. Corrected. Not cured with `aria-hidden`, because the contrast review skips hidden text.

**Patch 3 is now `7ca4379b3bef24181069c45f483de1be222d4f692bc83b6c1e8dedb0f2095845`**, with audit one for the difference. On `5083a3cd6aac` the whole stack is `b9a788a4fbe326746667f48310f5b96558fad00d`; ledger 0. Ran on these bytes: the tool's whole browser check, 11 of 11; 126 near tests; lint and the colour audit 0. **By the same ruling,** browser jobs already passed on the tool's own screens with the switch on run again on these bytes.

### A seventeenth time: `8397800f19fe` (#988)

Seen at about 13:20 UTC with `git ls-remote`; the lead's message of 13:12 UTC was read later. **All five patches, and the timing patch `5cb8a86404b0`, apply with the same sha256;** 168 files moved, none of them in a patch here. Trees after 1 to 4: `c1a13b4d2a38ef733fc2c664870601b2a6796401`, `ef55b0d7bbfde55350b7eb3f26b06dece722badd`, `98efcb198fe399a885c5c046e8835a9583e81b37`, `4f15bc9fd496d67157c6f3f33e49d745641df0e4`; with the timing patch `e31eb63a85ce31c9dd362c3b450750f65a14243f`, and patch 5 `0075deb94868f7921b9ad4180a74e6e684402952`. Ledger 0 and the ledger-order test 14 of 14 after each; ledger 0 on the whole. The tests that read the registry or this tool, whole stack, switch off: 377, all pass in one run. Main's own CI there: not known yet.

**Audit one on patch 3 `088787b6eece`** (24 December, 13:57 UTC): CONFIRMED, tree `98efcb198fe3` on this main. "Only what you name differs, and no ledger reason changed." Its own builds, patches 1 to 4 switched off: 797 files, 0 differ from main's. Switched on, `balanceScale.mjs` passes whole; 87 of 87 tests that name the tool; 17 of 17 plain checks. **"TAKE when your full suite and browser list are in."**

**The lead** (24 December, 13:29 UTC): the plan stands, runs not yet started go on this main; `49b9ace370bc` is marked "do not use".

By the standing rule the full run on `45f9341d7e24`, under way, stays there; what had not started runs here: this tool's two server tests, the byte-for-byte build, and the three browser jobs, one at a time.

**The lead (24 December, 13:12 UTC):** the same rule; do not start whole suites again only because main moved, unless a patch touches one of the nine app files #988 changed (none here does). **And (13:22 UTC), a trap in the shared rig:** with `--only`, a name that matches no job runs nothing and still exits 0; before reporting, check that the number of jobs that ran is the number asked for, and say it. This lane never used `--only`: its own runner takes each job by its full name and writes each step's exit code. Counted for the last list: 27 asked, 27 ran each way, 101 steps each way, as many as the workflows hold. **Known chance reds on main alone, until told otherwise:** `secureExamNavigation.mjs`, "the record keeps the points beside the answers" (about 1 in 10; #961 cures it), and `afterLastMiss.mjs` in pass3-student-screens-2 (seen under load by two lanes). Report either as red with its count; neither the patch's nor clean.

### A sixteenth time: `45f9341d7e24` (#954)

Patches 1, 2, 4 and 5: the same sha256. **Patch 3 is cut again: `49b9ace370bcbf76ece482b98073b56cd6a87ecc6d53fba51d9dec33901dde95`,** was `1d357c443eca`. Two ledger records are joined with #954's (`authoringIntentV5Core.js`, `assignmentV5PreflightModel.js`); every other added or removed line is the same, compared line by line. It goes back to audit one for that. **EXIT-TICKET-TIMING-ENDS `06b166a78146` no longer applies:** its record of `workspaceAssignmentActions.js` meets #954's; its code applies. Its own lane must cut it; here it is joined in scratch only.

Trees after 1 to 4: `d7621cafb33d1cdcf7b9dd76e20ee8b49bd7e985`, `e227f75416a33080f00ec370d939ec8af095fec9`, `f9e3b0ade19a00ce9bb195246fef1293de99226d`, `f0a0d78d1de6d154af769b11617a96e4d57ec25f`; with the scratch timing patch and patch 5 `984b69ec5aa9c508afb3c0bad153b15a03d5d74d`. Ledger 0 after each and on the whole; `switchLedger.test.mjs` 14 of 14 after 1 to 4 and on the whole. Own and near tests on the whole stack, switch off: 487, all pass. Not run here yet: the full suite, lint, the emulator suites, browsers. Main is green there: its own CI run 51573339698, first attempt, 102 passed, 0 failed, 3 skipped, as read by the lead (12:00 UTC); not read here.

**EXIT-TICKET-TIMING-ENDS has its new cut** (by its own lane, 11:26 UTC): `5cb8a86404b04ea065ef86e0df04e57959fd4d87ec9c887f49f71e9158fdfe3c`, at `b7d1e15660` on its branch. Compared here: every added and removed line is the same as before. It applies between patches 4 and 5 as it is, and the whole stack is the same tree tested above, `984b69ec5aa9`. Ledger 0 and the ledger-order test 14 of 14 after each of the six; own tests, its test and the ledger-order test, 88 of 88. Audit three is asked to confirm it. It is also inside that lane's APPROVED-ELEVEN-AFTER-954, commits 15 and 16: whichever lands first, the other must leave it out.

**The lead's ruling (24 December, 11:44 UTC by its message):** patch 3's new cut goes to audit one, told by this lane with the old and new hashes (done). The assignments lane's approved eleven carry EXIT-TICKET-TIMING-ENDS and this stack does not; the landing order is the integrator's. The README says "patch 5 goes on after EXIT-TICKET-TIMING-ENDS is on main"; patch 5 is still tested on a scratch tree that has it; the trees are given with and without. Without it, patches 1 to 5 make `4a083a25d0dc3f3144f51f3aecf5b6c318548a4e`. Still owed: the teacher-new-view red run again alone, on main and on this cut.

**The lead's ruling (24 December, 12:14 UTC):** the plan for this main is right; for browser jobs here run question-editor, pass3-student-screens-2 and teacher-new-view, one at a time; send the outcome of the three-and-three rerun first.

**Audit one on patch 3 `49b9ace370bc`** (24 December, 12:41 UTC): CONFIRMED, tree `f9e3b0ade19a`; 1 to 4 end at `f0a0d78d1de6`. Only the two ledger records differ, and no row of main's is lost. "TAKE when your full browser list is in." #954's code in those two files does not touch this lane's; 1,328 of 1,328 near tests on the whole stack.

**It also found that, switched off, the built app is no longer byte for byte main's on `45f9341d7e24`.** With patch 3 the bundler writes two shared imports (`NumberFormsLine`, `useFieldUndoHistory`) in the other order in `ComplexPlaneLab` and `ExponentialLogBridge`; 444 files differ, the rest only in the names they point to. The same on every build, the same sizes, first load 0 bytes; audit one calls it harmless. **Open here:** the standing rule is byte for byte, so this lane looks for a way to keep main's order, and does not count it as met on this main. On `df50a21a8c9c` it was met, all 793 files.

**Mended: patch 3 is now `088787b6eece60261d067e4c67b997caa5ac6191c554f70de5959670b5a50deb`** (24 December, about 13:20 UTC). On this main the bundler walked the tool's `import()` in its loader file even with the call folded away, and so met `useFieldUndoHistory` before `NumberFormsLine`. The loader now asks the switch itself. Switched off, patches 1 to 3: 797 files, 0 differ from main's, names included (was 444). Tried first and dropped: the `import()` in `toolRegistry.js`; the build was right too, but two of main's own gates refuse a loader there for a tool that is not registered, and no gate is loosened here. New assertion in `balanceScaleSwitch.test.mjs`, red with the switch taken out of the loader. Also changed: the loader's ledger record, and the note names its main. No other line. The tests that read the registry or this tool, 374: 373 passed and one was red by a slip in the new test itself (the loader added to a list it does not belong in); mended, that file and the registration test pass, 17 of 17. It goes back to audit one.

Trees now, after 1 to 4: `d7621cafb33d1cdcf7b9dd76e20ee8b49bd7e985`, `e227f75416a33080f00ec370d939ec8af095fec9`, `254ae3a4c6ae86bff5a9497f11c4f7779ac4b946`, `191ec8acffb2be442bcd9f0b5ca8bb2b7aa1bad1`; with the timing patch `1ab1c4ad1635cf719c78496f918015a7f36e0c3c`, and patch 5 `9112816dcbe233fe0dc278a0a78b29e6b834557b`. Ledger 0 and the ledger-order test 14 of 14 after each; ledger 0 on the whole. Started on this exact cut: the full run, then the three browser jobs.

**The red is answered as far as it can be:** `teacher-new-view`, alone, on `df50a21a8c9c`, rig `ea9fbd901`: main 0, 0, 0; this cut 0, 0, 0; 96 of 96 each time. It came once, with another job beside it; load is the likely cause, not shown. Sent to the lead first.

**The lead's rule (24 December, 11:18 UTC):** the same as at the last move; also say so if a patch touches a file #954 changed. This lane's does: the two files above.

### A fifteenth time: `96734c77e0d3` (#928)

**All five patches, and EXIT-TICKET-TIMING-ENDS, apply with the same sha256; no new cut.** Patch 4 lands two lines lower in `scripts/lib/ciAreas.mjs`, the only file both #928 and this lane change. Trees after 1 to 4: `b041fbcbe1a9bb2c888dae8638c49cda3dd75c1e`, `840ec8d8321336d82f78b9f4707de68c907d8bc9`, `05b051ef03f0b298beadc16041327c3eb4709d1e`, `adcc1d4dd77cf5f20b5d603ea2e49b3b4d22bb81`; after EXIT-TICKET-TIMING-ENDS `88e1c78ecd7ca87df176b05b1596ac0559ee9bc4`; after patch 5 `80a50cef9c7b94f6ef9d98222f054fb5fc67b6a7`. Ledger 0 and `switchLedger.test.mjs` 14 of 14 after each; ledger 0 on the whole. Nothing else has run there. Main is green there: its own CI run 51557320966, first attempt, 102 passed, 0 failed, 3 skipped, as read by the lead (10:44 UTC); not read here. The lead: a red seen only there is this lane's, or a chance fault to reproduce.

**The lead's rule (24 December, 09:42 UTC), as at the last move:** try each patch now and say which need a new cut; runs under way on `df50a21a8c9c` stay and finish; a run not yet started goes once on `96734c77e0d3`; a new cut goes back to its audit; say so if a patch touches `LessonPreflightModal.jsx`, `gradebookTabView.jsx` or the teacher accessibility files (none here does). #954 is expected next.

**Browser jobs, on `df50a21a8c9c`, rig `ea9fbd901`, at 09:45 UTC:** 5 of 27 finished, switch off and on, every step 0, no alarm.

**One red, switch off, not explained yet (11:02 UTC),** same main and rig: `teacher-new-view`, "The new teacher view does what the classic view does", exit 1. 95 of its journeys pass and one does not: `tidy 1366 dark` (gradebook rows; Tests and Mastery read from the left), "locator.waitFor: Timeout 20000ms exceeded". The same journey passed in that run at 1366 light, 390 light and 390 dark. Another browser job was running beside it. Told to the lead at once (11:05 UTC). When the 27 are done, the job runs again alone, main and this cut in turn, three times each. The check is not touched.

**At 11:48 UTC,** same main and rig: the same job with the switch **on** passed all 96 journeys, exit 0. 17 of 27 are finished both ways. The Lab's forced-colours job (desktop, switch off) shows only the known local red, the self-test's `math-fixed-colour` (light); its walk of the Lab and its Work Views, 0. No alarm.

**All 27 finished at 12:10 UTC,** same main and rig, patch 3 as `1d357c443eca`: 101 steps with the switch off and 101 with it on, none skipped, no alarm. Not 0: the known self-test row in the Lab's forced-colours job, desktop and phone, off and on; and `teacher-new-view`, switch off, one journey of 96. That job is now running again alone, main and this cut in turn, three times each. After it, by itself: the plain checks, lint, the full platform suite, the builds and first-load bytes and the emulator suites on `45f9341d7e24`, whole stack, tree `984b69ec5aa9`.

**The lead's rule for every lane (24 December, 10:15 UTC):** `node --test` given an empty list runs every test file in the tree, the server and emulator suites included. Never pass a computed list to a runner without checking first that it is not empty and that every name is a file; never start an emulator or integration suite except by its own named command with the emulator address set; a run started by mistake is stopped and the lead told at once; say in the next report that this lane's scripts are checked.

**Done here.** Four of this lane's scripts passed a computed list unchecked; they now go through `build-balance-checks/near.sh`. It stops, exit 64, on an empty list, an empty name, a missing file, a folder and an integration suite, and lets a real platform test through (all six tried, with the runner replaced by a stand-in). The other calls name their files or folder. The lists were never empty in the runs recorded here: each printed its count.

### A fourteenth time: `df50a21a8c9c` (#945, #956 to #959, #963, #967 to #969)

**All five patches, and EXIT-TICKET-TIMING-ENDS, apply with the same bytes**; 539 files moved, none of them in a patch here. Ledger 0 and `switchLedger.test.mjs` 14 of 14 after each; ledger 0 on the whole stack, tree `309a8e4983c28d070a2427346c2e3c2ffdd1c59a`. None of this lane's forms waits on #959 or #967. Main is green there: its own CI run 51521541943, first attempt, 102 success, 0 failed, 3 skipped, as read by the lead (08:12 UTC); not read here.

**The lead's rule (24 December, 05:56 UTC):** try every patch now; a run under way on an older green main counts for what it is; a run not yet started runs once, here; no second full pass of what is already clean, only this lane's own tests and the browser jobs for screens the nine merges touched; a patch that no longer applies is cut again and goes back to its audit.

153 near tests pass there. This lane's two server tests stop at once without the Firestore emulator, as they are written to; they run with the emulator suites.

A full run had started on `684179c6246e` and was stopped after the first plain checks, all 0. Running now on the exact cut on `df50a21a8c9c`, one after another: plain and tools checks, the full platform suite, the builds and first-load bytes, the emulator suites; then 27 browser jobs, switch off and on, that open this tool's screens, since patch 3 has changed.

**Audit one on patch 3 `1d357c443eca`** (by the lead, 24 December, 07:43 UTC): "the mend is real, HOLD LIFTED; TAKE when your full CI browser list is in." On `df50a21a8c9c` it found the difference from `7ca4379b3bef` exactly as claimed and rebuilt all six trees, ledger 0 each and whole. Switched off, the app built with patches 1 to 4 equals main's in all 793 files. Switched on, the Lab in both teacher views at eight sizes has nothing cut off. With the rule out the classic fault returns, **and the new view at 1024 by 768 had it too** ("Place on the right pan" loses 74 pixels), which this lane had not found. `narrowBox` is red for all five of its breaks. One polish row, below. Its page: `docs/handoffs/lanes/audit-one.md` at `5ae4c92d8`, `claude/lane-rostering-designs`.

**Run on the exact cut on `df50a21a8c9c`, switch off, so far:**

| What | Result |
| --- | --- |
| Full platform suite, whole stack | 22,943 tests: 22,941 pass, 0 fail, 2 skipped |
| Plain checks, lint, ledger, tools tests | all 0 |
| First-load budget | 0, within the baseline |
| First load by content, names still | sign-in, student home, teacher home: 0 bytes, no file changed |
| Built files, whole stack against main | 793 and 793; one on-demand file differs, `workspaceAssignmentActions`, and the build's list. That is EXIT-TICKET-TIMING-ENDS, which has no switch and is in this stack |
| With the switch on, for the record | first load: sign-in +13, student home +290, teacher home +303 bytes, names still |

**Emulator suites:** all 38 of CI's, exit 0, none red (1784 tests counted). This lane's two server tests with the switch on for their own process: 6 of 6. **The new rig's alarm** is proved here, and this lane's own count of it (a step that rings and ends 0 is turned to 9). The 27 browser jobs have started, two at a time, on rig `ea9fbd901`.

**The rig (the lead, 24 December, 06:58 UTC):** a new version with an alarm for real answers from outside is at `ea9fbd901` (first named as `fc02cf5eb`, then `c37cab0f2`; only comments and pages differ); it is taken at the start of a browser run, never in the middle; teams-family-emails is no longer a known red on it; a `!!! REACHED` line means stop and tell the lead; every browser result names its rig. **Every browser result on this page up to here: old rig.** The 27 jobs on `df50a21a8c9c` run on rig `ea9fbd901`, after its alarm is proved here. This lane's runner does not use the rig's Node wrapper, so `steps.py` counts the alarm's lines itself and never ends such a step with 0.

**The full browser list on `7ce89961f5ce` is complete:** 46 of 46 jobs, switch off and on. Reds: the two known teams-family-emails steps, the same off and on, and the one below.

### A fault of this tool, found in the classic teacher view: patch 3 changes again (24 December, 04:30 UTC)

**Patch 3 is now `1d357c443eca86f468e15ce4e2433c15ca20ad1f1fad528130fbcda9f5b36155`** (was `ab0667eb05cb`), cut on `60a4f37aa616`. Trees: after 3 `a705bb5901da`, after 4 `5dbc7d57681b`, after EXIT-TICKET-TIMING-ENDS `3dc970cda1cd`, whole stack `1f9c8e2e0a3d`. Patches 1, 2, 4 and 5 keep their bytes. Ledger 0 and `switchLedger.test.mjs` 14 of 14 after each; 97 near tests, 0 failed.

- **The fault:** classic view, Math Tools Lab, "Close full screen", The Balance. The Lab leaves the tool 436 pixels of a 1366 window. The tool stacked by the window's width only, so its right side was cut off, "Place on the right pan" with it.
- **The change:** it stacks by the width of its own box, at 640 pixels or less. One wrapper, one rule. On the question screen it is side by side as before.
- **The test:** `narrowBox` in the tool's browser check, at 436, 560, 633 and 641 pixels. Red with the rule removed (2 columns at 436, buttons over the edge). The whole check: 12 of 12, on `498674247c56`, CI's fonts.
- **Its limit:** stacked, the tool is 873 pixels tall, so in that one place a teacher scrolls. Out of full screen, the Lab leaves no room to do otherwise.

**The walk in both views is complete:** eight screens, on `498674247c56`. What a teacher sees in each is in the held folder's README. The made-up school's lessons name no course, so the question editor refuses every one of them, with or without The Balance; the walk's sample is given one.

**One red that did not come back** (`7ce89961f5ce`, CI's fonts): Certify interactive capabilities, release tier, the work-view shard: on 1, off 0. One scene of its matrix, `balance-algebra` at chromebook-67-percent-css: "closing Work View changed the mathematics". That scene is main's own Step-by-Step Algebra question (2x + 5 = 19), not this tool. One other browser job was running beside it. Run again with nothing beside it: on 0, off 0, on 0. That the load caused it is likely, not shown.

### A thirteenth time: `60a4f37aa616` (#965, #966)

**All five patches, and EXIT-TICKET-TIMING-ENDS, applied with the same bytes** (patch 3 has changed since, for the reason above). None of the files that moved is in a patch here.

**Ledger order (asked by the lead, 02:50 UTC, after another lane's joined record was out of key order while `ledger:switches` exited 0):** on `60a4f37aa616`, `tests/platform/switchLedger.test.mjs` passes 14 of 14 on the tree after each of patches 1 to 4, after EXIT-TICKET-TIMING-ENDS and after patch 5; the ledger exits 0 after each and on the whole stack. No patch needs cutting again. Nothing else has been run on this main yet.

**The lead's rule (24 December, 02:39 UTC):** results on `498674247c56` count, unless a patch touches a moved file or a screen that draws `CalculatorPanel.jsx`, sign-in, or the deletion words; then its own tests and the browser jobs that open that screen run on `60a4f37aa616`. This tool opens on question screens that can draw the calculator, and nothing had been started on `498674247c56` except the two-view walk, which is cut on it. So everything not yet started runs on `60a4f37aa616`.

**Main's own CI on `498674247c56`** (run 51477178190): 102 success, 0 failed, 3 skipped, as read by the lead; not read here. `60a4f37aa616` is green too, by the lead's message of 05:06 UTC; not read here. The decisions page, read by the lead through Q429, answers none of the open questions yet.

### A twelfth time: `498674247c56` (#964, #925, #926)

**The lead's rule (24 December, 00:55 UTC):** try every patch now; a running list stays on its main; anything not started runs once on `498674247c56`: the platform suite, tools and plain checks, the 38 emulator suites, first-load bytes, and only the browser jobs that hold this tool's own check, open a screen the patches change, or are one of the six new checks and open such a screen. CI on the pull request is the last word for the rest. No READY on a tree whose suite did not run on the exact cut.

**Patches 1, 2, 4 and 5: same bytes. Patch 3 no longer applied, and is cut again:** `ab0667eb05cb18ee61b44b5c6a1aecad4c4368112976e9745d6a97220a3f9551`. Main now has its own ledger record of `src/dev/MathToolsLab.jsx` (#926), so this tool's two records are joined with main's; every other added line is identical to `7ca4379b3bef`. It goes back to audit one as a second form. None of the five is on main. Trees after 1 to 4: `7a3327ff328dddfc2d2128896ba63c942f2f1e3f`, `980a6c547691f762c4c6bb23d5c8affe006baf5f`, `694c985329e61c4c08efe0a3e16e58a73ac99133`, `59ce8d12feab69ee5c7bd92f22bb3475175a53eb`; the whole stack `c4cc705882058fcffbfabded6ecec7f24b1865cc`. Ledger 0 after each and on the whole stack. EXIT-TICKET-TIMING-ENDS (`06b166a78146`) applies unchanged.

**Files shared with the three moves:** `MathToolsLab.jsx` (in the new teacher view the Lab now opens on its list of tools) and `forcedColorsStylesheet.test.mjs` (one row each). `.github/workflows/student-teacher-journeys.yml` moved; patch 4 does not touch it.

**The risk, in one line:** the browser jobs that do not open this tool's screens are not run again here on `498674247c56`, so a clash with those screens would show first in CI on the pull request.

### Four working rules from the owner (by the lead, 24 December, 01:20 UTC)

1. Every question for the owner goes to the lanes lead by message, never in this lane's own chat; work goes on meanwhile.
2. The decisions page is read before a question is sent (`docs/commercial/owner-decisions.md`, `claude/district-platform-phase2`).
3. Where this lane's own permission check refuses an action: stop, try no other way, and tell the lead exactly what was refused.
4. Only where the owner's own answer in this chat can clear something: one question, last in the chat, four short lines at most, ending in a plain yes or no; nothing after it until it is answered; the lead is told.

The twelve answers (Q356) name other lanes only. Nothing about The Balance is approved by them.

### Both teacher views (the lead's rule, 24 December, 01:16 UTC)

#926 put a new teacher view on main, whose styles can win over a classic screen's. Every patch that changes what a teacher sees must say which view was checked; the other is checked on `498674247c56` before READY; no file of the new view is edited; only differences go to the lead.

**Patch 3 is the only one of the five a teacher sees, and only with the switch on. Both views are now checked** (above). The walk: `build-balance-checks/two-views/`: the Math Tools Lab, Pre-Flight, its refusal of an Exit Ticket, its student preview, the question editor, View as Student, a student's work, and the response inspector.

The new view restyles bare buttons, but only on its Tests and Mastery screens, and The Balance is on neither. In the new view the Math Tools Lab opens on its list, so The Balance has to be chosen there.

**Known local red, switch off and on, `7ce89961f5ce`:** teams-family-emails, two steps exit 9 (`teamsEmailPage.mjs`, `teamsReportCardPage.mjs`), exactly the row in `KNOWN-LOCAL-RESULTS.md`: every check of theirs "ok", and the drivers answer the outside address themselves. The job's other two steps 0.

## CI's browser checks (23 December 2026, being run)

**The lead's rule (07:46 UTC):** run, on main alone and with the patches (switch off, and switch on in the rig), every browser check CI runs that touches a file they change, and send each check's name with its exit code. A check that turns red is never edited to pass.

**The lead's ruling (08:03 UTC):** run all of it for the two patched states, in this lane's order. Main's own CI run on exactly `2e9ff54b9927` (run 51261092933: 101 jobs passed, 0 failed, 3 skipped, the nightly ones) stands for main alone; run main here only for a check that is red in a patched state. Put patch 5, with EXIT-TICKET-TIMING-ENDS under it, in the switch-on state. The first group as soon as it is complete; any red at once. (This lane read that run too: same commit, same counts.)

**How:** the steps are copied out of CI's workflow files, unchanged, by `build-balance-checks/jobs.py`: 83 job shards. Each job runs in a sealed network of its own, made with the shared rig's parts, after the rig ended "proved". Pull-request tier; nightly jobs left out. The release-tier capability shards, which main's run also did, come last.

### First group: done

Exit codes. Main alone: CI's run above, where every one of these passed.

| Check | Switch off | Switch on |
| --- | --- | --- |
| interactive-capability-certification: Certify interactive capabilities | 0 | 0, on the old colours; runs again at the release tier |
| accessibility-certification: Certify the Lab's other tools and their Work Views (WCAG 2.1 AA, ratchet) | 0 | 0 |
| accessibility-certification: Contrast over gradients in the Lab's other tools and their Work Views | 0 | 1, then **0** on the new colours |
| accessibility-certification: Contrast in the Lab's other tools and their Work Views on a dark device | 0 | 1, then **0** on the new colours |
| theme-certification, forced-colours-lab, desktop: Certify the Math Tools Lab's tools (`forcedColorsCertification.mjs`) | 0 | 1, then **0** on the fix |
| the same, phone | 0 | 0 |
| theme-certification, forced-colours-lab, desktop and phone: The forced-colours walk finds each planted defect (`forcedColorsSelfTest.mjs`) | 1, 1 | 1, 1; main alone here 1 |

**The self-test red is the container's,** by the row in `KNOWN-LOCAL-RESULTS.md` (`3dd913f1e`, `claude/lane-safari-firefox-walk`): one case, `math-fixed-colour`, light, red on main alone too and green on CI. The row covers the self-test only. The lead's limit (09:27 UTC): a real fault in the colour of formulas under forced colours would probably not show in a container either, so that needs CI. The Balance draws no formula: CI's own reader counts 0 on its screen.

**The three reds that were this tool's own.** The letter on a bag was white on blue, and in the dark theme dark letters sat on bright bags and blocks. They read on their shapes, but the check also measures them against the page behind the drawing: 1.00 and 1.05 to 1. And in the dark theme the tool's own colours outranked its forced-colours ones, so with a contrast theme on a dark device the drawing kept its own paint. No CI check was touched. The tool changed: dark letters on a pale bag, light letters on deep bags and blocks in the dark theme, and the forced colours named for the dark theme too. The tool's own browser check now holds all of it, and fails with the old colours. **Patch 3 is re-cut with this**; hashes in the held folder's README.

### After the first group, on the old main

| Check | Switch off | Switch on |
| --- | --- | --- |
| work-view-stage-4-certification, all eight devices | 0 | 0 |
| work-view-browser-matrix, work-view-matrix (eight steps) | 0 | 0 |
| work-view-opener-cover (`workViewOpenerCover.mjs`) | 0 | **1**: "no opener to read on balanceScale" |
| student-runtime (15 steps) | 0 | 0, but **1** for two: `toolFocusAndUndo.mjs` and `composedOutcomePolicy.mjs` |
| student-runtime-2 (8 steps) | 0 | not run |

- **The opener red was this tool's own:** patch 3 had exempted it from Work View. The lead's ruling (10:20 UTC): go with a real Work View, cut on the new main; come back if it grows past a patch of its own size or is bad for a student on a small screen. It did not grow: one line in the inventory, one attribute, one layout rule for a phone on its side. CI's Work View certification of this tool then passed on all eight devices.
- **The two student-runtime reds name other tools** (Polynomial Workshop, Open Sort Board, a table model), and three builds ran at the same time. Load is a guess, not shown. Both are run again alone on the new main.

### Main moved (the lead, 10:19 UTC): everything is run again on `c9734b4b6bbe`

The results above are evidence for `2e9ff54b9927` only. READY needs, on the new main: the apply, `tests/platform`, `tests/tools`, CI's plain checks, and CI's browser jobs wherever a file this set or the merges touched is opened. Files of this set that moved: `vite.config.js`, `functions/shared/submissionIngestion.mjs`, its ledger record, and the switch table. Workflow file that moved: `student-teacher-journeys.yml`. Main alone may be cited from CI's run on that commit once the lead reports it green.

### On `c9734b4b6bbe`

- **The opener check that went red** (`workViewOpenerCover.mjs`, asked for first by the lead at 10:41 UTC): switch off 0, switch on 0, all 59 readings both ways. The check was not edited.
- **The two student-runtime reds** (`toolFocusAndUndo.mjs`, `composedOutcomePolicy.mjs`), three times each, one at a time, as the lead asked: main alone 0, 0, 0; switch off 0, 0, 0; switch on 0, 0, 0. They were red once, with the switch on, on the old main and an earlier cut, while three builds ran beside them. The switch does not turn them red on this cut.
- `switchLedger.test.mjs` (asked at 10:59 UTC): 0 after each patch.

### Main moved again: `5e709c6d28ac`

The lead's ruling (11:36 UTC): finish a run in progress on `c9734b4b6bbe` and label it; then apply on `5e709c6d28ac`, record the new tree, and run there the tools tests, the plain checks, `switchLedger.test.mjs` and anything `functionOperationsMath.mjs` touches. Neither main's CI run on `c9734b4b6bbe` nor the one on `5e709c6d28ac` was finished then: neither is cited as green.

All five patches apply there with the same bytes. Trees after 1 to 4: `12f7a04706ce479442145147b9dcbd89d5a12597`, `ded1c22422381c58f1beb30a71a0fe81bb707dc9`, `6a6086d1004209dae37698e45a2f9b2d2213e5a3`, `f5af17c5f82cb42d7282a2bd764dde7d64685dc3`. Patch 5 goes on EXIT-TICKET-TIMING-ENDS as re-cut (`ec991bd71a07…`, tree `a5bfd96e30563ff9a8fa4139e39b5e362a6f210d`), and gives `03b499141cd067eb9d1d390ee95e2506318d5042`.

**The ledger as CI runs it** (asked at 11:40 UTC), on the whole stack as one commit: `npm run ledger:switches` exit 0, for patches 1 to 4 and with EXIT-TICKET-TIMING-ENDS and patch 5. No join patch is needed.

**Ran on `5e709c6d28ac`**, patches 1 to 4, switch off: the full platform suite, 22,250 tests, 22,248 pass, 0 fail, 2 skipped; `tests/tools`, 2,053 pass; CI's 16 plain checks, lint and the ledger, exit 0; the tool's emulator tests, 6 pass; the tool's own browser check, 10 of 10. **Certify interactive capabilities:** switch off 0, switch on 0.

### Main moved a third and a fourth time

The lead's rulings (12:55 and 13:16 UTC): the same shape each time, finish what runs and label it; then apply, record the tree, and run the tools tests, the plain checks, the ledger on the whole stack, the near platform tests; on the third also the rules suite and the emulator suites that read a changed file; on the fourth the first load by content. CI's run on `c9734b4b6bbe` (51305968648) is green, 101 passed, 0 failed, 3 skipped, and is the only later main that may be cited.

- **`480698680928`:** all five applied with the same bytes (final tree `4631f5ab8929068866245afbc756f914b66dd468`). None touches `functionsCommon.js`, `testCycleFunctions.js` or the rules.
- **`474dd9eef5ed`:** `vite.config.js` and `ciAreas.mjs` moved, so **patches 1 and 4 are re-placed**, with the same added lines. Hashes and trees: the held folder's README. Ledger on the whole stack: 0. Off build: 784 files the same as main's by content, first load 0 bytes. On: +13, +247, +259.

**Ran on `480698680928`,** patches 1 to 4, switch off, all exit 0: the near platform tests, 1,722 pass; the rules suite, 481 pass; `test:challenge-finish`, 714; `test:callable-boundaries:emulator`, 108; `test:test-cycle-certification`, 41; `test:my-path-journey:emulator`, 12; `test:secure-exam-auto-finalize`, 11; `test:callable-isolation:emulator`, 5; `test:warmup-reopen:emulator`, 1; the tools tests, the 16 plain checks and lint. Browser: the Lab's WCAG ratchet, 0 off and 0 on.

**Ran on `474dd9eef5ed`,** switch off and switch on: the Lab's contrast over gradients 0 and 0, on a dark device 0 and 0, forced colours at desktop size 0 and 0 (the self-test before it 1 and 1, the container's known row). These ran on the final colours and the Work View.

### A fifth time: `0d0883f236ff` (#944)

The assignments lane, by the lead's order (13:50 UTC): EXIT-TICKET-TIMING-ENDS is cut again, `bd7687ecd7ad186b260c2be27496e35568110e2df8973f2d10eba41c84793fe3`, for this main; only ledger JSON differs. All five Balance patches apply with the same bytes. Trees after 1 to 4: `e903f59ed8404820226615f25b5f8f200fea96ed`, `98cc617c4afb0276e70d17cc411a026b5f405190`, `9a90e6a769dfc2000d6d873f6df417a2c7174d2f`, `64c2f6dbc8a48ef93b984f49f8bd54d63d558124`; after EXIT-TICKET-TIMING-ENDS `06320659c6486a45f497783ef2eaafc55aa1004f`; after patch 5 `a7dc9d8cfe8728cf293a63cbb7230b52b12ebc79`. `switchLedger.test.mjs` 0 after each; `npm run ledger:switches` 0 on the whole stack against main; the tool's platform tests with that patch's, 46 pass.

**Ran on `474dd9eef5ed`:** the tools tests, 2,053 pass; the near platform tests, 1,722 pass; the 16 plain checks, lint and the ledger, exit 0. Still to come on `0d0883f236ff`: the same three, and CI's browser jobs, switch off and on.

## Where it stands (23 December 2026)

**Re-cut on main `2e9ff54b9927`** (23 December, about 07:55 UTC). Patches 1 and 5 are the same bytes. Patch 3 has new colours (above). Patch 2: code unchanged, records only. Patch 4: the same added lines, re-placed. Hashes and trees: `slice-patches/wip/held-for-the-integrator/README.md`. CI's own browser checks are being run on main and with the patches; until they are listed here, that rule is not met.

The rest of this section is about the cut before it.

The integrator's go-ahead by file has come. Patches 1 to 4 are re-cut on main `44403d0d1fe9` (tree after them: `a1b2f1cb5`). **Ready for audit.** Every check ran on that cut and passed: the full platform suite, 22,191 tests with 22,189 pass, 0 fail and 2 skipped; `tests/tools`, 2,051 pass; the emulator test, 6 pass; the browser check, 9 of 9; the off build the same as main's, 784 files; 0 bytes added to the first load. The whole table, and what was not checked, are in `slice-patches/wip/held-for-the-integrator/README.md`.

A fifth patch is one test that goes on after EXIT-TICKET-TIMING-ENDS. **The switch must not go on before that patch is on main.**

Already run on this cut: the tool's own tests, 54 pass; 57 mutations, each turns a test red; the switch ledger, exit 0 for patches 1 to 4; both orders with Gate Rider, 223 pass each way.

**Several cuts before this one were open.** The lanes lead, the Gate Rider lane and audit one each found ways to put a Balance question in an exit ticket, a quiz or a test that my rule missed. The README lists them all.

The browser check starts its own server, and refuses and logs every request that is not to this machine. It proves the refusal on a page that is not the question, and fails if the question asks for anything outside. It is run in a network namespace with no way out, as the Safari and Firefox lane's rig does.

## The cut before (22 December 2026)

The whole build is on this branch as four patch files, **held until the integrator's go-ahead by file**: `slice-patches/wip/held-for-the-integrator/`. They are cut on main `870b3d78159b` and applied nowhere. The tool ships with no timer.

| Check | Which tree | Result |
| --- | --- | --- |
| Full platform suite | the build on main `3c11bfcef` (`010a214d1`) | 22,123 tests: 22,121 pass, 0 fail, 2 skipped |
| Tools suite (`tests/tools`) | the build on main `3c11bfcef`, before the last fixes | 2,051 pass, 0 fail |
| The tool's own tests, and the CI map, ledger, drawing, Undo and font-size tests | all four patches | 164 pass, 0 fail |
| Mutations: one behaviour broken at a time | all four patches | 33 broken, all 33 turned a test red |
| The real `ingestStudentSubmissions` on the Firestore emulator | all four patches | 6 pass |
| Browser check, Chromium, 1366 by 768, the question engine inside a copy of the lesson's bars | all four patches | 9 of 9: keyboard alone, mouse alone, breaking, words, motion and sound, and fit in light, dark, high contrast and forced colours |
| Off build against main's | all four patches | no difference, 783 files |
| First load, off, by content with names held still | all four patches | 0 bytes on all three paths |
| First load, on (never shipped) | all four patches | sign-in +14, student +235, teacher +246 bytes; the budget check passes both ways |
| Switch ledger | each patch against the one before | exit 0, four times |
| Lint, writing standard | all four patches | pass |

Between the two bases main changed the rules file, the secure Test screen, the screenshot store and their tests. None is a file this build touches.

**What the first full platform run found.** Four failures, three of them this tool's, all fixed in the product: it drew its own Undo (the work bar's Undo now goes back one press at a time), one font size was in px, and it had no draft scene. The fourth, `testsAffected.test.mjs`, also failed on plain main here because this clone was shallow, and passes with more history. No test was loosened.

**One correction to the plan.** "No moves spends no try" is true on the screen, which stops a blank Submit. An empty list sent straight to the server is marked wrong and uses a try until the blank-submit lane's patch lands. The declaration already carries the rule that patch reads.

**A choice worth knowing.** The tip shows only that one pan was changed. It never shows how heavy x is, because that would hint at the answer.

**Not checked**

- The full platform and tools suites on the newer base, or after each patch alone.
- The new CI step on GitHub. The check itself passes started as that step starts it.
- A real Chromebook, a real screen reader, a phone or a touch screen.
- The signed-in app, and the teacher's screens in a browser. Pre-Flight and View Student Work were tested as the data those screens draw.
- The rules suite. No rules file is changed.

## Step 1: the plan (22 December 2026, before any product file)

**What it is.** The student solves a linear equation on a scale: they pick an operation and an amount and put it on one pan, the beam starts to tip, and the same thing on the other pan levels it. Anything else and the scale breaks, the weights spill, and that step is taken back; negative amounts are balloons that pull up. (Design: concept 3. It names TEKS A1.5A, with 6.10A, 7.11A and 8.8C; the codes are not confirmed.)

**Where it plugs in.** A new registry tool, `balanceScale`, in its own file, loaded only when such a question opens, as Plane Space is. Today's step solver is not touched. A teacher's question carries a `balanceScale` block, read only with the switch on. No lesson is changed in this piece.

**How the server marks it.** The browser sends the list of both-sides moves, such as "subtract 5". The server replays them on its own copy of the equation in whole numbers, refuses a move that is not legal, and marks one thing: x alone on one pan and a number on the other. Any route is right. No answer is stored or sent, and the beam never uses the value of x: it is level when both pans were treated alike. An answer with no moves is blank and spends no try. The times the scale broke travel with the work for the teacher to read. They earn and cost nothing.

**Whole numbers only.** Dividing 3x + 5 = 20 by 3 first is legal algebra, but the pans hold whole weights. The tool says so in those words and does not count it as a break.

### New files

- `functions/shared/balanceScaleSwitch.mjs`: `BALANCE_THAT_BREAKS = false`, its own file
- `functions/shared/toolMath/balanceScale/balanceScaleMath.mjs`, `balanceScaleView.mjs`
- `functions/shared/serverGrading/declarations/balanceScale.mjs` and `functions/shared/serverGrading/tools/balanceScale.mjs` (**integrator: grading code**, new files)
- `src/tools/balanceScale/`: `BalanceScale.jsx`, `BalanceScalePicture.jsx`, `balanceScaleScene.js`, `balanceScale.css`, `balanceScaleSound.js`, `balanceScalePersistence.js`, `balanceScaleToolLoader.js`
- `src/platform/preflight/balanceScalePreflight.js`
- Tests, a switch-ledger note and records (not under `on-main/`)

### Existing files to touch (one switched line or block each)

**Integrator's territory, needs a written go-ahead by file:**

1. `functions/shared/serverGrading/gradingManifest.mjs`
2. `functions/shared/serverGrading/toolGraders.mjs`
3. `functions/shared/submissionIngestion.mjs`: hold a Balance answer for the teacher while the switch is off
4. `.github/workflows/student-runtime-browser-gates.yml` and `scripts/lib/ciAreas.mjs`: the browser check in CI, as a separate last patch

**Not on the territory list:**

5. `vite.config.js`
6. `src/tools/`: `toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js`, `toolStatePersistence.js`, `workViewInventory.js`
7. `src/platform/mobile/mobileToolProfiles.js`
8. `src/dev/MathToolsLab.jsx`
9. `functions/shared/questionValue.mjs`
10. `functions/shared/responseInspectorView.mjs`: View Student Work lists each move and the equation it made
11. `src/platform/contract/authoringIntentV5Core.js`
12. `src/platform/preflight/assignmentV5PreflightModel.js`
13. `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`
14. `tests/platform/forcedColorsStylesheet.test.mjs` (one line in its list of drawings), `tests/platform/helpers/toolDraftRender.mjs` and `tests/platform/fixtures/toolDraftScenes.mjs` (the last two added after the first full run)
15. Not in this piece. For the later timer patch: `src/QuestionEngine.jsx` and `src/tools/shared/ToolRuntimeContext.jsx`. A tool is not told today whether a student has extra time, so something must tell it.

**Files 1 to 14 are also on Gate Rider's list**, and Plane Space edits most of them. A registry tool cannot be added without them. No new file is shared.

### The timer

The first patches have no timer at all. The timer patch adds it only where the teacher asked for it on that question, only in Classwork, and never for a student with extra time or where verdicts are withheld. If the tool cannot tell, there is no timer. The student can switch it off at any time. Running out breaks the scale and takes the step back; it never costs a try.

### Tests

- The arithmetic against a second, separate method. Moves that are not legal, hostile input and numbers out of range are refused. Blank. Different right routes.
- The real grader, and the real `ingestStudentSubmissions` on the emulator: right, a second right route, wrong, a forged verdict ignored, a made-up equation ignored, held while off.
- The off build byte for byte main's; first-load bytes by content.
- In Chromium at 1366 by 768 inside the lesson's bars: solved by keyboard alone and by mouse alone, everything on screen without scrolling, light, dark and forced colours, reduced motion, what a screen reader is given, silent until sound is turned on.
- Each new test shown red with the change removed.

### Questions to the lanes lead

1. **Does "the device never marks" allow today's instant feedback?** In an ordinary lesson `src/QuestionEngine.jsx` runs the shared grader on the device, and the server then marks the same work again and records its own result. Every registry tool works this way. Gate Rider asked the same (its question 1). I recommend one ruling for both tools, and yes: no answer is sent, because none exists. The strict reading needs a change to `QuestionEngine.jsx` and the grading path. I am building the parts both readings share.
2. **The go-ahead for files 1 to 4 and the two new grading files.** Until it comes, the grading files exist only in scratch.
3. **The files shared with Gate Rider (1 to 14).** I will not touch them until you say so. I recommend that both tools are cut on main, each adding its own separate lines, and that whichever lands second is re-cut.
4. **`src/QuestionEngine.jsx` and `ToolRuntimeContext.jsx` for the timer.** May I touch them in the timer patch? If not, the tool ships with no timer.

## Verdicts and rulings received

**Lanes lead, 22 December 2026, 21:43 UTC, in full:** "plan received and posted on my board for the integrator's go-ahead by file. Answers. A: I RULE the existing pattern is allowed, one ruling for both tools: the device may run the shared grader for instant feedback in an ordinary lesson, on three conditions: no answer key is sent to the browser (prove it with a test that searches everything sent), the recorded mark is only ever the server's, and the tool is not offered in Exit Tickets, Quizzes or Tests until the owner says so. The integrator may overrule; write the ruling in your status file. B: asked: gradingManifest.mjs, toolGraders.mjs, submissionIngestion.mjs, your two new grading files, and the CI patch as a separate last one; grading files stay in scratch until the word comes. C: yes as you recommend: cut on main with your own separate lines in the shared files; whichever of you, Gate Rider and the integrator's Plane Space lands second is re-cut; but touch no existing file until the go-ahead arrives. D: NO timer in the first cut: QuestionEngine.jsx is crowded (three lanes) and the owner's Q211 has the timer off by default anyway; it comes later as its own patch. Leave a clean seam for it and say in the note that the tool ships with no timer. Your owner question (keep The Balance out of Exit Tickets, Quizzes and Tests for now; recommended yes) is with the integrator to number. Build and test the new non-grading files now."

The three conditions of A, and what holds each:

- **No key sent.** `balanceScaleRegistration.test.mjs` searches the whole compiled lesson for the solution. The emulator suite searches the stored questions, the receipt and the grade record.
- **Only the server's mark is recorded.** The emulator suite forges a verdict and it is ignored.
- **Not in Exit Tickets, Quizzes or Tests.** Pre-Flight refuses it in every section that gives one try, and on a secure test.

**Lanes lead, 22 December 2026, 23:28 UTC, in full:** "so your scratch build is not lost if the container is reclaimed: push the WHOLE Balance build now as patch files (not applied to the branch's tree) under slice-patches/wip/held-for-the-integrator/ on your own branch, cut on main 870b3d78159b in landing order, grading files in their own patch, CI files as a separate last patch, README with each sha256, tree, base and "HELD: not for audit or taking until the integrator's go-ahead by file". A patch file on your own branch touches none of the integrator's files. Send me the commit and your current results (suite counts, first load by content off and on, what is not checked)." Done.

**Lanes lead, 23 December 2026, 01:11 UTC, in short:** the integrator's go-ahead by file has come for `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the two new grading files, and in the last patch `ciAreas.mjs` and `student-runtime-browser-gates.yml` (read on the integrator's page, State 01:10 UTC). Balance lands last in the order for `submissionIngestion.mjs`, after Gate Rider; expect one more re-cut. Run the full suites once, alone, with history fetched, and the browser check only behind the block-and-log rig.

**Lanes lead, 23 December 2026, 01:58 UTC, in full:** "Owner's answer Q257 (decisions page at fd7cd6105754): keep The Balance That Breaks and Gate Rider OUT of Exit Tickets, Quizzes and Tests for now; practice and classwork first. Make your re-cut keep a Balance question out of those three, with a test that fails if one can be added to any of them, and say so at the top of your note. main is now 06dfdc16382a (#908, #919, #927 merged 01:41 UTC): cut and test there. Tell me where your re-cut stands."

**Lanes lead, 23 December 2026, 02:03 UTC, in full:** "Re-cut noted. Before your suites finish, check your Q257 rule against three ways the Gate Rider lane found past its own Pre-Flight (it thinks Balance may share them): (1) a question whose own role is "classwork" placed inside an Exit Ticket, Quiz or Test section; (2) a section role the platform does not know ("exitTicket", "exam") being treated as classwork; (3) a question nested inside another, as a version or a stage, never looked at. Also: an assignment set up as a quiz or test, and whether create, set-up, the question editor and copy all ask Pre-Flight before saving. Its test is gateRiderKeptOutOfTests.test.mjs on claude/lane-build-gate-rider @ c40343e96; match its cases. If any gets through, re-cut now and restart the suites rather than deliver a cut you know is open."

**Lanes lead, 23 December 2026, 02:12 UTC, in full:** "Gate Rider closed your two and found two more; check yours for both: (3) a classwork question marked `isDOL: true`, which assignmentLifecycle.js treats as the Exit Ticket; (4) a classwork section titled Exit Ticket, DOL, Quiz or Test (after import the title is all that is left of a mistyped role). Its test at claude/lane-build-gate-rider @ 28098b9af. Also a correction for your README: "Repair from the library" DOES ask Pre-Flight (buildSafeLibraryContentRepair in src/platform/assignments/libraryAssignmentReuse.js throws on a no). If either case gets through, re-cut and restart as before."

**Lanes lead, 23 December 2026, 02:21 UTC, in full:** "From Gate Rider (now on your case list, at ed75f6a2d), one fault in your file: in sectionWords, `SECTION_WORDS[role]` needs Object.hasOwn. For the role "constructor" it still refuses but tells the teacher "in function Object() { [native code] } section"; your test counts the refusal and does not read the words. Fix it, read the sentence in the test, and add Gate Rider's two extra cases (the title "DOL / Exit Ticket", the purpose "exam") and the sentence in your README that the two lists are the same. One re-cut for all of that; restart the suites; send hashes with the counts." Done; the suites are running.

**Lanes lead, 23 December 2026, 02:56 UTC, in full:** "main moved again: 44403d0d1fe9 (#911 CHALLENGE-ROOM-GONE, #918 HONORS-BUILDER-OFF, which changes Pre-Flight). Make the re-cut you owe me (Object.hasOwn, the two extra cases, README) on 44403d0d1fe9, not 06dfdc16382a, and run the suites once, there." Re-cut; patches 2 to 4 are the same bytes, and patch 1 has its row in the switch table placed again.

**Lanes lead, 23 December 2026, 02:59 UTC, in short:** from audit one's reading of Gate Rider. (1) The Full Assignment Audit sends pasted repairs to the server with no Pre-Flight: add the same switched line Gate Rider adds in `FullAssignmentAudit.jsx`, and show both orders with its patch. (2) The exit ticket timing case is fixed for every tool by EXIT-TICKET-TIMING-ENDS (`864c9a38…04d0`): do not fix it here, say in the README that the switch must not go on before it lands, and put the test that needs it in a separate last patch. Also test "Apply Corrected Question". All done.

**Lanes lead, 23 December 2026, 06:25 UTC, in short:** its own gates on patches 1 to 3 on `e9327740ce0d` pass (22,191 tests, 22,189 pass, 0 fail, 2 skipped). On `2e9ff54b9927` patch 2 no longer applies, because main now has the ledger file it creates: re-cut it, code unchanged, and check 3 to 5. **07:48 UTC:** a new rule for every build lane: run every browser check CI runs that touches a file the patches change, on main alone and with them, switch off and on, and send each one's exit code. A check that turns red is never edited to pass.

## Questions for the owner

1. **Answered, Q257: yes, keep it out for now.** Should The Balance be kept out of Exit Tickets, Quizzes and Tests for now?** When the scale breaks it tells the student that the step was wrong, which a graded check with one try should not do. I recommend keeping it out, as you decided for Plane Space (Q226). Your ruling that the timer is off in tests still holds either way.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Classic teacher view, Math Tools Lab, out of full screen, The Balance (switch on), a short wide window, 1366 by 490 (audit one) | "Place on the left pan" is written on five lines in a narrow button | no | teacher | `src/tools/balanceScale/balanceScale.css`, not landed | the Lab's own sample |
| Any tool question in a lesson, 1366 by 768, scrolled down to work | The tool's title and "Open Work View" show faintly behind the fixed task card, cut off by it | yes | student, visitor | not traced | the browser check's question inside a copy of the lesson's bars |
| The Balance, an equation in another letter, such as 3n + 5 = 20 | Pre-Flight refuses it: the scale reads x only | no | teacher | `balanceScaleMath.mjs`, not landed | none |
| The Balance, equations with brackets or fractions | Refused: whole weights, one x term and one number on each side | no | teacher | `balanceScaleMath.mjs`, not landed | none |
| The Balance, a student whose profile names Spanish | The tool's own words are in English | no | student | `BalanceScale.jsx`, not landed | none |
