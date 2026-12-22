# Try the new student view

**This is a preview, for looking at and trying.** It is not finished, and **the new screens in it have not been audited yet**: expect rough edges. It is never merged and never put on the real MathMaster. Everyone in it is made up, it runs only inside your own Cloud Shell and browser, and it cannot reach any MathMaster project.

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

A page of buttons opens. Click **Start fresh** first (once each day, and after every update). Then use the buttons:

- **Devon Hale** (Algebra I) or **Oakley Garza** (Algebra II): **New student view**, or **Today's view** to compare.
- **Teacher**: Elena Navarro, the teacher of the same school.

To stop, press Ctrl+C in Cloud Shell. If it says Node is too old, type `nvm install 22` and start it again.

To see a phone's screen on your computer, make the browser window as narrow as it goes.

### The addresses, if you would rather type them

Web Preview's address starts `https://8080-` and ends `cloudshell.dev`. Put one of these right after it:

| Who | Address ending |
| --- | --- |
| Teacher, school started fresh | `/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems&states=1` |
| Teacher, keeping what students did | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1` |
| Devon Hale, new view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910029&studentView=new` |
| Devon Hale, today's view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910029&classic=1` |
| Oakley Garza, new view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910002&studentView=new` |
| Oakley Garza, today's view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&states=1&as=student&studentId=910002&classic=1` |

## What you can try now

Start as **Devon Hale**, who has work in every state. Oakley Garza has extra time as a support, so Oakley's due dates are later and some of the work that is closed for Devon is still open for Oakley.

1. **The new Home.** What to do next, the week's work in one table, the grade, and My Math Path.
2. **The new Assignments list** (left side, or the bottom bar on a phone). Four tabs:
   - **To do**: "Solving for a Variable" is late but still open. "Two-Step Equations on the Balance" and "Everything in One Lesson" are waiting.
   - **Upcoming**: "Solving Inequalities" opens in two days.
   - **Can reopen**: "Variables on Both Sides" is closed and part done.
   - **Done**: "One-Step Equations", and "Quiz: Slope", whose grade the teacher has not released.
3. **One assignment's own page.** Click the **›** at the end of a row: its dates, its sections, and what each is worth.
4. **Use a Late Pass.** Can reopen → Variables on Both Sides → **Use a Late Pass**. Devon has two. The work opens again for 24 hours, and **Home** then shows the open pass.
5. **The new question page.** On a laptop, the task is on the left, the work in the middle and the tools on the right. On a phone, the tools are behind the **Tools** button. **Full screen** is at the top right (in Tools on a phone).
6. **Everything in One Lesson.** One lesson with every part a lesson can have:
   - **Fill-in notes** first. Choose a word for each blank, or press **Go to Classwork**.
   - **Two examples that move**, one solving an equation and one drawing a graph. Each opens by itself before Question 1 and Question 2. Press **Next** or **Play**.
   - **Eleven questions**: solve step by step, graph an inequality, typed, pick one, pick two, a drop-down, tiles in boxes, a table, graph a line, the balance board, and a longer one in steps.
   - **Practice**, where Question 2 is on the STAAR screen, with its notepad and line reader.
7. **See it as the teacher.** As Devon, solve 4x + 7 = 31 in "Two-Step Equations on the Balance" (Classwork 1) and submit. Then open **Teacher** → **Students** → search **Hale** → **Two-Step Equations on the Balance** → **Work**: Question 2 says "Correct".

The full list of what a student meets, and what works, is in [elements.md](elements.md).

## What is not built yet

- The new Grades and Late Pass screens (Grades, Rewards, My Path and Tests still show today's screens).
- The phone's More menu, the notice row and the live class marker.

These are being built now. This page changes as each one arrives.

## Seen while trying it

- On a phone, the pop-up "Warm-Up is active" slides partly under the blue name bar.
- On a laptop, a question can open scrolled down a little, so its top row is partly hidden. Scroll up to see it.
- On a laptop, a teacher's request to present (Spotlight) can appear above the part of the page you can see.
- On a laptop, the calculator opens on top of the tools and the right edge of the work. Close it with its ✕, or drag it by its top.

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

Closed work, and the same work after a Late Pass: ![](laptop-devon-7-closed-work.jpg) ![](laptop-devon-8-reopened.jpg)

Home, with the Late Pass open: ![](laptop-devon-8b-home-with-open-pass.jpg)

Devon's Home in today's view, to compare: ![](laptop-devon-6-home-in-todays-view.jpg)

## What is in it

| Part | From | Audited |
| --- | --- | --- |
| Assignments list and assignment page | screens lane, SV-3 (second version, 22 December) | no |
| Home | screens lane, SV-4 (second version, 22 December) | no |
| Moving examples, fill-in notes, and "Tips" | moving explanations lane: MOVING-EQUATIONS, MOVING-GRAPHS, NOTES-CLOZE, TIPS-RENAME | no, except TIPS-RENAME |
| Live Challenge sound (nothing to hear here: no game runs) | Live Challenge sound lane | see that lane |
| Question page and tools | question frame lane, 05-A (second version, 22 December) and 05-C | no |

(For whoever updates this: `node scripts/preview-new-student-view-drive.mjs`, with the school running, tries all of the above and retakes the pictures; `node scripts/preview-elements-walk.mjs` does the same for elements.md.)
