# What the next release carries: `main` `51c80e807` against the live build `33782fbd1`

**Refreshed 2026-12-19 for `main` `51c80e8074d5` (tree `e4d6ba713`); first written for `94ba51c2b`. Written by the two-district rehearsal lane, for the owner and his terminal agent. Documents only. Nothing was run against production, no project was named, and no network call was made except reads of GitHub's own pull-request and CI status.** Every fact below was checked in a clean checkout of `94ba51c2b` (and of `33782fbd1` for the live side), or says where it was taken from and that I did not check it. Where `main` has moved by the time this is read, every number here is for `94ba51c2b` and must be redone on the day.

**Live now:** Hosting and Functions at `33782fbd13e6` (the first release, done 18 December). **The next release:** `origin/main`. `main` is `51c80e807` (#836 merged) as I write. Twenty-four pull requests were merged between the two (`git log --first-parent --oneline 33782fbd1..51c80e807`): #811, #815, #816, #818 to #829, #831 to #839.

## 1. The short answer

- **For a student, a teacher or an administrator, most of it is nothing.** Thirteen of the twenty-four change nothing anyone can see (section 3). **Eleven change something a person can notice** (section 2), and one of those, the no-calculator rule for Grades 6 and 7, **ships switched on** by the owner's decision of 2026-12-17. So "every switch is off" is **not** true of this release; the one switch that is on is on by the owner's word, and section 4 proves it from the file.
- **One server function is added** (`finishLatePass`, behind a switch that is off) and no function's definition changes (trigger, region, memory and so on). But the code **most functions load** changed, so the release tool deploys **267 of the 269 functions** (36 groups, 41 steps, about 81 minutes, 258 changed files), the same counts as at `94ba51c2b` and not the 15 to 21 groups the second-release plan first expected (section 5).
- **The rules file differs** from the live one, from one pull request (#811): district administrators. Nobody can hold that label until the owner's role step, so the rules change no decision for any person today. The 96-cell finding is the rules-promotion lane's, cited in section 6.
- **No index changes.** `firestore.indexes.json`, `firebase.json` and `database.rules.json` are byte for byte the live ones. There are no storage rules.
- **First-load bytes** (gzip, measured the same way on both): sign-in 133.6 KB live, 133.7 KB `main`; student home 690.0, 690.5; teacher home 802.1, 801.5. The budget check says "within baseline" on both (section 8).
- **Not ready to release as it stands:** CI had not finished for `51c80e807` when I checked (section 9). The release tool refuses a commit whose own CI run has not passed.
- **Not carried unless merged first:** #830 (draft, must not be in this release), #840 (draft, on hold) and the other open pull requests (section 10). #834 to #839 are merged now and are in the table.

## 2. Pull request by pull request

"Who notices" is what a person using the site would see. "Ships" is the state the release leaves it in. The switch values are proved in section 4.

| PR | What it does | Who notices | Ships |
|---|---|---|---|
| **#811** | Slice R: the Firestore rules let in a *district administrator* on their own district's records only (and a platform administrator on the platform's own collections). | Nobody. Nobody holds the label (section 6). | In the file, no one can use it |
| **#815** | Solver Race: a correct solve counts even when its arithmetic is left unsimplified (`x = (20-5)/3`). | Students in a Solver Race round: an answer that was marked wrong is now right. | **On** |
| **#816** | An operator command-line tool for one district's two messaging switches. The two outbox functions (`familyMessageOutbox`, `teamsNoticeOutbox`) were split so the tool and the callable build the same value. | Nobody. The tool is not run by a release. | Not run |
| **#818** | Removes a dead first declaration of `requireClassTeacher` in `functions/functionsCommon.js`. | Nobody. | — |
| **#819** | **No calculator in a Grade 6 or Grade 7 class**, except with a calculator accommodation on the student's support profile (`functions/shared/courseCalculatorRule.mjs`). Keyed by the class's course, not the student's age. Teachers see one line saying so in the assignment pre-flight. | **Students and teachers of Grade 6 and 7 classes.** | **On** (owner's decision, 2026-12-17) |
| **#820** | A local command that lists the tests a change can reach. | Nobody. | — |
| **#821** | Late Pass: a class setting "Uses on one assignment", 1 or 2. The new optional input `perAssignment` on the existing `setLatePassClassPolicy`; the default is 1, today's rule, byte for byte for a class that never stored one. | A teacher sees a new select in the class's Late Pass settings. A student sees nothing until the teacher picks 2. | Default **1** (old rule) |
| **#822** | Math fields: typing `xx` no longer turns into ×, and `+-` no longer into ±. The on-screen keys still give both. | **Every student who types in a math field.** | **On** |
| **#823** | Each start-up records which stage it reached, in this device's own browser storage only; "Copy details for your teacher" includes the last two starts. | Nobody, unless they press that button. | On, invisible |
| **#824** | Solver Race never deals the same equation twice in a row. | Students in a long Solver Race. | **On** |
| **#825** | Solver Race counts an inequality answer only when the variable is alone on one side. | Students in a Solver Race round. | **On** |
| **#826** | Live Challenge step algebra sends the answer by itself half a second after the variable is isolated and the work is graded correct. | **Students in a Live Challenge step-algebra round**: they no longer press Submit. | **On** (no switch; it is a prop the Live Challenge student view always passes) |
| **#827** | Step solver: a click that is not a drag (less than 6 pixels) is not counted as a wrong answer. | Students using the drag-and-drop step solver. | **On** |
| **#828** | Systems Rush offers "Can't Be Determined" only for lines that meet off the graph. | Students in Systems Rush. | **On** |
| **#829** | Google Classroom weekly topics are named for the school week ("Week of Nov 16 – 20"), for a teacher who chose a weekly topic style. A course that already has the old name ("Week of Nov 16") gets no second topic; module topics and existing posts are untouched. | **A teacher who posts to Google Classroom by week.** | **On** |
| **#831** | Look-alike characters graded as the plain character, behind `FOLD_LOOK_ALIKE_CHARACTERS`. | Nobody. | **Off** |
| **#832** | LP2: "I am done with this Late Pass" (`finishLatePass`), behind `LATE_PASS_FINISH`. | Nobody. Off, the callable refuses before it reads anything, My Rewards draws no button and nothing is written (the file's own comment, `functions/shared/latePass.mjs`). | **Off**; one function added |
| **#833** | The readiness report refuses `scopeJobWalks` until what it depends on is on (`jobWalksReadiness`, `scripts/lib/districtReadiness.mjs`). No switch changes value. | Nobody. | A report rule, not a runtime change |
| **#834** | Test only: the "every formula is typeset" check waits for drawn frames, not only the clock. | Nobody. | — |
| **#835** | Deactivating a student tells the truth (slice DEACT). `setStudentAccountStatus` counts only the sign-in revokes that succeeded and names every account it could not change; the roster presence and role-resolve paths and `linkGoogleAccount` refuse a roster row whose status is `disabled`, with the student sign-in's own words. The class screen adds one sentence after a deactivate or reactivate, only when an account could not be changed. No switch (the ledger's notes: "None is behind a switch"). | **An administrator or teacher who deactivates a student** (the new sentence on a failure); **a deactivated student** is refused on every sign-in path, not only one. | **On** |
| **#836** | A local runner for the CI plan (`scripts/run-ci-plan-locally.mjs`, `npm run ci:local`). | Nobody. | A command, not run by the release |
| **#837** | Limits on folding look-alike characters, in `functions/shared/answerEquivalence.mjs`, behind the same `FOLD_LOOK_ALIKE_CHARACTERS` switch. | Nobody. | **Off** |
| **#838** | The demo district's people writer, its way back, and truthful purge dry runs (operator scripts under `scripts/`). | Nobody. | Scripts, not run by the release |
| **#839** | An account with no district is refused first in three functions (`accountsFunctions.js`, `authoringFunctions.js`, `platformFunctions.js`), through `refuseUnissuedDistrict`, behind `requestDistrictFromAccount`. | Nobody. | **Off** (the switch is `false`) |

**What a person can notice, in one list:** the no-calculator rule (Grades 6 and 7); `xx` and `+-` typing (everyone); deactivating a student (#835: the new sentence, and the refusal on every sign-in path); Live Challenge auto-send (#826); Solver Race (#815, #824, #825); Systems Rush (#828); the drag solver's click (#827); Classroom week names (#829); a teacher's new Late Pass select (#821). Everything else is invisible or off.

## 3. The thirteen that change nothing a person can see

#811 (no one holds the label), #816, #818, #820, #823, #831 (off), #832 (off), #833, #834, #836, #837 (off), #838 and #839 (off). The other eleven are in the list above (#821's teacher select is the one a teacher sees; a student sees nothing of it until a teacher picks 2).

## 4. Switches, each with its value, proved from the file

I loaded each switch's own file in the clean checkout of `51c80e807` and printed the value (nothing changed from `94ba51c2b`).

| Switch | File | Value | Moved since live? |
|---|---|---|---|
| `DISTRICT_TENANCY`: `stampNewWrites`, `issueDistrictClaim`, `claimRequired`, `requestDistrictFromAccount`, `knownDistrictsFromRecords`, `refuseInactiveDistrict`, `readDistrictSettings`, `dualWriteDistrictSettings`, `scopeJobWalks` | `functions/shared/districtTenancy.mjs` | **all `false`** | No: every value is the same as `33782fbd1`'s (lines 40 to 110 are identical; #833 changed a comment below them, so the file is not byte for byte the same). |
| `ROLE_SWITCHES.issueRoleClaims` | `functions/shared/platformRoles.mjs` line 36 | **`false`** | No |
| `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT` | `src/platform/district/browserCarriesDistrict.js` | **`false`**, **`false`** | No |
| `FOLD_LOOK_ALIKE_CHARACTERS` (#831) | `functions/shared/answerEquivalence.mjs` | **`false`** | New, off |
| `LATE_PASS_FINISH` (#832) | `functions/shared/latePass.mjs` line 105 | **`false`** | New, off |
| `LATE_PASS_PER_ASSIGNMENT_DEFAULT` (#821) | `functions/shared/latePass.mjs` | **1** (a class setting, not a switch; anything but 1 or 2 reads as 1) | New, default is today's rule |
| **`COURSE_CALCULATOR_RULE` (#819)** | `src/platform/policies/courseCalculatorSwitch.js` line 17 | **`true`** | **New, and ON.** The file's own header: "ON as shipped (the owner, 2026-12-17: 'the no-calculator rule for grades 6 and 7 ships switched on')." `vite.config.js` folds it into the browser build. It is a browser rule; the server never grades by calculator. |

Two things that are **not** switches but change what people see, because they have no switch: #826's auto-send (Live Challenge) and the always-on fixes in section 2. I searched the diff for any other `export const NAME = true|false`; the three above (`FOLD_LOOK_ALIKE_CHARACTERS`, `LATE_PASS_FINISH`, `COURSE_CALCULATOR_RULE`) are the only ones added; #834 to #839 add none (#837 and #839 sit behind existing switches that are `false`). #835's deactivation fixes also have no switch.

**R1 (#830) is not in this release and must stay out.** `git log --format=%s 33782fbd1..51c80e807 | grep -c '#830'` prints `0`, and `stampNewWrites` and `dualWriteDistrictSettings` are `false` (lines 55 and 99 of `districtTenancy.mjs`, still those lines).

## 5. Server functions

**Added or changed in definition** (nothing else differs): `node scripts/functions-manifest.mjs --compare 33782fbd1` prints `functions: 268 function(s) at 33782fbd1, 269 in this checkout.` then `added    finishLatePass` and `The definitions differ.` (exit 1). Nothing else: no function removed and no other definition (trigger, region, memory, timeout) changed. Path admin: `4 function(s) … 4` and `Every function's definition is identical.`

- **`finishLatePass`** (#832): a callable, us-central1, 512 MB, in `functions/rewardsFunctions.js`. With `LATE_PASS_FINISH` off it refuses. Callables go from 242 (the second-release plan's count for live) to **243**; I counted 243 on `main` from the manifest.
- **`setLatePassClassPolicy`** (#821) gains the optional input `perAssignment`; its definition is unchanged, and left out it behaves as today.
- **Code that changed under existing functions** (behaviour, not definition): the deactivation paths and the sign-in role resolution (#835: `setStudentAccountStatus`, `readStudentRosterPresence`, `resolveSignedInRole`, `linkGoogleAccount`); the unissued-district refusal in three functions (#839, off); the Solver Race checks and round planner (#815, #824, #825) and Systems Rush (#828) under the Live Challenge functions; the Classroom topic naming (#829, `functions/lib/classroom.js`); the Late Pass rule, store and My Teams pass facts (#821, #832); the answer-equivalence module (#831, off); the two messaging outbox files (#816); `functionsCommon.js` (#818); and `districtTenancy.mjs` (#833, a readiness rule only).

**What the release tool will deploy** (`node scripts/release-firebase.mjs --project demo-mm-rehearsal`, plan only, with the one network read it makes answered by a stand-in that refused every other address; nothing was sent anywhere):

- `diff: 33782fbd13e6..51c80e8074d5 (258 changed files)`; four targets: `firestore:rules`, `functions`, `hosting`, `functions:path-admin`; **no indexes**; the `NOTE` that `firestore.rules.district-draft` is deployed by nothing.
- **`Functions: 267 of 269`, 36 function groups, 41 steps, "about 81 minutes if nothing is throttled".** First alone: `calibrateLiveChallengeClock`. Last alone: `closeOverdueLiveChallengeRounds`. The two **not** redeployed: `resolveLaunchToken` and `resolveClassroomSectionLaunchToken`.
- **Why so many:** #833 changed `functions/shared/districtTenancy.mjs`, and the plan's own lines show almost every function reaching it (`imports shared/districtTenancy.mjs via withCallerDistrict …`); #818 changed `functions/functionsCommon.js`, which the plan names first among its "because" files. `platformBuildInfo` is itself in the 267 this time.
- `(no function: shared/courseCalculatorRule.mjs: no function loads it)`: still printed, as expected (the rule is a browser rule).

## 6. The rules file

`git diff 33782fbd1 51c80e807 -- firestore.rules`: **146 lines added, 89 removed** (and `git diff 94ba51c2b 51c80e807 -- firestore.rules` prints nothing: #834 to #839 changed no rules) (2,757 lines live, 2,814 on `main`), **all from one commit, `9efb578e2` (#811)**. Every one of the 89 removed lines contains `rootAdmin()`; the change is that a condition that admitted `rootAdmin()` alone now also admits, on the same record: `adminHere()` (a district administrator whose district label equals the record's), `adminOfParent(<parent record>)` beneath a record, or `platformAdminHere()` on the platform's own collections. A `districtAdmin()` is a sign-in whose token carries `districtAdmin == true`, a non-empty district, and an unexpired entry. `platformAdmin()` needs a verified address on a list held equal to `PLATFORM_ADMIN_EMAILS`, which is empty. `firestore.rules.district-draft` changed too; nothing deploys it.

**Can anyone hold that label?** Not today: the claims come only with `ROLE_SWITCHES.issueRoleClaims`, which is `false` (section 4; `districtTenancy.mjs` lines 326 to 334 read it).

**The 96-cell finding** is the rules-promotion lane's, in `docs/plans/2026-12-19-rules-promotion.md` on `claude/lane-rules-promotion` (section 2 of that page; **not on `main`**; I read it and **did not re-run its emulator proof**). It states: the live rules, against today's isolation table (12,960 requests: 162 collection paths, six kinds of person, district A's own people and district B's), differ from `main`'s in **96 cells, every one a district administrator's request** that `main` allows and the live rules refuse; no student, teacher or administrator cell differs. `firestore.rules` has not changed since #811, so that count holds for `51c80e807`.

## 7. Indexes, hosting configuration, storage

`git diff 33782fbd1 51c80e807 --stat -- firestore.indexes.json database.rules.json firebase.json functions-path-admin .firebaserc` prints nothing: **identical**. So no `firestore:indexes` step, no `database` step. There is no `storage.rules`, and `firebase.json` has no `storage` key. `package.json` gained three npm scripts (`test:district-messaging-switches:emulator`, `ci:local`, `test:demo-people-writer:emulator`); `package-lock.json` and `functions/package-lock.json` did not change.

## 8. First-load bytes against live

Measured with `npm run budget:exact -- --report` (a build with the stamp held fixed, so the same code always measures the same), once in a clean checkout of each commit, same `package-lock.json`, same Node. Gzip:

| Entry | Live `33782fbd1` | `main` `51c80e807` | Difference |
|---|---|---|---|
| sign-in | 133.6 KB in 20 files | 133.7 KB in 19 files | +0.1 KB |
| student home | 690.0 KB in 193 files | 690.5 KB in 193 files | +0.5 KB |
| teacher home | 802.1 KB in 233 files | 801.5 KB in 232 files | −0.6 KB |

Both runs print `First-load budget: within baseline.`, exit 0. These are the tool's rounded figures. Compare one exact measure with another, not with CI's, which includes a build stamp.

## 9. What must be true before the release

1. **A green CI run on the exact commit.** The release tool's provenance gate (`node scripts/check-deploy-provenance.mjs`) reads the `ci.yml` push run for the release commit and refuses otherwise. **As of the refresh on 19 December, CI for `51c80e807` was `pending`.** (`94ba51c2b`'s run succeeded.) For the recent pushes to `main`: `94ba51c2b`, `1a5ef9f30`, `c72bdc1b0` and `a53a3ab0d` **succeeded**; `952f20209` (#829) **failed**; the others (`c8ea21e04`, `3b76ee2a7`, `4b8366a01`, `0b74d2ebe`, `322ee727a` and more) were **cancelled** (superseded by a later push); `d97f8bc6c` was queued. A run takes about 45 minutes after a merge, and every further merge to `main` starts a new one, so the release commit has to be one that `main` stops moving at.
2. **#830 is not in the log and the two stamping switches are `false`** (section 4).
3. The plan-only run prints the four targets and the numbers in section 5 for the day's commit (compute them as the second-release plan's formula says, with the correction in section 11, item 6).
4. The two manifest compares as in section 5: `finishLatePass` added, nothing else; path admin identical.
5. The owner's own yes, in the terminal, as the second-release plan's section 4 says. Nothing here approves the release.

## 10. Not carried unless merged first

Open when I checked (GitHub, read only): **#830** (draft; R1 stamping and the settings copy: **must not** be in this release) and **#840** (draft, on hold: the rules promotion, which would put the two-district rules into `firestore.rules`). Older open ones, also not carried: #755 (a SERVER CHANGE: count a student's refused Late Pass tries), #761, #766 (draft), #773 and #775 (design only). **#834 to #839 are merged** and are in the table in section 2. Each pull request that merges before the release adds its own files and changes the plan-only numbers in section 5 (a new function adds one, for instance); they have to be recomputed for the day's commit.

## 11. How this fits the second-release plan, and what is stale in it

The plan is `docs/plans/2026-12-19-second-release-operator-plan.md` (on the spine; not on `main`). **The list below was found against `94ba51c2b` and has since been corrected in a document patch on the lane branch (`90195af12`, confirmed by audit three), then refreshed for `51c80e807` (same function counts; 258 changed files; 22 files under `scripts/` differ from live; CI status).** It stays here as the record of what was stale:

1. **Line 3.** "The scripts it quotes are `main`'s at `a53a3ab0d`", and the list of five scripts changed since live. Now six files under `scripts/` differ from live, adding `scripts/lib/districtReadiness.mjs` (#833). The release tool does not import it (`scripts/release-firebase.mjs` and `scripts/lib/releasePlan.mjs` do not mention it), so the conclusion "none of them used by a release" still holds, but the list does not.
2. **Line 13.** "`main` was `a53a3ab0d` when this page was written": now `94ba51c2b`.
3. **Lines 38 to 57 (section 1.2) and its last paragraph.** The table lacks #832 and #833. The paragraph "#815 to #823 were merged at `a53a3ab0d`. #824, #825, #829 and #831 are open … #826 to #828 are held, red in CI" is wrong: all of #824 to #833 are merged.
4. **Line 67.** "None of #824 to #831 touches any of these files or `scripts/`": #833 touches `scripts/lib/districtReadiness.mjs`. (It touches none of the release's own files, so the conclusion stands, but the sentence's range ends too early.)
5. **Line 69, the whole paragraph "Functions."** `268 in this checkout` is now **269**; "Every function's definition is identical" is now **false** (`finishLatePass` is added); "So no function is added, removed or changed" is false; "Every open pull request's description says the same: no server function is added or removed" is stale; and "No rollback step for an added function is needed" is stale (one function is added). The Path admin half ("`4 … 4`, identical") still holds. **Line 146's** "No function was added" in the rollback section is stale for the same reason. I have not checked whether rolling the functions back to `33782fbd1` removes `finishLatePass` or leaves it deployed.
6. **Lines 71 and 87 to 95 (why only some functions; section 2.1's table and formula).** "This time … deploys only the functions that reach a changed file" is now nearly all of them. **The table's every row is stale**: for `94ba51c2b` the plan prints **198 files, `Functions: 267 of 269`, 36 groups, 41 steps, about 81 minutes**, with `calibrateLiveChallengeClock` first. In the formula, **"D = N + 1, the 1 is `platformBuildInfo`, which is not in the list" is stale**: `platformBuildInfo` is in the list now, so **D = N = 267** (the groups still come to 36: 1 + 1 + ceil(262 ÷ 8) + 1, and steps = 36 + 5). "STOP on `Functions: all 268`" is now "all 269"; `267 of 269` is not that case.
7. **Line 104.** "When this page was written, `main`'s run for `3a99478de` had failed and the run for `a53a3ab0d` was queued": stale (section 9).
8. **Lines 111 to 112 (the expected plan output).** `Functions: N of 268` is `N of 269`; the `courseCalculatorRule.mjs` line is still printed; `calibrateLiveChallengeClock` first is still right.
9. **Line 126.** `268 functions discovered …` is **269**, and `242 callable(s)` is **243**.
10. **Line 137 (the two-row `Labels` output).** "`D + 4` … `268 − D` … for `a53a3ab0d` that would be 112 and 160" and "a total other than 272" are stale. By the plan's own rule, for `94ba51c2b` the new label would hold 267 + 4 = **271** and `33782fbd13e6` would hold **2** (`resolveLaunchToken`, `resolveClassroomSectionLaunchToken`), total **273**. That is derived, not seen.
11. **Lines 168 to 173 (what was rehearsed).** The rehearsal was on `a53a3ab0d` and its local merges; the numbers it gave are not this `main`'s. The plan-only run in section 5 above is the same method on `94ba51c2b`.
12. **Line 34.** "The switches are lines 55 and 99 of that file" still holds. The `d17e41243` rehearsal values are history and still hold.

Not stale, checked: the rules paragraph at line 64 ("146 lines added and 89 removed, all from #811, commit `9efb578e2`"), the indexes, `database.rules.json` and `firebase.json` lines (65), the storage line (66), and the Path admin compare.

## 12. What I did not check

- **The 96 cells** (section 6) are taken from the rules-promotion lane's page; I did not rerun the emulator proof.
- **Who sees what, in a browser.** I read the code and the commit text for each pull request; I did not run the site. The "Who notices" column is from the code, not a walk-through.
- **That CI will pass** for `51c80e807` or for the commit the release uses.
- **The first-load figures** are one measurement each, not CI's.
- **Rollback of `finishLatePass`** (section 11, item 5).
- **The purge, R1 and the district steps** are not part of this release; see `docs/plans/2026-12-19-critical-path-to-the-demo-district.md`.
