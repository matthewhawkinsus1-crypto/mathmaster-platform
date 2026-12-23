# My Math Path refuses practice it says is open: trace and design

**This is a design, not a patch.** Nothing is changed. It needs the integrator's word on `functions/mathPathFunctions.js`, and the owner's yes, because students will see practice they cannot open today.

Traced on `main` `2e9ff54b9` in the emulator, with the repository's own 3,337 bank questions and made-up students. **What production holds is not known.** The faults below show there only if the exam banks are loaded beside the course bank.

## What a student sees today

| Practice | What happens | How many skills |
|---|---|---:|
| **Course practice, grades 6, 7 and 8** | The skill says "Start Level 1". Pressing it gives "This skill could not start". **A graded weekly session does the same.** | 72 of 128 open skills: 28, 22 and 22 |
| Course practice, Algebra I and II | Works | 0 of 97 refused |
| **SAT, ACT, TSIA2 and ASVAB practice** | "ACT practice is not available for this skill", and the same for the other three | every skill |

Seen on screen at 1366 and 390 wide for both. The counts come from starting every skill through the app's own server functions.

## Why: two faults in one file

**1. The stored index drops the exam questions.** `rebuildStoredPathCoverage` (`functions/mathPathFunctions.js:535`) reads the whole bank, then keeps only course questions (line 543).

| | Kept | Dropped |
|---|---:|---:|
| Course | 1,161 | |
| SAT | | 664 |
| ACT | | 136 |
| TSIA2 | | 200 |
| ASVAB | | 1,176 |

The builder it calls, `buildCoverageIndex`, separates course from exam by itself and needs all of them. So it records "0 published" for each exam. The filter is from 23 August. The builder learned about exams on 26 August, and the filter stayed.

**2. Two reads stop at 40 questions, before the exams are sorted out.** They ask for a skill's first 40 questions in order of question id, and only then keep the ones for this kind of practice.

- **Line 2686, `issueNextQuestion`:** ACT and ASVAB ids sort ahead of the grade 6 to 8 ids, so no course question is in the first 40. This is the course fault above.
- **Line 2392, `startMyMathPathSession`:** the same limit hides exam questions. Correcting the index alone would open buttons that then refuse.

157 of 226 skills have more than 40 questions. The most on one skill is 102. The limit has been in the code since 8 August. The large exam banks came on 23 August.

## What each cure does

The numbers are skills a student can start, out of those the bank has at least five question families for and the exam covers.

| | Today | Index corrected only | Index and both reads |
|---|---:|---:|---:|
| Course, grades 6 to 8 | 56 of 128 | 56 | **128** |
| SAT | 0 of 71 | 47 | **71** |
| ACT | 0 of 225 | 225 | **225** |
| TSIA2 | 0 of 223 | 79 | **223** |
| ASVAB | 0 of 146 | 83 | **146** |

"Today" for exams is what the page allows. The last column was tried in a scratch copy, then thrown away: every skill was started again, and A.5A was opened on screen for all four exams at both widths.

## The design

1. **Line 543:** take the course-only filter off the rebuild. The builder already keeps course and exam apart. The course part of the index came out identical, byte for byte, in all five courses.
2. **Lines 2392 and 2686:** raise 40 to 200, the limit the same file already uses at line 2610.
3. **A test that holds it.** Every skill the index calls open must still have five question families of its kind inside the number read. No skill may have more questions than that number. With 40 put back, it must go red.

**Leave as they are:** `livePathSkillIsLaunchable` (line 575) and the withdrawal check (line 1007). They ask about course practice only, and are right to.

| Question | Answer |
|---|---|
| Does it reach `functions/lib/mathPath.js`? | **No.** All three changes are in `functions/mathPathFunctions.js` |
| Rules or database indexes? | None. Asking the database for one exam directly would need a new index, and course questions carry no exam to ask for |
| Size | The largest index document grows from 258 KB to 354 KB. The limit is 1 MB |
| Time | A full rebuild took 3.9 seconds in the emulator |
| Cost | Each question issued reads 54 bank records on average instead of 37, and 102 at most. The effect on speed in production was not measured |
| Existing tests | 1,528 tests that touch these files pass with the trial change. So none of them would have caught either fault |

## Code only, or production too?

- **Course practice in grades 6 to 8: code only.** It works as soon as the functions are deployed.
- **Exam practice: both.** After the deploy a root administrator must also press **"Recompute from bank"** in Path content coverage. Only the owner can order that. Pressing it before the deploy changes nothing. "Refresh ASVAB release" does not rebuild the index.
- Until it is pressed, exam practice goes on saying "not available". Nothing breaks. A student sees the new index at their next sign-in.

## Why 8.7A, 8.8C and 8.8D are refused

**The words are wrong, not the exam map.** The map covers all three for ACT, TSIA2 and ASVAB. The page refuses them because the class has not reached them yet: a grade 8 class with no saved position counts as being in window 1 of 8, and these sit in windows 4 and 5. `explainAssessmentRecommendation` (`src/platform/ccmr/assessmentPathways.js:478`) has no sentence for "later in the course", so it falls through to "This skill is not part of ASVAB math practice." 6.2D and 6.2E are in window 1, so they open.

**Proposed words, for the owner's yes:** "This comes later in your course. ASVAB practice for it opens as your class gets closer."

**A third fault turned up while checking this. A teacher's saved class position never reaches the student.** `App.jsx` reads the saved position, the skill overrides and the weekly goal settings only when a teacher signs in (line 2282). With the class saved at window 5, the student's page still said window 1 work was current, and still refused all three skills. That was seen on screen for the position. For the other two it is from reading the code. The server does read the overrides and weekly settings for itself, so what the student's page and the server use can differ. It is a separate change and is not designed here.
