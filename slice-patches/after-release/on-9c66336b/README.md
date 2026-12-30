# On main `9c66336b559e`

| File | sha256 | Tree after it |
| --- | --- | --- |
| `MIDDLE-SCHOOL-KEYS-STAY-RIGHT.patch` | `932b94e29889a94c3a1a4fddbeeb2c78753e6c1a6aae652a5cdce2ae0a63c5d2` | `156cf75ef96dcde3abcc846fb6b12e8c352c78d8` |

One new test file, `tests/platform/middleSchoolKeysStayRight.test.mjs`. No question, screen, server file or first load changes.

- **The rule it holds:** for `mm_gen_6_6_13B_deterministic-vs-data` and `mm_gen_7_7_9C_decomposition-choice`, the option marked right is the one the printed words ask for. The right option is worked out from the prompt and the labels, never from the key. Every option is pressed through the server's grader.
- **It turns red** with either question's earlier wording put back from the repository's history, on that question's own test, and with the key moved to another option.
- **Checks:** ledger 0, lint 0; 3,418 tests, 0 fail: this file, the Path and content tests, and the tests that read the test folder. The whole suite and CI were not run.
- **Audit seven: TAKE** on the first cut (`7ff01b714d22`), 30 December. This second cut adds only the tightening it advised: each prompt is read whole, so a rewording also turns the test red. The sha is with audit seven.
