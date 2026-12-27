# The Texas standards' wording loads after Home (both Homes)

Owner's yes: Q339, 23 December. The first-load baseline is lowered on purpose.

**What changes for people: nothing they can see.** Home downloads about 7 KB less before it draws. The official sentence of each of the 272 standards is now fetched once Home is up. Every skill's name is still there from the first paint.

**How it works**

- `functions/shared/texasStandardFacts.mjs` holds each standard's code, course, strand and links. The first load uses this one.
- `functions/shared/texasStandardDescriptions.mjs` holds the sentences.
- `functions/shared/texasStandards.mjs` is still the whole registry, facts and sentences together. The server and every screen that shows a sentence import it.
- The 85 skill names that used to be worked out from a sentence are now listed in `pathSkillLabels.mjs`. A test checks each against its sentence.
- "Recommended for you" on student Home is the one part of either Home that shows the sentences. It already waited for a read before drawing. It now waits for the sentences too, side by side with that read, and draws once.

**If the sentences cannot be fetched**, "Recommended for you" shows each skill's short name in place of its sentence. Opening My Math Path shows the "MathMaster was just updated" page with its button to load again, the page a screen shows today when its code cannot be fetched.

**First load**, measured on main `6cfea1a5890e` with the script CI uses: student Home 705,686 to about 698,460 bytes, teacher Home 819,937 to about 812,820.

**The baseline is lowered on purpose.** It was regenerated with `node scripts/check-first-load-budget.mjs --write-baseline`: student Home 701,435 to 698,455, teacher Home 820,484 to 812,815. The same run would have raised the sign-in page's figure, so that one line was put back to 134,803. The allowance is unchanged at 8,192.

**The server** behaves the same with or without a deploy. No stored data, rule or function changes.
