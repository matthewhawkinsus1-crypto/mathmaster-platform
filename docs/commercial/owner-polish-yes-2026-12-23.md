# Small polish fixes waiting for your yes

23 December 2026, 04:10 UTC. **50 rows of the [polish list](../handoffs/lanes/polish-walk.md), in nine groups.** Each fix is built, and a second lane has checked it and written "take". None is on `main`. Your yes lets the integrator merge them; it does not deploy anything.

**To answer:** "Yes to polish group 1", or "Yes to polish group 1, but not row 38". Words in quotes are new words on the screen. Where no words are quoted, only the look changes.

| Group | Screens | Rows | Added to the first page load |
|---|---|---|---|
| 1 | TEKS & Mastery, Analytics, Students | 7 | nothing |
| 2 | Grades | 5 | row 2: 285 bytes for teachers, 22 for students |
| 3 | Assignments, and the review before assigning | 8 | row 25: 8 bytes for teachers, 15 for students |
| 4 | Action Center, Parent Contacts, Secure Exams, printing | 6 | 1 byte |
| 5 | Administration, Demo Experience, the AI message | 4 | nothing |
| 6 | Sign-in | 5 | about 165 bytes for the four sign-in fixes, and row 141 |
| 7 | Question screens students use | 6 | nothing |
| 8 | Live Challenge, student grades, worksheets | 7 | row 1: 17 bytes for teachers, 13 for students |
| 9 | Two lesson files | 2 | nothing |

For size: a teacher's first page is about 800,000 bytes, a student's about 690,000. The student's page has only about 1,000 bytes left before our own size check fails, so the four sign-in fixes use a sixth of that.

In the tables, "Check" gives the first letters of the fix's fingerprint and the audit that took it. "Audit one" is the lanes lead's first audit. Its own page is not published; its verdict is written on the lanes lead's board.

## Group 1: TEKS & Mastery, Analytics, Students

| Row | Today | After | Check |
|---|---|---|---|
| 4 | TEKS & Mastery has grey browser buttons, and an "All classes" list under a class already chosen. It opens on Algebra I even for an Algebra II class. | The product's own buttons, no second list, and it opens on the class's own course. **To know:** a class working on another course's standards looks as if it did nothing until the teacher presses that course. | `3b7352689032`, audit one |
| 372 | The TEKS Pathway box names an Algebra I standard while the cards under it trace an Algebra II one. | Both are from the class's course. | The same fix as row 4 |
| 38 | Item Analysis shows 0% where nobody has answered. | A dash. | `2224b5674932`, audit one |
| 154 | Analytics shows an Algebra II class a table headed "Algebra I strand", all "Not enough evidence". | No such table, unless someone in the class has done Algebra I work. | `37d4340a88d4`, audit three |
| 47 | Students says "Establishing Baseline" twice on each row. | Once. | `88a3fce2bf8c`, audit one |
| 155 | On Students, the headings "Supports" and "Math Path" touch. | A gap between them. | The same fix as row 47 |
| 321 | A student's "This week" panel, which only the teacher reads, speaks to the student: "This supports what you are learning right now." It also says "core expectation at stable band". | It speaks to the teacher: "It is part of what the class is learning now.", "the level the student is steady at now", and 13 more like these. **To know:** it says "A test is coming up" and no longer names the test. | `f58546d7bf9d`, audit three (note 1) |

## Group 2: Grades

| Row | Today | After | Check |
|---|---|---|---|
| 2 | "View Student Work" opens an empty "Student Scratchpad", even for a finished answer. | A box called "Student Work" with the question, the answer, the result and each step. If there is none: "This student has not submitted an answer to this question yet." | `c3270de89f9c`, audit eight (note 3). 285 bytes for teachers, 22 for students |
| 9 | Column heads run together, "ClassworkPracticeDOL", and labels break over two lines. | Heads with gaps, labels on one line, and one dash where nothing is recorded. | `633aae768acb`, audit eight. A few bytes smaller |
| 42 | A student's details say "Question 1 · freeResponse" and nothing of what was asked. | The question itself is under its number. **To know:** if a teacher repaired a question after the student answered, it shows the repaired words. The label "freeResponse" stays; that is a separate patch. | `f5eba2b77e3d`, audit three |
| 97 (part) | A response's history shows "2026-12-22T11:07:4…". | A date and time a person can read. The rest of row 97 is not fixed. | `991bfbd534cf`, audit one |
| 320 | In the integrity box, labels, lists and the tick box are centred with no shared edge. | Everything lines up from the left. | `19031e4bf3ac`, audit three |

## Group 3: Assignments, and the review before assigning

| Row | Today | After | Check |
|---|---|---|---|
| 25 | Every assignment row carries "Content V1" and "ONTIME", and ends with a sentence about where details are. | The version shows only when there is a newer one. "OPEN" in place of "ONTIME", and not on paused or archived work. The sentence is gone. | `50b0d10f3342`, audit eight (note 3). 8 bytes for teachers, 15 for students |
| 32 | The ⋮ menu runs off the bottom of the screen, and says "Repair Center / Edit Questions". | All sixteen actions show on a laptop screen, and it says "Edit Questions". In a much shorter window the last two still need a scroll. | `c6cbdd515e64` and `fe26a2397e74`, audit two |
| 12 (part) | The review before assigning opens on two long panels of advice. | It opens on the title, folder and dates, then the classes. The advice moves to the last step. **To know:** a teacher can now assign without scrolling past the advice. Nothing that stops a bad lesson has moved. | `2fc0674915e5`, audit two (note 1) |
| 28 | A simple practice lesson opens on a red box telling the teacher to have the AI rebuild its questions. | A quiet grey box: "Every question here is words or symbols. That suits practice with equations. If your lesson teaches with graphs, tables or number lines, check that they are here." | `f613ec960deb` and `c8b54a4b7a7f`, audit two |
| 340 | The review of a Library lesson says its title twice. | Once. | `e367349e2095`, audit two (note 1) |
| 44 | Editing an old saved lesson says it "does not contain enough course/TEKS information to reconstruct Assignment V5 safely". | "This older lesson has no course saved with it, so it cannot be edited, copied or exported here. To change it, bring in the original lesson file again." | `e3ec1512ebf3`, audit two. Slightly smaller |
| 156 | Curriculum Pacing says "Acceleration radius" and "Windows in the course". With a district calendar in use, two boxes do nothing and the page does not say so. | "How far ahead, in parts" and "Parts in the course". It says when the numbers do not count: "Your own numbers are saved, but not in use." | `dcaa79376df0`, audit two |
| 392 | Take out a lesson's last exit ticket question, and Practice 1 is locked, timed and called the exit ticket. Nobody is told. | The timing goes off: "Exit ticket timing is off. This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup." | `864c9a38683a`, audit three |

## Group 4: Action Center, Parent Contacts, Secure Exams, printing

| Row | Today | After | Check |
|---|---|---|---|
| 169 | The Action Center is a centred table where about 18 rows all say "Prepare grade export". | Headings stand over their columns, and each row names its lesson. | `5cc2b7d3df14`, audit one; `56d91d4abcc1`, audit three |
| 379 | An empty Action Center says "No open actions match these filters" when no filter is set. | "No open actions to show right now." With a filter set, today's words stay. | `2e02a29506c3`, audit three. Goes in after row 169's first patch |
| 158 | On Parent Contacts, labels are off from their boxes, the date boxes stick out, and a big button sits inside a sentence. | Each label is over its box, each box fits, and "Message a family" is a link in its sentence. | `cb89ecb98c02`, audit three |
| 147 | A Test's results open under ten ticks of passed checks. | Passed checks fold into one line that opens. If any check has not passed, the list stays open. | `a0b95c2dde23`, audit three |
| 150 | On Secure Exams, Submit, which ends a student's test, is a tiny grey button beside "+5 min". | Styled boxes and buttons, with Submit set apart in red. It still does not ask "are you sure?". | `7dee2ee6295e`, audit one |
| 153 | Printing Home, Grades or the Action Center prints "Skip to main content" on every sheet. | It is not printed. A keyboard user still gets it on the screen. | `987266f006db`, audit three. 1 byte on every first page |

## Group 5: Administration, Demo Experience, the AI message

| Row | Today | After | Check |
|---|---|---|---|
| 143 | Demo Experience is the most technical page: "Everything below is synthetic and isolated from production student data", "Live JSON assignments", "Seeded results backed by answers". | "Demo: every person, class and grade below is made up. No real student is shown.", "Assignments", "Graded results", and about 12 more like these. | `f189fbb909dc`, audit three (note 1) |
| 160 | Path content coverage lists tools by code name, "systemsWorkspace", with "Unsafe here". | "Systems Workspace", "Left out on purpose". The table is called "Supports each kind of question offers". | `8be2387f0bda`, audit three |
| 152 | The same page reads as a list of failures: red "Needs work" and "Support gaps 48". | "Not available yet" and "Supports not available yet". Still red, and still counted. | The same fix as row 160 |
| 144 | When the AI is not set up, a teacher reads "Set OPENAI_API_KEY in Firebase Secret Manager and redeploy…". | "MathMaster's built-in AI is not set up yet. Ask your MathMaster administrator to set it up." | `f1264da670ec`, audit eight. **Two more steps:** its record files must be joined by hand with today's `main` (the program itself fits), and most of the words need a deploy of the server functions |

## Group 6: Sign-in

| Row | Today | After | Check |
|---|---|---|---|
| 141 | A new teacher whose email is not added yet is asked for a student ID and a class code. | "Your account is not added yet". "You are signed in as (their email), but that email does not have teacher access yet. Ask your school's MathMaster administrator to add it, then sign in again." A button: "Back to sign in". Who may sign in does not change. | `faa10d35b51c`, audit eight (note 3). 50 bytes for students, 22 for teachers |
| 362 | No password typed: "Firebase: Error (auth/missing-password)." | "Enter your password." Anything with no words of its own: "Something went wrong. Try again." **To know:** if password rules are ever enforced at sign-in, the missing rule would no longer be named. | `21b79b2b11f3`, audit three. 44 bytes |
| 363 | "Reset password" with no connection says an email is on its way. | "No connection. Check the network and try again." | `768b568bc2a4`, audit three. 17 to 19 bytes |
| 364 | A teacher's sign-in fails halfway, and the student's form comes back. | The teacher's form comes back. | `77177e681e0c`, audit three. 9 bytes |
| 365 | "Finishing sign in…" can stand alone for 70 seconds. | After ten seconds: "This is taking longer than usual." and a button, "Try again". **To know, and the audit asked that you be told:** pressing it usually means signing in again. It can also sign out another MathMaster tab open on the same account, and work not yet saved there can be lost. Reloading the page by hand does the same today. | `616cca50b6b4`, audit three (note 1). 93 bytes |

## Group 7: Question screens students use

These six go in together as one patch, `77bd7081931b`, which audit three also read.

| Row | Today | After | Check |
|---|---|---|---|
| 337 | On a Chromebook with its bars showing, at best 71% to 85% of a graph can be seen at once. | The whole graph can be seen. | `513a362ce19e`, audit three |
| 24 (part) | An equation question shows an empty pale square. | No empty square. The odd title and the words in the answer box stay. | `75d9b64776e8`, audit three |
| 39 | Complex Plane says "Multiply by i^1" and "3 + 1i", with axes x and y. | "Multiply by i", "3 + i", with axes "Re" and "Im". | `016993dfe091`, audit three |
| 84 | Function Operations' boxes read "Enter an expressio". | "In terms of x", whole. **To know:** on a small tablet the four cards go from two by two to one column. | `7276988ab5af`, audit three |
| 345 | In Compare the Sequences, Submit is out of sight behind the top bars. | Submit stays beside the graph, in windows 1000 pixels wide or more. | `94915780c15e`, audit three |
| 87 (part) | The Modeling Lab is very long, its Submit is far away in Work View, and a student reads "No TEKS alignment". | Work View's side list has its Submit, and the student no longer sees that line. The length stays. | `4542473dfec0` and `1489c5f26dbb`, audit three |

## Group 8: Live Challenge, student grades, worksheets, and two question tools

| Row | Today | After | Check |
|---|---|---|---|
| 1 | In the 3×3 Systems lesson, the turning planes are cut in half as the question opens. | The whole picture and its three equations are in sight. | `cdc860c34469`, audit eight (note 3). 17 bytes for teachers, 13 for students |
| 34 | On the projector, a champion's name with a g, y or p has its bottom sliced off. | The whole name. | `985dda6bace6`, audit three |
| 35 | The projector's "Round results" title lies on top of itself. | Two clean lines. | The same fix as row 34 |
| 36 | A tie, "T-1st", spills out of its round medal. | The medal is as wide as its words. | `c691bf14dc09`, audit three |
| 339 | A student's four section shares can add to 101%. | They always add to 100. **To know:** two equal sections can print one apart, such as 7% and 6%. No grade changes. | `b64f3f00d937`, audit three |
| 335 | In a number box, "40 visitors" turns into "40visit ∨ s". | The word stays a word. **To know:** this narrows your 18 December decision to keep the math shortcuts, in number boxes only. Roots, π, "times" and the like still work there. "logs" is still garbled. | `6c08c163a3b5`, audit three |
| 359 | Five number line questions on a printed worksheet print, under "Given", the inequality the student is meant to find. | It is not printed. | `2852ebe6b9d3`, audit two |

## Group 9: Two lesson files

Merging these changes nothing a class sees. **Your yes also covers bringing the two files in again**, which is what puts them in front of students. Work already published keeps its own copy.

| Row | Today | After | Check |
|---|---|---|---|
| 8 | Two lesson files name a real district, and one question names its team. | "a basketball team" and "the district's". No number or answer changes. | `33f5b29051bc`, audit eight |
| 107 | In 3×3 Systems, the right choice is first in all four plane questions, and there are no hints or worked example. | The right choice moves around, with eight hints and two worked examples. The exit ticket's plane question is new: "Test the point (5, −3, 1) in all three equations. Rotate the model if it helps. Where is this point?" | `968f4b89dca5`, audit ten for the answers, audit eight for the words |

## Left out: 1 row

- **Row 336** (a wrong choice puts a red outline on every option). The audit's page now says of its fix, `2fb149127bda`: "WITHDRAWN by its lane; do not merge". The audit had found nothing wrong. The lane that was to hold the row has dropped its own version in favour of this one. So nobody is offering a fix today, and the integrator should say which lane does.

No row was left out for want of a written verdict.

## Notes

1. **Cut again after the audit read it (rows 12, 340, 143, 321, 365).** I compared each with the cut the audit read. For rows 12, 340 and 321, every line of the program is the same. Row 365 differs only in a comment. Row 143 differs in one word, "Graded results", which the audit had asked for.
2. **Do they still fit?** I tried each patch alone on `main` as it stood at 04:07 UTC on 23 December (`e9327740c`). All fit but two: row 144, which clashes only in two record files, and row 379, which goes in after row 169's first patch, as planned. I ran no tests; the full test runs are the lanes' and the integrator's.
3. **Rows 1, 2, 25 and 141: one check is still open.** Audit eight took them on the condition that its own full test run on these fixes comes out clean, and I found no result written down. The lane says its own newest full run, with this batch in, is clean (22,159 passed, none failed). Your yes can come first; the merge should wait for that run.
4. **Two patches that touch the same screen** can each need a small join in a record file. The lanes' pages say where.
5. **Bytes** are the lanes' and audits' own measurements, after compression. Groups 2, 3, 5, 6 and 8 include small savings in places, which are not counted here.
