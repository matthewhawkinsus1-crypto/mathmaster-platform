# Track 6: a district's own closed days and course list

Lane `claude/lane-t06-district-calendar`. Base `ad2e1ba374aa`. Apply with `git apply --index`, in the order A, B, D; the workflow file any time
after B. On the integrator's trial use the two `-OVER-THE-TRIAL` files in place of A and D; B and the workflow file are the same on both.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `6bc222cfcd3fd240be7dc2f2a7c3eb0b1ec73d32218cec26856efcda8e1e93c6` | the base | `e0e6a530627c` | `f7cadcb27ff7` |
| `A-OVER-THE-TRIAL.patch` | `5def0903ac3e2a66eae8c5621d28fe46d6f0ecea9b510c1d5f0c56665817c229` | the trial, 02 to 60 | `49ded93b210f` | `49d9691fa7e4` |
| `B-THE-CALENDAR-STORE.patch` | `1e47db7ecd6ecfc7a7dc03fdafa65450675a157a1a4c5e64d87b664f73a95677` | A | `f7cadcb27ff7` | `2a895fbb83f1` |
| `B-THE-CALENDAR-STORE.patch` | `1e47db7ecd6ecfc7a7dc03fdafa65450675a157a1a4c5e64d87b664f73a95677` | A over the trial | `49d9691fa7e4` | `bb9ee30355d5` |
| `D-COURSE-LIST.patch` | `d45f43ae9be46f45183e6f3d170dc0daa6922948314ac8aaa4ad28fa84219527` | B | `2a895fbb83f1` | `2511452f00db` |
| `D-OVER-THE-TRIAL.patch` | `aff3b6bf220926a7ab66a7fe8bb979aa3f6b42bb5ebfb90dce5896e96ada1cb1` | B over the trial | `bb9ee30355d5` | `f6d7e60d75b7` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, or B and D | `2a895fbb83f1` | `7d4239023529` |

One switch, `OWN_CALENDAR` (`functions/shared/closedDays.mjs`), **off**. Off, the built site is the base's, file for file, after each of A, B and D.

- **A.** Every reader of the closed days asks by district. Another district is never given the shipped days.
- **B.** The server's store for a district's calendar, at `districts/{id}/settings/calendar`. Loaded by nothing.
- **D.** A district's course list: what it leaves off is not offered for a new class or assignment. `saveClass` asks it, with the switch on only.
- **WORKFLOW.** One CI step for `npm run test:own-calendar:emulator`, and its line in the test that lists those steps. The integrator's to place.

**Do not turn the switch on with these alone:** no browser is told its calendar yet (piece C), and functions other than `saveClass` do not load it,
so a due date would be refused. The boxes and the reasons: `docs/plans/switch-ledger/notes/own-closed-days.md`.
