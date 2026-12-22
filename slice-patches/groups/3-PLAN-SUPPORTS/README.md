# Group 3: one commit per fix

Base: main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` with group 2 on it. Apply these in order, one commit each; or `../A11Y-GROUP-3-PLAN-SUPPORTS.patch` for all of them at once. Both give tree `4302900fd9fd89b088d1f79ed9a6290ac86033a1`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Larger text grows every word, not only the buttons | `01-A11Y-M-LARGER-TEXT.patch` | `236c98cabac75d5c1472a1f9bc643b9e8d41eae8a7e54671ef89e6f029702eb4` | 34729 | `653e620bb4dbf5d881b12d78ab161129e4db3988` |
| 2 | A new record of larger text says the whole question grew | `02-A11Y-N-LARGER-TEXT-RECORD.patch` | `b967de1e58edcd0433a4e8345821b3054bc53eeeef49d6076778d1460a3fa371` | 11106 | `add7d520345dc744a93cdd827336d7dea4b05038` |
| 3 | High contrast: edges that can be seen in the dark theme | `03-A11Y-O-HIGH-CONTRAST.patch` | `cc713f6fb1ca9916ff1bea47a977a94a219bd0dcf5ae3dc1560f61ba24f8b5e7` | 4589 | `8c328acf1c246d09d727cdfe5e5bad4ad928f9c4` |
| 4 | Decluttered interface hides its list, and a new record says so | `04-A11Y-Q-DECLUTTER.patch` | `e64c38589869e960ba5689c92ec957abacd23a0b15c946d3febc984c7c99d870` | 50979 | `2c3446cb25e573978439d658d0cd7ad3be867581` |
| 5 | Earlier records of three supports say what they gave | `05-A11Y-R-EARLIER-RECORDS.patch` | `af7b9132b736275504b2f273b2ed8f36c30f18b47fc34a32d2c81668a3300444` | 29804 | `42f2164e42f4c4789328da9ed6be4e7e7ae603dd` |
| 6 | A notice with large text leaves the page room | `06-A11Y-V-NOTICE-ROOM.patch` | `fecaf24513234f8531d807eb9e36011f555a9a94a55a6f41d10439a6bca4e225` | 5123 | `4302900fd9fd89b088d1f79ed9a6290ac86033a1` |
