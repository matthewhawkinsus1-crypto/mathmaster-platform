# Lane: rubric map and guides

Branch `claude/lane-rubric-guides`, cut on `main` `3c11bfcef`. Documents only: no code, no product file, no switch, no patch.

## Status, newest first

### 23 December 2026: lane closed

The integrator's page (State 01:20 UTC), passed on by the lanes lead: the public pages lane's guides go forward, crediting these as their source. They are under `docs/commercial/` on `claude/lane-public-pages` at `ab165e3ce`, with that lane's check of these pages at `4991fc8fd`; this lane did not open either commit. Handed on: the three drafts under `docs/guides/` (last changed in `4399a8e96`), the seven owner questions (folded into one page for the owner) and the polish notes below. The commit that adds this entry is the lane's last.

### 22 December 2026: first whole draft of all three pages

| Page | For |
|---|---|
| [state-rubric-map.md](../../guides/state-rubric-map.md) | Teachers: T-TESS (16 dimensions) and the T-TESS 2 pilot (11), and what MathMaster can and cannot show for each |
| [campus-leader-guide.md](../../guides/campus-leader-guide.md) | Principals and coordinators |
| [family-guide.md](../../guides/family-guide.md) | Families, in plain words |

**What the check found, in short**

- **Campus leaders have no sign-in and no report on `main`.** The leader guide says so first. The code has a "Principal demo" component with made-up data that no screen loads; the guide does not present it as a screen.
- **No one can set or show a student goal today.** The rubric map offers nothing for students' goals, and nothing for the teacher's own professional goals.
- **Parents have no sign-in.** The family guide says so and gives them two things to do instead.

**What ran**

- The demo school, on this machine only, with invented people. Its files come from `claude/district-platform-phase2` `bed2fbb92`; `src/` and `functions/` were replaced with `main`'s `3c11bfcef`. One small module the demo's own set-up needs was added from the first branch (`src/platform/algebra/committedWorkSteps.js`), because `main` does not have it.
- Opened at 1366 by 768, one mouse-and-keyboard browser. Teacher: Home, Classes, one class page, Students, a student page, Weekly Path, Action Center, Attendance History, Parent Contacts, Discipline Tracker, Grades, Grade Export, TEKS & Mastery (five views), Analytics, Secure Exams, Student Access. Student: Home, Grades, My Math Path.
- A script opened every file and line named in the three proof tables. Lines that pointed one off were corrected.
- A reading-level formula gave the family guide about grade 3. The count is rough, and headings and short list items pull it down.

**What did not run or was not opened**

- No test suite, lint or build: nothing they read was changed.
- Not opened: Live Class, the case review itself, the generated support report, the answer inspector, the lesson check, the teacher's copy of a student's My Progress. They were read in the code and are marked "Code" in the proof tables.
- The live system was not looked at.
- The T-TESS Implementation Guidebook and the appraisal rules were not read here.

**State documents read here on 22 December 2026:** the T-TESS rubric (22 April 2024), the T-TESS 2 pilot rubric (file of July 2026) and the state's letter of 12 November 2026.

## Questions for the owner

Numbered for this lane only.

1. **Who may have the rubric map?** The legal research says never to print a dimension number in the product or in sales material. The map has to name dimensions to be useful. *Recommended: give it to teachers on request, after the appraiser's check. Never put it in the product, on the website or in a sales packet.*
2. **Who checks it?** You decided that an outside curriculum specialist checks standards codes (Q211). That person may not be an appraiser. *Recommended: ask a certified T-TESS appraiser as well, for about an hour, and hold the map until then.*
3. **Should a former teacher still be able to open some of a student's records?** *Recommended: decide which is right. If not, it is a rules change for the integrator. If so, the privacy draft's "You cannot see other teachers' students" needs correcting.*
4. **May the leader guide say that the administrator account can open student records across classes, and ask leaders not to use it that way?** *Recommended: yes. It is true, and a coordinator will ask.*
5. **May the family guide say "We do not sell student information"?** Code cannot prove it; it is your promise. *Recommended: yes, once you confirm it.*
6. **Who hands out the family guide?** *Recommended: the school district, with its own contact for records requests added. We give the district the text.*
7. **A Spanish family guide?** *Recommended: yes, after you approve the English. A person who reads both should check it.*

## Rulings and verdicts received

From the lanes lead's brief of 22 December 2026:

- Three pages under `docs/guides/` and this file; documents only.
- "The owner's position, which every page must keep: goal setting is a teacher's OWN evidence, never dictated by administration, and nothing here is a rating."
- Q211: standards codes are checked by an outside curriculum specialist.
- Every factual sentence about the product has its proof in a table at the end of the page. What could not be verified goes in a "not verified" list.
- Standing instruction, later the same day: polish notes go in the table below, one row each; a security weakness is never pushed, only sent to the lanes lead by message.
- Public text uses the contact@ address only. Nothing may imply that parents can sign in.

Read in `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`, and followed:

- **Q125:** an administrator does not see a teacher's goals unless the teacher shares them.
- **Q126:** the goals are the students' own; the teacher uses them as evidence.
- **Q129:** no goal counts for administrators.
- **Q216:** the goal page's printed line is "I may use this page as my own evidence for my appraisal. It is not a rating."

Lanes lead's ruling, 22 December 2026, on the two guide passages about former teachers, in full:

> "leave both passages as they are. It is not a hidden weakness but the product's documented access design, already public on main (docs/commercial/data-map.md and the comment in firestore.rules), and a family guide that left it out would be untrue. Keep the wording plain and factual, as a statement of who can see records, with no "how". The owner question (should former teachers keep that access; if not, a rules change for the integrator; if so, correct the privacy draft's "You cannot see other teachers' students") goes on my board with your other six for numbering. Nothing more needed from you until he answers."

No audit verdict yet.

## Polish notes

Raised only; nothing here was fixed. Newest at the top. All rows were seen in the made-up demo school at 1366 by 768, on 22 December 2026, on `main`'s `3c11bfcef` code.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| TEKS & Mastery, Student Matrix (left menu, then one class) | "100%" with "Insufficient" under it. Correct (too few questions), but it reads as a mistake. "1 question so far" would help. | yes | teacher | `src/TexasStandardsDashboard.jsx`, matrix cell; `src/masteryEngine.js:55` | Algebra I Period 1 |
| Student Grades (student menu, Grades) | The four section shares add to 101% (9, 9, 74 and 9), from rounding | yes | student | not traced | Student in Algebra I Period 1 |
| Student Grades (student menu, Grades) | Two names for one section on the same page: "Exit ticket (DOL)" and "Exit ticket" | yes | student | not traced | Student in Algebra I Period 1 |
| Teacher dashboard header (every screen, today's teacher view) | "Assignments, eight class periods, DOL schedules…" for a teacher with four classes | yes | teacher | not traced | Demo teacher, four classes |
| Weekly Path (left menu) | "Weekly Path goal" is a session count for a class. Once students can set goals, two different things will be called a goal. | no | teacher | `src/components/teacher/WeeklyPathControls.jsx:120` | Algebra II Period 3 |

## Other notes, not about a screen

- **The privacy draft is behind in two places:** it says no contact address exists (one was chosen on 16 December), and it says a teacher "may briefly view a student's work screen" without saying that the student must press Present Now.
- **The demo school needs a module `main` does not have,** `src/platform/algebra/committedWorkSteps.js`. It will not open on `main` without it.
- **Path recommendations are logged by the server** (`studentPathInterventionAudit`), but no teacher screen lists them. The rubric map would be stronger if one did.
- **`ShowcaseClassroomDashboard.jsx`** has "Principal", "District" and "Parent" demo views and is loaded by nothing. Someone could mistake it for a feature.
