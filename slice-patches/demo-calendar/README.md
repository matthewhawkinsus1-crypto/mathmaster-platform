# The built-in calendar stops at the current district

> **Audited, 31 December 2026: take, both patches.** The merge and the turning on are still the owner's.
>
> The switch ledger is clean after each patch on the one before, but not when several are judged as one change: later patches rewrite lines of the earlier ones. A pull request that carries more than one of the calendar patches needs its ledger records joined first.

**31 December 2026. One change behind a pair of switches, both off, and its checks. NOT APPLIED anywhere.** The owner said yes to the direction (Q907). Its merge and its turning on come back to him. Emulators and made-up people only.

MathMaster has one school calendar built in: the current district's closed days, and its weekly plan for Algebra I and II. Today every district gets it. A demo teacher read "2026-27 district calendar is active", and the demo's own saved pacing was ignored.

**With the pair on, another district gets no course calendar, and weekends are its only closed days. The current district sees no change, off or on.**

## Order

| Patch | Goes on | sha256 | Tree after |
|---|---|---|---|
| `01-the-built-in-calendar-is-one-districts.patch` | the tree after 06 of [demo-screens-on-second-settings](../demo-screens-on-second-settings/README.md) (`db55d10eeaa3`) | `6dfa9e51f789569f49764623e4989eaab66cfe2fa6b2a3850f424bc7c2692118` | `1eac49de5e4f3971374ef7d799cda1344767b7a2` |
| the same | after 08, the screens' switch (`4e349d3b3a50`) | | `d8bf540bec61ba1b256aa24f190eb882e5315497` |
| `02-the-checks.patch` (tests only) | the tree after 06, then 01 here, the rehearsal, the screens' 07 and 10 (`ac5aa2098c8e`) | `51b897b7d8cbfb84dca3c489e0eb7563d02c2827e3cf496e6644449fa54a66ec` | `313592e84444ed62fc81512ebacaa1ecddbf4628` |

01 and the screens' 08 apply in either order and end in the same tree. If the rehearsal is on main, 01 and 02 land together: its first check wants every later switch on.

**What the audit changed in 01.** The code is the same. One comment named a file that no browser file may name. Two tests were missing: that one server process never gives one district's units to another, and that a class with nothing saved stands where its open work stands. The older short-week test had made-up work with no standard on it, so that part of it proved nothing; it has one now.

## The pair

| Switch | Where |
|---|---|
| `CALENDAR_FOLLOWS_DISTRICT` | the browser, `src/platform/district/calendarSwitch.js` |
| `DISTRICT_TENANCY.calendarFollowsDistrict` | the server, `functions/shared/districtTenancy.mjs` |

**Both on or both off.** The server plans a short week with the same planner as the browser, and refuses a week shorter than its own. A test holds the two equal. The browser's half does nothing until `SCREENS_FOLLOW_DISTRICT` is on.

There is no patch that turns the pair on yet.

## What another district gets, with the pair on

| | Today | With the pair on |
|---|---|---|
| The Pacing screen | "2026-27 district calendar is active" | "No district calendar is in use for this course right now", and its own saved pacing counts |
| My Math Path | the current district's units | skills by topic |
| One extra school day on work due Friday 15 January 2027 | Tuesday 19 January, because the 18th is a holiday here | Monday 18 January |
| Class time, attendance, raised hands | no school on the current district's days off | school on every weekday |

## What was run

| What | Result |
|---|---|
| Pair off: the built site against the tree after 06 | 830 files, every one the same, byte for byte |
| Bytes, pair off (sign-in / student Home / teacher Home) | 137,746 / 667,382 / 788,058, change 0 / 0 / 0 |
| Bytes, screens and calendar on, against off | +308 / +1,048 / +1,246. Of that the calendar is 0 / 130 / 139 |
| The pair's own tests: every reader for the current district, off and on, day by day; the server's short week and the browser's | 10 of 10 |
| The switch ledger after 01 | clean, box a |
| The browser walk with the calendar's checks, switches on, on the new cut | 1366 by 768: 60 checks. 1280 by 800: 63. 390 by 844, there with the demo's own dates: 63. 0 findings in each |
| The rehearsal, with the 15 January example | 14 of 14 |
| The whole platform suite and the tools' tests, on the last tree (`f579435fedf8`) | 25,134 tests: 25,132 pass, 0 fail, 2 skipped (emulator tests that run elsewhere). Tools: 2,165 of 2,165. The switches were as the patches leave them, off |

## What to know before it goes on

- **A script run by an operator, outside any request, reads the built-in calendar as before.** So does a request that names no known district.
- **A page left open from before the switch** still plans with the built-in calendar until it is loaded again. At worst the server refuses a short week it asks for.
- **Two dates are not in it:** the end of the school year used to shorten answer histories, and the late pass's stand-in for the start of the marking period. They belong to a district's own calendar: [the page](../../docs/plans/2026-12-31-a-districts-own-calendar.md). The first must be mended before any second district's school year ends.

## Not run

- Safari and Firefox, and a real phone.
- A real sign-in with Google.
- Anything on a real project.
