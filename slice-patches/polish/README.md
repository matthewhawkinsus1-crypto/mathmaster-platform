# Polish walk rows 7, 20, 22, 33, 46 and 48

Base: main `3c11bfcef` (tree `ea6e56bc51e6`). Every patch is cut on that base and stands alone. **Each one changes what teachers see in the usual view, so each needs the owner's yes by number.** Merge the ones wanted one by one, or all six with the combined patch.

| Patch | Row | What is different on screen | First load as downloaded, bytes: sign-in / student | Teacher's Home |
|---|---|---|---|---|
| `POLISH-7-PAGE-HEADING` | 7 | The line at the top of every page says "MathMaster · Grades" (or whichever page is open) instead of "Instructor Dashboard" and a list of features | 0 / 0 | −11 |
| `POLISH-20-SIDE-MENU` | 20 | In the open side menu, group names start on the left, every name is whole, and there is no picture beside a name. The narrow menu keeps its pictures | 0 / 0 | −26 |
| `POLISH-33-PAGE-WIDTH` | 33 | The teacher's pages and sign-in (students' sign-in too) fill the window instead of sitting in a column with blank strips. On a very wide screen the teacher's page stops at 1680 px | −67 / −634 | −640 |
| `POLISH-46-SECOND-LESSON` | 46 | With two lessons on one day, the second is one line with its Warm-Up and DOL times; pressing it opens the same controls. Home and the class page, both teacher views | 0 / −103 | −13 |
| `POLISH-48-SETTLING-IN` | 48 | Until five minutes into class, "Not started" is a calm card and not counted under Attention. After that it is red as before, said once, with the follow-up buttons behind "More…". Both teacher views | 0 / −343 | −81 |
| `POLISH-22-SMALL-PODIUM` | 22 | A Live Challenge with few players or a tie ends with "Challenge Winner", "Top Two" or "Great work, everyone!" instead of an almost empty "Final Podium". Who may be named does not change | 0 / 0 | 0 |
| `POLISH-COMBINED-SIX` | all six | All of the above, already put together | −67 / −1,080 | −773 |

| Patch | sha256 | Resulting tree |
|---|---|---|
| `POLISH-7-PAGE-HEADING` | `5c00ec449574ea04e9958a223e0ca1ea9de5e3428bf0e14b5aa5f7595b2681c7` | `dd24e05f43e82c4e1cae096d67f76fc56b4559eb` |
| `POLISH-20-SIDE-MENU` | `8ce75d2ea93df02083e5395d176befae1d5acada99b60de719a627347d433341` | `f88f878269546093d46ea7e2d2a62fc28a2cb73b` |
| `POLISH-33-PAGE-WIDTH` | `7611b7ad67c492333fc3037000c9a9ee1cbd106a2691101dac05022fd47409a5` | `fa4d4d8e46c1f87e0aa4b370b1cc70e10b435bd3` |
| `POLISH-46-SECOND-LESSON` | `2f184f63b411f12406e7411fc2b9f68a0a16f65b0da7f574cd7b2dab7f7165a7` | `03d261f22ffd598a58f7330a8bbc54d9bf33f675` |
| `POLISH-48-SETTLING-IN` | `a10db263d9ab09a7d5751e892b725c4b01f9428c0e47ac4bbb361e452406c9a7` | `76d497391a2bb0e8874c9c173040f1daf5885f63` |
| `POLISH-22-SMALL-PODIUM` | `dfb79f83efc41e37e40e9f5f62e0568e9a7c26ef0e21e59f14f92092b3e75a70` | `c96e95576a3717f6ab191532d73c7178e9a55ae2` |
| `POLISH-COMBINED-SIX` | `fc92d8d0935d2349b1c52a9c55d2bf78ef508ea4fc4dd83fd06473645939607a` | `edf59f8f3a4b0572336b9e3448083d21a88556b8` |

**Pictures.** [pictures](pictures) has before and after, side by side, for each row, from the demo school with made-up students: laptop size in light and dark, and a phone in light. "After" is with all six patches in, so a picture for one row also shows the others.

**When more than one goes in.** The code merges by itself. Ledger records under `docs/plans/switch-ledger` that two patches both add need both sides kept: 7 with 20 and 33; 33, 46 and 48. The same holds with the new-view stack P1 to P25. The combined patch has this done.

**With pull request 928 (accessibility, teachers' screens), row 20 stops in a product file,** `src/TeacherSidebar.jsx`, because both stop cutting off the same menu name. Take row 20's side: the icon ends with `</span>}`, once, and the line with the name stays as it is on both sides. Keeping both sides there gives broken code. One ledger record of that file then has to be cut again: `6ffd5d050c9bdd9f` goes and `6b615abf839430e3` takes its place, with the same box and words. [row-20-with-928](row-20-with-928/against-main-with-928.diff) is the result as a diff against main `5f52032a5` with #928 (`14ba2d47c`); its tree is `1a7ff04a54e5`, ledger exit 0, 161 related tests pass, lint and build exit 0. Rows 7 and 33 stop with #928 only in ledger records; rows 22, 46 and 48 do not stop. Audit nine found this.

**Where the saved bytes come from.** Rows 33, 46 and 48 also remove styles that nothing draws: the sample page this app was started from, an old compact menu, and old algebra effects.

**Left as it was.** Students' pages keep their column (row 33): the exam calculator's place is worked out from it. The administrator's page keeps its strips. The Walkthrough tab still counts students who have not started from the first minute. In a small game the names of the others stay hidden: that is the privacy rule.

## Checks, on all six together

- Lint and build exit 0; switch ledger exit 0 for every patch and for the six together.
- `npm run test:platform`: 22,122 tests, 22,120 pass, 0 fail, 2 skipped. **Run on the six together only;** each patch by itself ran the tests related to it.
- 16 teacher browser journeys pass. `assignmentChromeJourneys` stopped once, when a temporary page added to the watched folder reloaded its browser; it passes on a clean second run.
- Accessibility: landmarks and live-class tabs pass; the teacher screens' sweep has 1,260 passing checks, 0 findings, 0 errors, on laptop and phone, in light, dark and forced colours.
- Home, usual view, in the first minutes of a class with 30 students and two lessons that day: 8.0 screens become 5.8 on a laptop, and 16.6 become 13.0 on a phone.
- Against main `870b3d781`: every patch merges without a stop. Against pull requests 901, 925 and 926: stops only in ledger records, and in `tests/browser/teacherWorkflow/fixture.js` with 901 (row 46). Keep both sides.
- Not checked: a real school's data, a real projector, Safari or Firefox.
