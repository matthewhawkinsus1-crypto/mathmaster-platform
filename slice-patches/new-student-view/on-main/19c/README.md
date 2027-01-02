# 19c: the secure test's language tools check waits for Translate

One patch, tests only. What a user sees change: nothing.

`19c-SUPPORTS-CHECK-WAITS-FOR-TRANSLATE.patch`, sha256 `14e08cc675421b02e3b67426e097d47d5bc1e6768a02aee09ed65cb3a23c7ed1`

| On | Gives |
|---|---|
| main `79087a5276b4` (tree `1916d77183a1`) | `5bd1bf82dc73781c35993227ff24473e43f29c39` |
| pull request 1044, `5ece6d699593` (tree `eb3def0c5324`) | `73fcd920c2345bbe5c390ae8a425d58f569adc2c` |

It shares no file with any other patch of the view set, nor with 20 to 22.

**Why.** `secureExamNavigation`, "Read aloud and Translate are still offered", was red once on GitHub. Vocabulary is drawn at once; Translate is drawn when the sentence's Spanish has been looked up, 45 to 120 ms later, on main and on 1044 alike (60 openings each, Playwright 1.55.0). The check asked once, at once. With the Spanish file held back 0.9 s, that one line is red on both trees and every other line is green.

**What changes.** It waits for Read aloud and for Translate, 10 seconds at most, and asks for both by name. Before, either one was enough, and on this item Read aloud was never counted: it is the question's own button, not one of the row.

**It still fails when the page is wrong:** with Translate taken away, red; with Read aloud taken away, red (the old line stayed green). Each on both screen sizes.

**Run with it, on 1044's tree:** the whole script, 700 of 700; its supports part five times more, green; the 459 platform tests that read it or its folder, green; lint 0.
