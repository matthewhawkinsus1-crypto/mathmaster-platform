# Setting up a new district on screen: the two patches

Design: `docs/plans/2026-12-29-new-district-setup.md`. Base: `9c9f13f819e7` (tree `3e6118ccb1e2`). Website and tests only. **Both switches are off. HELD: every word a person reads is the owner's to approve.** **The form to land is the second one, below:** audit one, 29 December, TAKE, switched off. It read the first form too: patch 1 TAKE, patch 2 read right with no tests run.

| # | Patch | Switch | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `DISTRICT-ADMIN-SCREENS.patch` | `DISTRICT_ADMIN_SCREENS` | `9d58940b0fe1717e2f6fe403ece82b537ef7896df959f2dfbc943e0c02ed171f` | `8928132ad85465c1e602a417cb81abdb2832a867` |
| 2 | `DISTRICT-SETUP-SCREENS.patch`, on 1 | `DISTRICT_SETUP_SCREENS` | `7f1a3a746bc7702caab70c499a8361f3914e60e1621729ba1bc3dd58f48d6f6f` | `90c75d9954a25efdcf2542fa060fcbed3125ac93` |

**Both go in ONE pull request:** patch 2's ledger records replace some of patch 1's, so the ledger is right only over the two together. `git apply --index`, in this order. Both also apply on `main` `5196b9014aee`; nothing was run there.

## THE FORM FOR THE NEW BASE (29 December, Q691): `on-c7d76ab21/`

**Its own checks are right. Audit one, 29 December: TAKE, switched off, one pull request.** **It is cut once more when its turn to land comes, with the one sentence audit one named (status file).** Base: `c7d76ab2144fbb693adca84636d7f500e1953a82` on `claude/lane-after-release-set`, which holds both walk patches. In this order, one pull request:

| # | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `DISTRICT-SCREENS.patch`: both switches, off, and their tests | `93b6c87aa15ca76227285cc736001c6b352aee4c45d3fda2775883fdd3b781ec` | `ed2fd7f8e2cac57e61fe737c3a04b93542c0f368` |
| 2 | `DISTRICT-SCREENS-VITE-CONFIG.patch`: the two build constants | `512f8d9f443107dea4958f958bb4032bd92e3331075529520ddcff97b1819449` | `7c67c007133df000927bcb3ed0d9607ab3a3c4c9` |
| later | `WORKFLOW-district-setup.patch`, cut again, for the integrator to place | `25ae585ccdd99e1b0f1fd7e563d7ab8b871a728ece301c90246a4760cef253b8` | `9a96a0ab443e9d0f69df8df365e7610532787984` |

- **Off:** 830 built files, 0 differ. First load by `measure.mjs`: before 138,273 / 663,040 / 789,205, after the same. Both on: +14 / +22 / +183 bytes.
- **Ledger** from the base in one step: exit 0, 77 hunks, all box (b). 16 plain checks: each exit 0. The 631 tests of the files that read the workflows, with the WORKFLOW patch: right.
- **Whole unit suite on the end tree:** `tests/platform` 25,340 tests, 25,338 passed, 0 failed, 2 skipped (they need an emulator); `tests/tools` 2,165 passed, 0 failed.
- **Its two browser checks, on the sealed rig, no alarm:** `districtSetupJourneys.mjs` 102 of 102, `districtAdminScreens.mjs` 44 of 44.
- **CI's browser jobs on this tree:** the seven nearest its files all pass, no alarm: `browser-accessibility-keyboard-and-names`, `browser-accessibility-new-teacher-view`, `district-id`, `private-controls`, `teacher`, `teacher-case-review`, `teacher-new-view`. The other CI browser jobs were not run on it. `real-rules-browser` is red on the base itself and needs the patch below. `private-controls` passes on the base alone.
- **Joined by hand:** `SignInAccess.jsx` and `ClassesAdmin.jsx`, from the base's files. A district administrator is offered none of the base's new parts for others: "Maintenance", "More…", the set-up codes' switch, the class sheet of codes. A new test holds that; taking each guard out turns a test red.
- **It lands last on the shared files** (the lanes lead's order), so one more cut is expected. With the made-up school's patch 01 in front, `fakeFunctions.js` clashes once: both sides' lines stay.

**`REAL-RULES-STUDENT-ID-BOX.patch`** is apart from this piece: tests only, one line of `tests/browser/realRules/newClassJourney.mjs`, for the integrator to take or leave, on the bare base. sha256 `5b8824ff74ac4b7bb557c32d96a0f9ed6771268827fb189dcab57c2a74c479c9`, tree `8c1ca86d6314f2d465bfce0b5c6231abf27cae3a`. It finds the box by its label and still waits for that box to be empty. (An earlier cut, `ef93d2342835`, found it by its placeholder and was never run: do not take it.)

- The whole `real-rules-browser` job, on the sealed rig: base alone, exit 1 (7 of 8 commands pass, `newClassJourney.mjs` red at line 118). With the patch, exit 0, 8 of 8.
- Two breaks of the form, each run with the patch: the form never empties, and every box empties but this one. Both red at that line.

## What each does when on

1. The two tabs the owner approved on 18 December, brought from the audited patch S. **Left out:** S's screen for the company's own account, because what that account may see is the owner's open question. **Changed from S:** "Every change is checked by the server, which acts on your own district only." became "You can change people of your own district only." **"Permanently delete" is not on this screen,** though the page approved in December shows it: the owner's yes to question 5, 29 December 2026 (lanes lead's board, 20:59 UTC). Questions 3 and 4 have their yes there too.
2. An administrator adds teachers, classes and students of their own district, with "Set up your district" above. Home sends an administrator with no class to Administration.

**Audit one's two mends, in patch 2:**
- **Nothing is called empty until it was read.** When the lists could not be loaded, a full district was told it had no people. Now both tabs say the load failed, and show the list, the counts and "no … yet" only after one that worked. The teachers and the audit log too.
- **A student is moved to a class, never out of every class,** on this screen with the setup switch on.

## What was run, on the end tree

| Check | Result |
| --- | --- |
| Off: every built file, by content, against the base | 830 files, 0 differ |
| First load, off | unchanged |
| First load, both on (gzip, names held still) | sign-in +16, student +25, teacher +185 bytes. The owner accepted up to 285 for the December screens; part 2 is inside that |
| Switch ledger from the base, one step | exit 0: 79 hunks, all box (b) |
| `districtSetupJourneys.mjs` (new), both on: an empty made-up district, from the first teacher to the first student; desktop, Chromebook, phone | exit 0 |
| `districtAdminScreens.mjs` (from S), off and on; laptop, phone | exit 0 |
| 12 of CI's drivers that open the changed screens | each exit 0, on the cut before the mends |
| Lint, `functions-manifest --compare`, and nine of CI's plain checks | each exit 0 |
| Deliberate breaks | 13 on an earlier cut and 10 on this one's mends: each turned a new test red. Without mend A the browser walk goes red too, at all three sizes |
| Whole unit suite | see the lane's status file |

Browsers ran in the shared sealed rig, "proved", in CI's fonts.

## What this does NOT prove

- **The server.** It refuses every one of these additions today. In the browser check, three answers are stand-ins written from the design (`fakeDistrictSetup.js`). The emulator suites under the district rules can show it only once X1 and X2 of the design exist.
- **53 of CI's browser jobs.** They are listed below, with the reason.
- **The two new browser checks are in no CI job** until the WORKFLOW patch below is placed.

## Tests whose expectation changed

- `pastedRosterSwitch`: who may create a student now includes a district administrator while the setup switch is on. Old: `adminMode && isRootAdmin`. New: the same when off.
- `administrationPlainWords`: finds the same sentence in its new place, and holds the district's sentence to the same words.
- The rest are pins on moved text, listed in `docs/plans/switch-ledger/notes/new-district-setup.md`.

## The second form: after the integrator's two patches

By the lanes lead's ruling of 29 December, `STUDENT-ID-KEEPS-WHAT-WAS-TYPED` lands first. This form sits on it and on `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS` (both in `slice-patches/new-district-walk/` on `claude/lane-demo-school-administrator`). In this order, on `9c9f13f819e7`:

| # | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `STUDENT-ID-KEEPS-WHAT-WAS-TYPED.patch` | `469040f67cf862e1eddc4621b0366e5014ad69a42c3b8e96f4f6b35c031dbd62` | `31290373edf807a35fe7d761cbf19e8e3bdeb934` |
| 2 | `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS.patch` | `6d972fd0b1a9dd5da24e81f3fb6afc19d95fa2e68df1a7d2f9981e1adb48c1d3` | `436be588657bdeebc91a9356744d5f75758d0800` |
| 3 | `DISTRICT-ADMIN-SCREENS-2.patch` | `024a29f2ff4386269ca05cb0c8a7d78691181cc5cee393e7dcf56cfdbfbe73ad` | `c570b98cf924084185764a7e81be254b210593b0` |
| 4 | `DISTRICT-SETUP-SCREENS-2.patch` | `292d255af56caaa077196f1320ccbde3190396ee743432f8d88f9c810c06d8f9` | `c2584f456f2265436f47c2c89b4ab0c2f14272ad` |

3 and 4 are in `after-the-walk-patches/`. **They go in one pull request, AFTER 1 and 2 are on `main`.** All four in one pull request fail the switch ledger: in `TeacherWorkspace.jsx`, 3 rewrites a line that 2 recorded (one hunk with no box, two records gone).

**Whoever joins them needs this line.** Patch 2 gives the classic Home's "Open Administration" to the root administrator only. In `TeacherWorkspace.jsx` it must read `(globalThis.__DISTRICT_ADMIN_SCREENS__ ? (rootAdminUiEligible || user.districtAdmin === true) : rootAdminUiEligible)`, or a district administrator loses the button. Patch 3 has it. Taking the line out was tried: `newTeacherViewFirstHour` and `districtAdminScreens` go red, and `districtSetupJourneys` goes red at all three sizes (tried on the cut before the mends).

**Run on this form's end tree:** off, 830 built files, 0 differ from the two walk patches alone; ledger from those two, exit 0, 80 hunks, all (b); lint 0; `districtSetupJourneys` (102 checks), `districtAdminScreens` (44), each exit 0. On the cut before the mends: 83 near tests, `districtIdJourneys`, `homeBeforeFirstClass`, `accountsTabNamed` and `adminAnswerInSight`, right. `districtIdJourneys` failed once while the unit suite ran beside it, on a page still opening; alone it passed, on this form and on the two walk patches alone. Whole unit suite: run on this form, the one that would land; see the status file.

## CI's browser jobs: 23 run here, 53 not

For the form to land, `c2584f456f22`. The planner names all 76.

**The 23**, those that open teacher Home, the class bar, Administration or the accounts screens, and the walk under the real rules. **Ended 29 December, 21:38 UTC: 19 passed, 4 red, no alarm from the seal:**
- `accessibility-certification`: `browser-accessibility-keyboard-and-names`, `browser-accessibility-new-teacher-view`, `browser-teacher-a11y-sweep/1`, `browser-teacher-a11y-sweep/2`, `browser-teacher-a11y-sweep/3`, `browser-teacher-large-text/1`, `browser-teacher-large-text/2`, `browser-teacher-large-text/3`
- `full-platform-suite`: `real-rules-browser`
- `student-teacher-journeys`: `app-urls`, `district-id`, `polish-screens`, `polish-screens-2`, `private-controls`, `question-editor`, `teacher`, `teacher-case-review`, `teacher-drafts`, `teacher-new-view`, `teams-family-emails`
- `theme-certification`: `browser-readability`, `forced-colours/desktop`, `forced-colours/phone`

**The four reds:**
- `forced-colours/desktop`, `forced-colours/phone`: the shared rig's known local row and nothing else (`forcedColorsSelfTest.mjs`, one case of 46: this container's browser is newer than CI's). The certification itself passes in both. CI decides.
- `real-rules-browser`: one of its six commands, `newClassJourney.mjs`, red twice at the same line. It waits for the student ID box by a pattern that `STUDENT-ID-KEEPS-WHAT-WAS-TYPED` took off the box. Not this lane's patches. A cure in the check alone is `REAL-RULES-STUDENT-ID-BOX`, below.
- `private-controls`: 871 checks passed, 1 failed, at phone size: after one student replaced another, the tab's storage still held one time stamp under the first one's ID. Seen once. Being run again; not called chance until then.

**The 53 not run**, so CI will be the first to show them. The reason: with the switches off no built file differs, and the planner names them only for files that fold away or for the test harness.
- `accessibility-certification`: `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-accessibility-math-tools-lab`, `browser-accessibility-math-tools-lab-contrast`, `browser-accessibility-math-tools-lab-contrast-dark`, `browser-accessibility-ratchet`, `browser-focus-not-obscured`, `browser-keyboard-sweep/chromebook-1`, `browser-keyboard-sweep/chromebook-2`, `browser-keyboard-sweep/chromebook-3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`, `browser-large-text/1`, `browser-large-text/2`, `browser-large-text/3`
- `interactive-capability-certification`: `certify/capabilities`
- `student-pass3-emulator-journeys`: `pass3-graph-feature-rush`, `pass3-graph-the-line`, `pass3-live-challenge-shell`, `pass3-systems-rush-screens`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`
- `student-runtime-browser-gates`: `pass3-secure-screens`, `pass3-student-screens`, `pass3-student-screens-2`, `radical-step-algebra/misses`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-workshop`, `response-formats`, `student-runtime`, `student-runtime-2`, `student-runtime-3`, `student-runtime-4`
- `student-teacher-journeys`: `accommodation-review`, `every-question-renders`, `honors-ccmr`, `pass3-student-journeys`, `pass3-student-journeys-2`, `radical-server-grading`, `restored-draft-focus`, `step-algebra-operand`, `student`, `student-grade-journeys`, `student-replays`, `student-representations`, `student-teaching`, `submit-and-finish`
- `theme-certification`: `forced-colours-lab/desktop`, `forced-colours-lab/phone`
- `work-view-browser-matrix`: `work-view-matrix`, `work-view-opener-cover`

## WORKFLOW: `WORKFLOW-district-setup.patch`, for the integrator to place

Apart from the rest, because it changes `.github/workflows/student-teacher-journeys.yml` and `scripts/lib/ciAreas.mjs`. It adds the two browser checks as two steps at the end of the job `district-id` (five steps, limit 20 minutes; about a minute each here), and the first check's file to that workflow's area. sha256 `d958ee393c126fb605a4fddba4f556fd58a0221a4543c2edd26d944f231b73ea`. It applies on either form: tree `e9d27f904c454969c3e9e6834d6b4137a672d4f2` on the first, `6a3291b048881f17cba7e7b24ca9813f13aee945` on the second. The 547 tests of the files that read the workflows pass with it (on the first form).

## Pictures

`pictures/`: Home, the list, a refusal, a class made, a student made, Home after, and each tab when the lists could not be loaded. Chromebook and phone. All people are made up.
