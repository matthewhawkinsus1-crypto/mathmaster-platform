# A Test answer whose save failed is tried again (lane: student Chromebook day, finding 26)

Two hunks are box **a**, words the owner said yes to (O24, 25 December 2026): the save line in `SecureExamContainer.jsx` (`SAVE_LABEL`) and the sentence on the finished screen in `secureExamNavigationModel.js` (`finishedSummary`).

Every other hunk is box **d (a fix)**. On main, a save that fails while the Wi-Fi stays connected is not sent again until the student types, because the browser never says "online". An answer typed before a short outage was lost at the end of the Test though the internet was back. It is now tried again after about 5, 10, 20 and then every 30 seconds, and once more 4 seconds before the end. A request with no answer after 12 seconds is given up, so that it does not hold back the saves behind it.

Once the Test is turned in, or its screen is gone (the student signed out), nothing waiting is sent: no save, no refresh, no turning in.

**One Test open on two devices.** When the student's other device has saved an answer to the same question, that answer stays and this page says: "Not saved from this device: your other device has saved an answer to this question. To use the one here, change it." The first press of Next, or of anything else that leaves the question, stops once to say so, and the finished screen says the last answer may not have arrived if time runs out on it. The answer typed here stays on the screen and on the device, marked not saved, and is sent when the student changes it. The page cannot know which was typed last, so the student decides; `main` keeps the one typed here by itself, and there a newer answer typed here is better served. An answer typed here and not yet sent is sent without asking, as on `main`. Asking the server moves where the Test opens again to that question, on the other device too. This makes the fault rarer and does not close it: the server keeps a device's verdict, and that is the integrator's part.

No switch: it changes nothing until a save has failed or hung. A save cannot count twice: the server keeps one draft a question and refuses a revision that is not newer (`staleDraftWrite`), and a late reply counts only for the answer it was sent with. The sandbox hook in `secureExamService.js` is reached only in the mock school. Nothing joins the first load.

Tests: `tests/platform/saveAttempt.test.mjs`, `tests/browser/secureSaveRetry.mjs`. One line of `tests/platform/serialDraftSaves.test.mjs` follows the code: a save tried again also carries what the page last saw. Checked by mutation: the test still goes red when the stamp is dropped, and when the stamp and the flag change places.

**WORKFLOW: this patch changes `.github/workflows/student-runtime-browser-gates.yml`**, by the owner's yes Q555 (25 December 2026). In job
`pass3-secure-screens`, after "Moving through a secure test", one step, "A Test answer whose save failed is tried again", runs
`tests/browser/secureSaveRetry.mjs`. It takes about six minutes. `scripts/lib/ciAreas.mjs` gains the driver, so that a change to it alone runs the
gates (`tests/platform/ciDriversInTheirArea.test.mjs` asks for that), and `tests/platform/pass3BrowserDriversInCi.test.mjs` holds the step in its job.
