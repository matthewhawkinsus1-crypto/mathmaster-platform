# Try the new student view

**This is a preview, for looking at and trying.** It is not finished, and **some of what is in it has not been audited, and it has never been audited all together** (the table at the end says which): expect rough edges. It is never merged and never put on the real MathMaster. Everyone in it is made up, it runs only inside your own Cloud Shell and browser, and it cannot reach any MathMaster project.

## Now in MathMaster, not released yet

You said yes to these, and they are in MathMaster's own code. Teachers get them at the next release.

- **What a teacher sees in a student's My Math Path** (#964): the week the student was given, in words for the teacher. To see it, open **Students** → search **Tran** → **Open** beside Quinn Tran → **My Math Path**.
- **Fourteen small fixes for a visitor's first hour** (#925). One to try: click a student's name, then **Open full student record**. It now opens the record.
- **The new teacher view's missing pieces** (#926). Today's view stays the one every teacher gets.
- **Only the answer you chose is coloured** (#968). In a question with several answers, the others stay plain.
- **A Demonstration of Learning or a Quiz cannot be published with a question MathMaster cannot check itself** (#945). The review names the question and says what to do.
- **Teachers' screens and sign-in, with a keyboard or a screen reader** (#928).
- **Typed answers and tools marked more carefully, and twenty small screen fixes** (#954).
- **A teacher a student has left no longer keeps some of that student's records** (#988). Nothing looks different here, because the demo teacher teaches every class.
- **An answer that arrives after the close waits for the teacher** (#991), and the new view's Home says when one is waiting.
- **Smaller ones**: a Live Challenge banner and clock (#956), no pay in Solver Race for a player who touched nothing (#967), calculators that close on Escape (#965, #969), corrections to some questions (#959), and secure Test questions kept out of practice (#957).
- **A correction to how a student's account is permanently deleted** (#966), and the same deletion in much less time (#990). There is nothing to try for them here.

![](laptop-teacher-sees-the-given-week.jpg)

## Start it

Open [shell.cloud.google.com](https://shell.cloud.google.com) and type these lines, one at a time.

**The first time:**

```
git clone https://github.com/matthewhawkinsus1-crypto/mathmaster-platform.git
cd mathmaster-platform
git checkout claude/preview-new-student-view
npm ci
npm run demo:school -- --new-student-view
```

If the folder is already in your Cloud Shell, skip the first line. If `git checkout` says it does not know the name, type `git fetch origin claude/preview-new-student-view:claude/preview-new-student-view` and try it again.

**Later, to get the newest preview:**

```
cd ~/mathmaster-platform
git checkout claude/preview-new-student-view
git pull
npm ci
npm run demo:school -- --new-student-view
```

It first builds the school, which can take a few minutes. When it prints "The demo school is running", click **Web Preview** (the eye icon, top right), then **Preview on port 8080**.

A start page opens. It walks a visitor's first hour in order: the teacher plans the day, a student does the work, the teacher watches and grades, and the class plays a Live Challenge. Press **Start fresh** first (once each day, and after every update), then follow its steps. Each person has a button for the **new view** and one for **today's view**, to compare.

To stop, press Ctrl+C in Cloud Shell. If it says Node is too old, type `nvm install 22` and start it again.

To see a phone's screen on your computer, make the browser window as narrow as it goes.

### The addresses, if you would rather type them

Web Preview's address starts `https://8080-` and ends `cloudshell.dev`. Put one of these right after it:

| Who | Address ending |
| --- | --- |
| Teacher (today's view, or the one last chosen), school started fresh | `/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems&states=1` |
| Teacher, keeping what students did | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1` |
| Devon Hale, new view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910029&studentView=new` |
| Devon Hale, today's view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910029&classic=1` |
| Oakley Garza, new view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910002&studentView=new` |
| Oakley Garza, today's view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910002&classic=1` |
| Quinn Tran, new view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910013&studentView=new` |

## The first hour

The start page's steps, each tried by a script as they are written there:

| | |
| --- | --- |
| The Library: thirteen lessons | ![](laptop-first-hour-1a-library.jpg) |
| Assign a lesson from the Library | ![](laptop-first-hour-1-assign.jpg) |
| Look it over before it goes out (Pre-Flight) | ![](laptop-first-hour-2-pre-flight.jpg) |
| Devon answers the Warm-Up; the teacher's Live room | ![](laptop-first-hour-3-live-room.jpg) |
| The Gradebook | ![](laptop-first-hour-4-gradebook.jpg) |
| The Gradebook for a whole Algebra II class, last week's lesson | ![](laptop-first-hour-4b-gradebook-algebra-2.jpg) |
| Mastery | ![](laptop-first-hour-5-mastery.jpg) |
| The goals a class set (Mastery → Goals) | ![](laptop-first-hour-6-goals.jpg) |
| Live Challenge: setting it up | ![](laptop-live-challenge-1-set-up.jpg) |
| The projector, with two players in | ![](laptop-live-challenge-2-projector-lobby.jpg) |
| Devon plays | ![](laptop-live-challenge-3-devon-plays.jpg) |
| The projector during a round, and after it | ![](laptop-live-challenge-4-projector-round.jpg) ![](laptop-live-challenge-5-projector-answer.jpg) |
| The podium, and the teacher's report | ![](laptop-live-challenge-6-podium.jpg) ![](laptop-live-challenge-7-report.jpg) |

**Live Challenge** plays here by the real game's own rules, with the real question bank, all inside your browser. You are the teacher and both players, so keep three tabs open in the same browser window or side by side. Each round is timed: End Game stops it whenever you like. The script played one standard game to its podium; the other five kinds of game were each started, with one player, and not played to the end.

**Not tried yet:** pressing the button that builds a new lesson.

**Not right yet.** The note "Warm-Up is active" covers part of a student's page until it is closed with its ×.

## What you can try now

Start as **Devon Hale**, who has work in every state. Oakley Garza has extra time as a support, so Oakley's due dates are later and some of the work that is closed for Devon is still open for Oakley.

1. **The new Home.** What to do next (the Warm-Up, while it is open), the week's work in one table, the grade, and My Math Path. It takes about as long to open as today's Home, or up to a quarter of a second longer (the student-screens lane timed it).
2. **The new Assignments list** (left side, or the bottom bar on a phone). Four tabs:
   - **To do**: "Solving for a Variable" is late but still open. "Two-Step Equations on the Balance" and "Everything in One Lesson" are waiting.
   - **Upcoming**: "Solving Inequalities" opens in two days.
   - **Can reopen**: "Variables on Both Sides" and "Distributing to Solve" are closed and part done.
   - **Done**: "One-Step Equations", and "Quiz: Slope", whose grade the teacher has not released.
3. **One assignment's own page.** Click the **›** at the end of a row: its dates, its sections, and what each is worth. On closed work, **Practice this skill** opens My Path at that skill. It then says there is not enough practice, because the made-up school has none.
4. **Use a Late Pass.** Can reopen → Variables on Both Sides → **Use a Late Pass**. Devon has two. The work opens again for 24 hours, and **Home** then shows the open pass.
5. **The new question page.** On a laptop, the task is on the left, the work in the middle and the tools on the right. On a phone, the tools are behind the **Tools** button. **Full screen** is at the top right (in Tools on a phone). The question also says when the work is due. On a phone, **Log Out** is under **More** at the top.
6. **Everything in One Lesson.** One whole day of class, with every part a lesson can have. Class starts when you press Start fresh:
   - **A Warm-Up**, open for the first 15 minutes. **An exit ticket** opens after that, for 30 minutes. If you miss them, press Start fresh again.
   - **Fill-in notes** at the start of Classwork. Choose a word for each blank, or press **Go to Classwork**.
   - **Two examples that move**, one solving an equation and one drawing a graph. Each opens by itself before Question 1 and Question 2. Press **Next** or **Play**.
   - **Eleven questions**: solve step by step, graph an inequality, typed, pick one, pick two, a drop-down, tiles in boxes, a table, graph a line, the balance board, and a longer one in steps.
   - **Practice**, where Question 2 is on the STAAR screen, with its notepad and line reader.
7. **My goal.** **My Path** → **My Progress** → **Set a goal**. Pick a skill, how far, and a plan. The skills are the same made-up ones for every student, so they do not match Devon's work. "Practice this skill" finds no practice, because the made-up school has none. Start fresh does not clear a goal; a new tab does. The teacher's page of goals (**Grading** → **Mastery** → **Goals**) shows a different made-up class, the same whichever class you choose.
8. **Answers and solutions after work closes.** Can reopen → **›** at the end of Distributing to Solve → **My answers** → **See the solutions anyway**. One is right, one wrong and one blank. It warns you first, because seeing the solutions means a Late Pass can no longer reopen that work.
9. **The new teacher view.** Press **Teacher: new view**. New here: **Class → Attendance** in one screen, **Setup → Class settings** in one list, one filter for Assignments and Library under **Plan**, and a layout for phones. The review before a lesson goes out names each question's TEKS. For a class with real grades, open **Grading** → **Gradebook** for Algebra II, Period 3, and choose **Remainder & Factor Theorems**; its export is under **TEAMS**. It is in MathMaster now, but no teacher gets it unless they choose it. Attendance follows the real school calendar, so on a holiday it says the class does not meet: press **Class day before**.
10. **See a student's work as the teacher.** As Devon, solve 4x + 7 = 31 in "Two-Step Equations on the Balance" (Classwork 1) and submit. Then open **Teacher: today's view** → **Students** → search **Hale** → **Two-Step Equations on the Balance** → **Work**: Question 2 says "Correct".
11. **The new Grades page**, with **Hide grade** (it now also hides My Path's "Grade so far" and a Test Cycle's scores), what is missing, and Late Passes in one place. The new look also reaches **My Path**, **Rewards**, **Tests** and Recovery. During a secure Test the side menu is gone until the test is turned in. On a phone, Rewards and Tests are under **More**.
12. **Ten teacher guides, for you to check.** Press **Teacher: new view**, then the **?** at the top. Type what you want to do, or pick a guide. **Take me there** opens the right screen, and the steps stay beside it. Each one is marked "Draft" until you say it is right; no teacher sees a guide before that.
   - **Reset a student's PIN**: use **Yael Castillo**, the one student who has a PIN.
   - **Build a new lesson** always hands back the same sample lesson. No AI is called here.
   - **Email or text a family**: do not send anything. The families are made up.

13. **A lesson students have worked in is protected** (now in MathMaster, not released yet). **Teacher: new view** → **Plan** → **Assignments** → the **⋯** beside "Two-Step Equations on the Balance" → **Review / Edit Setup**. Change the calculator and press **Save Setup**: it is refused, and says why. A new title or due date is still saved.
14. **Credit for steps** (now in MathMaster, not released yet). A step that is correct but gets no closer to the answer, like writing 21 as 20 + 1, is accepted and earns nothing. It is in the preview, but nothing here shows it yet: the balance questions do not let you retype a side.
15. **A teacher sees only the classes they teach** (now in MathMaster, not released yet). Nothing looks different here, because the demo teacher teaches every class in the school.

The full list of what a student meets, and what works, is in [elements.md](elements.md).

## What is not built yet

- Drawing as an answer. The Scratchpad can be drawn on, but it is not graded.
- A Live Challenge keeps today's game screens inside the new frame, on purpose.

## Seen while trying it

- On a laptop, opening References squeezes the work, and Open Work View covers the question's title.
- On a phone, pop-ups can cover the question.
- On a Test Cycle page, **Assignments** in the menu does nothing. The back button works. The lane knows.

## Pictures

Laptop is 1366 × 768, the size of the school Chromebooks.

| | Laptop | Phone |
| --- | --- | --- |
| Devon: Home | ![](laptop-devon-1-home.jpg) | ![](phone-devon-1-home.jpg) |
| Devon: Assignments | ![](laptop-devon-2-assignments.jpg) | ![](phone-devon-2-assignments.jpg) |
| Devon: Can reopen | ![](laptop-devon-2b-can-reopen.jpg) | ![](phone-devon-2b-can-reopen.jpg) |
| Devon: one assignment | ![](laptop-devon-2c-one-assignment.jpg) | ![](phone-devon-2c-one-assignment.jpg) |
| Devon: a question | ![](laptop-devon-3-question.jpg) | ![](phone-devon-3-question.jpg) |
| Devon: the calculator | ![](laptop-devon-4-calculator.jpg) | ![](phone-devon-4-calculator.jpg) |
| Devon: graph a line | ![](laptop-devon-9-every-kind-of-question.jpg) | ![](phone-devon-9-every-kind-of-question.jpg) |
| Oakley: Home | ![](laptop-oakley-1-home.jpg) | ![](phone-oakley-1-home.jpg) |
| Oakley: Assignments | ![](laptop-oakley-2-assignments.jpg) | ![](phone-oakley-2-assignments.jpg) |
| Oakley: a question | ![](laptop-oakley-3-question.jpg) | ![](phone-oakley-3-question.jpg) |
| Oakley: the calculator | ![](laptop-oakley-4-calculator.jpg) | ![](phone-oakley-4-calculator.jpg) |

The phone's tools: ![](phone-oakley-3b-tools.jpg)

Devon after solving: ![](laptop-devon-5-solved.jpg)

The teacher sees it: ![](laptop-teacher-sees-devon.jpg)

The teacher's new view, Home, Attendance, Class settings, Assignments, and Home on a phone: ![](laptop-teacher-new-1-home.jpg) ![](laptop-teacher-new-2-attendance.jpg) ![](laptop-teacher-new-3-class-settings.jpg) ![](laptop-teacher-new-4-assignments.jpg) ![](phone-teacher-new-1-home.jpg)

A teacher guide, beside the screen it is about: ![](laptop-teacher-new-5-guide.jpg)

My goal: ![](elements/my-goal.jpg) ![](elements/my-goal-set.jpg)

Answers and solutions after work closes: ![](elements/closed-work-answers.jpg)

Closed work, and the same work after a Late Pass: ![](laptop-devon-7-closed-work.jpg) ![](laptop-devon-8-reopened.jpg)

Home, with the Late Pass open: ![](laptop-devon-8b-home-with-open-pass.jpg)

Devon's Home in today's view, to compare: ![](laptop-devon-6-home-in-todays-view.jpg)

## What is in it

| Part | From | Audited |
| --- | --- | --- |
| Home, Assignments, one assignment, the question page, Grades, Late Passes, the top bar and More, My Path, Rewards, Tests, Recovery | the places lane's nine groups ready to merge (`ac83ba34d`), exactly as they would merge. Group 1 is now in MathMaster itself, switched off (#942) | yes, all nine |
| Moving examples, fill-in notes, and "Tips" | now in MathMaster's own code (`main`, #923), still switched off there | yes |
| My goal, and the teacher's page of goals | goal setting lane, S1 corrections, E1, E2, E3, small numbers and its wording | the lane says E1 and E2 were; not checked here |
| Four corrections to a teacher's view of one student | now in MathMaster's own code (`main`, #964) | yes |
| The new teacher view | now in MathMaster's own code (`main`, #926); today's view is still the default | yes |
| The ten teacher guides and the "?" | teacher guides lane; the "?" cut again by the teacher view lane to fit the new view | yes |
| Live Challenge sound (not listened to by the script) | Live Challenge sound lane | see that lane |

All of it sits on `main` at `094994274`. The one thing left out is the teacher lane's switch that would make the new view the default.

(For whoever updates this: `node scripts/preview-new-student-view-drive.mjs`, with the school running, tries all of the above and retakes the pictures; `node scripts/preview-elements-walk.mjs` does the same for elements.md (run it again with `--phone`).)
