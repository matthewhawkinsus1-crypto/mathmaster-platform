# Home patches 1 to 8 on the main they land on: after polish set A

**Use these eight files.** Base: tree `e583a335b045` (main `e27e20318380`, then #990, #991, #992, LATE-ANSWERS-ON-RESULTS, #955, #960, #962 and polish set A), rebuilt here; every step gave the tree the lead states.

These were first cut and read on the base before #992 (`c8c7f3daa0b0`). Seven files are the same; **06 is a new cut**: one ledger record, `src/App.jsx.json`, was joined, and no code line changed. Trees on the old base are in brackets.

| File | sha256 (first 16) | Tree after |
|---|---|---|
| 01 | `0af60c18b209d77d` | `c3a0081c9dc6` (`3deafa253eed`) |
| 02 | `0600179ca0f7937c` | `f5f3324c4301` (`5494c90ed45f`) |
| 03 | `171efe5038931e3e` | `6f28f7ccc5fd` (`2ada9c7fd619`) |
| 04 | `886e4e3514a9992e` | `12a27753f9fe` (`c35e72687a08`) |
| 05 | `bed51447bbac004d` | `bac1899d2c64` (`2d1edc81cb74`) |
| 06 | `81cfef75a4809d8a` | `7d46547634b8` (`c6dda8b5e60a`) |
| 07 | `aa338187a70b1c98` | `3d883d56f618` (`dc2c70aa79d4`) |
| 08 | `54324aa9ed1ecd19` | `23c7b3b72d40` (`115d11c809a5`) |

02 to 08: the same code lines as before; only ledger records were joined.

## 01 changes a few words: one question for the owner

Set A and patch 1 both replaced the same old sentence in Home's alerts box, each with approved words. Only one can stand.

| | Set A (already there when patch 1 goes in) | Patch 1 as approved |
|---|---|---|
| Heading, when the list is empty | Needs your attention | Students who may need you |
| Sentence | No alerts right now. Students who are falling behind are not checked on Home: open Students to see them. | Home does not read students' grades. Open Students to see who is falling behind. |

**This file keeps set A's heading and sentence, and adds patch 1's line about Weekly Path after it.** For example: "... open Students to see them. This week's learning path is checked from Thursday." I recommend this: the box then has one heading whether it is empty or not, the new view's Home already says that sentence, and main's own browser check holds it. Everything else in patch 1 is as approved: the students named, the badge, and the lines about the week.

In code: `NeedsAttentionQueue.jsx` as above; `NewTeacherHome.jsx` reads both new settings. `studentNameJourneys.mjs` keeps main's line. Patch 1's own test of the sentence expects the joined words.

Ledger 0 after each, measured from the patch before it; 1 to 4 also from the base (5 rewrites two lines of 1). No patch removes a test. The full suite with browser journeys is running on the old base's tree after 08 (`115d11c809a5`); the lead asked for no new run. **Audit eleven: take, when it is clean and the owner has answered the wording.**

**If LATE-ANSWERS-ON-RESULTS is not in when these land**, use `06-if-late-answers-on-results-is-not-in.patch.txt` (`d7328ae58d163f2a`) in place of 06. The others are the same either way.

The trees above are with that patch as cut again at 14:20 UTC (`770f174d30e3`). #993, tests only, adds one test file to every tree after it.
