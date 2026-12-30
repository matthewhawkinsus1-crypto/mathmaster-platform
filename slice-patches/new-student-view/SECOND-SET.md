# The second set: the owner's yes of 30 December 2026, Q741 to Q745

For the integrator, audit six and the after-release lane. **Audit six: TAKE for A and C1 to C20 and C22. B1 (one test follows it), B2 and C21 are cut again after its reading and wait for its word.** The README beside this has the first set (1 to 11).

**Base:** `claude/lane-after-release-set` at `ad2e1ba374` with its list 02 to 60, which makes tree `49ded93b210f`. Plain `git apply --index`, in this order.

## A. The calculator, Q744. Audited already, unchanged

| | Patch | What a student sees | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| A | `WAITS-N20-CALCULATOR-SHORT-SCREEN.patch` | On a short Chromebook window the calculator stays below the name bar with every key in sight. Audit six: TAKE. Its yes is Q744 | `a0afddc0765bec4ccb20ce16f45a620fb3cb14f585e564a9f301bc8da8b1b6c1` | `f3beed2d74456884439409aaf89f897942f4d441` |

## B. The new student view, Q743. Switch off

| | Patch | What a student sees, with the switch on | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| B1 | `after-44/12-ONE-FULL-SCREEN-BUTTON.patch` | An open question has one full-screen button, in the corner of the top bar | `89fc3fc7142bc40eb5cdb2c2bc6422c5e1eafe1e902b345b3058b7f7768073d2` | `501b776d5cfcb3c8325400f149f6836bf4249bcb` |
| B2 | `after-44/13-NO-WARM-UP-NOTICE.patch` | No Warm-Up notice over the page: the top bar says it. It still comes where that bar is not drawn (another lesson's question on a phone, in a short window or in full screen) | `50c8f82145e2cbda419164bdf5acb85f32348f88fcf0cfa5fe1e70bed30c549f` | `d3961d4296d660efdba751792d6b88aaafad6461` |

## C. Today's screens, Q745 (and Q743 for the last). No switch: students see these when they are released

| | Patch | What a student sees change | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| C1 | `todays-screens/01-NO-COUNTDOWN-IS-KEPT.patch` | A student whose plan hides countdowns reads "The bell is soon." instead of a clock counting down | `0066aab8c953ce95e74cfa9bfbe932ffd602c83d7f43a9a9e9ede4f9485e0fd1` | `fc691b12c349739b0583ce23731b3e2e251ecb4c` |
| C2 | `todays-screens/02-LIVE-CHALLENGE-LOCK-IN-SIGHT.patch` | On a short Chromebook window "Lock In Answer" is on the screen while the clock runs | `6992645d14e85b2b2b81160f9db6a75f46bbe5221953d5a2e1bb5b8cab8385f1` | `436ab7f97454d88a5494de02957ec2952fe77bf5` |
| C3 | `todays-screens/03-TEST-NOTICE-HIDES-NOTHING.patch` | In a Test, "Stay in the test window" no longer covers the test's name and clock | `1213fe30e2a3c8cdbd07ab841dc3fd50800d179e089c0c3fbd21b13cf074c262` | `852d52dd8b9174a388f3280545ff3a563dbef4b4` |
| C4 | `todays-screens/04-SUBMIT-PUTS-THE-KEYPAD-AWAY.patch` | On a phone, Submit closes the number keypad, so the result is seen | `c13323e0763687623b0752cdf047c688a296b869ca6f0755befa3ad1fcfb6192` | `2902711ca63eab72680b56f77f17e009f5c433b9` |
| C5 | `todays-screens/05-BREAK-IT-DOWN-IN-SIGHT.patch` | On a phone, the steps of "Break it down" are in sight. The answer box starts lower | `9047056e484117e1783968db972d7e52d52a693dd2e389eeafb310faceef0efb` | `c5636763e43a625e45704896b7e1b95d1e2ba7ba` |
| C6 | `todays-screens/06-TEST-REVIEW-GO-ON-ONE-LINE.patch` | In a Test's answer review on a phone, "Go →" stays on one line | `aba3aa06a672a871ef47d47dfd0448ebcd8ca2c09363c35b11d936ffb631c325` | `6e5377152d6c0314d1875513e6fa23bf2cf893ba` |
| C7 | `todays-screens/07-LIVE-ROUND-NO-POINTS-NO-PLACE.patch` | In a Live Challenge, a wrong answer says "No points this round." and no longer "You placed 1st" | `78060b4ea2c8c86c462d3187d578625c046bcef6cee66d6f5013dfbb156e5cad` | `f60930dac55cfaabf97c86fa0a0e9ce172d108c4` |
| C8 | `todays-screens/08-ALONE-IN-A-ROUND.patch` | Alone in a Live Challenge round: "You were the only one to answer." | `1ec5070556517a5353f098b92a6ab693568a7a5ac46900a34aebabaec38f81be` | `dd95479659408da909a74346e85d36453ebe18aa` |
| C9 | `todays-screens/09-NOBODY-SCORED-NO-PLACE.patch` | When nobody has scored in a Live Challenge, nobody is told they are "tied for 1st" | `43ea0c396d91ff7d7acee93680d6273750e740f6212d74e8f25785714daf8d83` | `31f020e14b5b5672d5cfb4c45659f883b0853c3c` |
| C10 | `todays-screens/10-MARKS-STAY-WITH-THE-FORMULA.patch` | A full stop or colon after a formula no longer starts the next line | `1e65e89bda870b7d5951c5f1d99f7826c07189a7c19edb51f67a2baeb30f64c2` | `2308d48721305a6b4364597da494844e2b6ca0cf` |
| C11 | `todays-screens/11-MARKS-STAY-IN-THE-QUESTION.patch` | The same, in the question's own text | `f82b99ed50620ecc2e720f6648ec65d32e0b66c066e7fcc9f5a84b392e7b446b` | `b6f8276b308f9bd3414ea83d54fbfad6236f07a6` |
| C12 | `todays-screens/12-SCRATCHPAD-SHOWS-THE-QUESTION.patch` | The Scratchpad's card shows the question without "Responses: Slope=, …", and stays on the paper on a phone | `bedae6ccbd65bb8a2739725040184ff26b99fa077cc056d6914943531de010c6` | `7114496d0dba5fca74ca2f2418744348d78041ca` |
| C13 | `todays-screens/13-EXIT-TICKET-NOT-ALL-1.patch` | An open exit ticket with one question says "Finish 1 question before time runs out", not "all 1 question" | `aac6aa5281be036b7fb8c9476e57b66e5449d0d16df5096e9ef2b783fe90815c` | `87826a045801f3a585eccfb155bafd62d7a33b87` |
| C14 | `todays-screens/14-ENDPOINT-EXAMPLE-FITS.patch` | On a phone, the number line's box shows its whole example: "Endpoint, e.g. -13/8" | `a06a65e07e622732fb569bdde6cc63f04fcea7e682385f36e5ebf4d927f21c60` | `504287c14bc880bdc6d33c126e7aad8e8fa51402` |
| C15 | `todays-screens/15-KEYPAD-LABELS-WHOLE.patch` | The keypad's long labels, "f⁻¹(x)", "logₐ" and "move out →", are no longer cut off | `23d5a2af7f5a11a26962815b322ff020b20d30a1b586869ab653275c71d15455` | `47f3af6863d3afdde5dad2b3506a273ca579fdd4` |
| C16 | `todays-screens/16-TEST-CALCULATOR-OFF-THE-CARD.patch` | In a Test, a small space between the question's card and the Calculator button | `a8dc844fa3a10eb00b03ece72dfa9758c6b0638ffda71e9e916349406744f528` | `cbd3e844a705158dbc7cf50a45deadf5cae40d6a` |
| C17 | `todays-screens/17-TEST-ONE-WAY-TO-REVIEW.patch` | A Test's last question has one button to the review, not two that do the same | `205d54f5a1e457831fda5abfe6def5cd3be9de4e91140ccd65f87340452b7e50` | `ca98dbfe30ae57b0e80552de14f155bd39aae54b` |
| C18 | `todays-screens/18-BELL-OFFLINE-ANSWER-WORDS.patch` | **Q155, not one of the eighteen.** A student whose Wi-Fi is down when an exit ticket closes is told that an answer not submitted in time cannot count | `72eec3cae2e03c6f97a33de2104f348d9a1cb497378b8592a40166aca6176f62` | `c702a084c3a5b15ca43e4396669d9bf910c0d6cd` |
| C19 | `todays-screens/19-SAFARI-KEEPS-THE-DOWNLOAD.patch` | **A repair, not one of the eighteen.** On an iPad, a saved file or sheet is not lost while Safari asks about it | `e2d062f4e54da6dc19d3be8d805a1474158c3a0f3379fa288b78763765ab2a9a` | `8570680e7b254aeca40b683bcc2f6cdeffe5c12a` |
| C20 | `todays-screens/20-SAFARI-DRAG-SELECTS-NO-WORDS.patch` | **A repair, not one of the eighteen.** In Safari, dragging on a drawing no longer selects the words beside it | `883a88b0e7aa68575878370de3057e03079ae48d3eff1ab7b4a9aa3afe85c6da` | `43181eb3043253573caf908c3593b8b71b754dc1` |
| C21 | `todays-screens/21-PHONE-SUBMIT-IN-SIGHT.patch` | On a phone, Submit is in sight as a My Path or Recovery question opens. Picture: `pictures/phone-submit-todays-view-before-after.jpg` | `e16313ae13013809cca25383e34b20b3396f67428c283416791d62370f8a5555` | `1458f066ea150f04c4be199c40295fca057519d9` |
| C22 | `todays-screens/22-RECORDS-IF-TAKEN-TOGETHER.patch` | No code: three ledger records that two patches share. Take it only when 07 to 11 go together | `73094b4a27c0dbfcad245dc0c5b87112326190a0c42c68fe44794de5fd214711` | `e5372b201550f2cf73377fcb9d498475a3eab73a` |

**The eighteen** are C1 to C17 (S14 is two patches, C10 and C11), C21 and the calculator, A. C18 to C20 were ready and are cut here with them; the integrator says whether they go.

**What is new in them since their own lanes cut them:** their lines are the same. C18 was joined by hand in one place, beside the late-work words above a question. C20 also gives Grab the Graph, which came later and is off, the same line: its test asks every file. The pictures of C1 to C20 are on the pages of the lanes that made them.

## The pilot, Q741

**Nothing to build.** A device is chosen by opening the site once with `?studentView=new` and signing in; it is remembered on that device for that student. For a set of Chromebooks, the school's Google admin makes that address their start page. `?classic=1` goes back. The patch is `NOT-APPLIED-SWITCH-ON.patch`, unchanged: it applies after C22, ledger 0. `NOT-APPLIED-FOR-EVERY-STUDENT.patch` waits for a later yes.

## Checks

**Cut again on 30 December, 18:30 UTC, after audit six's reading:**

- **C21:** the bar did not stick on a short phone, because the question's engine is a scroller (`overflow: hidden`). It clips now without being one. While the answer box's keypad is open the bar waits under it. The browser check has a 375 by 667 phone: Submit in sight, no key covered.
- **B2:** the notice comes at once when the top bar goes, not at the next half minute, and it comes when the bar's code cannot be fetched.
- **B1:** `logOutCheckWaitsForFullScreen` spells out a press in the browser check, and follows it. No app code.

- **Ledger** 0 for each patch from the one before, and for the set from the base. **Lint** 0 errors.
- **Browser, in a network with no way out:** B1: Question 308, Frame 130, Places. C21: Places, in both views; without it, all six phone checks of today's view are red (Submit at 1,054 to 1,241 pixels on an 844 tall screen). Of C: the Live Challenge keyboard, exit ticket words and tool outcome checks pass; so do the secure Test's (702), the support tools' (24 runs) and a whole Live Challenge's.
- **On the set as it was before this cut:** 25,901 platform tests, 2 red, both mended here (C21's wrapper, B1's press); tools 2,169 of 2,169; lint 0; both builds; Frame 136, Question 308, Places; with the new view's switch off, the app built with B1 and B2 is the same byte for byte as without. First load: sign-in 0, student and teacher 19 bytes less. With the switch on: sign-in +122, student -431, teacher -30,252.
- **Running again on this cut:** the same.
