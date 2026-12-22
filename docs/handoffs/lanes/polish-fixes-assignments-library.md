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
| 7 | 8 | Create and Assign, upload the District DOL #2 Review, Delivery, question 13: the current district's own team is named in a question. [picture](polish-fixes-assignments-library/shots/08-district-name-in-a-question.jpg) The district is also named in that file's teacher notes and source note, and in the "provider" of the Absolute Value Bridge lesson. | An invented team; "the district" in the notes | words | `teacher-import-jsons/algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json`, `teacher-import-jsons/algebra2-honors-module1/L1_Absolute_Value_Transformations_Bridge_20260828.json` | nobody found for these two files |
| 8 | 43 | Library: "Library Repair Center… AI repair uploads" fills the top, before the lessons. [picture](polish-fixes-assignments-library/shots/11-43-library.jpg) | Put the panel after the lessons, folded | looks only | `src/AssignmentLibrary.jsx` | P4-plan (teacher view) changes the same lines, for the new view only |
| 9 | 11, Library half | Same picture. No lesson says which TEKS it teaches. | One line of codes on each lesson, from what is stored | behaviour, and new words | `src/AssignmentLibraryBase.jsx` | P4-plan. The review half is P22-teks, for the new view only |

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

None yet.

## Polish notes

Raised only; nothing here is fixed.

| Where | What | Why it matters |
| --- | --- | --- |
| Library, Assign to class, then the review | Two notices stack at the bottom right and cover the review's own footer line and part of the balance panel ([picture](polish-fixes-assignments-library/shots/28-red-box.jpg)). Walk rows 28 and 116. | The good news about the last step is hidden |
| The class tick boxes, in the date form and in the review | "Algebra I — Period 1 · Period 1" ([picture](polish-fixes-assignments-library/shots/92-116-assign-form.jpg)). Walk row 92 has the date form only. | The period is said twice |
| The review's footer with no class chosen | "These reviewed choices are what MathMaster will publish" beside "saved unassigned" (walk row 73, seen again) | It disagrees with itself |
| Library rows | "Algebra II · onTime" under every lesson | A program's word |
| Assignment Question Editor | "Copy Safe Repair Pack Prompt", "Paste JSON instead of uploading a file", "59.5 total grade-weight units" | Written for a programmer |
