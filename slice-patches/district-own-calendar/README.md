# A district's own calendar, in parts

> **HELD, 31 December 2026. Do not take the two patches below.** The audit found faults in them. They are mended, and will be cut again once the whole suite is clean on the mended tree.

**31 December 2026. The owner said yes to the direction (Q908). Parts 1 and 2 of [the page](../../docs/plans/2026-12-31-a-districts-own-calendar.md) are here, behind one switch, off. NOT APPLIED anywhere.** The merge and the turning on come back to the owner.

| Patch | Goes on | sha256 | Tree after |
|---|---|---|---|
| `01-no-year-of-ours-ends-another-districts.patch` | the tree after 01 of [demo-calendar](../demo-calendar/README.md) (`eaa4869b9ed1`) | `7739aa43152b56b5c34db3555e20cf3ff176206eb76b44d4df0bc68313f5cd89` | `dce162dd7eacdafeb3b07957dd4f29b699661a1c` |
| `02-a-district-holds-its-own-dates.patch` | 01 | `e8b6beef17dc0c696b5cc883791278fcd3232c94744cd8e81d7b372efdcba0c1` | `7591465a5a7ab4ab3d339fe44b6b381b189c60a5` |

Both also apply after the screens' switch, and after the calendar's checks.

**01 was cut three times the same day.** The first cut (`25a43df977bb`) read the list of districts directly. The second (`dbd14f5fe0f4`) loaded the request wrapper in a file that is not on the list of those that may. Two of main's own tests forbid those, and each caught it. What 01 does did not change. 02 was cut again on top of it.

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
