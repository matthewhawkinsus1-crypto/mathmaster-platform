# Wording changes for the owner: today's words and the proposed ones

**Each one waits for the owner's yes.** Eleven patches, B to L, one per screen or part of one, each on main `870b3d781`. They change words only. Yes or no can be given to each by its letter.

## A. Withdrawn

The title of the Grades page (row 9). Row 9 stays with the integrator's polish fixes lane, and page names with its teacher view lane. Its patch is removed; the other letters keep their places.

## B. TEKS & Mastery (row 4 and 38, and one from the goal setting lane)

**Being re-cut, do not take this patch yet:** its line leaves "metadata coverage" behind the new words. The table shows the words meant.

| Today | Proposed |
| --- | --- |
| Full JSON | Export everything |
| Active Texas course registry | Course |
| 42 Algebra I question records | 42 Algebra I questions |
| 0% TEKS + DOK metadata coverage | 0% have both a TEKS and a DOK level |
| Q1 · freeResponse | Question 1 · Typed answer |
| gradeLevel · B3 | Grade Level (band 3) |
| guidedPractice | Guided practice |

## C. Students, a student (row 41)

| Today | Proposed |
| --- | --- |
| Adaptive posture | My Math Path |
| Skills with evidence | Standards worked on |
| Classifying evidence | Pieces of work counted |
| System signals, teacher confirmations, dismissals and actions remain separate in this append-only history. | What MathMaster noticed, and what a teacher confirmed, set aside or did. Entries are added, never changed. |
| Still establishing a baseline | Not enough work yet to show a level |
| 0 of 12 usable pieces of evidence, across 0 of 3 standards and 0 of 2 kinds of work. Until that is met, MathMaster will keep recommending and keep gathering, but it will not tell you what level this student is on — a label formed from four questions is worse than no label, because it is the one you will remember. | So far: 0 of 12 pieces of work, on 0 of 3 standards, from 0 of 2 kinds of work. A level shows here once there is enough. Practice is still suggested until then. |
| structural complexity, independent of depth | how hard the questions are now, from 1 to 5 |

## D. Students, Grades, Home, Weekly Path, Analytics, a student (row 47)

| Today | Proposed |
| --- | --- |
| Establishing Baseline | Not enough work yet |

The same label is on every teacher screen that shows a student's level, so all of them change together.

## E. Students (row 155)

| Today | Proposed |
| --- | --- |
| Compact roster first. Open a student only when you need details. | Open a student to see their work, supports and progress. |

## F. Analytics (row 154)

| Today | Proposed |
| --- | --- |
| n=0 evidence-qualified | 0 students have enough work to count |
| n=0; Diagnostic Level 6 is an alternate official pathway | 0 students have enough work to count. A Diagnostic Level 6 is another official way to qualify. |

## G. Action Center (row 169)

| Today | Proposed |
| --- | --- |
| Each row links back to its authoritative workflow. | Each row has a button to the page where you finish it. |
| Authoritative workflow (column heading) | Where to finish it |
| open, completed (in the Status column) | Open, Completed |

## H. Students, a student, Open case review, Print & export (row 227)

| Today | Proposed |
| --- | --- |
| Service log (PR #401), and six other sources with the same ending | Service log, and the others without it |
| Active-minute ledger (PR #401) | Active minutes |
| Before the PR #401 timer repair, students with the no-idle-timer support recorded no browser time. | Before MathMaster repaired its timer, students with the no-idle-timer support recorded no browser time. |

## I. Secure Exams, Create a practice test (row 151)

| Today | Proposed |
| --- | --- |
| Secure session created for Parker Adler: exam_mock_8f9e1ce7-… | Practice test created for Parker Adler. It is in the monitor below. |

## J. Secure Exams, a Test, the checks above its students (row 147)

| Today | Proposed |
| --- | --- |
| … is not available: this Test Cycle cannot be assigned securely yet. Fix what is listed under "Cannot be assigned securely yet" on this Test | … is not available: this Test is not ready to assign yet. Fix what is listed under "Not ready to assign yet" on this Test |
| Cannot be assigned securely yet / Secure preflight passed | Not ready to assign yet / Ready to assign |
| Secure Test can issue equivalent questions for every target | There are enough equal questions for the Test |
| Test: configured or secure reference resolved | The Test is set up |
| Review: configured | The Review is set up |
| Corrections: policy-driven | Corrections are set up |
| Retest: policy-driven secure phase | The Retest is set up |
| Retest has parallel coverage for every target | There are enough equal questions for a Retest |
| Every declared family can be privately graded on the server | Every question can be graded without showing its answer |
| No secure stage is authored as client-visible content | Students cannot see Test questions before the Test |
| No secure answer key is serialized to student clients | No answers are sent to a student's device |
| All 12 secure questions can render using their required MathMaster tools | All 12 questions can be shown with the tools they need |
| Every secure question can render using its required MathMaster tool | Every question can be shown with the tool it needs |

The words of the checks come from the server, so this one needs a functions deploy. The error message that quotes the heading changes with it.

## K. Grade Export, students left out (row teacher first hour P11)

| Today | Proposed |
| --- | --- |
| No finalized canonical grade | No final grade yet |
| Canonical grade needs review | This grade needs your review |

Only the screen changes. The saved reason stays as it is, because the server compares it to decide what a student is shown.

## L. Secure Exams, Live proctor monitor (row 195, and audit one)

| Today | Proposed |
| --- | --- |
| Controls require the signed-in teacher role; there is no browser-stored proctor PIN. | See who is testing now. You can pause a test, add 5 minutes, or submit it. |

## The patches

| | Patch | sha256 | Tree on `870b3d781` | Meets, of the seven looks and behaviour patches |
| --- | --- | --- | --- | --- |
| B | `TEKS-WORDS` | `b9009c4f816c9ccccc7e35801b83edafcbc834ab5c82b368552bf18676ad8818` | `42d94184ce9d6312aa72606305c324507d25f173` | `TEKS-ROW-4-BOTH` (product lines), `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` (ledger or tests only) |
| C | `STUDENT-PROFILE-WORDS` | `17dd8e1bb26ed0957d15b9388e0d5b9f7144e551daa0c09a619b5814f2fb5d3b` | `87a7f27230c43485dee76e372ac450eceba011a0` | none |
| D | `NOT-ENOUGH-WORK-YET-WORDS` | `0cfa2335fc7053785596b88e5a1841bc831467529aff0db74aea645375bb35f8` | `e9615b470e312f29c29f7d6627f94bd2774bb73f` | none |
| E | `STUDENTS-INTRO-WORDS` | `53561c8f5c36639f66e43b04a2c0093c60e384db06ee473bc891b80754f9f3d9` | `1f1fbc7d6bfa3f94735b35aed82c94770647e4a5` | `STUDENTS-LIST-READS-CLEAR` (ledger or tests only) |
| F | `ANALYTICS-WORDS` | `2153a90419a6f1e43265204ce33b0170a2c403cf6bb78fb8bd5784ae2bb91a60` | `6d7b23fd1554a5856f05485f39f2465fbad29214` | none |
| G | `ACTION-CENTER-WORDS` | `7b20df2d3c81e47c21891c24e47a4ed5770a09618b0fdc5a11697c202af7b99c` | `b768c68c77c11bdbf94b2a2e7e11956e20cd3010` | `ACTION-CENTER-TABLE` (product lines) |
| H | `CASE-REVIEW-WORDS` | `f07ff2f95263e469d405fefd00f44497c3782452a83bf0e92ece90f9f60db503` | `fabcd43ba24a398a17cf095d0a54d96434166bda` | none |
| I | `PRACTICE-TEST-MESSAGE-WORDS` | `5155a757ff3b94d3c6214489e52e389ba74e4debc8d4799e804fb628b7704cd2` | `bc64a92227a7bb590bdd61fb192cc13238b7d978` | `SECURE-EXAMS-BUTTONS` (ledger or tests only) |
| J | `TEST-CHECKS-WORDS` | `f8c8adb7bb49a020307ab8a97e09386f32240d0d5dd0cd88496ae1e659c20354` | `2761da161968b21742e6fe4eafe21f4c36ad77ec` | none |
| K | `GRADE-EXPORT-REASON-WORDS` | `a0e649c3ebc6f47ac6a9686e2d94c39975603380c2395dee97057634d62eaca7` | `f7b08f921da37b6711432204ac32b8ecaea53cec` | none |
| L | `PROCTOR-MONITOR-WORDS` | `a700ccf2740f8fe27c3d586894a7c4132e350adb71602fcefd671c5fa0bfe5d9` | `107f76d602f26a0f74c4c081897d8bb6fb636a8f` | `SECURE-EXAMS-BUTTONS` (product lines) |

Where a patch meets product lines, the second of the two to land is re-cut by this lane.

## Checks on the wording patches

| Check | Result |
| --- | --- |
| Each patch's own tests | Pass, and red with the words put back |
| The existing tests that read the files each one changes | Pass. Expectations that pinned old words moved in the same patch, with the reason, in D, I, J and K |
| Switch ledger | Exit 0 for each, and for all eleven together |
| Build and first-load check, all eleven together | Exit 0 |
| Full platform suite on A to K together, as first cut | 22,169 run, 22,166 pass, 1 fail, 2 skipped. The failure was D's: a test that a new student is given no level looked for the word "Baseline". It now checks the state itself, and is red if a level is given too soon. The 77 test files that read that code pass. **A second full run is owed** |
| L, cut later | Its own test and the 53 that read its file pass. It is not in that suite, nor in the first-load table |
| Pictures | C, D, E, F, G, H, I and L are below. B's is owed with its re-cut. J has none: the test school's Test carries no checks. K has none: nobody is held back there |

**First load, by content, names held still.** Ten of the eleven were built together with D; D was also built alone.

| | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| D alone, compressed | 0 | 5 more | 8 more |
| D alone, as written | 0 | 6 fewer | 8 fewer |
| All eleven, compressed | 0 | 5 more | 3 more |
| All eleven, as written | 0 | 6 fewer | 24 fewer |

D's label is in files a student's page also loads. Its text is shorter; it compresses a few bytes worse.

## Pictures

The plain test school of `tests/browser/teacherWorkflow`, today's teacher view, 1366 by 768, through the side menu. The patches were applied together, so a picture can show more than one.

**C and D, a student's profile**

![Before and after](pictures/words-student-profile.jpg)

**D and E, Students**

![Before and after](pictures/words-students.jpg)

**F, Analytics**

![Before and after](pictures/words-analytics.jpg)

**G, Action Center**

![Before and after](pictures/words-action-center.jpg)

**H, Case review, Print & export**

![Before and after](pictures/words-case-review.jpg)

**I and L, Secure Exams**

![Before and after](pictures/words-proctor-monitor.jpg)

