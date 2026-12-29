# Notes: what stands behind each claim

> For the reviewer. **Not sent to a district.** Files and lines are `main` at `5196b9014aee`. The code shows what the program does. It does not show what the live site is running or how it is set; that was not looked at.

**Marks.** **T:** an automated test holds it. **C:** read in the code; no test named. **R:** only a written record says so. **W:** seen by running the program on made-up people on 29 December 2026.

## Privacy summary and agreement

| Claim | Behind it | Mark |
| --- | --- | --- |
| The kinds of record kept | `docs/commercial/data-map.md`; `tests/platform/districtDataMap.test.mjs` | T |
| No advertising or tracking service | `scripts/lib/outboundServices.mjs`; `tests/platform/outboundServices.test.mjs`, `siteClaimsNoTracking.test.mjs` | T |
| Student information is not sold | The owner's words, 23 December 2026. Code cannot show it | R |
| A student reads their own record only | `firestore.rules:256`, `:1184`; `tests/firestore-rules.test.mjs` | T |
| A teacher reads the students they teach now | `firestore.rules:287`, `:312` | T |
| **Former teachers lose access** | `functions/shared/authorizationContext.mjs` (its policy note and `currentTeacherList`); `functions/lib/accessMoves.js`; `tests/platform/currentTeacherOnly.test.mjs`; `tests/integration/accessMoves.test.mjs`, `studentsTaughtNow.test.mjs`. The two integration files were read, not run here | T |
| "This can take a few minutes" | `accessMoves.test.mjs`: a move stopped part-way is finished by a scheduled job | T |
| Older records need a correction | `scripts/report-record-readers.mjs` counts them, `scripts/rewrite-record-readers.mjs` corrects them. Whether either was run on live data is not known | C |
| One limit: an **archived** class still answers with its teacher | `authorizationContext.mjs`, "AN ARCHIVED CLASS"; the file calls it the owner's to decide | T |
| One administrator account opens every record | `functions/shared/rolePolicy.mjs`, `isRootAdmin`; `rolePolicy.test.mjs` | T |
| Opening a record is not logged | `docs/commercial/security-questionnaire-answers-draft.md` | R |
| Game names are made up by default | `src/components/liveChallenge/LiveChallengeTeacher.jsx:385`, `:1403` to `:1406` | C, W |
| Class Points: first name, last initial, points, reason | `firestore.rules:2861`; `functions/shared/classPoints.mjs:520` | C |
| Teachers share assignments, answer keys and the class list | `firestore.rules:2387`, `:2477` | C |
| Server region | `functions/index.js:55` to `:64`; `functionsRegion.test.mjs` | T |
| Features off for a new district | `functions/shared/districtProfile.mjs:127`; `districtFeatureGate.test.mjs` | T |
| A screen can still offer a feature that is off | The new-district walk, finding 4 | W, on 29 December, on an earlier version |
| AI: lesson content only, never student records | `tests/platform/assignmentAiStudentDataBoundary.test.mjs` | T |
| AI: which company | `functions/lib/aiProvider.js` (OpenAI unless a setting names Anthropic); `functions/lib/honorsAiBuilder.js` (Google's, off) | C |
| One student can be deleted; what is kept | `functions/accountsFunctions.js:3295`; `docs/commercial/data-map.md:230` | T |
| A district can be exported and deleted; 30 days | `scripts/export-district-data.mjs`, `scripts/purge-district-data.mjs`; `functions/shared/districtRecord.mjs:66`; `tests/integration/districtExportPurge` | T |
| Those tools were never used on real data | `docs/commercial/data-export-and-deletion.md` | R |
| No tool copies out one student's record | None found under `scripts/` | C |
| 24-hour breach notice | Approved 24 December if a backup person is named: the signing pack, `exhibits-a-b-h-draft.md`, on `claude/lane-legal-research` | R |

## Accessibility statement

| Claim | Behind it | Mark |
| --- | --- | --- |
| Rule checker, no accepted failures | `.github/workflows/accessibility-certification.yml`; `scripts/accessibility-baseline.json` (`"counts": {}`). Not run again here | T |
| 65 further checks pass | `tests/browser/accessibilityFixes.mjs`: **65 of 65**, run here on `5196b9014aee` | T, W |
| Math as words, results announced | `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`, 1.1.1 | T |
| Supports a teacher can set | `functions/shared/supportCatalog.mjs` | C |
| Labels in a graph do not grow | `src/platform/layout/largerText.js`, its opening note | C |
| The other known problems | `docs/handoffs/lanes/accessibility-fixes.md` and the draft statement, on `claude/lane-accessibility-fixes`. Not measured again on this version | R |
| No screen reader, no other browser | `docs/accessibility/accessibility-conformance-report-draft.md` | R |

The older draft statement listed eleven problems. Most were waiting for the owner then and are on `main` now, so they are not repeated.

## Security summary

| Claim | Behind it | Mark |
| --- | --- | --- |
| PINs scrambled; eight tries; ten minutes | `functions/lib/auth.js:31`, `:32`, `:137`; `studentSignInIdNotOnRoster.test.mjs` (it counts wrong class codes, not wrong PINs) | C, T in part |
| Teachers must be on a list | `functions/accountsFunctions.js:2305`; `src/LoginScreen.jsx:450` | C |
| Secure tests graded by the server, keys kept there | `functions/lib/secureExam*.js`; `firestore.rules`, the test records near `:3084` | C |
| Keys in the secret store | `functions/lib/config.js` | C |
| Tests before a merge; release refused without them | `docs/ci.md`; `scripts/check-deploy-provenance.mjs`; `deployProvenance.test.mjs` | T |
| Administrator log closed to browsers | `functions/functionsCommon.js:676`; `firestore.rules:3084`. Not every change is written to it | C |
| New records and sign-ins carry their district | `functions/shared/districtTenancy.mjs:56`, `:63` | T |
| The last check is a setting | `firestore.rules:117`: it asks a record in the database, so the code cannot say if it is on | C |
| District administrator role off | `functions/shared/platformRoles.mjs:36`; `platformRoles.test.mjs` | T |
| Second layer on Classroom permissions off | `functions/lib/classroom.js:73`; `teacherTokenSealing.test.mjs` | T |
| Backups | `docs/commercial/owner-decisions.md:394`, a record of 12 December | R |
| **The open notice** | `npm audit --omit=dev` on 29 December: `node-forge` up to 1.4.6, high, in `functions` and `functions-path-admin`. `scripts/check-dependency-advisories.mjs` fails on it. It arrives through another package. Whether MathMaster uses the faulty part was not studied | W |
| Google encrypts the data | Google's own statement | R |

## Start guides and demo script

| Claim | Behind it | Mark |
| --- | --- | --- |
| A district administrator sees a teacher's screens; a second district cannot be set up from a screen; the dead "Open Administration" button; changed student IDs; shared bell times; the first district's calendar; the lesson that fails with "undefined"; an empty Library | `docs/plans/2026-12-29-first-day-in-a-new-district.md` on `claude/lane-demo-school-administrator`, findings 1 to 9. It walked an earlier version. Four patches answer some of these and are **not on `main`** | W |
| Digits only, 1 to 20 | `src/SignInAccess.jsx`, "Create student account" | C |
| Pasting a list is off | `src/platform/admin/pastedRosterSwitch.js:10` | C |
| Names of screens and buttons | `src/TeacherSidebar.jsx:19`, `src/SignInAccess.jsx`, `src/LoginScreen.jsx`, `src/AssignmentIntakeBase.jsx` | C, W |
| No coordinator role | `functions/shared/platformRoles.mjs` (`STAFF_ROLES`) | C |
| What is empty, and why | The administrator's walk-through on the same branch | W |
| The demo script | **Every step before the questions was run here, in two windows, in the order written.** The timings are estimates | W |

**How the demo was run.** The made-up school is not on `main`. Its branch was joined to `5196b9014aee` in a scratch copy. Four test files clashed and were joined by hand (`fakeAuth.js`, `fakeFirestore.js`, `fixture.js`, `vite.config.mjs`, all in `tests/browser/teacherWorkflow/`). That copy was not kept. The branch's own administrator journey passed. Its other journey reported errors on five screens: math fonts refused because of how the scratch copy was set up, and one call the made-up school does not answer (My Math Path, which the script leaves out).

## Not tried

- The live site, its settings and its data.
- Google sign-in, and a real second district.
- The rules tests, the integration tests and the nightly checks. They were read, not run.
- The guides with a real teacher, coordinator or administrator.
- Any statement of law. None is made as fact; each is marked for a lawyer.

## Older pages that no longer match `main`

Not changed here, because they belong to other lanes.

- `docs/commercial/data-map.md:156` says former teachers can read mastery records. The rule has changed.
- `docs/commercial/subprocessors-and-data-flows.md` says Google's AI is in use and that Google Analytics has an id. The first is off; the second was removed.
- `docs/security/security-overview.md` says district labels are switched off. They are on.
- `docs/commercial/2026-12-11-site-claims-ledger.md`, row P5, says no sign-in carries a district. New sign-ins now do.
