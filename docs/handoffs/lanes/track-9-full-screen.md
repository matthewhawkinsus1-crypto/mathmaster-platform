# Track 9: full screen, and a desktop view, on a phone

**State, 30 December 2026, 19:20 UTC: piece 1 is READY, switched off: the auditor says TAKE, nothing owed.** It waits for the owner's nine answers, and for a person to try it on a real iPhone and a real Android phone. [Its page](../../../slice-patches/track-9/README.md): files, hashes, trees, what ran. The questions below are with the lanes lead for the owner. Base: `225bf1b91d64` (tree `73912a073639`) on `claude/lane-after-release-set`. Auditor's page: `docs/handoffs/lanes/audit-t09.md` on `claude/lane-audit-t09`.

## What each browser allows

| | Full screen of the page | Opened from the home screen | A laptop's layout on a phone |
| --- | --- | --- | --- |
| **Chrome on Android** | Yes, on a press. Seen by the auditor in Chromium 159, as a pretend phone, at four sizes | Without bars only if the site says so in a small file it does not have today | Taken at once and put back at once. Seen here and by the auditor |
| **Safari on an iPhone** | **No.** Only a video may ([WebKit's own report](https://bugs.webkit.org/show_bug.cgi?id=310661), [the table](https://caniuse.com/mdn-api_element_requestfullscreen)). An iPad allows it | From iOS 26 every site added opens without bars, unless the person turns that off ([WebKit](https://webkit.org/?p=16993)). Before that, only a site that asks for it | Not seen, and I found nothing recent that settles it |
| **Firefox on Android** | Not seen here | Not seen here | Its fault with this was [marked cured in version 43](https://bugzilla.mozilla.org/show_bug.cgi?id=976616); later reports of odd sizes stand open. Not seen here |

**Not run: WebKit and Firefox.** Neither engine is in this container. Those two rows are read, not seen. No real phone was used for any row: a person must try both choices on a real iPhone and a real Android phone before a switch goes on.

## What exists today

- **Students:** a "Full screen" button is built in the new student view, in the phone's Tools sheet (picture 4), with that view's switch off. It is the owner's answer of 14 December: only when pressed, remembered on that device. This track builds no second one.
- **Teachers:** none in either view.
- **Desktop view:** none. The owner's words on it, by the integrator's record (Q704): "I want to make sure we do not force this on mobile". So it is only ever a choice.

## What a desktop view looks like, measured in the real app, in CI's fonts

| Phone | Width asked for | Drawn at | A middling button | Words, by the first one on the page |
| --- | --- | --- | --- | --- |
| upright, 390 | 1280 | 0.30 of its size | 13 to 19 pixels high | 3.5 to 5 pixels |
| upright, 390 | **1024** | 0.38 | 17 to 23 | 4 to 6 |
| sideways, 844 | 1280 | 0.66 | 29 to 42 | 8 to 11 |
| sideways, 844 | **1024** | 0.82 | 36 to 50 | 9.5 to 13 |

- **1024 beats 1280 everywhere:** the same laptop layout, a quarter larger, and nothing runs off the side. MathMaster already supports that width.
- **Upright it is a map, not a page to read:** it shows a whole table at once, and one pinches to read it. A class grid shows two lessons on a phone today and six in desktop view (pictures 2 and 3).
- **Sideways a phone already gets the laptop layout by itself** ([picture](track-9/sideways-today-and-1024.jpg)), so there the choice adds little.
- **For a student at work it helps least:** the number pad, the drawing by finger and the pinch are all made for the phone's layout.

![The choices, two of the four pictures are mocks](track-9/choices-mock.jpg)

Pictures 1 and 3 are mocks on the real screens; 2 is today's screen; 4 is built and switched off. Made-up students.

## Questions for the owner

| | Question | I recommend |
| --- | --- | --- |
| **FS1** | On a phone, may a teacher's account menu have "Full screen", used only when pressed and remembered on that phone? | yes |
| **FS2** | An iPhone does not let a website go full screen. May that row say there instead: "For full screen on an iPhone, add MathMaster to your Home Screen"? | yes |
| **FS3** | May MathMaster open without the browser's bars, with its own name and icon, when someone opens it from a phone's home screen? | yes, as a later piece |
| **DV1** | On a phone, may a teacher's account menu have "Desktop view", which shows the laptop's layout only when pressed, never by itself? | yes |
| **DV2** | May it copy a small laptop, not a large one, so words are a quarter larger? | yes |
| **DV3** | While it is on, may a button "Phone view" stay at the bottom of the screen, big enough for a finger, to leave it? | yes |
| **DV4** | May the phone remember Desktop view until the teacher leaves it? | yes |
| **DV5** | Should students have Desktop view too? | **no**, for now |
| **BOTH** | May both choices be missing during a secure Test, so nothing about a Test changes? | yes |

The rows would be in the new teacher view only.

**As built, switched off, the real screens:** the menu, Desktop view, and what an iPhone is told.

![Built](track-9/built-menu-desktop-iphone.jpg)

**Who owns what, agreed with track 8 (15:40 UTC):** that lane has the teacher pages' phone layouts; this one has the two choices, the page's viewport line and the two menu rows. Both go by the page's width.
