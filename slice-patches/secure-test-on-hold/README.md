# SECURE-TEST-ON-HOLD

The owner's decision of 23 December 2026: a secure Test whose questions are published is not given again until it has new numbers.
No switch, because it only refuses.

| | |
| --- | --- |
| Base | main `e9327740ce0d` |
| Tree after it | `3bc7b42b99e0` |
| sha256 | `05e5d8b63fcb48e89833b71e5cc786163548ead312376b9405c27572d59aeb3c` |
| Switch ledger | box (a), the owner's decision |
| Deploy | **Functions.** The hold is not live until they are deployed |

**The sentence a teacher reads:**

> This Test is on hold until its questions have new numbers, so that no student can have seen them before. Please use another Test
> for now.

Some screens put their own words before it, such as "This Test Cycle cannot be assigned securely:".

**How it knows.** It compares the questions a Test would draw with the ones stored in `functions/seeds/secureAssessments`. A
question is held if any of its versions has the same numbers under the same id, or the same text under another id. No Test is named
in the patch and no question is copied. The hold ends by itself when every version in the question bank has new numbers.

| Refused | Goes on as before |
| --- | --- |
| Saving or publishing the Test, and putting it on an assignment | Everything a student already has: starting in the time already set, finishing, results, Corrections |
| Opening it for a class, a student or everyone | The Retest that follows a Test already given |
| Setting a Test day, a new time, no class time, open at any time, or more time when the Test is not open | More time while the Test is open, and closing it |
| A new Test for one student (reset) | Excusing questions, releasing results, grades |

**To know before merging**

- A Test day already set stays set. A student in that class can still start it on that day. To stop that, the teacher takes the day away.
- A student who missed the Test still gets the Retest, which draws on the same questions.
- A teacher who edits an assignment that holds this Test, even its due date, is stopped until the questions have new numbers.

**Checks**

- Its own tests: 6 of the rule, and 6 on the emulator that drive the real functions for each stored question file.
- 29 of 29 planted faults red.
- With the other emulator files for Tests, 131 of 131 pass. Two gave a held Test, and now give it the way it was given before the hold. One platform test said
  the Test passes its check; it now says the hold is the only thing against it.
- First load: 0 bytes. No browser file changes. Ledger 0, lint 0, build 0.
- Full run: going now, with TEST-SERVER-MARKED-ONLY. Its numbers will stand here.
