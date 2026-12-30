# Three patches for the launch line

Cut on `claude/lane-after-release-set` `5e8730b0c765`, 30 December, in this order. Each also applies alone, and on `main` `7ee7fe4b1ead`.

| | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| A | `TEST-SERVER-MARKED-ONLY.patch` | `409363907d54385d8977119f0442252e8317ab161aa00611aeff32684ed62b9c` | `61a7ec9c3af2` |
| B | `WRITE-IT-AS-A-ROOT.patch` | `790ba1a5eabbda57fda39d726688958bd32481642c4dceb673aad54badc11944` | `a10b3bd43604` |
| C | `CORRECTIONS-ON-HOLD.patch` | `7c5d602c645060c1a7febe84ce04404729e7420e290c9d66c104b48dc21cedce` | `695881437c57` |

**A. The owner's Q262.** Pre-Flight refuses a question in a Test section that MathMaster cannot mark itself, as it does for a DOL and
a Quiz. Deploy: the site.
- **Smaller than the first cut.** The first cut also covered the repairs of the Full Assignment Audit, through the blank-submit lane's
  AUDIT-SERVER-MARKED-ONLY. That patch is on neither line, so a repair there can still write such a question.
- One test case is new: a question the teacher left out is let by when every question is looked at.

**B. The owner's yes: Q712 (30 December, as the integrator relayed it).** Pre-Flight warns that a power written as a fraction can leave a student stuck, and shows
the root to write. The program is as audit ten read it in December. Deploy: the site.
- Looked at in a browser, laptop and phone, on the made-up school: `root-warning-in-review.png`. It fits, and nothing scrolls sideways.
- **To know:** in the review window it is folded away under "4 authoring notes", with every other note. The teacher opens that to read
  it. The window still says "Ready to create".

**C. The owner's yes: Q712, the same.** While a Test is on hold, a student who never began it reads "On hold" on its Corrections,
and gets no question. The program is as audit ten read it. Deploy: Functions.

## Checks

- First load, by `slice-patches/first-load-bytes/measure.mjs`: sign-in 0, student Home 0, teacher Home -2 bytes. Measured on the tip
  before, `c24eba13a39c`. The new tip changes one script and two tests.
- Switch ledger from the launch line's tip: exit 0. **From `main` it exits 1, and did before these patches:** 4 hunks of the line's own
  have no box and 8 records are gone, in `districtTenancy.mjs`, `browserCarriesDistrict.js` and `ownSettingsSwitch.js`. These patches
  add none.
- Lint 0. Build 0. Planted faults: 4 in A and 1 in B, each red.
- Whole suites on the end tree `695881437c57`: platform 25,572 of 25,574, 2 skipped, 0 failed; tools 2,165 of 2,165. On the emulator:
  integration 903, My Math Path 54, callable boundaries 168, callable isolation 5, rules 616, student deletion 78, 0 failed.
- **Audit ten: TAKE on all three**, on that run being clean.
