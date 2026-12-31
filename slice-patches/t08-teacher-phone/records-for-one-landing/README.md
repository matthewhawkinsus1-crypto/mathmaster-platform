# One record for landing all of track 8 at once

**READY: audit TAKE, 31 December, 08:34 UTC (0 on the line's tip `4d25218b4` too, end tree `5c1049faeacd`). No app code, no test: one switch-ledger record, as a whole file to COPY IN, not a patch.** Lanes B and C clash in that file, so a patch would depend on how the clash was settled.

`docs/plans/switch-ledger/src/platform/teacher/phone/phoneLayouts.js.json`, sha256 `03318f24002a0d0d45029e314adfae58b9abe7f69c17e85bbdab63d19e0d9ab5`.

**When:** lanes A, B and C land in ONE merge. Join as `../workflow-for-a-b-c/README.md` says (both sides of `phoneLayouts.js`, one `gradeTransfer` line, the one with `teamsPhone.css`), then copy this file over the one there, commit, and run `npm run ledger:switches -- --base <the commit before track 8>`. It takes the place of step 3 there. The record is of `phoneLayouts.js` as a whole new file: if the ledger says a hunk has no box, that file was joined another way.

**Not for landing in parts:** with lane A already on the base, the record is another one. Then make it by step 3.

**Run, 31 December, the ledger in ONE step from base to end:**

| Base | What | Without this file | With it | End tree |
| --- | --- | --- | --- | --- |
| `afc3f8d44` | A, B to 15, C with C7C and C8, both workflow files | FAILS: 1 without a box, 7 gone | 0 | `b0d82998c78a`, the tree the four phone jobs passed on |
| `afc3f8d44` | the same without 15 | not run | 0 | `dda85bb4b57f` |
| `50432559f`, the line's tip at 08:26 UTC | the first row's files | FAILS, the same | 0 | `df4f742196ad` |

28 of 28 phone and ledger unit tests on the first and third. One break (the key changed): red on both. Lane A alone, and A with B to 15, need no such file: 0 in one step from both bases. Not run on `df4f742196ad`: the whole suites, any browser check.
