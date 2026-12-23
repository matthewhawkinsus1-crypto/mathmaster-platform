# A teacher reading a student's week is not spoken to as the student

**The owner said yes (Q297, 23 December, told by the integrator). Audit nine: TAKE.** The goals lane's three have the yes too (Q302). All four land as one pull request after #901; on main `dc8f618d28a3` with #901 the tree is `18f5a53a9f0a`. Two faults were reported; only the second needs a patch.

## Fault 1: "Open full student record" only closes the panel

Confirmed on main `5e709c6d28ac`, and **already mended by #925**. `tests/browser/teacherWorkflow/fullStudentRecordJourneys.mjs` exits 1 on that main (8 findings: both teacher views, from Students, Find, another class and the assignment page; the record never opens) and exits 0 on the landing tree with #925 in it. Nothing to add.

## Fault 2: "Your weekly target" and "This goes to your teacher", said to the teacher

Confirmed on main `5e709c6d28ac`, Students, a student, My Math Path. The goals lane's three held patches do not touch these words: with them in place the same check is still red. `TEACHER-READS-THE-WEEK.patch` goes on top of them and changes what they do not.

### The order

1. The goals lane's given-week patch, then its greeting patch (`claude/lane-goal-setting-build`, `slice-patches/given-week/`). Its third, "planned is not the given week", can be in or out.
2. `TEACHER-READS-THE-WEEK.patch`. Never without those two: it uses the `teacherView` they add.

| base | what to apply | tree |
|---|---|---|
| main `0d0883f236ff` (newest) | all three, then this | `76e52ebc67545fceaabeb2737f74615615febbb3` |
| main `0d0883f236ff` + #901 | all three, then this | `9d82e7e34cd68af83ee322781c97d312b1b1e3ae` |
| main `0d0883f236ff` + #901 and #925 | all three, then this | `b82ffbab470ab7b18838b1209a0c294ff85eb7b0` |
| main `474dd9eef` | all three, then this | `c01736fc187a1ad2f3b15c481ec8d82aea969c1a` |
| main `5e709c6d28ac` | given week + greeting, then this | `0d66dcd6f1db6e00f4a85d3a76af999eea8cb005` |
| main `5e709c6d28ac` | all three, then this | `7e1f052f080b932fa89bb045d492b884aabebb7b` |
| main + #901, #925, #926, #928 (`13d12254167b`) | `GOALS-THREE-on-the-four.patch`, giving `c864febec431`, then this | `9f36871a1db5086f0992e33147447ea16ef16d5a` |

After #926 lands, the goals lane's patches meet it in two test helpers (`fakeFunctions.js`, `inertFirebase.mjs`). `GOALS-THREE-on-the-four.patch` is those same three patches with both sides kept in those two files; the app code in it is the goals lane's, unchanged. **Those two joins were made by hand and need audit nine's reading.**

| patch | sha256 |
|---|---|
| `TEACHER-READS-THE-WEEK.patch` | `75f311d7a4fc` |
| `GOALS-THREE-on-the-four.patch` | `48e5d4679bd8` |

### What the owner is asked to say yes to

For a teacher only, in Classic and in the new view:

| The student reads | The teacher would read |
|---|---|
| Your weekly target | Weekly target |
| Your Weekly Math Path | Weekly Math Path |
| Finish 1 more session to earn at least 80. | 1 more session to earn at least 80. |
| This goes to your teacher when the week closes on Thursday night. | The grade is final when the week closes on Thursday night. |
| View and continue this week's Path | View this week's Path |
| Your skills map | Skills map |
| Recommended for you | Recommended |

**One control is kept away from a teacher.** With the given-week patch alone, a teacher would be offered the student's own swap ("Want something else?"). The pick is saved nowhere and only changes the teacher's screen. This patch does not offer it.

Pictures, before (the goals patches alone) and after: `pictures/`.

### What was checked

On the tree `9f36871a1db5` (main `5e709c6d28ac`, the four pull requests, the goals lane's three, this):

- Platform and tools tests: 24,318 pass, 0 fail, 2 skipped. Lint 0, build 0.
- Switch ledger: exit 0 against the four, and exit 0 against the goals patches. 24 hunks, all box (a), marked as needing the owner's yes.
- First load: 0 bytes added to sign-in, student home and teacher home, as written and as downloaded.
- `tests/browser/accessibilityTeacherStudentDetailTabs.mjs`, new part D8, laptop and phone: exit 0 with the patch; exit 1 without it, on the goals patches alone and on plain main. It opens the student's own page too and holds that it keeps its words. It ran in the harness's default view only; both views draw this same screen.
- `smallPathFixes` and `weeklyPathSwap` (the student's own box and swap): exit 0.
- The student's box and overview, drawn 109 ways before and after: byte for byte the same.
- Planted faults: 14, one for each wording or wire, each turns `tests/platform/teacherReadsTheStudentsWeek.test.mjs` red.

Not run: the full suite on the two trees without the four pull requests (only that the patches apply there), and CI.

### Left as it is, on purpose

"What to work on next", the "Start" buttons (they answer that the view is read only), the sentence the Path engine writes about each skill ("Your class is working on this now."), and the CCMR tab still speak to the student. They were not in the report. My recommendation is a separate row for the owner if they want them.
