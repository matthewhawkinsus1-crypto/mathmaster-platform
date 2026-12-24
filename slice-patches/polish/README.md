# Polish walk rows 7, 20, 22, 33, 46 and 48

**24 December 2026, after the owner's word to work on the new teacher and student views only** (`docs/handoffs/priority-list.md`, rule 1):

- **7 and 20 are left.** They change only the menu and heading of the classic teacher view, which the new view replaces. They no longer apply and will not be cut again unless the lead asks.
- **33** is for the classic teacher view and the sign-in page. Only its sign-in half would still serve a visitor. The lead: keep only the sign-in part, low priority. Not started.
- **22, 46 and 48** show in both teacher views, so they serve line 2 of the list. The lead took them for after the Home patches; 22 and 46 are in [after-set-a](after-set-a/README.md), 48 in [after-row-639](after-row-639/README.md). None is on main. The combined patch is dropped, as it holds 7 and 20.

Base: main `e9327740c` (tree `d66b9a01062e`). Every patch stands alone on it. 7, 46 and the combined one were cut again there on 23 December; 20, 22, 33 and 48 are the same files as before and go in unchanged (ledger exit 0 on each).

**Why 7, 46 and the combined one changed:** the teacher guides reached main with #915, after the first cut, and `teacherGuideNames.test.mjs` failed on them (found by audit nine). Row 7: the guides' list of names now points at `teacherTabLabels.js`, where the menu's names moved. Row 46: the title of a folded lesson is written as a plain `<summary>` instead of through a small helper, so the test finds "Earlier lessons"; what is on screen is the same. No test was changed for this.

**Audit nine: TAKE** for all six and the combined patch. The owner's yes is still needed for each row. Once #901, #925, #926 and #928 are on main, the combined patch stops in `src/TeacherSidebar.jsx` (row 20 with #928, below) and needs a new cut.

 **Each one changes what teachers see in the usual view, so each needs the owner's yes by number.** Merge the ones wanted one by one, or all six with the combined patch.

| Patch | Row | What is different on screen | First load as downloaded, bytes: sign-in / student | Teacher's Home |
|---|---|---|---|---|
| `POLISH-7-PAGE-HEADING` | 7 | The line at the top of every page says "MathMaster · Grades" (or whichever page is open) instead of "Instructor Dashboard" and a list of features | 0 / 0 | −11 |
| `POLISH-20-SIDE-MENU` | 20 | In the open side menu, group names start on the left, every name is whole, and there is no picture beside a name. The narrow menu keeps its pictures | 0 / 0 | −26 |
| `POLISH-33-PAGE-WIDTH` | 33 | The teacher's pages and sign-in (students' sign-in too) fill the window instead of sitting in a column with blank strips. On a very wide screen the teacher's page stops at 1680 px | −67 / −634 | −640 |
| `POLISH-46-SECOND-LESSON` | 46 | With two lessons on one day, the second is one line with its Warm-Up and DOL times; pressing it opens the same controls. Home and the class page, both teacher views | 0 / −103 | −25 |
| `POLISH-48-SETTLING-IN` | 48 | Until five minutes into class, "Not started" is a calm card and not counted under Attention. After that it is red as before, said once, with the follow-up buttons behind "More…". Both teacher views | 0 / −343 | −81 |
| `POLISH-22-SMALL-PODIUM` | 22 | A Live Challenge with few players or a tie ends with "Challenge Winner", "Top Two" or "Great work, everyone!" instead of an almost empty "Final Podium". Who may be named does not change | 0 / 0 | 0 |
| `POLISH-COMBINED-SIX` | all six | All of the above, already put together | −67 / −1,080 | −785 |

| Patch | sha256 | Resulting tree |
|---|---|---|
| `POLISH-7-PAGE-HEADING` | `6024cf57df5c3473505c974e1fbaf72fc115b739925cfdc61ece4db07b2bb2d9` | `9e57ad7e3a30809a9a1ea5adba43a77021dba730` |
| `POLISH-20-SIDE-MENU` | `8ce75d2ea93df02083e5395d176befae1d5acada99b60de719a627347d433341` | `904dfe6f6a6a15fbb2d158edf1d0444aa9e4914d` |
| `POLISH-33-PAGE-WIDTH` | `7611b7ad67c492333fc3037000c9a9ee1cbd106a2691101dac05022fd47409a5` | `db4cd987ba4c1b6cf641521514c6ee1a374bd9fe` |
| `POLISH-46-SECOND-LESSON` | `193c299740b731cab78e31f17aa9442c7ff1ce4b9e4e350f3f6deb0967943db1` | `f80ae78ade6913a30f22d92021aa352a6a41d300` |
| `POLISH-48-SETTLING-IN` | `a10db263d9ab09a7d5751e892b725c4b01f9428c0e47ac4bbb361e452406c9a7` | `b86e4ffe2d90f26dca88be595074e7b2306f95a4` |
| `POLISH-22-SMALL-PODIUM` | `dfb79f83efc41e37e40e9f5f62e0568e9a7c26ef0e21e59f14f92092b3e75a70` | `bdfcbe2b93f4e178d34328298d976cc79e6fed10` |
| `POLISH-COMBINED-SIX` | `581d70035780e42a39d0ac4f273debc45dcdbae6e39072ffc2d68a785f3d1f7f` | `e6c900d37f6ae30823062483c4f108ba49881909` |

**Pictures.** [pictures](pictures) has before and after, side by side, for each row, from the demo school with made-up students: laptop size in light and dark, and a phone in light. "After" is with all six patches in, so a picture for one row also shows the others.

**When more than one goes in.** The code merges by itself. Ledger records under `docs/plans/switch-ledger` that two patches both add need both sides kept: 7 with 20 and 33; 33, 46 and 48. The same holds with the new-view stack P1 to P25. The combined patch has this done.

**With pull request 928 (accessibility, teachers' screens), row 20 stops in a product file,** `src/TeacherSidebar.jsx`, because both stop cutting off the same menu name. Take row 20's side: the icon ends with `</span>}`, once, and the line with the name stays as it is on both sides. Keeping both sides there gives broken code. One ledger record of that file then has to be cut again: `6ffd5d050c9bdd9f` goes and `6b615abf839430e3` takes its place, with the same box and words. [row-20-with-928](row-20-with-928/against-main-with-928.diff) is the result as a diff against main `5f52032a5` with #928 (`14ba2d47c`); its tree is `1a7ff04a54e5`, ledger exit 0, 161 related tests pass, lint and build exit 0. Rows 7 and 33 stop with #928 only in ledger records; rows 22, 46 and 48 do not stop. Audit nine found this.

**Where the saved bytes come from.** Rows 33, 46 and 48 also remove styles that nothing draws: the sample page this app was started from, an old compact menu, and old algebra effects.

**Left as it was.** Students' pages keep their column (row 33): the exam calculator's place is worked out from it. The administrator's page keeps its strips. The Walkthrough tab still counts students who have not started from the first minute. In a small game the names of the others stay hidden: that is the privacy rule.

## Checks on the 23 December cuts, on main `e9327740c`

- **All six together, full `test:platform`:** 22,175 tests, 22,173 pass, 0 fail, 2 skipped. Lint, build and ledger exit 0. Teacher `journeys`, `caseReview` and `supportEvidence` pass in the browser.
- **7 alone and 46 alone:** 5,084 and 5,086 related tests pass, 0 fail; lint, build and ledger exit 0.
- **With TG-B2** (`../tg-b2/TG-B2-on-main.patch`): 7, 46 and the combined one each go in without a stop, and the 22 guide tests pass. On the combined one, the walk of all 10 guides passes in both teacher views, and so does the help panel.
- **With #926** (tree `4d15bdab9091`): 46 has no stop; 7 stops in one ledger record, the combined one in two. Keep both sides. The guide and new-view tests pass on the combined one (143); its browser journeys were not run there.
- Not run again: the pictures, the accessibility sweep and the screen lengths below. They are from the first cut, whose markup is the same.

## Checks on the first cut, on all six together, on main `3c11bfcef`

- Lint and build exit 0; switch ledger exit 0 for every patch and for the six together.
- `npm run test:platform`: 22,122 tests, 22,120 pass, 0 fail, 2 skipped. **Run on the six together only;** each patch by itself ran the tests related to it.
- 16 teacher browser journeys pass. `assignmentChromeJourneys` stopped once, when a temporary page added to the watched folder reloaded its browser; it passes on a clean second run.
- Accessibility: landmarks and live-class tabs pass; the teacher screens' sweep has 1,260 passing checks, 0 findings, 0 errors, on laptop and phone, in light, dark and forced colours.
- Home, usual view, in the first minutes of a class with 30 students and two lessons that day: 8.0 screens become 5.8 on a laptop, and 16.6 become 13.0 on a phone.
- Against main `870b3d781`: every patch merges without a stop. Against pull requests 901, 925 and 926: stops only in ledger records, and in `tests/browser/teacherWorkflow/fixture.js` with 901 (row 46). Keep both sides.
- Not checked: a real school's data, a real projector, Safari or Firefox.

**With `LEFT-THE-LESSON` (`21897d53da5c`, polish fixes lane), row 48 stops in `LiveClassMonitor.jsx`.** The student view screens lane has cut row 48 on top of it: `slice-patches/JOIN-1-POLISH-48-on-LEFT-THE-LESSON.patch` on `claude/lane-student-view-screens`, `0b9135d75cc0`. Read here line against line: row 48's change is whole; the one addition is that a student who worked and left keeps the line with the lesson and the number answered. Use that file in place of `POLISH-48-SETTLING-IN` when `LEFT-THE-LESSON` goes first. `POLISH-COMBINED-SIX` holds row 48 too, so it needs the same join then. That lane measured teacher Home at 212 more bytes downloaded after both; row 48 alone takes 81 away.
