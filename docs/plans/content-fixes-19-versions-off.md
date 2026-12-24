# New Algebra question versions, switched off (PR-11, PR-12, PR-13)

**What reaches students:** nothing, at the merge or at the next question bank publish, because every new version is marked off. To turn versions on, someone takes the marks off, raises `familyVersion`, rebuilds the release identity and publishes. That is the owner's yes.

The owner approved these in Q362 (the first 25) and Q359 (the last three). Each patch sits on the one before it, after `PR-10-VERSION-OFF-MARK`.

| Patch | New versions | What they cover |
|---|---|---|
| `PR-11-ALGEBRA-2-BASES` | 12, in six families | bases 10 and *e* for A2.2A and A2.5A |
| `PR-12-ALGEBRA-1-PARTS` | 13, in eleven families | the ten parts with no question and the three partly covered |
| `PR-13-ALGEBRA-1-OWN-QUESTIONS` | 3, in three families | A.3C(x), A.3E(iv) and A.11B(i), which rested on lessons alone |

**PR-11, PR-12 and PR-13 are on hold. Do not merge them.** An earlier copy of this page said that no lesson file was used. That left out something important. The session that wrote the three questions did not open a lesson while writing them, but it had opened lessons and test reviews earlier, to fix faults in them. One was a lesson on moving linear graphs, the topic of A.3E(iv).

The [writing rule](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/claude/lane-legal-research/docs/commercial/legal-research/25-writing-our-own-lessons.md) says that a writer who has seen another lesson on the topic should hand the writing to someone who has not. So these three, and the ten other parts with no practice question of our own, need a writer who has not seen those files.

The lead ruled on 24 December 2026 that the rule also reaches PR-12, topic by topic: a question stands only if its writer can be sure of having opened no lesson, review or packet on that part. A search of the session's record found some contact with such files, or with output that named the topic, for all ten standards in PR-12. So the writer cannot be sure of any, and **all 13 go to the new writer too**.

The lead then ruled the same for PR-11. The record shows contact on A2.2A. It shows none on A2.5A, but a word search cannot prove that, so **all 12 go to a new writer as well**.

**Who writes and who builds:** two new writers, one for Algebra I (26 questions) and one for Algebra II (12). Each is given only the state's words, the practice bank, the writing standard and a list of answer types. This lane checks which files each writer opened, then builds and tests the questions without changing the stories or the wording. The sections below describe the questions being replaced.

## The thirteen in PR-12

| Part | What the student does |
|---|---|
| A.10A(iii) | adds a quadratic and a linear polynomial |
| A.10A(iv) | subtracts linear from linear |
| A.10A(vi) | subtracts linear from quadratic |
| A.10B(ii) | multiplies two quadratics |
| A.10C(i) | divides linear by linear |
| A.10C(iii) | divides quadratic by quadratic: quotient and remainder |
| A.10D(i) | rewrites a number times a linear expression |
| A.10E(i) | factors a trinomial that starts with 2, 3 or 5 |
| A.10F(i) | decides which binomial is a difference of two squares, then factors it |
| A.7B(i) | chooses the sentence that links a factor and a zero |
| A.7C(iv) | finds and describes the change from y = x² to y = (bx)² |
| A.9C(ii) | writes a model from a table with base 1/2, 1/4 or 1/5 |
| A.12C(ii) | finds terms from a recursive rule in function form |

## Proof

- **Nothing changes today.** 116,400 draws from both Algebra banks, before and after, at every difficulty target: the same questions. Eleven families had no list of versions, so their question gains a label (`coverageKey`) that students do not see.
- **Every key is worked out again** from the text the student reads, not from the stored key, for 24 draws of each version. The one exception is the two parent graphs in A2.2A, where the heights are worked out from the graph's own rule.
- **Marked by the server's own code:** the key and its other spellings are right, and at least three wrong answers in each typed box are wrong. Every option of every choice is marked.
- **Planted faults:** every one turns a test red, 10 in PR-11, 13 in PR-12 and 6 in PR-13.
- **`familyVersion` does not change,** because no student is given a different question. It must rise when a version is turned on.

**Gates:** the full run on these patches is still to come. No patch goes to audit before it.

## Found while building

- **A wrong sentence could be true.** In the A.7B(i) question, one wrong choice became true when the other zero was 1. That draw is now left out.
- **Checked in a browser, on a laptop and a 390-pixel phone:** every graph point can be placed exactly by typing its coordinates. By finger, a height such as 0.1 cannot be hit on a phone, because zoom always centres on the middle of the graph. The four exponential graph questions tell students they can type.
- **A live question gives away two of its answers.** The feedback of `mm_A2_5A_v2_exponential-compression-translation-analysis` says "Treat a=0.5 as a vertical compression". The new versions have their own feedback. The live one is raised only.

A Texas math specialist should read these before the coverage tables say "Yes".
