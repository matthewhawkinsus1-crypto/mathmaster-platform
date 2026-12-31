# The built-in calendar stops at the current district

> **HELD, 31 December 2026. Do not take the two patches below.** The audit found faults in them. They are mended, and will be cut again once the whole suite is clean on the mended tree.

**31 December 2026. One change behind a pair of switches, both off, and its checks. NOT APPLIED anywhere.** The owner said yes to the direction (Q907). Its merge and its turning on come back to him. Emulators and made-up people only.

MathMaster has one school calendar built in: the current district's closed days, and its weekly plan for Algebra I and II. Today every district gets it. A demo teacher read "2026-27 district calendar is active", and the demo's own saved pacing was ignored.

**With the pair on, another district gets no course calendar, and weekends are its only closed days. The current district sees no change, off or on.**

## Order

| Patch | Goes on | sha256 | Tree after |
|---|---|---|---|
| `01-the-built-in-calendar-is-one-districts.patch` | the tree after 06 of [demo-screens-on-second-settings](../demo-screens-on-second-settings/README.md) (`db55d10eeaa3`) | `2203b4fa64c424a6ac74190ff76503a91cee5f73301ad4b6096f7be3cd8c3905` | `eaa4869b9ed1dd52ce592e942ec3c6ca936ffdc1` |
| the same | after 08, the screens' switch (`4e349d3b3a50`) | | `2cce78e8e07ca593905df4f83d96c17e3d05f3b1` |
| `02-the-checks.patch` (tests only) | the tree after 06, then 01 here, the rehearsal, the screens' 07 and 10 (`dd54e9e6378f`) | `47f5bac85b16147d4c10d8a03cee8b27cc1253c63cda16404ac03f3a1dcc7ca4` | `0f4893d097766e4f73eca56add6b9b7dc6f6b026` |

01 and the screens' 08 apply in either order and end in the same tree.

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
| The pair's own tests: every reader for the current district, off and on, day by day; the server's short week and the browser's | 8 of 8 |
| The switch ledger after 01 | clean, box a |
| The browser walk with the calendar's checks, at 1280 by 800, 1366 by 768 and 390 by 844 | 60 checks at each, 0 findings, nothing cut off sideways |
| The rehearsal, with the 15 January example | 14 of 14 |
| The whole platform suite and the tools' tests, on the last tree | still running |

## What to know before it goes on

- **A script run by an operator, outside any request, reads the built-in calendar as before.** So does a request that names no known district.
- **A page left open from before the switch** still plans with the built-in calendar until it is loaded again. At worst the server refuses a short week it asks for.
- **Two dates are not in it:** the end of the school year used to shorten answer histories, and the late pass's stand-in for the start of the marking period. They belong to a district's own calendar: [the page](../../docs/plans/2026-12-31-a-districts-own-calendar.md). The first must be mended before any second district's school year ends.

## Not run

- Safari and Firefox, and a real phone.
- A real sign-in with Google.
- Anything on a real project.
