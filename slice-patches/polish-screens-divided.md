# polish-screens divided in two

**A workflow change: its merge needs the owner's yes.** Tests and CI only; no
product file. It goes on top of `pass3-student-journeys-divided.patch`.

| Patch | sha256 | Base | Tree after |
| --- | --- | --- | --- |
| `polish-screens-divided.patch` | `00beeb3cdaebbc348e9f04ea586c8ebf5fd4d5394b96b17018283251465e14e6` | `07714767a9ef` with `pass3-student-journeys-divided.patch` applied: tree `7aea60c2e23ab142a7eed206f1c9515112779591` | `8426c14454f537c47f87c6eef7f48426eecbb73d` |

## Why

Job `polish-screens` of `.github/workflows/student-teacher-journeys.yml` runs
59 drivers in about 20 of its 30 minutes, and each screen the polish walk mends
adds one. It has not yet run out of time. This divides it before it does.

## The change

- The job keeps its first 28 drivers. A new job `polish-screens-2` runs the
  other 31, with its own checkout, setup with a browser and teacher harness
  (the only server these drivers use).
- Both limits are 30 minutes. No step skipped, none reworded.
- The test: the 31 moved drivers' rows name the new job, and the test of
  halves added by the pass3 patch covers this pair too. For this pair it holds
  a floor on each half's count (28 and 31) and not the order, since the rows
  above it already pin each driver to its job.
- One comment in `scripts/lib/ciAreas.mjs` names the new job.

## The steps before and after are the same set

Compared as text with comments left out, and as parsed YAML: the 59 driver
steps are identical, in the same order, each exactly once.

### polish-screens

| # | Step | 1d0c8fcc1c88 | 07714767a9ef | Now in |
| --- | --- | --- | --- | --- |
| 1 | The Google Classroom page counts its steps in order | 18 s | 16 s | `polish-screens` |
| 2 | A content upgrade says it saved once | 14 s | 13 s | `polish-screens` |
| 3 | A notice never covers a dialog's buttons | 50 s | 51 s | `polish-screens` |
| 4 | Published comes first after Create & Assign | 6 s | 7 s | `polish-screens` |
| 5 | Too few questions reads as too few questions | 13 s | 13 s | `polish-screens` |
| 6 | The pressed student's card stays beside a long Student Matrix | 7 s | 6 s | `polish-screens` |
| 7 | Home before a teacher's first class | 18 s | 19 s | `polish-screens` |
| 8 | The Math Tools list is never under the tool | 43 s | 42 s | `polish-screens` |
| 9 | Demo school, a student's My Math Path | 8 s | 8 s | `polish-screens` |
| 10 | Upgrade to Content V2 names and shows its questions | 15 s | 15 s | `polish-screens` |
| 11 | Classes & rosters names a tab that is there | 3 s | 3 s | `polish-screens` |
| 12 | Teacher review never covers Submit | 65 s | 64 s | `polish-screens` |
| 13 | My Math Path claims no recent work a student has not done | 22 s | 21 s | `polish-screens` |
| 14 | A skill the class has not reached is not called Review | 5 s | 6 s | `polish-screens` |
| 15 | My Math Path, when the server refuses | 10 s | 9 s | `polish-screens` |
| 16 | A finished Recovery says its limit | 8 s | 7 s | `polish-screens` |
| 17 | A TEAMS tab is never a blank page | 37 s | 37 s | `polish-screens` |
| 18 | A closed lesson does not offer a Recovery | 20 s | 20 s | `polish-screens` |
| 19 | A class starts the week its teacher set | 29 s | 28 s | `polish-screens` |
| 20 | Worked and left is not "Not started" | 20 s | 20 s | `polish-screens` |
| 21 | On a phone, one who has not started is one line | 20 s | 21 s | `polish-screens` |
| 22 | An administration answer is on the screen | 42 s | 41 s | `polish-screens` |
| 23 | The student menu has one look | 26 s | 26 s | `polish-screens` |
| 24 | An answer label stands beside its box | 19 s | 19 s | `polish-screens` |
| 25 | Grade Export does not contradict itself | 9 s | 9 s | `polish-screens` |
| 26 | A student's Math Path says their name in reading order | 7 s | 7 s | `polish-screens` |
| 27 | The Classes page shows the class chosen above it | 15 s | 15 s | `polish-screens` |
| 28 | Student Access speaks of a search only after one | 10 s | 10 s | `polish-screens` |
| 29 | Find finds a page with "&" in its name | 17 s | 17 s | `polish-screens-2` |
| 30 | Marking attendance keeps your place | 47 s | 47 s | `polish-screens-2` |
| 31 | Attendance goes by last name | 6 s | 7 s | `polish-screens-2` |
| 32 | The Classes page says a period once | 10 s | 10 s | `polish-screens-2` |
| 33 | A line that does nothing is not a button | 7 s | 6 s | `polish-screens-2` |
| 34 | Find names the keys this computer has | 7 s | 7 s | `polish-screens-2` |
| 35 | Choosing classes for a lesson says a period once | 17 s | 16 s | `polish-screens-2` |
| 36 | Sessions per week, each button says its own number | 10 s | 9 s | `polish-screens-2` |
| 37 | The bell times follow the day just chosen | 8 s | 8 s | `polish-screens-2` |
| 38 | The award button says what it does | 7 s | 8 s | `polish-screens-2` |
| 39 | Worth a conversation names the student as a person would | 6 s | 5 s | `polish-screens-2` |
| 40 | The Google Classroom status stands under its heading | 5 s | 6 s | `polish-screens-2` |
| 41 | The Section menu of the student preview has a name | 15 s | 14 s | `polish-screens-2` |
| 42 | The question arrows stay inside their section | 15 s | 14 s | `polish-screens-2` |
| 43 | The pacing preview has no program words | 5 s | 6 s | `polish-screens-2` |
| 44 | Failure notices has one title | 13 s | 12 s | `polish-screens-2` |
| 45 | The case review's grades table fits its window | 11 s | 11 s | `polish-screens-2` |
| 46 | Combining accounts, a number that stays is not said to change | 7 s | 7 s | `polish-screens-2` |
| 47 | The answer to a pasted repair is by its button | 11 s | 11 s | `polish-screens-2` |
| 48 | Home asks for a class only when there is one to choose | 26 s | 26 s | `polish-screens-2` |
| 49 | A closed question has one way on | 129 s | 128 s | `polish-screens-2` |
| 50 | A wrong choice on My Math Path has no tick | 64 s | 65 s | `polish-screens-2` |
| 51 | Home shows a student's level only when it knows one | 30 s | 29 s | `polish-screens-2` |
| 52 | The reference sheet's Close fits its button | 21 s | 22 s | `polish-screens-2` |
| 53 | One student is student on Analytics | 16 s | 16 s | `polish-screens-2` |
| 54 | The inspector names a teacher's result only when there is one | 12 s | 11 s | `polish-screens-2` |
| 55 | The Discipline Tracker's words | 5 s | 5 s | `polish-screens-2` |
| 56 | Home and the class page speak to a teacher | 7 s | 7 s | `polish-screens-2` |
| 57 | A student's empty Progress tab says what will appear | 17 s | 16 s | `polish-screens-2` |
| 58 | A closed day on the case review Timeline says what happened | 1 s | 1 s | `polish-screens-2` |
| 59 | Offline, the teacher's screens say whose connection it is | 21 s | 22 s | `polish-screens-2` |

Driver time, 1d0c8fcc1c88: `polish-screens` 9 min 19 s, `polish-screens-2` 9 min 33 s.  
Driver time, 07714767a9ef: `polish-screens` 9 min 13 s, `polish-screens-2` 9 min 29 s.

Add about one minute to each half for checkout, setup and the harness: each
ends near 10 and a half minutes of its 30.

## Checks

- Here, each job on a harness started cold for it, on the end tree: first half
  28 of 28 exit 0 (612 s), second half 31 of 31 (589 s). The two pass3 halves
  on the same tree: 8 of 8 and 11 of 11.
- `pass3BrowserDriversInCi.test.mjs`: 118 of 118. The 45 platform test files
  that read workflows: 528 of 528. Lint 0. No file under `src/` or
  `functions/` changes, so the switch ledger has nothing to measure.
- Faults 16 of 16 red on the end tree, eight of them in this pair: a driver
  dropped from the second half; `polish-screens` given 40 minutes; no teacher
  harness in the second half; the harness started twice; a driver at night
  only; a later driver without `!cancelled()`; `needs`; the wrong name in `only`.
- Not run: the workflow itself; any full suite; CI's Playwright 1.55.

## Audit eleven: TAKE, nothing owed (its page, round 129)

Tree confirmed; 62 steps before (3 setup, 59 drivers), the halves hold 28 and
31, each once, old order kept, each with its own checkout, setup and teacher
harness; no other job differs; no test name removed. The floor on each half's
count is enough: a driver dropped from either half, moved across or run in
both went red. Not checked by it: the workflow on GitHub, any driver run.
