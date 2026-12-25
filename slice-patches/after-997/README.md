# After #997: four patches on main `ec2d0ec5700a`

Cut on `bbd2fce5a9fd`; the same four files apply to `ec2d0ec5700a` (#1006), which shares no file with them, and the trees below are on it. Audit nine: TAKE for all four, nothing owed (read on `bbd2fce5a9fd`, end tree `705dc1b5f7e5`).

Third cut, after audit nine. Second: a percent sign and an amount of money no longer show as code, and three more places (archiving several at once, the delete window's check, a Path recommendation) no longer show the raw error. Third: the notes of files 3 and 4 only, which now say what still happens with no internet. No code changed in the third. Fourth: file 3 broke `feedbackReleaseHold.test.mjs`, which runs the handler without its imports; the test now hands it the sentence and also checks the words. No product line changed in the fourth.

Apply in this order with `git am`. Files 1 to 3 also apply to main by themselves; file 4 goes on top of file 3. Each waits for the owner's own yes.

| Order | Patch | sha256 | Tree after it, in order | Picture |
| --- | --- | --- | --- | --- |
| 1 | `MATH-SIGNS-IN-WORDS.patch` | `cda053e954509b65f9edbc23eadcf5d26da404f7e4824e8b9075a6e92ce617b2` | `bad27741dc2f5777b947a99e7f5ee9c39fc5c09e` | `../pictures/math-signs-in-words.jpg` |
| 2 | `MASTERY-LEAVES-OUT-UNANSWERED.patch` | `d2a62e52a7bf14bda81a7491ec36c61286f14dcc85b76493f94a9ba4de2040d4` | `1c600d52d0128c00422c6881552b85948c34bc68` | `../pictures/mastery-leaves-out-unanswered.jpg` |
| 3 | `REFUSED-SETTINGS-IN-WORDS.patch` | `850aa27aa2a3c7dcbf96fce0fe859132e092d55baf4c5d936fa24ad2a4a6a4ef` | `1b01a2b711f3cb083dd074b51fe1adf3414d23ae` | `../pictures/refused-settings-in-words.jpg` |
| 4 | `BELL-SCHEDULE-SAYS-NOT-SAVED.patch` | `617be66eabcea59859aa001315daa8ca8525733d78fb2e69d89ef044cccfef03` | `74ecfbd78bc09cd1d7386cd5c5b4562486ac84f8` | `../pictures/bell-schedule-says-not-saved.jpg` |

**What a person sees change**

1. A sign such as `\ge0` or `^\circ` on a Live tile reads as ≥ or °. A table is left out of the tile's line and shows "…". A student's screen reader reads the sign in the name of a choice, an answer box or a graph's point.
2. One line above the Student Matrix in TEKS & Mastery: "Questions a student has not answered are left out." (Q463).
3. When a setting, an attendance mark, a marking period, a Path recommendation, or archiving (one or several), pausing or deleting an assignment does not save, the pop-up has the sentence the owner approved for the class controls, not the database's words.
4. When "Save A/B Schedule" does not save, a pop-up says so. Before, the screen said nothing. The title is new: "Could not save the A/B schedule".

**Checked**

- The switch ledger from main over the four together: exit 0. Lint: no error. Theme colors: pass.
- First load, gzip, the four together against main: sign-in 137,208 to 137,205; student Home 665,438 to 665,437; teacher Home 781,898 to 781,877. Within the budget.
- Tests that name the files touched, on the end tree: 3,067, all pass. The browser checks fail on the old code for each patch. The made-up school refuses archiving before it is sent, so `refusedLifecycleInWords.test.mjs` holds that part by running the controls.
- Patch 1 compared old and new over 142,294 texts in our files: 1,562 read differently, and every one of them showed code before.
- The CI job `polish-screens` on tree `a39be5b1bf30`, which differs from the end tree by that one test file: 54 of 54. The three journeys of these patches, and the one #1006 changed: clean.
- The whole unit suite on the end tree `74ecfbd78bc0`: 25,552 tests, 0 fail, 2 skipped as on main. Not run here: the emulator suites.

**With row 37** (`MASTERY-MATRIX-SAYS-WEIGHTED`, another lane): it applies on top of patch 2 with `git am -3`, and the ledger stays at 0.

**The two files below are replaced by `slice-patches/after-1013/`.** The four above are in #1013.

## NOT-SENT-YET.patch (Q531), a fifth file, its merge a separate yes

On main `6542e086487e` plus the four above, whose lines it shares: it does not apply without them.

- sha256 `84c472976ebfc9c8cf701fb89d017a27b5404fd4f206019e8fb1e878d8048099`, tree `71aae243d72afc962e800214699e214ad4633aa3`. On that main the four end at `e2807c320277bdf8b4c5f29bd3a0ad550fa482ce`.
- A teacher sees: "Not sent yet. It will be sent when the internet is back. Keep this page open." when a change waits for the internet. Picture: `slice-patches/pictures/not-sent-yet.jpg` (before, after).
- First load, gzip, over the four: sign-in +2 bytes, student Home +30, teacher Home +176. Against main itself with all five: +4, -10, +114.
- Ledger from main over the five in one step: 0. Lint 0, theme colors pass, build and first-load budget pass.
- `refusedControlsInWordsJourneys.mjs` clean; its new check fails on the old code.
- Audit nine: TAKE for the code; the two things it asked for were added to the note on 25 December. The whole unit suite and `polish-screens` run on the six together, below.

## PRACTICE-NOT-CHECKED.patch (Q532), a sixth file, its merge a separate yes

On the head of #1003, `4aef67535806`, whose lines it changes. It needs #1003, not the five above.

- sha256 `6f2b3abb8fefa30b2baf70b884527ca1c89cefa4cd878fb014e86138e138ac19`, tree on that head `39766ec746af69dce7d29716d37aef8d23f76a83`. On main `6542e086487e` merged with #1003, plus the five above: `9311a0bee3702c5d9f9fb963c8a37f52bf222c4e`. It will be measured again on main when #1003 is merged.
- A student sees, only when the check of what is published fails: "We could not check which practice is ready. Open this page again." instead of "Practice for this skill is being prepared". Picture: `slice-patches/pictures/practice-not-checked.jpg` (before, after).
- **Not approved yet:** the label "Not checked" on the map, where a failed check said "Coming soon".
- First load, gzip, over the others: sign-in -5 bytes, student Home +8, teacher Home +2.
- With #1005 one line conflicts, in `WeeklyPathGoalPanel.jsx`: keep #1005's `data-clutter` and this file's sentence.
- Audit nine: TAKE, nothing owed, if the runs below end clean. **It lands only after #1003 has merged**, not inside it or beside it: both change one line, and the ledger fails until #1003 is on main.
- Ledger 0. Lint 0, theme colors pass, build and first-load budget pass, 701 related tests pass. `weeklyPathReadySkills.mjs` clean; its three new checks fail on the old code, on a laptop and a phone.
- Clean (25,693 unit tests, 0 fail; 54 of 54 screens): the whole unit suite and `polish-screens` on `9311a0bee370`, all six together.
