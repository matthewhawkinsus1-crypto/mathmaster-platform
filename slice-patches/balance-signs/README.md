# Row 99: the balance's signs and gaps

`BALANCE-SIGNS-AND-GAPS.patch` `082c66a01124`. OWNER-GATED: it shows in today's view too.

**The owner's question:** May the balance read "4x + 7", with a gap on both sides of the sign, and may a task typed with short hyphens show true minus signs in every question?

**Before:** the balance shows "4x +7" and "−3x −7"; the task above shows "-3x - 7 = -16" with short hyphens. **After:** "4x + 7", "−3x − 7", and "−3x − 7 = −16". Pictures in `views/`.

**Recommendation:** yes.

**What the owner should know:** the minus signs change in every question's task card, not only over the balance. A word's hyphen (x-y plane, 3-d, grades k-5), a label (Part a - 5 points), a range, a date and a dash stay as typed. The rule was run over the 26,950 prompts in the repository's lesson files; audit three read the changed places it could not pass by a plain filter, 295 of them, and found no wrong change. A term pressed on its own, to cross it out or choose it, keeps its sign tight. Choices, hints and tool cards are not changed.

**Drawing only:** the equation, the terms' text, what is read aloud, the stored prompt, what is saved, sent and marked are the same. A move made on two equations stored the same work before and after.

**Trees.** Base `8a0eeabb4c04` (main + ANSWER-KEPT + the fourth set + the eleven): `14faacdc60e3`, ledger 0. Without ANSWER-KEPT (`23bc202a86d2`): `b4c77259a4c8`. After the fourteen: `34c43f40b0af`, as it is. Before STEP-WORDS `f292cf9d60fc`: as it is.
**With Start over** it clashes (an import on the same line, and one record file): use `BALANCE-SIGNS-AFTER-START-OVER.patch` `769d2d913858`, tree `13bc55577adf`, the same lines. If row 99 lands first, Start over is cut again.

**Audit three, 20:10 UTC, on the first cut `797213f61f69`:** TAKE WITH CHANGES. The rule drew "x-y plane", "3-d shape" and seven more such phrases with a minus sign. Its rule is in this cut, with one sign kept that it would have lost, `l = (P-2w)/2`; its phrases are in the test.
