# WHOLE-SKILL-IS-READ

My Math Path looks at every question a skill has, not the first 40. Asked for by the integrator.

| | |
| --- | --- |
| Base | main `c9734b4b6bbe` with TEST-QUESTIONS-APART (tree `3edf62d08a7a`). It needs that patch first: both change the same lines |
| Tree after it | `c4585ae9f109` |
| sha256 | `45d95535e1aeb4d9ccfe02c73e9c59b0cfa25be5e78d3d88a78947a77480822e` |
| Switch ledger | box (d), a fix. No switch |
| Deploy | **Functions** |

**The fault.** A skill holds a few questions for its own course and many for the ACT, SAT, ASVAB and TSIA2. The server looked at the
first 40, in the order of their ids. ACT ids come first. When the ACT fills the 40, the student is told there is nothing to practise.

**How wide it is,** counted from the question files in this repository:

- **72 Grade 6, 7 and 8 skills** have none of their own course's questions in the 40. Ordinary practice on them is refused. That
  includes 8.8C, which Algebra students are sent back to for repair.
- 250 pairs of a skill and an exam are short in the same way, or empty: ASVAB, SAT and TSIA2 practice is refused there.
- No Algebra I or Algebra II skill loses its ordinary practice.

**What is not known.** Whether the live question bank holds all of these files. I cannot read it, and did not try. If it does, students
meet this today. To check: open My Math Path as a Grade 6 demo student and start 6.2A.

**Now** the server looks at up to 200. The largest skill holds 102. A test goes red when any skill passes 150.

**To know before merging**

- Each new practice question reads all of the skill's questions, 102 at most, where it read 40 at most.
- On 46 skills the ACT has more than 40 questions. The ones past 40 were never given. Now they can be.

**Checks**

- 11 new tests on the emulator with the whole bundled bank and the real functions. On plain main 7 of them are red. All of the My Math
  Path emulator suite: 36 pass, 0 fail.
- 2 new unit tests. 4 of 4 planted faults red.
- Ledger 0, lint 0. No browser file changes. Audit ten: TAKE, once a full run is clean and TEST-QUESTIONS-APART has its verdicts. Full run with TEST-QUESTIONS-APART-2, -3 and -4, tree `a65577dccb19`, clean: 22,233 tests, 22,231 pass, 0 fail, 2 skipped (the Classroom emulator).
