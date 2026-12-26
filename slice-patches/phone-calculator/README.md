# Row 483: on a phone the calculator leaves the answer box in sight

`PHONE-CALCULATOR-LEAVES-THE-BOX-IN-SIGHT.patch` `dc7621e31afd`. OWNER-GATED. The new student view only, on an upright phone.

**Put on after** `NEW-VIEWS-SCHOOL-HEIGHTS` `6793c52d6efd` (needed: it uses that patch's key sizes) on `a03ea60b50c3`. With `SUBMIT-PUTS-THE-KEYPAD-AWAY` `60a43348fc3f` as well: tree `5231fa8cb04d`. Without it: tree `c76ebcb991b7`. It shares no file with the fourteen, Start over, 711 or 102.

**The owner's question:** On a phone, may the calculator be shorter, with its keys side by side, so the answer box stays in sight above it?

**Before:** 502 tall on a 360 by 740 phone, over the answer box and its keys. **After:** 292 tall (276 on a phone under 700 tall). The box is above it when it opens, when the cursor goes to a box, at the next part, and when a result such as "Exact: 1/8" makes it a line taller. The box's name shows too where both fit. The same keys, the numbers in their usual places; 42 tall as before (38 under 700 tall), but about 43 wide where they were about 70. No words change. Pictures in `views/`.

**Recommendation:** yes.

**Limits, for the owner:**
- The answer's own number keys, under the box, need a scroll or the calculator closed on a phone of 740 or less.
- 640 tall: the box fits and its name does not always; what the calculator says of a sum it cannot do (two lines) covers the foot of the box until C.
- 320 wide: the scientific keys are 37 wide (audit three measured it).
- A calculator the student has dragged, or whose heading was tapped, stays put, and the box is no longer brought up.
- Not changed: today's view, laptops, a phone on its side, STAAR sections, secure Tests, the graphing calculator.

**Audit three, 17:56 UTC, on the first cut `28c013bbc7fd`:** TAKE WITH CHANGES. Its change (the calculator growing after a fraction or an error covered the box) is in this cut, with its tests; so is its note about the box's name.
