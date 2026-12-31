# Track 11: the next 30 KB off student Home and teacher Home

Branch `claude/track-lightweight`; patches will be in `slice-patches/track-11-first-load/`. Base: `claude/lane-after-release-set` at `225bf1b91d64fed41e08fc6e86eca7129005c342`, with its trial applied as its README says (02 to 60, 01 being on the line): tree **`0dfd339e066005dd981c3a643153d2c8bfc5a25a`**. Auditor: audit three. Written 30 December 2026.

## What each Home costs today

| gzip bytes | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| Needed before the screen can draw (`measure.mjs`) | 133,820 | **629,042** | **758,580** |
| Really fetched in the first 30 seconds (built app, sealed rig, 1366 wide, empty cache) | 629,683 | **2,361,418** in 303 files | **2,363,884** in 347 files |

**The second row is the larger story.** Once a Home has drawn, the app fetches the code of later screens while the browser is idle: about 1.7 MB for a student, 1.6 MB for a teacher. It is on purpose (a question or a panel then opens at once) and is off when a device asks to save data.

So there are two kinds of saving, and the table keeps them apart:

- **Home sooner:** out of what must arrive before Home draws. The idle fetch may still bring it a moment later.
- **Fewer bytes:** never fetched unless somebody opens what needs it.

## What Home needs before it draws, the largest files

| Bytes | File | What it is |
|---|---|---|
| 159,069 | `homeSteady` | the app's own steady code, about 300 modules |
| 108,752 | `homeLibrary` | Firestore: 89,764 and its connection 17,560 |
| 93,108 | `startLibrary` (sign-in too) | React 58,000, Firebase sign-in 22,663, the rest of Firebase |
| 41,938 | `App` | `App.jsx` itself |
| 26,666 | `home` | code that changes every release |
| 12,888 | `startSteady` (sign-in too) | |
| 12,507 | `graphing` | the list of which questions the server can mark (candidate 1) |
| 8,744 | `supportProfileModel` | |
| 8,053 | `testCycleCorrections` | |
| 8,041 | `App.css` | |
| 7,226 | `StudentDashboardView` | student Home's own screen |
| about 95,000 | some 90 files under 7 KB each | |
| teacher only: 15,260 / 12,918 / 12,480 / 11,715 / 8,006 / 7,856 / 7,569 | `teacherHome` / `teacher` / `teacherSteady` / `TeacherWorkspace` / `TeacherHome` / `evidencePersistence` / `teacherHomeSteady` | teacher Home adds about 129,500 in all |

## Candidates, by bytes saved for the risk

"Measured" is a real build. "Estimate" is worked out from the build's own maps and is good to about a tenth.

| # | What | Home sooner: student / teacher | Fewer bytes in 30 s: student / teacher | What a person would notice | Risk |
|---|---|---|---|---|---|
| 1 | The list of which questions the server can mark is loaded with the question screen, which is the only place that asks | **24,657 / 23,131, measured** | none: 1,932 more / 2,369 more, measured | Nothing: the question screen already brings it | Low in code, but **the owner decided earlier that this code stays in the first load. OWNER-GATED: not built until the owner says yes** |
| 2 | Spotlight's code (with the math-drawing library) is not fetched at rest | 0 / 0 | 0 / **about 228,000**, estimate | A teacher's first press of Spotlight waits a moment | Low |
| 3 | The assignment-making code is fetched when a teacher goes to a screen that uses it, not on Home | 0 / 0 | 0 / **about 1,020,000**, estimate | The first assignment action of the day waits: about 1 second on a 10 Mbit line, 5 or more on a slow one | Medium |
| 4 | Two teacher pieces that only a press opens: dialogs, and the exit ticket's class controls | 0 / 6,750, estimate | none | Nothing, unless pressed in the first moments | Low |
| 5 | The live class tiles arrive just after the rest of teacher Home | 0 / 17,550, estimate | none | **The live tiles appear a moment after the page** | Medium: it is what a teacher looks at, and a test keeps it on Home on purpose |
| 6 | "Recommended skills" and what works it out arrive just after student Home | 12,650 / 5,460, estimate | none | **The card appears a moment later** | Medium |
| 7 | An open assignment's screen is loaded on demand in today's view | 18,050 / 18,010, estimate | none for a student; about 18,000 for a teacher | Nothing usually; a wait on a very quick press | Medium. The new student view already does it |
| 8 | Weekly Path's planner out of teacher Home | 0 / 6,700, estimate | none | Nothing until Weekly Path is used | **Blocked:** needs `useTeacherLearningPaths.js`, held until EV-2 |
| 9 | Worked solutions are fetched when one is asked for, not with the question screen | 0 / 0 | **about 235,000 to 375,000** / not worked out, estimate | The first hint or worked solution waits, and **would not open at all if the device went offline first** | High |

**Not proposed.** Firestore and React: nothing in them can be left out without changing how records are read. Teacher Home without the student's screens: **the new student view does it already. With its switch on, teacher Home is 30,396 lighter and student Home 584, measured**; the same work for today's view would be thrown away.

## How 30 KB is reached

- **Teacher Home:** 1 (owner's yes) and 4 together, about 29,900, and nobody notices. With the new student view on, about 60,000. Without 1: 4 alone, about 6,750.
- **Student Home:** 1 (owner's yes) gives 24,657. The last 5,300 needs 6 or 7. Without 1, 6 and 7 together give about 30,000 at most.

## Order proposed

1, 2, 3 and 6 each after the owner's yes. 4 is dropped (below). 9 only as a question of its own.

## Correction, 30 December 2026

This page first said candidate 1 needed no owner answer. That was wrong. Three tests (`firstLoadStudentScreens`, `studentHomeFirstLoad`, `homeWithoutGraders`) keep the code that saves an answer in the first load, two of them naming it the owner's call. The figures come from a trial build in scratch; nothing of it is delivered. The reason behind the decision, that saving an answer never waits for code, would still hold: only the question screen takes an answer, and it already brings this code with it. But the change is the owner's to allow, and those three tests would have to say so.

## The ruling on moves, and what it does to the list (30 December 2026)

Bytes that only arrive later are a **move**, not a saving. The lanes lead: a move counts toward the 30 KB only if Home is measurably drawn sooner, and never if the file is fetched before Home is drawn anyway.

**Candidate 1, timed.** Trial build against the base, both with the joined first load underneath. The real app on the sealed rig; signed in already, cache empty; HTTP/2 and gzip; processor slowed four times; 1366 wide; seven loads of each, taking turns. Median seconds until Home is drawn, with every load's range:

| Line | Student: today | with 1 | Teacher: today | with 1 |
|---|---|---|---|---|
| 1.6 Mbit/s, 150 ms | 6.48 (6.30 to 6.56) | **6.11** (6.00 to 6.40) | 8.87 (8.67 to 9.13) | **8.66** (8.30 to 8.86) |
| 10 Mbit/s, 40 ms | 2.51 (2.42 to 2.60) | 2.45 (2.37 to 2.58) | 3.55 (3.27 to 3.86) | 3.39 (3.23 to 3.48) |

On the slow line both Homes are drawn sooner: about 0.37 and 0.21 seconds. On the faster line the loads overlap, so nothing is claimed there. The 26 files are not fetched before Home is drawn: 103 files by then today, 77 with it (teacher 150 and 124, on the slow line).

**Candidate 4 is dropped.** 6,750 bytes are about 0.03 seconds on the slow line, too little to measure, and the change would rewire controls whose wiring several tests hold in place on purpose.

**Candidates 2 and 3 are real savings:** bytes most visits would never fetch. **5 and 6 are moves** and would need the same timing.

**Looked for and not proposed:** teacher code in a student's first load. About 9,000 bytes, spread over ten small hooks that `App.jsx` must call on every render whoever is signed in; taking them out is a change to how `App.jsx` is built, for little.

**Nothing is cut yet.** Every candidate left waits for the owner.

## If the owner says yes to T11-5: what the patch owes (the lanes lead, 30 December 2026)

Nothing of it is built until then. Written first: a test that a student can never reach a box to type in before the code that keeps an answer is there, in four cases: a slow line; offline; a question opened straight from a link; a restored draft. The three tests that keep the code in the first load change only to say what the owner decided, with the number of the answer.

## Cut, 30 December 2026: three owner-gated patches, NOT APPLIED

`slice-patches/track-11-first-load/`, with every figure in its README. **Where it differs from the table above, the README is right: these are counted, the table was an estimate.**

**Cut again the same evening on `3c48a26ae7e4` + trial 02 to 61 (tree `c6e8e9b791d1`), so that each by itself adds nothing to Home.** The files, trees and figures are in the README.

Two estimates were wrong and are corrected there: leaving out Spotlight alone would have saved almost nothing (Ask my teacher draws with the same code), and T11-4 saves 3,496 bytes and no time, so it is **withdrawn**.

**The 30 KB:** with T11-5, student Home is 24,508 lighter and teacher Home 22,986. Nothing else found lowers student Home's figure without something appearing later on screen for no measured gain.

**T11-1 cut a third time (30 December, 18:33 UTC; `1a5fbffa7888`).** I drove a new version being released while a teacher's Home is open. With the second cut, a student's question arriving took the teacher's whole screen with "MathMaster was just updated", and nobody had pressed anything; today's app shows the question. Now the question shows, and says to load the page again to see the assignment's own words. What stays, and belongs in the owner's question: the first "Ask to Present" after a release needs the page loaded again, which it does not today. Opening Assignments does the same with T11-2 as without it. T11-5's time is now given as the auditor's and mine together: about a quarter of a second, single loads overlapping.

## The owner's answers, 30 December 2026, 22:50 UTC

**Yes to T11-5 (Q875), T11-1 (Q876) and OFFLINE (Q874). T11-2 is held (Q877)** and both its cuts are withdrawn. The record is `priority-list.md` on `claude/district-platform-phase2`, `061a242a2`. The WORKFLOW patch (T11-W) has no answer yet.

**The three are cut on the integrator's current end, tree `d2941fbe7e47`,** with the owner's numbers written in and no code changed. Together: tree `475219002c55`. All 76 browser jobs are running on `915e9238c724`, the same but for one line of T11-5's own browser check, which audit three found red with OFFLINE beside it and which is cured; then the whole suites. **Not READY until they are green.** The README has the trees, and says which figures are still from the older trial.

**T11-2's third way is today's app.** He asked for the assignment-making code to be fetched in the background once Home is idle, and at once if the teacher goes there first. By reading, the app does exactly that now, so there is nothing to cut. The three things he asked to have measured are measured on today's app next.

**31 December, 06:25 UTC: the 76 browser jobs are done: 70 green, 6 red, none of the six from the three patches.** Two are faults already on the trial's end, each green once its own cure is added; four are this container's browser. The README names each. One tests-only patch is added for the graph game's script, at the lanes lead's word. The whole suites are running; not READY until they are green.

## READY, NOT APPLIED: T11-5, T11-1 and OFFLINE, 31 December 2026, 10:55 UTC

The three together: `475219002c55` on `d2941fbe7e47`. Student Home 24,507 bytes lighter before it draws, teacher Home 22,993, sign-in 515. Every suite is green, every red browser job is explained in the README, and audit three gives its TAKE. WORKFLOW (T11-W) waits for the owner. T11-2 is closed: today's app already does what was asked; the owner's three measurements are in the README.
