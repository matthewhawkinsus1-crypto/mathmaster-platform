# The state's rubric for supplemental math: a first look at where we stand

> **Research to inform the owner. It is not legal advice, to the owner or to anyone else.** Written on 22 December 2026 by an AI assistant. **This is not a score.** Only trained state reviewers score. I read the rubric and our code and documents; I did not play the lessons against it.

**Source, read 22 December 2026:** [Supplemental Mathematics K–12 Quality Rubric][supmath], "Approved by the State Board of Education on November 22, 2024", updated 14 February 2025. The [Cycle 2027 request document][rfim27] names it as the rubric for supplemental math. It has 63 checks in the grades 6–12 column. A few apply only to fixed ("static"), self-adjusting ("adaptive") or dual language products.

**How it is used:** "For all subjects except supplemental reading language arts, materials will be evaluated against the entire rubric." A publisher gives "at least two examples per indicator guidance". "The SBOE has not established a minimum quality score required for approval" ([request document][rfim27]).

**What it tells us, in short:** our strong side is what students do. Our weak side is what is written for teachers, leaders and families. Most of the missing pieces are documents, not product features, and a coordinator would welcome the same documents.

| Part | What it asks for, in plain words | First look | Why |
|---|---|---|---|
| 1.1 Course design | An alignment guide, an implementation guide, a standards guide with "recommended skill entry points based on diagnostic assessment results", unit and lesson study guides, and guidance for school leaders | **Mostly missing** | The [alignment summary](../../commercial/teks-staar-alignment-summary.md) counts standards. It is not a guide. Links between grades exist as data only. |
| 1.2 Lesson design | Lesson plans with objectives, timing, materials and assessments tied to the TEKS and ELPS. Also "support for families in Spanish and English for each unit" | **Partly** | Algebra lessons have parts and standards. **Missing:** ELPS, and family pages in either language. |
| 2.1 Assessments | The purpose of each kind of test, how to give it, "printable versions and accommodations" teachers can switch on or off, starting tests and checks along the way | **Partly** | Read aloud, language help and calculators can be set per student (`functions/shared/supportCatalog.mjs`). Worksheets can be printed. **Missing:** a written guide to each test type. |
| 2.2 Using the data | Scoring help with a "rationale for each correct and incorrect response", what to do next, and tools for teachers **and students** to track growth | **Partly** | Wrong-answer patterns are recorded for many question types ([how](../../architecture/MISCONCEPTION_EVIDENCE.md)), not for every wrong answer. Teachers see mastery. Student goals have no screen yet. |
| 3.1 Support and stretch | Teacher guidance for students who are behind, for vocabulary, and for students who are ahead; supports that can be switched on and off | **Partly** | The supports are a strength. The written guidance is thin. |
| 3.2 Teaching methods | Prompts for direct teaching, small-group help, extension, and quick feedback | **Partly** | Worked examples that play inside the tool ([how](../../platform/WORKED_EXAMPLES.md)). Little written for the teacher. |
| 3.3 Emergent bilingual students | Help "for all levels of language proficiency" as set by the ELPS; guidance for bilingual and ESL programs | **Mostly missing** | Spanish for some content, vocabulary and sentence frames. **Nothing is mapped to the ELPS.** |
| 4.1 Depth | Practice that shows real understanding and gets harder | **Partly** | Every question family has a depth level. In grades 6 to 8 only 12 in each grade are at the highest level we use (DOK 3). |
| 4.2 Links between ideas | Links across the grade, across years, and to what students already know | **Partly** | The links between standards are in the data. Lessons do not state them. |
| 4.3 Spaced and mixed practice | Earlier skills come back, mixed with new ones | **Not checked** | My Math Path is designed to bring standards back. I did not test that it does so as the rubric describes. |
| 5.1 Understanding | Real situations, models, and new contexts | **Likely a strength** | Graphs, balance, planes and other hands-on tools. Not scored. |
| 5.2 Fluency | Practice for speed and accuracy; comparing methods; choosing "the most efficient approaches" | **Partly** | Practice, yes. Comparing methods: not checked. |
| 5.3 Balance | A written statement of how understanding and skill are balanced; moving from models to symbols | **Partly** | The tools do it. The written statement is missing. |
| 5.4 Math language | Vocabulary, talk between students, model answers to questions | **Mostly missing** | Vocabulary help and sentence frames exist. **Missing:** guidance for class talk and sample student answers. |
| 5.5 Process standards | The seven process standards built in, described, and listed for each lesson | **Mostly missing** | They are loaded, but no question family assesses them, and I found no lesson-by-lesson list. |
| 6.1 Student confidence | Sticking with a problem, several ways to solve, writing and talking about math | **Partly** | Step-by-step work and more than one try. Little writing or talk. |
| 6.2 Productive struggle | Teacher prompts for sharing methods and for feedback on expected mistakes | **Partly** | The data on mistakes exists. The prompts do not. |

## What to write first

These help a coordinator now, whether or not we ever apply:

1. **A year at a glance** for Algebra I: units, lessons, standards, days. (Part 1.1)
2. **A two-page guide to our assessments:** what each kind is for and how to give it. This is also where the practice-test limit belongs. (2.1)
3. **A one-page family sheet per unit, in English and Spanish.** (1.2)
4. **A process standards and ELPS line** on each lesson. (3.3, 5.5)
5. **Three teacher prompts per lesson** for expected mistakes. (6.2)

## The suitability rubric, applied to us

**Source:** [Suitability Rubric][suit], approved 22 November 2024, read 22 December 2026. Section 1 lists what is not allowed and applies to supplements. Section 2 asks for positive evidence, and "supplemental mathematics" is left out of it.

| Section 1 asks | For us |
|---|---|
| The material "is not designed to comply with common core state standards" | I searched the product code, the teacher lesson files and the sales pages for "Common Core" and "CCSS" and found neither. |
| Nothing contrary to preparing students for self-government; no banned concepts; no forced political activity; nothing harmful or obscene; parents' rights respected | Math carries little risk. **No one has read every word problem for this.** |
| Help a school follow the children's internet law: linked sites checked, a way to manage "user-generated sections", and "written assurances or certifications of their material's CIPA compliance" | **Missing:** the written assurance. Teachers' own text is not screened. |

[supmath]: https://sboe.texas.gov/state-board-of-education/imra/imra25-supplemental-math-k12-sboe-approved-quality-rubric.pdf
[suit]: https://sboe.texas.gov/state-board-of-education/imra/imra25-sboe-suitability-rubric-approved-11-22-24.pdf
[rfim27]: https://sboe.texas.gov/state-board-of-education/imra/imra-cycle-2027-rfim.pdf
