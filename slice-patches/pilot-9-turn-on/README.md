# Pilots, ninth patch: the pilot report is on for today's district

**The owner's yes is asked and not yet given.** One patch, a release of its own, after the pilot report is live. The pilot page's date for it is Friday 12 February.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-The-pilot-report-is-on-for-today-s-district.patch` | `56094417bfb8531b503ad35300c6f20ebf4254d2` (`slice-patches/pilots-in-order`) | `ab30252eb5b6661ebe14a98612751f9213796643` | `02c17d346a5186dde4523e0519683db918db4a5f878439916c69f3420e780989` |

**What changes in the program:** one line, `pilotReport: true`, in today's district's profile. Three comments that said "off for every district" are put right.

**What a teacher sees:** nothing on the day. Once a pilot is started, the teachers of its classes, and nobody else (Q892), have a box "Pilot check" in the controls of each Test Cycle. There the assessment can be made a start check or an end check, which is no grade. It can be chosen only before students are given it. A teacher who leaves it alone sees no other change.

**What a student sees:** nothing, until a teacher gives them a check.

**What it allows:** the main administrator can start a pilot and store its weeks, from the terminal.

**Release:** functions and website. No rule, index, function or schedule. First load: 1 byte more on each Home.

**Back out:** take the line out and release again. What a pilot stored stays, and a check stays a check.

**Will be cut again** once the pilot report is on main: its switch ledger entries are written against main.

## Checks

- The pilot report's functions and both commands against the emulator: 53 of 53. Every Test Cycle emulator test: 310 of 310 before this line, and the checks' own 11 of 11 with it.
- 1,815 platform tests on features, district records and the switch ledger: none failed. Lint: no errors. The switch ledger: every hunk has a box, the line itself in box *a*.
- **The tests that relied on the report being off as shipped now turn it off themselves,** and still hold that it then refuses and writes nothing. One of them asked only for a refusal; it now asks for this refusal by its words.
