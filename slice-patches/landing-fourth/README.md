# The fourth part of the landing set: the older polish groups, cut again

**Replaced** by `../if-196-stays-out/` (24 December, Q399). Do not land from this folder; it keeps the list of rows and joins.

**The yes:** groups 1 to 5 and 7 to 9, 23 December 2026, and for what rows 4, 24, 38, 42, 47, 154 and 169 also show, Q356 (24 December). It is no release.

**To land:** after `../landing-third/13-EIGHTEEN-APPROVED-PATCHES.patch`, with `git am`. This takes the place of the eight files in `../landing/`; do not land those.

| | |
| --- | --- |
| File | `15-OLDER-GROUPS.patch`, nine commits: one a group, and one for ledger records |
| sha256 | `68a4a93ed1b7148b13006e1ea7ae32fb4de9cfee65a5c29deb961f457d372e15` |
| Base | tree `10ab14bc3741b462ff2b0fc7a7254d11b11abbbb` |
| Tree after it | `5f94c70f97ac0507ecc1a8132b5599cd13c63e6d` |

## What it holds

| Group | Rows |
| --- | --- |
| 1 | 4, 372, 38, 154, 47, 155, 321 |
| 2 | 9, 42, 97 (part), 320 |
| 3 | 32, 12 (part), 28, 340, 44, 156, 392 |
| 4 | 169, 379, 158, 150, 153 |
| 5 | 143, 160, 152, 144 |
| 7 | 337, 24 (part), 39, 84, 345, 87 (part) |
| 8 | 339, 335, 359 |
| 9 | 8, 107 |

**Left out:** row 147 (a Test's checks: waits for an audit of what each check tests) and rows 34, 35 and 36 (Live Challenge, which another lane is changing).

**Row 144 needs a deploy of server functions** before its words show. That is not asked for here.

## What was joined or changed since the audited files

- **Word by word, both sides kept:** `DistrictAnalyticsView.jsx`, `TeacherAnalyticsDashboard.jsx`, `StudentResponseInspector.jsx`, `ProctorLiveMonitor.jsx`.
- **`PacingControls.jsx`:** the queue had taken the score out of this line. It now reads "(no calendar in use)", and only where that is so.
- **Row 153, the keyboard link on paper: written again.** The link is hidden when printing and does not move on screen. The first version moved it on screen and failed the large-text walk.
- **`secureExamsButtons.test.mjs`:** the queue offers Pause only once a student has begun, so the test starts the exam first. It asks for the same four buttons as before.
- **`journeys.mjs`:** two checks were both called L; this one is now M.
- Six ledger records were written again; the CI lists keep both sides.
- The files that hold a district's name are binary changes in the patch, so the name is not printed there.

## Checks

| Check | Result |
| --- | --- |
| Switch ledger from the base, workflow file, lint, build | Clean |
| Nine browser checks, in GitHub's fonts | Pass. They ran just before the last change to `secureExamsButtons.test.mjs`; the program is the same |
| Full platform run and tool tests | Waiting their turn |

**First load, against the base:**

| Page | As written | Downloaded |
| --- | --- | --- |
| Sign-in | +41 | +6 |
| Student Home | +1 | +12 |
| Teacher Home | +1 | +4 |
