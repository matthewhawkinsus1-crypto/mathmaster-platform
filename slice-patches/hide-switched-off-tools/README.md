# Hiding the tools a district has switched off: the patches

**Replaced, 30 December 2026: read `on-launch-line/README.md`.** One patch there, on the launch line's own switch, takes the place of everything below. What follows is kept as the record.

**The owner said yes to HT1 and HT2** (29 December 2026, 20:59 UTC, on the lanes lead's board under OWNER'S ANSWERS): the words and the building. Not a merge, not a release, not turning the switch on; each of those is asked by number. Off as shipped. What ran on the form that is to land, and what is still owed: `on-track-first-day/README.md`.

**Base: commit `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`).** Apply in order.

| File | sha256 | Tree after |
| --- | --- | --- |
| `1-HIDE-SWITCHED-OFF-TOOLS.patch` | `abb54691bb51590736a61a6fe47962e9d87f385ea7b283032b2852dca4aa6e1c` | `c5c146746032b630f531ee6d6de713cfc1bdd296` |
| `2-VITE-SWITCH-LINE.patch` | `a9da8b0441a9c13137b81d9db96eae5e17b32a86d67ccc78b81c5b0376baf9b1` | `c4b42510f42f686899037df10a25ed7aee259659` |
| `3-GRADE-EXPORT-WITHOUT-THE-SYNC.patch` | `80779c26d5b6595690fef70668efd3c692bff4265d60a762d30592a3bf957cf2` | `50175fc2da6fe809ccb02f3cff92ee9c80e714d1` |

The second touches `vite.config.js`, an integrator's file; the lanes lead said yes to that one line, apart. The first must not land without it. The third has its own page: `grade-export/README.md`.

**On this base:** the three first-load numbers are the same before and after each patch, by the integrator's `measure.mjs`: sign-in 138,273, student Home 663,040, teacher Home 789,205. Switch off, all 784 built files are the base's byte for byte. Ledger from this base in one step: 120 hunks after the second, 128 after the third, all box (b), exit 0. Near tests: 355, 0 fail. Nothing that landed since the old base names a tool anywhere new.

**Against the cuts the audit took** (kept in `on-9c9f13f819e7/`): two import lines of `workspaceAssignmentActions.js` are one line now, and the ledger records are cut again. Nothing else. What is under "Shown" was run on those.

Server functions touched: none. `firestore.rules`: not touched. `src/platform/district/`: not touched.

## What it does

`src/platform/districtTools/districtTools.js` answers what the signed-in person's own district has. App tells it the sign-in's district before a screen is drawn.

- **The current district:** the built-in copy, as today.
- **Any other district:** every optional tool off, which is the platform's default. A tool turned **on** for another district stays hidden until a browser can read its own district's switches; that is server work, named to the lead.

Built: 55 of the list's 56 places. T7, Grade Export's own words, is its own patch: `grade-export/`.

## Shown

The walk was made on the third cut. The only product change since is how one sentence of a student's closed lesson is put together, not its words. On the sealed rig ("proved" first), each screen read once it had settled.

- **Switch off, the build is the base's:** all 784 built files are the same byte for byte, once the hashes in file names are held still. So the first load is the same too.
- **Switch on, current district, against the base:** the same words, tooltips and labels on 63 screens: a teacher's 22 (usual view) and 23 (new view), a student's 12, an administrator's 6. The same words, without tooltips, in a student record, a lesson's menu and a lesson review. The text was compared, not the pictures.
- **Switch on, a made-up second district with every tool off:** no AI build, Classroom, Discipline Tracker or TEAMS outside Grade Export: a teacher in the new view, a teacher in the usual view and a student at a phone's width (390), a record, a menu and a review, and seven screens of a coordinator. The two tools' addresses open Home.
- **Another person on the same page.** Log Out reloads the page. When another tab signs the first person out it does not, and somebody else can sign in there: each saw their own district's tools, usual view both ways and new view from another district to the current one. The other way round in the new view the tools were right too, but the page had reloaded, so that is not shown on one page.
- **Whole unit suite** (`test:platform`, four parts, alone on the machine): 25,080 tests, 25,078 pass, 0 fail, 2 skipped. **`tests/tools`:** 2,165, 0 fail. **CI's plain checks:** 17, all exit 0.
- **Every place, by test:** `tests/platform/fixtures/hideSwitchedOffPlaces.json` holds what each place asks and both its sides, word for word. A place turned round, altered, gone or new goes red: tried with the audit's nine breaks, each red.
- **By test only, not seen on a screen:** C13 to C20, C24 to C31, A8, D5, T8, T10's dialog, T11.
- **Ledger** from the base in one step: on the old base, 120 hunks, all box (b), exit 0.

## Tests edited, each because the form it read is what this patch changes

| File | Was | Is |
| --- | --- | --- |
| `districtLmsGate.test.mjs` | `const DISTRICT_HAS_LMS = …` | `let …`, and the line that follows the person's own district |
| `districtLmsGate`, `districtGradebookSeam` | `teacherTabOn('classroom')`, `('discipline')` | the same, or with the person's own district when the switch is on |
| `districtGradebookSeam.test.mjs` | the rail draws `DISTRICT_TAB_GROUPS`; one use of `TAB_GROUPS.map(` | that or the person's own list; the unfiltered list is never drawn |
| `districtLaterScreens`, `honorsAiBuilderOff` | `export const AI_…` | `export let AI_…`, and the line that follows the district |
| `aiLessonPublishingPackageWiring.test.mjs` | the sentence as bare text | the same sentence, as today's half of the question |
| `disciplineActionItems.test.mjs` | the Action Center's four conditions | the same four and "the district has no tracker" |
| `disciplineTrackerScreen.test.mjs` | any condition with one level of brackets | the exact condition |

## Words the owner approved (another district only; the current district reads what it reads today)

| Place | Today | There |
| --- | --- | --- |
| Lesson review | Google Classroom post and student notes. MathMaster saves the topic, post, grade settings and notes plan with this lesson. | Student notes. MathMaster saves the notes plan with this lesson. |
| Student, Grades | 3 missing — your Classroom grade may be lower | 3 missing — not counted in this grade |
| Technical hold | Only the safety hold on the final Google Classroom passback is released | Only the safety hold on the final grade is released |
| Recovery held | Classroom and Grade Transfer wait. | Grade Transfer waits. |
| Case review | No conduct records in the Discipline Tracker for this window. | No conduct records for this window. |
| Lesson review, a link's place | Posted to Google Classroom / The words of the Google Classroom post | Links that go with the lesson / The words that go with the lesson |
| Lesson review, AI off, the "Repair with AI" tooltip | Repair this question with MathMaster AI, or build a request for an outside AI. | Build a request for an outside AI to repair this question. |
| All others | a sentence that names the tool | the same sentence without that part |
