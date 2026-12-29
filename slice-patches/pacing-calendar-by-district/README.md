# A calendar for each district, switched off (29 December 2026)

`PACING-CALENDAR-BY-DISTRICT.patch`, cut on `9c9f13f819e7` (tree `3e6118ccb1e2`). **It goes only after the "after release" set.** It applies to `main` today, but its test file does not load there: `setOnlyKnownDistrict` comes with that set. Built on the owner's yes (Q684), off. Turning it on is a separate yes.

**What is wrong today:** the program ships one district's 2026-27 teaching calendars and picks one by course alone. Any district's Algebra class is timed by them, and its teacher reads "2026-27 district calendar is active."

**With `PACING_BY_DISTRICT` on:** one list says which district uses which calendars. A district that is not on it has none.

| Who | Off (as shipped) | On |
| --- | --- | --- |
| The first district, and anyone whose sign-in names no district | As today | As today |
| A teacher elsewhere, Curriculum Pacing | "2026-27 district calendar is active. Today your classes are on Module 3 ..." | "This district has no teaching calendar in MathMaster yet. Windows are spread evenly across the year until one is added." (Q324) |
| A student elsewhere, My Math Path | Timed and grouped by the first district's modules | Timed by the even spread and the lessons their teacher opens. No module of another district is named |
| The server's weekly plan and its Exit Ticket mastery check | The first district's calendars | The calendars of the class's own district, else the student's, or none |

To give a district its own calendars: ship the set, and add one line to `functions/shared/pacingCalendars.mjs`.

## Why this is not the file audit nine read

That cut (`d19016e5314f`, 23 December) had no switch of its own. It went by `BROWSER_CARRIES_DISTRICT`, which was off then and is on now. **It would have gone out switched on.** It also no longer applied.

| Audit nine's point | Here |
| --- | --- |
| A failed fetch at sign-in signed the person out | Nothing is fetched. The list is in the build |
| A student in a district with no calendar got no server week plan | They get one, as their screen does |
| The school year's closed days are still one district's for everyone | **Not in this patch.** Due dates, Live Class, Ask My Teacher and class time still use them. It needs its own row |

## Checked

- The full platform run on both patches together (tree `62b02622863b`): 25,073 tests, 25,071 pass, 0 fail, 2 skipped. Neither patch adds a skip.
- With the switch off, the pacing controls file still differs by 33 bytes (an empty wrapper; same screen, not in the first load).
- My Path Journey, the server's own week plan on a test database: 54 of 54, with the switch off and with it on.
- In a browser, with the switch on in a local copy only, the real rules and server functions and a made-up second district: a teacher and a student in each district saw what the table says. No page error.
- Eleven faults planted one at a time, and a twelfth that audit eight found uncaught: all are caught now by `tests/platform/pacingCalendarByDistrict.test.mjs`.
- The switch ledger is complete. All boxes are (b), switched off.

| First load, gzip bytes | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Before | 137,745 | 667,382 | 788,059 |
| With this patch, off | 0 | 0 | 0 |
| With it on | +75 | +155 | +155 |

| Tree | On `9c9f13f819e7` | On `main` `9c66336b559e`, to compare only |
| --- | --- | --- |
| This patch | `1f86c73ee4bf` | `bf2030a30f66` |
| After `A-COLLEAGUES-LESSON-IS-ASSIGNED` | `62b02622863b` | `ece6668b3c81` |
| After the four of the new district walk, then that one | `a9e8d55260db` | `180d84be9df2` |

## Before turning it on

- The owner's sentence says "Windows". The rest of that screen now says "parts". One word to choose.
- Not run: the other emulator suites.

`sha256 64304cb3ade2f06475e6ee4e103eaeb463d0f0f65b8714b90b3822ed2e71bd7a`
