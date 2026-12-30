# A hint when the brackets round a negative number are missing: one patch

**Held.** The owner said yes to the hint (Q714). The lead asked to see the exact words before it ships, and has them. It has no switch: students see it as soon as it is live.

- **Base:** `c24eba13a39c15d3b31b823ea690867c34cd7579`, on the launch line. It needs none of the other sets.
- **Commit** `9b58051451ecf6f16fe8e5c92e315e7c46041a55`, **tree** `ba3afd63fc090c1b71f98134c3fe29bd61ba0a79`, **sha256** `fb6cb25665f0b47486249929bb8a5e286269d205a4367a038513c2048786bb5c`

A student who types -2^n where (-2)^n is right is marked wrong, as before, and now reads:

> Check your brackets. Without them, the power goes with the number only, not with the minus sign.

- **Where:** ordinary assignment questions whose feedback is open, with tries left and after the last. My Math Path, a Test and Corrections are unchanged.
- **When not:** another wrong answer, an answer with its brackets, a value with no power typed (-4 for (-2)²), a picked option, or an odd power, where the brackets change nothing.
- **What it changes besides:** as for every such message, the next try counts as made with help. No mark changes.
- **Spanish:** "Revisa tus paréntesis. Sin ellos, el exponente se aplica solo al número, no al signo menos." No Spanish speaker has read it.

| Check | Result |
|---|---|
| Its tests, and the tests of the other messages | pass (82 before the last small change; the 27 that touch it again after) |
| Planted faults | 4 of 4 red. A fifth showed a piece of code that did nothing; it is gone |
| Switch ledger, lint | exit 0 |
| Built | first load unchanged (135.0, 647.5, 770.7 KB); the question screen is 430 bytes larger before compression, the Spanish words 203 |
| Real question screen, 1366 and 390 wide | typed `3*-2^n` for 3(-2)^n and read the words on the computer size |
| Full platform suite | to run |
