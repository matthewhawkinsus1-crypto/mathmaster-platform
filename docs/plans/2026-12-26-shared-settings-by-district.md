# The shared settings documents, one district's

**Date:** 2026-12-26. **What this is:** the rule that closes the last collection of a district's that the promoted rules left open with the district switch on, what the screens read there, and what must be in place before a second district's people sign in. **The rules' switch is off,** and with it off every decision on these seven documents is the one made before. One thing opens whatever the switch says: a district's own copy, to that district's own people.

**Reads with:** [the rules promotion on December's main](2026-12-26-rules-promotion-on-december-main.md), [a district's own settings](2026-12-10-district-settings-per-district-design.md), [the January switch order](2026-12-14-january-switch-order.md).

## The safe order

Each step waits for the one before it, and none waits for a date (the owner, 27 December). Steps 4 and 8 are the two settings releases (the integrator's order, 28 December). **Both come before the demo's record:** the copy tool refuses once a second district has a record.

1. **R2, then the labels.** `issueDistrictClaim` and `requestDistrictFromAccount` on; the existing accounts labelled.
2. **R3, with these rules, their switch still off.** The screens know whose district a person is, and the rules let a district's own people save its own copy. Without both, a save of two documents is refused whole.
3. **R4** (`QUERIES_ASK_BY_DISTRICT`), after every record carries a district and the indexes are built. An empty label counts as none. The settings do not need R4, nor R4 them: if its count holds R4 back, step 4 may go first, and the two are then joined again.
4. **First settings release:** `OWN_SETTINGS` `saveBoth`. Everybody reads the shared documents as before, and each save goes to both.
5. **The accounts still without a label (readiness line 6, with its mend: an account with no record is NOT READY), then the copy** (`scripts/copy-district-settings.mjs`), then the checks below. The first district's own record exists and is active: the tool refuses without it.
6. **The rules' switch on,** naming the district the shared documents belong to (`scripts/set-district-rules-flag.mjs`). It waits for readiness line 3, and that line stays NOT READY while a second district is suspended or ended and has records. So the switch goes on **before any demo record is written**.
7. **R6, R5, R7, then the set "before a second district"** (code only). From R7 a class with no district, or a student in no class, is refused: readiness lines 3, 12 and 19 say READY first.
8. **Second settings release:** `OWN_SETTINGS` `readOwn` and `readDistrictSettings` on, together. Just before it, conditions 4 to 6 below are met again. The screens and the server read the first district's own copy; both are still saved.
9. **The last compare,** "Nothing differs". After the next step the tool still compares, and no longer copies.
10. **The demo's record, then its own seven documents, then its people's first sign-in.** With no documents of its own it shows the built-in ones.

**From step 5 to step 8** everybody, the server included, goes on reading the shared documents. If a copy falls behind, nobody sees anything wrong; readiness line 4 says NOT READY, and the copy is made again.

### What must be true between the two settings releases

This replaces "wait a full school day". That day was for one thing: a page opened before the first release saves the shared document alone. All of it can be met in one day of the break.

1. `/mathmaster-build.json` on the live site names the first release's commit.
2. Every teacher has reloaded, or has no page open. **No tool can show this.** The app offers a reload within 15 minutes to a page that is open and online, and does not force it. So each teacher is asked.
3. Readiness line 6 is READY for staff, and an hour has passed since the last account was labelled. A teacher with no label saves the shared document alone.
4. The copy has run after 1 to 3, and its dry run then says "Nothing differs."
5. The made-up class is walked by a teacher: its pacing, its weekly goal and one skill override are changed, and the course settings are saved as they stand (that save writes its time, so it shows). The dry run again says "Nothing differs.", and those four hashes have changed. A document the dry run listed as "no source" was never stored (that is all the words mean): its first save makes it in both places, and it goes from "no source" to equal. On 28 December that was so for the pacing and the weekly goals. All seven documents go through the same one function; the other three are held by the tests.
6. An hour after that the dry run still says "Nothing differs.", and the functions' log has no new error.

**If the dry run says something differs before the second release:** a page older than the first release saved. The copy is run again with `--overwrite`, and the hour in 6 starts again. The tool's words say the district's copy is newer; here it is not, because nobody reads it yet and every save reaches the shared document. The first copy after step 4 may need `--overwrite` for the same reason, if a copy was made before.

**A teacher who saves between the copy and the second release:** on a page opened since the first release, both documents are saved in one step, both or neither. They stay equal, everybody sees the change at once, and the second release changes nothing for that teacher. On an older page only the shared document is saved: everybody still sees it, the dry run names it, and the copy is run again.

**A teacher who saves on such an older page after the second release:** the save reaches the shared document, which nobody reads any more. The others do not see it, nor does the teacher after a reload. The dry run names it, and the copy with `--overwrite` brings it back, unless somebody has saved the same document since: then the later save stands in both, and nothing shows that the older one was lost. That is why condition 2 matters. Run the dry run right after the second release, an hour later, and before step 10.

**Turning back:** the second release back to the first loses nothing. **While the server reads the copies, the screens never go back past the first settings release.** An older build of the screens saves the shared documents alone, and the server would go on with the settings as they were; no test can see that. So the server's reading (`readDistrictSettings`) goes off first, or in the same step, and only then the screens. The first release back to R4 loses nothing either, but the copies then fall behind: the copy is made again after it returns.

### What is already done

- **The release of 27 December (R1) is not one of the two.** `dualWriteDistrictSettings` is the server's half. The server saves three status documents to both places; it saves none of the seven, which only the screens save, and they save the shared ones alone until step 4.
- **A copy made before step 4 does no harm and does not count.** The next save of any of the seven leaves it behind. The copy that counts is step 5.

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

Every browser read and save goes through `src/platform/district/districtSettings.js`. The table is for `OWN_SETTINGS` off: always the shared document. With it on, see the next section.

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

`OWN_SETTINGS` in `src/platform/district/ownSettingsSwitch.js`, **`readOwn` as shipped** since the second settings release (`saveBoth` in the first). Off, the build has none of it, and every request is the one made before.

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
| R3 and R4 on, `saveBoth`, on R4 (28 December) | 651.8 KB | 769.6 KB |
| R3 and R4 on, `readOwn`, on R4 (28 December) | 651.8 KB | 769.7 KB |

**On the server** (`readDistrictSettings`, on since the second settings release): the fall-back to the shared document now serves the first district alone. Any other district with no copy gets the built-in values, and its own saves go to its own copy alone.

**Readiness line 4** says READY only when the copies are equal and both the server and the screens save both. It compares nothing for another district once both read own copies: that district's settings are not a copy of anything.

Held by `tests/platform/ownSettings.test.mjs`, `tests/rules/ownSettingsThroughRules.test.mjs` (the screens' own code through the real rules), `tests/platform/sharedSettingsStep3.test.mjs` and `tests/integration/districtSettingsRead/`.

**In the real app:** `npm run test:district-switches-browser:emulator` runs the position the build ships, with the rules' switch off and on; `REAL_RULES_OWN_SETTINGS=saveBoth` runs the first release's. Students, a teacher and the root administrator: 74 of 74 checks in each, nothing refused, and after the teacher's save the two bell schedules are equal.

**The server, second release against first** (`tests/platform/helpers/wrappedFunctionsProof.mjs`): 5,299 made-up requests and job runs give the same answer, database, log and outside calls, 1,329 of them over a database with the district's own copies. The other 15 are sign-ins naming a district the platform does not have: now refused, with nothing written. A document nobody has ever stored has no copy, and each read of it adds one line of information to the log (`sharedSettingsFallback`). That line is not an error.

### With a class's own choices saved by the server (`OWN_CLASS_CHOICES`, off)

The teacher settings lane (`claude/lane-teacher-settings-step-1`) makes the server save `classPacing`, `weeklyPathGoals` and `skillOverrides`, one class at a time. Agreed between the two lanes, 27 December:

- **Where the server saves is decided in one place,** `sharedSettingsDocs`: for the first district the shared document and its own copy, each changed from what it holds, both or neither; for any other district its own copy alone. The screens still read as the table above says, and still save the other four themselves.
- **This branch merges first,** and theirs is cut again on it. The two switches may go on in either order, and `OWN_CLASS_CHOICES` is best on before a second district's first sign-in. `dualWriteDistrictSettings` stays on throughout. `readDistrictSettings` and `requestDistrictFromAccount` are on before that first sign-in (steps 8 and 1): the server treats another district's copy as its only place only while it reads the copies.
- **Their part of the rules goes last,** once no open page is older than their switch, and is cut on these rules. Reading keeps all seven names; a teacher's browser may then save only the other four, in both places.

### The words when a read fails

Today a failed read is silent, and the built-in bell times look like the school's. While `OWN_SETTINGS` is on, a teacher is told once, in a notice that stays until it is closed:

> **Your school's settings could not be read**
> The bell times, marking periods and class settings on this screen may not be your school's. Reload the page. Do not save any of them until you see your own again.

**Decided** (the owner, 27 December): these words, as they stand (Q611), and a student is told nothing, as today (Q612).

### After it

When the first district has read its own copy everywhere for a release, the shared seven can be closed to every browser without a release of the rules: the switch's document stops naming a district. The screens must stop saving the shared one first.

## For the R3 and R4 branch

Done: the branches have met, and the journey is in `tests/browser/realRules/districtSwitchesJourney.mjs`.
