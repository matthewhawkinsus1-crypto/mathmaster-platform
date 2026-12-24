# Home patches 1 to 8 on the main they land on: after polish set A

**Use these eight files.** Base: tree `c8c7f3daa0b0` (main `e27e20318380`, then #990, #991, #955, #960, #962 and polish set A), rebuilt here from the screens and polish lanes' files; every step gave the tree they state.

| File | sha256 (first 16) | Tree after |
|---|---|---|
| 01 | `0af60c18b209d77d` | `3deafa253eed` |
| 02 | `0600179ca0f7937c` | `5494c90ed45f` |
| 03 | `171efe5038931e3e` | `2ada9c7fd619` |
| 04 | `886e4e3514a9992e` | `c35e72687a08` |
| 05 | `bed51447bbac004d` | `2d1edc81cb74` |
| 06 | `d7328ae58d163f2a` | `c6dda8b5e60a` |
| 07 | `aa338187a70b1c98` | `dc2c70aa79d4` |
| 08 | `54324aa9ed1ecd19` | `115d11c809a5` |

02 to 08: the same code lines as before; only ledger records were joined.

## 01 changes a few words: one question for the owner

Set A and patch 1 both replaced the same old sentence in Home's alerts box, each with approved words. Only one can stand.

| | Set A (already there when patch 1 goes in) | Patch 1 as approved |
|---|---|---|
| Heading, when the list is empty | Needs your attention | Students who may need you |
| Sentence | No alerts right now. Students who are falling behind are not checked on Home: open Students to see them. | Home does not read students' grades. Open Students to see who is falling behind. |

**This file keeps set A's heading and sentence, and adds patch 1's line about Weekly Path after it.** For example: "... open Students to see them. This week's learning path is checked from Thursday." I recommend this: the box then has one heading whether it is empty or not, the new view's Home already says that sentence, and main's own browser check holds it. Everything else in patch 1 is as approved: the students named, the badge, and the lines about the week.

In code: `NeedsAttentionQueue.jsx` as above; `NewTeacherHome.jsx` reads both new settings. `studentNameJourneys.mjs` keeps main's line. Patch 1's own test of the sentence expects the joined words.

Ledger 0 after each. The full suite with browser journeys is running on the tree after 08. **Audit eleven: take, when it is clean and the owner has answered the wording.**
