# Track 15, Algebra I hints: two patches, not applied

**OWNER-GATED.** Nothing here is on the line. A student sees no change until the owner says yes, and then only after a further step (below).

Base: `ad2e1ba374aa`, tree `e0e6a530627c`. Apply with `git apply --index`, in this order.

| File | What it changes | Tree after | Reaches a student when |
| --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-1-PATH.patch` | 104 hints in 85 My Math Path families | `7b44a2bc5bc5` | the question bank is published |
| `2-HINTS-ALGEBRA-1-LESSON-3.patch` | two hints on each of 3 questions, in the regular and Honors files of Module 2 Topic 2 Lesson 3 | `0b077f1b229a` | a teacher imports the lesson again |

They touch no file in common, so either can go alone. No prompt, number, key, accepted answer or grader changes.

- `algebra1-before-and-after.txt`: each old hint, the new one, and why it changed.
- `algebra1-hints.mjs`: the new hints as data; it writes them into the drafts and both copies of the bank.
- `check-hints.mjs`: the count, the check and the auditor's sheet, for any course.

- `rebuild.mjs`: rebuilds what the patches leave out, for any hint lane.

**The patches carry no built files.** After applying and committing them, run `node slice-patches/lane-t15-hints/rebuild.mjs --base <commit under the patches> --name HINTS-ALGEBRA-1` and commit what it stages. On the base above it gives release `course-path-v2-640e3c0be372e0e2` and a switch ledger at 0.

**If PR-10 to PR-12 go in first, patch 1 clashes** in one place in the bank: PR-12 adds a version to eight of these families. Do not merge it by hand. Instead of patch 1:

```
node slice-patches/lane-t15-hints/algebra1-hints.mjs --root <checkout>
git apply --index --include='tests/*' --include='docs/plans/switch-ledger/notes/*' 1-HINTS-ALGEBRA-1-PATH.patch
```

Then patch 2, a commit, and `rebuild.mjs`. Tried on `PR-10-11-12-TOGETHER`: ledger at 0, and the hint, release and seed tests pass, 28 of 28. On the plain base this route gives the same tree as the patch.
