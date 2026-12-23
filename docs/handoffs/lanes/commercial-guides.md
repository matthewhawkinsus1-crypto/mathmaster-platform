# Lane page: rubric map, leader guide and family guide

**These are DRAFTS for the owner. Nothing is published, merged or deployed.** Documents and pictures only: no code, no test, no switch, no patch.

Branch `claude/lane-public-pages`, 23 December 2026. Asked for by the integrator, who reported the owner's yes.

## What was written

| File | For |
|---|---|
| `docs/commercial/state-rubric-map.md` | A district coordinator: the state's quality rubric for supplemental math, and T-TESS, beside what MathMaster does. Each row is marked on main, built with its switch off, or not built |
| `docs/commercial/leader-guide.md` | A principal or coordinator: the first week, day by day, with five pictures |
| `docs/commercial/family-guide.md` | One page a school can send home |
| `docs/commercial/guides-sentences-for-the-owner.md` | One phone-sized page: the twelve sentences and two blanks that need the owner |
| `docs/commercial/pictures/leader-guide/` | The five pictures |

## An earlier draft exists

`claude/lane-rubric-guides` at `7a11be785` holds a first draft of all three under `docs/guides/`, written on 22 December for another lead. This lane did not touch that branch. It used that draft's findings as a source and checked each cited line again on this branch. The two differ:

- That draft covers T-TESS only. This map adds the state's quality rubric and the three marks.
- That draft's guides print a company contact address, on its lead's ruling. These leave the contact method blank, on the integrator's ruling for this lane.
- That draft's leader guide says the administrator account can open student records across classes. This one does not say it, because it was not checked again here.
- That draft has seven questions for the owner. They still stand, and are not repeated here.

**Someone should decide which set goes forward.**

## Sources

- The Texas adoption research: `docs/research/texas-adoption/` on `claude/lane-texas-adoption-research` at `d8ef9b021`.
- The STAAR and T-TESS wording rules: the same lane's wording list, and `slice-patches/STAAR-WORDS-for-integrator.md` on `claude/lane-staar-ttess-wording` at `c7629662c`. Followed: "STAAR through 2027, then the Student Success Tool"; never "predicts"; never "meets T-TESS".
- The owner's ruling: goal setting is a teacher's own evidence and is not dictated by administration.

## Checks

- **Every file and line in the three proof tables was opened by a script** and is a real, non-empty line on this branch: 65 citations.
- **The pictures.** The demo school was run on this machine only. Its files are on `claude/district-platform-phase2` at `f5ce6a633`. `main`'s `src/` and `functions/` at `870b3d781` were put under them, with one module the demo's set-up needs (`src/platform/algebra/committedWorkSteps.js`, which `main` lacks). Chromium, 1366 by 768, at double resolution. The browser's clock was set to a school morning so the class times read as a school day. Each picture was looked at.
- **No picture shows a real person, school or district.** The names are the demo school's invented ones.
- **No email address, phone number or street address** is in any of the files (searched).
- **The 62 platform test files that read the documents folders:** 755 tests, 755 pass. The whole suite was not run for these documents.

## What was not checked

- **No state document was read.** The rubric's parts and the T-TESS dimension names are second hand.
- **The whole test suite, lint and the build were not run.** No code changed.
- The screens marked "Code", "Read" or "Second hand" in the map were not opened.
- The standards counts of 10 December were not made again.
- The live system.
- No appraiser, curriculum specialist, lawyer or family has read any page.
- No reading-level check, and no Spanish.

## Polish notes

Seen in the demo school on `main`'s code. Raised, not fixed.

- The teacher's header says "Instructor Dashboard" over "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports". It reads like a note to a builder, and the demo teacher has four classes.
- Item Analysis shows the code's own words to a teacher: "stepAlgebra", "multiAnswer", "gradeLevel · B3", "guidedPractice".
- TEKS & Mastery's buttons ("Export TEKS CSV", "Full JSON") are plain browser buttons beside a styled page.
- The teacher's standards page still says "not official STAAR scores" and "current STAAR readiness/supporting metadata available". The wording lane has a patch for it.
- The demo school has a lesson titled "… STAAR Review". It shows on a student's Grades page. The leader guide's fifth picture is cut above it.
- Analytics shows "SAT MATH ON TRACK —" with "n=0 evidence-qualified". To a visitor that reads as a fault.
- The teacher's menu holds "Path Simulator" and "Demo Experience" beside daily tools.
- The class Grades table squeezes "Warm-Up" onto two lines and stacks the student's status pills at 1366 wide.
- A leader has nowhere to start. There is no page in the product that says what a principal can and cannot see.
