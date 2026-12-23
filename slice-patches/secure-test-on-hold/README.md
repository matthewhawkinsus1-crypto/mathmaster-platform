# SECURE-TEST-ON-HOLD

The owner's decisions of 23 December 2026: a secure Test whose questions are published is not given again until it has new numbers,
and the hold also stops a Test day already set and the Retest (Q274). No switch, because it only refuses.

| | |
| --- | --- |
| Base | main `c9734b4b6bbe`. No file it changes has changed on main since it was made, so the patch is the same, byte for byte |
| Tree after it | `a87e199bc644` |
| sha256 | `cb92e691ea4c2c17290d0324d50372eee10ac947ac632bc46d8709e447d49650` |
| Switch ledger | box (a), the owner's decision |
| Deploy | **Functions.** The hold is not live until they are deployed |

**What a teacher reads:**

> This Test is on hold until its questions have new numbers, so that no student can have seen them before. No student can start it or
> its Retest, even on a Test day already set. Please use another Test for now.

Some screens put their own words before it, such as "This Test Cycle cannot be assigned securely:".

**What a student reads,** on the card, with the button "On hold":

> This Test is on hold, so you cannot start it or its Retest right now. Your teacher will tell you what to do next. All the work you
> have done is saved.

It does not say why, because that would send students looking for the questions.

**How it knows.** It compares the questions a Test would draw with the ones stored in `functions/seeds/secureAssessments`. A
question is held if any of its versions has the same numbers under the same id, or the same text under another id. No Test is named
in the patch and no question is copied. The hold ends by itself when every version in the question bank has new numbers. **Do not put
new ones there yet:** see the first line under "To know before merging".

| Stopped for a teacher | Stopped for a student | Goes on as before |
| --- | --- | --- |
| Saving or publishing the Test, and putting it on an assignment | Starting the Test, on a Test day already set or any other | Finishing a Test or Retest already started |
| Opening it for a class, a student or everyone | Starting a Retest already made | Results, and reviewing a released Test |
| Adding a class or a student | A new Retest after Corrections | Corrections |
| A Test day, a new time, no class time, open at any time, more time when it is not open | A new Retest after missing the Test, also for a student moved into the class later, and after "count this sitting" | More time while it is open, closing it, pausing it |
| A new Test or Retest for one student, and unlocking a Retest | | Archiving it, and restoring it |

**Restoring.** An archived Test can be restored, and its results open again. It gives nobody a question, because no student can start it.

**To know before merging**

- **Do not import new Test questions into the question bank until practice and Live Challenge refuse them.** Both draw from the same
  bank, and neither looks at the mark that says a question is for a Test. New numbers put there would be shown to students in My Math
  Path and Live Challenge, and would no longer be secret. Found by audit four; I read the code and agree. This patch does not change it.
- **When the hold ends, a Test day that passed in the meantime counts as missed.** Those students go to the Retest, with its cap on the grade. To give them the Test itself, the teacher sets a new day, before they start the Retest.
- The closing time for Corrections and the Retest is not moved by the hold. If it passes, the teacher sets a new one.
- A Retest made before the hold still blocks the review of the first Test, as today, until that Retest is done.
- **For the owner: a held question can still reach a student through Corrections.** They draw on the same question families. That includes a student who never began: if a teacher submits the Test for them and releases it, Corrections open. The owner was asked about the Test day and the Retest only. **The student who never began is now stopped by the patch `corrections-on-hold/`.** The rest is still for the owner.
- The student's home page can still say a Test or Retest is ready. The card and the start both say it is on hold.
- One changed number is new enough: a question whose words have one new number and the same answers is no longer held.
- A teacher who edits an assignment that holds this Test, even its due date, is stopped until the questions have new numbers.
- Opening a card with a Test or Retest still to start now also reads that Test's questions from the bank, 13 or more reads. This is for every secure Test, not only the held ones.
- A student whose Retest was never made for another reason now gets it when they open the card. Before, they waited for a teacher.

**Checks**

- Its own tests: 7 of the rule, and 6 on the emulator that drive the real functions for each stored question file.
- 48 of 48 planted faults red.
- Two emulator tests gave a held Test and started it; they now do so the way it was before the hold. One platform test said the Test passes its check; it now says the hold is the only thing against it.
- First load: 0 bytes. No browser file changes. Ledger 0, lint 0.
- Audit ten found that a student added after the window closed was given the Retest at once. Refused since, with a test.
- The 162 emulator tests of the Test, Retest and exam screens pass. Callable isolation: 5 of 5.
- Full run with TEST-SERVER-MARKED-ONLY, on tree `60ee9c810ce3`: 22,178 tests, 22,176 pass, 0 fail, 2 skipped (the Classroom emulator).
- Audit ten: take.
