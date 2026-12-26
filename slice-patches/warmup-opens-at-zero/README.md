# A Warm-Up that opens 0 minutes before class stays at 0

A small fix on its own, with no switch. Saving Review / Edit Setup stored 7 for a Warm-Up set to open 0 minutes before class. Now 0 stays 0, an empty or bad value is still 7, and a negative is still 0. No stored lesson is changed.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `07714767a9efbe4c4228b389490c7c531bb4f1bf`) | | `8ef84cfa02596463030f37e264eafe6d16f699db` |
| `01-warmup-opens-at-zero.patch` | `ae5d13f6f916245d2ab9ec9bc29a3a7c3e5b71a219b94048ac61d594d172af85` | `dacec77c59e276e9d264c17c3f5476febc696f69` |

## Other places that read the number

| Place | A 0 |
|---|---|
| A new lesson; Duplicate; the review's own box; the student's timer; Close and Reopen in class; the server's deadlines | Kept already |
| Question repair | Does not touch it |
| A new lesson saved with the box **empty** | Stores 0, not 7. Left as it is |
| Giving a lesson to a class through a fresh review (a Library lesson, or a class that needs its own copy) | The review opens at 7, whatever the lesson holds. The teacher sees the box first. Left as it is |

## Results on the end tree

| Check | Result |
|---|---|
| `warmupZeroLeadKept.test.mjs` | 4 pass; on the base's code 2 of the 4 fail (7 where 0 was saved) |
| `npm run test:platform` | exit 0: 24,616 tests, 24,612 pass, 4 skipped (none of them new), 0 fail |
| Switch ledger; lint | 0, box d; exit 0 |
| First load, gzip bytes, base to end | Sign-in 137,460 to 137,462; Student Home 665,664 to 665,669; Teacher Home 784,119 to 784,136 |

No server code is touched, so no emulator group was run.

## Beside the teacher settings patch

Both patches change neighbouring lines in `workspaceAssignmentActions.js` (the Warm-Up block of an edited lesson), so whichever lands second does not apply as it stands. The answer is to keep both lines, `minutesBeforeStart` from this patch and `closeMinutesAfterStart` from that one, then rerun the switch ledger.
