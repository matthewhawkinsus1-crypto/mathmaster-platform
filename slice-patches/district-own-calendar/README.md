# A district's own calendar, in parts

**31 December 2026. The owner said yes to the direction (Q908). Part 1 of the parts in [the page](../../docs/plans/2026-12-31-a-districts-own-calendar.md) is here, behind its own switch, off. NOT APPLIED anywhere.** Its merge and its turning on come back to the owner.

| Patch | Goes on | sha256 | Tree after |
|---|---|---|---|
| `01-no-year-of-ours-ends-another-districts.patch` | the tree after 01 of [demo-calendar](../demo-calendar/README.md) (`eaa4869b9ed1`) | `25a43df977bb4a29a310d9e87c371c2515588fdf55417624acd9c847d4ce49fd` | `a3ae17149da1a042614c5ec61384ce1345a82dc4` |

## 01: the yearly cut of answer histories

Once a school year has ended, a nightly job cuts each answer history to its first attempt. The only last day it knows is the current district's, 21 May 2027. It would cut every other district's records by it.

**With `DISTRICT_TENANCY.districtHoldsItsCalendar` on, nothing of another district is cut.** Its new records carry no school year either. The current district's records are cut exactly as before, off or on.

- **The cost:** another district's records are kept whole until it holds its own dates. Then the job names each record's year and cuts the years that have ended.
- **The date that matters:** if a second district is open by then, the switch must be on before 21 May 2027.
- It needs no other switch.

| What was run | Result |
|---|---|
| Its own tests and the tests of the job, the job's walk, the switches and the ledger | 76 of 76, and the answer history's own file passes |
| The switch ledger | clean, box a |
| The job against the Firestore emulator | NOT YET RUN on this tree |
| The whole platform suite and the tools' tests | NOT YET RUN on this tree |

## Not built yet

The district's own dates, the readers of them, the late pass's start of the marking period, and the tool that adds a year.
