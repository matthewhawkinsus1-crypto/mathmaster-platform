# Fixes for the review of browser reads against the rules

Twelve patches for the nine findings in [review-rules-reads.md](review-rules-reads.md), in `slice-patches/`, each cut alone on
main `73f7c5aeb75b`. They also apply on main `dc3ce3280282`. On main `c874fbe1d87f`
all apply but `MASTERY-TEACHER-LIST`, whose switch-ledger file was since created there too: use `MASTERY-TEACHER-LIST-ON-C874FBE1D`
(same code; its ledger keeps main's own five entries beside this patch's; its own tests and lint rerun; the full suite was not). Nothing is merged or deployed, and nothing was read from or
written to a real project. Each patch's first line says whether it touches `firestore.rules`; `git apply` ignores that line.

**Four touch `firestore.rules`** (two changes, each for main and for PR #880's branch). They need the owner's yes and a rules deploy.

| Patch | Finding | Rules? | What changes for people |
|---|---|---|---|
| `TEACHER-READS-OWN-STUDENT` | 1, 3 | YES | The student's current teacher can open their scratchpad, and their read-only My Math Path |
| `TEACHER-READS-EVIDENCE-HISTORY` | 4 | YES | The current teacher's delivery history and "Check delivered rigor" work |
| `MASTERY-TEACHER-LIST` | 2 | no, functions | A student stays on their teacher's TEKS dashboard after an assignment answer; one already dropped returns at their next answer |
| `MASTERY-TEACHER-LIST-BACKFILL` | 2 | no, script | Nothing until it is run |
| `CLASS-GRADES-ONE-MOVED` | 5 | no | The hub shows the class, and says how many students it left out |
| `SPOTLIGHT-CLASS-GROUP` | 6 | no | One student placed by period alone no longer stops Spotlight for a group of eight |
| `SCREENSHOT-ALREADY-GONE` | 7 | no | No error when the image was already gone |
| `CHALLENGE-ROOM-GONE` | 8 | no | "No longer available" appears, and the remembered room is dropped |
| `SCRATCHPAD-READ-FAILED` | 1 | no | The dialog says the work could not be opened, not that none was saved |
| `SCRATCHPAD-REMOVED-PAGE` | 9 | no | None on screen; the removed page's image is no longer kept |

`TEACHER-OWN-STUDENT-READS.patch` (tests only, earlier) is void, replaced by the first two; its file is removed.

## Decisions to put to the owner

1. **The two rules changes.** Each adds one clause, `teachesPresenceStudent(studentId)`: the student's roster row names this
   teacher. It gives read only, to the teacher who already reads the grade record. A former teacher whom a record itself names
   still reads that record, as today.
2. **Running the backfill.** The owner has refused repairing existing data once before, for mastery. The trigger fix does not need it.
3. **The visible browser changes** in the table above.

## Finding 4: the clause, not a callable

**Why it was pinned.** Commit `668a49e6f6` (2026-08-10) put the authorized teachers on each record because a rule that follows
`classId` into `classes` needs one read per document, and Firestore allows ten per request. The "no list, no teacher" test
made the backfill reach zero before those rules went live. `STUDENT_CASE_REVIEW_STATUS.md` (commit `e35dbad306`, 2026-10-01)
saw that test and chose the callable `loadStudentCaseEvidence` "instead of loosening an existing rule". No owner decision on it was found
on the decisions page.

**Why the clause is recommended.**
- The ten-read reason does not apply: the path names the student, so the clause reads one roster row for the whole query. Shown with 301 events and a 300-row query.
- Assignment events never carry a list, so the backfill's zero cannot last.
- Other teachers stay refused. Events hold scores, question details and support use, not response text or answer keys.
- A callable would need new server code and changes to three screens. `loadStudentCaseEvidence` stays as it is.

The two pinned tests now expect the teacher of record to be allowed and another teacher to be refused.

## The backfill: what a dry run reads

It reads every roster row (one per student), up to two mastery records per student (`studentMasteryProfiles`,
`studentMasteryHistory`), and one class per distinct class id: **at most 3 × students + classes**. The dry run prints the real
counts. The number of students is not known here, because finding it means reading production.

- Dry run by default. Writing needs `--execute`, the project typed twice, the dry run's fingerprint and `--i-understand-this-writes`.
- It fills only an empty or missing list, and leaves a student with no teacher alone.
- Deploy `MASTERY-TEACHER-LIST` first; otherwise the next assignment answer empties the list again.
- `studentRetentionSchedules` is not covered: the existing `backfillRecordAuthorization` covers it, and the first rules patch makes it readable without a list.

## Limits of the browser fixes

- **5:** if every student is refused, or the failure is anything but a refusal, it is still an error. Changing grades stays all or nothing.
- **6:** a student moved to another class while the teacher's roster is out of date still stops their group until the roster updates.
- **7:** a colleague's image is also refused; the note is updated and that image stays stored, with no message.
- **8:** a room already read on that screen is never dropped by a refusal, so a running game is safe.
- **9:** the page's document stays, without the image. Images left by earlier removals are not cleaned up.

## Checks

- **Changed after audit six's review:** `TEACHER-READS-OWN-STUDENT` (both versions) asks the record's own teacher list before the roster row, as `studentCcmrPlans` does, and its tests hold the TEKS dashboard's own list query; `CLASS-GRADES-ONE-MOVED` has a test of what the loader hands the hub (6 of 6, red with the old loader). The whole rules suite on each of the two rules patches as now cut: 427 (main) and 434 (PR #880), no failures. Later, audit six's own run of every main patch together on `53cb8403cfd7`: platform 22,102 tests, tools 2,029, functions 703, rules 481 (468 on PR #880), no failures.
- **Rules suite, full, before that change:** each rules patch alone: 426, 425 (main), 433, 432 (PR #880), no failures. All ten main patches together: 433, no failures.
- **Callable suite, full, all ten together:** 675, no failures. Two of its test files were changed afterwards and pass on their own (5 of 5 each).
- **Lint and switch ledger:** clean on every patch alone.
- **`test:platform`:** all ten together, before that change: 22,041 tests, 22,038 pass, 2 skipped, 1 failed. The one, `testsAffected.test.mjs`, reads old pull requests and needs the full history, which this clone did not have then; with the history fetched it passes, 5 of 5. An earlier run found faults in two patches, since fixed.
- **Each patch alone:** the platform tests that name a file it changes pass. The full platform suite was not run for each patch alone.
- **Broken on purpose:** each patch's tests fail when its fix is undone. For the rules, the clause was swapped for any teacher, anyone signed in, always and never.
- No screen was opened in a browser.

## Order and conflicts

All ten main patches apply together, in the table's order. The two rules patches apply in either order. `firestore.rules.district-draft`
on main is not changed; the `-880` patches carry the same clauses to PR #880's rules, and add a test with the district switch on.

## A later, separate finding: `SIGN-IN-ADDRESS-SERVER-ONLY`

From `review-restore-deletion.md` on `claude/lane-review-restore-deletion`, finding 8. A teacher's browser can write `linkedEmail` on a student's row
(`firestore.rules`, `serverOwnedIdentityFields`), and permanently deleting that student removes the sign-in account the address names.

**The MINOR rating is right.** The deletion skips an address that belongs to another linked student, a teacher or the root administrator, so it reaches only
an account linked to nobody, and signing in with Google again makes a new one. Grades and work are filed by student ID, not by sign-in account; whether anything else that matters is kept under the old account was not checked. Two things to add: the address may be anyone's in the
project, another district's teacher waiting to be added included; and the same field is one the Google Classroom screen matches students by, so a wrong one can also suggest a wrong match.

**A rules change is right, and small:** the field joins the list no browser may write, beside `googleEmail`. **Nothing legitimate breaks:** in `src/` no
code writes it, and no code saves a whole roster row; every browser write to a row names its own fields. Two functions write it, the first Google sign-in and "unlink"
(`classroomFunctions.js:447`, `accountsFunctions.js:686`), and rules do not apply to them. The same line goes in `functions/shared/studentIdentity.mjs`, whose list a test keeps
equal; only tests read that list, so no functions deploy is needed. `firestore.rules.district-draft` on main has it too.

Tests: the student, the teacher of record and the root administrator are each refused changing, adding or removing it, and creating a row that has it; ordinary saves on a row that has it still
pass. Undone in the rules alone, two of the four tests fail, on both versions. Whole rules suites: 439 (main) and 426 (PR #880); with this lane's three other main rules patches as well, 479. No failures.

## Checksums and trees

| Patch | sha256 | Tree |
|---|---|---|
| `TEACHER-READS-OWN-STUDENT` | `3155cb71ad63e2a2e7b9dd771350e138a028436754a600f2c8c2d8052741d4f9` | `73f7c5aeb75b`: `65bb5ac9ba871dc7d7142edc56082ad1e731c1ec`<br>`dc3ce3280282`: `37a96da2ac09264c1201c75310dc163ee5f619b4` |
| `TEACHER-READS-OWN-STUDENT-880` | `e8a1d6c99ad9b5a7997cd65b42497e37fe3d778f174ca529edb4adb9d00d2dfe` | `7f193d5c404e`: `eb317385439e46aeaf0f703f891246e1deb6e0fc` |
| `TEACHER-READS-EVIDENCE-HISTORY` | `836f717d5231528c442ddae4544147c6ea347984f295295e6df77e4ec37b7ac2` | `73f7c5aeb75b`: `8d142a36b19dc256ede8397ece7c8f85e1577e40`<br>`dc3ce3280282`: `ffc15c0d8183d665b02be5ef1ff932e9ab992352` |
| `TEACHER-READS-EVIDENCE-HISTORY-880` | `8fb291675717d1657741f37867ecf9d0c3eda9e4bc4c7e931df03da5707938b9` | `7f193d5c404e`: `0f28ef680f74faf0c4e425dcf16c1a912ed39b45` |
| `MASTERY-TEACHER-LIST` | `6f350e76a05198f0472a98965593ef0f67efe0bd2fabc4856437092e8f4c0c6b` | `73f7c5aeb75b`: `70187c6f82d1f1ebf8675006aeaa1a4763f28692`<br>`dc3ce3280282`: `ecffa40d2da0e542d08438402224b4135d8cd69d` |
| `MASTERY-TEACHER-LIST-BACKFILL` | `d21c0201fb648f14567ca29d8fde7d00d6790479cd079b039e4f6c1c60303879` | `73f7c5aeb75b`: `65baf94b87e00fd1bd8760b8ac425654de1af4eb`<br>`dc3ce3280282`: `a6458c5a2f7018bbd4f06e5638b2b993936fdcf2` |
| `CLASS-GRADES-ONE-MOVED` | `58cf048f65b0887cf46694352b1d86a44ebc9caf36ef9999b24b86358a069ec1` | `73f7c5aeb75b`: `297ce349040507e75472ffb46dd578afc20a847f`<br>`dc3ce3280282`: `a34535dd3c9202cc35e5e46f2097d4160c66fa74` |
| `SPOTLIGHT-CLASS-GROUP` | `11432c30749101d6d1adde1d71e818222b9ba10ff5688c1fec62a037265d57c8` | `73f7c5aeb75b`: `65c893edda7f89527b2999898fdddfc3e2e4ca83`<br>`dc3ce3280282`: `fd7d2c92dbbfafd06cb14b411367f3d7687797a3` |
| `SCREENSHOT-ALREADY-GONE` | `0ff08f8edddfe4dacb84417190fddf6e40df422f44362fa3c3ff52c97459b8c2` | `73f7c5aeb75b`: `36753dab7386773d2f28b499a0532cea1dafb052`<br>`dc3ce3280282`: `c043ee70c17fdd423ee94817be0937778bc2254f` |
| `CHALLENGE-ROOM-GONE` | `ef30678679c4cfbe7ceefa2c66b870c1e2077ebe9f835a61d07b0f2a796227d6` | `73f7c5aeb75b`: `d5203bba52c48e813fd5141788765d0176860c2b`<br>`dc3ce3280282`: `c12a17ec05389ad7d0fd2da27c749e3f187456b3` |
| `SCRATCHPAD-READ-FAILED` | `4b7d9740910aeaff125a9eb9ad8b8ad93434f906ad62e7ced2cb13a06cb38d7e` | `73f7c5aeb75b`: `1eed3babd66d33d84b0f79c9d3e0e3c9b5b6b477`<br>`dc3ce3280282`: `c6760fbff62b9f0aafec06e063bae9dd2af17748` |
| `SCRATCHPAD-REMOVED-PAGE` | `e9cde829850b57f779f5918850a3034a77f410039d6998c93cc8575580bfab17` | `73f7c5aeb75b`: `6cae84e5210b1ce8f700fac3ff5ad5d9b9d6cd5e`<br>`dc3ce3280282`: `8230fb43e699fd7a2b46d17df893bb5461a65ac5` |
| `MASTERY-TEACHER-LIST-ON-C874FBE1D` | `476d0f610bdc2f18263f40294847debd45cf3fccf0bd4ccb7d1e08faaa06c8c4` | `c874fbe1d87f`: `18e975a6c63f4d8e9fb4c8db38249a06ced3ee26` |
| `SIGN-IN-ADDRESS-SERVER-ONLY` | `46415571cdda0a38c4424887cf6b6c7be1754ae9146e73bef9df9e1f090388b0` | `7410a50b033d`: `b08e9158643a59007672940c7770345227019d9c` |
| `SIGN-IN-ADDRESS-SERVER-ONLY-880` | `7751630e8c0f635f8d0e22246643fd4cd6d81ff01070971a529ee7c622567b9b` | `7f193d5c404e`: `1c7eb992ac3e8c10dd7d900477cf9bd17bb2e625` |

