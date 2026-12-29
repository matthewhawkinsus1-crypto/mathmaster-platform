# Hiding the tools a district has switched off: the patches

**OWNER-GATED** (the shortened and reworded sentences below). Off as shipped. Suites and browser jobs are still running: this is not READY.

Base: commit `9c9f13f819e7` (tree `3e6118ccb1e2`). Apply in order.

| File | sha256 | Tree after |
| --- | --- | --- |
| `1-HIDE-SWITCHED-OFF-TOOLS.patch` | `7db29d3eab1b74b30c6a8794ddd925c57ce52b63c3a69fa1fbb0cf6e5ce58cd3` | `0fef01f22fd93f11c981cf6b3f56f0661c58f1ec` |
| `2-VITE-SWITCH-LINE.patch` | `a9da8b0441a9c13137b81d9db96eae5e17b32a86d67ccc78b81c5b0376baf9b1` | `b316c1d8fc1a19f024fddbcb4c9ab90af60b081c` |

The second touches `vite.config.js`, an integrator's file; the lanes lead said yes to that one line, apart. The first must not land without it: the switch would still be off, but the build would no longer be the base's.

**Third cut.** The first (`ccd9fd1e6114…`) is withdrawn: in the gradebook, the title of a held Recovery would have shown code in place of its last words, with the switch off too. The audit and the byte comparison below each found it; a test now refuses it anywhere. The second (`65a728e3b68b…`) lacked five sentences of the lesson review, two of them found by the audit, and had a test looser than the base's; that test now holds the exact condition.

Server functions touched: none. `firestore.rules`: not touched. `src/platform/district/`: not touched.

## What it does

`src/platform/districtTools/districtTools.js` answers what the signed-in person's own district has. App tells it the sign-in's district before a screen is drawn.

- **The current district:** the built-in copy, as today.
- **Any other district:** every optional tool off, which is the platform's default. A tool turned **on** for another district stays hidden until a browser can read its own district's switches; that is server work, named to the lead.

Built: 49 of the list's 50 places, and one more found while building: **the student page of the new view** ("No TEAMS average yet", with the call behind it). Not built: T7, Grade Export's own words.

## Shown

All on this cut, on the sealed rig ("proved" first), each screen read once it had settled.

- **Switch off, the build is the base's:** all 784 built files are the same byte for byte, once the hashes in file names are held still. So the first load is the same too.
- **Switch on, current district, against the base:** the same words, tooltips and labels on 63 screens: a teacher's 22 (usual view) and 23 (new view), a student's 12, an administrator's 6. The same words, without tooltips, in a student record, a lesson's menu and a lesson review. The text was compared, not the pictures.
- **Switch on, a made-up second district with every tool off:** no AI build, Classroom, Discipline Tracker or TEAMS outside Grade Export: a teacher in the new view, a teacher in the usual view and a student at a phone's width (390), a record, a menu and a review, and seven screens of a coordinator. The two tools' addresses open Home.
- **Signing out and in as a person of another district** reloads the page, and each saw their own district's tools.
- **By test only, not seen on a screen:** C13 to C20, C24 to C27, D5, T8, T10's dialog, T11.
- **Ledger** from the base in one step: 120 hunks, all box (b), exit 0.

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

## Words for the owner (another district only; the current district reads what it reads today)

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
