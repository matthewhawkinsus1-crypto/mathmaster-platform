# FIRST-REVIEW-READ: a teacher's first review note on an assignment is refused

Two options, each one patch on `main` d9b7ad8b57e4 (both also apply on 0bf98dfbd146). Nothing here is applied to a branch.

**Gates, 22 December 2026:**

| | Ledger, lint | Rules suite | Build | Platform and tools |
|---|---|---|---|---|
| rules option | clean | 442 of 442 | passes | 24,060: 24,058 pass, 2 skipped, 0 fail |
| browser option, before its inventory row (below) | clean | **438 of 439** | passes | 24,058: 24,056 pass, 2 skipped, 0 fail |
| browser option, as in the patch | clean | 439 of 439 | not repeated | only the test files that touch the changed files: 41 of 41 |
| on #880 | lint clean, ledger not run | 441 of 441 | not run | not run |

**What the gate found in the browser option.** It adds one new list, a teacher's own review of one assignment, and the first version had not added it to the district list inventory, so "src/ has no list query on a district-checked collection that the inventory does not hold" was red. The patch now carries row 44 of the inventory, a seeded record for it, and its row in the plan. Nothing in `src/` changed after the full gate, so the build and the whole platform suite were not repeated. With the row in, the suite measures that the enforced draft accepts the list as the app sends it, without a district filter, and that nobody of another district gets the record by it. Its one existing exception, a teacher's own sign-in carrying another district's claim, still holds.

| Patch | Tree after it | sha256 |
|---|---|---|
| `option-browser.patch` | `5e63ded20797bb8883594efdf8c2b9c4c94c26a9` | `306214a926ae7a546087ecc8238502a6efae72974310623b58acb0a31007efbb` |
| `option-rules.patch` (rules in force, and the district draft) | `9144fea8c53ebdb2088e876995aa8788aaaa7a5f` | `632dea466194f5029e6424d51eadbfe7f3c5a30a34d4e19ae161b69d19866c2d` |
| `on-880-promoted-rules.patch`, on #880's head 7f193d5c404e | `627d242c6ba51b82a868d362c2cec99ad2b41109` | `427ce19141553f49ab07548b44b679bacfadae47baed1a168a22b71d3b3e6da6` |

## Recommendation: the browser option now, the rules hunk inside #880

- The browser option goes out with the next ordinary release and widens no permission. It works under the rules in force, the draft, and the draft enforced.
- The rules option is the root fix, and it also helps a tab opened before the release. But it needs a rules deploy, with the owner's own yes and a release window. #880 is a rules deploy already, so the hunk can go there at no extra cost.
- Both can be in: they apply together, and once the rules answer the read, the browser's second question is never asked.

## The fault

`src/platform/preflight/assignmentQuestionReviewStore.js` reads `assignmentQuestionReviews/{uid}__{assignment}` before it exists. The read rule asks for `resource.data.ownerUid`, and a missing record has no `resource`, so the read is refused. The root administrator is let in before that question is asked.

**The screens that read it:**

| Screen | Where | On `main`, for a teacher |
|---|---|---|
| View as Student, "Teacher review": on opening | `TeacherQuestionReviewPanel.jsx:176` | shows the refusal; the assignment's own record is dropped with it |
| The same: every save (new flag, screenshot removed or replaced, flag verified, repair reported or applied) | `:303`, `:344`, `:380`, `:399`, `:498`, `:563` | shows the refusal; nothing saved |
| Repair Center / Edit Questions: on opening | `AssignmentQuestionEditor.jsx:143` | shows the refusal |
| The same: after repairs are applied | `:333` | not reached: it needs a saved flag |

A flag with a screenshot uploads the screenshot first (`:330`), so each refused save leaves an unattached screenshot in the teacher's own records (read from the code, not run).

**Seen in the real app on the emulators** (`app-check/run.sh`), as a teacher who is not an administrator:

| | Repair Center opens | Review panel opens | A first note |
|---|---|---|---|
| `main` | shows the refusal | shows the refusal | refused, nothing stored |
| rules option | clean | clean | saved and stored |
| browser option | clean | clean | saved and stored |

The emulator words a refusal its own way. A live project's wording was not seen.

**A test for each of the three callers, in every patch** (the review panel opening, with the assignment read beside it; the Repair Center opening; a save): they run the store's own load and save on the emulator under each set of rules. On `main` as it is, all three are red. With either option, all three are green. Putting the plain read back in the load alone turns both openings red; in the save alone, the save. A fourth test fails if a new screen starts opening reviews without a case here.

**Since when:** the rule came in 1cbcba3183 and the store in 4406cd6650, both on 7 September 2026, and reached `main` the same day with #154 (24d58442e6). The store has read before writing from its first version, and the rule has asked for the owner from its first version, so this has never worked for an ordinary teacher on `main`.

**Not determined:**
- which release first carried it, and so since when it has been live: the repository holds no release tags or release record that says;
- whether the rules live now are `main`'s;
- whether any teacher who is not the root administrator has met it. That needs a look at production, which this lane does not do. One sign would be `assignmentQuestionReviews` holding reviews by the root administrator only.

## The rules option

A missing review may be read by a teacher whose uid is the part of the id before `__`. A stored one is decided by its `ownerUid`, as before. It is the pattern `studentWorkspaceDrafts` and the class-points accounts already use.

**The id shape is NOT enforced on create.** The rule asks only that `ownerUid` is the caller and `assignmentId` is a string. So another teacher who knew a uid could store their own review under that teacher's id. That does not widen this change: a stored record is never decided by its id, so the read is still refused (tested). It would lock the teacher out of that one review, today as after either option. Pinning the id on create would close it. That is a separate change, not made here.

**Red first:** on `main`'s rules, exactly the two new "goes through" checks fail (267 of 269). With the change, 269 of 269.

**Mutations, each red:**

| Mutation | What goes red |
|---|---|
| any teacher, any missing review | another teacher's missing review; an id that only starts with the uid |
| the uid as a bare prefix | an id that only starts with the uid |
| the id decides, whoever owns the record | a record under one's id that another teacher owns |
| the stored owner no longer asked | another teacher's review; listing everything |
| any signed-in user | a student; an account with no role |
| anyone | all of these, and signed out |

**The district draft** needs the same change, in the same patch. #880 has no separate draft (it is promoted into `firestore.rules`), so the patch does not apply there and #880 has its own. #880's branch was not touched.

## The browser option

When the read is refused, the store asks the server for the teacher's own reviews of that assignment, which the rules already allow, and only an empty answer means "none yet".

Treating every refusal as "none yet" would be shorter, but wrong once districts are enforced: a teacher's own notes stamped with another district are refused too, and would then look like no notes at all. Here that stays an error (tested against the draft, enforced). Any other failure, being offline among them, also stays an error.

The cost is one refused read and one small query each time a teacher opens an assignment they have not reviewed. No index is needed: both conditions are plain equalities.
