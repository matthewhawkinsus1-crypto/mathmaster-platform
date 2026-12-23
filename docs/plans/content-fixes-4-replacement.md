# CONTENT-FIXES-4-EXPLANATIONS, replaced

**Do not take CONTENT-FIXES-4-EXPLANATIONS as it was cut** (sha256 `fe6c079eb7ba…`). It makes a right solution wrong. Take `CONTENT-FIXES-4-EXPLANATIONS-REPLACEMENT.patch` in its place, at the same point: after CONTENT-FIXES-3-WORDING, before 5-TAGS.

**It waits for the owner's yes to the words**, as the first one did.

## What was wrong

Algebra II Honors, "Absolute Value Transformations Bridge", a practice question. Each student gets their own numbers.

| | Text |
|---|---|
| Question, for one student | For p(x) = \|x\|, the domain is restricted to −9 ≤ x ≤ 4. What is the maximum value of p on this interval? |
| Solution on `main` | The maximum is the larger of the two endpoint absolute values. *(right)* |
| Solution in the patch as cut | Compare the endpoints: \|−3\| = 3 and \|6\| = 6. The maximum is 6. *(wrong for this student: it is 9)* |
| Solution in the replacement | Compare the endpoints: \|−9\| = 9 and \|4\| = 4. The maximum is 9. |

## What is different

Those two lines, and one new test. Every other line of the patch is the content-fixes lane's, untouched. Its later patches, 5 to 13, all apply on top, in the cut of 01:50 on 23 December. That lane's page says audits seven and eight passed patch 4 as cut.

The new test, `lessonSolutionNumbers.test.mjs`, draws every such lesson question on twelve seats and holds the solution's last line to that seat's own answer. It is red on the patch as cut.

I also looked for the same mistake in every solution and hint that patches 1 to 13 changed: fixed sums in a question that draws its numbers. This was the only one.
