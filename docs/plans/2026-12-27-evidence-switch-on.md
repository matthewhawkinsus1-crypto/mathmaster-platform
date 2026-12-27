# Mastery from lesson work, switched on in the made-up school (27 December 2026)

What a coordinator would see if decision 69 (B) were on. Tried with `EV-1` (`ca06dcfe95cc`) and `EV-1-VITE` (`4982cfe205d6`) on the fourth set on main `7205e19b4`, with the switch on, in the administrator's demo school. Nothing in the patch was changed. Every name is made up.

**In short:** Students and Demand & Complexity fill, and nobody gets a level from one answer. **Analytics, the page a coordinator would open first, stays empty.** And some levels are wrong in a way a coordinator would see. **I would not switch it on yet.** Two things come first: `EV-2`, which nobody has built, and the rule behind "Above Level".

## What works

- **Students:** the Mastery column and each student's Learning Profile fill, with Below, On or Above Level ([1](2026-12-27-evidence-switch-on/01-students.jpg)).
- **Demand & Complexity fills** ([4](2026-12-27-evidence-switch-on/04-demand.jpg)). One class of 22 students: DOK 1 85% of 349 answers, DOK 2 77% of 848, DOK 3 72% of 194.
- **Nobody has mastered anything on one answer.** All 130 cases with one or two answers on a standard say "Insufficient".
- **The thin-evidence words read well** ([6](2026-12-27-evidence-switch-on/06-not-enough-work-yet.jpg)): "34 answers counted, on 2 standards. A level needs answers on 3. Practice is still suggested until then." 3 of 238 students are in that state.

## What is wrong, worst first

1. **Analytics is still empty** ([5](2026-12-27-evidence-switch-on/05-analytics-still-empty.jpg)). Every strand says "Not enough evidence", every student "Not enough work yet", and "0 of 12 pieces of classifying evidence so far". `EV-1`'s own note says Analytics, Weekly Path, the Gradebook badge and the student panel wait for `EV-2`. There is no `EV-2` patch on any branch.
2. **"Above Level" for students who are doing badly** ([2](2026-12-27-evidence-switch-on/02-above-level-at-31-percent.jpg)). Hugo Iyer: 47% of 15 DOK 1 questions, 31% of 39 DOK 2 questions, 5 of 7 hard ones. He reads "Above Level". The same page says "Did Not Meet" and "Developing" in every area.
   - **Why:** the rule looks from the hardest band down and stops at the first with 3 answers and 70% right. It never looks at the easier work. The rule is on main already, in `src/platform/profile/studentLearningProfile.js`; the patch only puts it on screen.
   - **How many:** 12 of the 125 "Above Level" students have under 70% on course-level work. 5 are "Above Level" with every area "Developing". 5 are "Below Level" with an "Advanced" area.
3. **One student, two answers.** "Above Level" on Students, and "Not enough work yet" on Weekly Path, in the Gradebook and in "Math Path" beside it ([3](2026-12-27-evidence-switch-on/03-weekly-path-same-class.jpg)). The lane that built it warned of this: `EV-1` must not be on before `EV-2`.
4. **125 of 238 students read "Above Level".** Partly fault 2, partly my made-up answers, which are generous. Do not judge the share from this school.
5. **"Advanced" can rest on three answers.** 30 of the 180 "Advanced" areas have 3 to 5 answers behind them.
6. **"Attempts" means questions answered**, and the percentage is right in the end, not on the first try. Item Analysis shows "1st attempt" for the same class, so the two never match and no word says why.
7. **CCMR Readiness** still shows "—" for course mastery beside a filled Students page. That is `EV-1C`, which waits for the owner (O23 b).
8. **"Evidence confidence: High · 2 skills with evidence"** stands beside "Not enough work yet".

**Not a fault of the patch:** under "Two independent measures" the DOK rows and the band rows show the same numbers. In the eight demo lessons I wrote, DOK 1, 2 and 3 always go with bands 2, 3 and 4. In the real lessons they differ.

## For the owner

1. Keep it off until `EV-2` is built, so a student has one level on every screen? **I recommend yes.**
2. Should "Above Level" also need 70% on course-level work? **I recommend yes.** It changes what teachers see today for students with enough practice, so it is his to decide.
