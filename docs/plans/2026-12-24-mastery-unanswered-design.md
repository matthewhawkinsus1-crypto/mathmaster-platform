# Unanswered questions on the Mastery screen: a design

Design only. No app code, no test, no patch. Read on `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`. All student data is made up.

## In short

- **The two numbers agree about the work.** The made-up student Uri Flores answered 9 of 29 questions. The Gradebook gives the other 20 a zero and shows 26%. Mastery leaves them out and shows 77%.
- **Recommended:** a third line in the matrix cell, in words: **"20 not answered"**. The same line goes in the student's card beside the matrix. No mastery number changes.
- **It counts only lessons already due.** Work a student still has time for is never called "not answered".
- **It needs no new record and no new server function.** It needs two short reads that other screens already make, one for each class. Without them the count would sometimes be untrue.
- **Eleven questions for the owner** are in section 6, each with a recommendation.

Already settled and not reopened: Q463 (the sentence "Questions a student has not answered are left out."), Q432 and Q440 (the lines under the mastery word), and the yes to row 37 (the matrix says its number is weighted).

---

## 1. Where each number comes from

### The Mastery matrix (TEKS & Mastery, Student Matrix)

| Step | Where |
| --- | --- |
| The screen gets the chosen class's students with their grade records, and the lessons | `src/app/teacher/TeacherWorkspace.jsx:1640` |
| It makes its own copy of each lesson, with the questions read out of its sections | `src/TexasStandardsDashboard.jsx:176`, `src/platform/mastery/teksDashboardAssignments.js` |
| For each question it looks up the student's record in `gradesByAssignment` | `src/masteryEngine.js:172` |
| **An unanswered question drops out here:** status `unattempted` and no tries means "skip" | **`src/masteryEngine.js:173`** |
| Also left out: a lesson marked not for mastery, a lesson with no record at all for the student, a question the teacher excluded, a question with no standard | `src/masteryEngine.js:166` to `:176` |
| What is left is averaged by weight, one group for each standard | `src/masteryEngine.js:236` to `:241` |
| The cell shows the percentage and the word | `src/TexasStandardsDashboard.jsx:427` |

**A question that drops out leaves no trace.** The profile holds how many questions counted, never how many did not. So the count has to be worked out beside the profile, not taken from it.

### The Gradebook, for the same lesson

| Step | Where |
| --- | --- |
| The questions this student is responsible for: today's content, less a Practice Pass, less what a "fewer items" accommodation removes | `src/platform/teacher/gradeEvidence.js:151` |
| Each question's credit times its weight, over **all** of those questions. No record means zero credit | `src/platform/grading/questionWeights.js:47` |
| It also counts what was answered, and shows "9/29 ANSWERED" and "83% ON THOSE" | `src/platform/teacher/gradeEvidence.js:109`, `src/app/teacher/gradebookTabView.jsx:227` |

### The Students screen and a student's own page

These build their own mastery with the same engine (`src/App.jsx:1331`, `src/components/teacher/StudentsRoster.jsx:232`, `src/app/teacher/useTeacherLearningPaths.js:48`, `src/app/teacher/useTeacherAnalytics.js:188`). **They do not read the questions out of a lesson's sections**, so for today's lessons they find nothing: for Uri, 0 pieces of evidence where the matrix finds 13. That is decision 69 (B), being built behind an off switch. Until it is on, there is no number there to explain, so this design adds nothing there.

A student's own screens also take the server's record (`src/platform/mastery/unifiedMastery.js:112`). They are not touched.

**Case review already shows this count for one student.** Its Skills tab has an "Answered" column, "7 of 27" (`src/components/teacher/caseReview/CaseSkillsTab.jsx:72`). So the idea is not new to a teacher; the matrix is where it is missing.

### 77% against 26%, worked through

The made-up school's own files (preview branch, commit `9e240cb46598`), `main`'s code, run in Node as if on Wednesday 16 December. No page was opened. Remainder & Factor Theorems, 29 questions, closed on 14 December.

| Questions | Section | Standard | What Uri did | Gradebook weight | Mastery weight |
| --- | --- | --- | --- | --- | --- |
| 1 | Warm-Up | A2.7D | Wrong, 3 tries, 0% | 1 | 0.288 |
| 2 | Warm-Up | A2.7E | Right | 1.5 | other standard |
| 3 | Warm-Up | A2.7E | Right | 1 | other standard |
| 4 | Classwork | A2.7D | Right on the second try | 2 | 0.36 |
| 5, 6, 7 | Classwork | A2.7D | Right | 1.75, 1.75, 1.25 | 0.36 each |
| 8 to 14 | Classwork | A2.7D | **Nothing: no record** | 10.75 in all | left out |
| 15 to 27 | Practice | A2.7D | **Nothing: no record** | 18.25 in all | left out |
| 28 | Exit ticket | A2.7D | Wrong, 33% part credit | 1.75 | 0.5 |
| 29 | Exit ticket | A2.7D | Right | 1 | 0.5 |

From one number to the other, one change at a time:

| | Sum | Shows |
| --- | --- | --- |
| The Gradebook: all 29 questions | 10.83 of 42 | **26%** |
| Leave out the 20 with no answer | 10.83 of 13 | 83% (the Gradebook shows this too, "83% ON THOSE") |
| Keep only A2.7D, 7 questions | 8.33 of 10.5 | 79% |
| Use mastery's weights in place of the Gradebook's | 2.105 of 2.728 | **77%** |

**So leaving out the unanswered questions adds about 57 points, and everything else takes back about 6.** The weights, which row 37 explains, are the smaller part.

A correction to the earlier walk: "High" is Uri's confidence for the whole course. For A2.7D it is "Medium".

**It is not only Uri.** All seven students who left part of that lesson undone:

| Student | A2.7D today | Not answered on A2.7D | Gradebook, that lesson |
| --- | --- | --- | --- |
| Reese Sato | 90% **Masters** | 8 | 68% |
| Zion Brooks | 87% Meets | 19 | 32% |
| Morgan Garza | 83% Meets | 4 | 70% |
| Zion Hale | 81% Meets | 15 | 44% |
| Uri Flores | 77% Meets | 20 | 26% |
| Logan Dunn | 74% Meets | 13 | 45% |
| Gray Ellis | 100% Insufficient | 26 | 5% |

---

## 2. What "unanswered" can mean, and what the records can tell

"In hand" means the Mastery screen already holds it, so it costs no read.

| What happened | Can we tell today? | From what | For whom | Cost to read |
| --- | --- | --- | --- | --- |
| **Not opened yet, or not due yet** | Yes | The lesson's own dates, with the student's own extension or extra time | Any student, with one class chosen (the class's extensions are loaded for the class in the class bar) | In hand |
| **Assigned and never opened** | Mostly. No record means no answer reached us. It cannot prove the lesson was never opened | No entry in the grade record | Every student | In hand |
| **Opened and left blank** | Often. A record with time on it and no try (`functions/shared/submissionIngestion.mjs:296`). It is missing if the time never reached the server | The grade record. Case review reads it (`src/platform/caseReview/attemptAnalysis.js:376`) | Every student | In hand |
| **Typed, but not submitted** | Not on this screen. A teacher's browser may not read a student's saved typing | Saved drafts, server only | Nobody in a browser but the student and an administrator | Would need a new server function. **Not proposed** |
| **Started, with a saved step, not submitted** | Yes: status `attempted`, no tries. Mastery and the Gradebook both count it today. A held patch, `TEKS-COUNTS-SUBMITTED-WORK`, would take it out of mastery | The grade record | Every student | In hand |
| **Unfinished work marked at the close** (Q392, not on `main` yet) | It will be a mark that counts in the grade and not in mastery | The grade record, once built | Every student | In hand |
| **Arrived after the close, waiting for the teacher** (pull request 958) | Yes, but the grade record looks the same as "no answer" | The held receipts, through `reviewLateAnswers` (`functions/gradingFunctions.js:3640`) | The class's own teacher | One call for each class, up to 300 waiting answers. The list says when it was cut short |
| **Late, and the teacher chose not to count it** | Not on this screen: that list returns only what still waits | Case review's server read | One student at a time | Not proposed for the matrix |
| **Skipped inside a section** (a later one was answered) | Yes. Case review's rule (`src/platform/caseReview/attemptAnalysis.js:416`) | The grade record | Every student | In hand |
| **Excused with a Practice Pass** | Yes | `useClassPracticePasses`, which the Gradebook uses | One class at a time | One call for each class |
| **Excused by the teacher for one student** | The record and the server support it. I found no button that sets it today | The class's private controls | The class in the class bar | In hand |
| **Not required: "fewer items" accommodation** | Yes | The student's support profile | Every student | In hand |
| **Lesson was due before the student joined the class** | **No.** `main` does not store the date a student joined. Q436 is the design for it | Nothing yet | Nobody | Waits for Q436 |
| **Answered as a Live Challenge Warm-Up, or replaced by Recovery** | Yes. The Gradebook already counts it as answered | The grade record | Every student | In hand |
| **A secure Test** | Not in these percentages at all, so not in the count | | | |

### The rule this gives

A question is **"not answered"** when all of these are true:

1. The lesson is assigned to **the student's own class now**, and counts for mastery. A secure Test cycle is left out.
2. The lesson is **already due** for that student, by their own due date.
3. The student is **responsible** for the question: not excluded, not excused, not removed by an accommodation, not covered by a Practice Pass, and not in a lesson the teacher marked as a whole (U7).
4. The Gradebook itself calls it unanswered. The count uses the Gradebook's own functions, not a second set of rules.
5. No late answer to it is waiting for the teacher.

Then it is counted under each main standard the question carries, as mastery does.

**Why reuse the Gradebook's rule:** for any lesson that is due, not excused, not marked as a whole and has nothing waiting, the counts by standard add up to the Gradebook's "not answered" when each question has one standard. In the made-up school I compared the two over 323 pairs of student and lesson: no difference. That school has no passes, extensions or accommodations in those lessons, so the tests in section 5 must cover them.

**"Already due" is the owner's own rule elsewhere.** Teacher Home's new section says "Counts only lessons already due.", leaves out excused work and uses a student's extended date (Q376, Q377). A due lesson locked behind an earlier one counts as unfinished (Q437), so it counts here too.

---

## 3. How a teacher could see it

The words are the same in the new view and in Classic. It is one screen, and only the space around it differs.

### Option A (recommended): a third line in the cell, in words

```
   A2.7D              A2.7E             A.5A
   77%                100%               —
   Meets              Insufficient       4 not answered
   20 not answered
```

| | What a teacher sees |
| --- | --- |
| **Laptop, 1366** | The line sits under the word and above the dashed "Record" line, so it plainly belongs to the assignment number. A column is about 90 pixels wide, so I expect "20 not answered" to wrap onto two lines. The row grows by one or two small lines. **Expected, not measured** |
| **Phone, 390** | The matrix scrolls sideways inside its own box, as now. The student's card sits under the matrix and carries the same words, so the count is readable there without scrolling sideways |
| **New view and Classic** | The same. The new view's cells are a little tighter (`teacherNext.css:444`) |
| **Light and dark** | The same quiet text colour as the word above it, from the theme. **No red, no badge.** The Gradebook's rule is that missing work is not failed work, and the words carry the meaning without colour |
| **Print** | It is plain text, so it prints wherever the cell prints. The screen has no print layout of its own: columns scrolled out of sight are cut off today, and still would be. A print from the dark theme must be looked at |
| **Screen reader** | Read as part of the cell: "77 percent, Meets, 20 not answered". It is real text, not a tooltip. Nothing new to tab to |

### Option B: only in the student's card

Nothing changes in the matrix. The card beside it gains one line for each standard:

```
   A2.7D · 77%                          Content
   7 grade-level · DOK max 2 · Medium confidence
   20 not answered
```

- **For:** the quietest choice, and the easiest to read on a phone.
- **Against:** a teacher looks down the column and never opens the card. That is exactly where 77% misleads.
- Laptop: right of the matrix. Phone: under it. Light, dark, print and screen reader: as Option A.

### Option C: a detail that opens on a press

"20 not answered" becomes a button. It opens a list under the standard, in the card:

```
   20 not answered
     Remainder & Factor Theorems: 7 of 27 answered. Due Dec 10.
```

- **For:** it answers "which lesson?", the next thing a teacher asks.
- **Against, as a first step:** in a class of 30 it could add over a hundred new tab stops, and a press on a cell already chooses the student.
- **So keep it for the card only, as the second slice,** where one student shows at a time. It uses the browser's own open-and-close control, which a keyboard and a screen reader already understand. It prints only when open.

### Option D: one new column, "Not answered"

- One total for each student, beside Band.
- **Against:** it does not say which standard, which is what the owner asked for. It also widens a table that already scrolls.

### Not proposed

- **A bare number beside the percentage ("77% · 20").** Nobody can tell what it is.
- **"7 of 27".** The number that counted in mastery can include lessons not due yet and lessons from an earlier class. The two halves would not always belong together. In Option C's list each line is one lesson, so there it is safe.
- **A second percentage "with the blanks as zero".** That is a new mastery number.

### Recommendation

**A, with B's line in the card from the start, then C in the card.** The matrix is where the wrong impression is made, so the words have to be there. The card makes it readable on a phone.

### The exact words

| When | Words | Where |
| --- | --- | --- |
| More than one | "20 not answered" | Cell and card |
| One | "1 not answered" | Cell and card |
| None | Nothing | |
| The student answered nothing on that standard, and some of it is due | "—", then "4 not answered" | Cell |
| The same, in the card | "A.5A", then "4 not answered". No percentage and no level | Card |
| Above the matrix, straight after Q463's sentence | "Questions a student has not answered are left out. **"Not answered" counts only lessons already due.**" | Above the matrix |
| All classes is chosen | "Choose one class to see how many questions were not answered." | In place of the new sentence |
| One of the two reads failed | "Questions not answered could not be counted just now." No counts are shown | In place of the new sentence |
| Late answers are waiting | "3 answers waiting for you in To review" | Card, second slice |
| Started, not submitted | "1 started, not submitted" | Card, second slice |

**An empty space must never mean "we do not know".** So when the count cannot be made, no cell shows one, and the line above the matrix says why. While the reads are under way there are no counts, so no number appears and then changes.

If one student's shorter assignment is waiting for the teacher's review, the Gradebook shows no grade for that lesson. The count leaves that lesson out.

### What it costs

| | Estimate | Where it would be measured |
| --- | --- | --- |
| Sign-in, student Home | 0 bytes | `npm run build`, then the first-load comparison by content with file names held still |
| Teacher Home | About 20 to 60 bytes, to tell the screen which class is chosen. `TeacherWorkspace` is in that first load | The same |
| The Mastery screen's own file, loaded when it is opened | About 1 to 1.6 KB on top of 12.4 KB compressed today | The size of that file in the build |
| Reads from the database at sign-in | None | |
| When Mastery opens, or the class changes | Two calls to server functions that exist. The waiting list is usually empty | The rig's request log |
| Time to count | 5 to 9 milliseconds for 30 students and 13 lessons in a rough trial on this machine. A Chromebook with a year of lessons will be slower | A made-up class with 60 or more lessons, on a slowed processor |

**One trap to avoid:** `masteryEngine.js` is in the student's first load. The counting code must be its own file, used only by the Mastery screen.

Teacher Home's bytes need the owner's yes with the merge, as always. They cannot be exactly zero without guessing the class from the students listed, and then a student's extension might not be loaded.

---

## 4. What must not happen

1. **No number, word, confidence or band on the matrix changes.** The mastery engine is not edited, and the count is never handed to it.
2. **No column appears or disappears.** Columns are chosen as today. So a standard that nobody in the class has answered still has no column, and its blanks are not shown.
3. **Nothing a student sees changes.** Not their skills, not My Math Path, not their grades.
4. **Nothing about another teacher's class.** The students are the ones the screen already lists. The list of lessons the screen is given is wider than one class, so the count must keep only lessons assigned to the student's class now. A lesson from an earlier class with another teacher is never counted.
5. **Work not due is never called "not answered".** Uri has nine blanks in a lesson due tomorrow. They must not show.
6. **Work that is waiting for the teacher is never called "not answered".**
7. **An excused question, or one an accommodation removed, is never counted, and the screen never says why.** A count must not point at a student's support plan.
8. **The "Record" line keeps its own meaning.** The count sits above it and says nothing about it.
9. **It is never a trigger.** No alert, group, recommendation or grade uses it.
10. **No typed work is read,** and no new server function is made for this.

---

## 5. The first small slice

**Slice 1: the line in the cell, the same line in the card, and the sentence above the matrix.** With both reads, since without them the line can be untrue.

- New: one small file that counts, used only by the Mastery screen.
- Changed: `src/TexasStandardsDashboard.jsx`, and one line in `src/app/teacher/TeacherWorkspace.jsx` to pass the class. **Class matters in `TeacherWorkspace` need the integrator's written go-ahead first.**
- Not changed: the mastery engine, the Gradebook, any server function, any rule.
- **Order:** after row 37's sentence, Q440's and Q463's. All of them touch the same place above the matrix.
- No switch is needed to protect records, since it only reads. It is a visible change, so it is held for the owner's yes with pictures.

**Then:**
- Slice 2: the list by lesson in the card, with what is waiting and what was only started.
- Slice 3: the exports, if the owner wants them.
- Later: the Students screen, once decision 69 (B) is switched on.

**Tests slice 1 would need (named only):**

| Test | What it must catch |
| --- | --- |
| Mastery numbers do not move | Every profile and all three exported tables are identical with and without the count |
| Uri Flores | A2.7D says 20, A2.7E says nothing, A2.3B says nothing because it is due tomorrow |
| The count agrees with the Gradebook | For a due lesson, the standards add up to the Gradebook's own unanswered count. With a teacher-excluded question, a replaced question, Recovery and a Live Challenge Warm-Up |
| Already due, for this student | Before and after the class due date, and with an extension and with extra time |
| Excused and not required | Practice Pass, a teacher's excusal, "fewer items", and a shorter assignment under review |
| Late answers waiting | Held, then counted, then not counted; and a list that was cut short |
| Started, not submitted | Never "not answered", with and without `TEKS-COUNTS-SUBMITTED-WORK` |
| Only the student's class now | A lesson from an earlier class, or of another class, is never counted |
| A question with two standards | Counted once under each |
| Words | One, many, none, "—" with a count, All classes, a failed read, still loading |
| Columns do not change | A standard only in unanswered questions adds none |
| Screen reader and keyboard | The text is in the cell; no new tab stop |
| First load | The counting file is on no first-load path |

Existing checks it must also pass: `teksDashboardAssignments`, `serverMasteryRecord`, `teacherScreensAccessibility`, `gradeEvidence`, `reducedWorkloadTeacherSurfaces`, and the browser checks `teksMathMasterRecord.mjs` and `accessibilityTeacherScreens.mjs`. Layout at 1366 and 390 is measured in CI's fonts, in both views, light and dark, with the longest line, "20 not answered".

---

## 6. Questions for the owner

Numbered U1 to U11 here. The lanes lead gives the real numbers.

**U1. Should the matrix show, for each standard, how many questions a student did not answer?**
- *Before:* Uri Flores, A2.7D: "77%", "Meets".
- *After:* "77%", "Meets", "20 not answered". The same line is in the student's card. The 77% and "Meets" stay.
- **Recommendation: yes,** in the cell and in the card. The quieter choice is the card only.

**U2. Which lessons should it count?**
- *(a)* Only lessons already due, by the student's own due date. *(b)* Only lessons closed for late work too. *(c)* Every open lesson.
- With (c), Uri would also show nine on a lesson due tomorrow.
- **Recommendation: (a).** It is the rule you chose for teacher Home (Q376, Q377), and it shows while late work can still be done.

**U3. Is this the sentence above the matrix?**
- *Before (your Q463):* "Questions a student has not answered are left out."
- *After:* the same, then a second sentence: “Not answered” counts only lessons already due.
- **Recommendation: yes.**

**U4. When every question was answered, should the cell say nothing?**
- *Choice 1:* nothing. *Choice 2:* "All answered".
- **Recommendation: nothing.** Most cells would carry the extra line, and the ones that matter would be harder to find.

**U5. When a student answered nothing on a standard, should the dash say so?**
- *Before:* "—", whether nothing was ever assigned or four due questions were left undone.
- *After:* "—", then "4 not answered".
- In the made-up Algebra II class, 29 of 30 students would show this on one Algebra I standard: a lesson on it was assigned, it closed, and nobody did it.
- **Recommendation: yes.** It is the largest gap of all, and today it cannot be seen.

**U6. Should answers waiting for your decision, and questions only started, be kept out of "not answered"?**
- *After, in the card:* "3 answers waiting for you in To review" and "1 started, not submitted", each on its own line. This comes in the second slice; from the first slice on, neither is counted as "not answered".
- **Recommendation: yes.** The student did do something, and the words should not say otherwise.

**U7. If you gave a whole lesson a mark yourself, should its blanks still count?**
- An example: a student did the lesson on paper and you typed 90 for the lesson.
- *Choice 1:* leave that lesson out of the count. *Choice 2:* count its blanks, since MathMaster has no answers.
- **Recommendation: leave it out.** You have already decided that lesson.

**U8. With "All classes" chosen, may it show no counts, and say so?**
- *After:* "Choose one class to see how many questions were not answered."
- **Recommendation: yes.** Passes and extensions are loaded for one class at a time, so a count across classes could be wrong.

**U9. A student who joined late will show blanks from before they came. Is that acceptable for now?**
- MathMaster does not yet store the date a student joined. The Gradebook has the same gap today.
- *Choice 1:* build now, and take up the date when Q436 is built. *Choice 2:* wait for Q436.
- **Recommendation: build now.** The count then agrees with the Gradebook, and both improve together.

**U10. Should the exported spreadsheets carry the count too?**
- *After:* "Export TEKS CSV" gets one more column, "Not answered", at the far right, so columns a district already uses do not move.
- **Recommendation: yes, but later,** as its own change, after you have lived with the screen.

**U11. Should students ever see this count?**
- **Recommendation: no.** Nothing in this design changes a student's screen. Their lesson list already shows them what is unfinished.

---

## 7. What was checked, and what was not

**Checked**
- The code named above, by file and line, on `df50a21a8c9c`.
- The worked example, the table of seven students, the 323 pairs and the 0 against 13, in Node with `main`'s own functions and the made-up school's files.
- A build of `main` and its first-load check, exit 0, for which files are on which first load.

**Not checked**
- No page was opened, so every statement about wrapping, height and print is an expectation.
- Bytes are estimates. Nothing was built with this design in it.
- The made-up school holds no Practice Pass, extension, waiting late answer or shorter assignment in these lessons. Those rows come from reading the code.
- How often each case happens in the real classes is not known. No live record was read.
