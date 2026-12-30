# The second set: the owner's yes of 30 December 2026, Q741 to Q745

For the integrator, audit six and the after-release lane. **Audit six: TAKE for the whole set as cut at `d35b7afefa`.** Since then only B2 changed, by the one fold audit six suggested, so that the app is the same byte for byte while the switch is off; it took B2's new sum too. The README beside this has the first set (1 to 11).

**For the release line, use `release-line/`:** the same work in one order on that line's newer end, with its own README and results.

**Base:** `claude/lane-after-release-set` at `ad2e1ba374` with its list 02 to 60, which makes tree `49ded93b210f`. Plain `git apply --index`, in this order.

## A. The calculator, Q744. Audited already, unchanged

| | Patch | What a student sees | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| A | `WAITS-N20-CALCULATOR-SHORT-SCREEN.patch` | On a short Chromebook window the calculator stays below the name bar with every key in sight. Audit six: TAKE. Its yes is Q744 | `a0afddc0765bec4ccb20ce16f45a620fb3cb14f585e564a9f301bc8da8b1b6c1` | `f3beed2d74456884439409aaf89f897942f4d441` |

## B. The new student view, Q743. Switch off

| | Patch | What a student sees, with the switch on | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| B1 | `after-44/12-ONE-FULL-SCREEN-BUTTON.patch` | An open question has one full-screen button, in the corner of the top bar | `89fc3fc7142bc40eb5cdb2c2bc6422c5e1eafe1e902b345b3058b7f7768073d2` | `501b776d5cfcb3c8325400f149f6836bf4249bcb` |
| B2 | `after-44/13-NO-WARM-UP-NOTICE.patch` | No Warm-Up notice over the page: the top bar says it. It still comes where that bar is not drawn (another lesson's question on a phone, in a short window or in full screen) | `0a696fbc41c35e9e4888a7f06d428f49f882a89fe18a58e5da7db6910190b5e4` | `1580b7fe91d6f6383afabc7f7627976dfc95725e` |

## C. Today's screens, Q745 (and Q743 for the last). No switch: students see these when they are released

| | Patch | What a student sees change | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| C1 | `todays-screens/01-NO-COUNTDOWN-IS-KEPT.patch` | A student whose plan hides countdowns reads "The bell is soon." instead of a clock counting down | `0066aab8c953ce95e74cfa9bfbe932ffd602c83d7f43a9a9e9ede4f9485e0fd1` | `7b395f603157c4486ea865b2b2a5b68682b3760a` |
| C2 | `todays-screens/02-LIVE-CHALLENGE-LOCK-IN-SIGHT.patch` | On a short Chromebook window "Lock In Answer" is on the screen while the clock runs | `6992645d14e85b2b2b81160f9db6a75f46bbe5221953d5a2e1bb5b8cab8385f1` | `3069b6e81cb4f21c5671484224defbd2a9d20ff9` |
| C3 | `todays-screens/03-TEST-NOTICE-HIDES-NOTHING.patch` | In a Test, "Stay in the test window" no longer covers the test's name and clock | `1213fe30e2a3c8cdbd07ab841dc3fd50800d179e089c0c3fbd21b13cf074c262` | `714a6a4026933cdf7dff8e2408b0f4d22d0ffed6` |
| C4 | `todays-screens/04-SUBMIT-PUTS-THE-KEYPAD-AWAY.patch` | On a phone, Submit closes the number keypad, so the result is seen | `c13323e0763687623b0752cdf047c688a296b869ca6f0755befa3ad1fcfb6192` | `041b6774fae7c35a9f2651926cccd4f7e7924642` |
| C5 | `todays-screens/05-BREAK-IT-DOWN-IN-SIGHT.patch` | On a phone, the steps of "Break it down" are in sight. The answer box starts lower | `9047056e484117e1783968db972d7e52d52a693dd2e389eeafb310faceef0efb` | `eded117c0d9640c5bcd09ab7d6692767b3b4cbce` |
| C6 | `todays-screens/06-TEST-REVIEW-GO-ON-ONE-LINE.patch` | In a Test's answer review on a phone, "Go →" stays on one line | `aba3aa06a672a871ef47d47dfd0448ebcd8ca2c09363c35b11d936ffb631c325` | `6f5a01d8ec835e7a12efb27d929f945015f87b88` |
| C7 | `todays-screens/07-LIVE-ROUND-NO-POINTS-NO-PLACE.patch` | In a Live Challenge, a wrong answer says "No points this round." and no longer "You placed 1st" | `78060b4ea2c8c86c462d3187d578625c046bcef6cee66d6f5013dfbb156e5cad` | `b6a70fe3f1fe680a0b20ff9e005d5bb9dd04ff44` |
| C8 | `todays-screens/08-ALONE-IN-A-ROUND.patch` | Alone in a Live Challenge round: "You were the only one to answer." | `1ec5070556517a5353f098b92a6ab693568a7a5ac46900a34aebabaec38f81be` | `1f1c148ecd502422e10e0d6140940329fac0a8ea` |
| C9 | `todays-screens/09-NOBODY-SCORED-NO-PLACE.patch` | When nobody has scored in a Live Challenge, nobody is told they are "tied for 1st" | `43ea0c396d91ff7d7acee93680d6273750e740f6212d74e8f25785714daf8d83` | `ad0c0df15c9af07e92e23bcd4bf275da003983d9` |
| C10 | `todays-screens/10-MARKS-STAY-WITH-THE-FORMULA.patch` | A full stop or colon after a formula no longer starts the next line | `1e65e89bda870b7d5951c5f1d99f7826c07189a7c19edb51f67a2baeb30f64c2` | `1ad58286ff5ca8cffd4f210cdfbc67cc725eff91` |
| C11 | `todays-screens/11-MARKS-STAY-IN-THE-QUESTION.patch` | The same, in the question's own text | `f82b99ed50620ecc2e720f6648ec65d32e0b66c066e7fcc9f5a84b392e7b446b` | `780d213ec7dd11ce57077edae846e11cab868886` |
| C12 | `todays-screens/12-SCRATCHPAD-SHOWS-THE-QUESTION.patch` | The Scratchpad's card shows the question without "Responses: Slope=, …", and stays on the paper on a phone | `bedae6ccbd65bb8a2739725040184ff26b99fa077cc056d6914943531de010c6` | `a051e324e475a9a6a0c61eec936cb6a0595fdf78` |
| C13 | `todays-screens/13-EXIT-TICKET-NOT-ALL-1.patch` | An open exit ticket with one question says "Finish 1 question before time runs out", not "all 1 question" | `aac6aa5281be036b7fb8c9476e57b66e5449d0d16df5096e9ef2b783fe90815c` | `69ee5cc5af1afcd07b4c2c7031eae0bd55ca0322` |
| C14 | `todays-screens/14-ENDPOINT-EXAMPLE-FITS.patch` | On a phone, the number line's box shows its whole example: "Endpoint, e.g. -13/8" | `a06a65e07e622732fb569bdde6cc63f04fcea7e682385f36e5ebf4d927f21c60` | `449f8ec24640f9bdd08a675b7aa88b96f0525c5a` |
| C15 | `todays-screens/15-KEYPAD-LABELS-WHOLE.patch` | The keypad's long labels, "f⁻¹(x)", "logₐ" and "move out →", are no longer cut off | `23d5a2af7f5a11a26962815b322ff020b20d30a1b586869ab653275c71d15455` | `7e3db23d119526c5409c4764ef8a05d954795927` |
| C16 | `todays-screens/16-TEST-CALCULATOR-OFF-THE-CARD.patch` | In a Test, a small space between the question's card and the Calculator button | `a8dc844fa3a10eb00b03ece72dfa9758c6b0638ffda71e9e916349406744f528` | `123551f3f177ff86951e8297270eac2f2f77d613` |
| C17 | `todays-screens/17-TEST-ONE-WAY-TO-REVIEW.patch` | A Test's last question has one button to the review, not two that do the same | `205d54f5a1e457831fda5abfe6def5cd3be9de4e91140ccd65f87340452b7e50` | `af7b63d3d2ab5c6dc89d1ad1ac35513e248a4527` |
| C18 | `todays-screens/18-BELL-OFFLINE-ANSWER-WORDS.patch` | **Q155, not one of the eighteen.** A student whose Wi-Fi is down when an exit ticket closes is told that an answer not submitted in time cannot count | `72eec3cae2e03c6f97a33de2104f348d9a1cb497378b8592a40166aca6176f62` | `2c535e4a78746bb2163dd19ea3f2f4e38bbd94eb` |
| C19 | `todays-screens/19-SAFARI-KEEPS-THE-DOWNLOAD.patch` | **A repair, not one of the eighteen.** On an iPad, a saved file or sheet is not lost while Safari asks about it | `e2d062f4e54da6dc19d3be8d805a1474158c3a0f3379fa288b78763765ab2a9a` | `a3c85039cd76ec6613f7430fe8e3884eb2a12a95` |
| C20 | `todays-screens/20-SAFARI-DRAG-SELECTS-NO-WORDS.patch` | **A repair, not one of the eighteen.** In Safari, dragging on a drawing no longer selects the words beside it | `883a88b0e7aa68575878370de3057e03079ae48d3eff1ab7b4a9aa3afe85c6da` | `507da9b37d9009f6e93cc6efe9b54ea5b0c26946` |
| C21 | `todays-screens/21-PHONE-SUBMIT-IN-SIGHT.patch` | On a phone, Submit is in sight as a My Path or Recovery question opens. Picture: `pictures/phone-submit-todays-view-before-after.jpg` | `e16313ae13013809cca25383e34b20b3396f67428c283416791d62370f8a5555` | `c071363c1bf865a3b6a67e348ccbb05d81e41b07` |
| C22 | `todays-screens/22-RECORDS-IF-TAKEN-TOGETHER.patch` | No code: three ledger records that two patches share. Take it only when 07 to 11 go together | `73094b4a27c0dbfcad245dc0c5b87112326190a0c42c68fe44794de5fd214711` | `918f97119e0f158b13f0260e8ffd261c3aba5889` |

## D. The timed section is told in the top bar, Q821 and Q823. New view only, switch off. After C22, so nothing above moves

| | Patch | What a student sees, with the switch on | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| D1 | `after-44/14-EXIT-TICKET-TOLD-IN-THE-TOP-BAR.patch` | No exit ticket notice over the page for the exit ticket that the top bar names. On a phone that bar says "Exit ticket 2:53" or "Warm-Up 2:53", not the time alone. Pictures: `pictures/exit-ticket-notice-before-after.jpg`, `pictures/phone-timer-named-before-after.jpg` | `56b9acbcb113a45c3322a8a91ab92941013d0f9404f51752a0733b85a9d51568` | `25c9f7f60378d611e1d8dc13e7c029fcb9ff81a4` |
| D2 | `after-44/15-RECORDS-IF-13-AND-14-GO-TOGETHER.patch` | No code: ledger records that B2 and D1 share | `233cedb9559733bd81a81b5aaf1b7d10743a7c6d348c9f2546d7968ec8347391` | `a70de8d5de44764025d792be91ddcd96f3ad48c9` |

**Audit six's findings are mended in D1.** On a 360 wide phone the timer has one row on a lesson's own page too, at "12:53"; the words for a screen reader come a moment after their region, so a section already open as the page loads is read. And from the first cut, for the Warm-Up of B2 as well: the bar names one lesson's at a time, so a second lesson's, open at the same time, keeps its notice; and what the bar names is said once to a screen reader, "Exit ticket open: " and the lesson's name, without the running time. The picture of the notices was taken with two lessons open, before this mend: today the second lesson's notice would stay.

Audit six: TAKE, both. The whole Frame run: 172 pass. Its `told` scene, 28, has one lesson and two; with the lesson's id left out, all four two-lesson lines go red. The switch-on patch applies after D2, tree `1ca2fa29c1b3`, ledger 0.

**The eighteen** are C1 to C17 (S14 is two patches, C10 and C11), C21 and the calculator, A. C18 to C20 were ready and are cut here with them; the integrator says they go with the set.

**What is new in them since their own lanes cut them:** their lines are the same. C18 was joined by hand in one place, beside the late-work words above a question. C20 also gives Grab the Graph, which came later and is off, the same line: its test asks every file. The pictures of C1 to C20 are on the pages of the lanes that made them.

## The pilot, Q741

**Nothing to build.** A device is chosen by opening the site once with `?studentView=new` and signing in; it is remembered on that device for that student. For a set of Chromebooks, the school's Google admin makes that address their start page. `?classic=1` goes back. The patch is `NOT-APPLIED-SWITCH-ON.patch`, unchanged: it applies after C22, ledger 0. `NOT-APPLIED-FOR-EVERY-STUDENT.patch` waits for a later yes.

## Checks

**The set up to C22, tree `918f97119e0f`:** platform 25,901 tests, 0 red, 2 skipped; tools 2,169 of 2,169; lint 0; theme colours pass; the builds pass, the switch-on one too. Browser: Frame 136, Question 308, Places and the tool outcome check all pass. With the switch off, the app built with B1 and B2 is the same byte for byte as without. First load, switch off: sign-in 0, student and teacher 18 bytes less. Switch on: sign-in +122, student -395, teacher -30,236.

**Cut again on 30 December, 18:30 UTC, after audit six's reading:**

- **C21:** the bar did not stick on a short phone, because the question's engine is a scroller (`overflow: hidden`). It clips now without being one. While the answer box's keypad is open the bar waits under it. The browser check has a 375 by 667 phone: Submit in sight, no key covered.
- **B2:** the notice comes at once when the top bar goes, not at the next half minute, and it comes when the bar's code cannot be fetched.
- **B1:** `logOutCheckWaitsForFullScreen` spells out a press in the browser check, and follows it. No app code.

- **Ledger** 0 for each patch from the one before, and for the set from the base. **Lint** 0 errors.
- **Browser, in a network with no way out:** B1: Question 308, Frame 130, Places. C21: Places, in both views; without it, all six phone checks of today's view are red (Submit at 1,054 to 1,241 pixels on an 844 tall screen). Of C: the Live Challenge keyboard, exit ticket words and tool outcome checks pass; so do the secure Test's (702), the support tools' (24 runs) and a whole Live Challenge's.
- **On the first cut, before audit six's reading:** 25,901 platform tests, 2 red, both mended here (C21's wrapper, B1's press); tools 2,169 of 2,169; lint 0; both builds; Frame 136, Question 308, Places; with the new view's switch off, the app built with B1 and B2 is the same byte for byte as without. First load: sign-in 0, student and teacher 19 bytes less. With the switch on: sign-in +122, student -431, teacher -30,252.
