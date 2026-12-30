# Rows 71, N1 and 70 on track 3's fifth step

The three approved patches (owner's yes, Q710: N97, N1, N96). **They apply plain on track 3's final end, and no file here has changed since audit two confirmed them** (30 December, 17:51 UTC, on the provisional end: "CONFIRMED, records only").

**Restated 30 December, 21:40 UTC, on the end that moved by one test line.** Posted end `d2941fbe7e47` (`0efb9ca4b`), track 3's end on it `48cb80b8d047`: the three files apply as they are, to `ef2d37f494a1`, `936a48f3a3dd` and **`b3c7ad67e7e3`**. Ledger 0 from `23f5bdcca`, which is main. The trees below are the same files on the end before.

**Base:** track 3's END, tree `88ea35479521a0e6f0ad2609bb72b120786979a4`: `6899d1248` with the launch list's 34 to 61 (tree `ae1bfe9d3e2f`), then `slice-patches/track-3-fifth-step/` on `claude/lane-polish-fixes-assignments-library` at `0ace1eeb76`. Rebuilt here from the files; every tree equal to that lane's.

`git am`, in this order:

| Patch | sha256 | Tree after | Same lines, outside the ledger, as |
| --- | --- | --- | --- |
| `1-ONE-TRY-SAID-ONCE.patch` (row 71) | `37158ee7e9c32d8bf49127f5d8a34313dc31e8f78d662510589208d9ba17e277` | `90094b73f90a` | `4d40862a4e17` |
| `2-QUESTION-HEADING-NOT-TOOL-NAME.patch` (N1) | `13222b0daad98e5e3fda78de8171a34e244c5d2ee44bfce69fdcd1e1e44acc23` | `630a84ea2642` | `b6983763f060` |
| `3-DRAFT-SAVED-ONLY-WHEN-TYPED.patch` (row 70) | `8686f47e287918ede14e9685d92c4265fc3afb435c73deb633a1df0915e498d8` | **`5e5edca35086`** | `fee2977d5754` |

- Each file is two mails, so `git am` and not `git apply --index`.
- **Ran on this end:** ledger 0 from `23f5bdcca`; their own test files 118 of 118. **Not run here:** the whole suite, first load, any browser.
- **For a line without row 30's eleven.** If those go in first, row 71's record in `QuestionEngine.jsx.json` will most likely need one more join.
- No switch, no server function.

On the provisional end `af1c704c6df7` they gave `6a490fe8008c`, `fe1fcc63165a` and `30e3951971ab`.
