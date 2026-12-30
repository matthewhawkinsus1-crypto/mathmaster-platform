# Track 14: more questions for "Watch it"

Branch `claude/lane-t14-same-numbers`. Base `ad2e1ba374aa` with the integrator's trial 02 to 60: tree `49ded93b210f`. Auditor: `claude/lane-audit-t14`.

## Where it stands (30 December 2026)

Two pieces are cut and with the auditor. Neither is READY.

| Piece | Patch, in `slice-patches/lane-t14-same-numbers/` | Tree before | Tree after | Audit |
| --- | --- | --- | --- | --- |
| 1. One example for everyone, clear of every version; switch off | `01-ONE-EXAMPLE-FOR-EVERYONE.patch`, `75c3fcdc6c224dcb613cb08db7c6f7e335e696f70da7359177ab0dce9d1c251a` | `49ded93b210f` | `ce9bb835aeec` | asked |
| 2. A worked example is never one of the student's own questions; switch off, OWNER-GATED, NOT APPLIED | `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch`, `896e1bfd6e5fcd2ecbc4b6aca10c18958a705a7aa362657ae1713f7507c6149b` | `ce9bb835aeec` | `70dc9d2f2c0a` | asked |

**Piece 1.** 67 questions in 12 lessons becomes 96 in 14, with the switch on and the integrator's line. Of today's 67, 7 would lose the button.

**Piece 2.** Detail with the owner.

## Run

| What | Where | Result |
| --- | --- | --- |
| Own tests, and the worked-example player's | both pieces | 46 of 46 |
| Breaks made on purpose, piece 1 | before its reader was split into two files | 17 tried, 16 turn a test red; the last skips an early exit whose check is made again after it |
| Breaks made on purpose, piece 2 | before its last shape | 9 tried, 9 turn a test red |
| Switch ledger, one step | from the tree before, and from `9c9f13f819e7` | 0 and 0 |
| Built site, both switches off, piece 2 against piece 1 | on the trial | the same, byte for byte |
| Built site, piece 1 against the base | on the tip alone, before its reader was split | the same, byte for byte |
| First load (sign-in / student Home / teacher Home) | piece 2 on the trial | 133,820 / 628,928 / 758,441; change 0 / 0 / 0 |

Two tests that hold the exact words of the example's call in `QuestionEngine.jsx` are written again in piece 2; each was seen to fail when the behaviour it protects is broken.

**Not run, or not finished:** the whole unit suite (running, on tree `70dc9d2f2c0a`); every browser job and emulator suite. Nothing has been looked at in a browser.

## Questions for the owner

WI1 to WI5, posted by the lanes lead. Piece 2 waits for the owner's yes.
