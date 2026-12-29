# Hiding the tools a district has switched off: the patches

**OWNER-GATED** (the shortened and reworded sentences below). Off as shipped. Suites and browser jobs are still running: this is not READY.

Base: commit `9c9f13f819e7` (tree `3e6118ccb1e2`). Apply in order.

| File | sha256 | Tree after |
| --- | --- | --- |
| `1-HIDE-SWITCHED-OFF-TOOLS.patch` | `65a728e3b68b5a1ea4155193daab6fcd113dc7f75562edef816de5d3f91afa63` | `0bfbdbe99af8ee0e82aeb4d297eebfaca4c10567` |
| `2-VITE-SWITCH-LINE.patch` | `a9da8b0441a9c13137b81d9db96eae5e17b32a86d67ccc78b81c5b0376baf9b1` | `c1dec5b5116a8d049907a49cc835c978e74e9fca` |

The second touches `vite.config.js`, an integrator's file; the lanes lead said yes to that one line, apart. The first must not land without it: the switch would still be off, but the build would no longer be the base's.

**Second cut.** The first (`ccd9fd1e6114…`) is withdrawn: in the gradebook, the title of a held Recovery would have shown code in place of its last words, with the switch off too. The byte comparison below found it; `hideSwitchedOffTools.test.mjs` now refuses it anywhere.

Server functions touched: none. `firestore.rules`: not touched. `src/platform/district/`: not touched.

## What it does

`src/platform/districtTools/districtTools.js` answers what the signed-in person's own district has. App tells it the sign-in's district before a screen is drawn.

- **The current district:** the built-in copy, as today.
- **Any other district:** every optional tool off, which is the platform's default. A tool turned **on** for another district stays hidden until a browser can read its own district's switches; that is server work, named to the lead.

Built: 49 of the list's 50 places, and one more found while building: **the student page of the new view** ("No TEAMS average yet", with the call behind it). Not built: T7, Grade Export's own words.

## Shown

The two walks below were made on the first cut and are being made again on this one.

- **Current district, before and with the switch on:** the same words on all 57 screens walked (22 in the usual teacher view, 23 in the new one, 12 of a student), and in a student record, a lesson's menu and a whole lesson review. Only the build number differs. The text was compared, not the pictures.
- **A second, made-up district with every tool off, switch on:** no AI build, Classroom, Discipline Tracker or TEAMS on any of those screens except Grade Export. The two tools' addresses open Home.
- **By test only, not seen on a screen:** C13 to C20, C24 to C27, D5, T8, T10's dialog, T11.
- **Switch off, the build is the base's:** all 784 built files are the same byte for byte, once the hashes in file names are held still. So the first load is the same too.
- **Ledger** from the base in one step: 112 hunks, all box (b), exit 0.

## Tests edited, each because the form it read is what this patch changes

| File | Was | Is |
| --- | --- | --- |
| `districtLmsGate.test.mjs` | `const DISTRICT_HAS_LMS = …` | `let …`, and the line that follows the person's own district |
| `districtLmsGate`, `districtGradebookSeam` | `teacherTabOn('classroom')`, `('discipline')` | the same, or with the person's own district when the switch is on |
| `districtGradebookSeam.test.mjs` | the rail draws `DISTRICT_TAB_GROUPS`; one use of `TAB_GROUPS.map(` | that or the person's own list; the unfiltered list is never drawn |
| `districtLaterScreens`, `honorsAiBuilderOff` | `export const AI_…` | `export let AI_…`, and the line that follows the district |
| `aiLessonPublishingPackageWiring.test.mjs` | the sentence as bare text | the same sentence, as today's half of the question |
| `disciplineActionItems.test.mjs` | the Action Center's four conditions | the same four and "the district has no tracker" |
| `disciplineTrackerScreen.test.mjs` | conditions with one level of brackets | any condition on that one line |

The last one is looser than it was about what stands between the tab and the screen; the exact condition is held by `districtGradebookSeam.test.mjs`.

## Words for the owner (another district only; the current district reads what it reads today)

| Place | Today | There |
| --- | --- | --- |
| Lesson review | Google Classroom post and student notes. MathMaster saves the topic, post, grade settings and notes plan with this lesson. | Student notes. MathMaster saves the notes plan with this lesson. |
| Student, Grades | 3 missing — your Classroom grade may be lower | 3 missing — not counted in this grade |
| Technical hold | Only the safety hold on the final Google Classroom passback is released | Only the safety hold on the final grade is released |
| Recovery held | Classroom and Grade Transfer wait. | Grade Transfer waits. |
| Case review | No conduct records in the Discipline Tracker for this window. | No conduct records for this window. |
| All others | a sentence that names the tool | the same sentence without that part |
