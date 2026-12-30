# The second set: the owner's yes of 30 December 2026, Q741 to Q745

For the integrator, audit six and the after-release lane. **Not audited yet.** The README beside this has the first set (1 to 11).

**Base:** `claude/lane-after-release-set` at `ad2e1ba374` with its list 02 to 60, which makes tree `49ded93b210f`. Plain `git apply --index`, in this order.

## A. The calculator, Q744. Audited already, unchanged

| | Patch | What a student sees | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| A | `WAITS-N20-CALCULATOR-SHORT-SCREEN.patch` | On a short Chromebook window the calculator stays below the name bar with every key in sight. Audit six: TAKE. Its yes is Q744 | `a0afddc0765bec4ccb20ce16f45a620fb3cb14f585e564a9f301bc8da8b1b6c1` | `f3beed2d74456884439409aaf89f897942f4d441` |

## B. The new student view, Q743. Switch off

| | Patch | What a student sees, with the switch on | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| B1 | `after-44/12-ONE-FULL-SCREEN-BUTTON.patch` | An open question has one full-screen button, in the corner of the top bar | `6b59e8bbfb2e72404cd7470a0ac4f3a76f25eba7994f811ccc4a632edc006c20` | `4b337d03eb31a3750b6c298ba678f471127ceaac` |
| B2 | `after-44/13-NO-WARM-UP-NOTICE.patch` | No Warm-Up notice over the page: the top bar says it. It still comes where that bar is not drawn (another lesson's question on a phone, in a short window or in full screen) | `0497562c574f0f47fa48d5923453a48335a34c95692cc40bf2adba8bc320b5c6` | `7897664706ebc7510f63e26c49baf65ed9d2a825` |

## C. Today's screens, Q745 (and Q743 for the last). No switch: students see these when they are released

| | Patch | What a student sees change | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| C1 | `todays-screens/01-NO-COUNTDOWN-IS-KEPT.patch` | A student whose plan hides countdowns reads "The bell is soon." instead of a clock counting down | `0066aab8c953ce95e74cfa9bfbe932ffd602c83d7f43a9a9e9ede4f9485e0fd1` | `f5707edcd8221bb3792d67506caf86469c2f3863` |
| C2 | `todays-screens/02-LIVE-CHALLENGE-LOCK-IN-SIGHT.patch` | On a short Chromebook window "Lock In Answer" is on the screen while the clock runs | `6992645d14e85b2b2b81160f9db6a75f46bbe5221953d5a2e1bb5b8cab8385f1` | `273395668981f797516be7d13fb2eee3af1a69a9` |
| C3 | `todays-screens/03-TEST-NOTICE-HIDES-NOTHING.patch` | In a Test, "Stay in the test window" no longer covers the test's name and clock | `1213fe30e2a3c8cdbd07ab841dc3fd50800d179e089c0c3fbd21b13cf074c262` | `1b0bc0fdfae5f65548820e7f259faa7aa910643f` |
| C4 | `todays-screens/04-SUBMIT-PUTS-THE-KEYPAD-AWAY.patch` | On a phone, Submit closes the number keypad, so the result is seen | `c13323e0763687623b0752cdf047c688a296b869ca6f0755befa3ad1fcfb6192` | `55a1bed86d7aead2c5dc66a9520e0eecf38bcaef` |
| C5 | `todays-screens/05-BREAK-IT-DOWN-IN-SIGHT.patch` | On a phone, the steps of "Break it down" are in sight. The answer box starts lower | `9047056e484117e1783968db972d7e52d52a693dd2e389eeafb310faceef0efb` | `5af8989db583fe48b9db18b580c9840acd6ce2a5` |
| C6 | `todays-screens/06-TEST-REVIEW-GO-ON-ONE-LINE.patch` | In a Test's answer review on a phone, "Go →" stays on one line | `aba3aa06a672a871ef47d47dfd0448ebcd8ca2c09363c35b11d936ffb631c325` | `39a6299c854cd2b7d93f1eab3b2c13c4ced68683` |
| C7 | `todays-screens/07-LIVE-ROUND-NO-POINTS-NO-PLACE.patch` | In a Live Challenge, a wrong answer says "No points this round." and no longer "You placed 1st" | `78060b4ea2c8c86c462d3187d578625c046bcef6cee66d6f5013dfbb156e5cad` | `a35044e836c6b99b7a0c96c3dcc833427f6953d5` |
| C8 | `todays-screens/08-ALONE-IN-A-ROUND.patch` | Alone in a Live Challenge round: "You were the only one to answer." | `1ec5070556517a5353f098b92a6ab693568a7a5ac46900a34aebabaec38f81be` | `8b1749fc1a8df7534d1a57244d402ce6642ad89c` |
| C9 | `todays-screens/09-NOBODY-SCORED-NO-PLACE.patch` | When nobody has scored in a Live Challenge, nobody is told they are "tied for 1st" | `43ea0c396d91ff7d7acee93680d6273750e740f6212d74e8f25785714daf8d83` | `97e9adc7dcb8724c0f0f2c0d3b010ab4a8977076` |
| C10 | `todays-screens/10-MARKS-STAY-WITH-THE-FORMULA.patch` | A full stop or colon after a formula no longer starts the next line | `1e65e89bda870b7d5951c5f1d99f7826c07189a7c19edb51f67a2baeb30f64c2` | `6a4617869984792fd1d9db1d8a0296e11c68b0e9` |
| C11 | `todays-screens/11-MARKS-STAY-IN-THE-QUESTION.patch` | The same, in the question's own text | `f82b99ed50620ecc2e720f6648ec65d32e0b66c066e7fcc9f5a84b392e7b446b` | `e9d51ffb664f2c333bb1a21f6d73b22593aa7220` |
| C12 | `todays-screens/12-SCRATCHPAD-SHOWS-THE-QUESTION.patch` | The Scratchpad's card shows the question without "Responses: Slope=, …", and stays on the paper on a phone | `bedae6ccbd65bb8a2739725040184ff26b99fa077cc056d6914943531de010c6` | `6e33df62d8244dbf5b90908ff7d1e2252759f675` |
| C13 | `todays-screens/13-EXIT-TICKET-NOT-ALL-1.patch` | An open exit ticket with one question says "Finish 1 question before time runs out", not "all 1 question" | `aac6aa5281be036b7fb8c9476e57b66e5449d0d16df5096e9ef2b783fe90815c` | `4d4532baf30de6f4ca05bc01222f96e60d136250` |
| C14 | `todays-screens/14-ENDPOINT-EXAMPLE-FITS.patch` | On a phone, the number line's box shows its whole example: "Endpoint, e.g. -13/8" | `a06a65e07e622732fb569bdde6cc63f04fcea7e682385f36e5ebf4d927f21c60` | `ccffd554afd9f2241590750aefbd20b790741823` |
| C15 | `todays-screens/15-KEYPAD-LABELS-WHOLE.patch` | The keypad's long labels, "f⁻¹(x)", "logₐ" and "move out →", are no longer cut off | `23d5a2af7f5a11a26962815b322ff020b20d30a1b586869ab653275c71d15455` | `ed4fd0dce9621afe9c58b5a5b146919ba38819e3` |
| C16 | `todays-screens/16-TEST-CALCULATOR-OFF-THE-CARD.patch` | In a Test, a small space between the question's card and the Calculator button | `a8dc844fa3a10eb00b03ece72dfa9758c6b0638ffda71e9e916349406744f528` | `3d335b82684b9b81c8d1bea2f1baf329879c078e` |
| C17 | `todays-screens/17-TEST-ONE-WAY-TO-REVIEW.patch` | A Test's last question has one button to the review, not two that do the same | `205d54f5a1e457831fda5abfe6def5cd3be9de4e91140ccd65f87340452b7e50` | `5e811c29734a5dfb100e3181a434b86325fc5d1a` |
| C18 | `todays-screens/18-BELL-OFFLINE-ANSWER-WORDS.patch` | **Q155, not one of the eighteen.** A student whose Wi-Fi is down when an exit ticket closes is told that an answer not submitted in time cannot count | `72eec3cae2e03c6f97a33de2104f348d9a1cb497378b8592a40166aca6176f62` | `77791c26655ba212f34d78a5c691260042953caf` |
| C19 | `todays-screens/19-SAFARI-KEEPS-THE-DOWNLOAD.patch` | **A repair, not one of the eighteen.** On an iPad, a saved file or sheet is not lost while Safari asks about it | `e2d062f4e54da6dc19d3be8d805a1474158c3a0f3379fa288b78763765ab2a9a` | `0de9a5670b87a28ba0995d32fa44ac67536a6929` |
| C20 | `todays-screens/20-SAFARI-DRAG-SELECTS-NO-WORDS.patch` | **A repair, not one of the eighteen.** In Safari, dragging on a drawing no longer selects the words beside it | `883a88b0e7aa68575878370de3057e03079ae48d3eff1ab7b4a9aa3afe85c6da` | `d1771787086b58e5fe3ed1c1f0aed07b1b4f5026` |
| C21 | `todays-screens/21-PHONE-SUBMIT-IN-SIGHT.patch` | On a phone, Submit is in sight as a My Path or Recovery question opens. Picture: `pictures/phone-submit-todays-view-before-after.jpg` | `89d1afda0bfd20f3048365c48525313b26637ad6da072d7b6f01a1ce81489024` | `3854c49d246bff4ddbd575c0724c0eae134b0c09` |
| C22 | `todays-screens/22-RECORDS-IF-TAKEN-TOGETHER.patch` | No code: three ledger records that two patches share. Take it only when 07 to 11 go together | `73094b4a27c0dbfcad245dc0c5b87112326190a0c42c68fe44794de5fd214711` | `e3070266e8100f0e3e1dbd0756e81c2e051870f2` |

**The eighteen** are C1 to C17 (S14 is two patches, C10 and C11), C21 and the calculator, A. C18 to C20 were ready and are cut here with them; the integrator says whether they go.

**What is new in them since their own lanes cut them:** their lines are the same. C18 was joined by hand in one place, beside the late-work words above a question. C20 also gives Grab the Graph, which came later and is off, the same line: its test asks every file. The pictures of C1 to C20 are on the pages of the lanes that made them.

## The pilot, Q741

**Nothing to build.** A device is chosen by opening the site once with `?studentView=new` and signing in; it is remembered on that device for that student. For a set of Chromebooks, the school's Google admin makes that address their start page. `?classic=1` goes back. The patch is `NOT-APPLIED-SWITCH-ON.patch`, unchanged: it applies after C22, ledger 0. `NOT-APPLIED-FOR-EVERY-STUDENT.patch` waits for a later yes.

## Checks

**Cut again on 30 December, 17:00 UTC:** 13, C21 and the trees after 13. App code unchanged. C21 broke a test that spells out the session's wrapper (audit six found it); 13's browser scene opened a lesson the demo school had not loaded.

- **Ledger** 0 for each patch from the one before, and for the set from the base. **Lint** 0 errors.
- **Browser, in a network with no way out:** B1: Question 308, Frame 130, Places. C21: Places, in both views; without it, all six phone checks of today's view are red (Submit at 1,054 to 1,241 pixels on an 844 tall screen). Of C: the Live Challenge keyboard, exit ticket words and tool outcome checks pass; so do the secure Test's (702), the support tools' (24 runs) and a whole Live Challenge's.
- **Still running:** the whole platform and tools suites on the set, with the switch off and on; both builds; the bytes; the Frame, Question and Places checks on the whole set. B2's own scene of the Frame check passes.
