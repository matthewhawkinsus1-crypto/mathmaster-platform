# Polish fixes, group (iii): assignment making and the Library

Newest first.

## 2026-12-22: step 1, the claim. Waiting for the lanes lead's answer; nothing is cut

**The list.** The 110-row list is `docs/handoffs/lanes/polish-walk.md` on branch `claude/lane-polish-walk`. The brief named `claude/lane-polish-walk-two`, which holds a different file, `polish-walk-two.md`. "Row" below is the "No." column of the first one, list 1.

**How it was walked.** The demo school's own data (`claude/district-platform-phase2`, `tests/browser/teacherWorkflow`, and one helper its data needs) laid over a scratch copy of main `3c11bfcef`, so the screens are main's. Signed in as the demo teacher, today's teacher view, light mode, 1366 by 768, development server. Each row says how its page was reached. Nothing live was read or changed.

### Rows I ask for, in the order I would cut them

"Words" means the owner's yes is needed before it can go in. The other kinds are still visible to the current district, so each needs the owner's yes by number as well.

| Order | Row | What I saw, and how reached | Smallest fix | Kind | File | Who else is in it |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 32a | Assignments, ⋮ on the first lesson. The menu opens upward, covers "Log Out", and its last visible line is cut in half; five more actions, Delete last, are out of sight. On a lower lesson it opens downward and runs past the window. [cut](polish-fixes-assignments-library/shots/32-menu-cut.jpg), [off the bottom](polish-fixes-assignments-library/shots/32-menu-off-the-bottom.jpg) | Open on the side with more room, and never taller than that room | looks only | `src/AssignmentCardMenu.jsx` | nobody found |
| 2 | 32b | Same menu: "Repair Center / Edit Questions". The list already names it "Edit Questions"; this file overrides that. | Drop the override | words | `src/AssignmentCardMenu.jsx` | nobody found |
| 3 | 28 | Library, "Assign to class" on Two-Step Equations — Practice, tick Algebra I Period 1, Save Dates. The review opens on a red box, "No visual questions… ask the AI to rebuild those questions", on a good four-question practice. [picture](polish-fixes-assignments-library/shots/28-red-box.jpg) | A quiet box, not red, and new words | looks, and words | `src/components/teacher/RepresentationAudit.jsx` | nobody found |
| 4 | 31 | Create and Assign, upload Solving Linear Equations, step 2 Classes. "Select all", "Clear" and "Back to Creator" are grey browser buttons; "Assignments are targeted by MathMaster class ID." [picture](polish-fixes-assignments-library/shots/31-grey-buttons.jpg) | Style the three buttons like the page's others; one new sentence | looks, and words (two patches) | `src/components/teacher/LessonPreflightModal.jsx` | #901, #918, #923, SOLVER-SUPPORT-4, P22-teks, FORM-AND-PATH-SHAPE-GUARD. #901 changes the lines beside the sentence, so I would cut that half on #901 |
| 5 | 156 | Curriculum Pacing. "Windows in the course", "Acceleration radius", "anchors provisional pacing to open assignment TEKS". [picture](polish-fixes-assignments-library/shots/156-pacing.jpg) | New words only | words | `src/components/teacher/PacingControls.jsx` | nobody found |
| 6 | 44 | The test school's lessons (not the demo school's: its lessons open well), Assignments, ⋮, Edit Questions. "…to reconstruct Assignment V5 safely. Reopen it from its original V5 source". [picture](polish-fixes-assignments-library/shots/44-editor-error.jpg) | New words where the notice is shown, or in the reader | words | `src/app/teacher/TeacherWorkspace.jsx:419`, or `src/platform/contract/storedAssignmentV5.js:259` | TeacherWorkspace: #901, #921, #923 and several waiting patches. The reader: nobody found, but App loads it for every student, so its words are first-load bytes |
| 7 | 8 | Create and Assign, upload the District DOL #2 Review, Delivery, question 13: the current district's own team is named in a question (covered over in the picture). [picture](polish-fixes-assignments-library/shots/08-district-name-in-a-question.jpg) The district is also named in that file's teacher notes and source note, and in the "provider" of the Absolute Value Bridge lesson. | An invented team; "the district" in the notes | words | `teacher-import-jsons/algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json`, `teacher-import-jsons/algebra2-honors-module1/L1_Absolute_Value_Transformations_Bridge_20260828.json` | nobody found for these two files |
| 8 | 43 | Library: "Library Repair Center… AI repair uploads" fills the top, before the lessons. [picture](polish-fixes-assignments-library/shots/11-43-library.jpg) | Put the panel after the lessons, folded | looks only | `src/AssignmentLibrary.jsx` | P4-plan (teacher view) changes the same lines, for the new view only |
| 9 | 11, Library half | Same picture. No lesson says which TEKS it teaches. | One line of codes on each lesson, from what is stored | behaviour, and new words | `src/AssignmentLibraryBase.jsx` | P4-plan. The review half is P22-teks, for the new view only |

### Added from the lead's page of rows other lanes found

Read on `claude/lanes-lead`, `docs/handoffs/lanes/polish-from-lanes-lead.md`. I ask for these three as well. "P" numbers here are the accessibility lane's rows on that page; the title row is the together tester's, and "Tips by section" is the solver lane's.

| Order | Their row | Smallest fix | Kind | File | Who else is in it |
| --- | --- | --- | --- | --- | --- |
| 10 | P20, the Library half, in today's view: "Content V1" and "onTime" on each lesson | Leave out the version when there is only one; say the state in words | words | `src/AssignmentLibraryBase.jsx` | P4-plan, for the new view only |
| 11 | The review is headed with the lesson's title twice when it comes from the Library | Say the title once | words | `src/app/teacher/workspaceAssignmentActions.js:1296` | #901 and #923, in other places of the file |
| 12 | "Tips by section": "Tips should teach the mathematics, not narrate the interface" | New words | words | `src/components/teacher/LessonPreflightModal.jsx` | as row 31 |

Same faults as rows already claimed above: P21 and P27 (walk row 43). Not asked for: the notices (busy files, see Polish notes); P16, whose words sit in `src/platform/grading/`, the integrator's; P17, in the integrator's AdaptivePreview file; P24 to P26 (CREATE-AND-ASSIGN-PLAIN-WORDS).

### In my group, and I do not ask for them now

| Row | Why |
| --- | --- |
| 12 | Seen: the review of Solving Linear Equations is 12,576 pixels long in a 500-pixel window (every fold open), and "Section Balance & Rigor" comes before the title box. [picture](polish-fixes-assignments-library/shots/12-review-opens.jpg) Putting title, classes and dates first is a redesign of a file six others hold. Better after #901, #918 and #923 are in, as its own design. |
| 29 | Seen: "Factor completely: ${{a3}}c^3…". [picture](polish-fixes-assignments-library/shots/29-maths-as-code.jpg) Same line of `src/platform/assignments/adaptivePreview.js` as row 16, which the integrator holds, and DIFFERENT-VERSIONS-SAID is in both files. One fix should do 16 and 29. |
| 137 | "Create and Assign" is a grey fold with no button. `src/app/teacher/assignmentsTabView.jsx` has #901, #922, CREATE-AND-ASSIGN-PLAIN-WORDS (which changes this very line), ASSIGNMENT-ROWS and P4-plan. I can take it when those are in. |
| 32, the rest | "Repair / Repost Classroom" and "Force New Classroom Post…" are words in the same busy file. |
| 15, 25, 136, 139, 140, 144 | Already patched by the integrator's lane. |
| 16 | The integrator's. |
| 27 | #922. |

### Questions for the owner

1. **Row 28, new words.** "Every question here is words or symbols. That suits practice with equations. If your lesson teaches with graphs, tables or number lines, check that they are here." Recommend yes.
2. **Row 32, one menu name.** "Edit Questions" in place of "Repair Center / Edit Questions". Recommend yes.
3. **Row 31, new words.** "Choose the classes that get this lesson. Warm-Up and exit ticket times follow each class's bell schedule." Recommend yes.
4. **Row 156, new words.** "Parts in the course" for "Windows in the course"; "How many parts ahead students may work" for "Acceleration radius"; "follows the lessons you have open" for "anchors provisional pacing to open assignment TEKS". Recommend yes.
5. **Row 44, new words.** "This older lesson has no course saved with it, so it cannot be edited, copied or exported here. To change it, bring in the original lesson file again." Recommend yes.
6. **Row 8.** Copies already saved in the live Library keep the old words: this lane changes files only, never live data. Is changing the files enough? Recommend yes for now.
7. **Row 11.** Show the TEKS codes on each Library lesson, in today's view too? Recommend yes; it is the first thing a coordinator looks for.

### What ran, and what did not

- Main `3c11bfcef` was built here, and `scripts/check-first-load-budget.mjs` passed (exit 0; student Home 691.0 KB). That is a starting point, not a measurement of any fix.
- The files in rows 28, 31, 32, 43 and 156 build into pieces of their own. Whether each fix leaves the first load's content the same is measured with each patch.
- Who else is in each file: the open pull requests' file lists, and the patches on the nine lane branches I could read (answer checker, polish fixes, polish walk one and two, first hour, solver, teacher view, demo guide, tool sample). A lane outside those was not checked.
- **Not run:** any test suite, the new teacher view, a phone, dark mode, the built (not development) site.

## Verdicts and rulings received

- **2026-12-22, lanes lead, standing instruction from the owner to every lane:** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." Fixed table shape, newest at the top; no real name of a district, school or person; security weaknesses never on the page, by message only; a new row outside the claim is raised, not fixed, until the lead adds it. Rows on `docs/handoffs/lanes/polish-from-lanes-lead.md` that are on my screens may be claimed.
- **2026-12-22, lanes lead, the claim:** "(a) YOURS NOW, cut in this order on plain main 3c11bfcefb1f, each its own small patch with a red-without test, pictures, first load by content, ledger, note: row 32 the ⋮ menu (looks); row 32's words as a second patch marked "waits for the owner's yes"; row 28 (looks and words as two patches); row 156 Curriculum Pacing's terms (words; it is yours, not the teacher-data lane's: I am telling it). YOURS BUT HELD: row 31 (LessonPreflightModal.jsx is shared by six patches; prepare the looks half in scratch on main + #901's branch b73bf72a2 and cut when #901 is on main; I will tell you); rows 43 and 11 (P4-plan is the integrator's lane's patch in the same lines; I am asking the integrator whether you cut on main or on P4-plan; prepare in scratch). NOT YOURS: row 8: the integrator's content lane already has a patch for it (LESSON-FILES-NO-DISTRICT-NAME, on claude/lane-content-fixes, being audited); leave it, and never write the district's name in anything pushed. (b) Row 44: tell me which file actually holds the sentence a teacher reads; if it is src/platform/contract/storedAssignmentV5.js, measure the first-load change by content first and send me the number before cutting; if TeacherWorkspace.jsx, it needs the integrator's go-ahead and I ask. Hold it. (c) as above: held until the integrator answers. Your seven owner questions go on my board for numbering at my next entry. Rows 12, 29, 137 and the already-held ones: agreed as you say; I pass 29 with row 16 to the integrator."
- **2026-12-22, lanes lead, the three added rows:** "10 (AssignmentLibraryBase.jsx, words) is yours but HELD with rows 43 and 11 until the integrator says main or P4-plan; 11 (workspaceAssignmentActions.js:1296, the title shown twice) is yours: it is behaviour as much as words (a duplicate), so cut it on main + #901's branch b73bf72a2 only if your line is clear of #901 and #923's hunks, otherwise hold; 12 (LessonPreflightModal.jsx) is yours, held with row 31. The covered picture: noted, and right to tell me; the name was already in the repository's lesson file, so nothing more to do; keep pictures free of it from here."
- **2026-12-22, lanes lead:** "from the integrator's corrected work order: rows 12 and 28 of the walk's list are named for your lane (28 you have). […] write on your page what the smallest honest fix for row 12 would be today and what must wait, so the row is held by you with a reason rather than by nobody. main is now 870b3d78159bfaa05668ed6b359b1c62bd8dcd85 (tree 64b45191617c): cut on it and state the base. Still no answer on main or P4-plan for rows 43, 11 and your row 10; they stay held."

## Polish notes

Raised only; nothing here is fixed. Newest at the top. All seen 2026-12-22 on main `3c11bfcef`, today's teacher view, 1366 by 768.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Question editor: Assignments, ⋮, "Repair Center / Edit Questions" | "Copy Safe Repair Pack Prompt", "Paste JSON instead of uploading a file", "59.5 total grade-weight units" | yes | teacher, visitor | `src/AssignmentQuestionEditorBase.jsx:666` and `:695`, `src/AssignmentQuestionEditor.jsx:436` | demo school, Solving Linear Equations |
| Library, the line under every lesson | "Algebra II · onTime" (also P20 on the lead's page) | yes | teacher, visitor | `src/AssignmentLibraryBase.jsx:425` | demo school |
| The class tick boxes, in the review's Classes step and in "Assign to class" | "Algebra I — Period 1 · Period 1": the period said twice (walk row 92 has the second place only) | no | teacher, visitor | `src/components/teacher/LessonPreflightModal.jsx`, renderClasses; `src/app/teacher/assignmentsTabView.jsx`, the date form | demo school classes |
| Library, Assign to class, tick a class, Save Dates: the review opens | Two notices stacked at the bottom right cover the review's footer line and part of a panel (walk rows 28 and 116, seen again) | yes | teacher, visitor | `src/app/teacher/TeacherWorkspace.jsx:517`, `src/app/teacher/workspaceAssignmentActions.js:1423` | demo school, Two-Step Equations — Practice |
| The review's footer, no class chosen | "These reviewed choices are what MathMaster will publish" beside "saved unassigned" (walk row 73, seen again) | no | teacher, visitor | `src/platform/grading/gradingContract.js:42` | demo school |
