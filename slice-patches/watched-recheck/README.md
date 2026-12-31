# The teacher-started watched re-check

Built to section 8 of `docs/plans/integrity-signals-think-tank.md` (branch `claude/lane-integrity-signals-think-tank`, commit `6e65cff7e0db`). The owner's yes: Q805 and Q812, 30 December 2026.

**Everything is behind switches that are off. With them off, nothing a current user sees changes.** Turning a switch on is its own question.

The five patches apply together, in order, on main `666581f983f9`. After the first four the tree is `8d8a05369393c6fa7deec7909af79af5fb20a8dc`, as audit ten took it; after all five it is `1ece7400b3d8080eaa00fdd053dc76dd394cac14`. Patches 1 to 4 are unchanged; patch 5 is the only new one. (This branch itself still stands on `23f5bdcca7c9`; it holds only this folder.)

| File | sha256 |
|---|---|
| `patch-1-server-behind-the-district-switch.patch` | `0f97d2ee0169fedd54d73a6258d69c4006d22e0e987fdcaf1c18cac104773156` |
| `patch-2-screens-behind-the-build-switch.patch` | `9b01af1a1619f6cb7430c3fd3b89b881e551509fad4079f2f4c686a8136183ab` |
| `patch-3-browser-journey.patch` | `52b98ebd8e83b5c3730fe96927d3bd4486fce61532ff340b22d0a9d00fb6c149` |
| `patch-4-switch-ledger.patch` | `f20988c925696c0dc51ec77984bcb3a133d354b16581a4d21f0ffb41203e3ab8` |
| `patch-5-the-students-way-out.patch` | `ab8cdf5453ebab2802ea1861f0266bcb0a11314d498e9abbd4fa7516101cb0a3` |

## What it does, with every switch on

1. The class's teacher turns the class's own setting on. It starts off. The teacher chooses which kinds of work it covers: Classwork, Practice, DOL.
2. In class time, for a student marked present who is not sitting a Test, the teacher presses **Ask a watched re-check** on the student's page and chooses the work and the standard.
3. One generated question on that standard, with new numbers, is made ready. The student is told nothing.
4. The teacher presses **Start — I am watching**. Only now does the question appear on the student's screen, under these words: "Quick check. Your teacher would like to see you work one question on paper. It has new numbers. It does not change your grade. Take the time you need." There is no timer, no hint and one try.
5. The student is told only "Your teacher has your answer." They are never shown whether it matched, and nothing the student can read holds it: whether it matched is worked out for the teacher alone.
6. The teacher records **Showed it**, **Could not show it** or **I did not watch**. A note of 500 characters at most may go with the first two. The teacher can still do this after the bell. Beside a miss the teacher reads: "One miss is not proof. Being watched, a harder version or a bad day can explain it."

## What it never does

- It changes no grade and regrades no stored work.
- It starts no hold.
- It sends nothing to a family.
- It decides nothing from the student's typed answer. The teacher's record is the result. The typed answer is kept beside it as one more fact.
- "I did not watch" keeps nothing about the student: not their answer, and not a note.
- It is never asked on a Test lesson, and never while the student has a Test open.

## The switches

| Switch | Where | Ships |
|---|---|---|
| `DISTRICT_FEATURES.watchedRecheck` | `functions/shared/districtFeatures.mjs` | off for every district |
| `WATCHED_RECHECK_SCREENS` | `functions/shared/watchedRecheckSwitch.mjs` | off |
| The class's own setting | `values.watchedRecheck` of `classTeachingSettings/{classId}` | off until its teacher turns it on |

- **District switch off:** each of the five callables refuses every caller before it reads or writes anything.
- **Build switch off:** neither screen is in any file of the build.

## The patches

**Patch 1, the server.** Five new callables in `functions/watchedRecheckFunctions.js`: `watchedRecheckSetting`, `askWatchedRecheck`, `startWatchedRecheck`, `recordWatchedRecheckResult`, `answerWatchedRecheck`. The rules and the words are in `functions/shared/watchedRecheck.mjs`; the question pick is in `functions/shared/watchedRecheckQuestion.mjs`. Only the student's current teacher may act; there is no administrator bypass. The patch also carries the unit tests, the emulator tests, the data map's notes, and the lists that name every callable and every district switch.

Two existing files gain code that only the re-check reaches:

- `functions/shared/classSchedule.mjs`: a new export, `classMeetingWindow`.
- `functions/shared/teachingSettingsStore.mjs`: when it rewrites a class's record it carries the class's re-check choices over. A record without them is written exactly as before. `teachingSettingsStore.test.mjs` pins both.

**Patch 2, the screens.** The teacher's button and dialog (`src/components/teacher/watchedRecheck/WatchedRecheck.jsx`) on the student's page of the new teacher view, and the student's prompt (`src/components/student/WatchedRecheckPrompt.jsx`). Both are fetched only when drawn, and drawn only with the build switch on.

**Patch 3, the browser journey.** `tests/browser/teacherWorkflow/watchedRecheckJourneys.mjs`: teacher and student, on the synthetic school, with the build switch on for the test only. It is in no workflow.

**Patch 4, the switch ledger.** Both switches' rows, the lane's note, the regenerated data map, and a box for each of the 25 hunks: 23 in box b, 2 in box c, none unexplained.

**Patch 5, the student's way out** (the owner's yes, Q895). A button under the question: "I don't know how to do this".

- Pressing it is the student's answer, kept as its own value (`dontKnow: true`, no typed words, no response). A student who types those words has typed an answer; only the button's value counts.
- It ends the student's prompt, and the prompt does not come back on reload.
- The teacher's card says: "The student pressed "I don't know how to do this". It is not counted as a match or a mismatch. What you saw on the paper is the result."
- It is never checked: for the teacher and in the result record it reads as neither match nor mismatch.
- It goes through the same door as a typed answer: the student's own open question, once. "I did not watch" keeps nothing of it.
- It adds nothing to the first load, with the build switch off or on: the button is in the question's own file, fetched only when a re-check is on the screen. The table below is unchanged by it.
- **On a phone** (the lead's second ruling, after audit ten measured the first): the button is in a quiet row that stays at the bottom of the re-check prompt, upright or on its side, so a stuck student sees it without scrolling. The question's own layout, its scrolling and its keypad are left as they are; the question's frame is only made shorter by the row's height, so the row takes its own space and is never over the answer box or the Submit row once either is brought into view. While the student is typing in a box the row is out of the way (hidden), so it is never over a box or the keys; it comes back when the keys are put away. An earlier cut made the question's frame as tall as its question instead; audit ten measured that it put the button further away for most questions and more boxes behind the keys, and it is taken out.
- A laptop or Chromebook has no such frame and is unchanged: the button follows the question, below the Submit row.
- Measured in headless Chromium with the processor slowed 8 times, over 22 kinds of question (graphs, systems, transformations, matrices, polynomial work, sorting, step-by-step algebra, typed answers) at 360×740, 390×844 and 740×360: the button was in view without scrolling in 66 of 66; every number box was tapped with the keys up, and the box was behind something in 0 of 44, 0 of 44 and 1 of 57 (on its side, the keys over the bottom 16px of one box in a transformations question; the row plays no part). With the question's layout as on main, on 12 kinds, it was 8 of 36 and 3 of 36 upright. The scratchpad and the calculator opened over the prompt in every run.
- The journey runs at 1366×768, 390×844, 360×740 and 740×360, and on the phone sizes checks that the row is on the first screen with nothing over it, is never over the answer box or the Submit row, is still there at the end of the prompt, and is hidden while a box is being typed in.

Audit ten read patch 5 at `551e175bf1a3` and asked for two changes, both in this cut of it:

- A question that could not be shown no longer offers the button: the student never saw a question. That screen has "Back to my work", which closes the prompt and records nothing. A unit test and journey steps S4 and T8 reach it.
- Once the button is pressed, the teacher's card no longer says the question is on the student's screen.

Three deliberate breaks of it were each caught on the emulator: the button kept as typed words; counted as a mismatch; any value but `true` accepted.

## Where it is kept

- **The two records:** two new kinds in `studentSupportEvents`, `watchedRecheckAsked` and `watchedRecheckResult`. A student cannot read this collection.
- **The class's setting:** four true-or-false choices in `values` of `classTeachingSettings/{classId}`: `watchedRecheck`, `watchedRecheckClasswork`, `watchedRecheckPractice`, `watchedRecheckDol`. That is the shape an on-or-off entry of `TEACHING_SETTINGS_LIST` has, so they can be listed there later without moving data. They are not listed yet; only the re-check's own callable writes them.
- **The question on the student's screen:** the field `watchedRecheck` of the student's own `studentPathInterventions` document, between Start and the result.

No security rule and no index changes. No workflow changes.

**A cleaner home later.** A collection of its own, one document a student, readable only by that student and written only by the server. It needs a rules release, and then a Path recommendation could no longer take the question off the screen.

**Deleting and combining accounts.** Both existing lists already name `studentPathInterventions` and `studentSupportEvents` whole, so the new field and kinds follow them. The list for combined accounts is shown on a screen, so its words are left as they are: the document stays with the retired account, and the teacher asks again.

## First load

Measured with `slice-patches/first-load-bytes/measure.mjs` (from `claude/lane-after-release-set`), fixed stamp, main `666581f983f9` against the patched tree.

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| main, as written | 434425 | 2034165 | 2395370 |
| patched, switches off, as written | 434425 | 2034165 | 2395370 |
| patched, build switch on, as written | 434425 | 2034532 | 2395737 |
| main, as downloaded (gzip) | 137745 | 667380 | 788057 |
| patched, switches off, as downloaded | 137745 | 667381 | 788058 |
| patched, build switch on, as downloaded | 137746 | 667491 | 788167 |

- **Switches off:** every one of the 231 first-load files is the same as on main, byte for byte as written, once the random letters in chunk names are set aside. No file grows by a byte.
- **The +1 as downloaded with the switches off** is in the student app chunk, whose text is the same. It comes from the stand-in name the tool gives another chunk, not from anything added.
- **Build switch on:** +367 bytes as written on Student Home and on Teacher Home, none on sign-in. As downloaded the tool reads +1 / +111 / +110 (it has also read +0 / +109 / +109 for the same first-load text: the stand-in names move it by a byte or two). That is for the owner's yes by number when the switch is turned on.

## Tests

All results are with all five patches applied. The full platform suite, the unit tests, the ledger and the journey ran on the final tree. The emulator, rules and isolation suites last ran one cut earlier; no server file, rule or emulator test has changed since.

| Check | Result |
|---|---|
| `tests/platform/watchedRecheck.test.mjs` | 23 of 23 |
| `tests/integration/watchedRecheck.test.mjs` (emulator, the real callables) | 15 of 15 |
| `npm run test:challenge-finish` (every emulator integration test) | 884 of 884 |
| `npm run test:rules` | 590 of 590 |
| `npm run test:callable-isolation:emulator` | 5 of 5 |
| Browser journey, 1366x768, 390x844, 360x740 and 740x360 | 212 of 212 checks |
| `npm run test:platform` | 25088 of 25090 pass, 2 skipped (as on main), 0 fail |
| `npm run lint`, `npm run build`, `npm run build:firebase`, `npm run check:first-load`, `npm run ledger:switches` | pass |

Deliberate breaks, each caught by a test: the build switch on; the district check removed from one function; the student's words changed; a class's setting on by default; "I did not watch" keeping the answer; the settings store not carrying the choices over; the taken-down line never shown; and the eleven in the next section.

`tests/platform/testsAffected.test.mjs` failed in the first report because that checkout was shallow. With the full history fetched it passes.

## What audit ten found, and what was done

Audit ten read the first cut (`9202bf19c88a`) and found seven faults. Each is fixed here and has a test on the emulator.

| Fault | Fix | Test (in `tests/integration/watchedRecheck.test.mjs`) |
|---|---|---|
| Whether the answer matched was written where the student could read it | Only what the student typed is kept there. The match is worked out for the teacher when they open or record | "ask, start, the student's answer…" |
| Start mixed a leftover question into the new one | Start replaces the whole field | "yesterday's started re-check…" |
| After the bell the card went back to "ready" and no result could be recorded | The teacher's side reads the record whether or not the meeting has ended | "after the bell…" |
| "I did not watch" kept the note | No note is kept with it | "…keeps nothing about the student" |
| Three taps made three re-checks | The day's nth re-check has one id, so only one can be made | "three asks at the same moment…" |
| Start beside a result could leave the question on the screen | Start runs in one transaction with the result record | "Start beside a result…" |
| A Test lesson could be chosen | Refused by the server, and left out of the teacher's list | "a re-check is never asked on a Test lesson" |

The four faults that had stayed green now each have a test: an answer for another re-check, a second question over the first, yesterday's started, and yesterday's recorded.

Eleven deliberate breaks of these fixes were each caught: the answer accepted for another id; a second question allowed over the first; the other-day check removed from Start, then from the result; the field merged instead of replaced; the record expiring for the teacher; the note kept; a Test allowed; a random id; the match stored on the student's document; an old answer carried onto a new question.

**One limit.** The test for Start beside a result runs twelve rounds and passes. It was not shown to fail on the old code, where the fault was about 1 in 20, so it is weaker proof than the others; the transaction is also pinned by a unit test of the source.

**The audit's polish note** (no way out for a student who cannot answer) went to the owner, who said yes to Q895. It is patch 5.

## Lists this adds to

The reviewer should look at each, since each is a list a test keeps:

- `districtRequest.test.mjs`: `functions/watchedRecheckFunctions.js` added to the modules that wrap their callables.
- `districtRequestCoverage.test.mjs`: callables 256 to 261.
- `callableIsolationCases.mjs` and `callableIsolation.expected.json`: five rows, not yet driven.
- `sharedSettingsStep3.test.mjs`: one more read of the bell schedule, 39 to 40.
- `scripts/lib/districtDataMapNotes.mjs` and `docs/commercial/data-map.md`: the three collections' notes say what the re-check keeps in them.
- `districtStamping.test.mjs`, `tenancy/tenancyInventory.mjs`, `districtFeatureGate.test.mjs`, `districtProfile.test.mjs`, `districtRecord.test.mjs`, `districtConnectors.test.mjs`, `districtWithoutTeamsWalkthrough.test.mjs`, `gradebookContract.test.mjs`, `newTeacherViewDistrict.test.mjs`, `callableIsolationCoverage.test.mjs`: the new switch and the new functions named.

No test was skipped or loosened, and no ratchet baseline was raised. The new server file does not name the single-class fields that `singleClassGuard.test.mjs` counts.

## Limits to know

- **The classic teacher view has no button.** It is on the student's page of the new teacher view only.
- **A substitute cannot ask.** Only the student's current teacher can. Anyone else reads: "Only this student's current teacher can ask a watched re-check. A substitute or another teacher cannot."
- **Standards with a question.** A question is made only from the question families already built. Of the 56 Algebra I standards, 19 have one and 37 do not. Of the 55 Algebra II standards, 9 do and 46 do not. For a standard without one the teacher reads "No new-numbers question is available for this standard", nothing is dealt, and the teacher may ask a question aloud and still record what they saw.
  - Algebra I with a question: A.1A, A.2A, A.2B, A.2C, A.2F, A.2G, A.2I, A.3A, A.3B, A.3C, A.3E, A.3F, A.5A, A.5B, A.5C, A.7A, A.8A, A.9D, A.12A.
- **A Path recommendation takes the question off the screen.** Setting or clearing one rewrites the student's document. It is not silent: the teacher's page says "This re-check is no longer on the student's screen. A change to the student's My Math Path recommendation takes it down. Press Start again when you are watching." The page knows this while it stays open; after a reload the re-check simply shows as ready to start.
- **The teacher's dialog looks again every 5 seconds** while it is open and the question is on the screen.
- **A re-check with no result by the end of the day reads as "I did not watch".** Nothing is written for it. Its question stays on the student's record, unseen by the student, until the next Start or Path change replaces it.
- **A teacher's browser can already create a support record of any kind** under today's security rules. So the rules do not stop a teacher writing one of the two new kinds directly. That is true of every kind today, and no rule is changed here.

## Not built

From section 8, left for later slices:

- Automatic noticing, the random few, and the outside-class fact (out of this build by the brief).
- "Showed it" closing an open review or ending a hold.
- "Offer help" and "Hold this grade" buttons on the result.
- The count and cap settings for random re-checks.
- The built-in assistant changing the setting. The stored shape is ready for it.
- A substitute's own mode.
- A not-watched re-check coming back by itself. The teacher asks again.
- A record of the supports in effect during the re-check.
- Wording for the family brief.

## Not tried

- The whole CI plan was not run here (`node scripts/run-ci-plan-locally.mjs`); the checks in the table were.
- The five callables are not driven by the callable isolation suite. They are listed there as not yet driven.
- The real `setStudentPathIntervention` was not run against a re-check on the emulator; the journey stands in for it by rewriting the document as it does.
- Nothing was deployed, and the live site was never opened.
- Screen readers, a real Chromebook and a real phone were not tried. The journey and the phone measurements ran in headless Chromium, which draws the app's own number keypad but not a phone's system keyboard. Of the 73 kinds of generated question, 22 were measured on phone sizes.
