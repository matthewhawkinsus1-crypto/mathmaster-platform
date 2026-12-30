# Track 15, Algebra I hints: two patches, not applied

**OWNER-GATED.** Nothing here is on the line. A student sees no change until the owner says yes, and then only after a further step (below).

Base: `ad2e1ba374aa`, tree `e0e6a530627c`. Apply with `git apply --index`, in this order.

| File | What it changes | Tree after | Reaches a student when |
| --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-1-PATH.patch` | 110 hints in 88 My Math Path families | `d76c2e9a4910` | the question bank is published |
| `2-HINTS-ALGEBRA-1-LESSON-3.patch` | two hints on each of 3 questions, in the regular and Honors files of Module 2 Topic 2 Lesson 3 | `a03d0ee31f2b` | a teacher imports the lesson again |

They change no file in common, so either can go alone. No prompt, number, key, accepted answer or grader changes.

- `algebra1-before-and-after.txt`: each old hint, the new one, and why it changed.
- `algebra1-hints.mjs`: the new hints as data; it writes them into the drafts and both copies of the bank.
- `check-hints.mjs`: the count, the check and the auditor's sheet, for any course.

- `rebuild.mjs`: rebuilds what the patches leave out, for any hint lane.
- `rebuild.test.mjs`: plants faults in a scratch worktree, most of them the two auditors'. Each must stop the script for its own reason, with no box written. A clean patch must end at 0, and so must one beside a waiting draft, which is named for a person to read. All 28 cases passed on `5d8a8d11af60`, which the Algebra II auditor trusts. Since then one false stop is cured, with a case of its own: a version may give up its hint for its family's.

**The patches carry no built files.** After applying and committing them, run `node slice-patches/lane-t15-hints/rebuild.mjs --base <commit under the patches> --name HINTS-ALGEBRA-1` and commit what it stages. On the base above it gives release `course-path-v2-b3b1a7830fef5de7` and a switch ledger at 0.

**If PR-10 to PR-12 go in first, patch 1 clashes** in one place in the bank: PR-12 adds a version to eight of these families. Do not merge it by hand. Instead of patch 1:

```
node slice-patches/lane-t15-hints/algebra1-hints.mjs --root <checkout>
git apply --index --include='tests/*' --include='docs/plans/switch-ledger/notes/*' 1-HINTS-ALGEBRA-1-PATH.patch
```

Then patch 2, a commit, and `rebuild.mjs`. Tried on `PR-10-11-12-TOGETHER`: ledger at 0, and the hint, release, seed and Algebra I record tests pass, 120 of 120. On the plain base this route gives the same tree as the patch.
