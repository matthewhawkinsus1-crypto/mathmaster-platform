# Four patches on the launch line's list

**Base:** `6d31bab28`, then `slice-patches/launch-trial-other-side/` 01 to 49 in file name order (folder at `e72edf136`): tree
`e8cce7e568fef386093455daa45ae903f8146f4d`. Apply 1 to 4 in order. This replaces the six patches that were here at `63899aeb3`.

| # | What a person notices | Box | The yes | Audit seven |
| --- | --- | --- | --- | --- |
| 1 | Full Assignment Audit refuses to put a question MathMaster cannot mark into a DOL, a Quiz or a Test, and names it | a | Q295, with Q262 and Q721 | Asked |
| 2 | Nothing on any screen. The server gives a new version of a finished question only where the screen offers one | d | Q721 | Took it on the base before; the same lines |
| 3 | A live content upgrade refuses the same thing and names the question. Repair from Library already did on its screen; now the server does too | a | Q721 | Asked |
| 4 | Nothing new on the screen: Teacher Review's question repair already runs Pre-Flight. The server now asks again | a | The integrator's word | Asked |

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| 1-AUDIT-SERVER-MARKED-ONLY | `a85f8099025772878ffaca9da6977e8d67623b8e38b05492b57dd1ecafb8f622` | `d5f369f907a34bb8b551a906710b0fe79e6e3b73` |
| 2-REPLACEMENT-ASKS-THE-SECTION | `8c1c688cc92f1d5172f6a52e7ae81f925d0371cea0b55bd079b7d54a74457f74` | `f942d811a23974df69f273bd4bfaf55afc1b82f9` |
| 3-LIVE-UPGRADE-SERVER-MARKED-ONLY | `1dd5c9328a177780029e67a0a7a9d7b4f58f0fbe03d6165c4c777748af09de6a` | `f52dfdd2e2c8929421592cea91c2359961909714` |
| 4-TEACHER-REPAIR-SERVER-MARKED-ONLY | `56e09163ef709e271e373165cfefc07eb0a1efac00512bb643fbc1e9d7b0014f` | `58ca97bc4110c49890244f4171278db4a0dedbc9` |

All need a Functions release. No rules, no indexes, nothing stored is changed. 2, 3 and 4 go after 1, and 4 after 3.

## What changed since the six

- **A question already there may be changed.** The owner's yes was to refusing to *put* such a question into a DOL, a Quiz or a
  Test. So 1, 3 and 4 refuse a save that adds one, or turns a question MathMaster marks into one it cannot. A change to one
  that already could not be marked, in that same kind of section, goes through.
- A question the teacher had left out does not count as already there: a replacement for it would reach students.
- The content upgrade's preview no longer refuses. The refusal comes at the save, when the teacher has chosen.
- The patch for Test sections is now inside 1. The ledger needs no joined record.

## What a teacher sees

These are from the cut before. The sentence and the screens are the same in this one.

| | |
| --- | --- |
| Content upgrade, refused at the save: the teacher chose the replacement. The real server's answer, from the emulator | ![The window says the upgrade failed, nothing was changed, and names Question 2](pictures/upgrade-refused-at-save.png) |
| Repair from Library: the screen's own check refuses first, in the same sentence. The server's refusal is behind it | ![A notice says the assignment could not be repaired and names Question 1](pictures/repair-from-library-refused.png) |

"Retire flawed question only" is still accepted. The number in the message is the one the screen shows. Nothing is written on a
refusal: not the assignment, a student's record or a log entry.

One case where Teacher Review's screen passes and the server refuses: a question the teacher had left out, in a lesson with
student work, whose correction MathMaster cannot mark. The correction would be stored as a new question students would get.

## Checks, on the end tree of 1 to 4

| Check | Result |
| --- | --- |
| Signed-in callables, emulator | running |
| Callable isolation, emulator | running |
| The other emulator suites (`test:challenge-finish`) | running |
| Whole platform suite | running |
| The screen checks (CI job `polish-screens`) | running |
| Switch ledger | 0 for each patch from the one before it, 0 for all four in one step, and from `9c9f13f81` with the whole list |
| Tests for both sides of the line | In each of 1, 3 and 4, by the rule and by the real callables, for a DOL, a Quiz and a Test |
