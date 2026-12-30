# The last places that name a tool the district lacks, on the launch line

**This one patch takes the place of first-day 05, 06 and 07** (`on-track-first-day/`), which do not land. The integrator's ruling of 30 December 2026: one switch for what a district lacks, `SCREENS_FOLLOW_DISTRICT`. `HIDE_SWITCHED_OFF_TOOLS` and `districtTools.js` are gone. The launch line already covered most of it; this adds only what it lacked. Where its words and mine differed, its words stand.

**Off as shipped. Not a merge, not a release, not turning the switch on.**

| | |
| --- | --- |
| Patch | `THE-LAST-PLACES-FOLLOW-THE-DISTRICT.patch` |
| sha256 | `13cdbc315c31386911ef7e5a235a91db2060db645819d05e5176de6ffb7d4d33` |
| Base | `7e54fc738c6c4fc6cf15fce44d57395a3db03af1`, then files 01 to 08 of its `slice-patches/launch-trial-other-side/`: tree `60cb687214221c5e6bd889805b59cd4423a856fd` |
| Tree after | `ff8fc8f6b8544a92436594f819933e09c37fb563` |
| Size | 20 files, +155 −21. New file: one test |

## What a person in a district without the tool sees

| Place | The current district, as today | Without the tool |
| --- | --- | --- |
| A student's closed lesson, two sentences | "… or your Google Classroom score." | the same sentence without that part |
| Student, Grades | 3 missing — your Classroom grade may be lower | 3 missing — not counted in this grade |
| Lesson check, no topic | names the Google Classroom topic | Topic name is missing. |
| Case review: the label, the note, the empty line | name the Discipline Tracker | Conduct records. No conduct records for this window. |
| Lesson review, tooltip of "Repair with AI" | names MathMaster AI and an outside AI | an outside AI only |
| Teacher help, "Build a new lesson" | offered | not offered |
| Grade Export review | a row about overwriting existing grades | no such row |

`practicePassWords.js` gets two more questions beside `lacksGradebook()` and `lacksClassroom()`: `lacksTracker()` and `lacksAiBuild()`. Nothing in `functions/`, `firestore.rules` or `src/platform/district/` is touched. No existing test is changed.

## Run

- **Whole unit suite** (`test:platform`, four parts): 25,593 tests, 25,591 pass, 0 fail, 2 skipped (they need an emulator). **`tests/tools`:** 2,165, 0 fail.
- **CI's plain checks:** 16 of 17 exit 0. `audit:theme-colors` is red **on the base too**, in `GoalEvidencePage.jsx`; the launch line's newer tip changes that file.
- **Switch off:** all 784 built files are the base's byte for byte. First load 138,273 / 663,035 / 789,297, change 0 / 0 / 0.
- **Ledger** from `9c9f13f819e7` in one step: exit 0.
- **The five new tests:** 18 deliberate breaks, each red.
- **With the rest of the trial list:** its patches 09 to 17 still apply after it.
- **Browser jobs**, on the sealed rig: 10 of 10 pass, 88 commands, 0 alarms. teacher-case-review, teacher-drafts, question-editor, district-id, honors-ccmr, student-grade-journeys, app-urls, teacher-new-view, pass3-student-screens-2, real-rules-browser. The run was stopped once by a time limit after three jobs and went on from there on the same files; the job it cut off ran again whole.
- **Audit three: TAKE** (`docs/handoffs/lanes/audit-three.md` on `claude/lane-audit-three`, 30 December, 09:05 UTC). It also looked at the switch turned on: 66 screens the same in the current district, and no tool named on any of them in a made-up district without the tools.

## Not seen on a screen, by test only

The closed lesson's sentence "Opening it again"; "Topic name is missing."; the case review's source label; the guide "Build a new lesson" (no screen on this line opens the guides yet).

## Open

- The title "Grades and Gradebook" is left as the launch line has it until the integrator answers.
- The `MANIFEST.txt` in a grade export still answers "Overwrite existing grades?" in a district without the sync, as it did before this patch.

# A small patch on top: the MANIFEST.txt of a grade export

`THE-GRADE-EXPORT-MANIFEST-FOLLOWS-THE-DISTRICT.patch`, sha256 `da9de6e3c1b6dda5fda5580b41eec538f94af4dc297274fe24edf884c2bae9b6`. It cures the second point under "Open". For the integrator to take or leave.

**What it does.** In a district without the gradebook sync, with `SCREENS_FOLLOW_DISTRICT` on, the manifest leaves out its line "“Overwrite existing grades?”: YES" or "NO". No new words. The rest of the ZIP does not change. Off as shipped.

| Base | Tree before | Tree after |
| --- | --- | --- |
| `82562bd0f8bb7cc16cf3a2dcd4ae847b0948e37a` with trial files 02 to 33 (01 is on that line) | `726df721f45a00a8103da8401f4d88e519b157d3` | `e8da835323f52f7d710ed60eab784592a531187a` |
| `dbba8e702` with trial files 01 to 33 | `7262228f5c3c166fa4e7f513e691315b642a5d0f` | `257dbcfac8ad821cb3f5aca62754355c4e24e0d4` |

It also applies after 33b, and with it in place 33b to 45 all apply. Four files, +32 −3: `src/platform/gradeTransfer/gradeTransferModel.js`, this lane's own test file (one test more), one ledger record, one sentence of the ledger's note.

**Run, on the first base**

- **The file as today:** one ZIP of a first export, an update and a re-export, made by the base's code, by this code with the switch off, and by this code with the switch on for the current district: the same bytes three times.
- **Switch off, the build:** all 744 files the base's, byte for byte. First load 133,820 / 628,908 / 758,421, change 0 / 0 / 0.
- **The new test:** 10 deliberate breaks, each red. **Near tests:** 3,013 in 231 files, 0 fail, none skipped.
- **Ledger** from `9c9f13f819e7` in one step: exit 0.
- **Not run:** the whole unit suite and the browser jobs, on this small patch.
- **Audit three: TAKE** (30 December; its page at `5aeddfe870` on `claude/lane-audit-three`). It downloaded the ZIP from the screen with the switch on, in both kinds of district. It did not rebuild the second base.
