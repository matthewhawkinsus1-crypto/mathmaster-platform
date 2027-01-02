# FS3: MathMaster from a phone's Home Screen, switched off

The owner's yes to the design: 2 January 2027 ("as a later piece"). **Turning it on is a yes of its own.** NOT READY yet: the audit and the whole suites are owed.

Base: Monday's end tree `a709300a41d6`. `git apply --index` in order.

| File | sha256 | Tree after |
| --- | --- | --- |
| `01-HOME-SCREEN-APP.patch` | `e1e5ea59d9fd` | `2778ed97ba39` |
| `WORKFLOW-HOME-SCREEN-CHECK.patch`, for the integrator to place: two steps in the theme job, and its area | `5028df83c750` | `2ebba97af867` |

**Withdrawn:** `fec050a81be4` (tree `5e71d270c3f8`). The auditor found that on the day the switch goes on, the browser check's own config would have added the step a second time, and the check would not have said so. Cured in the two files of the check; nothing that is built changed

**The switch:** `HOME_SCREEN_APP`, `src/platform/runtime/homeScreenSwitch.js`, off. Only the build reads it.

**On, for whoever adds MathMaster to a phone's Home Screen, student or teacher:** the name MathMaster, the blue M, no browser bars, and it opens at the front door wherever it was added from.

- **A phone only.** The page decides by the glass and the finger, as track 9's `isPhoneGlass` does. A laptop, a Chromebook and a tablet are told nothing: otherwise Chrome there would put an "Install" button in its bar.
- **Never by itself.** Chrome on a phone may offer to install; that offer is held back. One uses the browser's menu.
- **No service worker.** Nothing is kept on the phone, so an old version is never opened from it.
- **No app code reads it.** A build step adds twelve lines to `index.html` and five files under `/assets/`.

**Off:** the build is the base's byte for byte, 916 files. First load 138,086 / 669,577 / 760,636, change 0 / 0 / 0. (This page first said 639,118 for the student's Home: `measure.mjs` reads the list of first files from the checkout it stands in, and mine was older than the tree. The auditor's figure is right.)
**On:** no script and no stylesheet changes, so `measure.mjs` says 0 / 0 / 0. **It does not count `index.html`, which is 331 compressed bytes more on every device** (2,249 to 2,580). After opening, a phone fetches one file of 511 bytes; the icons only when someone adds it.

**Before it goes on, a person with a real phone. No check here can see these:**

1. **iPhone: signing in with Google from the icon.** An app on an iPhone's Home Screen keeps its own sign-in, so everyone signs in there once. MathMaster uses Google's pop-up, with the sign-in page at another address. Older reports say this failed there; nothing found says for certain how it is now. Student ID and password do not use a pop-up. This question is there TODAY: since iOS 26 an iPhone opens any site added to the Home Screen without bars.
2. **iPhone:** the name and the icon are right (a script adds those lines; Safari is not proved to read them so), a teacher's printed report, and links that open another page.
3. **iPhone, opened from the icon with no network:** nothing of MathMaster is on the phone, so the phone's own "no connection" page comes, without a reload button. What one sees, and whether closing and opening again is clear.
4. **iPhone: saving a file** (grades, a report, a worksheet) and the way back after it.
5. **Both: a new version comes out while it stays open.** MathMaster's own notice has its button; press it there.
6. **Android:** the same sign-in; and that a lesson opened from Google Classroom may then open in MathMaster's own window instead of the browser's. It is the same sign-in and the same work.

**What changes for a person there, read from the code after the auditor's own answer** (three of its points were not on this page):

- **"Reload the page".** About a dozen messages, nearly all on teachers' pages, ask for it with no button beside them. On an iPhone opened from the icon there is no reload button; closing MathMaster and opening it again does the same. (On Android one pulls the page down.) The screens that matter most have a button of their own: a failed start, a crash, a newer version. Question FS3a.
- **Saving a file, printing, a link to another page:** thirteen files save one, two screens print. On an iPhone each needs a try from the icon.
- **Work kept only in Safari** (an answer typed without a network) is not in the icon's own storage. It is still in Safari.
- **A secure Test:** it asks the browser whether it is in full screen, never how the page was opened. Opening without bars neither passes for its full screen nor counts as leaving.

**Beside track 9 (`PHONE_VIEW_CHOICES`):** its "add MathMaster to your Home Screen" line is already left out when opened from there. Nothing of it is changed. Better on together, or FS3 first: that line sends people here.

**Turned off again:** an icon already on a phone stays and still opens MathMaster.

**Run**

- `homeScreenApp.test.mjs` 9 of 9; 21 breaks, 21 red. The tests that read the workflows: 560 of 560. Ledger 0 in one step. Lint clean.
- `tests/browser/homeScreenApp.mjs`, sealed rig `f39cf5421c29`, on a production build: 25 of 25 (the page is told once, and a laptop nothing, is new), at 390, 360 dark and 844 by 390, a laptop, a touched Chromebook, a tablet. 7 breaks, 7 red, and the step given twice, red; with the switch itself on, all pass. No outside address was tried.
- The theme job with the two steps as CI runs it: its two other commands passed; the new check then had two faults of its own, cured since. **The whole job is owed once more.**

**Not run:** Safari, Firefox, any real phone, the other browser jobs, the emulator suites.
