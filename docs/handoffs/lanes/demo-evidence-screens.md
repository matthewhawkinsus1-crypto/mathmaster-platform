# Lane: demo evidence screens (status)

Branch `claude/lane-demo-evidence-screens`, from `main` `5f52032a5c5c`. Newest first.

## 23 December 2026: the class page's "Check delivered rigor" button (HELD patch)

**Reads:** 0 to open the page. 343 when pressed, for a made-up class of 30 with 10 students' answers kept. At most 300 a student, so **9,000 for a class of 30**.

**For the owner, in one sentence:** the class page gets the "Check delivered rigor" button it was meant to have; nothing extra is read until a teacher presses it.

| | |
| --- | --- |
| Patch | `slice-patches/CLASS-PAGE-RIGOR-CHECK.patch`. **Held:** `src/ClassesWorkspace.jsx` waits for the integrator's word by file; then the audit and the owner's yes |
| sha256 | `d657d1c59c05d018622793bf3146cfcb0742b515e36199727526a34f2c5863f1` |
| Base, tree after | `main` `e9327740ce0d`, tree `5a369bb34ea9a165c4a6f67b34c6a2b5e60695dc` |
| Files | `src/ClassesWorkspace.jsx` (draws it); new `src/components/teacher/ClassRigorCheck.jsx`; **`src/app/teacher/controls/gradebookNavigation.js`** (one line, below); its test, notes and ledger records |
| Server functions | None |

**No class list and no student is fetched, filtered or listed another way.** The button takes the ids of the students the page already shows.

**The one line in `gradebookNavigation.js`:** a history that failed to load was kept as an empty one, so a failure would have read as "no answered question". It is now kept as unread. The Gradebook reads the two the same way, and a test holds that.

| What a teacher sees | Words |
| --- | --- |
| Before pressing | See whether MathMaster changed the difficulty of any question this class was given. **Check delivered rigor** |
| While it reads | Reading the delivery history of 30 students… **Reading…** (cannot be pressed twice) |
| The answer | The Class overview's own sentence, unchanged |
| Nothing recorded | No answered question is on record for this class yet. |
| Some could not be read | …The history of 2 students was not read and is not counted. **Try again** |
| None could be read | The delivery history could not be read just now. Nothing was changed. Try again in a moment. **Try again** |

| Check | Result |
| --- | --- |
| New tests | 7 of 7 |
| Planted faults | 8, all red |
| On screen, behind the block | [The button](demo-evidence-screens/25-class-page-button.jpg) and [its answer](demo-evidence-screens/26-class-page-answer.jpg) in today's view; the button in the new view and at 390 wide. **The two failure messages were not seen on screen**, only in the test. The one line in the loader was shortened after the walk |
| Ledger, lint, build, first-load check | Exit 0 each |
| First load, by content, names held still | Nothing added: sign-in 135,293 and student home 698,445, the same; teacher home 808,997, 14 fewer |
| Full platform suite | With the other five, below: **still running** |

## 23 December 2026: CCMR Readiness (HELD patch), and why the class page had no button

### CCMR Readiness counts the exam-style questions a class answered in its lessons

**Best landed with or after EV1.** If it lands first, the transfer and exam question columns fill, but the course column stays a dash, and a student with five or more exam-style answers still reads "Too little exam-style evidence".

**For the owner, in one sentence:** CCMR Readiness said no student had met an exam-style question even when they had answered some in class; it now counts them, and says plainly that practice tests and My Math Path are not counted there.

| | |
| --- | --- |
| Patch | `slice-patches/CCMR-COUNTS-LESSON-EXAM-QUESTIONS.patch`. **Held:** waits for the lanes lead, the audit and the owner's yes |
| sha256 | `92c27206dd8eae81320d7555332747aac8eb74afeb9468d4abc9014bf7281840` |
| Base, tree after | `main` `e9327740ce0d`, tree `1c541989993f2042a43f6beb4847218c2c7b6278` |
| Files | `src/TexasStandardsDashboard.jsx`, `src/platform/teacher/ccmrReadiness.js` (three sentences); new `src/platform/mastery/examStyleTransfer.js`; its test, one moved expectation in `ccmrReadiness.test.mjs`, notes and ledger records |
| Server functions | None |

| Words today | Proposed |
| --- | --- |
| 1 student have met no exam-style question | 1 student has answered no exam-style question in a lesson |
| Nothing on this screen says anything about their college readiness… | Practice tests and My Math Path are not counted here. Nothing on this screen says anything about their college readiness… |
| This student has not met any exam-style question yet… | This student has not answered an exam-style question in a lesson yet… |

**Cut another way than my first claim said.** The claim put the exam's name on the shared evidence row. A student's plan and week read that row, so it would have changed them. The figures are now worked out for this one view.

**Does it meet the coordinator lane's EV1 build?** Its branch holds no build yet, so this is from its design:
- **One file in common:** `src/TexasStandardsDashboard.jsx`. That build gives Demand & Complexity, and likely CCMR Readiness, new profiles there. Mine wraps whatever profiles CCMR Readiness is given, so theirs go in where `learningProfilesByStudentId` stands now.
- **It is better after EV1.** Until then the course column is a dash, and a student with six exam-style answers still reads "Too little exam-style evidence", because there is nothing to compare them with.
- The SAT, ACT and TSIA2 cards (EV2) are on another screen and are not touched.

| Check | Result |
| --- | --- |
| New tests | 6 of 6. On `main`'s screen, 3 are red |
| Planted faults | 6 on the final cut, all red. An earlier cut had 8: one stayed green, and it changed nothing on screen |
| On screen, behind the block | The made-up school has no exam-style question. In the test browser only, I marked six questions the class had really answered as SAT-style. [Before](demo-evidence-screens/22-ccmr-before.jpg): "30 students have met no exam-style question". [After](demo-evidence-screens/23-ccmr-after.jpg): 25 students with 6 each and their share right, and 5 who had not answered any |
| Ledger, lint, build, first-load check | Exit 0 each |
| First load, by content, names held still | 0 bytes more: 135,293, 698,445 and 809,011. My first two cuts added 4 to 29, so they were changed |
| Full platform suite | One run on all six patches together, on `e9327740ce0d`, tree `40280851bfdd8a64f1aec669cbf86fdbb3b585bf`: **still running** |

It adds the same ledger file as `TEKS-COUNTS-SUBMITTED-WORK`, `docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json`. Whichever lands second: join the two lists, sorted by key. The product files merge.

### Why the class page's "Check delivered rigor" button never appeared (now cut, way 2)

**Reproduced.** Classes → Algebra II, Period 3: no button. In its place, "Live class mode… does not keep every student's historical grade record in memory" ([picture](demo-evidence-screens/24-class-page-no-button.jpg)). The same tab holds the class page of the new teacher view.

**Why:** the button is inside the Class overview (`src/ClassesWorkspace.jsx:140`), which is drawn only when full student records are loaded. They load only on the tabs named in `src/app/screenScopes.js:43`, and `classesWorkspace` is not one. So the whole Class overview never shows there, not only the button.

| Way to cure it | What it loads | Reads, measured in the made-up school |
| --- | --- | --- |
| 1. Name `classesWorkspace` in `src/app/screenScopes.js:43`; `src/app/teacher/useTeacherRosterData.js` then loads the records | Every student of **all** the teacher's classes, kept live, each time a teacher comes in from Home | 102 for 51 students, before anyone presses anything. 2 a student at least, more with more lessons |
| 2. Draw the button on the class page without the full records | Nothing until pressed | 0 to open. 343 when pressed, for 30 students, 10 of them with kept answers. At most 300 a student, so 9,000 for a class of 30 |

**Way 1 is not to be cut** (the lanes lead). It changes how a teacher's students are fetched, which is the integrator's. **I recommend way 2:** the button needs only the students' ids, which the page already has, and the page stays light during class, as its own words promise. It would change `src/ClassesWorkspace.jsx` only. Way 2 does not bring the rest of the Class overview.

**Settle first:** the class page's sentence comes from another rule than the Gradebook's (`rigorReach`: how many questions were adapted), so claim 1's false "Rigor varied" is not on this page.

## 23 December 2026: the three simulator and Honors patches, cut again after audit two

**Use these hashes, not the ones further down.** Audit two (`claude/lane-audit-two` @ `b41bec610`): the bench TAKE WITH CHANGES, Submit TAKE, Honors TAKE. Each still waits for the owner's yes.

Base: `main` `44403d0d1fe9`.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `QUESTION-BENCH-READS-SECTIONS` | `222d86a4df3dcc739c8d4f21a436662948c1b67afff178184699330ff333f438` | `6eccecfc1dad6ec92b83756d41b491cdc60b0d24` |
| `QUESTION-BENCH-SUBMIT-COUNTS`, on the bench | `faf3efd6cff0e6eafe22aa6764ca067a7589885b950335b3f338f4547030116d` | `795fd60c7f6e15ad2c9fc34841add7e0934aec84` |
| `HONORS-MIX-READS-SECTIONS`, alone | `aa73e0debb1b599b3c50ade6ecc10d9414d81b65809f0acaca6fe30c43a07b84` | `04d857b59f2a2d1a901ddbe90d9b803c1a62e04f` |

All three together: `acb3f9ec7458dd7843413a1a92679adc557a60c2`.

**What changed since the audit, in the bench patch only**
- A question built from a family is listed with its numbers too. It read "Solve {{equation}}". My own check missed it: it filled in every question, where the code filled in only one of the two kinds.
- Two new tests: the family question's label has the numbers the bench draws, and a question is prepared as a student's page prepares it. The second closes the fault the audit planted that stayed green. Both go red without their line.

**Ran on this cut:** the ledger, exit 0 for each and for all three; the new tests and the simulator's existing ones, 27 of 27. Lint, build and the first-load check, exit 0. First load by content, names held still: 0 bytes more for each (135,291, 698,395, 808,961). **On screen**, in the made-up school behind the block: 129 questions in 13 lessons, none with a placeholder, and three opened in Solving Linear Equations have the same numbers in the list as on the board.

**Full platform suite:** one run on all three with the held TEKS patch, on `44403d0d1fe9`, tree `b34eff6be3688456f5430f6ed79a3e5a9299b6fe`: **22,181 run, 22,179 pass, 0 fail, 2 skipped**, exit 0 for each shard. The two skipped need an emulator this run does not start

## 23 December 2026: TEKS & Mastery counts what a student submitted (HELD patch)

**For the owner, in one sentence:** no grade changes; mastery and Item Analysis stop counting a question a student has only started.

| | |
| --- | --- |
| Patch | `slice-patches/TEKS-COUNTS-SUBMITTED-WORK.patch`. **Held:** waits for the lanes lead, the audit and the owner's yes |
| sha256 | `f3043914ffda8dda43f41a5ee2fe0af3fdd9e4d4d4aaaef5d6c853544b344d26` |
| Base, tree after | `main` `44403d0d1fe9`, tree `64d1f15e0d00f5754a12475d673d69835b4cc10f`. First cut on `06dfdc16382a`; the changes are the same |
| Files | `src/TexasStandardsDashboard.jsx`; new `src/platform/mastery/teksDashboardStudents.js`; its test, notes and ledger records; one existing test, `serverMasteryRecord.test.mjs` |
| Server functions | None |

**`src/masteryEngine.js` is not changed at all.** The screen makes its own copy of the students, as it already does of the lessons, and leaves out questions only started. That one copy feeds the matrix, Item Analysis and the exports.

**Who uses Item Analysis' counting (`buildItemAnalytics`):** `src/TexasStandardsDashboard.jsx:179`, and `buildStandardsExportPayload` in the same engine file, which only `TexasStandardsDashboard.jsx:312` calls. Nothing else in `src/`, `functions/` or `functions-path-admin/`.

### The open point: what else can hold 0 tries

Left out only when **all** are true: the record says "attempted", it holds 0 tries, it carries the mark of a saved step, and no teacher's mark is active on it.

| Work | Where it is kept | With the patch |
| --- | --- | --- |
| A teacher's own mark on work never submitted | Beside the record, in `teacherGradeOverridesByAssignment` | Counts, as on `main` |
| A mark the teacher took back | The same place, not active | Left out |
| A secure Test's score | Not in the records this screen counts, on `main` or with the patch. It comes through the MathMaster record line | The same |
| A paper score | I found no place that stores one as a question's record | Nothing to change |
| An older record: only a word, or no tries stored | The question's record | Counts |
| A finished question, right or out of tries, with 0 tries stored | The question's record | Counts |
| "Attempted", 0 tries, no saved step | The question's record | Counts |

**A fault beside this one, not cut:** TEKS & Mastery does not read a teacher's mark at all. A started question marked 100 by the teacher shows the steps' 33% in the matrix, on `main` and with this patch. Read in the code: only the Gradebook's readers apply those marks.

### What ran

| Check | Result |
| --- | --- |
| New tests, `teksCountsSubmittedWork` | 8 of 8. On `main`'s screen, 4 are red, the 33%, 67% and 100% case and the Item Analysis case among them |
| Planted faults | 11, all red. Two got through at first, and a test was added for each |
| A student's plan and week | Read exactly as on `main`; the test goes red if the shared reader is changed |
| On the emulator, through the real server functions | One and two steps in: no score, and Item Analysis reads 1 answer, 100%, 1 try. Submitted: 100% |
| On screen, in the made-up school behind the block | Algebra I Period 1: the three students who read 64.5, 64.5 and 76.8 read 100%. Item Analysis reads 8 and 3 answers and 1 try each ([picture](demo-evidence-screens/21-item-analysis-after.jpg)) |
| Switch ledger, lint, build, first-load check | Exit 0 each |
| First load, by content, names held still | 0 bytes more: 135,291, 698,395 and 808,961. No first-load file changed |
| Full platform suite, alone, four shards | On `06dfdc16382a`: 22,160 run, 22,157 pass, 2 skipped and **1 fail**, then fixed. An existing test, `serverMasteryRecord.test.mjs`, pinned one line of the screen's code word for word. What it protects still holds: the server's record never enters the assignment evidence. It now checks that for the new code, and goes red when the record is let in, two ways tried. Its shard was run again on the corrected patch: 5,366 of 5,366. The run on today's `main` is with the other three patches, above |

**Also for the owner, from audit one's TAKE:** the Gradebook still gives saved steps their credit: one right step of three reads 33% there. So a student who never presses Submit keeps that grade, and does not appear for that question on TEKS & Mastery, even after the lesson closes.

**It adds the same ledger file as `CCMR-COUNTS-LESSON-EXAM-QUESTIONS`.** Whichever lands second: join the two lists, sorted by key. Said here and not in the patch, so its hash stays as audited.

**One student's level changes** in the made-up class, from Meets to Insufficient: only two submitted questions are left, which is the rule for too little work.

**Where it meets the teacher data lane:** `TEKS-OPENS-ON-CLASS-COURSE` and `TEKS-ROW-4-BOTH` add lines directly under a line this patch changes. Git stops at that one place. Keep both sides: this patch's `itemAnalytics` line, then their lines. The other three TEKS patches apply on top. I re-cut whichever lands second.

## 23 December 2026: three patches, four claims held

Base: `main` `5f52032a5c5c39744a0ab0a6c81463e450dfc3f5`. **Each waits for the owner's yes and for the audit.** The Honors patch is apart from the other two. `QUESTION-BENCH-SUBMIT-COUNTS` goes on top of `QUESTION-BENCH-READS-SECTIONS`, and the two should merge together: the first opens the bench, the second makes Submit there true.

| Patch, in `slice-patches/` | What a teacher sees change | sha256 | Tree after, alone |
| --- | --- | --- | --- |
| `QUESTION-BENCH-READS-SECTIONS` | Path Simulator → Question bench lists the school's lessons and their questions, where it said "No classroom assignment exists yet" | `f0923eed236d4abad40b0f57536db0740022f8ee22503af315b46e202d7a3b60` | `4756cfd7e55348bdb7eb6fc55ad23928fee56eb2` |
| `QUESTION-BENCH-SUBMIT-COUNTS` | An answer submitted on the bench is kept as right or wrong, where it was kept as skipped | `66d6fa801d00944f217a05e5e52b914fad773f321eeefbbf8f0ec5c6dc4fc507` | `09376669fd5eb4524fb68831e44fc8b9f0007d88`, on top of the bench patch |
| `HONORS-MIX-READS-SECTIONS` | Class & Bell Schedule → an Honors class shows "Recent sequence: 96% core · 4% prerequisite · 0% CCMR", where it showed only the target | `a7bc72f2222c92a36cc426822975bb2c705d569006cc136a3a1437bf9259855c` | `83c8cfc416cb120fcba06fb83086367c0fa29809` |

All three together: tree `8d1eb1a30224fb0d6e5d4e6bdf2eb88f6e892ccf`. **`main` has since moved to `06dfdc16382a`;** it changed none of the files these patches use. There all three apply with `git am` (tree `8f1fde5ac70a007085f7acaa47c15a2a7b547b32`), their 12 tests pass and the ledger exits 0. The full suite was not run again there. Pictures: [the bench](demo-evidence-screens/18-question-bench-after.jpg), [the Honors mix](demo-evidence-screens/19-honors-mix-after.jpg).

**Server functions touched:** none. No rules, no `.github/`, nothing under `functions/`. **How a class list is fetched or filtered:** unchanged in all three.

**One thing kept from changing.** The simulator picks the first lesson by itself, and that lesson also feeds the simulated student's own pages and week. A plain fix would have changed those too. A lesson of today stays on the bench until the simulated student has work on it.

| Check | Result |
| --- | --- |
| New tests | `questionBenchReadsSections` 6 of 6, `questionBenchSubmitCounts` 2 of 2, `honorsMixReadsSections` 4 of 4 |
| The same tests on `main`'s code | Red: 5 of 6, 2 of 2 (on the bench patch) and 3 of 4. The others hold what must stay as it is |
| Planted faults | Bench: 6, all red. Submit: 3, all red. Honors: 3, two red. The third changed nothing on screen: the line is hidden for a Standard class in a second place |
| Switch ledger, `--base origin/main` | Exit 0 for each and for all three |
| Lint, whole repository | Exit 0 on all three together |
| Build, and the first-load check | Exit 0 for each |
| First load, by content, names held still | 0 bytes more for each: sign-in 135,291, student home 697,349, teacher home 807,594. No first-load file changed |
| Full platform suite, all three together, alone, four shards | 22,137 run, 22,135 pass, **0 fail**, 2 skipped. Exit 0 for each shard (5,446; 5,578; 5,561; 5,552). The two skipped are in `retroactiveAccommodationEmulator.test.mjs`, which needs an emulator this run does not start |
| On screen | Both opened in the made-up school (preview `adf44521d` with the two patches), at 1366 by 768, behind the block. Three lessons, of 13, 37 and 29 questions, listed and drawn. The Submit fix too, by typing and pressing Submit: 9 was kept as wrong, then 7 as right, and the skill read "100 from 1 item" ([picture](demo-evidence-screens/20-bench-submit-after.jpg)) |

**Not checked:** a phone, dark theme, the new teacher view, and every kind of question on the bench.

### Claims, held

The fifth, answers on the bench recorded as skipped, is now the patch `QUESTION-BENCH-SUBMIT-COUNTS`.

**1. "Rigor varied" is untrue** (`src/platform/teacher/gradeEvidence.js:291`, `rigorComparability`)

- **The case:** Remainder & Factor Theorems, Algebra II Period 3. All 29 questions had one level each, for every student whose answers are kept, and none was adapted. The Gradebook says "RIGOR VARIED… not directly comparable".
- **Why:** it lists the levels each student has *met*, then compares the lists. A student who answered 3 questions has met band 2 only; a student who answered 29 has met bands 2, 3 and 4. The lists differ, so it says varied. Any lesson with one student part way through can do this.
- **Proposed rule:** compare each question with itself. "Varied" only if a question was adapted for someone, or the same question was given at two levels. How much a student has answered never counts.
- **Tried in scratch:**

| Case | Today | Proposed |
| --- | --- | --- |
| Remainder & Factor Theorems | varied | the same |
| 3×3 Systems, in progress | varied | the same |
| Two students, both finished, same questions | the same | the same |
| One of them part way through | **varied** | the same |
| The same question at two levels | varied | varied |
| One question adapted for one student | varied | varied |

- **The test:** the six cases above. The part-way case is the one that is red today.
- **Limit:** if two students were given different questions that were not marked as adapted, this rule cannot compare them. It should then say it does not know. That case is not tried.
- `#906` changed the rules for reading these records, not this file. Held until the integrator says the file is free.

**2. Now cut, another way: see the top of this page. CCMR Readiness can never fill** (`src/masteryEngine.js`, `collectStudentEvidence`; `src/platform/profile/legacyEvidenceAdapter.js`)

- **The case:** a made-up student answered 18 questions, 6 of them SAT-style. The screen says "1 student have met no exam-style question".
- **Why:** the evidence row does not carry which exam a question was written for, and the adapter leaves it out on purpose because the row does not have it. The profile's transfer figures need it, so they are always empty.
- **Proposed:** the row carries the question's own `assessmentContext.framework` when it is a real exam-style question, and the adapter passes it on. Nothing is guessed for the rest.
- **What else would move:** the profile's transfer gap, and through it what the plan previews. Hold with choice B.
- **The test:** the case above reads 6 exam-style questions; a course question still counts for none.

**3. Item Analysis counts work that was started and never submitted** (`src/masteryEngine.js:405` to `:416`; found by the coordinator's first hour lane, rank 16)

- **Reproduced.** In Two-Step Equations on the Balance, three students had taken a step and not submitted. Each counts as an answer, with 0 tries:

| | Responses | Right first time | Right in the end | Average tries |
| --- | --- | --- | --- | --- |
| Question 2, today | 10 | 80% | 80% | 0.8 |
| Question 2, submitted work only | 8 | 100% | 100% | 1 |
| Question 3, today | 4 | 75% | 75% | 0.75 |
| Question 3, submitted work only | 3 | 100% | 100% | 1 |

- **A real fault on `main`, for any teacher. It has nothing to do with the simulator.** Confirmed on the emulator with the real `ingestStudentSubmissions`: two made-up students, one step-by-step question worth A.5A. One submitted a right answer; the other had only begun:

| The second student | The server stores | Item Analysis: responses, right in the end, average tries | Their Mastery matrix score |
| --- | --- | --- | --- |
| One right step in | attempted, 0 tries, credit 33 | 2, 50%, 0.5 | 33% |
| Two right steps in | attempted, 0 tries, credit 67 | 2, 50%, 0.5 | 67% |
| Submitted, right | correct, 1 try, credit 100 | 2, 100%, 1 | 100% |

- **What a teacher sees:** TEKS & Mastery says a student who has made no mistake is at 33%, and Item Analysis says half the class missed the question. It corrects itself when the student submits. **If the student never does, it stays.**
- **It feeds other numbers too: yes.** `collectStudentEvidence` (`:173`) lets the same work in, at its part credit. In the **Mastery matrix**, three students' A.5A scores read lower than their submitted work: 64.5, 64.5 and 76.8, where submitted work alone gives 100. One student's level also changes, from Meets to Insufficient, because one piece of evidence goes.
- **The size of it in the preview school:** Algebra I Period 1, 3 of 12 students, each by 23 to 36 points, on A.5A and on the course estimate. Algebra II, the Lab class and Period 5: nobody. It appears wherever a student has begun a step-by-step question and not yet submitted, so it is largest while a class is at work and goes away as they submit.
- **The exports** (TEKS CSV, Items and Full JSON) are built from the same figures. Read in the code; I did not compare the files.
- **It does not reach** the student learning profile's events: the adapter already leaves out work with no tries.
- **Proposed:** a response is work with at least one submitted try, in both places. **To settle first:** work marked for a student who never submitted, such as a teacher's own mark, may also have 0 tries and should probably still count. Not checked.
- **Now cut**, in the screen's own copy: see the top of this page.

**4. A finished note, for whoever takes it. Weekly Path says "On Track" beside 0 sessions** (`src/platform/profile/studentLearningProfile.js:435`, `src/platform/path/weeklyPathGoal.js:468`)

- **The case:** all 30 students, 0 of 4 sessions, 0%, "On Track".
- **Why:** the profile is never told what was completed, so it always answers On Track. The only other word this column can show is "Needs Follow-Up", once the week is overdue.
- **This is more than words.** The table already has the counts. Proposed, from the counts in the same row:

| Sessions done | Today | Proposed |
| --- | --- | --- |
| None, week still open | On Track | Not started |
| Some, week still open | On Track | In progress |
| All | On Track | Done |
| Not all, week over | Needs Follow-Up | Needs Follow-Up |

- **Where to change it:** `weeklyPathGoal.js:468`, not the profile. The profile's label is also read by the "needs attention" list (`needsAttention.js:240`), which would then start naming students.
- **Who else is in these files:** `NOT-ENOUGH-WORK-YET-WORDS` (wording D, the teacher data lane) changes both, on other words. I looked at five lanes' pages, not at every open patch.
- **Tests to write:** each row of the table above; a week with no goal keeps what it says today; the "needs attention" list is the same before and after.
- **Not mine to cut:** the integrator's lanes have started on this. Whoever cuts it needs the owner's yes.

### For the coordinator reports lane, two lines for choice B

> Add to choice B: Students → a student → Progress ("Domain readiness", `StudentsRoster.jsx:306`, fed by `deriveDomainReadiness` at `:240`) reads the same old list and says "Not enough tagged evidence yet" for all 30 students of the made-up class.
> With the sections read it fills for all 30. It is in a file choice B already changes.

## 23 December 2026: the lead's two messages answered

**Still nothing cut.** The shared reader in `src/masteryEngine.js` waits for the lead's word.

### The cause, confirmed on the emulator

A made-up student answered 14 questions in a lesson of today's shape, through the real `ingestStudentSubmissions`. The server marked all 14 right and stored 14 evidence events. Then each reader ran on what was stored:

| | Pieces of evidence | Level | Honors mix | Skills My Math Path sees the class working on |
| --- | --- | --- | --- | --- |
| As the product reads it today | 0 | Establishing baseline | 0 questions | 0 |
| With the sections read | 14 | On level | 14 questions | 3 |

One scratch test, 1 of 1, on the Firestore emulator, project `demo-evidence-screens`. It is not committed.

### What each screen would show with the sections read

The preview's own records, the product's own rules:

| | Algebra II, 30 students: today | With sections | Algebra I Period 1, 12 students: today | With sections |
| --- | --- | --- | --- | --- |
| Level (Students, Learning Profile, Weekly Path, Gradebook badge) | 30 baseline | 17 on, 5 below, 8 baseline | 12 baseline | 12 baseline |
| Readiness groups | 30 not placed | 17 core, 5 targeted, 8 not placed | 12 not placed | 12 not placed |
| Demand & Complexity, answers at DOK 1, 2, 3 | 0, 0, 0 | 60, 643, 133 | 0, 0, 0 | 0, 33, 0 |
| A student's Progress tab | empty for 30 | filled for 30 | empty for 12 | filled for 12 |
| CCMR Readiness, course column | dashes for 30 | shown for 30 | dashes for 12 | shown for 12 |

The coordinator reports lane counted 16, 5 and 9. This preview has more small lessons, which moves one student.

### Every reader of the old list

Searched across `src/`, `functions/` and `functions-path-admin/`.

| Reader | What it feeds | On a lesson of today, on `main` |
| --- | --- | --- |
| `collectStudentEvidence`, `src/masteryEngine.js:168` | The teacher screens above; the student's skill wheel; My Math Path; which level of a question a student gets | Finds nothing. TEKS & Mastery alone is given a corrected copy |
| `collectAssignmentSkillIds`, `src/platform/path/masteryAdapter.js:178` | What My Math Path thinks the class is working on now | Finds nothing |
| `buildAssessmentEvidence`, `src/platform/ccmr/assessmentEvidence.js:118` | The student's exam practice pages, and the simulator | Finds nothing |
| `getDirectAlignmentIndex`, `src/platform/ccmr/assessmentCrosswalk.js:131` | Which exam questions exist for a skill, on the same pages | Finds nothing |
| `summarizeRigorSequence`, `src/platform/rigor/courseRigor.js:303` | The Honors mix | Finds nothing. Cured by `HONORS-MIX-READS-SECTIONS` |
| `src/components/teacher/PathSimulator.jsx:111`, and `:173`, `:911` | The simulator's Question bench | Finds nothing. Cured by `QUESTION-BENCH-READS-SECTIONS` |
| `src/components/teacher/SimulatedStudentExperience.jsx:162` | The simulated student's practice history | Only reads the simulator's own made-up work, which is a flat list. No fault |
| `buildSimulationQuestionBank`, `src/platform/simulation/teacherPathRuntime.js:76` | A fallback when the simulator is given no question bank | Finds nothing. The simulator gives it the bank, so no screen shows this |
| `src/components/teacher/PromoteToPathBank.jsx:42` | Nothing: no screen uses this file | Not reachable |

**These read both shapes and are fine:** `liveTeachingSession.js`, `classworkPacing.js`, `assignmentPathLaunch.js`, `latePassNotAllowed.js`, `functions/shared/latePassStore.mjs`, `functions/lib/fullAssignmentRepair.js`.

One more reader of the old list is in `functions/shared`; with the lanes lead.

### If the shared reader were changed: marking and stored records

Read in the code, not driven:
- **Marking: no.** No grade is computed from it.
- **The stored mastery record: no.** The server builds it from each graded answer.
- **Stored weekly plans: yes.** The server's planner (`functions/lib/weeklyPathServerPlan.js`, `favourableMastery.js`) uses the same source, so new plans and the level given to later questions would change, for students too.

So I agree with the coordinator reports lane: correct the teachers' screens (choice B), not the shared reader.

### Seed additions for slices 2 to 4

- **Algebra II:** 8 students would still read "baseline". 6 have 14 to 29 pieces on 2 standards, so they need one more standard. The other 2 have 3 and 10 pieces. Slice 2's Factoring Polynomials (A2.7B) or Radical Expressions (A2.7G) adds the standard, **if the plan has those students do one**.
- **Algebra I Period 1:** all 12 stay at baseline, with 1 to 8 pieces on 1 or 2 standards. Most need **both** of slice 2's Algebra I lessons.
- Leave one or two students at baseline on purpose. The rule is right, and a visitor should see it work.

### Which tree has "23"

- **Preview, `adf44521d`:** 13 lessons, six of the demo's own and seven for the student view. **23 is students, not lessons:** the 23 who finished Remainder & Factor Theorems.
- There is a second 23: `tests/browser/teacherWorkflow/demoSchool.js` says the plain test school holds 23 lessons, which the demo removes. That may be how the number came to mean lessons.
- I did not open the integrator's `f5ce6a633`.

### Opening the app without a block

**I did, before the rule reached me:** four walks and a few single pages, all on the preview's demo school. No emulator was behind it.

- **What stood in the way:** the demo build swaps `firebase/app`, `auth`, `firestore` and `functions` for in-browser stand-ins, and the built files hold no Firebase host name. **There was no network block and no log**, so I cannot show a record of those runs.
- **Repeated behind the Safari and Firefox lane's block** (`54edf0f`), with its closed network as the second layer. It refused five real Firebase and Google hosts, and a sixth call with the first layer removed, before the school opened.
- **Result:** all 88 screen texts are the same as before, clock times apart, and the block had nothing to refuse: no page asked for any other machine.
- From now on, no page opens without it.

## 23 December 2026: step 1, why each evidence screen is empty

**Nothing is cut.** This page waits for the lanes lead's word before any patch.

### In short

1. **23 is right for one lesson.** 23 of the 30 Algebra II students finished Remainder & Factor Theorems (29 questions); the other 7 are part done. The preview school holds **27** finished lessons in all: two students also finished One-Step Equations and Quiz: Slope.
2. **Most of the empties are one product fault, already designed for.** The screens read an old list of questions that today's lessons do not have (decision 69 (B)). The fix is choice B in `docs/plans/2026-12-22-evidence-read-from-sections-design.md`, on `claude/lane-coordinator-reports-design`. It waits for the owner's answer to EV1. No demo work can fill these screens.
3. **Four faults I found on no other lane's page I read.** A real district meets all four:
   - **The Gradebook says something untrue.** "Rigor varied… the scores are not directly comparable", for a lesson where everyone got the same questions.
   - **CCMR Readiness can never fill.** It says students "have met no exam-style question" even when they have.
   - **The Path Simulator says "No classroom assignment exists yet"** in a school with 13 lessons.
   - **The Honors mix counts no questions**, so an Honors class never sees it.

### How it was checked

- **School:** the made-up school on `claude/preview-new-student-view` at `adf44521d`, built and served by `npm run demo:school -- --new-student-view`, with `&states=1`. It runs in the browser; there is no emulator behind it.
- **Walk:** Chromium, 1366 by 768, on a school Wednesday, a fresh school each time, as the teacher in both views and as the root administrator.
- **Count:** from the grade records the running page holds, question by question. A lesson is finished when every included question is right or out of tries.
- **Causes:** the product's own functions, run in Node on those same records.
- The product files behind the causes are the same on `main` `5f52032a5c5c`, except three that differ by a few lines on the preview: `TexasStandardsDashboard.jsx`, `TeacherAnalyticsDashboard.jsx` and `PathSimulator.jsx`. The lines named here are not among them.

| Pieces of evidence found | Algebra II, 30 students | Algebra I Period 1, 12 students |
| --- | --- | --- |
| As Readiness, Students and Demand & Complexity read the lessons | 0 | 0 |
| As the Mastery matrix and Item Analysis read them | 836 | 33 |

### The table

**(a)** the made-up work lacks the records. **(b)** the screen reads the wrong thing. **(c)** the screen is right and the words are wrong. "Choice B" is the design named above.

| Screen, and how to reach it | What it shows | What a visitor expects | Why | What cures it |
| --- | --- | --- | --- | --- |
| **Mastery**, as it opens (Grading → Mastery; today's view: TEKS & Mastery) [01](demo-evidence-screens/01-mastery-opens.jpg) | Algebra I, "All classes", nearly every student "Insufficient", with Algebra II Period 3 chosen | The class's own course | (b) wrong course | `TEKS-OPENS-ON-CLASS-COURSE`, already cut by the teacher data lane. `TEKS-SCREEN-BUTTONS` removes "All classes" |
| **Mastery matrix**, Algebra II pressed [02](demo-evidence-screens/02-mastery-algebra-2.jpg) | Levels for the class. **Good** | The same | None | Nothing needed |
| The matrix's **MathMaster record** line | A note about a record that no student has | A record beside each score | (a) no `studentMasteryProfiles` | Slice 3 |
| **Item Analysis** [05](demo-evidence-screens/05-item-analysis.jpg) | 42 Algebra II questions with real rates. **Good** | The same | None | Nothing needed |
| **Demand & Complexity** [03](demo-evidence-screens/03-demand.jpg) | "Never asked of this class" at every level | About 830 answers at DOK 1, 2 and 3 | (b) old list | Choice B |
| **CCMR Readiness**, the course column | A dash for everyone | Course mastery | (b) old list | Choice B |
| **CCMR Readiness**, the transfer column [04](demo-evidence-screens/04-ccmr.jpg) | "30 students have met no exam-style question" | True today: the school has none | (b) **new.** The exam a question was written for is dropped on the way to this screen, so it says this whatever a student has done | No slice, and not choice B. Patch 2 below |
| **Readiness** (today's view: Analytics), the groups [06](demo-evidence-screens/06-readiness.jpg) | "0 of 12 pieces of classifying evidence", all 30 not placed | Students in groups | (b) old list | Choice B |
| **Readiness**, the strand table | Algebra I strands, all "Not enough evidence", for an Algebra II class | Algebra II strands with averages | (b) wrong course, and the old list | `ANALYTICS-FITS-THE-CLASS` hides the table for Algebra II. Nothing yet shows Algebra II strands |
| **Readiness**, the SAT, ACT and TSIA2 cards | A dash, "n=0 evidence-qualified" | Blank until exam-style work | (c) | Wording F, already with the owner. Choice B must keep them blank: read plainly, ACT would say 100% |
| **Students**, the list [07](demo-evidence-screens/07-students.jpg) | "Establishing Baseline" for all | A level for most | (b) old list | Choice B |
| **A student → Overview and Learning Profile** [08](demo-evidence-screens/08-learning-profile.jpg) | "0 of 12 usable pieces of evidence", for a student with 93% on 29 questions | A level | (b) old list | Choice B |
| **A student → Progress** [09](demo-evidence-screens/09-progress.jpg) | "Not enough tagged evidence yet" | Readiness by topic | (b) old list | Not named in choice B. It should be added to it: the same file, `StudentsRoster.jsx` |
| **A student → Assignments**, "What this student received" [10](demo-evidence-screens/10-student-assignments.jpg) | "No assignment evidence yet", under a lesson marked 25 of 29 answered. Right for the 10 students whose answers are kept | Each question received | (a) kept for 10 of 30 | Slice 2 |
| **A student → My Math Path** [11](demo-evidence-screens/11-my-math-path.jpg) | 0 of 4 sessions, 0 of every skill mastered | Some sessions and skills | (a) | Slice 3 |
| **Weekly Path** [12](demo-evidence-screens/12-weekly-path.jpg) | 0 sessions and 0% for all | Some done | (a) | Slice 3 |
| **Weekly Path**, academic profile | "Establishing Baseline" for all | A level | (b) old list | Choice B |
| **Gradebook**, the grades | 23 complete, average 88%. **Good** | The same | None | Nothing needed |
| **Gradebook**, the badge under each name | "Establishing Baseline" beside 93% | A level | (b) old list | Choice B |
| **Gradebook**, "Rigor unknown", before the button | "Not enough delivery history to say" | That nobody has checked yet | (c) **new** | Words below |
| **Gradebook**, after "Check delivered rigor" [13](demo-evidence-screens/13-gradebook-rigor.jpg) | "RIGOR VARIED… not directly comparable" | "Same rigor": all 29 questions had one level each, and none was adapted | (b) **new.** It compares the levels each student *reached*, so a student part way through makes the class look varied | Patch 1 below. Slice 2 alone does not cure it |
| **Class grid** | One full column, one started | More lessons | (a) | Slice 2 |
| **Action Center** [14](demo-evidence-screens/14-action-center.jpg) | Two rows, both Period 1 grade exports | Work to do in several classes | (a) | Slices 2 and 5 |
| **To review** | Nothing waiting | A question or two | (a) | Slice 5 |
| **Case review** (today's view: a student → Open case review → Build) [16](demo-evidence-screens/16-case-review.jpg) | Real findings by standard; no trend | A trend | (a) needs work on more dates | Slice 2 |
| **Path Simulator → Question bench** [15](demo-evidence-screens/15-question-bench.jpg) | "No classroom assignment exists yet" | A list of the lessons | (b) **new.** Old list | No slice, and not choice B. Patch 3 below |
| **Setup → Schedule → Course & rigor**, an Honors class | Not seen on screen: no class here is Honors. The function counts 0 questions in 7 lessons, where the sections hold 56 | The core, prerequisite and CCMR mix | (b) **new.** Old list | No slice, and not choice B. Patch 3 below |
| **Exports from Mastery** (the four buttons) | The matrix is empty for Algebra II students as the screen opens. On Algebra II: 42 questions with rates, and 51 students | The class's evidence | (b) wrong course, as the first row | `TEKS-OPENS-ON-CLASS-COURSE` |
| **Grade Export** | One lesson uploaded, one held for review | The same | None | Nothing needed |
| **Administration → Path content coverage** [17](demo-evidence-screens/17-path-coverage.jpg) | The question bank's coverage, not students' work | The same | None | See Polish notes |

**Coordinators have no screen of their own.** There is no coordinator sign-in or role, so a visiting coordinator sees the teacher's screens. The coordinator reports lane has the design (CR1).

**Not opened:** Test Item Analysis. It needs a Test Cycle, and the school has none (slice 4).

### What the demo sample work plan cures, and what it does not

**Its slices cure** the (a) rows: slice 2 (kept answers, grid, case review trend), slice 3 (the MathMaster record, My Math Path, Weekly Path), slice 4 (Test Item Analysis), slice 5 (To review, some Action Center rows).

**No slice cures** any (b) row. With all 30 students' answers kept, the Gradebook would still say "Rigor varied".

**Additions proposed to that plan** (not written into it yet; same seed, same rule that the work goes through the real functions):

| Slice | Addition | Why |
| --- | --- | --- |
| 2 | Keep the evidence events for all 30 students, not only the inspector's answers | "What this student received" and the rigor check read the events |
| 2 | One lesson with a few SAT-style questions, answered by most of the class | Nothing else gives CCMR Readiness anything to show. Useful only after patch 2 |
| 2 | One class set to Honors, or a sixth made-up class. **For the owner:** it changes who is in the school | The Honors mix has no class to show |

### Fixes I propose to cut, on your word

All three change what teachers see, so each **waits for the owner's yes**. None is needed for the others.

| | Fix | Files | Question for you |
| --- | --- | --- | --- |
| 1 | The rigor check compares each question with itself across students, not the set of levels each student reached | `src/platform/teacher/gradeEvidence.js`, its test | Is this "grading code"? It computes no grade, but the name is close. I need the integrator's word if so |
| 2 | CCMR Readiness keeps the exam each question was written for | `src/masteryEngine.js` (one field on a row), `src/platform/profile/legacyEvidenceAdapter.js` | It shows only after choice B, and `diagnoseGaps` and the plan preview read the same profile. I recommend waiting for EV1 |
| 3 | Question bench and the Honors mix read the lesson's sections | `src/components/teacher/PathSimulator.jsx`, `src/components/teacher/ClassCourseSettings.jsx` | None. Neither feeds a grade, a level or My Math Path |

**Recommended order:** 1, then 3. Hold 2 with choice B.

**Not mine to cut:** choice B. It waits for EV1, and it needs `TeacherWorkspace.jsx` from the integrator.

### Words, for the owner

| Where | Today | Proposed |
| --- | --- | --- |
| Gradebook, before anyone has pressed the button | RIGOR UNKNOWN. Not enough delivery history to say whether these scores came from the same rigor. | NOT CHECKED YET. Press the button to see whether every student got questions at the same level. |
| CCMR Readiness, one student | 1 student have met no exam-style question | 1 student has met no exam-style question |

"Establishing Baseline" and the Readiness cards already have proposed words (the teacher data lane's D and F), so I propose none.

### What did not run

No test suite, lint, build of `main`, emulator or first-load measure: no product file has changed. The phone and the dark theme were not walked. The school was opened on a school Wednesday only, not on today's date in the break.

## Verdicts and rulings received

- **23 December 2026, 04:02 UTC, the lanes lead:** the class page's button: way 2, cut held, with progress and a plain sentence on failure; way 1 not to be cut. Audit one's point stays on the page, not in the patch. CCMR goes to an audit when its suite is in.
- **23 December 2026, 03:52 UTC, the lanes lead:** `TEKS-COUNTS-SUBMITTED-WORK` is audit one's TAKE, on the owner's yes by number. CCMR: write it up and cut it held. The class page's button: take the claim, and stop if the cure is in how students are fetched. Bytes by content on everything.
- **The owner's answers**, read at `claude/lane-legal-research` @ `c2659d840`: EV1 to EV4 are yes. The teachers' screens are built by the coordinator reports lane, behind a switch, off. The CCMR fix was not one of the questions.
- **23 December 2026, 03:08 UTC, the lanes lead, with audit two's verdicts:** bench TAKE WITH CHANGES (one line and a test), Submit TAKE, Honors TAKE. Cut all three again on `main` `44403d0d1fe9`.
- **23 December 2026, 02:19 UTC, the lanes lead:** the miscounted tries: "yes, cut it your way, as a HELD patch on main 06dfdc16382a: leave the shared reader (masteryEngine.js:173) alone". Settle first what else can hold 0 tries, and test it.
- **23 December 2026, 02:16 UTC, the lanes lead:** the three patches go to audit two. "On Track": not to be cut here; the note is offered on the lead's board. Open the Submit fix on screen. Say whether the miscounted tries is a fault on `main`.
- **23 December 2026, 01:29 UTC, the lanes lead:** "YES, cut the Question bench Submit fix" as its own patch on the bench patch. The size of the miscounted tries goes on the page. Deliver when the suite and lint are in.
- **23 December 2026, 01:14 UTC, the lanes lead:** the shared reader "is NOT to be changed"; the cure is choice B on the teachers' screens. The table of other readers is the deliverable for decision 69 (B).
- **23 December 2026, 01:05 UTC, the lanes lead:** the rigor check: hold, write the claim. The Question bench and the Honors mix: "YES, cut one patch for" each, "waits for the owner's yes", neither may change how a class list is fetched or filtered. CCMR: hold, write the claim. The three seed additions are passed on; the Honors class is the owner's call.
- **23 December 2026, 01:13 UTC, the lanes lead:** claims for Item Analysis' tries (hold with the `masteryEngine.js` work) and for "On Track" at zero ("waits for the owner's yes").
- **23 December 2026, 00:56 UTC, the lanes lead:** confirm the cause on the emulator, find every other reader, count each screen with sections read, write the claim. "Do NOT cut the masteryEngine fix until I say". Seed additions go to the lead.
- **23 December 2026, 01:01 UTC, the lanes lead:** no page of the app opens unless every request to another machine is blocked and logged, and the block has been seen refusing a real Firebase host. "Count what you find and say which tree."

## Polish notes

Raised only. Seen at 1366 by 768. Rows already on another lane's page are left out.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Gradebook → a finished lesson → Check delivered rigor | "RIGOR VARIED… not directly comparable", when every student got the same questions | yes | teacher, visitor | `src/platform/teacher/gradeEvidence.js:291` | demo school, preview `adf44521d` |
| Path Simulator → Question bench | "No classroom assignment exists yet", with 13 lessons in the school | yes | teacher, visitor | `src/components/teacher/PathSimulator.jsx:111` | demo school, preview `adf44521d` |
| Mastery → CCMR Readiness, one student | "1 student have met no exam-style question" | no | teacher, visitor | `src/platform/teacher/ccmrReadiness.js` | one made-up student, in Node |
| Administration → Path content coverage | "misconfigured mode" and "Set VITE_MATHMASTER_EXECUTION_MODE=… and redeploy". Our own set-up words; probably the demo build only, not checked | yes | administrator, visitor | not looked up | demo school, preview `adf44521d` |
| Path Simulator → Question bench → Submit | A right answer is recorded as skipped | yes, once the bench opens | teacher, visitor | `src/components/teacher/PathSimulator.jsx:965` | a made-up lesson, in a test |
| Path Simulator → Question bench, the question list | Raw math marks, such as "Factor completely: $8c^3 - g^3$" | no | teacher, visitor | `src/components/teacher/PathSimulator.jsx`, the question list | demo school, preview `adf44521d` with the bench patch |
| Mastery matrix, A2.7E | "100%" above "Insufficient" for most students: there are only a few questions on it, and nothing says so | yes | teacher, visitor | `src/masteryEngine.js:56` | demo school, preview `adf44521d` |
