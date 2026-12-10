# District plug-ins: one platform, customised per district

MathMaster is one program. A district never gets its own copy of the code. It
gets a **profile**, and the same program reads it.

- What exists today, with file and line: `docs/plans/2026-12-08-district-plugin-inventory.md`
- Keeping districts' data apart (not built): `docs/plans/2026-12-07-district-tenancy-design.md`

## The three layers

| Layer | What it is | Where it lives |
| --- | --- | --- |
| **Core** | Lessons, practice, My Math Path, secure tests, the grader, Live Challenge, teacher tools. The same for every district; an improvement reaches everyone. | Everywhere else in the code. Not in the profile. |
| **Connectors** | One **slot** per kind of outside system. A district's profile names the implementation that fills each slot. | Slot contracts and the registry: `functions/shared/districtConnectors.mjs`. Implementations: `functions/shared/districtConnectorCatalog.mjs`. |
| **Settings and feature switches** | Policy values with a platform default, and on/off switches for optional features. A district stores only what it overrides. | `functions/shared/districtProfile.mjs` (schema, defaults, validation, resolver). |

District facts (a name, an address, a code table) live in **one file**:
`functions/shared/districtProfileData.mjs`. When tenancy is built they move to
`districts/{districtId}` in Firestore, with the same shape, and only the
resolver changes.

## The hard rule

**No district name, domain or id in program logic.** Core code asks for "this
district's gradebook" or "is the discipline tracker on"; it never asks which
district this is and never names a vendor to decide something.

`tests/platform/districtNameGuard.test.mjs` enforces it. It also fails on a
comparison against a district id (`districtId === '…'`) and on any program
file other than the profile module importing the raw data. The places that
named the district before the rule existed are an allowlist pinned at a count
that may only go down.

## The slots

| Slot | Profile field | Implementations today |
| --- | --- | --- |
| `identity` | `identity.provider` (+ `pinSignInEnabled`) | `google`, `id-pin`, `none` |
| `rostering` | `rostering.source` | `manual`, `roster-file` (reads a roster from files and reports what would change; it writes nothing), `none` |
| `gradebook` | `gradebook.adapter` | `frontline-teams`, `csv-export` (grade files a person carries), `none` |
| `messaging` | `messaging.adapter` | `schoolstatus`, `none` |
| `lms` | `lms.adapter` | `google-classroom`, `none` |
| `lockdown` | `lockdown.adapter` | `none` (secure tests use MathMaster's own secure session, which is core) |

Every slot accepts `none`: the district has no such system. `none` is a real
implementation built from the slot's contract. It can do nothing, supports no
feature, and each of its operations returns an empty answer rather than
throwing, so a scheduled job that meets a district without the system does
nothing instead of failing.

Everything else fails closed. An unknown slot, a connector nobody registered,
a connector that does not meet its slot's contract, a second registration of
the same id, an unknown setting or switch: each throws. Nothing falls back to
another vendor or another district.

## Using it in code

```js
// Shared code (Cloud Functions or browser)
import { resolveDistrictProfile, districtFeatureOn, districtSetting } from '…/functions/shared/districtProfile.mjs';
import { districtConnector, districtFeatureAvailable } from '…/functions/shared/districtConnectorCatalog.mjs';

districtConnector('gradebook').operations.attendanceCodes();   // this district's code table; {} with none
districtConnector('gradebook').operations.gradeFile(rows);     // one file of final grades; null with none
districtConnector('gradebook').capabilities.gradePassback;     // MathMaster writes the grades in itself; false with none
districtConnector('gradebook').capabilities.gradeFiles;        // MathMaster makes grade files for a person to carry
districtFeatureAvailable('gradebookSync');                      // switch on AND the connector can carry it
districtSetting('timeZone');

// A screen (browser): list it in DISTRICT_SCREENS, then ask before drawing
import { districtScreenOn } from '…/src/platform/district/districtProfile.js';
{districtScreenOn('teacher.gradeTransfer.sync') && <TeamsSyncPanel … />}
```

The browser's screen gates read the switches alone
(`functions/shared/districtFeatures.mjs`), not the full profile: the
teacher's first load imports them, and the profile's merge and validation
would add about 2 KB gzip to it (`scripts/check-first-load-budget.mjs`). A
test holds the two equal.

A function that needs a district fact takes it as a **parameter with the
profile as its default**, so tests can pass another district's:

```js
export const districtTeamsCapabilities = (gradebook = resolveDistrictProfile().gradebook) => …
```

Today `resolveDistrictProfile()` with no argument returns the one current
district. After tenancy, callers pass `{ districtId }` from the signed-in
user's claim; an id with no profile throws.

## How to add…

### …a district

1. Add an entry to `DISTRICT_PROFILE_DATA` in `functions/shared/districtProfileData.mjs`, keyed by its id (lowercase letters, digits, hyphens; permanent once records carry it). Give **only** what differs from `PLATFORM_DEFAULT_PROFILE`: which connector fills each slot, that connector's facts (address, what it accepts, codes), setting overrides, and the switches that are on.
2. Run `node --test tests/platform/districtProfile.test.mjs tests/platform/districtConnectors.test.mjs`. They validate every checked-in profile against the schema and the registered connectors, and fail if a value repeats a platform default.
3. If the district uses a system no connector exists for, that is a new connector (below), not a branch in an existing one.
4. **Until tenancy is built this does not make a second district usable**: every record still belongs to the current one. It lets you write and validate the profile ahead of time.

No secrets in a profile. An API key or client secret goes in Secret Manager and the profile holds its name.

### …a connector (a new vendor for an existing slot)

1. Write the vendor's code in its own modules (as `teamsSync*.mjs` are for TEAMS). A vendor's name belongs there; a district's never does.
2. In `districtConnectorCatalog.mjs`, add an object with `slot`, `id`, `label`, every capability the slot's contract lists, every operation it lists, `supports` (the feature switches it can carry), `entryPoints` (the callables, modules and extensions it wraps) and, if its profile section has rules, `sectionProblems(section)`. Add it to `BUILT_IN_CONNECTORS`. A feature may be listed in `supports` only if the connector has the capability the slot ties it to (the slot's `needs`): a connector that reads nothing back cannot carry "students see their gradebook average".
3. Whatever differs between two districts on the same vendor goes in the district's profile section and reaches the connector as its `section` argument. If you are about to write `if (district …)` inside a connector, that value belongs in the section. For a gradebook, "what this district's gradebook accepts" is `gradebook.capabilities`: core never reads inside it, and each connector says what may be there (TEAMS: provisional scores, cleared cells, extra credit; the file export: the file's layout).
4. Tests: registration succeeds, `districtProblems` is empty for a profile that uses it, and each operation does what the contract says. `tests/platform/districtConnectors.test.mjs` already checks that every callable and module a connector names exists.

### …a slot (a new kind of outside system)

Rare. Add it to `DISTRICT_SLOTS` and `PLATFORM_DEFAULT_PROFILE` (default `none`) in `districtProfile.mjs`, and its contract to `CONNECTOR_SLOTS` in `districtConnectors.mjs`: its version, the capability flags, each operation with what `none` answers, and for each feature that depends on the slot the capability it rides on (`needs`). Keep the contract to what core code actually calls, and to what every implementation can answer in the same shape; it changes when a second implementation shows what is common. The gradebook contract is at version 2 for that reason: the second connector showed that one operation was a single vendor's (`docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`, section 2). A change to a contract raises its version.

### …a setting

1. Add it to `PLATFORM_DEFAULT_PROFILE.settings` with the value the platform uses **today** as its default, and a check in `districtProfileProblems`.
2. Add a line to the "each setting default is the value the platform uses today" test, tying the default to the existing constant.
3. Replace the constant's readers with `districtSetting('name')` (as a parameter default where the function is pure). Because the default equals the old constant, this changes nothing for any district that has not overridden it.
4. An override goes in that district's `settings` in the data file.

A setting is a value. If districts need different *behaviour*, not a different number, it is a connector or a feature.

### …a feature switch

1. Add it to `DISTRICT_FEATURES` in `districtProfile.mjs` with `requires` (the slot it needs, or `null`) and a label. It is off for every district until one turns it on.
2. If it needs a slot, say in that slot's `needs` (`districtConnectors.mjs`) which capability it rides on, and add it to `supports` on each connector that can carry it. Registration refuses a feature the slot has not tied to a capability.
3. For each screen, tab or bridge that exists only with the feature: add an id to `DISTRICT_SCREENS` in `src/platform/district/districtProfile.js` and gate the draw or install on `districtScreenOn('that.id')`. Gate at the single place the screen is mounted. **If only screens that are fetched later ask about the switch** (the lesson builder, Preflight, an editor), do not add it there: that file is in a teacher's first load, which has no room. Add the switch and the screen to `src/platform/district/districtLaterScreens.js` and ask `laterScreenOn('that.id')` (its header says how it stays out of the first load; `aiAssist` is the example).
4. Gate the server too: a callable for a feature a district does not have should refuse. (Phase 1 gates screens only; see the inventory, section 9.)
5. Turn it on in the profiles of the districts that have it.

Rollout switches for core (`platformFlags/*`) are a different thing: they are platform-wide and temporary. A district feature switch is per district and permanent.

## Triage: a district asks for something

Ask these in order. The first "yes" decides.

1. **Would other districts benefit?** → **Core.** Build it for everyone. If it needs proving first, put it behind a feature switch, turn it on for the asking district as a pilot, then turn it on for all and delete the switch.
2. **Is it because they use a different outside system** (another SIS, SSO, messaging tool, LMS)? → **Connector.** A new implementation of an existing slot. Core code does not change.
3. **Is it a difference in policy** (grading scale, late rule, attendance codes, calendar, wording)? → **Setting.** A new setting with today's behaviour as the platform default; the district overrides it.
4. **None of the above: it is theirs alone.** → **Paid custom work, still built as a setting or a connector**, never as a branch on the district. If it cannot be expressed as one of the two, it is a feature behind a switch that only they have on. The price covers building it the plug-in way.

What is never the answer: a copy of the platform for one district, a branch named after a district, or `if (district is X)`.

## What phase 1 did and did not do

Done: the profile, the registry with today's six connectors wrapped, TEAMS capabilities and attendance codes read from the profile, six district-only screens and bridges behind switches (all on for the current district), and the guard.

Not done: tenancy; server-side refusal when a feature is off; settings read from the profile; the sign-in, Google Classroom and student gradebook screens; building the browser extensions from the profile. The inventory lists each with what it would take.

## Since phase 1

- **The server refuses a switched-off feature** (`functions/shared/districtFeatureGate.mjs`, `requireDistrictFeature`). A feature that is core with one district-bound part gates that part: "Message a family" is for every district, and only its text channel is behind `familyMessaging`.
- **The new teacher view is built from the switches** (`src/platform/teacher/nextView/teacherPlaces.js`): a tab or place names the feature it needs, and a district without it has no tab, no Find result and no card. Ask `hasScreen(tab, view)` for a link to such a screen, `districtSwitchOn(feature)` for anything that is not a place.
- **A district's words** (`shortName`, `gradebook.name`, `settings.termName`, `settings.passingScore`) are in its profile; the new view reads them through `districtWords.js`, which is fetched with the new view and never in a first load.
- **A district id is a label.** Nothing reads meaning out of one; the name guard fails on code that takes one apart.
- **A district's record** (`functions/shared/districtRecord.mjs`) is the shape a profile takes in the database: the platform's part and the district's settings, two documents. Nothing reads or writes one yet.
- **AI assistance is a switch** (`aiAssist`, needs no slot). Off, the three callables that send a teacher's request to an outside AI service refuse, and the lesson builder, Preflight and the question editor do not offer MathMaster's own build or repair; copying a request for a tool of the teacher's own stays.
- **The discipline tracker's form is the district's, and optional** (`settings.disciplineForm`, decision D5): the Google Form's id, its questions' entry ids, its checkboxes and period answers are in the district's profile, and every function that fills the form in is handed it. With none (the platform default) the tracker records and messages families and posts nowhere: a run reads and writes nothing, a new tap is recorded with form state `none`, and the screen and the principal's report say nothing about a form.
- **A refusal says it is the district's switch.** `requireDistrictFeature` refuses with the details `{ districtFeatureOff: '<switch>' }`. A screen whose feature a district does not have can draw without it instead of reporting a failure, and needs no copy of the switches to do so (`src/services/districtFeatureRefusal.js`). The student's Grades screen does: in a district without `studentGradebookView` it is MathMaster's own grades alone, with no card, no "did not load" and no gradebook's name.
- **Google Classroom is a connector in fact** (decision D3): everything MathMaster does with a district's LMS is behind the switch `lmsSync`, which needs the `lms` slot filled. Off (and it cannot be on with `lms: none`): 32 callables and scheduled jobs refuse or do nothing, Setup has no tab for it in either teacher view, the workspace does not mount the screen, an assignment has no Classroom action and a save publishes nowhere, Preflight previews no posts, and the weekly Path grades have no Classroom footer. What is left: `docs/handoffs/lanes/district-switches.md`.
- **A screen named in `src/app/lazyScreens.js` must not start importing the district gate.** That file is in a student's first load and lists what each later screen needs; a new import in one of them changes the list. Such a screen is told by the teacher's workspace instead (a prop), which is a teacher's alone.
- **"Message a family" reads the district profile** (`functions/shared/familyOutreachDistrict.mjs` `outreachChoicesFromDistrict`): the time zone, the passing grade, what a family is told the gradebook is (`settings.familyGradebookName`) and the text channel with its messaging system's name come from the district's profile and its messaging connector. The outreach table keeps only what the district profile does not describe (lengths, purposes, the email compose window).
- **Texas in logic is counted** (`tests/platform/texasLogicGuard.test.mjs`, decision Q10): the places the program decides something by TEKS, STAAR, CCMR or TSIA are pinned per file and may only go down. The test's header says how to move one out.
- Every open question and its answer: `docs/plans/2026-12-09-district-platform-decisions.md`. Where this is going: `docs/plans/2026-12-09-district-platform-strategy.md`.
- **A second gradebook connector, and the contract it tightened** (2026-12-10). `csv-export` makes grade files for a district with no gradebook system; it is off for the current district. The gradebook contract is version 2: `gradeFiles` beside `gradePassback`, one operation every gradebook connector answers the same way (`gradeFile`), each feature tied to the capability it rides on, and `transport` one of four words. Design and what is not built: `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`.
- **Rostering in the standard's own terms** (2026-12-10). The rostering contract is version 2: a connector reads its source and hands core a roster snapshot in OneRoster's terms (`functions/shared/rosterContract.mjs`); one comparison, the same for every connector, says what would change (`rosterReport.mjs`). Membership exists there only as enrolments, and MathMaster's side is asked through `rosterMembership.mjs`, which answers with a list: new code that needs "which classes is this student in" or "who teaches this class" asks it, and never reads `classId` or `teacherOfRecord` as "the one". `roster-file` is the first filling beside `manual`; it only reports. Outside ids go to one lookup (`outsideIds.mjs`): an id another system issued is never a key of ours.
