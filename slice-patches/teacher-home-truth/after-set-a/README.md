# Home patches 1 to 8 on the main they land on: after polish set A

**Use these eight files.** Base: tree `62ee00308b54` (main `e27e20318380`, then #990, #991, #992, #993, LATE-ANSWERS-ON-RESULTS, #955, #960, #962 and polish set A), rebuilt here; every step gave the tree the lead states.

**On main `2c5031b6bc70` (tree `a1bfe0eb6799`, 25 December): all eight files apply as cut, in order.** Trees after 01 to 08: `8da419c8f86b`, `174d81fb6d74`, `794fe1313400`, `ea033bbf3670`, `dfbce7de59b4`, `b51c4bdd2223`, `741aba1f0fdd`, `0e3b30ac59f6`. Ledger 0 after each, measured from the patch before it; lint 0; 6,204 related tests passed, 0 failed, 0 skipped. No test removed. No full run, as none was recut. The trees in the table below are for the older base.

**As ONE pull request: 01 to 08, then `09-one-ledger-record.patch`** (`d75b814551bcedbe`, tree `7530f9fa03d3`). Patches 1 and 5 change neighbouring lines of `useTeacherAnalytics.js`, so measured in one step they are one hunk, which neither patch's own record covers. 09 replaces those two records with one that says both. Nothing else changes. One step from main: ledger 0. Use 09 only when all eight go in together: measured alone, from 08, it exits 1. Without it, two pull requests also work: 01 to 04 (`ea033bbf3670`), then 05 to 08 (`0e3b30ac59f6`), ledger 0 each.

These were first cut and read on the base before #992 (`c8c7f3daa0b0`). Seven files are the same; **06 is a new cut**: one ledger record, `src/App.jsx.json`, was joined, and no code line changed. Trees on the old base are in brackets.

| File | sha256 (first 16) | Tree after |
|---|---|---|
| 01 | `0af60c18b209d77d` | `a10159d67c5b` (`3deafa253eed`) |
| 02 | `0600179ca0f7937c` | `5953a2252f95` (`5494c90ed45f`) |
| 03 | `171efe5038931e3e` | `7649f73fccae` (`2ada9c7fd619`) |
| 04 | `886e4e3514a9992e` | `7fc5a81cecd5` (`c35e72687a08`) |
| 05 | `bed51447bbac004d` | `19b5a70c9831` (`2d1edc81cb74`) |
| 06 | `81cfef75a4809d8a` | `f84b61569f34` (`c6dda8b5e60a`) |
| 07 | `aa338187a70b1c98` | `47f86d879592` (`dc2c70aa79d4`) |
| 08 | `54324aa9ed1ecd19` | `821f6d83c9d9` (`115d11c809a5`) |

02 to 08: the same code lines as before; only ledger records were joined.

**The owner said yes to merging Home 1 to 8 on 24 December 2026 (Q508), in their turn, when their checks are green.**

## 01's words: answered

**The owner said yes on 24 December 2026 (Q491): set A's words stay, and patch 1's line about Weekly Path follows them. File 01 already does this; nothing changes.** What was asked:

Set A and patch 1 both replaced the same old sentence in Home's alerts box, each with approved words. Only one can stand.

| | Set A (already there when patch 1 goes in) | Patch 1 as approved |
|---|---|---|
| Heading, when the list is empty | Needs your attention | Students who may need you |
| Sentence | No alerts right now. Students who are falling behind are not checked on Home: open Students to see them. | Home does not read students' grades. Open Students to see who is falling behind. |

**This file keeps set A's heading and sentence, and adds patch 1's line about Weekly Path after it.** For example: "... open Students to see them. This week's learning path is checked from Thursday." I recommend this: the box then has one heading whether it is empty or not, the new view's Home already says that sentence, and main's own browser check holds it. Everything else in patch 1 is as approved: the students named, the badge, and the lines about the week.

In code: `NeedsAttentionQueue.jsx` as above; `NewTeacherHome.jsx` reads both new settings. `studentNameJourneys.mjs` keeps main's line. Patch 1's own test of the sentence expects the joined words.

Ledger 0 after each, measured from the patch before it; 1 to 4 also from the base (5 rewrites two lines of 1). No patch removes a test. **The full suite on the old base's tree after 08 (`115d11c809a5`) is clean: 25,351 passed, 0 failed, 2 skipped; lint 0.** Its 11 browser journeys all passed. The lead asked for no new run on this base. **Audit eleven: take, when that suite is clean and the owner has answered the wording; both now hold.**

**If LATE-ANSWERS-ON-RESULTS is not in when these land**, use `06-if-late-answers-on-results-is-not-in.patch.txt` (`d7328ae58d163f2a`) in place of 06. The others are the same either way.

The trees above are with that patch as cut again at 14:20 UTC (`770f174d30e3`).
