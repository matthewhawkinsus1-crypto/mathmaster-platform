# What a visitor meets first in the new teacher view: five patches (30 December 2026)

**The owner said yes to Q739 on 30 December, with the TEAMS words as built** (told to this lane by the integrator). It is a yes to these going on the line; a release is its own yes. A to D show only in the new teacher view; E is tests only. The classic view is the same.

**Audit nine:** TAKE on all five, in both cuts, nothing owed. D had one change on the way: in a Windows contrast theme its chosen tab lost its fill. E adds the two checks the audit suggested for C.

Cut on the launch line with the other side's list: commit `6d31bab28`, then `launch-trial-other-side/` 01 to 32 without `pair-off-the-line/` and without 18b, which joined the list later, tree `cf29e8ada983`. Apply in order. Checksums are in `SHA256SUMS`.

| In order | Patch | Tree after it |
|---|---|---|
| 1 | `A-plain-words.patch` | `8f1062d89ca8` |
| 2 | `B-which-class.patch` | `57f5b9e8de76` |
| 3 | `C-one-teams-card.patch` | `e0604c411b09` |
| 4 | `D-administration-look.patch` | `5508b71a6bb1` |
| 5 | `E-teams-card-tests.patch` | `384c3d4db62b` |

The list has grown since. They apply unchanged on its newer ends too:

| Applied after | A | B | C | D | E |
|---|---|---|---|---|---|
| 33b, tree `b679f27f6333` | `2164e37d7b64` | `a284edc5add2` | `055e2d1e1508` | `f190b1d75088` | `2b7a4e274f53` |
| 45, tree `d1714262a568` | `4cc227956338` | `8a3b7a595bce` | `e3a06146d1c0` | `d9dae8ae5c9c` | `8a64b9374177` |
| 49, tree `e8cce7e568fe` | `600d15fde688` | `83cb8f35c7ff` | `a4aaf9159793` | `c819537a7982` | `13c86f17bd9b` |

On all three, the switch ledger's exit code is 0 over the whole set. After 33b, 874 near platform tests pass and the first load is the same bytes. The four CI jobs below ran on the end tree with E, `384c3d4db62b`.

## Use this: the plain files, on the launch list

**The integrator's ruling of 30 December, 15:37 UTC, in place of the earlier one: track 3 comes after the launch list, and joins onto these.** A to E are on the after-release lane's list as 57r to 57v, unchanged (`3c48a26ae`; tree `eadd2d82bc7a` after 57v).

## After them: the small patch first, the switch last

**The owner's answer, 30 December, told to this lane by the integrator: "Yes to 769, patch first".** The 61 bytes are cleared (Q769). Both patches are in `after-the-visitor-set/without-track-3/classic-choice-kept/`.

| Patch | Where | Sum | Tree after 57v | Tree after 61 |
|---|---|---|---|---|
| `1-CLASSIC-CHOICE-IS-SAVED` | the end of the third step. **Ready** | `3c05e50c219d` | `f9c56be1122c` | `17803196a948` |
| `2-HELD-new-view-is-the-standard` | its own last step, released later on the owner's own yes | `4d8191449905` | `173ab1466bab` | `97494664016d` |

**1** saves "Classic view" as a choice. Until now, going back to Classic deleted the saved choice and left no mark. Nothing a teacher sees changes. **2** makes the new view the standard: a teacher who never chose starts on it, and Classic is one press away.

One browser profile per teacher, carried through the releases in Chromium:

| The teacher | After patch 1 | After patch 2 |
|---|---|---|
| Went back to Classic before patch 1 | Classic, no mark | **the new view, once** |
| Went back to Classic with patch 1 live | Classic, saved | Classic |
| Never chose | Classic | the new view |

### When patch 2 may be released

**Not before the tenth school day after patch 1 went live.** The day it went live is not counted, nor is a day without school.

1. On the day patch 1 is released, run `node scripts/release-firebase.mjs --whats-live`. Take the commit on the `Hosting` line. `git merge-base --is-ancestor <patch 1's commit> <that commit>` must exit 0: then patch 1 is live.
2. Write that date and commit in the table below, and the tenth school day after it, counted on the district's calendar. The calendar is not in this repository.
3. Patch 2 is not released while a cell is empty, or before the date in the last one. If patch 1 is rolled back, clear the row and start again.

| Patch 1 live on | Live commit | Patch 2 not before |
|---|---|---|
| not released yet | | |

Ten school days, two school weeks, is this lane's proposal; the owner may set another number when he gives his yes to patch 2. The date does not show who is covered: nothing counts how many teachers went back, and a teacher who was already on Classic gets no mark by waiting. The wait covers the teachers who try the new view and go back during it.

**Audit nine: TAKE on both, nothing owed.** Patch 1's four CI jobs pass on `f9c56be1122c` (3, 11, 28 and 31 steps, 0 failed). No full run.

On the list as it is at `694dccb80`, all unchanged: patch 1 after 57w, tree `14fc499c7c49`; the whole list with patch 1, `2a7109caeeec`; then patch 2, `a8311173cc26`. Ledger 0 on each, lint 0, 1,242 related tests pass at the end.

Patch 1's ledger record says "the owner's yes to be asked with Q770". Q770 was asked and answered "patch first"; Q769 is the 61 bytes of patch 2. The number is right and the words are older than the answer.

Ledger 0 for both on both ends, lint 0, and after 61 the related tests pass (1,234 with patch 1; 1,236 with both). Patch 2 ends on the same `src` and `tests` as `c9a5531b3c55`, which audit nine took, but for a two-line comment.

### The switch without patch 1, not to be used now

`after-the-visitor-set/without-track-3/HELD-new-view-is-the-standard.patch`, `c9a5531b3c55`, was cut before the owner's answer. It does not go on after patch 1. What was found with it still stands:

Why the three lines: the cut before, `d05b72e99a96`, which audit nine took, turned two real-rules journeys red, `late-sign-in-answer` and `student-first-sign-in`. Both let the emulator choose the staff's account ids, so the harness did not open Classic for them, and in the new view "Log out" is inside the account menu. Their staff now have the ids the harness knows. `d05b72e99a96` is not to be used.

**Audit nine: TAKE on this sum, nothing owed. Ready for the list; its release waits for the owner's own yes.** On this cut, after 61: all eight real-rules journeys pass, lint 0, ledger 0 on both ends. The four CI jobs (`teacher-new-view` 3 steps, `teacher` 11, `polish-screens` 28, `polish-screens-2` 31) and 1,236 related tests passed on the cut before, whose app code is the same. No full run. First load: sign-in and student Home the same bytes; teacher Home 2,375,039 to 2,375,100 as written (+61) and 748,107 to 748,141 as downloaded (+34), all in the file that keeps the choice. Two test names go, renamed because the default they name is the other one now.

**The 409 is not this patch's.** `real-rules-browser` went red once on a lesson draft answered "already exists".

| Runs, after 61 | Without the patch | With it |
|---|---|---|
| The journey as it is, watched | 6 of 6 pass, no 409 | 6 of 6 pass, no 409 |
| The first save sent twice, so the server answers 409 | 2 of 4 red | 1 of 4 red |

Each forced run opens the lesson twice. The draft was saved after the 409 in all 16, 0.4 to 1.3 seconds later, and the server held it. The journey goes red when it judges, a fixed 2.5 seconds after the question opens, before that second save is answered. So the red is a false alarm in the journey, on this list with or without the patch. A journey that waits for the second save, and still fails when none comes, would end it; not built here. Why the first save sometimes meets a draft already there is still not known.

## For the record: on track 3's end, `after-track-3/`

Made while track 3 was to go first. The five files apply unchanged, `git apply --index`, on its newest full end `9273dc6bcb06` (its README's table of 30 December, 12:59 UTC; rebuilt here from its files, same trees).

| Patch | Tree on `9273dc6bcb06` | On the older end `aa114ec44e07`, where they were cut |
|---|---|---|
| A | `34792fc5b575` | `842beb8f62d8` |
| B | `5f6e4246047b` | `dfb599f7c97b` |
| C | `dbc82b26e241` | `62f47c6a5d23` |
| D | `4b4f7a628c73` | `19b5eb166037` |
| E | `d28eabf7acee` | `2f44600f096e` |

On `9273dc6bcb06`: switch ledger 0 over the whole set, lint 0, 948 near platform tests pass, first load the same bytes before and after (432,161 / 132,934; 1,997,687 / 622,094; 2,367,175 / 745,933). `polish-screens` and `teacher-new-view` passed there before the runs were stopped.

The held patch cut for this end, `89892752d5c9`, lacks the three lines above. The audit withdrew its take, and the file is deleted here. It is cut again if this order comes back.

## What each does

**A. Plain words.** Six screens say what they show: Mastery, Readiness, the class's course settings, the AI check, Families and Math Tools. Families' inner title is "Contacts and messages". Math Tools has one title and one line, not two titles and a blue banner.

**B. No class chosen.** Attendance, Class grid and Points & passes say what the page is for, ask "Which class?" and show the class buttons.

**C. TEAMS before a class is linked.** On Differences, Routes & make-ups, Outlook and TEAMS gradebook, the classes with no TEAMS section are one card with a button to the Sync tab. Sync still shows every class, because the box for the section is there. A class whose state could not be read keeps its own card. Track 3 has the same idea, a button on each class's card; this makes it one. In `after-track-3/`, track 3's browser journey `unlinked` asks the same of the one card that it asked of each class's card.

**D. Administration's look.** A light bar, this view's tabs, and text that starts at the left. No button does anything new. In a Windows contrast theme the chosen tab and the pressed button keep the system's highlight.

**E. Tests only.** One browser journey, `teams-unread`: a class the server did not answer for is never called unlinked, and a class just unlinked keeps its message. Each fails when its rule is taken out of C.

## Left alone, and why

- **"Pre-production reset" is not moved.** The live school does not offer it (`src/platform/runtime/liveProject.js`), and it already asks for a typed phrase.
- **"Google Classroom Manager" keeps its name.** Other messages in the program send teachers to it by that name.

## Checks

| Check | Result |
|---|---|
| Switch ledger from `9c9f13f81`, after each patch and over the whole set in one step | exit code 0 |
| Lint | exit code 0 |
| Platform tests that name a changed file (85 files) | 873 passed, 0 failed |
| Every journey in `newTeacherViewParityJourneys.mjs` on the end tree, two sizes, light and dark | 140 passed |
| Test names removed | 0. One test was changed: `teamsSyncPanel.test.mjs` counted one state in the panel, and now names the two there are |
| Each platform test, with its change taken out | fails, as it should |
| First load, sign-in, bytes as written / as downloaded | 432,161 / 132,934 before and after |
| First load, student Home | 1,998,172 / 622,200 before and after |
| First load, teacher Home | 2,374,618 / 747,937 before and after |
| After track 3: ledger from `9c9f13f81` after each patch, and lint | exit code 0 |
| After track 3: near platform tests | 945 passed, 0 failed |
| After track 3: every journey in `newTeacherViewParityJourneys.mjs`, two sizes, light and dark | 152 passed |
| After track 3: first load | the same bytes before and after |
| CI jobs on the end tree: `teacher-new-view` 3 steps, `polish-screens` 28, `polish-screens-2` 31, `teacher` 11 | 0 failed |

Not run: the full test suite, and any emulator run. Nothing here changes `functions` or the rules.
