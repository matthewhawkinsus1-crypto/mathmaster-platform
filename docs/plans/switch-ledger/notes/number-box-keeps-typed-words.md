# Number boxes: the boxes of NUMBER-BOX-KEEPS-TYPED-WORDS

**Waits for the owner's yes: narrows his 18 December ruling on shortcuts; 20 answers become right, and none of the number answers marked becomes wrong.** Every hunk is box **(a)**. No file under `functions/` changes.

## What people will see

A number box shows what was typed. Today it turns letters into math signs, inside words too:

| Typed | Today | Now |
| --- | --- | --- |
| 40 visitors | 40visit ∨ s | 40visitors |
| 40 candles | 40c ∧ les | 40candles |
| 40 points | 40po∫ with an s and an empty box | 40points |
| 40 pies | 40πes | 40pies |

The space after the number is still not shown, as in every math box.

Of 220 words typed (units and common nouns), 126 were garbled and 1 still is: **"logs" is still shown as log with a small s.** The log sign opens with a place to fill, and the editor then forgets the letters that made it. No one-line cure was found.

## The ruling this narrows

On 18 December 2026 the owner decided that every shortcut of the math editor except `xx` and `+-` stays. That still holds in every box but a number box. There, only the letters a number can hold still make a sign: the roots, π, θ, ∞, the degree sign, log, ln, the sine family and "times". All but the roots make it only when they stand alone.

**"times" stays a sign, because it is part of a number:** `1.5 times 10^3` is still 1.5 × 10³, and `3 times pi` is still 3π. The first cut dropped it, and right answers became wrong; the audit found that. "40 times" shows as 40×, as it does today, and a word before it gives the same: "40 running times" ends in ×. "sometimes" and "timesheets" stay words.

Signs that are not letters, such as * and %, are not touched.

## What does not change

- **Every other kind of box.** 24 answers typed into 10 other kinds of box each send exactly what they sent before, "x<3orx>5" and "2pir" among them.
- **Which boxes these are.** A box is a number box if it already has the number keypad, in a lesson, My Math Path, a secure Test, Live Challenge, the number line and the intercepts tool. No question or lesson changes.
- **A stored secure Test answer** opens exactly as it was stored, and opening it sends nothing. A Live Challenge box holds its answer only on the screen; the server marks what it is sent with the same code as before.

## What the graders read does change, and the marks do not get worse

A box sends what it shows. So "40 visitors" was sent as `40visit\lor s` and is now sent as `40visitors`. I marked 2,150 answers both ways, with the lesson matcher and with the server: none that was right becomes wrong. **These 20 become right,** each the right number with the box's own unit:

| Typed | In the box | Typed | In the box |
| --- | --- | --- | --- |
| 40 inches | Total (inches) | 40 kilograms | Total (kilograms) |
| 40 miles | Total (miles) | 40 square inches | Total (square inches) |
| 40 millimeters | Total (millimeters) | 40 visitors | Total (visitors) |
| 40 miles per hour | Total (miles per hour) | 40 coins | Total (coins) |
| 40 feet per second | Total (feet per second) | 40 shirts | Total (shirts) |
| 40 meters per second | Total (meters per second) | 5cm | Length (cm) |
| 40 seconds | Total (seconds) | 5 cm | Length (cm) |
| 40 minutes | Total (minutes) | 2kg | Mass (kg) |
| 40 months | Total (months) | 6ft | Distance (ft) |
| 40 degrees | Total (degrees) | 4mi | Trip (miles) |

**I also typed every shortcut word the editor has, 174 of them, in 21 number forms each,** such as "3 … 4", "1.5 … 10^3" and "…(9)", and 1,380 products and functions, and marked each pair that differs. **What is lost: a Greek letter typed by its name, where the answer is that letter itself:** "alpha", "sigma", "Sigma", and "Theta" with a capital. No number box in the content has such an answer. "theta" is kept.

No number answer in the content holds a letter: 381 written keys and 15,780 generated ones were checked.

## How this meets NUMBER-BOX-ACCEPTS-OWN-UNIT

No file is changed by both. The unit patch reads the signs back into words when it marks; this one stops the box making them. With the unit patch on main, 12 answers become right instead of 20: words it does not read back, such as coffees, offices and grades. The unit patch is still needed, for the labels it reads and for answers typed before this one.

## Tests

- `tests/platform/numberBoxTypedWords.test.mjs`: the 2,150 answers, before and now, by both graders.
- `tests/browser/numberBoxWords.mjs`: types all of it into the real boxes, and into the lesson, My Math Path, secure Test and Live Challenge fields. Run it by hand, as its first lines say; a separate patch, NUMBER-BOX-KEEPS-TYPED-WORDS-CI, adds it to the job `student-runtime-browser-gates`.
- `tests/fixtures/numberBoxTyping.json`: what the real box sent, before and now.

Typed on a keyboard, not on a phone. A phone's number keypad has no letters, so it types none of these words.
