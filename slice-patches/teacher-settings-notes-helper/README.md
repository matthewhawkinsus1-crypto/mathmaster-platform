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
| Switched on | nothing added | nothing added | 114 more bytes (the Classic workspace file, 16,064 to 16,178) |

Switched off, 0 of the 866 built files differ from the base. Switched on, the row's own code (about 1.2 KB) is fetched only when the Classic settings screen is opened. Turning the switch on needs the owner's yes to the 114 bytes.

**What was run, on the patch's tree.**

- `tests/platform/classicStartingValues.test.mjs`: red before the code existed, then 4 of 4.
- Seven planted faults in the new code, one at a time: each turned a test red.
- `npm run lint`: clean.
- `node scripts/switch-ledger.mjs --base origin/claude/monday-6-7-last`: every hunk has a box. `tests/platform/switchLedger.test.mjs`: 14 of 14.
- Two production builds, switch off and switch on, compared file by file with the base's build.
- A real-browser journey with a made-up teacher (`tests/browser/teacherWorkflow/classicStartingValuesJourneys.mjs`), on a laptop in light colours and a phone in dark colours: the row is there, its words are plain, the button opens the page, a change saves for one class and is undone, no lesson already given changes, nothing scrolls sideways, targets are large enough, the automated accessibility check is clean; and with the switch off the row is absent.
- The whole platform suite (`npm run test:platform`) and a second, independent reading of the change: see the lane's page for their results.

**What was NOT run.** `tests/tools`, the rules and emulator tests, the browser jobs that run in CI, `build:firebase`, and any release script. Nothing was deployed and the live site was never opened. No screen reader was used by a person.
