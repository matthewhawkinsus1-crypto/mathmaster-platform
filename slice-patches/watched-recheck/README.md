# The teacher-started watched re-check

Built to section 8 of `docs/plans/integrity-signals-think-tank.md` (branch `claude/lane-integrity-signals-think-tank`, commit `6e65cff7e0db`). The owner's yes: Q805 and Q812, 30 December 2026.

**Everything is behind switches that are off. With them off, nothing a current user sees changes.** Turning a switch on is its own question.

The four patches apply together, in order, on main `23f5bdcca7c9`. Applied, the tree is `f28452bb09c20a18538430e8e140319aaf4758f6`. The tests pass only with all four applied.

| File | sha256 |
|---|---|
| `patch-1-server-behind-the-district-switch.patch` | `d2bafe8c407c4a6153b50825c40ab32cbe376b582d6666f522b5144d7276e2e1` |
| `patch-2-screens-behind-the-build-switch.patch` | `0313254c7a055dbabdfe2b819b4356b99f3ee9fcb737e0cdba22a7d43dae736c` |
| `patch-3-browser-journey.patch` | `04dc4234edfa17e51a87aed3447b356461ae5c43cf2828a411d62a00b76f9f08` |
| `patch-4-switch-ledger.patch` | `143afd8c4f415ee08b446249b530b87cd610854dba6f401970942f26171a9f49` |

## What it does, with every switch on

1. The class's teacher turns the class's own setting on. It starts off. The teacher chooses which kinds of work it covers: Classwork, Practice, DOL.
2. In class time, for a student marked present who is not sitting a Test, the teacher presses **Ask a watched re-check** on the student's page and chooses the work and the standard.
3. One generated question on that standard, with new numbers, is made ready. The student is told nothing.
4. The teacher presses **Start — I am watching**. Only now does the question appear on the student's screen, under these words: "Quick check. Your teacher would like to see you work one question on paper. It has new numbers. It does not change your grade. Take the time you need." There is no timer, no hint and one try.
5. The student is told only "Your teacher has your answer."
6. The teacher records **Showed it**, **Could not show it** or **I did not watch**, with an optional note of 500 characters at most. Beside a miss the teacher reads: "One miss is not proof. Being watched, a harder version or a bad day can explain it."

## What it never does

- It changes no grade and regrades no stored work.
- It starts no hold.
- It sends nothing to a family.
- It decides nothing from the student's typed answer. The teacher's record is the result. The typed answer is kept beside it as one more fact.
- "I did not watch" keeps nothing about the student, not their answer.

## The switches

| Switch | Where | Ships |
|---|---|---|
| `DISTRICT_FEATURES.watchedRecheck` | `functions/shared/districtFeatures.mjs` | off for every district |
| `WATCHED_RECHECK_SCREENS` | `functions/shared/watchedRecheckSwitch.mjs` | off |
| The class's own setting | the field `watchedRecheck` of `classTeachingSettings/{classId}` | off until its teacher turns it on |

- **District switch off:** each of the five callables refuses every caller before it reads or writes anything.
- **Build switch off:** neither screen is in any file of the build.

## The patches

**Patch 1, the server.** Five new callables in `functions/watchedRecheckFunctions.js`: `watchedRecheckSetting`, `askWatchedRecheck`, `startWatchedRecheck`, `recordWatchedRecheckResult`, `answerWatchedRecheck`. The rules and the words are in `functions/shared/watchedRecheck.mjs`; the question pick is in `functions/shared/watchedRecheckQuestion.mjs`. Only the student's current teacher may act; there is no administrator bypass. No existing function is changed. One helper is added to `functions/shared/classSchedule.mjs` (`classMeetingWindow`), called only here. The patch also carries the unit tests, the emulator tests, and the lists that name every callable and every district switch.

**Patch 2, the screens.** The teacher's button and dialog (`src/components/teacher/watchedRecheck/WatchedRecheck.jsx`) on the student's page of the new teacher view, and the student's prompt (`src/components/student/WatchedRecheckPrompt.jsx`). Both are fetched only when drawn, and drawn only with the build switch on.

**Patch 3, the browser journey.** `tests/browser/teacherWorkflow/watchedRecheckJourneys.mjs`: teacher and student, on the synthetic school, with the build switch on for the test only. It is in no workflow.

**Patch 4, the switch ledger.** Both switches' rows, the lane's note, and a box for each of the 21 hunks: 19 in box b, 2 in box c, none unexplained.

## Where it is kept

- Two new kinds in `studentSupportEvents`: `watchedRecheckAsked` and `watchedRecheckResult`. A student cannot read this collection.
- The class's setting: the field `watchedRecheck` of `classTeachingSettings/{classId}`.
- The question on the student's screen: the field `watchedRecheck` of the student's own `studentPathInterventions` document, between Start and the result.

No security rule and no index changes. No workflow changes.

## First load

Measured on main `23f5bdcca7c9` and on the patched tree, gzip, with the build stamp fixed. `slice-patches/first-load-bytes/measure.mjs` was not on main, so the count uses `scripts/lib/firstLoadBudget.mjs` (the paths `npm run check:first-load` measures).

| Path | main | patched, switches off | patched, build switch on |
|---|---|---|---|
| Sign-in | 137755 | 137754 | 137751 |
| Student Home | 667388 | 667373 | 667454 |
| Teacher Home | 788032 | 788022 | 788092 |

With the switches off the gzip total does not grow and the number of files is the same. **One first-load file is 3 raw bytes longer** (the student app chunk, 302232 to 302235): the folded-out mount leaves `!1,` behind. Its gzip size is 1 byte smaller. This is for the owner's yes by number, or it can be taken out another way.

Turning the build switch on adds 66 bytes gzip to Student Home and 60 to Teacher Home. That needs the owner's yes by number when it is turned on.

## Tests

| Check | Result |
|---|---|
| `tests/platform/watchedRecheck.test.mjs` | 16 of 16 |
| `tests/integration/watchedRecheck.test.mjs` (emulator, the real callables) | 6 of 6 |
| `npm run test:challenge-finish` (every emulator integration test) | 875 of 875 |
| `npm run test:rules` | 590 of 590 |
| `npm run test:callable-isolation:emulator` | 5 of 5 |
| Browser journey, 1366x768 and 390x844 | 62 of 62 checks |
| `npm run test:platform` | 25067 of 25070 pass, 2 skipped (as on main), 1 fails here and on main (below) |
| `npm run lint`, `npm run build`, `npm run build:firebase`, `npm run check:first-load`, `npm run ledger:switches` | pass |

Five deliberate breaks were each caught by a unit test: the build switch on, the district check removed from one function, the student's words changed, a class's setting on by default, and "I did not watch" keeping the answer.

`tests/platform/testsAffected.test.mjs` has one test that reads the history of past pull requests. It fails in a shallow checkout (it finds no past merges) with or without these patches.

## Lists this adds to

The reviewer should look at each, since each is a list a test keeps:

- `districtRequest.test.mjs`: `functions/watchedRecheckFunctions.js` added to the modules that wrap their callables. That test says wrapping more is the lead's order.
- `districtRequestCoverage.test.mjs`: callables 256 to 261.
- `callableIsolationCases.mjs` and `callableIsolation.expected.json`: five rows, not yet driven.
- `sharedSettingsStep3.test.mjs`: one more read of the bell schedule, 39 to 40.
- `districtStamping.test.mjs`, `tenancy/tenancyInventory.mjs`, `districtFeatureGate.test.mjs`, `districtProfile.test.mjs`, `districtRecord.test.mjs`, `districtConnectors.test.mjs`, `districtWithoutTeamsWalkthrough.test.mjs`, `gradebookContract.test.mjs`, `newTeacherViewDistrict.test.mjs`, `callableIsolationCoverage.test.mjs`: the new switch and the new functions named.

No test was skipped or loosened, and no ratchet baseline was raised. The new server file does not name the single-class fields that `singleClassGuard.test.mjs` counts.

## Limits to know

- **The button is on the new teacher view only.** A teacher on the classic view does not see it.
- **Question families cover 31 standards.** For any other standard the teacher is told "No new-numbers question is available for this standard", nothing is dealt, and the teacher may ask a question aloud and still record what they saw.
- **The student's document is shared with the Path recommendation.** If a teacher sets or clears a Path recommendation while a re-check is on the student's screen, the question leaves the screen. The teacher can press Start again.
- **The teacher's dialog looks for the student's answer every 5 seconds** while it is open and the question is on the screen.
- **A re-check with no result by the end of the day reads as "I did not watch".** Nothing is written for it.

## Not built

From section 8, left for later slices:

- Automatic noticing, the random few, and the outside-class fact (out of this build by the brief).
- "Showed it" closing an open review or ending a hold.
- "Offer help" and "Hold this grade" buttons on the result.
- The count and cap settings for random re-checks.
- The built-in assistant changing the setting.
- A substitute's own mode. Today the rule is only that the caller is the student's current teacher.
- A not-watched re-check coming back by itself. The teacher asks again.
- A record of the supports in effect during the re-check.
- Wording for the family brief.

Whether the student sees if their answer matched is not in the design. This build shows them nothing.

## Not tried

- The whole CI plan was not run here (`node scripts/run-ci-plan-locally.mjs`); the checks in the table were.
- The five callables are not driven by the callable isolation suite. They are listed there as not yet driven.
- Nothing was deployed, and the live site was never opened.
- Screen readers and a real Chromebook were not tried. The journey ran in headless Chromium.
