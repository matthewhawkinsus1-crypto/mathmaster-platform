# DEMO-LIBRARY-TRUE: the demo Library holds only lessons with questions of their own

The owner's ruling Q187, 2026-12-22. Made-up demo data and tests only; nothing in `src/` or `functions/`.

**The base is not `main`.** `main` has only the demo school's plan, not the demo school. It lives on
`claude/district-platform-phase2`; this patch is cut on that branch at `57aa2b006`. The preview branch carries the
same change on its own copy.

| Patch | sha256 |
| --- | --- |
| `DEMO-LIBRARY-TRUE.patch` | `025e97a833444acc0b1e90f91bf5fbf9a18794b46189ca4bd44e102bb85a86fa` |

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
Center, harness and demo people tests. **Not run:** the emulator test of the demo district seeder. It reads only the
four lessons kept.
