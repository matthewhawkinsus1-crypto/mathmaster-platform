# ROW-609-MASTERY-RECORD-WORDS: delivery note

In the Student Matrix the second line of a box now reads "With My Path and tests: 100% · Secure" in place of "Record 100% · Secure". The owner's yes: Q502, as recorded on the spine's decisions page. No switch: a teacher sees it once it is merged.

- **Base:** `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce` (the firm base), tree `62ee00308b54f8d055a51159b085b55af858cb23`.
- **Patch:** `slice-patches/ROW-609-MASTERY-RECORD-WORDS.patch` (2 commits). `git am` on the base gives the same tree.
- **Head commit:** `8c7f796acd7a8d3df862892bfe86ffe757842c1b`; **tree:** `f6fcf17788bc66e29a87e64bad6d2606bfa27c20`.
- **sha256:** `48829a785f874f7e3e99a050a11dcf9c5bba4c7039e330397597f4e614107807`.

**Not changed:** both numbers and how they are worked out, the note above the matrix, the line's tooltip, the student's card and the exports.

| Check | Result |
|---|---|
| Tests that read this screen or its record | 120 tests, 120 pass |
| Full platform suite | not run: runs wait for the lead's word |
| Lint | exit 0 |
| Switch ledger | exit 0 counted from the firm base; the three changed places are box a |
| Planted fault (the old word put back) | red |
| Browser (`tests/browser/teksMathMasterRecord.mjs`) | passes at 1366 and 390 wide; the new words stay inside their box, on two lines. Also looked at in the new view's styles |
| Test names | removed 0, added 0 |
| First load | no code added: the same bytes as written. As downloaded, +12 sign-in, +15 student Home, +11 teacher Home, from changed file names only |

**Built before its claim was answered.** The lead's rule is a claim first. This went ahead without one.

## With rows 663/664 and row 665 (one pull request, the lead's word)

**Order: rows 663/664, then row 665, then this one.** Built on the firm base with the student view lane's ten patches in their order; after its last, rows 663/664, the tree is `1ce4eaa2e80f`, as its page says.

| In `slice-patches/row-609-last/` (`git apply --index`) | What was joined | Tree after |
|---|---|---|
| `1-ROW-665-ON-663-664.patch` | by hand, one line: the student's card keeps row 665's sticky place and rows 663/664's 280 pixels | `5e93b1093c3f9a4ae88965a9931e1274eb2936a0` |
| `2-ROW-609-LAST.patch` | ledger rows only, both sides kept | `8ace17da3158388ec80a4c50f966b7e28eea1ad5` |

On the last tree: 237 of 237 nearby tests, lint 0, and all three browser checks of this screen pass (this one, `matrixStudentPanel.mjs`, `standardsPageJourneys.mjs`).

**Rows 663/664 made the columns narrower; these longer words do not make the table wider.** Its least width is the same with and without them (577 pixels in the classic view, 581 in the new). They make a row taller: at 1366 wide the line takes up to 82 pixels in place of 56 in the classic view, and 31 in the new.

**Audit eleven: TAKE; the join, take with one change, made here.** The hand-joined card line now has its own ledger row, box a (Q498 and Q500), in place of the two rows it replaced. Only the ledger record differs from the join that was audited. Counted across the three patches alone, the ledger exits 0.

**Count the ledger one patch at a time,** each from the tree just under it. An earlier cut of this note said the student view lane's patches had lines with no box; counted that way, none is missing.

**Audit eleven, second cut: TAKE, as one pull request of the three.** Keep them together: the ledger exits 1 if the first join lands without the second.
