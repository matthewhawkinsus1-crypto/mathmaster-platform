# CORRECTIONS-ON-HOLD

While a Test is on hold, a student who never began it gets no Corrections question. Asked for by the integrator.

| | |
| --- | --- |
| Base | main `c9734b4b6bbe` with SECURE-TEST-ON-HOLD (tree `a87e199bc644`). It needs that patch first |
| Tree after it | `85ec784ce673` |
| sha256 | `abad7c4cc5858fb4752a770cceca909e99c91d67ace3ba85a217740a54f05851` |
| Switch ledger | box (a), part of the owner's hold |
| Deploy | **Functions** |

**The gap.** A teacher can submit the Test of a student who never started it, and release it. Corrections then open. Their questions
come from the Test's own, so the student would meet a held question for the first time.

**Now** the card says "On hold", with this sentence, and the server refuses a question with the same words:

> This Test is on hold, so its Corrections are not open for you right now. Your teacher will tell you what to do next. All the work
> you have done is saved.

A question opened before the hold is not shown again either. The rule ends by itself when the Test has new numbers.

**Who began.** A student with a start time on this Test or its Retest, including one a teacher's reset has replaced. Only the
student's own start writes that time. An answer on the Test also counts. Those students do Corrections as before.

**To know before merging**

- **For the owner, still open:** Corrections go on for students who did take the Test. Nothing here changes that.
- A student who never began and already has a question on the screen can still send an answer to it. No new question follows.
- Such a student waits until the Test has new numbers, or the teacher waives Corrections. A Retest is on hold too.
- The student's home page can still say Corrections are ready. The card says it is on hold.
- For a student in Corrections who has no answer on the Test, opening the card reads their exam sessions, and the Test's questions.

**Checks**

- 6 new tests on the emulator, with the real functions, for each stored question file: a student who began, one who never did, a
  question already open, a Test replaced by a reset, a start in another Test, and new numbers.
- 13 of 13 planted faults red.
- The emulator tests of the Test, Retest and exam screens: 165 pass, 0 fail. Two Live Challenge and rewards files were left out: six
  Live Challenge tests fail on plain main too.
- Ledger 0, lint 0. No browser file changes. The whole platform suite was not run again for this patch; its rule test passes, 7 of 7.
