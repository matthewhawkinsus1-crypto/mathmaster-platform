# Try the new student view

**This is a preview, for looking at and trying.** It is not finished and has not been audited. It is never merged and never put on the real MathMaster. Everyone in it is made up, it runs only inside your own Cloud Shell and browser, and it cannot reach any MathMaster project.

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

When it prints "The demo school is running", click **Web Preview** (the eye icon, top right), then **Preview on port 8080**.

A page of buttons opens. Click **Start fresh** first (once each day, and after every update). Then use the buttons:

- **Devon Hale** (Algebra I) or **Oakley Garza** (Algebra II): **New student view**, or **Today's view** to compare.
- **Teacher**: Elena Navarro, the teacher of the same school.

The first screen can take a minute to appear. After that it is quicker. To stop, press Ctrl+C in Cloud Shell. If it says Node is too old, type `nvm install 22` and start it again.

To see a phone's screen on your computer, make the browser window as narrow as it goes.

### The addresses, if you would rather type them

Web Preview's address starts `https://8080-` and ends `cloudshell.dev`. Put one of these right after it:

| Who | Address ending |
| --- | --- |
| Teacher, school started fresh | `/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems` |
| Teacher, keeping what students did | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems` |
| Devon Hale, new view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&as=student&studentId=910029&studentView=new` |
| Devon Hale, today's view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&as=student&studentId=910029&classic=1` |
| Oakley Garza, new view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&as=student&studentId=910002&studentView=new` |
| Oakley Garza, today's view | `/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems&as=student&studentId=910002&classic=1` |

## What you can try now

- **The new frame.** On a laptop, the places are down the left side: Home, Assignments, Grades, My Path, Rewards, Tests. On a phone, four of them are along the bottom.
- **Do a question as Devon.** Click **Start assignment**. The balance opens on 4x + 7 = 31. Solve it and submit it. Then open **Teacher** → **Students** → search **Hale** → **Two-Step Equations on the Balance** → **Work**: Question 2 says "Correct".
- **Tools.** Inside a question: Calculator, Scratchpad, Notes, Hint, Undo.
- **Do a graphing question as Oakley.** Click **Continue**.

## What is not built yet

- **The screens inside the frame are still today's screens.** That is why Home shows two menus: the new one at the side and today's row of colored buttons.
- The new Home, Assignments list and assignment page.
- The new question page with its tools sheet.
- The new Grades and Late Pass screens, full screen, the phone's More menu, the notice row and the live class marker.

These are being built now. This page changes as each one arrives.

## Seen while trying it

- On a phone, the pop-up "Warm-Up is active" slides partly under the blue name bar.

## Pictures

Laptop is 1366 × 768, the size of the school Chromebooks.

| | Laptop | Phone |
| --- | --- | --- |
| Devon: Home | ![](laptop-devon-1-home.jpg) | ![](phone-devon-1-home.jpg) |
| Devon: Assignments | ![](laptop-devon-2-assignments.jpg) | ![](phone-devon-2-assignments.jpg) |
| Devon: a question | ![](laptop-devon-3-question.jpg) | ![](phone-devon-3-question.jpg) |
| Devon: the calculator | ![](laptop-devon-4-calculator.jpg) | ![](phone-devon-4-calculator.jpg) |
| Oakley: Home | ![](laptop-oakley-1-home.jpg) | ![](phone-oakley-1-home.jpg) |
| Oakley: Assignments | ![](laptop-oakley-2-assignments.jpg) | ![](phone-oakley-2-assignments.jpg) |
| Oakley: a question | ![](laptop-oakley-3-question.jpg) | ![](phone-oakley-3-question.jpg) |
| Oakley: the calculator | ![](laptop-oakley-4-calculator.jpg) | ![](phone-oakley-4-calculator.jpg) |

Devon after solving: ![](laptop-devon-5-solved.jpg)

The teacher sees it: ![](laptop-teacher-sees-devon.jpg)

Devon's Home in today's view, to compare: ![](laptop-devon-6-home-in-todays-view.jpg)

(For whoever updates this: `node scripts/preview-new-student-view-drive.mjs`, with the school running, tries all of the above and retakes the pictures.)
