# Polish rows: 20 patches, one per row

All cut for main `0d0883f236ff`; row numbers are the polish walk's. **Every one waits for the owner's yes.** None has a switch. Apply in the order of the table. Each has a test that fails on main, and its own switch-ledger record (exit 0). The older eight were cut on `474dd9eef5ed` and apply unchanged.

| Row | What changes | Words change | Also needs | sha256 |
| --- | --- | --- | --- | --- |
| 509 | Proctor monitor offers only the buttons the server accepts | none | – | `74f4a8f3afd0` |
| 472 | Administration checks name the right next step and give plain times | yes | functions | `70b2f505b945` |
| 452 | A second class of one name and period is asked about; half-filled bell times are not saved | yes | – | `e13775cbed63` |
| 450 | Roster check makes a class only for a period a student is in | none | functions | `ec15be95fdf4` |
| N57 | Find takes “goals” to Weekly Path (new teacher view) | none | – | `b446c5487093` |
| 424 | Administration says what it is for | yes | – | `f2936cee87ba` |
| 426 | Path content coverage in plain words, codes folded | yes | functions | `bec2be675a7a` |
| 342 | Question editor’s AI-repair buttons say what they do | yes | – | `62f93e66b347` |
| 418 | Import says when a picture or a story was left out of a lesson | yes | – | `2f8ef94d22a8` |
| 485 | Phone: the review’s table fits, its foot is smaller, a live tile shows the whole lesson name | none | – | `57bed07c02eb` |
| N69 | Class grid and TEKS & Mastery say what a blank question does | yes | – | `e991d7efd929` |
| 454 | Equation tool says how to cross out; unused balance line not drawn | yes | – | `73218b823800` |
| 324 | A refused change says what to do | yes | – | `db8f2b2f760a` |
| 231 | A teacher’s Spotlight request stays in view | none | – | `9fa0fa0ee6da` |
| 238 | A Recovery question has one Submit | yes | – | `28d3514e54a5` |
| 237 | Home says a Recovery once | yes | – | `7960f405376f` |
| 234 | My Grades says which grade is on the report card | yes | – | `fb04019557e2` |
| 322 | A closed section’s answer box looks closed; no “keep working” | yes | – | `b464622fabb0` |
| 388 | Narrow STAAR screen: References and the calculator take turns | none | – | `78812785f0b0` |
| 412 | “Show progress” is not cut at 200% text on a phone | none | – | `703d9dea716a` |

**Joining them.** No code clashes. Five switch-ledger files do (`ClassesAdmin.jsx.json`, `App.jsx.json`, `assignmentWorkspaceView.jsx.json`, `saveStatusModel.js.json` and `App.css.json`): keep both sides' entries.

**First load**, audit eleven's exact gzip bytes (hash names made the same), each patch built alone on main `0d0883f236ff`. Seven rows add bytes, and **each of the seven needs the owner's yes by number**; my earlier tenths of a KB hid four of them and the sign-in share:

| Row | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| 237 | 0 | +103 | +103 |
| 322 | +49 | +92 | +92 |
| 238 | +24 | +61 | +61 |
| 324 | 0 | +31 | +31 |
| 485 | 0 | +14 | +22 |
| 231 | 0 | +19 | +19 |
| 412 | 0 | +3 | +3 |
| all twenty joined | +73 | +297 | +305 |

The other thirteen add nothing (426 takes 1 byte off). No baseline is raised.

**Audit eleven: all twenty are TAKE.** 452 was first TAKE WITH CHANGES, for one test. It was recut as `e13775cbed63` with that test: half-filled times on B Day, and in today's special times, each on its own. Taking either line out of `bellTimesToFix` now fails it. No source change. **For the owner to know: 450 changes what the roster migration writes (fewer classes).**

**Looked at in a browser with the made-up school:** 231, 234, 237, 238, 322, 388, 412 and 485 (the review; not the live tile). **Not looked at with the fix in:** 454, 324 and N69, which rest on their tests.

## The words, old and new

| Row | Read by | Old | New |
| --- | --- | --- | --- |
| 472 | administrator | Not ready — finish assigning teachers of record, then run this again. | Not ready yet: 40 records need updating. Press “Backfill record access”. / Not ready yet: 2 active students … in a class with no teacher. Give each class a teacher, then run this again. |
| 472 | administrator | Waiting for 2026-12-24 to end (…Z) | Waiting for Thursday, December 24 to end: … |
| 472 | administrator | times as 2026-10-05T15:00:00Z | October 5, 2026 at 10:00 AM |
| 452 | administrator | (nothing) | There is already a class like this / “X” is already here in Period 1, taught by … Save a second class with the same name and period? / Save a second class |
| 452 | administrator | (nothing) | Not saved. Period 2 has no end time on A Day. Fix this, then save again. (also: no start time; the end is not after the start) |
| 424 | administrator | Root administration is server-authorized. Manage teacher access, student accounts, permanent erasure, and the administrative audit trail here. | Give teachers access, look after student accounts, permanently delete a student’s records, and see who changed what. |
| 426 | administrator | Assessment frameworks keep their own release-safe refreshes. … Every package is validated by the production issuer before Firestore changes. … | These buttons put the newest built-in test practice in front of students. ASVAB has its own button, and Digital SAT, ACT and TSIA2 share one, so neither can overwrite the other. Every question is checked before anything is saved. The questions for your courses are published above. |
| 426 | administrator | Recommended existing-install order after deployment: course Path release → ASVAB → SAT/ACT/TSIA2. The SAT/ACT/TSIA2 action is atomic and preserves the independently tracked ASVAB release. | After an update, use them in this order: course questions → ASVAB → SAT/ACT/TSIA2. The SAT/ACT/TSIA2 refresh is saved all at once or not at all, and it never changes ASVAB. |
| 426 | administrator | … built-in content is published as one certified release. It was compiled, Firestore-certified and proved issuable … | The built-in questions for Grade 6, Grade 7, Grade 8, Algebra I and Algebra II are published together. They were tested before this update went out. Publishing compares them with what students have now and changes only what is different. |
| 426 | administrator, teacher | Import a different seed package instead | Import question files instead |
| 426 | administrator | (codes in the open) | Release details, for support (folded) |
| 342 | teacher | Copy Safe Repair Pack Prompt | Copy repair request for AI |
| 342 | teacher | Import Safe Repair Pack / Checking Repair Pack… | Upload the AI’s repair / Checking the repair… |
| 342 | teacher | Safe Repair Pack prompt copied | Repair request copied |
| 342 | teacher | Paste JSON instead of uploading a file | Paste the AI’s answer instead of uploading a file |
| 418 | teacher | (nothing) | Assignment read, but something is missing |
| 418 | teacher | (nothing) | Question 2: the picture in "image" was left out of the lesson. MathMaster cannot show pictures from a lesson file. Describe it in the prompt, or give the numbers as a graph or a table. |
| 418 | teacher | (nothing) | Question 2: the text in "scenario" was left out of the lesson, so students will not see it. Put it in the prompt. |
| N69 | teacher | (nothing), class grid | A question left blank counts as 0 in these grades. TEKS & Mastery looks only at the questions a student answered. |
| N69 | teacher | (nothing), TEKS & Mastery | Only questions a student answered count here. A grade also counts a question left blank as 0. |
| 454 | student | Cancellation is active directly on the equation. | You can cross out parts of the equation that cancel. Click, tap or slash one, or Tab to one and press Enter. |
| 324 | student | This change was not accepted because the assignment is no longer available. | MathMaster did not accept this change. Its section may have closed. Ask your teacher. |
| 324 | student | Some work could not be saved because the assignment has closed | MathMaster did not accept some of your work. Ask your teacher. |
| 238 | student | Submit — your only try | Save answer |
| 238 | student | … press Submit again. | … press Save answer again. |
| 238 | student | browser tab: Assignment result | Recovery – MathMaster |
| 237 | student | You have 2 Recoveries open | You have 2 more Recoveries open (only when one is shown above; no pop-up on Home) |
| 234 | student | Current MathMaster grade | MathMaster work only. The grade on your report card is your TEAMS grade, above. |
| 234 | student | 0 missing | 0 missing in MathMaster |
| 322 | student | Draft saved on this device. You may keep working. | Draft saved on this device. (only once the section has closed) |

Not repeated here: the smaller hover and error texts of 342 and 426; they are in the patches.

## Rows with no patch

- **343**: withdrawn. The content fixes lane's PR-3, approved by the owner, corrects the same question the other way: it keeps the graph and removes the six boxes. With both, nothing is left to answer. `ROW-343-TEST-AFTER-PR-3.patch` (`39152a57139c`) is one test and no code: no school bank question may draw boxes that are not marked. It fails on main and passes with PR-1, PR-2 and PR-3 in, so it lands after them. It has no words.
- **460**: already fixed by the polish fixes lane's `LIVE-TILE-MATH.patch`.
- **N72**: not on main. The narrow right-hand column that cuts the button is drawn by the question-frame lane's waiting `05-A` patch.
- **377**: its words are held by the accessibility review's `TEKS-PATHWAY-WORDS`. Offering only Algebra I and II is a product question.
- **425**: there is no school or district page to fix. A design question.

## Seen on main today

- 322: the closed message is no longer hidden, and the box already refused typing. Only its look and the line under it were wrong.
- 412: at 200% text the answer can be read at 1366 by 768, 1280 by 600 and 390 by 844. The bar still covers the lower edge of the answer box at 1366 by 768. Only “Show progress” is changed.
- 509 and the polish fixes lane's TEKS-AND-TEST-BUTTONS rewrite the same line of the proctor monitor: the second to land needs a recut.
- Near other lanes' patches: 452 (BELL-TIMES-FOLLOW-THE-DAY), 324 (LATE-ARRIVALS, the same line), 342 (one line of the authoring contract), 485 (LIVE-TILE-MATH, NOTICES-ABOVE-THE-BUTTONS, and accessibility group 1 in `AdaptivePreview.jsx`), N57 and N69 (#926 and the teacher-view lane).
- Row by row against open pull requests #925, #926, #928 and #947: 424, 485, N57 and N69 clash only in switch-ledger files.
- 424 is quoted as surrounding text by the teacher-view lane's P20-titles: the second to land may need a small recut.
- 324 after LATE-ARRIVALS clashes in `src/App.jsx` and `saveStatusModel.js`: keep both sides. That lane expects to land first and will recut its own if not.

## Full run of rows 533 to 555 together

On #954's join for main after #928 (tree `91a552ff0ea1`), in order 533 and 534, 546, 549, 554, 555: tree `0138ecbd79cb`. **Clean.** 23,026 platform tests, 23,024 passed, 0 failed, 2 skipped; emulator 710 of 710; tool gates, ledger, lint and both builds pass. First load, gzip: sign-in 134.1 KB, a student's Home 691.6 KB, a teacher's Home 804.0 KB, inside the baselines. No browser jobs run on this tree.

Trees there: 533 and 534 `50a18e5433fa`, 546 `b4311a41ce45`, 549 `9f7ce8b5dbf0`, 554 `95d41c4af805`, 555 `0138ecbd79cb`, 556 `ff5e51244836`. Alone: 549 `1ccd76396efc`, 554 `f78207778edd`, 555 `931ef8bc74b9`, 556 `07d524d82f6c`, 412 laptop `29182cb386d0`, bridge `ecaf594cb54a`, sequence on it `8475cff77632`. These replace the trees given in the sections below.

**Row 556 on top of them** (tree `ff5e51244836`): **clean.** 23,038 platform tests, 23,036 passed, 0 failed, 2 skipped; emulator 710 of 710; tool gates, ledger, lint and both builds pass. First load: 134.1, 691.7 and 804.0 KB, inside the baselines. `tests/browser/toolNumberBoxFractions.mjs`: 173 checks, all pass. Audit ten's TAKE stands for the recut. **It goes back to the owner by number before any merge.**

The bridge and sequence patches land as two pull requests, bridge first. Each passes the ledger on its own base; put in one pull request, three changes that touch both would need new ledger entries.

**Bridge and sequence, the cuts to land** (`72bd47f6b4a6`, `60744e3e72fa`; tree `8475cff77632`): **full run clean.** 23,002 platform tests, 23,000 passed, 0 failed, 2 skipped; tool tests 2,063 of 2,063, the 12 new ones among them; emulator 710 of 710; gates, lint and both builds pass. First load: 134.1, 691.1 and 803.5 KB, inside the baselines. Audit ten: TAKE. **They wait for the owner's yes.** Why they were recut: An answer exactly 5% off could be marked wrong through the machine's rounding: 0.07 for 1/15, 0.05 for 1/21, 0.1 for 2/21. The owner's rule includes 5%, and main marks them right. One line in the shared helper, one new test (red without the line). All 1,244 such cases with bottoms to 2,000 are now right; 604 were wrong. Audit ten withdrew the TAKE on the first cut and reads this one. Tests cover both sides of the line, a negative value, and both real graders.

**The first cut together** (tree `9873abc1d0eb`): **clean.** 23,002 platform tests, 23,000 passed, 0 failed, 2 skipped; tool tests 2,062 of 2,062, the 11 new ones among them; emulator 710 of 710; gates, lint and both builds pass. First load: 134.1, 691.1 and 803.4 KB, inside the baselines.

**On main after #954 and #988** (tree `e27e20318380`) every patch applies unchanged: 533 and 534 `e25843bef4c6`, 546 `e05d829cc365`, 549 `5f193141f76d`, 554 `a31f6d952ed0`, 555 `0ad919c43d05`, 556 `1d2d2d81b963`. Alone: 549 `39ad2262070e`, 554 `58a5d0cf3b50`, 555 `a29daeda92aa`, 556 `a04935bb7ae7`, 412 laptop `28c11d482e1b`, bridge `6f605325afbb`, sequence on it `dcd4ec790ba0`. The suites were not run on these.

## Rows 533 and 534: a set typed the way the box shows it

`ROW-533-534.patch` (`52bb841b56bb`, the second cut), one patch, on main `716113f5d045` (tree `2645da491ac0`; with #954 under it `a0fd413be37a`). **It waits for the owner's yes.** No switch, no Functions deploy.

- **533 is true on main, and #954 does not fix it.** `{3, 1/2, -2}` typed with spaces was held as `{3,}1` over 2, then `−2}`, and marked wrong. Without spaces, a set ending in a fraction got a second closing brace. The on-screen keypad's `}` went inside the fraction. `(3, 1/2)` broke the same way in a box that takes any expression.
- **534 is true on main, and #954 cures it for the built-in lessons,** whose example it moves above the box. What is left is a hint an author writes with braces, which wins over the example and is still drawn in the box without them. The patch cures that in the box itself. No built-in lesson has such a hint. (Corrected: an earlier version said two secure tests show `{value, value, …}` without braces. The secure test's math box is never given that hint.)
- **The fix is only in what the box holds.** No grader changes, and no stored work is marked again. A set with a wrong member is still wrong.
- **Not changed, for the owner to choose:** `3, 1/2, -2` with no braces is still marked wrong.
- **The second cut** answers audit ten, who found five answers the first cut broke. A space now stays in a round or square bracket only after a comma or an operator, so `(1,2 ,(3,4` still closes each point. Inside braces it stays in the bracket, which also cures `{3, 2(x +1)}` and `{(1 + sqrt(5))/2, (1 - sqrt(5))/2}`.
- **Typed into the real box on main and on the patch:** 250 of the built-in answers with brackets, 1,561 ways of spacing them: 26 go from wrong to right, none from right to wrong. Another 277 of my own: 39 and none. In a box for a point or an interval nothing changes in marking.
- **Seen, not fixed:** a mixed number inside a set, `{3 1/2, 2}`, is now held correctly and still marked wrong for a key of `{3.5, 2}`; `{-1 / 2, 3 / 4}`, with spaces round the slash, is still broken, as it is on main.
- **Audit ten: TAKE** on the second cut. **Full run clean** (main `716113f5d045` with #954 and the patch, tree `a0fd413be37a`): 22,569 platform tests, 0 failed, 2 skipped; emulator 710 of 710; gates, lint, builds and first load pass. Its own 654 marked typings: 187 wrong to right, 2 right to wrong. **For the owner to know:** those 2 are one case, a set with an absolute value typed with a space, `{1, |x+1|}`. Without the space it is wrong on main too, and no built-in answer is such a set.

## Row 546: absolute value bars typed with spaces

`ROW-546.patch` (`530dd48db109`, the third cut), on top of `ROW-533-534.patch` (`52bb841b56bb`) on main `716113f5d045`: tree `ee574ea4a09a`; on #954's join (`015254d46c12`), `bfe12b09bfda`. **Audit ten: TAKE. It waits for the owner's yes.** No switch, no Functions deploy, no stored work marked again.

**Full run clean, the pair on #954's join** (tree `1ca38f591f7c`; today's `bfe12b09bfda` differs in four browser test files of #954's): 22,687 platform tests, 0 failed, 2 skipped; emulator 710 of 710; gates, lint and builds pass. First load, gzip: sign-in 133.9 KB and a student's Home 690.9 KB, both as without the pair; a teacher's Home 803.0 KB, from 802.9.

- **True on main:** `y = 2|x - 3| + 4`, `|T - 37| = 3` and `|x + 2| = 5`, typed with spaces, are marked wrong. The space after the x left the bars and the closing bar opened an empty pair.
- **The fix is only in what the box holds.** The space still leaves the bars, because `|x +3` for |x| + 3 is right today. A closing bar now takes in what was typed since. In a set, a bar that starts an item opens an absolute value, which closes the one case audit ten found, `{1, |x+1|}`; the bar of `{x | x > 3}` is unchanged.
- **The third cut** answers audit ten. One more bar straight after an item, `|x + 2|y|`, pairs the bars as |x| + 2|y|, as main does; after an operator or a power, `3|x + 1| - 2|y - 4|`, both pairs stay whole. The bar of a set rule stays after an item with a variable, `{x^2|x>1}` and `{(x,2)|x>1}`, and `{x |x|, 2}` is an absolute value.
- **Typed into the real box, main against both patches:** the 61 built-in answers with bars, 1,059 ways: 379 wrong to right, 0 right to wrong. 61 answers of my own with bars, 1,168 ways: 631 and **17**. The 277 of rows 533 and 534 again: 39 and 0.
- **Those 17, for the owner to know,** are one kind: absolute values the student never closes, `|x + 2|y` meant as |x| + 2|y|. It is now held as |x + 2|y, the plain reading of the same characters. No rule gives both.
- **Seen, not fixed, wrong before and after:** bars typed straight into a denominator or root, `1/|x|` and `sqrt|x|`, land outside it, with or without spaces; bars inside bars with spaces, `|x - |y - 1||`; a mixed number in bars, `|3 1/2|`.
- **Land it in the same pull request as rows 533 and 534.** The ledger is 0 for the pair against main, with and without #954. If the first patch is merged alone, this one's ledger files must be written again first (nine changes in `src/MathInput.jsx`).
- **Held by:** `typedBarsEntry.test.mjs` (4) and 26 new cases in `mathEntryContract.mjs`.

## Row 549: a key that is an absolute value over a number

`ROW-549.patch` (`03e062de413d`), its own patch, on #954's join (tree `015254d46c12`): tree `652f63f565bb`; after rows 533, 534 and 546, `995f53a20649`. **Needs a Functions deploy, with or before Hosting, or the page says right and the server wrong. It waits for the owner's yes.** No switch, no stored work marked again.

- **True on main,** in the assignment grader, the server's grader and My Math Path's server function: for the key `|x-3|/2` the student who types exactly that is marked wrong, because the box makes it a fraction and the marking did not match it. Also `|x|/2`, `y=|x|/2`, `3/|x|`, `|x+1|/|x|`, `2|x|/3`. For the key `|x|*|y|`, `|x||y|` was refused; typed with its sign it was already right.
- **No built-in key has either shape:** teacher-written questions only.
- **It is one more comparison after all the others have refused,** so no answer that is right today can become wrong. Checked for the other fault: 164,005 pairs of key and answer compared with their real values, none wrongly accepted; 553 answers typed as their key, 63 right before and 553 now; the 61 built-in answers with bars against each other, no verdict changes.
- **Seen, not changed:** the key `1/2|x|` still refuses |x| over 2, because the same characters can mean 1 over 2|x|.
- **Raised by audit ten, still refused as on main:** `||x|-3|/2` and `|x|(x+1)/2` as the box writes them.

## Row 554: a coefficient list that reads no fractions

`ROW-554.patch` (`363033d4161d`), its own patch, on #954's join (tree `015254d46c12`): tree `b99f1f0737cb`; after rows 533, 534, 546 and 549, `36bb7dabee3b`. **Needs a Functions deploy, with or before Hosting. It waits for the owner's yes.** No switch, no stored work marked again.

- **True on main:** in the polynomial workshop's Division view, for (3x² + x + 1) ÷ (2x + 1), "3/2, -1/4" is marked wrong and "1.5, -0.25" right. The area model's "Expanded coefficients" box has the same reader.
- **The fix is one line:** each number of the list is read as the workshop's one-number boxes read theirs.
- **One kind of list turns from right to wrong, and should:** a fraction used to be skipped, so "1, 1/2, 2" was right for x + 2. In 16,900 made-up lists, only lists with a fraction read differently.
- **Built-in questions:** the one built-in Division question has whole-number answers, so today only teacher-written questions meet this.
- **The other tools' boxes:** [SWEEP-TYPED-NUMBERS.md](SWEEP-TYPED-NUMBERS.md). Three more text boxes have the same fault: row 555, below. The browser's number boxes: [OWNER-NOTE-NUMBER-BOXES.md](OWNER-NOTE-NUMBER-BOXES.md).

## Row 555: three typed lists that read no fractions

`ROW-555.patch` (`954ac47963a4`), its own patch, on #954's join (tree `015254d46c12`): tree `2f8986ef808e`; after rows 533, 534, 546, 549 and 554, `d3f39d7d85d3`. **Needs a Functions deploy, with or before Hosting. It waits for the owner's yes.** No switch, no stored work marked again.

- **True on main:** relation mapping's domain and range, function investigation's intercepts and function operations' excluded x-values mark "1/2" wrong and "0.5" right. For an exclusion of 1/3 no entry is right.
- **The other half:** relation mapping and function operations skipped a fraction, so "1, 1/2" was right where only 1 is excluded. It is now wrong. "3/0" and "1 5/4" are not skipped either.
- **A pasted minus** is now read in the intercept and excluded-value boxes, as it already was in the domain and range.
- **Two existing expectations are changed,** because they stated the fault; the patch's note under `docs/plans/switch-ledger/notes/` names both, old and new.
- **Checked:** 84,672 made-up lists in the three readers; only lists with a slash or a pasted minus read differently.
- **Built-in questions:** none has a fraction in these boxes.
- **Seen, not changed:** relation mapping's typed boxes for plotting a point do nothing when "1/2" is typed.

## The exponential and log bridge: a small value matched by 0

`ROW-BRIDGE-SMALL-VALUES.patch` (`72bd47f6b4a6`), its own patch, on #954's join (tree `015254d46c12`): trees in the first section. **Needs a Functions deploy, with or before Hosting. It waits for the owner's yes, and must land before AUTHORING_CARDS goes on.** No switch, no stored work marked again.

- **True on main,** driven in the app: for 5^-3 (0.008) both "0" and "0.01" are marked right; "0" also for 10^-3 and 2^-7. A decimal was right within 0.01, however small the value.
- **Now** a decimal is right within 0.01 or a twentieth of the value, whichever is less. Nothing changes from 0.2 up. An answer that is zero still takes 0. Fractions are read as before.
- **The screen changes too.** The bridge printed 2^-14 as 0.0001 and 10^-6 as 0, so a student who copied the screen would have become wrong. A number under 0.1 is now printed to four significant figures.

192 powers (twelve bases, exponents -9 to 6), each typed fourteen ways, before and after:

| Typed as | Right both | Wrong both | Right to wrong |
| --- | --- | --- | --- |
| the exact value | 192 | 0 | 0 |
| 4, 3 or 2 significant figures | 506 | 70 | 0 |
| what the new screen prints | 192 | 0 | 0 |
| 1 significant figure | 83 | 72 | 37 |
| 0 | 0 | 132 | 60 |
| the value with the wrong sign | 0 | 135 | 57 |
| the value + 0.009 | 102 | 0 | 90 |

Nothing went from wrong to right.

- **A choice to name:** an answer rounded to one digit can turn wrong, such as 0.02 for 1/64 or 0.01 for 1/81.
- **Existing expectations changed:** 0.045 and 0.0499 were stated as right for 5^-2 (0.04). They are 12% and 25% off; the tests now use 0.041, and 0.5099 for 2^-1.
- **Built-in questions:** none of the repository's bridge questions has a value under 0.2.
- **The same fault elsewhere, not changed here:** the Sequence Explorer marks "0" right for the 8th term of 1, 1/2, 1/4 ... (1/128), run through its grader. By reading only, the polynomial workshop, function investigation, sign and solution analyzer, complex plane, parabola lab, transformations lab and step algebra (0.01), the inverse and composition lab (0.02) and the systems workspace (0.05) also use a fixed gap.

## Row 556 (Q335): a tool's number box takes a fraction

`ROW-556.patch` (`1983d2f0f7fa`), its own patch, on #954's join (tree `015254d46c12`): tree `3ff7cdf64932`; after rows 533, 534, 546, 549, 554 and 555, `b3da69414fe0`. **Audit ten: TAKE. Full run clean.** **Needs a Functions deploy, with or before Hosting. It goes back to the owner by number before any merge.** No switch, no stored work marked again.

- **Before:** "2/3" in a tool's number box became 23, was saved as 23 and used a try. Now the box shows 2/3, 1 1/2 or -2/3 as typed.
- **Tools changed:** Graphing Lines, point meaning, relationship model, axis set-up, interactive graph, function investigation, inverse and composition, inverse derivation, step algebra, inequality building, systems, transformations, constraint function builder.
- **Data modeling** keeps its boxes and says "Type a decimal. These boxes do not take fractions."
- **The two exact tools** (Graphing Lines, point meaning) now count 2/3 as right. A typed 0.67 or 0.6667 is still wrong there.
- **A half-typed number** such as "2/" is read as an empty box. In most tools that leaves Submit off, so no try is used. Composition, inverse, function investigation, transformations (match and anchor), the inequality's own point and the function builder let an empty box be submitted, before this change and after it, and a try is used there.
- **Phone keypad:** a fraction key and a new "space" key for 1 1/2. All keys fit a 320 px screen.
- **My Math Path** marks the systems tool in its own code; it was changed too. A blank boundary point there was read as 0 and is now sent back.

**What is stored:** the text as typed ("2/3"). The inequality tool's points and the function builder's numbers are stored as numbers, as before; the builder's draft also keeps the typed text.

**In the made-up school, marked by the server** (each a first try, the other box right):

| Tool | Typed | Shown and stored | Before | Now |
| --- | --- | --- | --- | --- |
| Graphing Lines, slope 2/3 | 2/3 | 2/3 | 23, wrong | right |
| Graphing Lines, slope 2/3 | 0.6667 | 0.6667 | wrong | wrong |
| Graphing Lines, slope 1 1/2 | 1 1/2 | 1 1/2 | 112, wrong | right |
| Function investigation, vertex 2/3 | 2/3 | 2/3 | 23, wrong | right |
| Function investigation, vertex 2/3 | 0.67 | 0.67 | right | right |

- **First load:** no more bytes for sign-in, a student's Home or a teacher's Home.
- **Existing expectations changed:** the patch's note under `docs/plans/switch-ledger/notes/` and the two test files say which. The main ones: a space alone in Graphing Lines was read as 0 and right for an intercept of 0, and is now blank; "1/2" for a slope of 0.5 was wrong and is now right.
- **With the bridge patch:** no code clash. Both create `docs/plans/switch-ledger/functions/shared/toolMath/shared/toolMath.mjs.json`; keep both sides' entries.
- **Seen, not changed:** Graphing Lines prints a slope the author wrote as 2/3 as 0.6666666666666666x. Worked solutions still give a rounded decimal beside a fraction.

## The Sequence Explorer: a small term matched by 0

`ROW-SEQUENCE-SMALL-VALUES.patch` (`60744e3e72fa`), its own patch, **on top of the bridge patch, whose two shared helpers it uses**: trees in the first section. **Needs a Functions deploy, with or before Hosting. Audit ten: TAKE. It waits for the owner's yes.** No switch, no stored work marked again.

- **True on main,** driven in the app: for 1, 1/2, 1/4 ... "0" and "0.01" are marked right for the 8th term, 1/128, under a table that shows the 7th as 0.0156. "0" is also right for a missing term of 0.00025.
- **Now** a term, a sum and a difference are right within 0.01 or a twentieth of the value, whichever is less; a common change and a first term within 0.001 or a twentieth. Zero is still right where the answer is zero. Points on the graph are not changed.
- **The screen** prints a term under 0.1 to four significant figures, so a copied term is right.

1,200 terms of 120 sequences, before and after:

| Typed as | Right both | Wrong both | Right to wrong |
| --- | --- | --- | --- |
| the exact value | 1,200 | 0 | 0 |
| 3 or 2 significant figures | 2,076 | 324 | 0 |
| what the new screen prints | 1,200 | 0 | 0 |
| 0, where the term is 0 | 6 | 0 | 0 |
| 1 significant figure | 534 | 551 | 115 |
| rounded to 2 places | 925 | 0 | 275 |
| 0, where the term is not 0 | 0 | 967 | 227 |
| the wrong sign | 0 | 996 | 198 |

Nothing went from wrong to right.

- **For the owner to choose, with the bridge's one-digit roundings:** a question that asks for "the nearest hundredth" would mark a correct 0.02 for 1/64 wrong. No sample question in the repository does; a teacher's could.

## The rest of row 412: an answer box left under the button bar

`ROW-412-LAPTOP.patch` (`1699bf8535c9`), on #954's join for main after #928 (`91a552ff0ea1`): tree `29182cb386d0`. **Built. All 24 of its browser jobs pass (large text, focus, contrast, the keyboard sweep, Work View, student runtime): 14 on this tree, 10 on the same patch over the join before it. Full run clean: 23,004 platform tests, 23,002 passed, 0 failed, 2 skipped; tool tests 2,051; emulator 710 of 710; gates, lint, builds and first load pass. (One platform part was run twice: the first time it found a log file the browser jobs had left in the checkout.) Audit ten: TAKE. It waits for the owner's yes.** No switch, no Functions deploy, no words, no marking.

- **Reproduced with the browser's own text size setting:** at 1366 by 768 and 200%, 65 of the box's 98 pixels were under the bar while typing. Also at 1280 by 600: 24 pixels at normal size, 52 at 150%.
- **Cause:** the page and each answer box both kept the pinned bars clear, so the space was counted twice and came to more than the screen.
- **After, with no Warm-Up banner pinned:** nothing covered at 100, 125, 150 and 200% on 1366 by 768, or at 100, 125 and 150% on 1280 by 600.
- **Not mended:** 200% on 1280 by 600. Only 71 pixels are left between the pinned bars, less than the box is tall.
- **Not mended, with the Warm-Up banner pinned** (measured by audit ten): 200% on 1366 by 768, where 8 of 10 tries are still covered (9 on main), 49 pixels free for a box of 99; and 150% on 769 by 700, where about 14 pixels stay under the bar although the box would fit in the 126 free, because the page keeps 56 more for the label.
- **Held by:** `answerBoxClearOfTheBar.test.mjs` (2), which reads the style sheet, not the screen.

## The same small-value fault in seven more tools (nothing built)

Run through each tool's own server grader on main `91a552ff0ea1`:

| Tool | Allowed now | Value | "0" is |
| --- | --- | --- | --- |
| Polynomial workshop | 0.01 | P(r) = 0.008 | right |
| Function investigation | 0.01 | vertex x = 0.008 | right |
| Complex plane | 0.01 | 1/125 | right |
| Parabola lab | 0.01 | focus y = 0.008 | right |
| Transformations lab | 0.01 | shift 0.008 | right |
| Inverse and composition | 0.02 | 0.008 | right, and so is 0.02 |
| Systems workspace | 0.05 | x = 0.04 | right, and so is 0.08 |

- **Not run yet:** the sign and solution analyzer (0.01 when a candidate is checked). By reading, the same.
- **Not faults:** step algebra (its solver keeps exact values, so no rounded number is typed) and representation match (the student picks a row).
- **The systems workspace is different.** 5% there would also change ordinary values: for x = 1/3, 0.3 and 0.37 are right today and would be wrong. That is a choice for the owner, not a small-value fix.
- **Seen there too:** for x = 1/2, 0.45 is right and 0.55 is wrong, though both are 0.05 off: the machine's rounding.
- **Size:** each patch may add bytes to a student's Home, which has about 30 left once rows 40 and 573 and this lane's rows are in.

## Waiting on the owner: does an unfinished answer use a try?

On main, a try is used when one box is empty (or "2/") and the rest are filled, in: composition, inverse, function investigation, transformations (match and anchor), the inequality's own point, and the function builder. Found by audit ten, given to this lane (December 24). The Geometry and new courses lanes have the same question for the new tools, so one answer covers all. The new courses lane is making the list. **No code until the owner answers.**

## On main after polish set A (tree `3641bbfb520f`)

The order after #992: #990, #991, #992, LATE-ANSWERS-ON-RESULTS, #955, #960, #962, polish set A. Rebuilt here step by step; all seven trees are the integrator's.

**Two patches need a join, each in one ledger file only.** No program or test line differs.

| Patch | Use instead | Sum | The file |
|---|---|---|---|
| Rows 533 and 534 | `ROW-533-534-AFTER-SET-A.patch` | `834e9190f524` | `src/MathInput.jsx.json` |
| Row 546, on it | `ROW-546-AFTER-SET-A.patch` | `29e1c374211f` | the same |
| Sequence, before the rows | `ROW-SEQUENCE-SMALL-VALUES-AFTER-SET-A.patch` | `4d3163150840` | `src/tools/sequenceExplorer/SequenceExplorer.jsx.json` |
| Sequence, after the rows | `ROW-SEQUENCE-SMALL-VALUES-AFTER-ROWS-AFTER-SET-A.patch` | `c757a6ba7cd5` | the same |

Everything else applies unchanged. Trees, each on the one before it:

- **Rows first:** 533 and 534 `2ee24fbfe9ca`, 546 `23c55d0d2791`, 549 `8b1530318187`, 554 `c914262669a3`, 555 `27f981df2bef`, 556 `2a044f38e5fb`, 412 laptop `1876c6c1b42a`; then the `AFTER-ROWS` cuts: bridge `c68e4b1d8469`, sequence `0cac36e32b5a`, polynomial `d495e8e237ba`, investigation `90e449d0ce60`, parabola `7f7c8e2da47a`, complex plane `1ea9ef33b659`, inverse `ddf6c3e9b10e`, transformations `3bd55369ed79`, sign analyzer `4175790be700`, systems `9c8f251b9b27`.
- **Small values first:** bridge `0145d76ce9ef`, sequence `52c3426bd6f9`, polynomial `f19f92a9bfe1`, investigation `6f9e9fd65153`, parabola `1295286458df`, complex plane `77247efacb45`, inverse `bb7c892ad1ac`, transformations `d6e1d1886fab`, sign analyzer `64870909d2e1`, systems `b2e668d272f9`.
- **Alone on set A:** 549 `6b442de592f9`, 554 `83d8926521a3`, 555 `d044e9f266a9`, 556 `91055b762b36`, 412 laptop `96af151827e1`, systems `fca34a7952d1`.

The ledger exits 0 at each step. Rows 533, 534 and 546 share one record, so 546 is checked from below 533. Lint 0 and 2,100 of 2,100 tool tests on `9c8f251b9b27`. No full suite on these trees.

**After new courses' six patches** (`after-set-a/`): row 549 also needs the known join (`sameValueAsProducts` in `answerEquivalence.mjs`, and its ledger file). The other patches apply as above.

**Test names removed by these patches: none.** Counted as lines that start with `test(`, `it(` or `describe(`.

## Small values in eight more tools: one patch each

Seven tools marked 0 right for 0.008, and the systems workspace marked it right for 0.04. All cut for main `8397800f1` (tree `e27e20318380`). **Audit ten: TAKE, all eight and the `AFTER-ROWS` cuts. Each waits for the owner's yes, by number. None has a switch. Each needs a Functions deploy, with or before Hosting.** Nothing stored is marked again.

- **The seven** go on top of `ROW-BRIDGE-SMALL-VALUES.patch` (`72bd47f6b4a6`) and use its rule: right within the old allowance or a twentieth of the value, whichever is less. A value that is zero still takes 0. Nothing changes from 0.2 up (0.4 where the old allowance was 0.02).
- **Systems workspace** stands on main alone. The 0.05 allowance stays; 0 is right only where the coordinate is 0, or under 0.00005, where the reduced matrix on screen prints 0. The owner can drop or change it without touching the others.

| Tool | Patch `ROW-…-SMALL-VALUES.patch` | Sum | Tree alone (the seven: with the bridge) | Tree in order, after bridge and sequence | `…-AFTER-ROWS.patch` sum | Its tree |
|---|---|---|---|---|---|---|
| Polynomial workshop | POLYNOMIAL | `1fb44f455545` | `c255a0e4e429` | `ca660714d9cc` | `ff2c102949c4` | `9b0a35a01c14` |
| Function investigation | INVESTIGATION | `9f1882ab4175` | `840f60a2a842` | `1895a7e8a220` | `2a1d475892a7` | `9322024ba6c0` |
| Parabola lab | PARABOLA | `23bc9960ce5b` | `81728ab933b4` | `94e187ea0aa9` | `23bc9960ce5b` | `129ecbbcb142` |
| Complex plane | COMPLEX-PLANE | `09e4a760155f` | `b43c6aa36b28` | `d6911741dc3c` | `09e4a760155f` | `8c663f55ad7c` |
| Inverse and composition | INVERSE | `0d0650f9357c` | `b991ee5c57d9` | `74984df941f9` | `145afef590cb` | `6800ba2a5f3b` |
| Transformations lab | TRANSFORMATIONS | `d10c39b926fa` | `74aeada1dda0` | `594bbf23faa3` | `60c3e894bef7` | `b7e4461ce2bf` |
| Sign and solution analyzer | SIGN-ANALYZER | `8971b9586833` | `e4fb9b1648b2` | `5d0f757bca4f` | `8971b9586833` | `9603b901e1de` |
| Systems workspace | SYSTEMS | `49b65a20290f` | `4bbde9af0499` | `f6cce6a3642c` | `c7c10c9d815f` | `9c8c9b7c1ca0` |

**The `AFTER-ROWS` cuts** are for a main that already has rows 533 to 556 and 412's laptop patch (tree `e1e8ccc5a0c6`), applied in the table's order after `ROW-BRIDGE-SMALL-VALUES-AFTER-ROWS.patch` (`368ee1887eb7`, tree `12fba13db80b`) and `ROW-SEQUENCE-SMALL-VALUES-AFTER-ROWS.patch` (`e894ab0fae03`, tree `31bc889337b0`). Rows 554 and 556 touch the same lines: in code for the polynomial, investigation, inverse and transformations patches; for the bridge and sequence only in ledger files. Both sides are kept: 556's reading of fractions, with the new allowance.

**The follow-up audit ten asked for (audit ten: TAKE, both)**, two patches, cut on the integrator's firm base (`0ebb7031917e`, tree `62ee00308b54`) with bridge, sequence and the eight on it (tree `81b926a4468f`). They land after the eight:

- `SMALL-VALUES-FOLLOW-UP.patch` (`5d7f6a0e4595`, tree `f4f45a0c6865`). The parabola and inverse worked solutions now say the number the screen shows. In the sign analyzer a rounded candidate stands for the nearest exact one, not the first one near it. Two tests more hold the check rows.
- `SYSTEMS-SMALL-VALUES-FOLLOW-UP.patch` (`057e96274093`, tree `ecf465eb1458`): one test that holds the 0.00005. No program line. Drop it if systems is dropped.

Both also apply after rows 533 to 556 (audit ten's trees: `6f60ad3c52a5`, `e195d9a4d788`). Ledger 0, lint 0, 2,105 of 2,105 tool tests. Each of the five faults audit ten's points allow goes red. No full suite.

**Landing (audit ten):** the eight pass the ledger as one pull request after bridge and sequence. They do not pass in one pull request together with bridge and sequence, or with rows 533 to 556, unless the records are recut.

**Screens that change.** A student may copy what the screen prints, so a printed number must be marked right.

- Inverse and composition: f(1) = 0.00137 was printed as 0.001. It is now printed as 0.00137.
- Sign and solution analyzer: the radical equation printed 0.00064 as 0.0006. It now prints 0.00064.
- Parabola lab: the point P, the same way.
- Worked solutions (complex plane, parabola, transformations): two places wherever two places are marked right, four significant figures otherwise. 1/27 was stated as 0.04.
- Inverse and composition's worked solution still rounds to three places; where that would be marked wrong there is none, as before.

**Checks.**

- **Full run clean** on all eight in order after bridge and sequence (tree `f6cce6a3642c`, main `8397800f1`): 23,035 platform tests, 23,033 passed, 0 failed, 2 skipped; tool tests 2,100 of 2,100; emulator 753 of 753; tool gates, lint and build pass. First load 134.1, 691.1 and 803.4 KB, inside the baselines. The patches had no full run one by one, and no browser job.
- **First load with HOME-WITHOUT-GRADERS** (`1048ef8f899b`) under each: at most 134.0, 657.2 and 769.9 KB. That base alone is 134.0, 657.1 and 769.8 KB. The size check passes on every one.
- Each patch has its own test file, red on the unchanged code.
- 41 planted faults, each putting one old allowance back: all red. The first tests missed 11, so four files were made fuller.
- 160,000 random typed decimals through the old and new graders, 20,000 a tool: none newly right; every one newly wrong is more than a twentieth off, or, in systems, a typed 0. The table's order and the `AFTER-ROWS` order gave the same counts. This ran before the three screen changes, which touch no grader.
- All tool tests on the `AFTER-ROWS` tree: 2,100 of 2,100.
- Each patch's ledger record exits 0 on its own base.

**Old expectations changed on purpose:** 0 right for 0.005 (`polynomialWorkshopSharedGrading`); two places always (`kAudit_complexPlaneLab`); the frozen copy of the old Check (`inverseCompositionLabSharedGrading`).

**Polish notes, raise only.**

- Sign and solution analyzer, radical solve, on main: a correct rounded candidate (0.667 for 2/3) must be called "extraneous" to earn the check part; "solution" is marked wrong. The grader asks whether the two sides agree to a billionth at the typed number.
- Systems: for x = 1/2, 0.45 is right and 0.55 is wrong. Exactly at the edge, the machine's arithmetic decides.
- Systems: after a right answer of 1/300 the message still says the lines meet at (0, 0), because it rounds to two places.

## Rows 561 and 562 (the bridge and the Sequence Explorer): the owner's rule

The owner chose "one-digit roundings are wrong" (Q338). The patches do not do exactly that: a decimal is right within a twentieth of the value. 0.02 for 1/64 is wrong; 0.008 for 1/128 and 0.06 for 1/16 are still right, as on main. Through both graders, on values under 0.2: "0" is never right, two digits are always right, and of the one-digit roundings 44 of 99 (bridge) and 161 of 324 (sequence) are still right. This lane had described the rule too simply. Asked again as Q350. **The owner's answer: "right if within 5%".** The patches stay as built. Their merge is its own question, once the full run is clean.
