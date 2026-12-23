# The landing: one pull request, in this order

The owner said yes to all twenty (Q316, relayed by the integrator, 16:28 UTC). The base is main `c31cb695c453` with #954's head `84647eb8e541` merged in: tree `ffd68bc1131f`. One commit per file, in order. **Final tree `043318b28963`.** The files are the same ones that were first cut on main `dc8f618d28a3` (final tree there `f2eb32d13037`); none needed a change.

After every file the switch ledger exits 0 both ways: against main as it is, with #954 in the same branch; and against a main that already holds #954.

ROW-324 is not here: it goes after LATE-ARRIVALS. A file whose sha256 differs from the approved one was joined only in a switch-ledger record (452, 342, 418, 412) or has moved line numbers.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `00-14-FOLLOW-UP-EXAMPLE-IS-DRAWN.patch` | `363a592a43fd` | `7619dfb9437d` |
| `01-ROW-509.patch` | `74f4a8f3afd0` | `4b72a9e64c04` |
| `02-ROW-472.patch` | `70b2f505b945` | `76296052afac` |
| `03-ROW-452.patch` | `1598053a7b11` | `0d2e1b9aa9cb` |
| `04-ROW-450.patch` | `ec15be95fdf4` | `70646b61c024` |
| `05-ROW-N57.patch` | `b446c5487093` | `42baffe9f4cd` |
| `06-ROW-424.patch` | `f2936cee87ba` | `c02d3db9dcdd` |
| `07-ROW-426.patch` | `bec2be675a7a` | `c892b5df23a6` |
| `08-ROW-342.patch` | `e57d7296ae1f` | `3bd88fec9f8e` |
| `09-ROW-418.patch` | `06747814a1a5` | `75cb234615c9` |
| `10-ROW-485.patch` | `9235440d2fed` | `6529f6f36eab` |
| `11-ROW-N69.patch` | `e991d7efd929` | `72389b86e152` |
| `12-ROW-454.patch` | `73218b823800` | `c1bde4e3434e` |
| `13-ROW-231.patch` | `9fa0fa0ee6da` | `162f63daa305` |
| `14-ROW-238.patch` | `28d3514e54a5` | `cd98be05ca1e` |
| `15-ROW-237.patch` | `131e5012ff53` | `c1561f47cf74` |
| `16-ROW-234.patch` | `fb04019557e2` | `ce9a236c3403` |
| `17-ROW-322.patch` | `b464622fabb0` | `60316de1c16e` |
| `18-ROW-388.patch` | `78812785f0b0` | `af49c7e10952` |
| `19-ROW-412.patch` | `a97d41b599ea` | `043318b28963` |

**The full run**, on tree `043318b28963`: 22,553 platform tests, 0 fail, 2 skipped; tool tests, every release and bank gate, and lint 0; both builds 0; emulator 710 of 710. First load is within its baseline, unchanged: sign-in 133.9 KB, student Home 689.6, teacher Home 801.2.

**On main `6cfea1a5890e`** (#952, which shares no file with #954 or this series): the same files apply unchanged. With #954 under it `c61cab91dbae`, final `e621affc57c4`; the ledger exits 0 both ways at the end, and #952's three test files pass. The full run was not repeated there.
