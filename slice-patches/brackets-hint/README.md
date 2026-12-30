# A hint when the brackets round a negative number are missing: one patch

**Held.** The owner said yes to the hint (Q714). The lead asked to see the exact words before it ships, and has them. It has no switch: students see it as soon as it is live.

- **Base:** `c24eba13a39c15d3b31b823ea690867c34cd7579`, on the launch line. It needs none of the other sets.
- **Commit** `16b7b18c5eccf0dc567a5a44836f5c1f4e15e34e`, **tree** `368e747e4113ff59eccf7445c05d286ab6b3ae1c`, **sha256** `2b27cb036cb445ea01dc736d787e20d2456e8274efcfb3fa8491ce4f635a1669`

A student who types -2^n where (-2)^n is right is marked wrong, as before, and now reads:

> Check your brackets. Without them, the power goes with the number only, not with the minus sign.

- **Where:** ordinary assignment questions whose feedback is open, with tries left and after the last. My Math Path, a Test and Corrections are unchanged.
- **When not:** another wrong answer, an answer with its brackets, a value with no power typed (-4 for (-2)²), a picked option, an odd power, 3 or 2n + 1, where the brackets change nothing, or (-2^n), where the student did type brackets (the last two from audit ten).
- **What it changes besides:** as for every such message, the next try counts as made with help. No mark changes.
- **Spanish:** "Revisa tus paréntesis. Sin ellos, el exponente se aplica solo al número, no al signo menos." No Spanish speaker has read it.

| Check | Result |
|---|---|
| Its tests, and the tests of the other messages | pass (82 on the first cut; the 27 that touch it again on this one) |
| Planted faults | 6 of 6 red |
| Switch ledger, lint | exit 0 |
| Built | first load unchanged (135.0, 647.5, 770.7 KB); the question screen is 615 bytes larger before compression, the Spanish words 203 |
| Real question screen, 1366 and 390 wide | typed `3*-2^n` for 3(-2)^n and read the words on the computer size |
| Full platform suite | to run |
