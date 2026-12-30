# A hint when the brackets round a negative number are missing: one patch

**The owner said yes** to the hint (Q714) and to these exact words (Q750, 30 December), as the lead passed it on. It has no switch: students see it as soon as it is live.

- **Base:** `c24eba13a39c15d3b31b823ea690867c34cd7579`, on the launch line. It needs none of the other sets.
- **Commit** `ec80054cb08744c6c9b11cf9d69155be76b22a23`, **tree** `8fe34b842d2367d6a276fd726753269647c86034`, **sha256** `e87e82feb6d8ee4668ebe3c35d403899677158de3ba522da581dc3eec4cebc5e`

A student who types -2^n where (-2)^n is right is marked wrong, as before, and now reads:

> Check your brackets. Without them, the power goes with the number only, not with the minus sign.

- **Where:** ordinary assignment questions whose feedback is open, with tries left and after the last. My Math Path, a Test and Corrections are unchanged.
- **When not:** another wrong answer, an answer with its brackets, a value with no power typed (-4 for (-2)²), a picked option, an odd power, 3, 2n + 1 or 1 + 2n, where the brackets change nothing, or (-2^n), where the student did type brackets (the last two from audit ten).
- **What it changes besides:** as for every such message, the next try counts as made with help. No mark changes.
- **Spanish:** "Revisa tus paréntesis. Sin ellos, el exponente se aplica solo al número, no al signo menos." No Spanish speaker has read it.

| Check | Result |
|---|---|
| Its tests, and the tests of the other messages | pass (82 on the first cut; the 27 that touch it again on this one) |
| Planted faults | 6 of 6 red |
| Switch ledger, lint | exit 0 |
| Built | first load unchanged (135.0, 647.5, 770.7 KB); the question screen is 615 bytes larger before compression, the Spanish words 203 |
| Real question screen, 1366 and 390 wide | typed `3*-2^n` for 3(-2)^n and read the words on the computer size |
| Full platform suite, this tree | 25,566 tests: 25,563 pass, 2 skipped, 1 fails, the base's own `recordsWithoutDistrict.test.mjs` |
| Tool tests (`tests/tools`) | 2,165 pass |
| Audits | audit ten TAKE on this cut; audit eight TAKE on the cut before, whose words are the same |
