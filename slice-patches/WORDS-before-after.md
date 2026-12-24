# Wording changes for the owner: today's words and the proposed ones

> **Drawn in the wrong font (23 December, 14:12 UTC).** Every picture on this page, and every measurement made by hand (what fits on a line, what does not scroll sideways), was made in Inter. CI, and a computer without Inter, may draw in DejaVu Sans, which is wider. **The measurements are not counted until they are made again in CI's fonts, and the pictures for the owner are to be taken again.** Formulas in them were also drawn without the math fonts. The words and what each patch does are not affected.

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
| structural complexity, independent of depth | the hardest questions they get right most of the time, 1 to 5 |

## D. Students, Grades, Home, Weekly Path, Analytics, a student (row 47)

| Today | Proposed |
| --- | --- |
| Establishing Baseline | Not enough work yet |

The same label is on every teacher screen that shows a student's level, so all of them change together.

**For the owner with this one:**

- **It adds a few bytes to the first page load, landed by itself:** 5 for a student and 8 for a teacher, compressed (audit three, main `5083a3cd6aac`). The text is shorter; it only compresses a little worse. With this lane's fixes landed as well, both first loads are smaller than today. **Recommendation:** yes, and land it after the fixes.
- **"Not enough work yet" can stand beside a student with a lot of work.** A level needs 12 pieces of work, on 3 standards, of 2 kinds. A student with 40 pieces of one kind reads "Not enough work yet". Today's "Establishing baseline" has the same limit, but does not say why. **Recommendation:** keep the short words; the student's own page says what is missing.
- **One line elsewhere keeps the old words:** Home's class summary says "3 students are still establishing a baseline" (`classOverview.js:211`). It is not in this patch.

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

**HELD, 24 December, 01:33 UTC.** Audit three: nine of these ten check lines say more than their check tests. The words to be asked for are in the entry of 01:40 UTC on `docs/handoffs/lanes/polish-fixes-teacher-data.md`. Do not land this cut.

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
| No secure answer key is serialized to student clients | No Test answers are sent to a student's device |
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
| B | `TEKS-WORDS` | `eed474506017580a2d0ad6e030bc3b4178b28c78bba52bd0dd1867ab2949e241` | `7e5f7687711c31f21a39697043241a865c76929f` on main `0d0883f236ff` (cut again 23 December, 14:05 UTC: see "Cut again" at the end) | `TEKS-ROW-4-BOTH` (product lines), `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` (ledger or tests only) |
| C | `STUDENT-PROFILE-WORDS` | `5f67eff6e391ba273635a798ba3782e8a5b698c4eb9df317a6aa2bc393c230ad` | `f6b675bc99548dd9f6633ef51b53592fb89717a3` on main `5083a3cd6aac` (cut again; one hint changed, see the end) | none |
| D | `NOT-ENOUGH-WORK-YET-WORDS` | `0cfa2335fc7053785596b88e5a1841bc831467529aff0db74aea645375bb35f8` | `49ba499783eac93a1413aab8a2407559336d873a` | none |
| E | `STUDENTS-INTRO-WORDS` | `53561c8f5c36639f66e43b04a2c0093c60e384db06ee473bc891b80754f9f3d9` | `2d6cd1f7eacc54ccd68783b3b70980f407a3a447` | `STUDENTS-LIST-READS-CLEAR` (ledger or tests only) |
| F | `ANALYTICS-WORDS` | `2153a90419a6f1e43265204ce33b0170a2c403cf6bb78fb8bd5784ae2bb91a60` | `03d511273256a89d0c8c1ab456b6211641341967` | none |
| G | `ACTION-CENTER-WORDS` | `7b20df2d3c81e47c21891c24e47a4ed5770a09618b0fdc5a11697c202af7b99c` | `21d7867c990332e6dd634d9f422b7287597395af` | `ACTION-CENTER-TABLE` (product lines) |
| H | `CASE-REVIEW-WORDS` | `f07ff2f95263e469d405fefd00f44497c3782452a83bf0e92ece90f9f60db503` | `d7b31e1bd059f9a9530be257abec13c0a23b30db` | none |
| I | `PRACTICE-TEST-MESSAGE-WORDS` | `5155a757ff3b94d3c6214489e52e389ba74e4debc8d4799e804fb628b7704cd2` | `920cdb50a10111deaa222d212a6cb58240b7332b` | `SECURE-EXAMS-BUTTONS` (ledger or tests only) |
| J | `TEST-CHECKS-WORDS` (cut again 23 December on `5083a3cd6aac`; one sentence changed, see the end) | `158bf53753b91562caf86dadb5253cf8b3a295e64a7da383aa05457c4c178ae2` | `6247eb52e06e3df5a5aa24982c198ac00c24261e` | none |
| K | `GRADE-EXPORT-REASON-WORDS` | `d1e626d9b1e32d613efed0237e64835e757c7e0909e03db6a859e16c42deae35` | `e58ae1ddc161baf234b90ff8bfe0a18578364a30` on main `498674247c56` (cut again; ledger rows only) | none |
| L | `PROCTOR-MONITOR-WORDS` | `5e68de11cd2f4b828407d7c9e0b8b4c22b0b34ad8113ec279d407ab5d40185c1` | `f9852691d9d88c4b00e2ea9f9ed014caef1e279d` on main `0d0883f236ff` (cut again for main's new question before Submit; the words are the same) | `SECURE-EXAMS-BUTTONS` (product lines) |
| M | `PARENT-CONTACTS-WORDS` | `3ae5370f92a24cd663280d2799fa21208f0029092e3cacb0b2f432c9eecea6bf` | `d9c07b93356a2296373d85014013cfd0fa9741b1` | none of the seven; `PARENT-CONTACTS-FORM` of batch three (product lines) |
| N | `GRADES-DETAILS-WORDS` | `83d96966317b74e1aac81afb9fe4050fe36be22a17dea3f397e2a9dc50737c16` | `f00a5070b5a76a071cbbccca3f6f6676affb0f14` on main `5083a3cd6aac` (cut again 23 December, ledger record only; the words are those of the 14:05 cut, see "Cut again" at the end) | none of the seven; `GRADES-DETAILS-QUESTION-TEXT` (product lines); B (one ledger record) |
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

**The second form, if the answer is no:** `GRADES-DETAILS-WORDS-NO-BUILD-SETTING`, sha256 `0d3945d75cd4f12041e51329119298443f0c69ec1e2ec15aa5cc74521dbfe74f`, tree `bd9b8aa7ff75c9b59351d467464588591162b4d9` on main `5083a3cd6aac` (cut again, as N was). It is N without the setting: the same words on screen. Its 7 tests pass and the ledger exits 0. Alone it added 0 bytes as first cut; this cut is not measured yet. **It must not land with B**, which would then wait: together they add the 8 and 21 bytes. Land one form of N, never both.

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
| B | `TEKS-WORDS-AFTER-ROW-4-BOTH` | `TEKS-ROW-4-BOTH` | `aadf58f34c40db4b6cec54bf7f92cf94a87269fa80e07a39042b7c135142ab04` | `c61c27db3d2eb75f4cf326b62855538a51694f67`, on `0d0883f236ff` (cut again) |

## Cut again, 23 December, on main `0d0883f236ff`: N, its second form, B and its second form

**1. Every kind of question, and what a teacher reads.** Asked for by audit three and the lanes lead before the owner is asked. The first cuts gave words to three kinds and spelled out the code name of the rest, so a teacher would have read "Literal", "System" or "Graphing2". Now each of the 55 kinds is listed. Most use the name the app already gives that kind or its tool.

Today the screen shows the first column as it is.

| Stored | The cut before | Now |
| --- | --- | --- |
| `algebra` | Algebra | **Equation solving** |
| `calculatorTechnique` | Calculator technique | Calculator technique |
| `complexPlaneLab` | Complex plane lab | Complex plane lab |
| `constraintFunctionBuilder` | Constraint function builder | **Build a function** |
| `contextInterpretation` | Context interpretation | **Interpret a point in context** |
| `dataModelingLab` | Data modeling lab | Data modeling lab |
| `exponentialLogBridge` | Exponential log bridge | **Exponentials and logarithms** |
| `expressionMeaning` | Expression meaning | **Meaning of an expression** |
| `figureMatch` | Figure match | **Match figures** |
| `fraction` | Fraction | **Fraction answer** |
| `freeResponse` | Typed answer | Typed answer |
| `functionCharacteristics` | Function characteristics | **Graph and describe a function** |
| `functionGraph` | Function graph | **Draw a graph** |
| `functionInvestigation` | Function investigation | Function investigation |
| `functionInvestigation2` | Function investigation | Function investigation |
| `functionOperationsLab` | Function operations lab | **Function operations** |
| `graphAnalysis` | Graph analysis | **Analyze a graph** |
| `graphChoicePreview` | Graph choice preview | **Choose a graph** |
| `graphComparison` | Graph comparison | **Compare graphs** |
| `graphScenarioMatch` | Graph scenario match | **Match graphs to scenarios** |
| `graphStory` | Graph story | **Write a graph story** |
| `graphing` | Graphing | **Read a graph** |
| `graphing2` | Graphing | Graphing |
| `intervalNumberLine` | Interval number line | **Number line and intervals** |
| `inverseCompositionLab` | Inverse composition lab | **Inverses and composition** |
| `linearTableWorkbench` | Linear table workbench | **Linear table** |
| `literal` | Literal | **Literal equation** |
| `matrixLab` | Matrix lab | Matrix lab |
| `modelingLab` | Modeling lab | Modeling lab |
| `multiAnswer` | Several answers | Several answers |
| `multipleChoice` | Multiple choice | Multiple choice |
| `numberLine` | Number line | **Number line choice** |
| `numeric` | Numeric | **Number answer** |
| `openSortBoard` | Open sort board | **Sorting** |
| `orderedPair` | Ordered pair | Ordered pair |
| `parabolaGeometryLab` | Parabola geometry lab | Parabola geometry lab |
| `polynomialWorkshop` | Polynomial workshop | Polynomial workshop |
| `radicalWorkshop` | Radical workshop | Radical workshop |
| `regressionCalculator` | Regression calculator | Regression calculator |
| `relationMapping` | Relation mapping | **Mapping diagram** |
| `relationshipModel` | Relationship model | **Model a relationship** |
| `representationBridge` | Representation bridge | **Multiple representations** |
| `representationMatch` | Representation match | **Match representations** |
| `responseFormats` | Response formats | **Answer formats** |
| `sequenceExplorer` | Sequence explorer | Sequence explorer |
| `shortAnswer` | Short answer | Short answer |
| `signSolutionAnalyzer` | Sign solution analyzer | **Signs and solutions** |
| `solutionReview2` | Solution review | Solution review |
| `stepAlgebra` | Step algebra | **Step-by-step solving** |
| `stepAlgebra2` | Step algebra | **Step-by-step solving** |
| `system` | System | **System of equations** |
| `systemsWorkspace` | Systems workspace | Systems workspace |
| `table` | Table | **Table completion** |
| `text` | Text | **Typed answer** |
| `transformationsLab` | Transformations lab | Transformations lab |

Bold: changed by this cut. A kind that is not in the list reads "Other kind", and a question with no kind reads "Question", never a code.

**Held by** `tests/platform/questionKindWords.test.mjs`, in all four patches. It reads the app's own three lists of kinds, so a kind added later fails until it has words. Red, each tried: a kind taken out of the list; "Literal"; "Relation mapping"; the code name shown for an unknown kind; a new tool with no words.

The four patches carry the same two files, so take N and B from the same cut.

**2. A third browser check that opens a card by its heading (N and its second form).** `tests/browser/teacherWorkflow/responseInspectorJourneys.mjs`, CI's job `teacher-case-review`. It was missed when the first two were changed.

| Line | Main | Now |
| --- | --- | --- |
| 136 | `Question ${number} · ${type}` | `Question ${number} · ${kind} · Counts` |
| 143, 144 | `multiAnswer` | `Several answers` |
| 145 | `graphing2` | `Graphing` |
| 146 | `table` | `Table completion` |
| 147 | `stepAlgebra` | `Step-by-step solving` |
| 150 | `entry.type` | `entry.kind` |

- **Main's own copy on the patched app exits 1:** its journey R1 finds no card, at both sizes. R2, which does not use the heading, passes.
- **As strict:** the same five cards and the same checks inside each. The heading is now held one word further. Audit three read the cut before this one: "as strict as main's". Lines 146 and 147 have new words since.
- **The changed check on the patched app exits 0,** in CI's fonts, with the rest of its job: tree `788dbc85242e` on main `c9734b4b6bbe`, 14:22 UTC.

### J, `TEST-CHECKS-WORDS`, cut again on main `5083a3cd6aac`

**One sentence the owner is asked about has changed,** by audit three's reading: "No answers are sent to a student's device" is now "No **Test** answers are sent to a student's device". The check reads only the Test's own plan, so the first said more than is checked.

The first cut left one of main's tests expecting an old sentence; CI would have gone red.

- **Named test edit:** `tests/integration/testCycleRichToolCertification.test.mjs:202`. Old: "All 7 secure questions can render using their required MathMaster tools". New: "All 7 questions can be shown with the tools they need". It compares the whole sentence, as before.
- Main's own copy on the patched app: exit 1, 7 of 8, at that line only. The new copy: exit 0, 8 of 8.
- `docs/architecture/secure-rich-question-runtime.md` quotes the sentence and changes with it. The switch-ledger note names all four edited tests.
- It still changes `functions/shared/testCyclePreflight.mjs` and needs a functions deploy.

### C, `STUDENT-PROFILE-WORDS`, cut again on main `5083a3cd6aac`

**One hint the owner is asked about has changed,** by audit three's reading. Beside "Working difficulty", "how hard the questions are now, from 1 to 5" is now "the hardest questions they get right most of the time, 1 to 5". The number is the highest level at which the student got at least 70% right, of three questions or more; it is not the level of the questions they are given now.

It clashes with `EV-1` (`36a0fefdb5e9`, the coordinator reports lane, held, behind a switch) in the box a student without a level gets: lines 144 to 152 of `StudentLearningProfileView.jsx` on this main. The second to land is cut again. `EV-1` has its own sentence there for when its switch is on; this patch does not reword it.

### L and `SECURE-EXAMS-BUTTONS`: one form for each order

They change the same line of `ProctorLiveMonitor.jsx` and the same ledger record. Land one plainly, then the other in its second form. Both orders give the same screen.

| Lands first | Lands second | sha256 of the second | Tree, on `5083a3cd6aac` |
| --- | --- | --- | --- |
| `SECURE-EXAMS-BUTTONS` | `PROCTOR-MONITOR-WORDS-AFTER-SECURE-EXAMS-BUTTONS` | `a393a3daf399f89929f2d19dda9024022f03bcb8f66a990dd115797436098f6b` | `9a6e46d52fffe65e26f1806a6eabb361dbfc9d4d` |
| `PROCTOR-MONITOR-WORDS` | `SECURE-EXAMS-BUTTONS-AFTER-PROCTOR-MONITOR-WORDS` | `1f566214562352dafb70ca7bf2885ba3c79d63a778c2d3bafaae24687006f13c` | `0723d276ce50f242074329fdc0fa4e79786e3ec2` |
