# Pacing: two designs that are not built

From the last-three-switches lane. Design only; nothing here is built, and nothing here changes for the current district until it is built, read and approved. The lead takes the owner's questions below to him as one numbered question; they are written here with this lane's recommendation.

## 1. One district's closed days, read by everyone

**What is so today.** The closed days of one district's 2026-27 year live in `functions/shared/schoolYearCalendar.mjs`. They are read without asking whose district it is by:

- on the server: the discipline tracker and the support deadline ("next school day" skips them);
- in the browser: the live class monitor and the attendance extension controls (is today a class day), Ask my teacher (when an answer is due), the class-time fact (how much of the year is covered), the school calendar keys the shell and the teacher's action center use, and the student controls migration (first full school day).

The two course calendars read them too, but those are already held to their district by the pacing-calendar patch.

**What a second district would see.** Its own holidays counted as school days, and the first district's holidays counted as closed: a deadline that lands on its holiday, a "next school day" that skips a day it is in school, attendance asked for on a day off, class time measured against another district's year. Nothing of one district's is shown to another; the dates are wrong, quietly.

**The design, three slices.**

1. **The district names its year.** The district profile gains `schoolYear`: the name of a set of closed days the program ships, or "none", the default, exactly as `pacingCalendar` does. One look-up, `closedDaysOfDistrict(district)`, beside the tenancy switches. The current district, stamped or not, gets today's set. Nothing reads it yet.
2. **The server asks it.** The discipline tracker and the support deadline take the record's own district (the stamp is on records already in hand; no new read). "None" means no closed days are known: weekends only, and the place that shows the date says so, where today it would skip days it does not know. The current district behaves the same, proved by running both with and without the stamp.
3. **The browser asks it**, behind the browser-carries-district switch, held once at sign-in beside the pacing set (the same fetched file can carry both, so the first load pays nothing). Each of the six browser places takes the held set. With the switch off each reads today's constant and the build is the same bytes.

**For the owner (with this lane's recommendation).**

- (a) For a district with no year on file, should a deadline skip weekends only and say "holidays are not known for your district", or should those features be off until a year is added? Recommended: weekends only, with the sentence.
- (b) Who enters a district's closed days: shipped in the program (as today's are), or typed by a district administrator into the district's record? Recommended: shipped, as the small step that matches the calendars. Typing is the real answer for more than a few districts and is its own design.

**Open, not checked.** Whether any stored record would need recomputing when a district's year is first named: a deadline already computed and stored, or an attendance row already written for a day that turns out to be closed. For the current district the belief is no, since its set of days does not change. How it would be checked, read-only: (1) list every writer that calls a school-day function from that module and stores the result, by reading the callers above (the support deadline and the discipline tracker are the two that store a date); (2) for each stored field, say whether a reader recomputes it or trusts it; (3) for the current district, run both writers over made-up records with the old constant and with the new look-up and compare every stored date; (4) for a district named later, the count of its records written before the naming is the number that would be wrong, and the design must say whether they are recomputed or left with a note.

## 2. A district with no calendar, and a class with no position saved

**What is so today.** In that case the planner returns no sessions, so the server has no plan of its own to check a shortened week against. A student whose week comes out shorter than the class's number of sessions is refused. In the current district this is reachable only for a course that has no calendar.

**What is cut, in words only** (the follow-on to the pacing-calendar patch; its gate is queued): in a district with no calendar the teacher's Pacing screen stops saying that no setup is required, and says to set the class's position, and what happens until then. That changes nothing in the current district.

**The real mend, not built: the server plans that case.** With no calendar and no saved position the server would make a plan of its own for the week and accept a shortened week that is no shorter than it. Which sessions that plan holds is the first thing the design must settle, and this lane has not settled it: it has not read what the student's browser proposes in that case, only that the server's planner returns nothing for it.

**What that would change in the current district.** For any course without a calendar and a class without a saved position, a short week that is refused today would be accepted. That is a visible change there: a student who today reads that the week could not be planned would instead start a shorter week. It is the reason this is its own patch with its own yes, and is not folded into the words-only follow-on.

**What it would need.** The server's plan and the browser's proposal proved to be the same plan for the same inputs (the planner is one piece of code, copied to the server, so this should be a test and not a rewrite, once the case above is settled); the teacher's sentence changed again, since the student would no longer be stopped; and a count, read-only, of classes with no saved position in courses with no calendar, to say how many classes the change reaches on its first day.
