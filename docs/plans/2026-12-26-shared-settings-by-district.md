# The shared settings documents, one district's

**Date:** 2026-12-26. **What this is:** the rule that closes the last collection of a district's that the promoted rules left open with the district switch on, what the screens read there, and what must be in place before a second district's people sign in. **Changes nothing on a screen today:** the switch is off, and with it off every decision on these seven documents is the one made before. One thing opens whatever the switch says: a district's own copy, which no screen reads or saves yet, to that district's own people.

**Reads with:** [the rules promotion on December's main](2026-12-26-rules-promotion-on-december-main.md), [a district's own settings](2026-12-10-district-settings-per-district-design.md), [the January switch order](2026-12-14-january-switch-order.md).

## What the rule does

Seven documents at `settings/{name}` are one district's: `classSchedule`, `gradingPeriods`, `courseProfiles`, `assignmentFolders`, `classPacing`, `weeklyPathGoals`, `skillOverrides`. The switch's own document, `platformFlags/districtTenancy`, now also says whose they are, in one field, `sharedSettingsDistrict`.

| | The district named | Any other district, or a sign-in with no district |
| --- | --- | --- |
| Switch on: the seven | read by its people, saved by its teachers, as before | every read, list, live read, save and delete refused, the root administrator's included |
| Switch on: `serverGrading`, the platform's | read | read |
| Switch on, no district named | the seven refused | the seven refused |
| Switch absent or off | as before | as before |

- **Under the same switch.** No second switch. A check reads the document the switch already reads, so no request reads one more document.
- **Whose they are is never guessed.** The tool that turns the switch on (`scripts/set-district-rules-flag.mjs`) writes the name in the same write. With one district record it is that district. With more than one it must be typed out (`--shared-settings-district <id>`), and it must be a district with a record; otherwise the tool writes nothing. Turning back restores the document as it was.
- **A document that is on neither list** is refused to another district too.
- **A district's own copy, `districts/{id}/settings/{name}`, is its own people's** (27 December, `tests/rules/districtOwnSettings.test.mjs`): the seven names only, read one at a time by whoever is signed in with that district, saved by its teachers, the same people as for the shared ones. Refused to every other district and to a sign-in with no district. It does not ask the switch, so turning the switch back does not take it from screens that read it. `policy` and the `status` documents stay the server's.

Held by `tests/rules/sharedSettingsByDistrict.test.mjs` and the two isolation tables: with the switch on, 39 cells of `settings` move, every one a district B cell from allowed to refused. Today's table has no difference.

## Which screens read them

Every browser read goes through `src/platform/district/districtSettings.js`, and always at the shared path.

| Document | Read by | Who | If the read is refused |
| --- | --- | --- | --- |
| `classSchedule` | `src/App.jsx`, at sign-in and live | student and teacher | the built-in schedule, with nothing said on the screen |
| `classSchedule` | `classSettingsControls.js`, before a save | teacher | "Could not save the A/B schedule" |
| `gradingPeriods` | `src/App.jsx` | student and teacher | one built-in marking period, nothing said |
| `gradingPeriods` | `PointsAndPasses.jsx` | teacher | says it could not be read |
| `courseProfiles` | `src/App.jsx` | student and teacher | built-in course settings, nothing said |
| `assignmentFolders` | `src/App.jsx` | teacher | no folders, nothing said |
| `classPacing`, `skillOverrides`, `weeklyPathGoals` | `src/App.jsx`, through `pathStore.js`, in one step | student and teacher | all three stay at their defaults, nothing said |
| `weeklyPathGoals` | `MyMathPathApp.jsx`, through `pathStore.js` | the student, and a teacher's view | the default week, nothing said |
| `serverGrading` | `responseDetailStore.js` | teacher | not refused: it is the platform's |

All seven are also saved from a browser, and only from a browser: no server code writes any of them.

So a second district's people would not see an error. They would see the built-in bell schedule, and the closing times worked out from it. That is why the next section comes before a second district's first sign-in, and not after.

**A demo district is another district.** With the switch on its teachers can no longer change the first district's settings, and its screens no longer show them: they show the built-in ones until pieces 2, 3 and 5 below are in place. **Decided** (the integrator, 27 December): another district is refused, reads too, and the switch is not turned off to show a demo. Pieces 2 and 3 below come before the demo's record.

## What must come first

**For the first district alone, before the switch goes on:** nothing new. Its accounts carry their district already (readiness line 6), and the tool names it.

**Before any second district's people sign in,** in this order:

1. **The sign-ins carry the district** (`issueDistrictClaim`, and the existing accounts labelled). R3 (`claude/lane-district-r3-r4-join`) turns on the browser half: new records carry the district. **R3 does not touch these documents.** It changes neither `districtSettings.js` nor any of the reads above.
2. **The rule that opens a district's own copy to its own people:** `districts/{id}/settings/{name}`, the seven names only, read by its signed-in people, saved by its teachers, only while the sign-in's district is the one in the path. **Built** (27 December).
3. **The browser's half of the move,** not built: read the district's own copy; for the district the shared documents belong to, and for no other, fall back to the shared one; save to both in one batch for that district, and to its own copy alone for any other. A second district's save must not name the shared document: a batch holding one refused write is refused whole.
4. **The first district's copy** (`scripts/copy-district-settings.mjs`), after step 3 is released, so that a teacher's save after the copy reaches both.
5. **The second district's own seven documents,** written before its people sign in. With none, its screens show the built-in values.
6. **`readDistrictSettings` on,** with `dualWriteDistrictSettings` (on already) and `requestDistrictFromAccount`. It moves the **server's** reads only: grading times, late passes, the exam window. Two things about it as it stands:
   - It must not go on before step 3. `dualWriteDistrictSettings` covers what the server writes, and the server writes none of the seven, so a copy made earlier goes out of date at the next save from a screen, and the server would then grade by the old one. Readiness line 4 says READY when the copies are equal and the dual write is on; it does not know this.
   - A district with no copy is given the shared document. For a second district that is the first district's bell schedule. The fall-back should serve only the district the shared documents belong to.
7. **A read that is refused should say so.** The five reads above that stay silent would then show the one failure a person cannot see today.

When step 3 has been out for a release, and the first district reads its own copy everywhere, the shared seven can be closed to every browser without a release of the rules: the switch's document stops naming a district.

## For the R3 and R4 branch

`tests/browser/realRules/districtSwitchesJourney.mjs` there turns the switch on by writing `{ enforced: true }` alone, and reads the draft rules file, which the promotion removes. When the branches meet, the journey needs `firestore.rules` and `sharedSettingsDistrict` with the district's id, or its people see the built-in settings.
