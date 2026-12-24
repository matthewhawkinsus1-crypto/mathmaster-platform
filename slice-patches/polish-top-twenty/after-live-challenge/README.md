# Rows 34 and 35, cut to go after the Live Challenge lane's landing 4

`projector-whole-letters` again, for whichever order the integrator chooses. Take **one** of the three; `../tied-medal.patch` (row 36) goes on after any of them, unchanged.

| Take | When | sha256 | Base tree | Tree after it | Tree after `tied-medal` |
| --- | --- | --- | --- | --- | --- |
| `../projector-whole-letters.patch` | First, on main `60a4f37aa616` | `985dda6bace69212caa425c9a2053b88d0c5ad504951ea91d623bedbcb64694b` | main | `1e92b10aa4c3` | `113f846dcbc9` |
| `projector-whole-letters.AFTER-LC-LANDING-4.patch` | After #967 `bbf6e5a73bca` and `LC-LANDING-4-DEMO-2-TO-9` (`633208420369`) | `9ffdae141c8fc5e61c94618ef67c0dbd53fdc73ad3f28612de9a04fdd2fac4ee` | `76a173d393dd` | `8da4044da62c` | `f2433cca2c8f` |
| `projector-whole-letters.AFTER-LC-LANDING-4-AND-TITLE-WHOLE.patch` | After those and `PROJECTOR-TITLE-WHOLE` (`c891c3138892`, row 290) | `09b38e3d4f25db7810d37fc00b9b0c1e0c1e79c1d673b970a7a8eb01f65bc8dd` | `2a09903183d0` | `37a91e64bd2c` | `c45effc35163` |

- **The second** has the same code, note and test as the first. Only the ledger record differs: both sides are kept.
- **The third** leaves the room title's line to `PROJECTOR-TITLE-WHOLE`, unchanged, which already gives the letters room for their tails on a line of its own. This patch then mends the podium names and the "Round results" title only, and its test and note say so. Row 290 had no yes from the owner on the page read here, so this cut is for later.
- To make the third's base, `PROJECTOR-TITLE-WHOLE` was joined onto landing 4 here, in scratch only: both sides kept in the workflow's list of steps, in `pass3BrowserDriversInCi.test.mjs` and in the ledger record. That join is the integrator's to make.
- **Audit three has confirmed all three,** and `tied-medal`, trees the same as here.
