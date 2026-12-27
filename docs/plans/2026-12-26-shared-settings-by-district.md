# The shared settings documents, one district's

**Date:** 2026-12-26. **What this is:** the rule that closes the last collection of a district's that the promoted rules left open with the district switch on, what the screens read there, and what must be in place before a second district's people sign in. **Changes nothing on a screen today:** the switch is off, and with it off every decision on these seven documents is the one made before. One thing opens whatever the switch says: a district's own copy, which no screen reads or saves while `OWN_SETTINGS` is off, to that district's own people.

**Reads with:** [the rules promotion on December's main](2026-12-26-rules-promotion-on-december-main.md), [a district's own settings](2026-12-10-district-settings-per-district-design.md), [the January switch order](2026-12-14-january-switch-order.md).

## The safe order

Each step waits for the one before it. On `main` nothing here is on except the server's dual write; release R2 is step 1.

1. **Release R2, then the labels.** `issueDistrictClaim` and `requestDistrictFromAccount` on: each sign-in is given its district, and the server works for the district of whoever asks. Then the existing accounts are labelled (readiness line 6).
2. **R3 released** (`BROWSER_CARRIES_DISTRICT`): the screens know whose district the person is.
3. **The rules released, with their switch still off.** They open a district's own copy to its own people. On this branch R2 is already joined, so steps 1 and 3 go out in one release: rolling one back rolls back the other, and R2's checks before release (readiness lines 14 and 19) hold back the rules too. The rules must be out before step 4: a save of both is refused whole where one half is refused.
4. **`OWN_SETTINGS` to `saveBoth`, released.** The first district reads the shared documents as today and saves both. Wait a full school day, so that no page opened before the release is still saving the shared one alone.
5. **The one-time copy** (`scripts/copy-district-settings.mjs`): it copies, then compares. It must say "Nothing differs", then again the next day. Readiness line 4 then says READY.
6. **`OWN_SETTINGS` to `readOwn`, and `readDistrictSettings` on, released together.** The screens and the server read the first district's own copy. Both documents are still saved, so turning either back loses nothing. Compare again after this step and once more just before step 8, "Nothing differs" both times: until the rules' switch is on, a teacher whose sign-in carries no district still saves the shared document alone, and the others would not see that save.
7. **R4 released** (`QUERIES_ASK_BY_DISTRICT`), after the backfill says every record carries a district and the indexes are built. An empty label counts as none.
8. **The rules' switch on**, naming the district the shared documents belong to (`scripts/set-district-rules-flag.mjs`). It waits for readiness line 3, and that line stays NOT READY while a second district is suspended or ended and has records. So the switch goes on **before any demo record is written**: a demo that is written and then ended would hold it back.
9. **`claimRequired`, then `knownDistrictsFromRecords`, on.** From the second one a class with no district, or a student in no class, is refused: readiness lines 3, 12 and 19 say READY first.
10. **The demo's record, then its own seven documents, then its people's first sign-in.** Never its record before step 8. With no documents of its own it shows the built-in ones.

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

## A class with no district, or an empty one

R2's rule: while one district is known, such a class is that district's. Checked here, with R2 joined (27 December):

- **Its people sign in with the first district,** so they read the first district's settings: the shared documents, or its own copy in `readOwn`. A teacher saves both, as any other teacher of the district.
- **The server** gives a record with no district, `null` or an empty text the first district's settings.
- **The rules, switch absent or off:** nobody who reads or saves today is refused. A record with no label is decided as one with it. An empty text is now read as no label too: before, once the screens send their district (R3), a whole save over such a record would have been refused.
- **The rules, switch on:** such a record is closed to everybody. That is why the switch waits for readiness line 3, which counts both.

Held by `tests/rules/districtEmptyLabel.test.mjs`, `tests/rules/districtUnlabelledRecords.test.mjs` and `tests/platform/sharedSettingsStep3.test.mjs`.

## Which screens read them

Every browser read and save goes through `src/platform/district/districtSettings.js`. The table is today's, with `OWN_SETTINGS` off: always the shared document. With it on, see the next section.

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

All seven are also saved from a browser, and only from a browser: no server code writes any of them. (With `OWN_CLASS_CHOICES` on, the server saves three of them: see below.)

So a second district's people would not see an error. They would see the built-in bell schedule, and the closing times worked out from it. That is why the next section comes before a second district's first sign-in, and not after.

**A demo district is another district.** With the switch on its teachers can no longer change the first district's settings, and its screens no longer show them: they show the built-in ones until it has its own (step 10 above). **Decided** (the integrator, 27 December): another district is refused, reads too, and the switch is not turned off to show a demo. Both pieces that need are built, and come before the demo's record.

## The screens read and save a district's own copy

`OWN_SETTINGS` in `src/platform/district/ownSettingsSwitch.js`, **off as shipped**. Off, the build has none of it, and every request is today's.

| | `off` | `saveBoth` | `readOwn` |
| --- | --- | --- | --- |
| The first district reads | the shared document | the shared document | its own copy; the shared one while it has none |
| The first district saves | the shared document | both, or neither | both, or neither |
| Any other district reads | the shared document | its own copy; the built-in settings while it has none | the same |
| Any other district saves | the shared document | its own copy alone | the same |

"The first district" is the one the shared documents belong to. A sign-in with no district is asked as today, in every position. `serverGrading` is the platform's and never moves.

- **The live bell schedule** moves from the shared document to the district's own the moment the copy is made, with no reload.
- **It needs R3 on.** A test fails if this switch leaves `off` while `BROWSER_CARRIES_DISTRICT` is off.
- **What it adds to a first load**, measured with R3 and R4 on, compressed:

| | Student's home | Teacher's home |
| --- | --- | --- |
| Before this change, all off | 650.6 KB | 766.3 KB |
| As shipped, all off | 650.6 KB | 766.3 KB |
| R3 and R4 on, this off | 651.1 KB | 766.9 KB |
| R3 and R4 on, `saveBoth` | 651.8 KB | 767.6 KB |
| R3 and R4 on, `readOwn` | 651.8 KB | 767.5 KB |

**On the server** (`readDistrictSettings`, off): the fall-back to the shared document now serves the first district alone. Any other district with no copy gets the built-in values, and its own saves go to its own copy alone.

**Readiness line 4** says READY only when the copies are equal and both the server and the screens save both. It compares nothing for another district once both read own copies: that district's settings are not a copy of anything.

Held by `tests/platform/ownSettings.test.mjs`, `tests/rules/ownSettingsThroughRules.test.mjs` (the screens' own code through the real rules), `tests/platform/sharedSettingsStep3.test.mjs` and `tests/integration/districtSettingsRead/`.

**Run in the real app once, by hand:** this branch merged with the R3 and R4 branch in a throwaway copy, its district journey with students, a teacher and the root administrator. In `saveBoth` and in `readOwn`, with the rules' switch absent and on: 74 of 74 checks each, nothing refused, and after the teacher's save the two bell schedules are equal. The journey cannot be kept here before the two branches meet, because no sign-in here carries a district.

### With a class's own choices saved by the server (`OWN_CLASS_CHOICES`, off)

The teacher settings lane (`claude/lane-teacher-settings-step-1`) makes the server save `classPacing`, `weeklyPathGoals` and `skillOverrides`, one class at a time. Agreed between the two lanes, 27 December:

- **Where the server saves is decided in one place,** `sharedSettingsDocs`: for the first district the shared document and its own copy, each changed from what it holds, both or neither; for any other district its own copy alone. The screens still read as the table above says, and still save the other four themselves.
- **This branch merges first,** and theirs is cut again on it. The two switches may go on in either order, and `OWN_CLASS_CHOICES` is best on before a second district's first sign-in. `dualWriteDistrictSettings` stays on throughout. `readDistrictSettings` and `requestDistrictFromAccount` are on before that first sign-in (steps 6 and 1): the server treats another district's copy as its only place only while it reads the copies.
- **Their part of the rules goes last,** once no open page is older than their switch, and is cut on these rules. Reading keeps all seven names; a teacher's browser may then save only the other four, in both places.

### The words when a read fails

Today a failed read is silent, and the built-in bell times look like the school's. While `OWN_SETTINGS` is on, a teacher is told once, in a notice that stays until it is closed:

> **Your school's settings could not be read**
> The bell times, marking periods and class settings on this screen may not be your school's. Reload the page. Do not save any of them until you see your own again.

**Decided** (the owner, 27 December): these words, as they stand (Q611), and a student is told nothing, as today (Q612).

### After it

When the first district has read its own copy everywhere for a release, the shared seven can be closed to every browser without a release of the rules: the switch's document stops naming a district. The screens must stop saving the shared one first.

## For the R3 and R4 branch

`tests/browser/realRules/districtSwitchesJourney.mjs` there turns the switch on by writing `{ enforced: true }` alone, and reads the draft rules file, which the promotion removes. When the branches meet, whichever is second makes these changes:

- `firestore.rules` for both of the journey's sets of rules, and `sharedSettingsDistrict` with the district's id beside `enforced: true`; without it its people see the built-in settings;
- in `tests/browser/realRules/vite.config.mjs`, keep both branches' `define` lines: `...ownSettingsConstants(...)` first, then the two switches;
- in `scripts/lib/districtReadiness.mjs`, `facts.switches.browser` holds every browser switch: theirs and `OWN_SETTINGS`;
- `REAL_RULES_OWN_SETTINGS=saveBoth` or `readOwn` runs the journey in that position.
