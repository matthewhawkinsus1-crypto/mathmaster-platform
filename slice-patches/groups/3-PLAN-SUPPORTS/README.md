# Group 3: one commit per fix

Base: main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` with group 2 on it. Apply these in order, one commit each; or `../A11Y-GROUP-3-PLAN-SUPPORTS.patch` for all of them at once. Both give tree `a458a7adaa5f24eb913be86cd4976c91eddaaf12`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Larger text grows every word, not only the buttons | `01-A11Y-M-LARGER-TEXT.patch` | `236c98cabac75d5c1472a1f9bc643b9e8d41eae8a7e54671ef89e6f029702eb4` | 34729 | `93c27bda70df431ebd2d636e5ecb7159e4f8384c` |
| 2 | A new record of larger text says the whole question grew | `02-A11Y-N-LARGER-TEXT-RECORD.patch` | `b967de1e58edcd0433a4e8345821b3054bc53eeeef49d6076778d1460a3fa371` | 11106 | `151cd7a249d0bdf8bc8afcfb261360d19134460f` |
| 3 | High contrast: edges that can be seen in the dark theme | `03-A11Y-O-HIGH-CONTRAST.patch` | `ca51188065211b2df5e628fc0d7620739ccb348b4c5888087aac88f963774cc7` | 6148 | `a1db42decd3be580432f8c99566515f47057461b` |
| 4 | Decluttered interface hides its list, and a new record says so | `04-A11Y-Q-DECLUTTER.patch` | `e64c38589869e960ba5689c92ec957abacd23a0b15c946d3febc984c7c99d870` | 50979 | `a6aff7f2a65405a71cf010a8ec07f835dc5e11c1` |
| 5 | Earlier records of three supports say what they gave | `05-A11Y-R-EARLIER-RECORDS.patch` | `af7b9132b736275504b2f273b2ed8f36c30f18b47fc34a32d2c81668a3300444` | 29804 | `41b73028cb0aa89d5663fa46ea17fa18670c8a5a` |
| 6 | A notice with large text leaves the page room | `06-A11Y-V-NOTICE-ROOM.patch` | `fecaf24513234f8531d807eb9e36011f555a9a94a55a6f41d10439a6bca4e225` | 5123 | `a458a7adaa5f24eb913be86cd4976c91eddaaf12` |
