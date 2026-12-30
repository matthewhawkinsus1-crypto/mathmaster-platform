# Track 11: owner-gated patches, NOT APPLIED

**None of these may be applied before the owner's yes, by number.** Each names its question; the number goes where the patch says `Q____`.

Base of each: `claude/lane-after-release-set` at `225bf1b91d64fed41e08fc6e86eca7129005c342` with its trial 02 to 60, tree `0dfd339e066005dd981c3a643153d2c8bfc5a25a`. Each is cut on that base by itself, `git apply --index`. The candidates, timings and what is not proposed: `docs/handoffs/lanes/track-11-first-load.md`.

| Patch | Kind | Tree after, alone |
|---|---|---|
| `T11-5-OWNER-GATED-answer-keeping-comes-with-the-question` | MOVE | `241c1e9b33f8c49676544608107ff816e0637df6` |
| `T11-1-OWNER-GATED-math-comes-when-a-teacher-asks` | SAVING | `e5b3abd98e53be83515fe38fade62c49f11af427` |
| `T11-2-OWNER-GATED-authoring-code-comes-with-its-screens` | SAVING | `b473c8d88fde951ec376d1835e7037b1c5442e64` |

**All three together,** in the order T11-5, T11-1, T11-2 (each needs `--3way` only for lines beside another's; no conflict): `241c1e9b33f8`, `bd8ea9e32f7b`, **`685b8790acb51346304d9d0ed2aa9a0799d6b34b`**; ledger 0.

| With all three | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| `measure.mjs` | 133,820 to 133,305 | 629,042 to **604,542** | 758,580 to **735,800** |
| Fetched in 30 seconds | 629,683 to 605,173 | 2,361,418 to 2,363,602 | 2,363,884 to **1,084,302** |

## T11-5: the code that keeps an answer comes with the question screen

- **`measure.mjs`:** 133,820 / 629,042 / 758,580 becomes 133,305 / 604,534 / 735,594 (**515 / 24,508 / 22,986 less**). Without the joined first load: 509 / 24,651 / 23,140 less. With `NEW_STUDENT_VIEW` on: 516 / 24,642 / 23,134 less.
- **Fetched in 30 seconds:** student 2,361,418 to 2,363,570; teacher 2,363,884 to 2,366,405. About 2 KB more: it is a move.
- **Home drawn, 1.6 Mbit/s, processor slowed four times, eleven loads each, median:** student 6.18 to **5.84** s, no load of one overlapping the other (6.10 to 6.23, against 5.76 to 5.98); teacher 8.63 to **8.34** s, overlapping (8.32 to 9.04, against 7.99 to 8.59). At 10 Mbit/s, measured on the trial build, the loads overlap.
- **A student never reaches a box before it.** `tests/platform/answerKeptBeforeTyping.test.mjs`, written first (4 of 6 red before the change); seven breaks, each red. In the built app, `tests/browser/teacherWorkflow/answerKeptBeforeTyping.mjs` cuts the line the moment a box can be typed in: on a slow line, from a link, over a restored draft, what is typed is kept. Offline from Home, before or after the idle fetch, no box is drawn, as today. At 1366 and 390. With the question screen's half taken out of the build it goes red.
- **Five existing tests in four files change.** What each protected, and why it still does:

  | Test | What it protects | After the patch |
  |---|---|---|
  | `firstLoadStudentScreens`, "the walker reaches the first load, and what Home keeps on purpose" | that the walk works, and that the code that saves an answer was not put off by accident | the walk is held by the module App asks through, which Home must reach. That the code is there before a box is held by `answerKeptBeforeTyping` |
  | `studentHomeFirstLoad`, "switch on: what Home does not show at first is not downloaded before it" | in the new view: "it is here before a student answers anything" | says both: Home reaches how App asks, and not the code. The same words are held, for the question screen, by `answerKeptBeforeTyping` |
  | `homeWithoutGraders`, "Home holds the code that saves an answer, and no grader" | saving an answer never waits for code; no grader on Home | what Submit sends must be on Home; the two files that left must be reached by the question screen itself; the list of graders kept off Home is untouched |
  | `homeWithoutGraders`, "whatever asks if a question can be marked has the reader of pair keys, but for Home" | nobody is told "cannot be marked" because a reader has not loaded | the same, for every file as before. The marking list and what it is made of, once excused as part of Home, are held by a new check: every file in `src` that brings them must also bring the reader |
  | `sharedGradersStayOutOfStartupBundle`, "the student app entry never statically imports the shared grader map" | no grader at startup; one line only proved the walk works | the graders' list is untouched. The proving line names another file, and the marking list may not be at startup again |

- **Marks that could then be lowered:** sign-in by 575, student Home by 25,363, teacher Home by 23,544.
- A person sees nothing different.

## T11-1: the math-drawing code comes when a teacher needs it

- **Fetched in 30 seconds, teacher Home: 2,363,884 to 2,136,354, 227,530 less.** Student and sign-in as before.
- **`measure.mjs`:** 0 / 0 / **55 more** on teacher Home (the lines that ask for it).
- **The wait**, in the built app, against today's: a Spotlight shows 0.04 s after the student accepts (0.04), on the slow line 0.14 s (0.12), as its code comes while the student decides. **A student's question to Ask my teacher, the first of a visit: 0.09 s (0.01), on the slow line 1.8 s (0.06).**
- **Offline:** reaching for "Ask to Present" asks for nothing; back online it works.
- `tests/platform/mathComesWhenATeacherAsks.test.mjs`, written first; six breaks, each red. One existing list in `firstLoadTeacherHome` changes to name the two left out. In the built app: `tests/browser/teacherWorkflow/mathComesWhenATeacherAsks.mjs`.

## T11-2: the code that makes assignments comes as a teacher nears it

- **Fetched in 30 seconds, teacher Home: 2,363,884 to 1,327,507, 1,036,377 less.**
- **`measure.mjs`:** 0 / 11 more / 144 more (the lines that ask for it).
- **When it is asked for:** the pointer or the keyboard reaches Assignments or the Library in either navigation; one of those screens is open; an assignment's details are open. Never on a device that saves data until it is needed, and never while offline.
- **The wait, the first time in a visit that Assignments opens** (built app, processor slowed four times on the two lines; one run each):

  | Line | Today | Pressed at once | After a second's reach | Again in the same visit |
  |---|---|---|---|---|
  | Open line | 0.11 s | 0.27 s | 0.09 s | 0.08 s |
  | 10 Mbit/s | 0.45 s | **1.5 s** | 0.39 s | 0.23 s |
  | 1.6 Mbit/s | 1.0 s | **4.6 s** | 3.5 s | 0.28 s |

  The screen itself waits, not only an action on it: its list reads two checks from this code. The navigation stays while it loads, as for any screen.
- **Offline from Home:** Assignments says "Check that this device is connected to the internet", as today.
- `tests/platform/authoringCodeComesWithItsScreens.test.mjs`, written first; eight breaks, each red. Three existing tests (`appShellSplit`, `firstLoadTeacherHome`, `firstLoadTeacherWorkspace`) change the one line that said the code is fetched on every visit. In the built app: `tests/browser/teacherWorkflow/authoringCodeComesWithItsScreens.mjs`.

## T11-4, "Recommended skills" a moment later: timed, and not worth asking

A trial build saved 3,496 bytes of student Home, not the 12,650 estimated: other code Home needs brings the rest. Home drawn on the 1.6 Mbit/s line, fifteen loads each: 6.29 s before and 6.29 s after. No patch.

## OFFLINE: a question opened while the device is offline says so

`OFFLINE-OWNER-GATED-a-question-says-check-the-connection.patch`, cut on the newer base below; words a student sees, so the owner's yes first. Not about first load: found while testing T11-5, and in today's app.

| | A question | A tool in a question |
|---|---|---|
| Today, offline | **MathMaster was just updated.** This question needs the newest version of MathMaster. Loading it brings you right back here. Nothing you did caused this, and your grade is not affected. [Load the new version] | **MathMaster was just updated.** This tool changed after this tab was opened. Your work on this question is saved — loading the new version brings you right back to it. [Load the new version] |
| With the patch, offline | **This question did not load.** Check that this device is connected to the internet, then try again. Nothing you did caused this, and your grade is not affected. [Try again] | **This tool could not load.** Check that this device is connected to the internet, then try again. Your work on this question is saved. [Try again] |

- Every new sentence is one the app already says elsewhere. Online, nothing changes.
- **Today's button, pressed offline, swaps MathMaster for the browser's own error page.** The new one does nothing until the device is back online, then brings the question.
- `tests/platform/questionOfflineSaysSo.test.mjs`, written first (3 of 5 red); six breaks, each red. Seen in the built app: the words, the button offline, and the question opening once back online.
- Student and teacher Home: 1 byte each, which is within the noise.

## On the newer base

`3c48a26ae7e4` with its trial 02 to 61, tree `c6e8e9b791d18888f6b1752fc6754a69767899de`. The same files apply there unchanged; ledger 0 on each.

| Patch | Tree after, alone |
|---|---|
| T11-5 | `bdb8bceded33e77504807228f023ffa54549941f` |
| T11-1 | `0c1d5df943a92a09a797b66b00179dd20254c888` |
| T11-2 | `3502c11ead1769055dba6bb5804c67cb5f29f19c` |
| OFFLINE | `4b5ff7d88ae19e622e7776adc26d56aa4cf7b9b4` |
| All four, in this order | `864d075f9d0382c2cd57696157571f0d55e20b45` |

## Not run yet, on any

The whole unit suite and `tests/tools` are RUNNING on the three together (`685b8790acb5`), then on each patch alone on the newer base; no result yet. CI's browser jobs: not run. The three new browser drivers are in no CI job; that would be a workflow change. The switch ledger is at 0 in one step from `9c9f13f819e7` on each and on the three together.
