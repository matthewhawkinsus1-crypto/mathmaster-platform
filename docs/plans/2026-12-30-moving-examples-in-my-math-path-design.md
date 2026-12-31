# After two misses in My Math Path: the hint, then an example

**Date:** 30 December 2026. **Status:** built, and **off.** The owner said yes to the card (Q890, Q891) on 30 December. The examples themselves still wait for his look. It covers 10 of the 11 quadratics and polynomials standards that no lesson file has Practice for.

## The short answer

**After a second miss, a student sees the same card in My Math Path as in Practice:** "Want to see one like this?" It stands under the hint. It opens an example. It needs a website release only, because the server already counts that next try as **with help**.

## What the student sees, and when

| | Practice (patch 13, off) | My Math Path (this design) |
|---|---|---|
| **When** | after the second miss, with a try left | the same |
| **First** | the hint button | the hint button: "Show me something to think about". Live today on answer boxes. On tool questions it is H-TOOL (yes, Q869), off |
| **Then, under it** | "Want to see one like this?" with "Watch one like this" and "Keep trying mine" | the same card and the same words |
| **The example's last screen** | "Back to mine" and "Try a new one" | **"Back to mine" only.** The new question comes in a later step, with the server (Q815) |
| **The next try counts** | with help only for a new one | with help. The server decides this already, because it sent the hint |

Nothing opens by itself. **Neither help gives way:** the hint is one thing to think about, and the example shows how. A student may use one, both or neither.

**The card shows only where the server sent a hint,** on ordinary practice. A retention check, an exam-style set and a placement question never have it. No try is lost and no score changes.

**One limit:** the server's record says a hint was given. It does not say an example was watched. In Practice a teacher sees that; here they see "hint".

## How an example stays safe

A My Math Path page never holds its question's answers, so it cannot check an example itself. But each question family has a small, fixed set of answers. **No example's answer shares a number with any of them.** A test draws each family 1,500 times and fails if one does. We also drew each 30,000 times once.

A form that asks the student to choose what went wrong gets no example, because one would show which case it is.

## The switch, and the bytes

- **A switch of its own, off:** `PATH_MOVING_EXAMPLES`. The moving examples switch may go on at launch; these would then show before the owner has seen them. It also needs that switch on, because these are moving steps.
- **A website release only,** on or off again.
- **Bytes at first load, off:** none. **On:** 109 bytes more on student Home and on teacher Home, none on sign-in. The card itself is about 1 KB and an example file 4 to 6 KB, fetched after a first miss.
- **After a first miss** the card and its examples are fetched, so that they are there by the second. If they cannot be fetched there is no card, and the question goes on.

## The 37 examples

| Standard | Examples | What they show |
|---|---|---|
| A.6B | 3 | vertex form, from a point, to standard form |
| A.6C | 3 | an equation from its zeros |
| A.7B | 5 | zeros, factors, the constant term |
| A.8A | 5 | the four ways to solve, and every solution |
| A.10A | 4 | adding, subtracting, a missing polynomial, perimeter |
| A.10B | 4 | multiplying |
| A.10C | 3 | dividing |
| A.10D | 2 | the distributive property, a common factor |
| A.10E | 5 | factoring trinomials |
| A.10F | 3 | the difference of two squares |

**No example yet:** the two kinds of question that show a graph to read (A.6B, A.6C), and all of A.7C. The board cannot draw a parabola yet.

**Before any student sees one:** an audit lane works each problem by hand, the owner sees them and says yes, and a Spanish-speaking teacher reads the Spanish. Until then the Spanish is held back by a setting of its own.

**Not checked:** the card was tried on the real My Math Path screen with a made-up server behind it, not in a whole signed-in session. How often students meet these questions is in live records, which I did not open.
