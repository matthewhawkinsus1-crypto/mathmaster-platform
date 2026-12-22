# DEMO-LIBRARY-TRUE: the demo Library holds only lessons with questions of their own

The owner's ruling Q187, 2026-12-22. Made-up demo data and tests only; nothing in `src/` or `functions/`.

**The base is not `main`.** `main` has only the demo school's plan, not the demo school. It lives on
`claude/district-platform-phase2`; this patch is cut on that branch at `57aa2b006`. The preview branch carries the
same change on its own copy.

| Patch | sha256 |
| --- | --- |
| `DEMO-LIBRARY-TRUE.patch` | `025e97a833444acc0b1e90f91bf5fbf9a18794b46189ca4bd44e102bb85a86fa` |
| `DEMO-SIX-LESSONS.patch` (after it) | `d49e362528300bd4c6a85e8a6a84663f8902fefd96deac248149f85fe6f3159e` |

| | Before | After |
| --- | --- | --- |
| Lessons in the demo Library | 27; 23 held the same six questions | 4, each its own |
| Lessons in the preview's Library | 34 | 11: those 4, and the preview's 7 |
| "Assign to class" | "Quadratics — Lesson 1" and "Two-Step Equations — Practice" | "Two-Step Equations — Practice" only |
| Algebra II live room | 22 students on a removed lesson | the same 22 on today's 3×3 Systems lesson |
| Algebra II grades, TEAMS export history, one student's support evidence | two months of it, all on removed lessons | gone with those lessons |

**The four:** Two-Step Equations on the Balance; Linear Equations and Functions — STAAR Review; Two-Step Equations —
Practice; 3×3 Systems: Planes & Elimination. **The preview's seven more:** Everything in One Lesson, Solving
Inequalities, Solving for a Variable, Variables on Both Sides, One-Step Equations, Quiz: Slope, Distributing to Solve.

The button shows only on a lesson no class has yet, so an assigned lesson does not have it. That is how the real
Library works.

Two steps of `demoSchoolJourneys.mjs` opened removed lessons and now open the 3×3 lesson; what they check is the same.

**Ran on phase 2 with the patch:** `npm run test:demo-school`, all 23 steps; the demo school, session reads, Action
Center, harness and demo people tests. The emulator test of the demo district seeder: 7 of 7.

# DEMO-SIX-LESSONS: two more real lessons, and an Algebra II class with grades

Goes on top of DEMO-LIBRARY-TRUE. Made-up data and tests only; nothing in `src/` or `functions/`.

- **Library: six lessons.** Added: Remainder & Factor Theorems (Algebra II, last week's, closed) and Solving Linear
  Equations (Algebra I, Period 5, today's), both from the real lesson files through the real import.
- **Algebra II's work** (`demoSchoolAlgebraTwo.js`). On Remainder & Factor: 23 of 30 finished, 7 part done, 3 late, one
  Recovery, one support evidence record, and the export of its grades. On today's 3×3 lesson: 21 students part way, the
  same as the live room says. Every answer goes through the product's own code for grading it, accepting it, Recovery and
  Grade Export, so a change there that would refuse one stops the demo school's test.
- **Limits.** The browser keeps about 5 MB, so the copy of each answer that the teacher's inspector shows is kept for ten
  of the thirty students; every student has grades. The page grades about 1,000 answers as it opens, which takes a few
  seconds. The demo district seeder adds the two lessons but still replays only the Algebra I class's work.
- **One check changed with care.** The seeder test searches everything it wrote for "pin", "passcode", "hash" and "salt".
  Four words in the new lessons contain "pin" (grouping, dropping, skipping, stopping); only those are set aside.

**Ran on phase 2 with both patches:** `npm run test:demo-school`, every step; `npm run test:demo-district-seed:emulator`,
7 of 7; the demo school and harness tests; every weekday in two time zones. The preview leaves out the seeder's three
files, which it does not have.
