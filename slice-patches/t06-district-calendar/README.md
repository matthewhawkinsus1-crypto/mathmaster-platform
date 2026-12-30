# Track 6: a district's own closed days and course list

Lane `claude/lane-t06-district-calendar`. Base `ad2e1ba374aa`. Apply with `git apply --index`, in the order A, B, D; the workflow file any time
after B. On the integrator's trial use the two `-OVER-THE-TRIAL` files in place of A and D; B and the workflow file are the same on both.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `3c295d7604f44ea06acf8c16924fd4c1a133955c2d2180f4555767248d4fb252` | the base | `e0e6a530627c` | `d7c637e68509` |
| `A-OVER-THE-TRIAL.patch` | `6a3a452ae9570bc3092e811ea5020bde9a90aa31881da1828194bfc4c79256d7` | the trial, 02 to 60 | `49ded93b210f` | `9776220cf66d` |
| `B-THE-CALENDAR-STORE.patch` | `b272307df6def9ff14c27d875db82290faad9066eb43520ad223d0f6ae5e0801` | A | `d7c637e68509` | `8ef29b58cf17` |
| `B-THE-CALENDAR-STORE.patch` | `b272307df6def9ff14c27d875db82290faad9066eb43520ad223d0f6ae5e0801` | A over the trial | `9776220cf66d` | `c31db921dd6f` |
| `D-COURSE-LIST.patch` | `790cec182f5dd620c2a3977f7af0db8c4226c6d32990d4d83fdce114a343382e` | B | `8ef29b58cf17` | `4edb637849a0` |
| `D-OVER-THE-TRIAL.patch` | `2b7c090fc55bf8750c8c7dd7a1e2e7ea3fc8c5a9929f155042929cdfdad4004f` | B over the trial | `c31db921dd6f` | `a3867a04db19` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, or B and D | `8ef29b58cf17` | `b409c4eb90cb` |

One switch, `OWN_CALENDAR` (`functions/shared/closedDays.mjs`), **off**. Off, the built site is the base's, file for file, after each of A, B and D.

- **A.** Every reader of the closed days asks by district. Another district is never given the shipped days.
- **B.** The server's store for a district's calendar, at `districts/{id}/settings/calendar`. Loaded by nothing.
- **D.** A district's course list: what it leaves off is not offered for a new class or assignment. `saveClass` asks it, with the switch on only.
- **WORKFLOW.** One CI step for `npm run test:own-calendar:emulator`, and its line in the test that lists those steps. The integrator's to place.

**Do not turn the switch on with these alone:** no browser is told its calendar yet (piece C), and functions other than `saveClass` do not load it,
so a due date would be refused. The boxes and the reasons: `docs/plans/switch-ledger/notes/own-closed-days.md`.
