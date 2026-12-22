# Geometry, Precalculus and Calculus: what Texas asks, what we have, and what to build

Status: 2026-12-22, Part 1 (research). Parts 2 and 3 follow on this page. Nothing is built, and no teacher or student sees anything new.

## Part 1. What Texas asks for

### The short version

- **Geometry** is a state course with its own standards: 19 TAC §111.41, 42 content expectations and 7 process ones, one credit. The state graduation plan requires a Geometry credit.
- **Precalculus** is a state course with its own standards: §111.42, 50 content expectations and 7 process ones, one-half to one credit.
- **Calculus** has no Texas-written standards. See the three lines below.
- The full text of all 106 expectations, copied from TEA's document, is in [geometry-precalculus-standards.md](../reference/teks/geometry-precalculus-standards.md).

### Calculus, in three lines

1. Texas law does name two calculus courses, **AP Calculus AB** (§111.54) and **AP Calculus BC** (§111.55), one credit each, with Precalculus recommended first. The rule does not list what to teach. It says the content is "prescribed in the College Board Publication".
2. Both count as a third or fourth math credit. So can an IB mathematics course, and, after Algebra II, a course endorsed by a college (TEC §28.025(b-5)); a calculus class that is not AP would have to come in by a route like that one. **AP Precalculus** (§111.56) is also on the list.
3. So "Calculus standards" means choosing a framework, and the likely one is AP. **Which do you teach, or want to: AP Calculus AB, AP Calculus BC, or a college-credit (dual credit) calculus?** No calculus standard is written here until you answer.

If the answer is AP: the framework belongs to the College Board. We would cite its unit and topic numbers and say in our own words what each asks. We would not copy its text.

### What a Geometry teacher is measured by

**There is no state Geometry test.** TEA's October 2026 questions and answers list the STAAR end-of-course tests: "Algebra I, English I, English II, Biology, and U.S. History". They also use Geometry as their example of a high school course with no matching test. The program that replaces STAAR in 2027–28 does not add one: TEA's letter lists its end-of-course tests as Algebra I, Biology, English I and U.S. History.

What does measure the course:

| Measure | What it says about Geometry | What the platform has today |
|---|---|---|
| **TSIA2** (the college-readiness test) | Geometric and Spatial Reasoning is one of its four math areas. The state counts a graduate as college ready in math at 950, or below 950 with a 6 on the diagnostic. | 56 questions in that area. Each is also tied to standards from other grades, not to a Geometry standard. |
| **SAT** | Geometry and Trigonometry is one of its four math areas. The state's math mark is 530. | 32 questions in that area, all tied to grade 6 to 8 standards. |
| **ACT** | Geometry is part of the math test. The state's math mark is 22. | 8 questions named Geometry, and others on area, volume, the Pythagorean theorem, and lines and angles. |
| **PSAT** | The same kind of math as the SAT. The state's readiness list does not name it. | No separate bank. |
| **District tests** | Set by each district. | The test tools work for any course, but there are no Geometry questions to put in them. |

**The gap.** The platform's table that ties each Texas standard to these tests (`teksExamCrosswalk.js`) has rows for grades 6 to 8, Algebra I and Algebra II. It has none for Geometry or Precalculus. Tying the 42 Geometry expectations to TSIA2, SAT and ACT is a teacher's judgment, one standard at a time, and needs your review.

### Where each fact came from

| Fact | Source |
|---|---|
| Text of §111.41 and §111.42 | TEA, 19 TAC Chapter 111 Subchapter C (`docs/reference/teks/`) |
| AP Calculus and AP Precalculus | TEA, Chapter 111 Subchapter D (`docs/reference/teks/`) |
| Which courses count for graduation | [TEA, Mathematics Frequently Asked Questions](https://tea.texas.gov/educators/subject-areas/math-faq-6-4-26-0.pdf), questions 1 and 2, and [19 TAC Chapter 74, Subchapter B, August 2026](https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch074b.pdf), §74.12(b)(2) |
| End-of-course tests | [TEA, Texas Assessment Program FAQ, October 2026](https://tea.texas.gov/data-reports/student-assessment-overview/texas-assessment-program-faqs.pdf), questions 2 and 14 |
| Tests from 2027–28 | [TEA letter, Overview of House Bill 8](https://tea.texas.gov/taa-letters/overview-house-bill-8) |
| 950, 530 and 22 | [TEA, 2026 Accountability Manual, Appendix H](https://tea.texas.gov/school-and-district-leaders/accountability/academic-accountability/performance-reporting/2026-appendix-h-data-sources.pdf), Table 6.3 |
| The platform's question counts | `seed/pathQuestionBank/` (SAT, ACT and TSIA2 files), counted by area on 2026-12-22 |
| SAT and TSIA2 area names | `src/platform/assessment/examDomainRegistry.js`; not rechecked against the publishers, whose sites are not open to this environment |
