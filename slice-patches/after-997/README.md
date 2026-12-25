# After #997: four patches on main `bbd2fce5a9fd`

Apply in this order with `git am`. Files 1 to 3 also apply to main by themselves; file 4 goes on top of file 3. Each waits for the owner's own yes.

| Order | Patch | sha256 | Tree after it, in order | Picture |
| --- | --- | --- | --- | --- |
| 1 | `MATH-SIGNS-IN-WORDS.patch` | `9a93e21a2e310231387825497e4829f5975c545bc2bbe14b3839480959fb6c0f` | `3b6d0998fd2c2eff40eae709ee252ce0d1de2709` | `../pictures/math-signs-in-words.jpg` |
| 2 | `MASTERY-LEAVES-OUT-UNANSWERED.patch` | `d2a62e52a7bf14bda81a7491ec36c61286f14dcc85b76493f94a9ba4de2040d4` | `67cec3d95e513cada06d09694235294ffe232f9f` | `../pictures/mastery-leaves-out-unanswered.jpg` |
| 3 | `REFUSED-SETTINGS-IN-WORDS.patch` | `dc4b0c4b2fa2e02d7fadef2aaa343ae7d2cccaa4d7f2c42563084a40fa07152b` | `f5561e73f3247c2ed76f736c04d5a9983f0be766` | `../pictures/refused-settings-in-words.jpg` |
| 4 | `BELL-SCHEDULE-SAYS-NOT-SAVED.patch` | `a8f547c1f62698ac4bfe3ea8a5a9babcd5cac8711b5aa954792d3c574ceafeda` | `eb93dc0414fb0e86a9c38db93adad868fe2b95c8` | `../pictures/bell-schedule-says-not-saved.jpg` |

**What a person sees change**

1. A sign such as `\ge0` or `^\circ` on a Live tile reads as ≥ or °. A table is left out of the tile's line and shows "…". A student's screen reader reads the sign in the name of a choice, an answer box or a graph's point.
2. One line above the Student Matrix in TEKS & Mastery: "Questions a student has not answered are left out." (Q463).
3. When a setting, an attendance mark, a marking period, or archiving, pausing or deleting an assignment does not save, the pop-up has the sentence the owner approved for the class controls, not the database's words.
4. When "Save A/B Schedule" does not save, a pop-up says so. Before, the screen said nothing. The title is new: "Could not save the A/B schedule".

**Checked**

- The switch ledger from main over the four together: exit 0. Lint: no error. Theme colors: pass.
- First load, gzip, the four together against main: sign-in 137,208 to 137,210; student Home 665,438 to 665,442; teacher Home 781,898, the same. Within the budget.
- Tests of the files touched, each patch by itself: 1,984, 441, 824 and 1,105, all pass. The new browser checks fail on the old code for each patch.
- Patch 1 compared old and new over 142,294 texts in our files: 857 read differently, and every one of them showed code before.
- The CI job `polish-screens` on the end tree: running.
- Not run here: the full suite and the emulator suites.

**With row 37** (`MASTERY-MATRIX-SAYS-WEIGHTED`, another lane): it applies on top of patch 2 with `git am -3`, and the ledger stays at 0.
