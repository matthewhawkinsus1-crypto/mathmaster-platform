# Prototype: one Escape closes the calculator and does not leave the Test

**Not for merge yet.** `EXAM-ESCAPE-KEY-PROTOTYPE.patch`: sha256 `e51148274bc2f62978170b6719769d337bae17abf57b42ee2ab422e0ac03453a`, on main `498674247`; with it, tree `ac2dd3cac6cb8954c50a2bd6a6edd15f04302eda`. It replaces the first cut, `736980f7c897`: the product code is the same, and its test now runs in CI. WCAG 2.1.1 (use by keyboard). It changes a secure Test, so it needs the owner's own yes (ledger box (a)).

## Today

In full screen the browser keeps Escape for itself. A student who presses it to close the calculator leaves full screen, is counted (1 of 3), and the calculator stays open. Picture: `today-above-prototype-below.png`, top row.

## The change

After full screen opens, the page asks the browser for the Escape key only (`navigator.keyboard.lock(['Escape'])`), and gives it back when the Test ends or is left. One small new file, `examEscapeKey.js`; two places in `SecureExamContainer.jsx` ask. The counting code and the server are not touched.

## What happened, with real key presses

| The student | Today | Prototype |
|---|---|---|
| taps Escape, calculator open | leaves full screen, counted; calculator still open | calculator closes; full screen stays; not counted |
| taps Escape, nothing open | leaves, counted | nothing happens |
| holds Escape 3 s | leaves, counted | leaves, counted |
| presses F11 | leaves, counted | the same |
| opens a new tab or a new window | counted | the same |
| leaves three times by holding Escape | not run | the Test pauses |

A 1.4 second hold did not leave; 2.5 seconds did. With a calculator open, a hold also closes it.

**What the browser shows.** Today: "To exit full screen, press Esc". Prototype: "To exit full screen, press and hold Esc". It showed on entering full screen, and again while Escape was held. The browser asked no permission.

**No keyboard lock, or the browser refuses it:** the same as today (three cases tested).

**Can a student hide a departure?** None found. Full screen, focus and tab changes are still counted by the same code, which does not know about the lock. The one thing no longer counted is a tap of Escape, and that no longer leaves.

## Not tested

- **A Chromebook.** This was Chrome for Testing 159 on Linux. ChromeOS handles some keys itself.
- **A managed session or a kiosk session.** The desktop browser's `--kiosk` switch gave the same results, but that is not a ChromeOS kiosk. Whether a school's policy can block the lock is not known.
- **The permission question.** Google's pages disagree: some say Chrome asks permission from version 130 or 131, another says that was not launched. If a browser does ask, a question would appear as the Test starts, and it might itself count as leaving the window.
- Firefox and Safari. Switching to another program.

One try on a school Chromebook should come before a yes.

## The try on a school Chromebook

`escape-key-check.html`, in this folder: one page, no network calls, no school data. It fills the screen, asks for the keyboard lock as the prototype does, and says in large words what one tap of Esc did, what a held Esc did, whether the browser had a permission question to ask, and its version.

**To open it on the Chromebook:**

1. Send `escape-key-check.html` to yourself (Google Drive or email) and download it on the Chromebook.
2. Open the **Files** app, then **Downloads**.
3. Double-click `escape-key-check.html`. It opens in Chrome.

**The try (one minute):** press **Start**, tap Esc once, then hold Esc for three seconds. The page says when. If no Esc reaches it in ten seconds, it says so and shows a **Finish** button. Take a photo of the last screen.

| The last screen says | It means |
|---|---|
| "Both worked: a tap stays, and holding leaves." | the prototype should work on this Chromebook |
| "One tap left full screen." or "A short press left full screen …" | it would not; nothing should change |
| "The page never got Esc …" or "… it never got Esc." | the Chromebook keeps the key for itself; it would not work, and nothing should change |
| "Holding Esc did not leave." | stop: a student could not leave with Esc |
| Permission: "the browser had a question to ask" | students would see that question as a Test starts; write down its words |

A school-managed Chromebook may block local files too. If the page does not open, that is worth a photo as well.

**It checks the browser, not the Test:** not the calculator, nor the counting. The longer try below does.

**Checked** in a desktop Chromium, opened as a local file with real key presses: as normal; with no keyboard lock; with the lock refused; with a permission question made up; with Esc held too early; with Esc kept from the page; and with a short press that leaves. Not on a Chromebook.

## The longer try, in the made-up school

**Once, before the try (about ten minutes, on any computer).** The prototype is on no website, so the made-up school runs in the owner's Google Cloud Shell (`shell.cloud.google.com`). In the `mathmaster-platform` folder, on `claude/district-platform-phase2` as the demo-school page says, type:

```
git fetch origin claude/lane-accessibility-fixes
git show origin/claude/lane-accessibility-fixes:slice-patches/exam-escape-key-prototype/EXAM-ESCAPE-KEY-PROTOTYPE.patch | git apply --include='src/*'
npm ci
npm run demo:school
```

Then, **on the Chromebook**, open Cloud Shell with the same Google account, and choose Web Preview, port 8080. In the address, keep everything up to `cloudshell.dev` and put this after it:

`/tests/browser/teacherWorkflow/index.html?reset=1&recovery=p0&innerScreens=1&as=student&studentId=910975`

It opens as Theo, a made-up student.

**The try (two minutes).**

1. **Tests & Exams → Digital SAT Math → Resume → Resume test.** The test fills the screen. *You should see* "To exit full screen, press and hold Esc" at the top. If the Chromebook asks for a permission instead, write down its words.
2. **Press Graphing calculator, then tap Esc once.** *You should see* the calculator close, the test still filling the screen, and no yellow notice.
3. **Hold Esc for three seconds.** *You should see* the test leave full screen, with the yellow notice "Stay in the test window. That counted … (1 of 3)".

If step 2 leaves full screen or shows the notice, the prototype does not work on that Chromebook, and nothing should change.

This is a practice test, on the same screen that a class Test uses. Driven here in a desktop browser, steps 2 and 3 gave what is written above.

**What could stop it.** A school-managed Chromebook may not let a second Google account sign in, or may block Cloud Shell. The try would then need another way to open the page.

## Does a departure record its cause today?

No. The record holds the kind ("full screen was left"), a fixed sentence and the time. Escape, F11 and any other way out look the same. So past Escape departures cannot be counted; the number of "full screen was left" records is only the most it could be. No production data was read.

## Tests

- New: `tests/browser/secureExamEscapeKey.mjs`. It passed 8 times in a row before it was given its own server, and twice since; it fails on the old code. It sends real key presses, because the test tool's own skip the browser's Escape.
- It runs in CI's `pass3-secure-screens` job, about a minute, with a step before it that installs Xvfb and libXtst if the runner lacks them. **CI itself has not run it yet:** that needs a pull request.
- The tests of CI's own set-up: 106 pass, 0 fail. Ledger passes.
- On the first cut (the same product code): `secureExamNavigation.mjs` 610 passed, 0 failed; secure exam platform tests 123 passed, 0 failed; lint passes; first load unchanged.
- On this cut: the full platform suite, 22,547 pass, 0 fail, 2 skipped; the commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci`, all exit 0.
