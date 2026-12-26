# Row 99: the balance's signs and gaps

`BALANCE-SIGNS-AND-GAPS.patch` `797213f61f69`. OWNER-GATED: it shows in today's view too.

**The owner's question:** May the balance read "4x + 7", with a gap on both sides of the sign, and may a task typed with short hyphens show true minus signs?

**Before:** the balance shows "4x +7" and "−3x −7"; the task above shows "-3x - 7 = -16" with short hyphens. **After:** "4x + 7", "−3x − 7", and "−3x − 7 = −16". Pictures in `views/`.

**Recommendation:** yes.

**What the owner should know:** the minus signs change in every question's task card, not only over the balance. A word's hyphen, a range (3-5, 3 - 5), a date and a dash stay as typed; the rule was tried on the 26,950 prompts in the repository's lesson files, and in the lists read no wrong change was seen. A term pressed on its own, to cross it out or choose it, keeps its sign tight. Choices, hints and tool cards are not changed.

**Drawing only:** the equation, the terms' text, what is read aloud, the stored prompt, what is saved, sent and marked are the same. A move made on two equations stored the same work before and after.

**Trees.** Base `8a0eeabb4c04` (main + ANSWER-KEPT + the fourth set + the eleven): `acbb1a987272`, ledger 0. Without ANSWER-KEPT (`23bc202a86d2`): `7e8691f85831`. After the fourteen: `5117933c4d73`, as it is. Before STEP-WORDS `f292cf9d60fc`: as it is.
**With Start over** it clashes (an import on the same line, and one record file): use `BALANCE-SIGNS-AFTER-START-OVER.patch` `59ad096a629e`, tree `73044921f055`, the same lines. If row 99 lands first, Start over is cut again.
