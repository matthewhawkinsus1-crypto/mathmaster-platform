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

## Owed

- Ten browser jobs on the sealed rig: running.
- These places on a screen with the switch on, in a made-up district: not looked at yet; by test only.
- The title "Grades and Gradebook" is left as the launch line has it until the integrator answers.
