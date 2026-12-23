# TEST-SERVER-MARKED-ONLY (the owner's Q262, the Test part)

Pre-Flight refuses a question MathMaster cannot mark itself in a **Test** section. The blank-submit lane's two patches already do this
for an Exit Ticket and a Quiz. This uses their one rule and their sentence. There is no second list.

| | |
| --- | --- |
| Base | main `e9327740ce0d` + DOL-QUIZ-SERVER-MARKED-ONLY (`89825882fde4`) + AUDIT-SERVER-MARKED-ONLY (`6220acbbe6da`) |
| Tree after it | `cbcbc0ce5b32` |
| sha256 | `22054d05dbfb03c65170e6ce76ef8d234e16fa5abb1718910b692a56668c5621` |
| Switch ledger | box (a), Q262 |
| Deploy | Hosting, and Functions for the audit's repairs |

**The sentence a teacher reads:**

> Question 3 (Test Q3) cannot be in a Test: MathMaster cannot check its answer, so the score would come from the student's device. Use
> another question type, or move this question to Classwork or Practice.

For a question written in the student's browser, the last sentence is:

> Use a Question Family, write one question with its answer, or move this question to Classwork or Practice.

**One difference from an Exit Ticket and a Quiz.** Their rule lets by a question marked `secure`, because the secure Test marks its own.
The secure Test is never a section, so in a Test section nothing but the device would mark that question. It is refused there.
The same is true of an Exit Ticket and a Quiz; that is the other lane's rule, and it is not changed here.

**The secure Test itself** already refuses a question it cannot mark. Its sentence there is a technical one, and those words belong to
another lane.

**Published work is not touched.** As with an Exit Ticket and a Quiz, a teacher who edits an older Test that holds such a question is
stopped until it is changed.

**Checks**

- 4 tests of its own, and the other lane's test of every kind of question in every section now has the Test too.
- 7 of 7 planted faults red.
- First load, exact: sign in +3, student Home +29, teacher Home +13 compressed bytes. No first-load file has new code: two files that
  only a teacher's authoring screens load changed, and the rest is their new file names.
- Ledger 0, lint 0, build 0.
- Full run with SECURE-TEST-ON-HOLD, on tree `60ee9c810ce3`: 22,178 tests, 22,176 pass, 0 fail, 2 skipped (the Classroom emulator).
