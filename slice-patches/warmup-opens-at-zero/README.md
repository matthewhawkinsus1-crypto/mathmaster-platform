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
| A new lesson saved with the box **empty** | Stores 0, not 7. The follow-up changes it |
| Giving a lesson to a class through a fresh review (a Library lesson, or a class that needs its own copy) | The review opens at 7, whatever the lesson holds. The teacher sees the box first. The follow-up changes it |

## Results on the end tree

| Check | Result |
|---|---|
| `warmupZeroLeadKept.test.mjs` | 4 pass; on the base's code 2 of the 4 fail (7 where 0 was saved) |
| `npm run test:platform` | exit 0: 24,616 tests, 24,612 pass, 4 skipped (none of them new), 0 fail |
| Switch ledger; lint | 0, box d; exit 0 |
| First load, gzip bytes, base to end | Sign-in 137,460 to 137,462; Student Home 665,664 to 665,669; Teacher Home 784,119 to 784,136 |

No server code is touched, so no emulator group was run.

## Beside the teacher settings patch

This one lands first. The teacher settings patch is cut on its tree.

## The follow-up: patch 02, only with the owner's yes

It is cut on main `407ea33669e1`, after pull request 1016 (patch 01, teacher settings and places files 21 to 47) merged. It replaces `ca58905a5b12` (audit eight: TAKE) and `3d85d1d0cf43`. The code is the same in all three; only the switch ledger's records differ.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: main `407ea33669e1`) | | `2a67e105fa8f617f08981df1b7e3aa98f41b203d` |
| `02-follow-up-needs-the-owners-yes.patch` | `f21d9e7f2c45421f9460e88333654c8de2bb49e67d178696f90f46d613495bff` | `ad62c9cc72ec74d416ee14c58ff19a5d9511f7b0` |

| | Before | After |
|---|---|---|
| A new lesson saved with "Open before class (minutes)" empty | The Warm-Up opens as class starts (0) | It opens 7 minutes before, as when a lesson is edited |
| A lesson given to a class through Dates & Classes (a Library lesson, or one more class), when the lesson has its own number | The review opens at 7 | The review opens with the lesson's number |
| The student's screen, waiting for a Warm-Up set to 0 | "The Warm-Up opens 0 minutes before your class begins." | "The Warm-Up opens as class starts." |
| Assignment Review, with 0 in the box | "The Warm-Up opens 0 minutes before that class begins, only on its instructional date." | "The Warm-Up opens as class starts, only on its instructional date." |
| The teacher's class controls | "opens 9:00 AM (0 min before class)" | "opens 9:00 AM (as class starts)" |
| The notice when a teacher opens it too early | "It opens 0 minutes before Period 1 begins." | "It opens as Period 1 starts." |

Any other number reads as it did. No stored lesson is changed. With teacher settings switched **on**, a lesson whose own number is 7 can still be filled with the class's chosen minutes: the review cannot tell a 7 someone chose from the usual one. That is for whoever turns the settings on.

| Check | Result |
|---|---|
| `warmupZeroLeadKept.test.mjs` | 7 pass; the 3 new ones fail without the change |
| `npm run test:platform` | exit 0: 24,700 tests, 24,696 pass, 4 skipped (none of them new), 0 fail |
| Switch ledger; lint | 0; exit 0. Box d, and b for the part behind `TEACHING_SETTINGS` |
| First load, gzip bytes, base to end | Sign-in 137,462 to 137,459; Student Home 665,669 to 665,722; Teacher Home 784,136 to 784,220 |

## The two lines on the screen

`02-the-two-lines.png`: made-up data, laptop 1366 and phone 390, today's views, light. Each was also read at 7 minutes, where it says what it said before.

- **The student's line.** A Warm-Up that has not opened is locked, so a student cannot walk into it: they are sent to Classwork. The line shows when the student is already in the Warm-Up and class moves later (the teacher changes today's bell times).
- **The teacher's notice.** The Warm-Up is set for another day, and "Open today" is pressed before class starts. The notice names the class in full: "It opens as Algebra II — Period 3 starts."

**Audit eight: TAKE.** No server code is touched, so no emulator group was run.
