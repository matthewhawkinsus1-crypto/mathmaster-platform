# My Math Path refuses practice it says is open: trace and design

**This is a design, not a patch.** Nothing in the product is changed. It needs the integrator's word on `functions/mathPathFunctions.js`, and the owner's yes, because students will see practice they cannot open today.

Traced on `main` `2e9ff54b9` in the emulator, and counted again on `c9734b4b6` with the same result (its new grade 6 question moves nothing),, with the repository's own 3,337 bank questions and made-up students. **What production holds is not known.** The faults below show there only if the exam banks are loaded beside the course bank.

## What a student sees today

| Practice | What happens | How many skills |
|---|---|---:|
| **Course practice, grades 6, 7 and 8** | The skill says "Start Level 1". Pressing it gives "This skill could not start". **A graded weekly session does the same.** | 72 of 128 open skills: 28, 22 and 22 |
| Course practice, Algebra I and II | Works | 0 of 97 refused |
| **SAT, ACT, TSIA2 and ASVAB practice** | "ACT practice is not available for this skill", and the same for the other three | every skill |

Seen on screen at 1366 and 390 wide for both. The counts come from starting every skill through the app's own server functions.

**The 72 skills:**

- **Grade 6, 28 of 45:** 6.2A, 6.2C, 6.2D, 6.3A, 6.3C, 6.3E, 6.4B, 6.4C, 6.4D, 6.4E, 6.4F, 6.4G, 6.4H, 6.5A, 6.5B, 6.5C, 6.6B, 6.6C, 6.7A, 6.7D, 6.8B, 6.8C, 6.8D, 6.9A, 6.9B, 6.9C, 6.11, 6.12D
- **Grade 7, 22 of 40:** 7.2, 7.3A, 7.3B, 7.4A, 7.4B, 7.4C, 7.4D, 7.4E, 7.5A, 7.5B, 7.7, 7.8A, 7.8B, 7.8C, 7.9A, 7.9B, 7.9C, 7.9D, 7.10A, 7.10B, 7.10C, 7.11C
- **Grade 8, 22 of 43:** 8.2B, 8.3A, 8.3C, 8.4A, 8.4B, 8.4C, 8.5A, 8.5B, 8.5C, 8.5F, 8.5H, 8.5I, 8.6A, 8.6B, 8.7A, 8.7B, 8.8A, 8.8B, 8.8C, 8.10C, 8.12A, 8.12B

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

### Algebra I and II are safe only by luck

Their ids begin `mm_A_` and `mm_A2_`. A capital A sorts ahead of every exam's id (`mm_act`, `mm_asvab`, `mm_sat`, `mm_tsia2`), so their questions come first. Nothing in the code asks for that.

| If the exam ids had been | Algebra I closed | Algebra II closed |
|---|---:|---:|
| as today | 0 | 0 |
| `mm_ACT…` and `mm_ASVAB…`, in capitals | 10 | 0 |
| anything that sorts ahead of `mm_A`, for all four exams | 34 | 27 |

So a new exam bank with such ids would close algebra practice with no error at the time it is loaded. ACT practice is open for the same accidental reason.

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
3. **The test, already written:** `slice-patches/PATH-OPEN-SKILLS-START-TEST.patch`. It stores every built-in bank in the emulator through the administrator's own function, reads the index the server builds, then starts every open skill and asks for a question. It expects no refusals.
4. **With the cure, one more check:** no skill in the bank may hold more questions than the number read. The day a new bank passes 200 it goes red, before a student meets it.

| The test on | Red |
|---|---|
| `main` `c9734b4b6` | 7 of 9: grades 6, 7 and 8 (28, 22 and 22 refused) and all four exams |
| `main` with changes 1 and 2 | **0 of 9** |
| only line 2392 put back to 40 | 3: SAT 24 of 71, TSIA2 144 of 223, ASVAB 63 of 146 refused |
| only line 2686 put back to 40 | 6: grades 6, 7 and 8 as on `main`, SAT 14 of 71, TSIA2 103 of 223, ASVAB 53 of 146 refused |
| only the filter put back | 4: every exam, 0 skills open |

**Leave as they are:** `livePathSkillIsLaunchable` (line 575) and the withdrawal check (line 1007). They ask about course practice only, and are right to.

## The order it must land in

**The reads first, or everything together. Never the filter alone.** With the filter off and the reads still at 40, the next index rebuild opens 231 exam buttons that then refuse. A rebuild also happens when an administrator refreshes the course bank or withdraws a question, and by itself when a student starts a skill whose stored index is out of date.

1. One patch with both reads and the filter, in one functions deploy. The 72 course skills work from that moment.
2. Then "Recompute from bank", once. Exam practice opens.

## Could it be code only?

| Part | Code only? | Why |
|---|---|---|
| Course practice | **Yes** | Its index is already right. Only the read at line 2686 is wrong |
| Exam practice | **No** | The student's page reads the stored index, and that says 0. The index has to be built again once |

**Three ways to cure the reads:**

| Way | Index or rule change | Verdict |
|---|---|---|
| Read up to 200, then sort out the exams | none | **Recommended.** The same file already does it at line 2610 |
| Sort out the exams, then take 40 | none | The same as reading them all: the sorting happens after the read |
| Ask the database for one exam | Perhaps one new index on `pathQuestionBank`: `alignmentKeys` (contains) with `assessmentContext.framework`. The emulator does not check indexes, so this is not proved | Fewer reads for exams, but **course questions carry no exam to ask for**. They would need a new field on 1,161 stored questions |

| Question | Answer |
|---|---|
| Does it reach `functions/lib/mathPath.js`? | **No.** All three changes are in `functions/mathPathFunctions.js` |
| Rules or database indexes? | None |
| Size | The largest index document grows from 258 KB to 354 KB. The limit is 1 MB |
| Time | A full rebuild took 3.9 seconds in the emulator |
| Cost | Below. The effect on speed in production was not measured |
| Existing tests | 1,528 tests that touch these files pass with the trial change. So none of them would have caught either fault |

**Bank questions read, on average (most in brackets):**

| | Before | After |
|---|---:|---:|
| One course question, grades 6 to 8 | 38 (40) | 59 (102) |
| One course question, algebra | 37 (40) | 48 (93) |
| A course session of five, grades 6 to 8 | 188 (200) | 294 (510) |
| Starting an exam session and its first question, grades 6 to 8 | 134 (182) | 177 (306) |
| The same, algebra | 123 (173) | 145 (279) |

Starting a course session reads no bank questions, before or after.

## Code only, or production too?

- **Course practice in grades 6 to 8: code only.** It works as soon as the functions are deployed.
- **Exam practice: both.** After the deploy a root administrator must also press **"Recompute from bank"** in Path content coverage. Only the owner can order that. Pressing it before the deploy changes nothing. "Refresh ASVAB release" does not rebuild the index.
- Until it is pressed, exam practice goes on saying "not available". Nothing breaks. A student sees the new index at their next sign-in.

## Why 8.7A, 8.8C and 8.8D are refused

**The words are wrong, not the exam map.** The map covers all three for ACT, TSIA2 and ASVAB. The page refuses them because the class has not reached them yet: a grade 8 class with no saved position counts as being in window 1 of 8, and these sit in windows 4 and 5. `explainAssessmentRecommendation` (`src/platform/ccmr/assessmentPathways.js:478`) has no sentence for "later in the course", so it falls through to "This skill is not part of ASVAB math practice." 6.2D and 6.2E are in window 1, so they open.

**Proposed words, for the owner's yes:** "This comes later in your course. ASVAB practice for it opens as your class gets closer."

**A third fault turned up while checking this. A teacher's saved class position never reaches the student.** `App.jsx` reads the saved position, the skill overrides and the weekly goal settings only when a teacher signs in (line 2282). With the class saved at window 5, the student's page still said window 1 work was current, and still refused all three skills. That was seen on screen for the position. For the other two it is from reading the code. The server does read the overrides and weekly settings for itself, so what the student's page and the server use can differ. It is a separate change and is not designed here.
