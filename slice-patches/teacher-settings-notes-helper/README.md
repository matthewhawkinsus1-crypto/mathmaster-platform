# Patches of the lane: teacher settings, graded notes and the built-in helper

Base for every patch here: the head of `claude/monday-6-7-last`, commit `f70b8c2cf`, tree `261cd45ad920`.
Nothing here is merged, released or switched on. The lane's page is `docs/handoffs/lanes/teacher-settings-notes-helper.md`.

## 01-CLASSIC-ROW.patch

| | |
| --- | --- |
| sha256 | `ce3fbf3206fc431e44f93a85ae6103ffbf6e301b0d7e707dc10c2cd5c238e4b2` |
| Applies on | the base, with `git apply --index` |
| Tree it gives on the base | `0e6aecfbdcadc4a7359b9e8d6eb0483f6a7800a9` (checked by applying it to a clean copy of the base) |
| Switch | `CLASSIC_STARTING_VALUES`, off, in `functions/shared/teacherSettingsSurfaceSwitch.mjs` |
| Needs | nothing from any other lane |

**What it does.** In the Classic view, Class & Bell Schedule opens with a row, "How new lessons start", with one line on what it does, one on what students will notice, and a button that opens the page the new view's Class settings already opens. No new page, no new stored value, no change to what the server checks.

**Shared files it edits.** Other lanes edit these too, so expect to place the lines by hand when joining:

- `vite.config.js`: 2 lines (the switch's import and its define).
- `src/app/teacher/TeacherWorkspace.jsx`: the word `lazy` in the react import, one constant, and the heading of the Class & Bell Schedule block.
- `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: one new row.

Everything else is a new file.

**First load.** Measured on builds with a fixed build stamp, compressed bytes, summed over the files each page loads first.

| | Sign-in | Student's Home | Teacher's Home |
| --- | --- | --- | --- |
| Switched off | the base, byte for byte | the base, byte for byte | the base, byte for byte |
| Switched on, patch 01 alone | nothing added | nothing added | 114 more bytes (the Classic workspace file, 16,064 to 16,178) |
| Switched on, with patch 02 | nothing added | nothing added | 115 more bytes (16,064 to 16,179) |

Switched off, none of the 916 built files differs from the base, with patch 01 alone and with 02 on it. Switched on, the row's own code (about 1.2 KB) is fetched only when the Classic settings screen is opened. Turning the switch on needs the owner's yes to the 115 bytes. A second, independent measure of patch 01 by the audit gave 105 to 109 bytes with its own compressor setting; the numbers here are at the strongest setting.

**What was run, on the patch's tree.**

- `tests/platform/classicStartingValues.test.mjs`: red before the code existed, then 4 of 4.
- Seven planted faults in the new code, one at a time: each turned a test red.
- `npm run lint`: clean.
- `node scripts/switch-ledger.mjs --base origin/claude/monday-6-7-last`: every hunk has a box. `tests/platform/switchLedger.test.mjs`: 14 of 14.
- Two production builds, switch off and switch on, compared file by file with the base's build.
- A real-browser journey with a made-up teacher (`tests/browser/teacherWorkflow/classicStartingValuesJourneys.mjs`), on a laptop in light colours and a phone in dark colours: the row is there, its words are plain, the button opens the page, a change saves for one class and is undone, no lesson already given changes, nothing scrolls sideways, targets are large enough, the automated accessibility check is clean; and with the switch off the row is absent.
- A second, independent reading of patch 01: TAKE WITH CHANGES. What it asked for is patch 02.
- The whole platform suite (`npm run test:platform`): see the lane's page for its result.

**What was NOT run.** `tests/tools`, the rules and emulator tests, the browser jobs that run in CI, `build:firebase`, and any release script. Nothing was deployed and the live site was never opened. No screen reader was used by a person.

## 02-CLASSIC-ROW-MEND.patch

| | |
| --- | --- |
| sha256 | `049f47ead0b56f8f72ce62db73db14e1b5d8ae43a5ed7b1955728abc8cccbe67` |
| Applies on | patch 01's tree, `0e6aecfbdcad` |
| Tree 01 and 02 give on the base | `14d6a02d758944445f463e3076f86860f06aa9ca` (checked by applying both to a clean copy of the base) |
| Switch | the same, `CLASSIC_STARTING_VALUES`, off |

Take 01 and 02 together. The second reading of 01 found three things, all only with the switch on, and 02 mends them:

- **The row was also drawn in the new view.** That view's Schedule screen is the same block of the workspace. The row is now the Classic view's alone; the new view has the page in Class settings.
- **The build's define did not need `TEACHING_SETTINGS`.** It is now both switches together, so the row cannot be built without the page behind it.
- **The unit test let 9 of 19 planted faults through** (reworded lines, a row that did not draw its words, a page loaded too early, the row above the heading). It now holds the exact sentences, what the row imports and draws, and the order. All 9, and 2 new ones for the two mends above, are caught.

Shared files it edits: `vite.config.js` (the one define line of 01), `src/app/teacher/TeacherWorkspace.jsx` (the block of 01), the one row of 01 in the every-switch-off page.

**What was run, on the tree of 01 and 02.** The unit test red before the mend (3 of 4 failing), then 4 of 4; 11 planted faults, each caught; lint clean; the switch ledger clean and its test 14 of 14; builds with the switch off and on against the base's; the journey, which now also opens the new view and finds no row on its Schedule (38 checks, laptop and phone), and which fails on that step when the mend is taken out.

**Not mended, said plainly.** The journey is in no CI job. Adding it is a workflow change, and that waits for the owner's yes through the integrator. Until then it runs by hand only. The row appears a moment after the screen (its code is fetched then) and moves the settings below it down once, on the first visit.

**What was NOT run.** As for 01. The whole platform suite has not been run on 02's tree.
