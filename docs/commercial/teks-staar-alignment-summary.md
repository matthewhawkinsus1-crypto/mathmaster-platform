# TEKS and STAAR alignment: one-page summary

**Status:** DRAFT, facts only, counted from the repository's own data on 2026-12-10 (branch `claude/district-platform-phase2`). **It has not been reviewed by a curriculum specialist, and it claims no endorsement by the Texas Education Agency.** "Aligned" below means "tagged to that standard by its authors and checked by the platform's own audits"; it does not mean an outside party has verified the alignment.

## What is in the platform

**The standards are loaded as data.** The Texas Essential Knowledge and Skills for five mathematics courses, each expectation with its code, strand and wording (`functions/shared/texasStandards.mjs`):

| Course | State rule cited in the data | Expectations loaded | Process standards | Content standards |
| --- | --- | --- | --- | --- |
| Grade 6 | 19 TAC §111.26 | 59 | 7 | 52 |
| Grade 7 | 19 TAC §111.27 | 50 | 7 | 43 |
| Grade 8 | 19 TAC §111.28 | 52 | 7 | 45 |
| Algebra I | 19 TAC §111.39 | 56 | 7 | 49 (16 marked readiness, 33 supporting) |
| Algebra II | 19 TAC §111.40 | 55 | 7 | 48 |
| **Total** | | **272** | 35 | 237 |

Geometry and Precalculus have places in the course list and are marked "planned": their standards are not loaded and there is no content for them.

**Practice content (My Math Path).** The released course bank holds **1,161 question families** (`functions-path-admin/release/coursePathReleaseV2.manifest.json`). A family is a question pattern that produces many versions with different numbers, so a student who retries meets a new version. Every family names the one TEKS expectation it assesses and its depth of knowledge (DOK) level.

| Course | Question families | Content standards with at least one family | DOK 1 / 2 / 3 |
| --- | --- | --- | --- |
| Grade 6 | 237 | 45 of 52 | 90 / 135 / 12 |
| Grade 7 | 212 | 40 of 43 | 80 / 120 / 12 |
| Grade 8 | 227 | 43 of 45 | 86 / 129 / 12 |
| Algebra I | 245 | **49 of 49** | 32 / 185 / 28 |
| Algebra II | 240 | **48 of 48** | 0 / 127 / 113 |

**The standards with no practice family today** are all in the personal financial literacy strand: Grade 6: 6.14A, B, D, E, F, G, H; Grade 7: 7.13B, C, D; Grade 8: 8.12E, F. The seven process standards of each course are not assessed by families of their own.

**Teacher-built lessons and tests.** Assignments written in the platform carry their standards, course, section roles and DOK, and are checked before publishing (the "Preflight" checks). These are each district's own content, so they are not counted here.

**Algebra I and the STAAR end-of-course test**
- The Algebra I standards carry the readiness or supporting designation and the five reporting categories used for the STAAR Algebra I test (Number and Algebraic Methods; Describing and Graphing Linear Functions, Equations and Inequalities; Writing and Solving Linear Functions, Equations and Inequalities; Quadratic Functions and Equations; Exponential Functions and Equations).
- The four STAAR performance levels (Did Not Meet, Approaches, Meets, Masters) are defined in the data for reporting.
- **STAAR mode** shows a lesson or a section on a screen laid out like the STAAR online test, so students practise in a familiar layout. It is a presentation only: the questions, grading and supports are the lesson's own (`docs/handoffs/STAAR_MODE_SHELL.md`). It is not a secure test, not a released STAAR form, and does not predict a STAAR score.
- Grades 6 to 8 and Algebra II standards are not marked readiness or supporting in the data.

**Vertical alignment.** The data links each expectation to the earlier-grade expectations it builds on, which the platform uses to send a student back to a prerequisite skill and forward again (`TEXAS_VERTICAL_ALIGNMENT` in the same file).

**College, career and military readiness (CCMR) practice.** Separate question banks in the styles of four tests, alongside the course content (`functions/seeds/pathQuestionBank/`): digital SAT mathematics (664 items), ACT mathematics (136), TSIA2 mathematics (200) and the ASVAB's two mathematics sections (1,176). (An item here is one entry in the bank file; some are patterns that produce many versions.) These are original questions written to each test's published framework; they are not the publishers' questions, and the publishers have not reviewed them.

## What this summary does not claim

- That any outside body has reviewed or approved the alignment.
- That the platform covers Geometry, Precalculus or any course not listed.
- That practice results predict STAAR, SAT, ACT, TSIA2 or ASVAB results.
- That the content is aligned to any other state's standards. The platform's content is Texas-only for now (decision Q10).

## How these numbers were produced, so they can be re-checked

Standards counts: `TEXAS_STANDARDS_BY_COURSE` in `functions/shared/texasStandards.mjs`. Family counts and DOK: the `documents` of each `functions/seeds/pathQuestionBank/{course}_pathQuestionBank_seed.json`, grouped by `assessedConstruct` and `dok`; the totals match the release manifest's `courseCounts`. Deeper audits of the Algebra I alignment are in the repository root (`TEKS_FIDELITY_V2_ALGEBRA1_AUDIT.md` and its companions).

**Before this goes to a district:** have a Texas mathematics curriculum specialist read it, and decide whether to fill the financial-literacy gap or state it.
