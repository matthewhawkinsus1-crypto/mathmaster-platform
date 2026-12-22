# Group 3: one commit per fix

Base: main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` with group 2 on it. Apply these in order, one commit each; or `../A11Y-GROUP-3-PLAN-SUPPORTS.patch` for all of them at once. Both give tree `d6df4a8a4fcf005149e9effcc671836dc496a212`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Larger text grows every word, not only the buttons | `01-A11Y-M-LARGER-TEXT.patch` | `d509ed9cc20489aca9b9b8e2e9e97a2e3752997ea15a63da9dc97c0af0e73e96` | 34882 | `b6efc91b7e486c23abacdc3cfec55db039d6b577` |
| 2 | A new record of larger text says the whole question grew | `02-A11Y-N-LARGER-TEXT-RECORD.patch` | `b967de1e58edcd0433a4e8345821b3054bc53eeeef49d6076778d1460a3fa371` | 11106 | `8b15159d77bd9f6d9c7a155a824eaf3466836542` |
| 3 | High contrast: edges that can be seen in the dark theme | `03-A11Y-O-HIGH-CONTRAST.patch` | `ca51188065211b2df5e628fc0d7620739ccb348b4c5888087aac88f963774cc7` | 6148 | `df0dbcdbf464cdf4ad6ba5899affc2b75582ab33` |
| 4 | Decluttered interface hides its list, and a new record says so | `04-A11Y-Q-DECLUTTER.patch` | `b89b85fb1eca1cf7e9df5ce66dc8397d23769696c3f559824fdf81853a16a52b` | 50594 | `dc0deb3df60d2b97f244f0dacd7cc8f34c18a3e6` |
| 5 | Earlier records of three supports say what they gave | `05-A11Y-R-EARLIER-RECORDS.patch` | `af7b9132b736275504b2f273b2ed8f36c30f18b47fc34a32d2c81668a3300444` | 29804 | `63f9a3b3977286e9ef930c2b3e4d4282ebf94b12` |
| 6 | A notice with large text leaves the page room | `06-A11Y-V-NOTICE-ROOM.patch` | `fecaf24513234f8531d807eb9e36011f555a9a94a55a6f41d10439a6bca4e225` | 5123 | `d6df4a8a4fcf005149e9effcc671836dc496a212` |
