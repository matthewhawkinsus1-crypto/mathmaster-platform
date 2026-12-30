# The integrity review mark is not drawn on projected tiles

**The owner's yes: Q790 (30 December).** For the launch list's third step, after the Log Out wait. For audit nine to read; not to be placed before that.

"Integrity review" was drawn beside a student's name on the Large room tiles, the view a teacher projects. Now it is not, in either teacher view. The teacher's own tiles keep it, with its buttons. It is guarded as "Worth a conversation" on the same tile already was.

| Patch | sha256 | On | Tree after |
|---|---|---|---|
| `INTEGRITY-MARK-NOT-PROJECTED-for-step-3.patch` | `5a647113dc7f` | the third step's end (list at `eb49e40c0`) with the Log Out wait `50f628aac953` | `f7ffbdd508b3` |

It also goes on without the Log Out wait: `77174a0b6741`. After it, 58 to 61 and the held new-view switch still go on.

## In a browser

| | Before | With the patch |
|---|---|---|
| Real app, real rules, a teacher signed in: Classic and new view, laptop and phone | mark on the large tile, 4 of 4 | gone, 4 of 4; on the teacher's own tile, 4 of 4 |

The check, `tests/browser/teacherWorkflow/integrityMarkNotProjectedJourneys.mjs`, is a new step of the CI job `teacher` (17 seconds). Without the change it fails in all four.

- **First load:** teacher Home 2 bytes less as written, 3 more as downloaded; sign-in and student Home the same.
- Ledger 0, lint 0. No test name removed. No full run.

## Found with it, not in this patch

**The same page still names the student, lower down.** While the large tiles are on, Home's "Student Support & Intervention" panel is drawn under them, in both views. Its "Integrity Review" card gives the student's name and the reasons ("6 unusually fast independent correct responses"), one short scroll below the tiles; at laptop size its heading can be on the same screen as the last tiles. The yes was for the mark on the tiles, so this is left as it is. **Recommended:** do not draw that panel while projecting, as Home already does with late answers.
