# A district's own calendar, in parts

> **Audited, 31 December 2026: take, all four.** The merge and the turning on are still the owner's.
>
> **Say in the pull request that a part of 01 is live with every switch off:** the nightly job's paging, and its warning at its limit.
>
> The switch ledger is clean after each patch on the one before, but not when several are judged as one change: later patches rewrite lines of the earlier ones. A pull request that carries more than one of the calendar patches needs its ledger records joined first.

**31 December 2026. The owner said yes to the direction (Q908). Parts 1 to 3 of [the page](../../docs/plans/2026-12-31-a-districts-own-calendar.md) are here, behind one switch, off. NOT APPLIED anywhere.** The merge and the turning on come back to the owner.

| Patch | Goes on | sha256 | Tree after |
|---|---|---|---|
| `01-no-year-of-ours-ends-another-districts.patch` | the tree after 01 of [demo-calendar](../demo-calendar/README.md) (`1eac49de5e4f`) | `90fbf31fec946a6d3db70040d23c18153e352358193a285f7357e75721dec8cf` | `159e2066fd9681e16a65ac689596344fb9fcb199` |
| `02-a-district-holds-its-own-dates.patch` | 01 | `44daabe0f6948be539cb35f9b4e60f69b5f729701ba18aecf6105a69edaaf303` | `55a19ab06d7056447779ebebb5ba818828579e8c` |
| `03-the-late-pass-asks-its-own-dates.patch` | 02 | `77ee0c68e48298830046cee96703acd7ba543ca3d28a43fa04e293014b61edd2` | `9e7bff1f1fae9ff170a800395e4a7499f5070413` |
| `04-the-checks.patch` (tests only) | the rehearsal, the screens' 07 and 10, both patches of demo-calendar, then 01 to 03 here (`9cc22a46f313`) | `029e1436fb17031f5caa9bde27ecb527e3a4fdb4a335b8a9e8f19083b11078e3` | `f579435fedf8a2092eb111b57aa1fcefe0bd7dcb` |

01 to 03 also apply after the screens' switch. If the rehearsal is on main, all four land together: its first check wants every later switch on.

**01 was cut five times the same day.** Two early cuts broke tests of main's. The audit then found that the nightly job could stop too early if its walk were ever set back to all districts at once: a first page holding only another district's records ended it, and ours were never reached. The job now reads page after page to the end. That also holds with the switch off, where the same records are cut as before. It still stops after 10 pages of 300 for each year and night, but no longer in silence: it logs a warning and answers `more: true`. **The paging and the warning are live as soon as 01 is, with every switch off.**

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

**The current district's own profile must hold no calendar.** Nothing would read it, and the browser would refuse the whole profile. A test refuses one there.

**What cannot be undone.** Once any district's record holds a calendar, Functions cannot go back to a version from before 02: the older rules would refuse that record, and its district would not be known. Undo with the switch, not with an older release.

## 03: the late pass

A Late Pass is refused on work from an earlier marking period. Work with no marking period on it is judged by its due date, against the day the period began. That day comes from TEAMS when the class has it, and otherwise from one built-in date of the current district. With the switches on, another district's own `termStarts` come before that built-in date. A district that holds no calendar is judged as today.

## 04: the checks

The rehearsal and the browser walk read the new switch as on. With `DEMO_HOLDS_DATES=1` the demo's record holds a made-up calendar in which Monday 18 and Tuesday 19 January have no school. CI runs both without it, as the demo is meant to be.

## What was run

| What | Result |
|---|---|
| The tests of 02 and 03, and of the yearly cut | 11 of 11 and 6 of 6 |
| The late pass's tests, the calendar pair's and 02's and 03's together | 239 of 239 |
| Switches off: the built site against the tree before the calendar work | 830 files, every one the same, byte for byte |
| Bytes, everything on (screens, calendar, own dates): sign-in / student Home / teacher Home | +308 / +1,394 / +1,581, of which the own dates are 0 / 346 / 335 |
| The switch ledger after each | clean, box a |
| The yearly job and the capture against the Firestore emulator, on the last tree | 8 of 8 |
| The rehearsal, the demo without dates and with them | 14 of 14 each. One extra school day from Friday 15 January ends on Monday 18 without, Wednesday 20 with |
| The browser walk with the demo's own dates, 390 by 844, switches on | 63 checks, 0 findings, nothing cut off sideways |
| The whole platform suite and the tools' tests, on the tree after 04 | 25,134 tests: 25,132 pass, 0 fail, 2 skipped (emulator tests that run elsewhere). Tools: 2,165 of 2,165. The switches were as the patches leave them, off |

## Not done

- The whole platform suite with every switch on. The rehearsal, the walks and the near tests ran with them on.
- The tool that adds a year. A real district needs it before its first August.
- Safari, Firefox and a real phone. Anything on a real project.
