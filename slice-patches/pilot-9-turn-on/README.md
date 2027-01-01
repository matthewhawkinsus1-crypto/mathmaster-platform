# Pilots, ninth patch: the pilot report is on for today's district

**The owner's yes is asked and not yet given.** One patch, a release of its own, after the pilot report is live. The pilot page's date for it is Friday 12 February.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-The-pilot-report-is-on-for-today-s-district.patch` | `06f0ad0286621fd66510d0147692ce192e7b6c39` (`slice-patches/pilots-in-order`) | `2ef7e03425407896e524bae6bdd2894f008ec6a5` | `7d6916823959309800f3f6992e51e118f17f8a63bdd52b1b383ec55a6e757b2e` |

**What changes in the program:** one line, `pilotReport: true`, in today's district's profile. Three comments that said "off for every district" are put right.

**What a teacher sees:** nothing on the day. Once a pilot is started, a Test Cycle given only to that pilot's classes, and no other (Q892), has a box "Pilot check" in its controls. There the assessment can be made a start check or an end check, which is no grade. It can be chosen only before students are given it. A teacher who leaves it alone sees no other change.

**What a student sees:** nothing, until a teacher gives them a check.

**What it allows:** the main administrator can start a pilot and store its weeks, from the terminal.

**Release:** functions and website. No rule, index, function or schedule. First load: 1 byte more on each Home.

**Back out:** take the line out and release again. What a pilot stored stays, and a check stays a check.

**Will be cut again** once the pilot report is on main: its switch ledger entries are written against main.

## Checks

**Run on the tree before this one (`754d05d269ab`), not yet on the new one,** to which the same patch applies unchanged.

- The pilot report's functions and both commands against the emulator: 53 of 53. Every Test Cycle emulator test: 311 of 311 before this line.
- 1,815 platform tests on features, district records and the switch ledger: none failed. Lint: no errors. The switch ledger: every hunk has a box, the line itself in box *a*.
- **The tests that relied on the report being off as shipped now turn it off themselves,** and still hold that it then refuses and writes nothing. One of them asked only for a refusal; it now asks for this refusal by its words.
