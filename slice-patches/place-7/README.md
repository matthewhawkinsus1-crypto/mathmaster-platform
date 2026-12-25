# Place 7: lighter Home, the grading fixes, and small decimals in two tools

Eight patches for main `d2dd8fd1da66` (tree `84ecd22acf8f`), each on the one above it: `git apply --index`.
End tree `728a75a1aacc4e996aaa2a60f60830b54b79437f`. **One pull request.** Audit ten: TAKE, all eight; all nine trees match.

| Patch | sha256 | Tree after it | The owner's yes |
| --- | --- | --- | --- |
| `1-HOME-WITHOUT-GRADERS` | `ebf1e2e8f89b9b3069c79654f3ab4b780b37aa2b0ee9e79cf93f1f21968a0545` | `f049546294c0` | Q468, Q510 |
| `2-GRADER-LOG-AFTER-A-LETTER` | `e20cf65d668a82feb37fbade3fa792bc6cdd621627a3f029ce275b46bc1317c3` | `cfc9b33740b0` | Q510 |
| `3-GRADER-READER-KNOWS-FUNCTIONS-THREE` | `9cdbce19e66a7101452162576a765e39d791747e0fb2dbc114a2168f26e102db` | `8d2ae6c50299` | Q510 |
| `4-GRADER-POWER-BASE-IS-ONE-NUMBER` | `db0c7f2e1313d48214c76f85c66d3554ce5d37e328bc5f9b11576617c849ce6d` | `e74b0d228fa8` | Q510 |
| `5-GRADER-NEGATIVE-IN-BRACKETS` | `9e5a4c143b857a6a513b0046e54478a8f47421a4a7f5379a1c3096b0babb32dc` | `5058541e0b88` | Q510 |
| `6-GRADER-FUNCTION-POWERS-IN-FRACTIONS` | `65c6189401e8e5233afd18e7a21ef177cb5cfe0229e073191e80d9eab8a878d0` | `d53d8a10b2eb` | Q510 |
| `7-ROW-BRIDGE-SMALL-VALUES` | `72bd47f6b4a6822771271dd55ca605b3c2acd5b46f555e57da16d5d1b9a847d6` | `f8bf8de58cce` | Q488 |
| `8-ROW-SEQUENCE-SMALL-VALUES-WITH-BRIDGE` | `29e80218547e48487c58d1a7822d515068c57ae97d838c4e314b610b7e42de0a` | `728a75a1aacc` | Q488 |

1 to 6 are the new courses lane's and 7 is the tool sample lane's, all as cut. 8 is that lane's
`ROW-SEQUENCE-SMALL-VALUES-AFTER-SET-A` (`4d3163150840`) with two switch ledger records joined to 7's; no code or test
line differs.

**Marks change, in the browser and on the server:** Functions go out with or before Hosting. Nothing stored is marked again.

## Checks, on the end tree

- Switch ledger from main over all eight in one step: exit 0. Over 7 and 8 alone: exit 0.
- The CI job `polish-screens`: all 54 steps pass.
- The 257 nearest platform files: 2,942 of 2,942. `tests/tools`: 2,063 of 2,063. Callable emulator tests: 152 of 152.
- Not run: the full platform suite on this tree.

| First load, bytes downloaded | Main | With the eight |
| --- | --- | --- |
| Sign in | 137,291 | 137,234 (-57) |
| Student Home | 700,221 | 665,454 (-34,767) |
| Teacher Home | 816,358 | 781,916 (-34,442) |

## Left out: no yes by number to merge

- The four empty-answer patches. Q214 let the first two be opened and Q375 put the first of them first; the merge was
  left as a later question. On this main the first no longer applies: switch ledger records clash, no program line does.
- The small-value patches for the other eight tools, and their two follow-ups. Audited.
