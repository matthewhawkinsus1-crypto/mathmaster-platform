# Track 8: a phone's own layout for the teacher's pages

Base `ad2e1ba374aa` (tree `e0e6a530627c`). Each file by `git am`, in number order. sha256 in `SHA256SUMS`. OFF: `TEACHER_PHONE_LAYOUT` is false.

| # | Tree after | What | Waits for |
| --- | --- | --- | --- |
| `01-SWITCH-AND-GRADEBOOK` | `b10e609fbc70` | the switch, off; the Gradebook on a phone as one block a student | the audit; turning on waits for the owner (PH1, PH2) |
| `02-CLASS-GRID` | after 01: `d9f030ad8c1e` | the Class grid on a phone, one lesson at a time | the audit; turning on waits for the owner (PH1, PH4) |
| `03-STUDENTS` | after 02: `0d7eb59b8c5d` | the Students list on a phone, one block a student | the audit; turning on waits for the owner (PH1, PH5) |
| `04-CLASS-GRID-AFTER-AUDIT` | after 03: `f789ce429a68` | the audit's two findings on 02, cured. **02 must not land without it** | the audit |
| `05-MASTERY-AND-TESTS` | after 04: `1b5fac0853d7` | Item Analysis and the proctor table as blocks; the matrix keeps the name in sight | the audit; turning on waits for the owner (PH1, PH6) |
| `WORKFLOW-TEACHER-PHONE-CHECK` | after 01: `8a44e2f028d2` | one workflow file: 01's browser check runs in the `teacher-new-view` job | not to be placed yet: one last WORKFLOW file with the checks of lanes A, B and C will replace it (the lanes lead, 16:05 UTC) |

Pictures: `pictures/gradebook-before-after.jpg` (390 off, 390 on, 360 on).
`pictures/class-grid-before-after.jpg` (390 off, 390 on, 360 on in dark).
`pictures/students-before-after.jpg` (390 off, 390 on, 360 on in dark). `pictures/mastery-tests.jpg` (all with it on: Item Analysis, the matrix slid to its end, Tests).

**TO BE TAKEN FROM `on-the-line-afc3f8d44/`,** the cut on the launch line's tip. The files in this folder are the ones the audit read, on `ad2e1ba374aa`; `05` here is WITHDRAWN.

**On the launch line at `745464a64`:** 01 stops at one import line of `vite.config.js`, to be joined by hand (keep both sides); everything else of 01 to 04 applies unchanged. Nothing was run there.

`pictures/proctor-every-state.jpg`: the live proctor table on a phone, in every state, made-up students on the emulators.
