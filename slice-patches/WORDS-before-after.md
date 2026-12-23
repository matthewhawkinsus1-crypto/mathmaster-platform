# Wording changes for the owner: today's words and the proposed ones

**Each one waits for the owner's yes.** Thirteen patches, B to N, one per screen or part of one. They were cut on main `870b3d781` and apply unchanged on main now, `5f52032a5`. They change words only. Yes or no can be given to each by its letter.

## A. Withdrawn

The title of the Grades page (row 9). Row 9 stays with the integrator's polish fixes lane, and page names with its teacher view lane. Its patch is removed; the other letters keep their places.

## B. TEKS & Mastery (row 4 and 38, and one from the goal setting lane)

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

The words of the checks come from the server, so this one needs a functions deploy. The functions that send them: `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms` and `publishAssignmentToClassroom`. The error message that quotes the heading changes with it.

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

## M. Parent Contacts (row 158)

| Today | Proposed |
| --- | --- |
| All classes · records stay connected by canonical student ID. | All classes. Contacts follow a student who changes class. |

## N. Grades, Details for a student (rows 10b and 42)

| Today | Proposed |
| --- | --- |
| 0% credit, on a question nobody answered | Not answered |
| Question 1 · freeResponse · Grade ×1 | Question 1 · Typed answer · Counts 1× |

No grade changes. A question answered wrong still says "0% credit".

## O. Action Center, when it has no rows (coordinator's first hour, rank 23)

| | Today | Proposed |
| --- | --- | --- |
| No filter chosen | No open actions match these filters. | No open actions to show right now. |
| A class or an action type chosen | No open actions match these filters. | The same |
| Completed chosen | No completed actions match these filters. | The same |

While grade exports are still being checked it says neither, as before.

The first cut said "Nothing is waiting here right now." Audit three showed that this can be false: when family follow-ups load late or fail, the screen is not told. The new sentence says only what is on the screen.

## P. Grade Export, a class with nothing waiting (this lane's walk)

**WITHDRAWN, 23 December, in favour of `GRADE-EXPORT-ALREADY-EXPORTED` (`8b58c891`) on `claude/lane-demo-evidence-screens`.** Ruled by the lanes lead: both cure the same line and only one may land. The file is kept. Do not apply it.

| A class where | Today | Proposed |
| --- | --- | --- |
| Every lesson the button selects was exported already | Select all 1 exportable, under "To export 0" | Select all 1 already exported |
| Any of them was not | Select all 2 exportable | The same |

What the button selects does not change. In the new teacher view it is under TEAMS, Files (CSV).

## The patches

| | Patch | sha256 | Tree on main `5f52032a5` | Meets, of the seven looks and behaviour patches |
| --- | --- | --- | --- | --- |
| B | `TEKS-WORDS` | `b5572f5204e4a10e9b11de1f4e5b7bb8d718f4504dac1199f36c66dab1e6c9f0` | `e9c850fbf6cf98e67ea7cf1a7f9bad24572eca4d` on main `474dd9eef5ed` (cut again 23 December, 13:22 UTC: see "Cut again" at the end) | `TEKS-ROW-4-BOTH` (product lines), `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` (ledger or tests only) |
| C | `STUDENT-PROFILE-WORDS` | `17dd8e1bb26ed0957d15b9388e0d5b9f7144e551daa0c09a619b5814f2fb5d3b` | `c9cd7c9f0a07adf5e9d0726fa85b89ebb310aa95` | none |
| D | `NOT-ENOUGH-WORK-YET-WORDS` | `0cfa2335fc7053785596b88e5a1841bc831467529aff0db74aea645375bb35f8` | `49ba499783eac93a1413aab8a2407559336d873a` | none |
| E | `STUDENTS-INTRO-WORDS` | `53561c8f5c36639f66e43b04a2c0093c60e384db06ee473bc891b80754f9f3d9` | `2d6cd1f7eacc54ccd68783b3b70980f407a3a447` | `STUDENTS-LIST-READS-CLEAR` (ledger or tests only) |
| F | `ANALYTICS-WORDS` | `2153a90419a6f1e43265204ce33b0170a2c403cf6bb78fb8bd5784ae2bb91a60` | `03d511273256a89d0c8c1ab456b6211641341967` | none |
| G | `ACTION-CENTER-WORDS` | `7b20df2d3c81e47c21891c24e47a4ed5770a09618b0fdc5a11697c202af7b99c` | `21d7867c990332e6dd634d9f422b7287597395af` | `ACTION-CENTER-TABLE` (product lines) |
| H | `CASE-REVIEW-WORDS` | `f07ff2f95263e469d405fefd00f44497c3782452a83bf0e92ece90f9f60db503` | `d7b31e1bd059f9a9530be257abec13c0a23b30db` | none |
| I | `PRACTICE-TEST-MESSAGE-WORDS` | `5155a757ff3b94d3c6214489e52e389ba74e4debc8d4799e804fb628b7704cd2` | `920cdb50a10111deaa222d212a6cb58240b7332b` | `SECURE-EXAMS-BUTTONS` (ledger or tests only) |
| J | `TEST-CHECKS-WORDS` | `f8c8adb7bb49a020307ab8a97e09386f32240d0d5dd0cd88496ae1e659c20354` | `3ea281f5c39be4c7a10b17f53d5ae07cd3afefc8` | none |
| K | `GRADE-EXPORT-REASON-WORDS` | `a0e649c3ebc6f47ac6a9686e2d94c39975603380c2395dee97057634d62eaca7` | `f1349b002cdb5164c1e9840751d501d6550bc344` | none |
| L | `PROCTOR-MONITOR-WORDS` | `a700ccf2740f8fe27c3d586894a7c4132e350adb71602fcefd671c5fa0bfe5d9` | `41f8e7b170df96d53d30ea45163b084bf7e13df8` | `SECURE-EXAMS-BUTTONS` (product lines) |
| M | `PARENT-CONTACTS-WORDS` | `3ae5370f92a24cd663280d2799fa21208f0029092e3cacb0b2f432c9eecea6bf` | `d9c07b93356a2296373d85014013cfd0fa9741b1` | none of the seven; `PARENT-CONTACTS-FORM` of batch three (product lines) |
| N | `GRADES-DETAILS-WORDS` | `88bd34d6c2b871913a9581e4e979434541a45d8586ade9da87d55e9c1e805a8b` | `183a6c918f76e8d437021ac0d8f63fb768dfa305` on main `474dd9eef5ed` (cut again 23 December, 13:22 UTC: see "Cut again" at the end) | none of the seven; `GRADES-DETAILS-QUESTION-TEXT` (product lines); B (one ledger record) |
| O | `ACTION-CENTER-EMPTY-WORDS` | `2e02a29506c3dd829340e8d8a22796ec547364e42e160fab5e40dea96a093c18` | `be20cbc8c2e8b00d054c84db9d339366a7ce43d3`, on `44403d0d1` after `ACTION-CENTER-TABLE` | It goes on top of `ACTION-CENTER-TABLE` (product line) |
| ~~P~~ | `GRADE-EXPORT-SELECT-WORDS`, **withdrawn** | `d5bbdeb39b524d1eea6bb91d629de3f37a267860db1be63deebc2a6ab047f530` | `18a5240aa393cee75c4655229f0dd2bc2e94a1a9`, on `e9327740c` | none; K (one ledger record) |

Where a patch meets product lines, the second of the two to land is re-cut by this lane.

## Checks on the wording patches

| Check | Result |
| --- | --- |
| Each patch's own tests | Pass, and red with the words put back |
| The existing tests that read the files each one changes | Pass. Expectations that pinned old words moved in the same patch, with the reason, in D, I, J and K |
| Switch ledger | Exit 0 for each, and for B to M together |
| Build and first-load check: B to M together, N alone, B to N together | Exit 0 |
| Full platform suite on A to K together, as first cut | 22,169 run, 22,166 pass, 1 fail, 2 skipped. The failure was D's: a test that a new student is given no level looked for the word "Baseline". It now checks the state itself, and is red if a level is given too soon. The 77 test files that read that code pass. **The second run, on B to N together on `5f52032a5` (tree `4da7d044c140b0236127af63b4a0d58dbab8f028`), 23 December, 01:33 to 02:03 UTC: 22,189 run, 22,187 pass, 0 fail, 2 skipped.** It ran in 24 parts, four at a time, one worker each; every part exited 0 and the counts are the parts added up. N is in it with the `vite.config.js` lines; the second form of N is not. Main then moved to `06dfdc163`: every wording patch applies there, ledger exit 0, and main changed none of their files. The suite was not run again there. Lint exits 0 |
| Pictures | B to I, L, M and N are below. J has none: the test school's Test carries no checks. K has none: nobody is held back there |

**First load, by content, names held still.** B to M, N alone, and B to N were built on `5f52032a5`; D alone on `870b3d781`.

| | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| D alone, compressed | 0 | 5 more | 8 more |
| D alone, as written | 0 | 6 fewer | 8 fewer |
| B to M, compressed | 0 | 5 more | 8 more |
| B to M, as written | 0 | 6 fewer | 8 fewer |
| N alone, compressed and as written | 0 | 0 | 0 |
| B alone, compressed and as written | 0 | 0 | 0 |
| B and N, compressed and as written | 0 | 0 | 0 |
| **B to N, compressed** | 0 | **5 more** | **8 more** |
| B to N, as written | 0 | 6 fewer | 8 fewer |

D's label is in files a student's page also loads. Its text is shorter; it compresses a few bytes worse.

**N was re-cut on 23 December, so that B and N together add nothing.** As first cut, the two together added 8 compressed bytes for a student and 21 for a teacher: both use one small file, the build gave it a file of its own, and the first load listed that file's name. The lanes lead did not accept those bytes. What the two share is words and one rule (a kind with no words is its own name spelled out), so it was not copied into each. N now carries a build setting in `vite.config.js` that keeps the small file with the student name link, the only file both screens load that is not in the first load.

- **On main alone, the setting changes no file of the built site**, compared file by file with names held still.
- **B is unchanged.** Alone it adds 0 without the setting.
- **The words travel with the name link**, so other teacher pages that show it also load them (about 300 bytes, not in the first load).

### N is held: it changes `vite.config.js`

**`GRADES-DETAILS-WORDS` waits for the integrator's yes for `vite.config.js`**, as well as the owner's yes for the words.

**The lines it adds:** 12, in one block inside `build`, between `manifest: true,` and `modulePreload:`. Nothing is changed or removed.

```js
      // A question's kind in words ships with the name link, the one small file every
      // screen that uses it already loads. In a file of its own, its NAME would be
      // listed in everyone's first load. Neither file moves anything else with it
      // (tests/platform/gradesDetailsWords.test.mjs).
      rolldownOptions: {
        output: {
          codeSplitting: {
            includeDependenciesRecursively: false,
            groups: [{ name: 'StudentNameLink', test: /\/src\/(?:components\/common\/StudentNameLink\.jsx|platform\/question\/questionKindWords\.js)$/ }],
          },
        },
      },
```

**Independent of the solver's 5C and of teacher help.** Both of those add an import at the top and a line inside `define`; N touches neither place.

| Tried on `5f52032a5` | Result |
| --- | --- |
| Solver 0 to 5C (`restack-5f52032a/`, at `87b60d1b9`), then N | Every patch applies with plain `git apply`. Tree `274933a66e5603e1a27199ecf9bae76f91a82dc4` |
| N, then solver 0 to 5C | The same, and **the same tree** |
| Switch ledger, each last patch on its parent | Exit 0 in both orders |
| 5D and 5E on top | Apply cleanly. Tree `0b68a86c15a1dc3f36571585dbaf94b7ed1f899a` |
| N's test, the tests that read `vite.config.js`, and the solver chain's own, on the joined tree | 391 run, 391 pass |
| First load, N added to 0 to 5C | 0 on all three pages |
| The solver's button and teacher help both on, with and without N's 12 lines | No file of the built site differs. The solver's switch does change the build. **Teacher help's does not yet: on this main no screen reads it**, so for teacher help this shows only that the lines do not meet |

**The build tool's caution.** With `includeDependenciesRecursively: false` it warns of circular files. The small file imports nothing, so it cannot close a circle; N's test holds that.

**The second form, if the answer is no:** `GRADES-DETAILS-WORDS-NO-BUILD-SETTING`, sha256 `334d549ebc1898b1987d14dd87b2b1a2ac5d06b281e031c5339b2bd8ea2e81eb`, tree `bf686df4ac24ab5e1ea76d1d51c2b348b5c16a36` on main `474dd9eef5ed` (cut again, as N was). It is N without the setting: the same words on screen. Its 3 tests pass and the ledger exits 0. Alone it added 0 bytes as first cut; this cut is not measured yet. **It must not land with B**, which would then wait: together they add the 8 and 21 bytes. Land one form of N, never both.

### O, checked by itself

| Check | Result |
| --- | --- |
| Its own test, `tests/platform/actionCenterEmptyWords.test.mjs` | 4 pass. Six planted faults, each red |
| The test files that read this screen or this journey | 331 run, 331 pass. `actionCenterSpeed.test.mjs` holds the line word for word; its expectation has the new sentence, with the reason beside it, and is still red when the wait for grade exports is taken out |
| The browser journey `actionCenterReopenJourneys.mjs`, which now looks for both sentences | Passes at 1366 by 768 and 390 by 844, on the plain test school's development server. With the wait taken out, it is red, and **the journey as it was on main passes**, so it had to change. Its count of grade listeners is checked only on a production build, which was not run |
| First load, by content | 0 on all three pages |
| Ledger and build | Exit 0, each |
| Full platform suite, on this patch's own tree | 22,164 run, 22,162 pass, 0 fail, 2 skipped. In 24 parts, counts added up. Lint exit 0 |
| Network | Every outside address blocked and logged; six real hosts were refused first, on both ways the scripts open pages; nothing else tried to leave |

### P, checked by itself

**Re-cut after audit three; the first cut (`b81d6449`) is withdrawn.** It said "already exported" whenever nothing was waiting, and a lesson that is not due yet, with one student's grade already final, can be selected and has never gone out. It now says so only when every lesson was exported.

Its own test: 2 pass, four planted faults, all red, the audit's case among them. The 255 tests in the files that read this screen pass. The repository's Grade Export journey (J) passes at 1366 by 768; it presses this button. Ledger exit 0. First load 0 on all three pages. On screen in the demo school at 1366 and 1024 by 768, in the shared rig, proved first. The first cut's full suite on its own tree: 22,161 run, 22,159 pass, 0 fail, 2 skipped, in 24 parts, counts added up. Lint exit 0. The re-cut passed with batch five: 22,195 run, 22,193 pass, 0 fail, 2 skipped, in 24 parts, counts added up. Lint exit 0 (`slice-patches/README.md`).

## Pictures

The plain test school of `tests/browser/teacherWorkflow`, today's teacher view, 1366 by 768, through the side menu. The patches were applied together, so a picture can show more than one.

**B, TEKS & Mastery, Item Analysis**

![Before and after](pictures/words-teks.jpg)

**M, Parent Contacts**

![Before and after](pictures/words-parent-contacts.jpg)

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

**N, Grades, a student's Details**

Reached by Grades, Algebra I Period 1, Slope Foundations, Details. "Not answered" is not in view: this student answered every question.

![Before and after](pictures/words-grades-details.jpg)

**O, Action Center with no rows**

The test school always has rows here, so for this picture alone the list was emptied in a scratch copy. That is why the side menu still says (3). The rest is the real screen, reached by the side menu.

![Before and after](pictures/words-action-center-empty.jpg)

**P, Grade Export**

The demo school. Before has one class chosen, after has all classes; look at the button on the right.

![Before and after](pictures/words-grade-export-select.jpg)

## Second forms, 23 December, on main `c9734b4b6`

Each says the same words as its first form, cut to go on top of the fix it meets. Take one form of each, never two.

| Letter | Patch | On top of | sha256 | Tree |
| --- | --- | --- | --- | --- |
| G | `ACTION-CENTER-WORDS-AFTER-TABLE` | `ACTION-CENTER-TABLE` | `42be09241860aa4763e37ec702157d3277dba23ed2676cadcf16015853cd5f0a` | `16b924cc7429e44c08f671de0b5e5542bf84598f` |
| B | `TEKS-WORDS-AFTER-ROW-4-BOTH` | `TEKS-ROW-4-BOTH` | `b981e3e7108d5b1dfe9388e5133d456d6138176c916ac26b5ce0bd677f106ccb` | `e3c6c0c2219a0fecbab99e33bdf280924c272f6b`, on `474dd9eef5ed` (cut again) |

## Cut again, 23 December, on main `474dd9eef5ed`: N, its second form, B and its second form

**1. A number no teacher should see.** A kind with no words of its own is its stored name spelled out. Two stored names end in a build number, and the first cuts would have shown it. This is for the owner to see with N and B: the rule is the same, the number is left out.

| Stored | First cut | Now |
| --- | --- | --- |
| `graphing2` | Graphing2 | Graphing |
| `stepAlgebra2` | Step algebra2 | Step algebra |

Held by a new test in `gradesDetailsWords.test.mjs` (N) and two lines in `teksWords.test.mjs` (B). Each is red with the number put back. The four patches carry the same file, so take N and B from the same cut.

**2. A third browser check that opens a card by its heading (N and its second form).** `tests/browser/teacherWorkflow/responseInspectorJourneys.mjs`, CI's job `teacher-case-review`. It was missed when the first two were changed.

| Line | Main | Now |
| --- | --- | --- |
| 136 | `Question ${number} · ${type}` | `Question ${number} · ${kind} · Counts` |
| 143, 144 | `multiAnswer` | `Several answers` |
| 145 | `graphing2` | `Graphing` |
| 146 | `table` | `Table` |
| 147 | `stepAlgebra` | `Step algebra` |
| 150 | `entry.type` | `entry.kind` |

- **Main's own copy on the patched app exits 1:** its journey R1 finds no card, at both sizes. R2, which does not use the heading, passes.
- **As strict:** the same five cards and the same checks inside each. The heading is now held one word further.
- **Not run yet:** the changed check on the patched app. It is next in the queue.
