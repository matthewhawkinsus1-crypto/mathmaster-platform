# Track 14: more questions for "Watch it"

Branch `claude/lane-t14-same-numbers`. Base `ad2e1ba374aa` with the integrator's trial 02 to 60: tree `49ded93b210f`. Auditor: `claude/lane-audit-t14`.

## Where it stands (30 December 2026, 16:10 UTC)

Piece 1 is cut and with the auditor. Not READY.

| Piece | Patch | Tree before | Tree after | Audit |
| --- | --- | --- | --- | --- |
| 1. One example for everyone, clear of every version; switch off | `slice-patches/lane-t14-same-numbers/01-ONE-EXAMPLE-FOR-EVERYONE.patch`, `e75443871e2112fa10f1fe7a3924e0e44cae6fe66915bfa8de0bd6df75855138` | `49ded93b210f` | `714ebb901b84` | asked |

**Found.** 1,066 of the 1,378 Classwork and Practice questions already have the same numbers for every student. 67 of those have an example that moves. Numbers of a student's own keep out 24 at most.

**Result.** With the switch on and the integrator's one line, tried in a scratch copy: 67 questions in 12 lessons becomes 96 in 14. Of today's 67, 7 would lose the button.

## Run

| What | Where | Result |
| --- | --- | --- |
| Own tests, and `notesWatchIt`, `movingExplanations`, `planeReplay`, `workedExamplePlayer` | with the trial | 63 of 63 |
| Breaks made on purpose | on the tip | 17 tried, 16 turn a test red. The last skips an early exit whose check is made again after it, so nothing changes |
| Switch ledger, one step | on the tip, from `ad2e1ba374aa` and from `9c9f13f819e7` | 0 |
| Lint | on the tip | no error |
| Built site, switch off, against the base | on the tip, with the switch in its first place (the shared switches file) | the same, byte for byte, 830 files |
| First load (sign-in / student Home / teacher Home) | the same | 138,273 / 663,035 / 789,202; change 0 / 0 / 0 |

**Not run, or not finished:** the whole unit suite (running); the built site again since the switch moved to its own file; every browser job and emulator suite. No example it draws has been looked at in a browser.

## Questions for the owner

Posted by the lanes lead as WI1 to WI5. Recommended: WI1 yes, WI2 yes, WI3 no, WI4 yes, WI5 yes.
