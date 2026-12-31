# A district's own calendar, in parts

**31 December 2026. The owner said yes to the direction (Q908). Parts 1 and 2 of [the page](../../docs/plans/2026-12-31-a-districts-own-calendar.md) are here, behind one switch, off. NOT APPLIED anywhere.** The merge and the turning on come back to the owner.

| Patch | Goes on | sha256 | Tree after |
|---|---|---|---|
| `01-no-year-of-ours-ends-another-districts.patch` | the tree after 01 of [demo-calendar](../demo-calendar/README.md) (`eaa4869b9ed1`) | `dbd14f5fe0f4667453a8d35ce23fcf2ce2640057a688372e2f23dd33b318c791` | `133a6a40c3869e8fa9fcfd6f44bdf9570381421c` |
| `02-a-district-holds-its-own-dates.patch` | 01 | `155b2e6a8d873bf9605a3849b3e3b014eb98f54d739db02a3adb8e8296e68f3d` | `48b65f365cd8b34fe31453fb2f303975bb0e1199` |

Both also apply after the screens' switch, and after the calendar's checks.

**01 was cut again the same day.** The first cut (`25a43df977bb`) read the list of districts directly, which one of main's own tests forbids. What it does did not change.

## 01: the yearly cut of answer histories

Once a school year has ended, a nightly job cuts each answer history to its first attempt. The only last day it knows is the current district's, 21 May 2027. It would cut every other district's records by it.

**With `DISTRICT_TENANCY.districtHoldsItsCalendar` on, nothing of another district is cut.** Its new records carry no school year either. The current district's records are cut exactly as before, off or on.

- **The cost:** another district's records are kept whole until it holds its own dates. Then the job names each record's year and cuts the years that have ended.
- **The date that matters:** if a second district is open by then, the switch must be on before 21 May 2027.
- It needs no other switch.

## 02: the dates themselves

A district's profile may hold its own school years: first and last day, breaks, staff days and the start of each marking period. The rules refuse every kind of wrong day the page lists, and name each one.

With the switch on, another district's year ends on its own last day. With the calendar pair on as well, its closed days are its own, on the server and in the browser. The browser is told them at sign-in, so it needs no switch of its own.

The tool that writes a district's record prints the dates in words, each with its weekday, for a person to compare. It says that they cannot be changed afterwards.

## What was run

| What | Result |
|---|---|
| The rules, the server's days and the browser's, the yearly cut: their own tests | 8 of 8 and 4 of 4 |
| The tests of the profile, the record and its tool, the calendar pair, the short week and the answer history | 154 of 154 before the last small change; the profile's, the switches' and the ledger's again after it, 62 of 62 |
| Switch off: the built site against the tree before the calendar work | 830 files, every one the same, byte for byte |
| Bytes, off (sign-in / student Home / teacher Home) | change 0 / 0 / 0 |
| Bytes, everything on (screens, calendar, own dates) | +308 / +1,338 / +1,524. The own dates' share is 0 / 290 / 278 |
| The switch ledger after each | clean, box a |
| The yearly job against the Firestore emulator | queued |
| The whole platform suite and the tools' tests, on the tree after 02 | queued |

## Not done

- The rehearsal and the browser walk with a demo that holds its own dates.
- `termStarts` is checked and read by nothing yet. The late pass is part 3.
- The tool that adds a year. A real district needs it before its first August.
- Safari, Firefox and a real phone.
