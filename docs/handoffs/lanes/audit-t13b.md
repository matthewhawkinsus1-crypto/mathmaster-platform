# Audit of lane 13b: moving examples, the rest of Algebra 1

Auditor: track 6's. **This page holds verdicts and counts only.** Which examples and how: with the lane and the lanes lead, by message.

## First cut: TAKE WITH CHANGES on all three

**Read:** 30 December 2026, `claude/lane-t13b-moving-examples-algebra-1` at `9540a77b8`. **Base:** `225bf1b91d` with its trial, 02 to 60, tree `0dfd339e0660`, then track 13's 01, tree `6dfb800e415c`. Files, sums and trees match what the lane says.

| Patch | sha256 | Tree after | Verdict | Changes |
| --- | --- | --- | --- | --- |
| 01, `module2-t2-l3` | `61eb791b9c4f` | `2716ddf5e538` | **TAKE WITH CHANGES** | 4 |
| 02, `module4-t1-l1-2` | `df8806af35b8` | `6578f9fe2a0d` | **TAKE WITH CHANGES** | 5 |
| 03, `module4-t1-l4` | `0505977131ce` | `cbad6d50a48d` | **TAKE WITH CHANGES** | 4 |

**The mathematics is right.** I solved all 55 problems by hand before opening a step. All 55 answers agree, and every step is true.

**All 13 changes are of one kind:** a step's words or numbers say too much about a question of the same lesson. The lane accepts all 13 and is cutting again. These three files are withdrawn by the lane.

### What I ran on them

- **Switch off: the base's built site, byte for byte,** 746 files, for each patch alone and for all three on track 13's 02 and 03. Fixed build stamp.
- **Ledger 0** in one step from 01 and from `9c9f13f819e7`, for each and for all together. Lint: no error.
- **The checker:** 0 faults on each. **11 of my 12 breaks are red.** The twelfth is a lesson question with its letter renamed; the player refuses it to the student who has that question.
- **On the sealed rig** (start ended "proved"), under track 13's 02 and 03: all 55 examples, 1366 by 768 and 360 by 740, **110 of 110 watches to the end**, the three the lane had not seen among them. No step wider than the screen, no raw mathematics.
- `movingExamplesPlans`, `switchLedger`, `ciPlan` and three more files: 77 of 77 on 01's tree and on 02's.

### Not run

- **The other near tests did not finish** (92 files, stopped at the time limit; none had failed). Owed on the next cut.
- The whole suite: the lane's. Safari, Firefox, a signed-in student in the whole app.
- I read the Spanish and found no false sentence. No Spanish-speaking teacher has read it.
