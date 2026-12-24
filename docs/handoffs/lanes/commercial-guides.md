# Lane page: rubric map, leader guide and family guide

**These are DRAFTS for the owner. Nothing is published, merged or deployed.** Documents, pictures and one test. No product code, no switch.

Branch `claude/lane-public-pages`, 23 December 2026. Asked for by the integrator, who reported the owner's yes.

## The owner's rulings these pages follow (question group 10, reported by the integrator on 23 December)

- The rubric map goes only to teachers who ask, after a certified appraiser reads it.
- The leader guide says plainly what the administrator account can open.
- The district hands out the family guide.
- A Spanish family guide follows.
- Words changed after the legal research lane's check (`claude/lane-legal-research` at `d4deb1ba4`, page 18): the goal-setting sentence, "MathMaster does not rate teachers", the gradebook sentence in the family guide, and one administrator account for the whole platform, not one per district. The owner accepted the first three as written ("Yes to group 11,12.", reported by the integrator).
- From question group 13: the family guide says "MathMaster does not sell student information" and no more. The sentence about classmates was left out then; the owner chose the longer one on 24 December and it is in (see below). Nothing says a former teacher has no access.
- This set goes forward. The earlier set under `docs/guides/` on `claude/lane-rubric-guides` does not; `docs/handoffs/lanes/rubric-guides-check.md` on this branch is the check of it.

## What was written

| File | For |
|---|---|
| `docs/commercial/state-rubric-map.md` | A teacher who asks, after an appraiser reads it: the state's quality rubric for supplemental math, and T-TESS, beside what MathMaster does. Each row is marked on main, built with its switch off, or not built |
| `docs/commercial/leader-guide.md` | A principal or coordinator: the administrator account, then the first week, day by day, with five pictures |
| `docs/commercial/family-guide.md` | One page the district hands to families |
| `docs/commercial/family-guide.es.md` | The same page in Spanish. **Draft for a fluent reader's check** |
| `docs/commercial/guides-sentences-for-the-owner.md` | One phone-sized page: what the owner decided, and who must still read each page |
| `docs/commercial/guides-claims.json` | The 56 facts the guides state: sentence, mark, the product's words, and the screen or test |
| `tests/platform/commercialGuidesClaims.test.mjs` | The check, 14 tests |
| `docs/commercial/pictures/leader-guide/` | The five pictures |

## Changed after audit nine (TAKE WITH CHANGES on the cut `41e15537b87a`)

1. Leader guide, day 4: says Overall counts an unanswered question as zero so far, as its picture shows.
2. Family page, both languages: "What is kept" now names scratch work, time spent, posted attendance, absence dates behind a moved deadline, conduct notes, and contacts and messages with the family. The choice is on the owner's page.
3. One wording for who runs it: "the MathMaster administrator account". The leader guide no longer says "your district's MathMaster administrator". The owner chooses the final words.
4. "Changes it makes are logged" became "Some of what it changes is written to an administrator log, and some is not", and the guide now says the account can change a student's record directly.
5. Day 5: only "ask a student to show you their own". A teacher cannot open a student's Grades page. Picture 5 was taken through the demo school's own student view, not from a teacher's screen.
6. The test reads the teacher menu's names from `src/platform/teacher/teacherTabLabels.js` when that file exists, and from the sidebar otherwise.

Also, from audit nine's own faults that the test missed: it now fails if Warm-Up, Classwork or Practice stops allowing 3 tries, if a family page claims its list is complete, and if the menu gains "All Teachers". Picture 3 still ends before the Eventual column; the guide says so. It was not retaken.

## The owner's "yes to all fourteen" (24 December)

The fourteen items are listed in `docs/commercial/guides-sentences-for-the-owner.md`. Written in: the company contact address in the leader guide's last line, and only there (the check allows that one address in that one place); the longer classmates sentence on the family page in both languages (claim F17). The other twelve were already the pages' words. No blank is left in any guide.

## The check

`tests/platform/commercialGuidesClaims.test.mjs` runs with the platform suite. It reads `guides-claims.json` and fails when:

- a listed sentence is no longer in its guide, or a guide's proof table has a row the list lacks;
- the product no longer holds the words a claim rests on;
- a fact changes: the number of tries, the kinds of account, the administrator-only actions, a campus screen in the teacher's menu;
- a switch the guides call off is turned on (students' goals for any district; the district administrator role);
- a guide loses its draft notice or its ruling, gains an email, phone number or web address, or uses a phrase the state wording rules forbid;
- the Spanish page stops matching the English one in its questions, bullets, table rows, numbers or screen words;
- a family page mentions goals or a parent account.

**Each was tried.** Ten changes were made one at a time, to a guide or to the product, and the check failed each time: a number changed in a family sentence; goals switched on for a district; the administrator role switched on; a campus screen added to the menu; the screen's STAAR line reworded; an email in the leader guide; a question dropped from the Spanish page; a proof row with no listed claim; a goal promised to families; the draft notice removed. Every change was undone, and the check passes again.

**What it cannot do.** It matches words. It does not open a screen, and it cannot tell whether a sentence is wise, lawful or good Spanish. Six claims rest on a document only (M1, M14, F10, F13, F15, F16). The check makes the owner's page name each.

**When the wording lane's patch lands,** the screen's line "Estimates are not official STAAR scores." changes, and this check will fail on rows M17 and L9. That is intended: the two guide sentences must be read again then.

## Sources

- The Texas adoption research: `docs/research/texas-adoption/` on `claude/lane-texas-adoption-research` at `d8ef9b021`.
- The STAAR and T-TESS wording rules: the same lane's wording list, and `slice-patches/STAAR-WORDS-for-integrator.md` on `claude/lane-staar-ttess-wording` at `c7629662c`. Followed: "STAAR through 2027, then the Student Success Tool"; never "predicts"; never "meets T-TESS".
- The owner's ruling: goal setting is a teacher's own evidence and is not dictated by administration.

## Checks

- **Every claim's words were found by a script** in the named file, on this branch and on `main` at `bf7f15a47688`. The proof tables' line numbers are that `main`'s.
- **The pictures.** The demo school was run on this machine only. Its files are on `claude/district-platform-phase2` at `f5ce6a633`. `main`'s `src/` and `functions/` at `870b3d781` were put under them, with one module the demo's set-up needs (`src/platform/algebra/committedWorkSteps.js`, which `main` lacks). Chromium, 1366 by 768, at double resolution. The browser's clock was set to a school morning so the class times read as a school day. Each picture was looked at.
- **No picture shows a real person, school or district.** The names are the demo school's invented ones.
- **The only contact detail in any of the files** is the company contact address, once, in the leader guide's last line (the owner's yes of 24 December). No person's address, no phone number and no street address (searched; the check holds it).
- **Lint** (`npm run lint`): exit 0, nothing reported in the new test.
- **The platform suite** was run on `main` with the patch applied. The counts are in `slice-patches/README.md`, beside the patch's sha256, because this page is inside the patch.

## What was not checked

- **No state document was read.** The rubric's parts and the T-TESS dimension names are second hand.
- **No build, first-load measure or functions manifest.** The patch adds documents, pictures and one test file. It changes no file the build or the functions read.
- **No switch-ledger record.** The patch adds no switch and touches no source file.
- **No browser check of the guides.** They are Markdown pages, not screens of the product. The pictures were taken earlier in a browser at 1366 wide; nothing was taken at 390.
- The screens marked "Code", "Read" or "Second hand" in the map were not opened.
- The standards counts of 10 December were not made again.
- The live system.
- No appraiser, curriculum specialist, lawyer or family has read any page.
- No reading-level check. No fluent reader has seen the Spanish.
- What the administrator account can open was read in the rule and its test. Nobody signed in as an administrator to try it.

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
