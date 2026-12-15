# The demo school: the four shots

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**For:** the owner's demo video (shot over winter break; the link is due Dec 28). **What it is:** the real MathMaster teacher and student screens, over a made-up school. It runs entirely in the browser: it cannot reach any MathMaster project, and nothing typed in it is sent anywhere. Every name in it is invented. The teacher is "Elena Navarro" (enavarro@demo.mathmasterlearning.org, on MathMaster's own domain, so no stranger can register it; it is not a mailbox). The classes are Algebra I and Algebra II at an imagined "Bluebonnet Ridge High School", which the app itself does not name.

Every shot below is already set up when the school opens: each is reached by the clicks given, with nothing to prepare by hand. Each was driven by those exact clicks by `npm run test:demo-school`.

## Start it in Google Cloud Shell

Open [shell.cloud.google.com](https://shell.cloud.google.com), then type:

1. `git clone https://github.com/matthewhawkinsus1-crypto/mathmaster-platform.git` (first time only; GitHub asks for your username, and a personal access token as the password). Later: `cd mathmaster-platform && git pull`.
2. `cd mathmaster-platform && git checkout claude/district-platform-phase2` (the branch the demo school is on until it reaches `main`).
3. `npm ci` (about a minute).
4. `npm run demo:school`. It prints "The demo school is running".
5. Click **Web Preview** (the eye icon, top right) → **Preview on port 8080**. The demo school opens, signed in as the teacher.

For the speed a teacher sees in school, use `npm run demo:school -- --production` in step 4. It takes a few minutes to build first. If step 4 says Node is too old, type `nvm install 22` and repeat step 4.

**The addresses below.** Web Preview opens an address that begins `https://8080-…cloudshell.dev`. Call that beginning **PREVIEW**. The school opens at:

- **Fresh school** (the teacher): `PREVIEW/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems`. Opening it again starts the school fresh, undoing anything done on camera.
- **Same school** (the teacher, keeping what was done in other tabs): the same address without `reset=1&`.
- **A student's own view**: the same-school address with `&as=student&studentId=` and the student's number at the end.

**The school is built around the moment you open it.** Algebra II Period 3 starts then and runs 50 minutes, with its Warm-Up open for the first 10. Record within about 45 minutes of opening the fresh school, or open it again. Times show in your browser's time zone. Make the browser window 1280 × 720 (or full screen).

## Shot 1: the balance board, a flagged one-side move, then the solution

**The class** (teacher, fresh school): **Grades** (left menu) → **Algebra I — Period 1** → in **Assignment**, choose **Two-Step Equations on the Balance**. Twelve students; most have solved 4x + 7 = 31, some stopped part-way.

**The student** (a second tab): same school, as Devon Hale, who has not started: `…&as=student&studentId=910029`.

1. On Home, **Two-Step Equations on the Balance** → **Start**. The board opens on **4x + 7 = 31**.
2. Click **−** on the left rail, type **7**, click **Pick up − 7**, then click the **left side** only. The board tips and says **"Balance not restored · place the same move on the right side"**. This is the flagged one-side move.
3. Click the **right side**. The balance is restored.
4. Click the **−7** term on the left to cross it out (with +7). Type **24** in the right side's box and check it.
5. Click **÷** on the left rail, type **4**, **Pick up ÷ 4**, click the left side, then the right side. Cross out the 4, type **6** in the right side's box and check it. The board shows **x = 6**.
6. **Submit**. "Answer recorded by MathMaster."

Back on the teacher's tab, open the **same school** address (not the fresh one). **Students** → search **Hale** → **Hale, Devon** → **Two-Step Equations on the Balance** → **Work** → **Question 2** → **Inspect Response / Override Grade**. Devon's two steps are there, Correct 100%.

## Shot 2: the teacher's view of a student's steps, with partial credit

Teacher, fresh school (or the same school):

1. **Students** → search **Flores** → **Flores, Finley** → **Two-Step Equations on the Balance** → **Work**. The questions with their credit; the lesson reads **33%** so far.
2. **Question 2** → **Inspect Response / Override Grade**. Finley's 4x + 7 = 31: the submitted answer x = 6, Correct 100%, and **Steps the student took**: *Subtracted 7 from both sides* (4x + 7 = 31 → 4x = 24), *Divided both sides by 4* (4x = 24 → x = 6).
3. Partial credit on a question: **Close**, then **Students** → search **Lopez** → **Lopez, Tatum** → **Two-Step Equations on the Balance** → **Work**. **Question 2: 33% credit**: Tatum did the first step and stopped.

What the product records and shows, so the narration matches it:

- Finley typed **38** for 31 − 7 first (added instead of subtracting). The board flagged it and kept it as a slip. **No teacher screen shows that slip yet**: the per-step record is stored, but no screen reads it. A finished question is 100% whatever the slips (a slip never costs a try or credit).
- **A move placed on one side only is refused live and never recorded.** So it is shown on the student's board (shot 1, step 2), not on the teacher's.
- A question a student has not submitted shows its credit (Tatum's 33%), but the inspector shows the steps of a submitted question only.

## Shot 3: TEKS-tagged practice being assigned, the class's work by TEKS, and a lesson in STAAR mode

**The TEKS** (teacher, fresh school): **Assignments** → open **Library copies** → **⋮** beside **Two-Step Equations — Practice** → **Edit Questions**. Each question shows **TEKS A.5A · DOK 2 · Grade Level**. (Students see "Learning goal", never the code.)

**The class's work by TEKS** (teacher, fresh school): **TEKS & Mastery** (left menu) → in the class menu beside the view buttons, choose **Algebra I — Period 1**. The **Student Matrix** lists the twelve students with an **A.5A** column: Finley Flores and the others who solved the balance lesson show their percentage, Devon Hale (not started) shows none. **Item Analysis** (the view buttons): **Two-Step Equations on the Balance**, Q1 to Q6 tagged **A.5A · DOK 2**, with each question's responses and first-attempt rate; the questions no one has reached yet read "Not enough data".

**Assigning it**: **Library** (left menu) → **Assign** on **Two-Step Equations — Practice** → tick **Algebra I — Period 1** → **Save Dates** → the **Review assignment** window (Details, Classes, Delivery, Check) → **Create & Assign**. The practice now reads "Classes: Algebra I — Period 1".

**STAAR mode** (a student tab): same school, `…&as=student&studentId=910029` → **Linear Equations and Functions — STAAR Review** → **Start** → in the question menu at the top, choose **Practice Q1**. The Practice section is in STAAR mode: the STAAR test screen, its tools and item strip, the graphing calculator.

## Shot 4: an Algebra II three-variable system, one elimination step, and the 3D planes

A student tab, as Oakley Garza (Algebra II Period 3), straight to the system: `PREVIEW/assignments/Tz8kM2hW6qRj4NcV1sPe/classwork/2?fullClass=1&demo=1&questions=systems&as=student&studentId=910002`. (Or on Oakley's Home: **3×3 Systems: Planes & Elimination** → **Start**, then **Classwork Q2** in the question menu.)

1. The system: 2x − y + 2z = 15, −x + y + z = 3, 3x − y + 2z = 18.
2. **Eliminate y** → **Equation 1 and Equation 2** → **Add Equation 2 to Equation 1** → click the **y** term in each equation to mark it → type **x**, **3z** and **18** in the combined row → **Check my combination**. One elimination step done: **R₁: x + 3z = 18**.
3. In the question menu, choose **Classwork Q1**: the same system as three planes in 3D, turning to show depth (drag it, or use the arrow keys). Each plane can be shown or hidden.

(The 3D view of a system opens as its own question. Within the 3×3 question itself, "Connect my result to 3D" appears only once the system is solved.)

## Avoid on camera

- **Families → Message a family.** It shows a red message about the demo's own machinery.
- **Starting a session on the student's My Math Path.** It says the topic "does not have enough published course practice". The weekly view before it is fine.
- **TEAMS → Sync.** Every class reads "Not linked to TEAMS". Use **Files (CSV)** instead.
- **AI authoring** (Create and Assign, "build a new lesson with MathMaster"), **hosting a Live Challenge**, and **creating a student**. None of these is set up in the demo school.

## Kept honest by tests

- `tests/platform/demoSchoolFixture.test.mjs`: nothing the screens draw from says a test word, or names the real district or a real person; every student's name is one of the demo's invented names, used once.
- `tests/platform/demoSchoolSeed.test.mjs`: every demo question has a TEKS and a DOK; the Algebra I class is twelve; every student's work was played through the balance board's own functions and credited by the server's own step verifier and attempt policy (a plan the board or the server would not accept stops the school from opening); and this page names the shots' students and lesson as the school has them.
- `npm run test:demo-school`, with `npm run demo:school` running: the four shots above, by these clicks, on both sides, and the tour's other screens. Each screen, as rendered, shows no test word, no real district or person, and no error. Each check was broken on purpose and failed.
