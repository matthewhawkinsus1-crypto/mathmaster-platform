# Teacher view, next pull request: rows 688, 22 and 46

Cut on main `bbd2fce5a9fd`. In this order. The last column is the same patches on main with #1006 and #1003 in (`53169f18b45c`); they apply there unchanged.

| File | sha256 (first 16) | Tree on main | The owner's yes to merge | Tree after #1006 and #1003 |
|---|---|---|---|---|
| `1-row-688-line-above-the-list.patch` | `4535b530f3f30011` | `9dc25f6fcd65` | Q519, choice A (the change; the merge follows it) | `82d5b0b5ce5b` |
| `2-row-22-small-podium.patch` | `3f9ce90ed1584572` | `ed15c8b4b53d` | Q347 | `6952e719ca65` |
| `3-row-46-second-lesson.patch` | `9898904652b8804c` | `01a6dd6993f2` | Q347 | `f69d5ba9bb9d` |

Ledger from main in one step 0. Lint 0. 6,171 related tests passed, 0 failed. No test removed.
First load, as written / as downloaded: sign-in 0 / 0, student Home -950 / -123, teacher Home -906 / -30. Row 688 alone adds 23 / 15 to teacher Home, rows 22 and 46 take more away.

## Owner-gated, not in that pull request

`owner-gated/4-new-view-names-and-buttons.patch`, `2a9b3b46a7971a13`, on top of the three: `e30057c641a3` on main, `8e48b1079843` after #1006 and #1003. Q503 is yes to the change, but the owner sees the pictures first: `../polish/new-view-names/`. Code lines as audited; only a ledger record's place moved. Ledger 0 in one step, lint 0, first load 0 / 0.
**For the owner:** may this merge, as in the pictures? Recommendation: yes.

## Not cut here

Row 48 (settling in) is built on Live Challenge rows 638 and 639, which are not on main. It follows them.

polish-screens on `01a6dd6993f2` (the three): 54 of 54. Audit eleven: TAKE on all three; TAKE on the page names once the owner has seen the pictures (its hundred-and-fifth round).

The page names on top, polish-screens on `e30057c641a3`: 54 of 54, and the related tests pass. #1006 is on main (`ec2d0ec57`) at the head the #1003 join was made on, so that join stands; all four files here still apply.

**Row 48 and row 641 (Q504, the grades 6 to 8 lane):** they apply together, but at phone size two of the browser checks then need a small change, because the card is behind the new line. It is ready, tests only: `slice-patches/ROW-641-JOIN-WITH-ROW-48.patch` on `claude/lane-grades-6-8-tools` (`203d413ad`). Whichever lands second takes it. Reported by that lane; to be read and run here when row 48 is cut again.
