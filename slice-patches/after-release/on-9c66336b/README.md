# On main `9c66336b559e`

| File | sha256 | Tree after it |
| --- | --- | --- |
| `MIDDLE-SCHOOL-KEYS-STAY-RIGHT.patch` | `7ff01b714d2277fcf615376a3bcc4b65b3c00f92fb977859fe03ab7e7aae4186` | `e797a88e8ed62b93bbdffc9ec6d40d6fbf18aaaf` |

One new test file, `tests/platform/middleSchoolKeysStayRight.test.mjs`. No question, screen, server file or first load changes.

- **The rule it holds:** for `mm_gen_6_6_13B_deterministic-vs-data` and `mm_gen_7_7_9C_decomposition-choice`, the option marked right is the one the printed words ask for. The right option is worked out from the prompt and the labels, never from the key. Every option is pressed through the server's grader.
- **It turns red** with either question's earlier wording put back from the repository's history, on that question's own test, and with the key moved to another option.
- **Checks:** ledger 0, lint 0; 3,418 tests, 0 fail: this file, the Path and content tests, and the tests that read the test folder. The whole suite and CI were not run.
