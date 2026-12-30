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

**After them, as its own step:** `after-the-visitor-set/without-track-3/HELD-new-view-is-the-standard.patch`, `d05b72e99a96`: tree `a0b005f158f3` after 57v, `f80d5713ade7` after 61. Q736 is the owner's yes to it going on the line; its release is still the owner's own yes, by number. The same added and removed lines outside `docs` as the audited `7f9f89c876b2`, compared by program; one ledger record is joined. Ledger 0 on both ends, lint 0 and 1,236 related tests pass after 61. **Audit nine: TAKE on this sum, nothing owed. Not ready for the line yet:** its browser runs are going, and one 409 in `test:real-rules-browser:emulator`, met once on track 3's end with this patch, is being counted with and without it.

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

**After it, as its own step:** `after-the-visitor-set/HELD-new-view-is-the-standard.patch`, `89892752d5c9`, tree `560c8f467dfa`. **Audit nine: TAKE on this sum. Not ready yet: its last browser runs are going.** Q736 is the owner's yes to it going on the line. Its release is still the owner's own yes, by number. An earlier cut here, `d2111727114e`, was joined from an old copy and must not be used. This one is joined from the audited file `7f9f89c876b2`, and every added and removed line in `src` and `tests` is the same, compared by program. Its notes page keeps both sides and one ledger record is joined. Ledger 0, lint 0, 1,243 related tests pass.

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
