# Three patches for one pull request

The choice outline (row 336, approved as Q347) and the Transformations Lab graph with its test (approved as Q269). The integrator opens the pull request. Nothing is merged or deployed.

## The files, in order, on main `5083a3cd6aac`

| File in `slice-patches/` | sha256 |
| --- | --- |
| `two-small-faults/ONLY-THE-CHOSEN-OPTION.patch` | `2fb149127bda1325049d3225d50eb2c3cb3164ed76990fbc368bcaee6cbdbfbf` |
| `lab-equal-units/LAB-EQUAL-UNITS.patch` | `e709a99d7d2661050166aaa774d1314792327bd9e76d6d66c7e7482545b3f2c4` |
| `lab-equal-units/LAB-EQUAL-UNITS-bar-names-test.patch` | `53ebc31ea676f151efc67b5e7b6368af4f4964963882fee0c91ba1a2549e9881` |

Tree with all three: `e14080de09cc83a56eef9bc4a7aba3274db5ee94`.

**Full platform run on that tree:** 22,489 tests, 22,487 pass, 0 fail, 2 skipped.

## Files shared with the ten open pull requests

I compared all 10 files these patches change with every file of 964, 925, 926, 958, 954, 934, 960, 962, 963 and 965.

**Only 954 shares any,** at `19680aa779e2`: `src/MultiAnswerGrader.jsx`, which merges by itself, and its ledger record, which does not, because both start the file. Whichever goes second needs the two records joined.

**If 954 goes first,** use this in place of the first patch. The code is the same and the record is joined:

| | |
| --- | --- |
| File | `slice-patches/after-954/ONLY-THE-CHOSEN-OPTION.patch` |
| sha256 | `da6f408648ad43b3272c3f206c4677d742d8d44d606014669dd2e1a0fd306a7e` |
| Joined record, `docs/plans/switch-ledger/src/MultiAnswerGrader.jsx.json` | sha256 `66dd4cdec83f179a21bf703c7dceba5ec6b9232fbad9ad053af34ee07c79d9fa` |
| Tree on 954's head with all three | `224cab650fcb6dbc8a0e98f4a3a7cb9372febfe2` |

## The trees I tried

| Base | Tree with all three | Ledger | Tests that name a changed file |
| --- | --- | --- | --- |
| main `5083a3cd6aac` | `e14080de09cc83a56eef9bc4a7aba3274db5ee94` | 0 | 623 of 623 |
| 926's head, tree `74a92766b67d`, the same three files | `c8aa482a048f905b4c4e315ab052d5506889ec51` | 0 | 623 of 623 |
| 954's head, with the joined form | `224cab650fcb6dbc8a0e98f4a3a7cb9372febfe2` | 0 | 624 of 624 |

The full run was on the first tree only. The browser checks were not run again on any of them.
