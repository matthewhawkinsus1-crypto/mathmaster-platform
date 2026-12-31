# A district's own calendar (parts 1 and 2 are built and off; the rest is planned)

**In short.** MathMaster has one school calendar built in: the current district's. Step 1 (its own patch, off) stops it from being used for any other district. This page is step 2: a district's own dates, kept with its record. **The owner said yes to the direction on 31 December 2026 (Q908).** Parts 1 and 2 of the three below are cut: `slice-patches/district-own-calendar/`. Each part's merge, and its turning on, come back to him.

One thing must come first: **the yearly cut of answer histories (below) must not use the built-in last day for another district. It deletes attempts.**

## What a district would hold

One new setting in the district's profile, `settings.schoolCalendar`. The default is `null`: no calendar.

```json
"schoolCalendar": {
  "years": [
    {
      "id": "2027-28",
      "firstDay": "2027-08-16",
      "lastDay": "2028-05-26",
      "breaks": [{ "start": "2027-11-22", "end": "2027-11-26", "label": "Fall break" }],
      "staffDays": ["2027-10-08"],
      "termStarts": ["2027-08-16", "2027-10-11"]
    }
  ]
}
```

| Field | What it is | Who would use it |
| --- | --- | --- |
| `id` | the school year, as `2027-28` | the yearly cut: an answer history names its year this way |
| `firstDay`, `lastDay` | the first and last day students attend | class time; the yearly cut |
| `breaks` | each break or holiday: its first day, its last day, its name | everything that asks "is there school that day" |
| `staffDays` | single days with staff and no students | the same |
| `termStarts` | the first day of each marking period; may be left out | the late pass, for work that carries no marking period |

A holiday of one day is a break whose first and last day are the same. Short days are not listed: a short day is still a school day.

**What `null` means.** For the current district: the built-in calendar, as today. For any other: weekends are the only closed days, no history is ever cut, and work that carries no marking period is treated as the current one's.

**Not in it: a course calendar.** Which unit is taught in which week is lesson content, not a setting. A district without one keeps the even split and its own saved pacing.

## What the validator would refuse

The profile's validator (`functions/shared/districtProfile.mjs`) lists every problem and accepts nothing it does not know. The rules:

1. `schoolCalendar` is `null`, or an object with `years` alone: a list of 1 to 10 years.
2. A year has exactly the fields above. An unknown field is refused, so a misspelt one is never passed over.
3. Every date is a real day written `YYYY-MM-DD`: 30 February is refused.
4. `id` names two years in a row, `firstDay` falls in the first and `lastDay` in the second.
5. A year runs from 120 to 366 days. This catches a wrong year typed in one of the two.
6. Years are in order, none twice, and none overlaps the next.
7. A break's first day is not after its last. Breaks do not overlap, and all lie inside the year.
8. A break is at most 30 days. This catches a wrong month.
9. A staff day is a weekday inside the year, listed once, and not inside a break.
10. A break's name is text of 1 to 40 characters. Students may read it.
11. `termStarts`, when given, are in order, inside the year, and begin on `firstDay`.
12. `firstDay` and `lastDay` are days with school: not a weekend, a break or a staff day.

## What "at the district's birth" means for the record's writer

`scripts/write-district-record.mjs` **writes a district's record once.** Run again with anything different, it refuses. No tool changes a record today. So:

- The dates go into the district's profile file **before** its first write. The dry run prints them, and its fingerprint covers them, so what is written is what was read.
- The tool prints the dates in words too (first day, last day, each closure with its weekday, the number of school days), for a person to compare with the district's own calendar.
- Left out at birth, they cannot be added later without a new tool. **The demo's record is written without them unless this step comes first.** The demo does not need them.

**Every district needs new dates each summer, so a real one also needs that tool before its first August.** It would only add a year, or change days not yet reached. It would print what moves, need the dry run's fingerprint typed back, keep a receipt, and refuse to change a day already past.

**Why not simply add dates later.** A student's extra school days are worked out each time, not stored. A closed day added in the middle of a year moves due dates that students and families have already seen, and grading at the close moves with them.

## How the readers would get it

- **Server:** the district's profile is already at hand in every request and every job's pass. The question step 1 asks ("is this calendar another district's?") would give that district's own closed days instead of none.
- **Browser:** with the sign-in's list, which another district's teachers and students already get. If the list does not come in time, weekends alone, as in step 1.
- **Both together.** The server grades by its own dates; the screen would show another if only one side changed.

## The three parts, in order

1. **The yearly cut first.** `functions/shared/studentAnswerHistory.mjs` is handed the district and ignores it on main. With the switch on, another district's records are cut after its own last day, and never while it holds no dates.
2. **The field, its rules, the closed days and the class-time year**, on server and browser together, behind a switch.
3. **The late pass's start of the marking period**, from `termStarts`.

The tool that adds a year is a fourth part, needed before a real district's first August.

## Not checked

Part 3 was read from the code on 31 December 2026; no code was written or run for it. Not looked at: how long a list of closed days makes the sign-in's answer, and what the readiness report should say of a district with no calendar.
