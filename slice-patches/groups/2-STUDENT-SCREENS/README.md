# Group 2: one commit per fix

Base: main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` with group 1 on it. Apply these in order, one commit each; or `../A11Y-GROUP-2-STUDENT-SCREENS.patch` for all of them at once. Both give tree `f8c8a0e343d757a46a8265421183d3d8a2c31b9b`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Choose a question: an arrow key looks through the list and stays on the question | `01-A11Y-B-QUESTION-CHOOSER.patch` | `eabf8a58f5f92f57afe3d5886a826c8af2db89126c0c53e3b8a716035260b946` | 13713 | `249fa26bc459c10dd5e88fc3aaab40a035fe7ec9` |
| 2 | My Math Path: a result is clear of the button on a short screen | `02-A11Y-C-MY-MATH-PATH.patch` | `c542721f04b1888e8d120130eb4fb2d2a80f21cf28ea1c8c1d5fe4fda462df65` | 7816 | `6a22500f4bd96c9851405aca42f9829554a209c9` |
| 3 | Live Challenge: the last seconds, the result and the end are read aloud | `03-A11Y-G-LIVE-CHALLENGE.patch` | `591e75a9be2bba949216334c7962dfe19c752384466d2d4594da004e2e56bb0d` | 23984 | `be1012204e1cf22517ea4e1728c7039fcc52866e` |
| 4 | The keyboard keeps its place when something closes or ends | `04-A11Y-H-FOCUS-AFTER.patch` | `8aa9ad3a9ecea4185080036301d507fcdfe133febdaef84e291487ff671748b9` | 11365 | `5ea84df999cfac1162bc67b962d03aa803eccc65` |
| 5 | The math answer box has an outline that can be seen | `05-A11Y-I-ANSWER-BOX.patch` | `ab79a2046313282863cce97750101c8e329dd81386be65c41bc1e3b6443a6c4c` | 8683 | `e8a2b68c452d0c8a29f747d26e9c3587465b8346` |
| 6 | At 200% zoom, More is a whole word | `06-A11Y-J-ZOOM-200.patch` | `0018afaf70a1ba42ab45bb4e808f324c3cbb8e04e4a86439ddb3ba220a4a0401` | 2934 | `617c6c07ef4bb732ff550946384f09d4a18fa4e8` |
| 7 | The edge of every text box and list can be seen | `07-A11Y-L-BOX-EDGES.patch` | `52068288c823f89121b2043b6f5faae856c5b42ac33ea09488290a17f715d12f` | 6559 | `6f83495dcbebc23ce503377db0ededc0a076d874` |
| 8 | After a worked example, the keyboard lands on the heading of the work | `08-A11Y-P-YOUR-TURN.patch` | `7f4bf17646548c0785ce0ee05f2f4a3cecc1ca41dfd7264bea1f0597d242d1aa` | 11136 | `dd187ee67c6608ef5c97e709bcbfd1d6014f1996` |
| 9 | My Math Path: high contrast is dark on light throughout | `09-A11Y-S-PATH-HIGH-CONTRAST.patch` | `8bbfdb18bf925af73e3fe807e94bb184acbe269cad40d536a4c89d68d68ec290` | 3481 | `8f1ca5cbc089e5941c3a9e4d4bb13403a911ce8d` |
| 10 | An open assignment has a main heading for a screen reader where its header is not drawn | `10-A11Y-T-ASSIGNMENT-HEADING.patch` | `cc02409b6b24061b0376a0855914737004b27a791e940b788baec4bc9224f5c1` | 8786 | `85bf1410ca4e7fa2425cb1e125e3968042aabac6` |
| 11 | The Warm-Up banner leaves the page room with large text | `11-A11Y-U-WARMUP-BANNER.patch` | `55c2ee41b47cc9ac6007aad2115be879392a3919c47769f826ac0f7ce38fc82d` | 6435 | `f8c8a0e343d757a46a8265421183d3d8a2c31b9b` |
