# Set E, marks: rows 14 and 17 as one series

Base: the head of pull request #1013, commit `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e28206047e2742d3009e7e3ef227715c7182`. End tree: `1375e8140c4853663d3818f6e05fa6ba7c011545`. The owner's merge question: Q544, yes.

**The head of #1013 has moved since, to `6a770f227557ea267ca523c3c31ac6e0cc39773e` (one line of one test).** The five files apply on it unchanged; end tree `91623ab092aeea0a1351f63ed927efb79754015f`, ledger in one step 0. Counts: `docs/handoffs/lanes/answer-checker-survey.md`.

Take them with `git am slice-patches/set-e/*.patch` on that base; it gives the end tree.

| | Board row | File | sha256 | Tree after it |
| --- | --- | --- | --- | --- |
| 1 | 14, first | `0001-An-equation-is-solved-only-when-the-letter-stands-al.patch` | `4a6fc764386b9583901ab925277b98628160adbb28a552161670a9970acaa28a` | `fbfed6d38ab03e5d00015f9334630c3be3a43f3f` |
| 2 | 14, second | `0002-The-board-says-which-side-is-not-finished-SOLVED-BOA.patch` | `ffb8a82304bd894d4cf3e2db5be72829c5c7526cc188db39e56b2be97b883a94` | `801161c6f22551983fd44b426737aca2badd0e8a` |
| 3 | 17 a | `0003-A-similar-problem-avoids-the-answer-s-simplest-fract.patch` | `1b0ecba30d399128f87c14933429f09ee7cf97b152ad0f71489d1965426f78ec` | `fb032df4798ea4278c12a949bc2ac01c26255e77` |
| 4 | 17 b | `0004-Two-labels-of-one-Path-question-name-their-letters-P.patch` | `16d7afcd8fe56a52eea12b20dda329590ec66fb57e5cfbefd09aeff4ecd40cfb` | `109a04688717020514d9f621590e666d3ad74e26` |
| 5 | 17 c | `0005-Live-Challenge-rounds-vary-in-level-LIVE-CHALLENGE-L.patch` | `8b81a6605366db663d5e4c0163f69f9d01060e20a37302de545c5f3650f15018` | `1375e8140c4853663d3818f6e05fa6ba7c011545` |

**Row 14 is the solver lane's own cut for this base,** `claude/lane-solver-anywhere-design` at `6e14980e1`, `slice-patches/on-3ddc8150/`: `7dcef7d59c60…` and `134aee050bd2…` (it replaces `7dd52be29e40…`). Files 0001 and 0002 hold the same diffs, line for line, under a commit message; the trees are the same, `fbfed6d38ab0` and `801161c6f225`. Only git's index lines and closing signature differ.

**What joining changed: no line of code, bank or test.** The code, draft and test lines were compared with the five parts: identical.

- **Ledger records of `StepByStepAlgebraCore.jsx`:** the base's 9 rows and the board-words patch's 5, all kept.
- **Ledger records of the Algebra I bank:** all 898 of the base's rows stay and 2 are new. A third change of the labels patch is the same line of text as one already recorded, so the two share a key; that row now carries both reasons.
- **The bank's release identity** is rebuilt by `npm run release:path:build` on this base, because the base changes the bank too.
- **Ledger:** 0 from its parent for each of the five, and 0 over all in one step from the base. From main `6542e086487e` it is not 0, and cannot be until #1013 is on main.
- **Tests lost: none.** Every test name in a changed file on the base is on the end tree.

**At the release:** the server functions and the website together; no rules and no index. Then `npm run deploy:path-admin` and "Publish certified course Path release". **No round and no dry run of Live Challenge may be open at the deploy** (17 c). **Release over the break, when no class is working and nothing is due that night** (14): a page opened before still says "solved" and can spend a try. No stored work is marked again.
