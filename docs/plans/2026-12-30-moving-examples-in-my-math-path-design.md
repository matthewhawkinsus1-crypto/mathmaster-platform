# After two misses in My Math Path: the hint, then an example

**Date:** 30 December 2026. **Status:** a design. Ten examples are written. Nothing shows them, and nothing is switched on. It covers the 11 quadratics and polynomials standards that no lesson file has Practice for.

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

**The card shows only where the server sent a hint.** So it is never on a quick check without one, and no try is ever helped without being counted as helped. No try is lost and no score changes.

## How an example stays safe

A My Math Path page never holds its question's answers, so it cannot check an example itself. But each question family draws its numbers from a small, fixed range. **Our examples use numbers outside that range.** A test draws each family 1,500 times and fails if an example shares its answer with any of them.

A form that asks the student to choose what went wrong gets no example, because one would show which case it is.

## The switch, and the bytes

- **A switch of its own, off.** Not the moving examples switch, which may go on at launch: these would then show before the owner has seen them. Its card needs patch 13 in place first.
- **Bytes:** the ten examples are 5 KB compressed, fetched only when a student presses "Watch one like this". The card's own cost at first load is **not measured, because it is not built.** I will measure it before asking for a yes.

## The first ten

**A.8A, solving quadratics:** by factoring, by square roots, by completing the square, by the formula, finding every solution. **A.10E, factoring trinomials:** a trinomial, a perfect square, sides from an area, mending the signs, factors from zeros. They reach all 10 question families of those two standards.

**Next:** A.7C, once a parabola can be drawn on the board. Then A.6B, A.6C, A.7B, then A.10A, A.10B, A.10C, A.10D, A.10F.

**Before any student sees one:** an audit lane works each problem by hand, the owner sees them and says yes, and a Spanish-speaking teacher reads the Spanish.

## Questions for the owner

1. **After a second miss in My Math Path, may the same card stand under the hint?** I recommend yes. Both screens then teach the same habit.
2. **May it start with "Back to mine" only, and offer a new question later?** I recommend yes. The student still has the last try, and no server release is needed.

**Not checked:** the card is not built, so nothing was tried in My Math Path itself. I read this from the code. How often students meet these families is in live records, which I did not open.
