# WEEKLY-PATH-NAMES-LAST-FIRST

The rest of row 651. **Owner-gated.** In the gradebook, the weekly path grade writes "Ashdown, Nico", as the table above it does; it wrote "Nico Ashdown". The order of the rows does not change, and nothing sent to Google Classroom changes.

- Patch: `slice-patches/weekly-path-names/WEEKLY-PATH-NAMES-LAST-FIRST.patch`
- Base: main `ec2d0ec5700a`
- sha256: `c53d636779753045a655023eb73e17461a329ae84931ec92e792eb483fde00de`
- Tree: `f7c1c8de1ba9`

Checks, all on this tree: switch ledger 0, lint 0; full suite 23,478 tests, 23,476 pass, 0 fail, 2 skipped; polish-screens 54 of 54. Audit eleven: take, once the owner says yes; it measured 0 bytes added to each first load.
`after.png` is this tree on a screen. It still shows the week as "2026-12-14": that half of row 651 is in `STUDENT-RECORDS-IN-WORDS` (walk-coordinator-admin lane), which applies on top of this patch.

## Withdrawn: REPORT-PAGES-SAY-IT-PLAINLY

It fixed rows 651, 652, 656, 657, 658 and 666. The walk-coordinator-admin lane had already built five of them, and the week's date, with an owner's yes recorded on its page (T5, T10, T11). Its patches stand. Mine is in this branch's history at `38603751d`.
