# The demo school: a 90-second video of the real teacher screens

**For:** the owner's demo video (recorded Dec 19–20). **What it is:** the real MathMaster teacher and student screens, over a made-up school. It runs entirely in the browser: it cannot reach any MathMaster project, and nothing typed in it is sent anywhere. Every name in it is invented. The teacher is "Elena Navarro" (her email address is not a real mailbox); the classes are Algebra I and Algebra II at an imagined "Bluebonnet Ridge High School", which the app itself does not name.

## Start it in Google Cloud Shell

Open [shell.cloud.google.com](https://shell.cloud.google.com), then type:

1. `git clone https://github.com/matthewhawkinsus1-crypto/mathmaster-platform.git` (first time only; GitHub asks for your username, and a personal access token as the password). Later: `cd mathmaster-platform && git pull`.
2. `cd mathmaster-platform && git checkout claude/district-platform-phase2` (the branch the demo school is on until it reaches `main`).
3. `npm ci` (about a minute).
4. `npm run demo:school`. It prints "The demo school is running".
5. Click **Web Preview** (the eye icon, top right) → **Preview on port 8080**. The demo school opens.

For the speed a teacher sees in school, use `npm run demo:school -- --production` in step 4. It takes a few minutes to build first. If step 4 says Node is too old, type `nvm install 22` and repeat step 4.

Tried here: the command in both modes, with Cloud Shell's own setting; a request as Cloud Shell's preview address makes it; and a fresh checkout with only `npm ci`. Cloud Shell itself could not be reached from here.

**The school is built around the moment you open it.** Period 3 starts then and runs 50 minutes, with its Warm-Up open. Record within about 45 minutes of opening, or open the address again: that starts the school fresh. Times show in your browser's time zone.

## Before you record

- Make the browser window 1280 × 720 (or full screen).
- Click **Try the new teacher view** (top of the page). The tour uses the new view; its menu is the column on the left: Home, Class, Grading, TEAMS, Families, Students, Plan.
- Open a second tab with the same address, adding `&as=student` at the end. That is Oakley Garza's own view, for the last part of the tour.

## The tour (about 90 seconds)

| Time | Click | What it shows |
| --- | --- | --- |
| 0:00–0:10 | **Home** | Today's classes, Algebra II Period 3 in session, the Warm-Up open with its timer, and who needs you, who is working and who has not started |
| 0:10–0:22 | **Class** → **Algebra II — Period 3** → **Live view** | A tile per student, "See next" (who to help first), the running timers |
| 0:22–0:32 | **Plan** → **Systems of Equations — Lesson 3: Elimination** | One lesson's Warm-Up, Classwork, Practice and Exit ticket, opened and closed from one panel ("Close in 5 min", "+1 attempt") |
| 0:32–0:44 | **Grading** → choose **Algebra II — Period 3** at the top → **Class grid** | The class's grades, lesson by lesson |
| 0:44–0:54 | **Students** → **Garza, Oakley** → **Open** → **Assignments**, then **My Math Path** | One student's lessons with their scores, and her own path |
| 0:54–1:04 | **TEAMS** → **Files (CSV)** | Lessons ready to export to the gradebook, one that changed since its export, Export |
| 1:04–1:12 | **Families** | Recording a call to a family (student, time, method, reason, notes). In the demo school no family is waiting for a call and no contact is recorded yet, so keep this short |
| 1:12–1:30 | The student tab: **Continue**, then **My Math Path** | The student's lesson, the Systems Workspace (graph, step-by-step rewrite, tools); then her weekly path |

## Avoid on camera

These do not work in the demo school, or look broken in it:

- **Families → Message a family.** It shows a red message about the demo's own machinery.
- **Grading → Mastery** (TEKS & Mastery). It is empty here: every student reads "Insufficient", because the demo's lessons carry no TEKS. The **TEKS Registry** tab in it is fine.
- **Starting a session on the student's My Math Path.** It says the topic "does not have enough published course practice". The weekly view before it is fine.
- **TEAMS → Sync.** Every class reads "Not linked to TEAMS". Use **Files (CSV)** instead.
- **AI authoring** (Plan → Create and Assign, "build a new lesson with MathMaster"), **hosting a Live Challenge**, and **creating a student**. None of these is set up in the demo school.
- **Home's "Live room" button.** It shows the same home card again. The tiles are under **Class** → the class → **Live view**.

## Kept honest by tests

- `tests/platform/demoSchoolFixture.test.mjs` (with every other test): nothing the screens draw from says a test word, or names the real district or a real person. Every student's name is one of the demo's invented names, used once.
- `npm run test:demo-school`, with `npm run demo:school` running: the tour's screens, as rendered, show none of that and no error. Each check was broken on purpose and failed.
