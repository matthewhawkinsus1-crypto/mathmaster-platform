# Two checks of the new student view that read a moment too early

One patch, tests only. What a user sees change: nothing.

`TWO-CHECKS-WAIT-FOR-FULL-SCREEN-TO-END.patch`, sha256 `5109693da5c75ce5bc03f3fac8afbe3331d87a05be5201ef975c2965e398dde1`

| On | Gives |
|---|---|
| `5345eedd37a9` (after 19) | `49405f36049098ff784a5b79f198f18062890412` |
| `952a2808bc54` (19 and main-7) | `2f2e46d43948f5f8546c587bd00adb6675d36166` |
| `d2be595a9ad9` (the joined list before the demo's two) | `eac58f0a11de04e8444f1bea7bbec4a694935858` |
| `7f01064137d2` (the joined list with the demo's two) | `e4b4bd81d0bf9fd8da71d307eb3553b707a7569a` |

It shares no file with any other patch of the list; 20 to 22 go on after it.

**Why.** A browser ends full screen a moment after it is asked to. Two checks read the page inside that moment.

1. `newStudentViewQuestion`, Log Out in full screen. The page left full screen 4 to 33 ms after the question was gone, 10 times of 10; the check read before that in 7. Now it waits for the question, full screen and the question's layout to be gone, ten seconds at most, and holds all three as before. These lines and their test are release 2's own (commit `1961d4520`), unchanged.
2. `newStudentViewSecureTest`, the count after every way out was tried. The browser's question about a typed address ends full screen, in both views, and that counts once in both. One view was read before it and the other after, either way round. Now it waits for full screen to have ended, 3 seconds at most, and half a second more; what is compared is unchanged. The notice "Your test is still open" at the teacher's pause differed for the same reason.

**The two views save the event alike** (from the act to the save, 24 runs each, least / median / most, with the test's stand-in server): a typed address 29 / 37 / 46 ms today and 30 / 40 / 45 new; leaving full screen 31 / 39 / 42 and 30 / 41 / 43; the window losing focus 0.5 at the median in both. One event in every run.

Use `chrome-headless-shell`, the build GitHub uses: the full Chromium refuses full screen in the first check, and does not leave it at the browser's question in the second, so both are green there whatever the page does.
