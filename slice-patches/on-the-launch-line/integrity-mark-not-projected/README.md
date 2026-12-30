# The integrity review mark and the support panel are not projected

**The owner's yes: Q790 (30 December).** For the step after track 3 on the launch line, on top of the Log Out wait. **Audit nine: TAKE, nothing owed.** The support panel is a second patch, below.

"Integrity review" was drawn beside a student's name on the Large room tiles, the view a teacher projects. Now it is not, in either teacher view. The teacher's own tiles keep it, with its buttons. It is guarded as "Worth a conversation" on the same tile already was.

| Patch | sha256 | On | Tree after |
|---|---|---|---|
| `INTEGRITY-MARK-NOT-PROJECTED.patch` | `5a647113dc7f` | the fourth step's end `d2941fbe7e47` (list at `0efb9ca4b`) with the Log Out wait `50f628aac953`: `383416eaf796` | `c2cdf1dce1ec` |

It also goes on without the Log Out wait.

## In a browser

| | Before | With the patch |
|---|---|---|
| Real app, real rules, a teacher signed in: Classic and new view, laptop and phone | mark on the large tile, 4 of 4 | gone, 4 of 4; on the teacher's own tile, 4 of 4 |

The check, `tests/browser/teacherWorkflow/integrityMarkNotProjectedJourneys.mjs`, is a new step of the CI job `teacher` (17 seconds). Without the change it fails in all four.

- **First load:** teacher Home 2 bytes less as written, 3 more as downloaded; sign-in and student Home the same.
- Ledger 0, lint 0. No test name removed. No full run.

## The support panel below the tiles

**The owner's yes: Q837 (30 December).** **Audit nine: TAKE, nothing owed.**

While the large tiles were on, Home's "Student Support & Intervention" panel was drawn under them, in both views. It names students and says why ("6 unusually fast independent correct responses"), one short scroll down. Now Home leaves it out while projecting, as it already does with late answers. It is back with the teacher's own tiles.

| Patch | sha256 | On | Tree after |
|---|---|---|---|
| `SUPPORT-PANEL-NOT-PROJECTED.patch` | `5a10e6a830ae` | the mark's end, `c2cdf1dce1ec` | `91dffe16debb` |

- The mark's own browser check now holds the panel too, and that nothing on the page speaks of integrity while projecting. Without the change it fails in both views at both sizes. No new CI step.
- **Known:** a note half typed in that panel is lost when the large tiles go on (audit nine read it in the code; not tried).
- **First load:** teacher Home 4 bytes more (4 downloaded); the rest the same.
- CI jobs run here with all four patches on: `teacher` (12 steps), `polish-screens` (28), `polish-screens-2` (31), `teacher-new-view` (3): 0 failed.
- Ledger 0. No test name removed. No full run.
