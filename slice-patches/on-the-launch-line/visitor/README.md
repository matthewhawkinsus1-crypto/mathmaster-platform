# What a visitor meets first in the new teacher view: four patches (30 December 2026)

**Every one waits for the owner's yes, Q739.** All four show only in the new teacher view. The classic view is the same.

Cut on the launch line with the other side's list: commit `6d31bab28`, then `launch-trial-other-side/` 01 to 32 without `pair-off-the-line/`, tree `cf29e8ada983`. Apply in order. Checksums are in `SHA256SUMS`.

| In order | Patch | Tree after it |
|---|---|---|
| 1 | `A-plain-words.patch` | `8f1062d89ca8` |
| 2 | `B-which-class.patch` | `57f5b9e8de76` |
| 3 | `C-one-teams-card.patch` | `e0604c411b09` |
| 4 | `D-administration-look.patch` | `2832e176e06f` |

If track 3 of the polish lane lands first, take A, B and C from `after-track-3/` instead. Trees there, on track 3 whole (`df1de8b5c630`): `eca73c816442`, `88883521f937`, `caf0effe595c`. D meets nothing in track 3, so there is one cut of it. Their ledger records were measured on track 3's own base, so measure again on the line.

## What each does

**A. Plain words.** Six screens say what they show: Mastery, Readiness, the class's course settings, the AI check, Families and Math Tools. Families' inner title is "Contacts and messages". Math Tools has one title and one line, not two titles and a blue banner.

**B. No class chosen.** Attendance, Class grid and Points & passes say what the page is for, ask "Which class?" and show the class buttons.

**C. TEAMS before a class is linked.** On Differences, Routes & make-ups, Outlook and TEAMS gradebook, the classes with no TEAMS section are one card with a button to the Sync tab. Sync still shows every class, because the box for the section is there. A class whose state could not be read keeps its own card. In `after-track-3/`, track 3's browser journey `unlinked` asks the same of the one card that it asked of each class's card.

**D. Administration's look.** A light bar, this view's tabs, and text that starts at the left. No button does anything new.

## Left alone, and why

- **"Pre-production reset" is not moved.** The live school does not offer it (`src/platform/runtime/liveProject.js`), and it already asks for a typed phrase.
- **"Google Classroom Manager" keeps its name.** Other messages in the program send teachers to it by that name.

## Checks

| Check | Result |
|---|---|
| Switch ledger from `9c9f13f81`, after each patch and over the whole set in one step | exit code 0 |
| Lint | exit code 0 |
| Platform tests that name a changed file (85 files) | 873 passed, 0 failed |
| Test names removed | 0. One test was changed: `teamsSyncPanel.test.mjs` counted one state in the panel, and now names the two there are |
| Each platform test, with its change taken out | fails, as it should |
| First load, sign-in, bytes as written / as downloaded | 432,161 / 132,934 before and after |
| First load, student Home | 1,998,172 / 622,200 before and after |
| First load, teacher Home | 2,374,618 / 747,937 before and after |
| On track 3: A to C, 964 platform tests, 5 browser journeys at two sizes in light and dark | passed |
| CI jobs `teacher-new-view` (3 steps) on the end tree | passed |
| CI jobs `polish-screens`, `polish-screens-2`, `teacher` on the end tree | still running, so this set is not ready yet |

Not run: the full test suite, and any emulator run. Nothing here changes `functions` or the rules.
