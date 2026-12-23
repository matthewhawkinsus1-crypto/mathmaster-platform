# SECURE-TEST-ON-HOLD

The owner's decision of 23 December 2026: a secure Test whose questions are published is not given again until it has new numbers.
No switch, because it only refuses.

| | |
| --- | --- |
| Base | main `e9327740ce0d` |
| Tree after it | `9a252bbfb2a5` |
| sha256 | `a9219b66e6a8098b9e361b8294c501cf2f56c7fa694dac1bc0ee1aaa14a3bca8` |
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
| Adding a class or a student to it | Adding one that already has it (nothing changes) |
| Setting a Test day, a new time, no class time, open at any time, or more time when the Test is not open | More time while the Test is open, and closing it |
| A new Test for one student (reset) | Excusing questions, releasing results, grades |

**To know before merging**

- A Test day already set stays set. A student in that class can still start it on that day. To stop that, the teacher takes the day away.
- A student who missed the Test still gets the Retest, which draws on the same questions.
- Taking an archived or unpublished Test back is not refused. If its Test day is still to come, or it is open at any time, students can start it again.
- More time on an open Test has no upper limit, as today.
- One changed number is new enough: a question whose words have one new number and the same answers is no longer held.
- A teacher who edits an assignment that holds this Test, even its due date, is stopped until the questions have new numbers.

**Checks**

- Its own tests: 6 of the rule, and 6 on the emulator that drive the real functions for each stored question file.
- 33 of 33 planted faults red.
- With the other emulator files for Tests, 131 of 131 pass. Two gave a held Test, and now give it the way it was given before the hold. One platform test said
  the Test passes its check; it now says the hold is the only thing against it.
- First load: 0 bytes. No browser file changes. Ledger 0, lint 0, build 0.
- Audit ten found that a student added after the window closed was given the Retest at once. Refused since, with a test.
- Full run: going now, with TEST-SERVER-MARKED-ONLY. Its numbers will stand here.
