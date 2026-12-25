# WEEKLY-PATH-NAMES-LAST-FIRST

The rest of row 651. **Owner-gated.** In the gradebook, the weekly path grade writes "Ashdown, Nico", as the table above it does; it wrote "Nico Ashdown". The order of the rows does not change, and nothing sent to Google Classroom changes.

- Patch: `slice-patches/weekly-path-names/WEEKLY-PATH-NAMES-LAST-FIRST.patch`
- Base: main `ec2d0ec5700a`
- sha256: `c53d636779753045a655023eb73e17461a329ae84931ec92e792eb483fde00de`
- Tree: `f7c1c8de1ba9`

Checks on this tree: switch ledger 0, lint 0, 137 related tests with 0 fail. Full suite: running; the result goes here.
polish-screens (54 of 54) and the unchanged first load were measured on the withdrawn six-row patch, on main `bbd2fce5a9fd`. That patch held this same line. They were not run on this tree.
The picture `after.png` is from that patch too, so it also shows the week as a date, which now comes from `STUDENT-RECORDS-IN-WORDS` (walk-coordinator-admin lane). That patch applies on top of this one.

## Withdrawn: REPORT-PAGES-SAY-IT-PLAINLY

It fixed rows 651, 652, 656, 657, 658 and 666. The walk-coordinator-admin lane had already built five of them, and the week's date, with an owner's yes recorded on its page (T5, T10, T11). Its patches stand. Mine is in this branch's history at `38603751d`.
