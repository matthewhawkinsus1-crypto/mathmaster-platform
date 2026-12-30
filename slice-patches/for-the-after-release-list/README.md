# Two patches for the after-release list, and where they fit

**Placed on 30 December** at that lane's `78bd469b4`: 57q, 57q2 and 57w (the hint). Its trees there differ from those below, because other files went in before them.

Tried on that lane's list as it stood at `3c48a26ae`: from `6d31bab28`, 01 to 61 in file-name order. The trees up to 57p2 came out as its page gives them.

| Place | Patch | sha256 | Tree after |
|---|---|---|---|
| 57q, in place of the cut there now (`39dde461d312`) | `../excluded-values-no-switch/1-EXCLUDED-VALUES.patch` | `54015cd57167a8544c7bbfd25879e40c1ebd4cdb858d54bd8b64a8e041029796` | `88c78d08a0fe` |
| 57q2, in place of the one there now | `57q2-Ledger-joined-record-for-57q.patch`, records only | `7119fd9d4ecfe20f1a130ea1a608437e6ef3b3e6d4150412881527a737530a23` | `5ff047c2957a` |
| after 57v | `../brackets-hint/1-HINT.patch` | `e87e82feb6d8ee4668ebe3c35d403899677158de3ba522da581dc3eec4cebc5e` | `2dbeb215ba7a` |

57v's tree is then `4673b96bfad8`, and 61's `1819bc4d5990`. No other patch changes.

- **Why 57q changes:** the newer cut also reads "nope", "null", "there aren't any", "zero values" and "vacío" as none, and does not take "no lo sé" as none. The old 57q2 does not apply on it.
- **Owner's yes:** Q758 for 57q, Q750 and Q714 for the hint. Neither has a switch.
- **Checked on the list:** the switch ledger from `9c9f13f819e7` ends 0 after 57q2, after the hint and after 61; the 57 near tests pass and lint is clean at 61. The full suite has run on each patch's own tree, not on the list. The emulator has not been run.
- **Order of release:** 57q's functions go with the website or before it.
