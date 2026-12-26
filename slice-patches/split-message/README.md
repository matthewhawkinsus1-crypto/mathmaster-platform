# Polish row 102, first half: what is said about an absolute-value split is where the student is looking. OWNER-GATED

`SPLIT-MESSAGE-IN-SIGHT.patch`, sha256 `327e2ad0bfc5`, on main `f92c3c2183ee`, tree `61f1594f010e`, ledger exit 0. Website only, one app file, no switch, no word changed.

**One line for the owner:** when a student gets an absolute-value split wrong, the message opens right under "Check split" instead of below the bottom of the screen. Recommended: yes.

**What moves:** the message, from the foot of the board to inside the split's own box: about 185 pixels up on a laptop (1366 by 768). The board below moves down by the message's height, about 55 pixels on a laptop and 110 on a phone, while the box is open. When the box closes, everything is where it was.

**Measured** in both student views, laptop, large screen and phone: before, the refusal was wholly off a laptop's and a phone's screen; after, all or most of it shows in every one (on a laptop in today's view, the taller equation split has its last line partly under the bar of tools).

**Tests:** 596 in 41 files that read this panel, with the order test, 0 fail. `tests/browser/stepNotQueued.mjs`, which CI runs, has a new scene at laptop and phone size: on main alone 3 findings, with the patch none.

**Before and after:** `views/new-view-laptop-refused.png`, `views/new-view-phone-refused.png`. The task above the board names another equation because the check swaps in the inequality; a real question's agree.

**Row 103 (the panel changes width between moves): not found.** One width through every move on a student's assignment page, both views, three screen sizes, and on the race test page (1,104 pixels). The lane that saw it wrote that its own test page might be the cause.

**First cut, `4b502b9bc1d1`, replaced 26 December, 14:58 UTC,** as audit three asked: a clean-up of mine had also moved the indentation of twelve unrelated closing lines, with ledger records for them. They are back as main has them. Nothing else changed.

**Audit three's two notes, left as they are:** with the box open a student can still choose Add, and what is said about that stands in the split's box; and on a phone the line shown right after "Three-part compound (AND)" is still below the screen, though nearer than before.
