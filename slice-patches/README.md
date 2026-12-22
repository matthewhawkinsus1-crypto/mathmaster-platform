# Patches from the teacher-view lane

Cut on main `c874fbe1d87fd1da27a9a654b16f88f609092950` (tree
`1fb6268768d277e16d63d7d7aa2ba56172a9791b`). Nothing here is merged or
deployed. P1 to P5 and the held flip are one stack: apply in order. X1 stands
alone on main. Checksums: `SHA256SUMS`.

| Patch | What a teacher in the new view sees | Applies on | Tree after |
|---|---|---|---|
| `P1-parity` | Home names students on no roster; To review reads real sessions and lists completed actions; the account menu shows the build | main | `fdad2ea54664` |
| `P2-attendance` | Class → Attendance: one screen, one vocabulary, Resolve check-in | P1 | `712e56764835` |
| `P3-class-settings` | Setup → Class settings: every per-class setting, and where it is | P2 | `3726c07accfa` |
| `P4-plan` | Assignments and Library share one filter; Repair Center is a button; no internal badges | P3 | `df9a1ccfa538` |
| `P5-phone` | A compact lesson strip; controls big enough to tap on a phone | P4 | `bfd4530e611e` |
| `HELD-default-flip` | **HELD. Needs the owner's yes; visible to every teacher.** The new view is the default; Classic is a saved choice | P5 | `ed1f04873b63` |
| `X1-extension-names` | The browser extension names each screen as both views do | main | `d62f34e7ea2d` |

Every hunk that changes what a teacher already in the new view sees is boxed
(a) in the switch ledger and needs the owner's yes. No patch before the flip
changes a screen in Classic.
