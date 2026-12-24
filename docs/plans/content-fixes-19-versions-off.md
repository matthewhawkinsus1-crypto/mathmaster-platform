# New Algebra question versions, switched off (PR-11, PR-12)

**What reaches students:** nothing, at the merge or at the next question bank publish, because every new version is marked off. To turn versions on, someone takes the marks off, raises `familyVersion`, rebuilds the release identity and publishes. That is the owner's yes.

The owner approved these in Q362 and Q359. Each patch sits on the one before it, after `PR-10-VERSION-OFF-MARK`.

| Patch | New versions | What they cover |
|---|---|---|
| `PR-11-ALGEBRA-2-BASES` | 12, in six families | bases 10 and *e* for A2.2A and A2.5A |
| `PR-12-ALGEBRA-1-PARTS` | 26, in 26 families | the 26 parts of the Algebra I standards listed below |

These replace the earlier PR-11, PR-12 and PR-13. The session that wrote those had opened lessons or test reviews, so by the [writing rule](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/claude/lane-legal-research/docs/commercial/legal-research/25-writing-our-own-lessons.md) none of its questions are used.

## Who wrote and who built

- **Written by** two new writers, each an agent that started with an empty context: one for Algebra I, one for Algebra II. Each was given the state's words, the practice bank, the writing standard, a list of answer types and a list of platform limits. No lesson, review or packet.
- **Checked:** the record of every command each writer ran was read before building. Each opened only its own folder and its own helper scripts.
- **Built by** this lane, which had seen lessons. It did not write or change a question's story or wording. When a sentence had to change, the writer changed it: "After 1 warm days" and three hints.
- **The writers' own files** are here, so anyone can compare: [Algebra I](content-fixes-19-as-written/algebra-1.md), [Algebra II](content-fixes-19-as-written/algebra-2.md).

## The 26 Algebra I parts

| Standard | Parts |
|---|---|
| A.2B | (iv), (vi) |
| A.3C | (ii), (iv), (vi), (viii), (x) |
| A.3E | (iii), (iv) |
| A.4C | (ii) |
| A.7A, A.7B, A.7C | (vi); (i); (iv) |
| A.9C | (ii) |
| A.10A | (iii), (iv), (vi) |
| A.10B, A.10C | (ii); (i), (iii) |
| A.10D, A.10E, A.10F | (i); (i); (i) |
| A.11B, A.12A, A.12C | (i); (iv); (ii) |

## Proof

- **Nothing changes today.** The same 8,652 draws from both Algebra banks, before and after, are identical. Families that had no list of versions now have their present question written as the first one.
- **Every answer is worked out again** from the words and tables the student reads, never from the stored key, in 24 draws of each version.
- **Marked by the server's own code:** right answers and their other forms are right. At least three wrong answers in each typed part, and at each point, are wrong. Every option of every choice is marked.
- **Compared with the writers' own formulas** over the allowed draws (up to 60 a question, every draw where there are fewer): no difference.
- **Planted faults:** 10, and every one turns a test red.
- **Seen in a browser** at laptop and phone width, all 38. That caught a table heading that showed `{x1}` instead of a number, and a family's old table under a new question. Both are fixed, and a test now looks for the first.
- **`familyVersion` does not change,** because no student is given a different question. It must rise when a version is turned on.

**Gates:** parked on 24 December by the integrator. The last run, with an early PR-13 on top, was on an older main: 22,991 pass, 2 skipped, 1 fail. That failure came from joining #954 with main and is fixed there. The emulators have not run on these two. A new cut on the then current main, with a full run, comes before any merge.

## What a reviewer should know

- **One test changed what it reads.** `pathTemplateWidening_a2GraphAttributes` pins every version of a family. It now pins every version students draw exactly as before, and pins the names of the versions that are off. When those are turned on, it goes red until they are described there. It also expects point labels in the old style ("Plot x = 2"), which the new labels do not use.
- **A hint may repeat a number the question already prints.** The new test helper allows that. The bank's own check is stricter, and all 38 pass it too.
- **"No like terms left" is not enforced.** `6x^2+6x-4x+5` is marked right for `6x^2+2x+5`, as on today's live questions. That is checker code: raised only.
- **A.4C(ii)** sits in the `linear-regression-error-two-points` family. All five families of that standard use the modeling tool, and this question uses boxes, because it asks for a line fitted by hand.
- **The writers' own doubts:** A.3C(iv) and (vi) are shown only by placing a point. A.10B(ii) multiplies two polynomials of degree two, the largest the standard names. A.10C(iii) has a number as its quotient. Three versions fit their family loosely: A.3E(iii), A.7C(iv) and A.12A(iv).

A Texas math specialist should read these before the coverage tables say "Yes".
