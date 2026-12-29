# A district is paced by its own calendars, or by none

The owner's yes to building it, off: Q684, 29 December 2026; to the sentence a district with no calendar reads: Q324.
The switch is `PACING_BY_DISTRICT` (`functions/shared/pacingCalendars.mjs`), off. All boxes are (b).

- The calendars the program ships are one district's 2026-27 dates, chosen by course alone. The new module lists which
  district paces by which set. A district not listed has none, and is paced by the even spread.
- Off, the server is answered the shipped set whatever the record says, and the browser's constant is `false`.
- The first cut (audit nine, 23 December) had no switch of its own. It went by `BROWSER_CARRIES_DISTRICT`, which was
  off then and is on now, so it would have shipped on.
- It also fetched a small file during sign-in, and a failed fetch signed the person out. The list is now in the build:
  nothing is fetched. AuthProvider.jsx does not name the browser's district switch, so that guard is as it was.
- The set is no longer a setting of the district's profile. A calendar is code, so its line is too; the stored
  district record, its checks and its fingerprint are untouched.
- With no calendar and no saved position the server now plans a short week, as the student's screen does. It refused
  one before, which would have left a student in such a district without a graded week.

Not in it: the school year's closed days (due dates, Live Class, Ask My Teacher, class time) are still one district's.
