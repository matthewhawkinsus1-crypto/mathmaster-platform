# Track 8: a phone's own layout for the teacher's pages

Base `ad2e1ba374aa` (tree `e0e6a530627c`). Each file by `git am`, in number order. sha256 in `SHA256SUMS`. OFF: `TEACHER_PHONE_LAYOUT` is false.

| # | Tree after | What | Waits for |
| --- | --- | --- | --- |
| `01-SWITCH-AND-GRADEBOOK` | `db5e19e5c704` | the switch, off; the Gradebook on a phone as one block a student | the audit; turning on waits for the owner (PH1, PH2) |
| `02-CLASS-GRID` | after 01: `152728a4d7af` | the Class grid on a phone, one lesson at a time | the audit; turning on waits for the owner (PH1, PH4) |
| `WORKFLOW-TEACHER-PHONE-CHECK` | after 01: `9582aba007c4` | one workflow file: 01's browser check runs in the `teacher-new-view` job | not to be placed yet: one last WORKFLOW file with the checks of lanes A, B and C will replace it (the lanes lead, 16:05 UTC) |

Pictures: `pictures/gradebook-before-after.jpg` (390 off, 390 on, 360 on).
`pictures/class-grid-before-after.jpg` (390 off, 390 on, 360 on in dark).
