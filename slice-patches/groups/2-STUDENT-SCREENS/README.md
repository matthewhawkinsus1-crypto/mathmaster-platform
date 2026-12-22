# Group 2: one commit per fix

Base: main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` with group 1 on it. Apply these in order, one commit each; or `../A11Y-GROUP-2-STUDENT-SCREENS.patch` for all of them at once. Both give tree `1f012d8d2ffd3bb87d3eaddf1f684d90b27fd5ba`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Choose a question: an arrow key looks through the list and stays on the question | `01-A11Y-B-QUESTION-CHOOSER.patch` | `eabf8a58f5f92f57afe3d5886a826c8af2db89126c0c53e3b8a716035260b946` | 13713 | `cd8acbb66bff44bfecda86751328586f82747beb` |
| 2 | My Math Path: a result is clear of the button on a short screen | `02-A11Y-C-MY-MATH-PATH.patch` | `c542721f04b1888e8d120130eb4fb2d2a80f21cf28ea1c8c1d5fe4fda462df65` | 7816 | `1970c90fb9e8877e22a6c108420d78e925456c64` |
| 3 | Live Challenge: the last seconds, the result and the end are read aloud | `03-A11Y-G-LIVE-CHALLENGE.patch` | `57e379f9e89cef0278b1da16ac2487182fe605401fab4ae02d0fd5aa0ee18d70` | 21828 | `6ceeefc0ee7292b2944a159f05ef0c9ca77b77ab` |
| 4 | The keyboard keeps its place when something closes or ends | `04-A11Y-H-FOCUS-AFTER.patch` | `8aa9ad3a9ecea4185080036301d507fcdfe133febdaef84e291487ff671748b9` | 11365 | `c05e8b17b720e4970d26860785994b1e35646182` |
| 5 | The math answer box has an outline that can be seen | `05-A11Y-I-ANSWER-BOX.patch` | `ab79a2046313282863cce97750101c8e329dd81386be65c41bc1e3b6443a6c4c` | 8683 | `31a9a9b727e53d4c62df2d8b0f080e36ba6e6947` |
| 6 | At 200% zoom, More is a whole word | `06-A11Y-J-ZOOM-200.patch` | `0018afaf70a1ba42ab45bb4e808f324c3cbb8e04e4a86439ddb3ba220a4a0401` | 2934 | `c0ff7e9f37472322e94e610e696cabd147a12edb` |
| 7 | The edge of every text box and list can be seen | `07-A11Y-L-BOX-EDGES.patch` | `52068288c823f89121b2043b6f5faae856c5b42ac33ea09488290a17f715d12f` | 6559 | `7ecdafd391c2381945ba85c62c6af572d54a1fe6` |
| 8 | After a worked example, the keyboard lands on the heading of the work | `08-A11Y-P-YOUR-TURN.patch` | `7f4bf17646548c0785ce0ee05f2f4a3cecc1ca41dfd7264bea1f0597d242d1aa` | 11136 | `686c8f6bc2498f28e6a56f1c8db36ea940f98cd6` |
| 9 | My Math Path: high contrast is dark on light throughout | `09-A11Y-S-PATH-HIGH-CONTRAST.patch` | `8bbfdb18bf925af73e3fe807e94bb184acbe269cad40d536a4c89d68d68ec290` | 3481 | `5d4ac0c8484a92bf3b765947a0eed8f7ffa42d38` |
| 10 | An open assignment has a main heading for a screen reader where its header is not drawn | `10-A11Y-T-ASSIGNMENT-HEADING.patch` | `cc02409b6b24061b0376a0855914737004b27a791e940b788baec4bc9224f5c1` | 8786 | `5535e158dd7d9a334812454805f2c35336a51ac5` |
| 11 | The Warm-Up banner leaves the page room with large text | `11-A11Y-U-WARMUP-BANNER.patch` | `55c2ee41b47cc9ac6007aad2115be879392a3919c47769f826ac0f7ce38fc82d` | 6435 | `1f012d8d2ffd3bb87d3eaddf1f684d90b27fd5ba` |
