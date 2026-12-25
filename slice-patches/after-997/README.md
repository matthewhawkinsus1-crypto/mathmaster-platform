# After #997: four patches on main `bbd2fce5a9fd`

Second cut of files 1 and 3, after audit nine: a percent sign and an amount of money no longer show as code, and three more places (archiving several at once, the delete window's check, a Path recommendation) no longer show the raw error. Files 2 and 4 are byte for byte the first cut.

Apply in this order with `git am`. Files 1 to 3 also apply to main by themselves; file 4 goes on top of file 3. Each waits for the owner's own yes.

| Order | Patch | sha256 | Tree after it, in order | Picture |
| --- | --- | --- | --- | --- |
| 1 | `MATH-SIGNS-IN-WORDS.patch` | `cda053e954509b65f9edbc23eadcf5d26da404f7e4824e8b9075a6e92ce617b2` | `210f58e698e3c78c15e707400fdc95d334475187` | `../pictures/math-signs-in-words.jpg` |
| 2 | `MASTERY-LEAVES-OUT-UNANSWERED.patch` | `d2a62e52a7bf14bda81a7491ec36c61286f14dcc85b76493f94a9ba4de2040d4` | `aa1a82d8a7b4f96ed19a8d3c85a1363d42979d27` | `../pictures/mastery-leaves-out-unanswered.jpg` |
| 3 | `REFUSED-SETTINGS-IN-WORDS.patch` | `7adcd4fed4b2ef23973f6b4ff0550c7cc2c8bb4e800486de6971e640f5880351` | `649038428a0ea4d4d06e3ffb5622648dc8794299` | `../pictures/refused-settings-in-words.jpg` |
| 4 | `BELL-SCHEDULE-SAYS-NOT-SAVED.patch` | `a8f547c1f62698ac4bfe3ea8a5a9babcd5cac8711b5aa954792d3c574ceafeda` | `5ae56da32b00b52806ef9ff93a6eecc027ed163c` | `../pictures/bell-schedule-says-not-saved.jpg` |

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
- The CI job `polish-screens` on the end tree: running.
- Not run here: the full suite and the emulator suites.

**With row 37** (`MASTERY-MATRIX-SAYS-WEIGHTED`, another lane): it applies on top of patch 2 with `git am -3`, and the ledger stays at 0.
