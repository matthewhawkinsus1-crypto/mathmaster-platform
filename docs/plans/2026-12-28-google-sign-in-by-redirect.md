# Google sign-in when the browser refuses the window

28 December 2026. What was wrong, and what the site does with this change.

## What was wrong

"Continue with Google" opens Google's own window. When the browser refused the window, the site sent the whole page to Google instead. The person chose their account, came back to the sign-in screen, and was told nothing. It happened every time they tried.

That second way has not been able to sign anyone in on this site in an up-to-date browser. The site is on one address and Firebase's sign-in helper is on another (`authDomain` in `src/firebaseApp.js`). The helper keeps Google's answer under its own address, and browsers no longer let our page read it back from there. [Firebase says so](https://firebase.google.com/docs/auth/web/redirect-best-practices) for a site on a `web.app` address or on its own domain: in Chrome 115 and later (required since 24 June 2024), Firefox 109 and later, and Safari 16.1 and later.

It had been so since the sign-in screen was written (7 August 2026, `105b2c9fc`).

**Who met it:** anyone, student or teacher, whose browser refuses the window.

## What the site does now

It never sends the page to Google. The person stays on the sign-in screen and is told at once:

| What the browser does | What the person reads |
| --- | --- |
| It blocks the window | "The browser blocked the Google sign-in window. Allow pop-ups for this site, then try again." (the owner's words, Q591) |
| It keeps nothing for Google's window, or cannot use it at all | "Google sign-in does not work in this browser. Students can use their student ID and PIN. Or open MathMaster in Chrome." (**proposed words, for the owner to approve**) |

An in-app browser that has no pop-ups answers exactly as one that blocks them, so it gets the first message. A student has the ID and PIN form below it.

Two other ways back to a silent sign-in screen are mended with it:

- **An old two-hour mark.** A student who came through Google Classroom is kept in for two hours by a mark in the browser. One left behind after it had run out signed the next person straight out again, once. It now goes when a person signs in.
- **An account switched off or deleted while it signs in.** The person is now told. The next person on the page is not.

## Next: signing in without the window

The owner has asked for it (28 December 2026). It can work once the sign-in helper is on the same address as the site, and it needs two return addresses added in the Google Cloud console first. It has its own design, `2026-12-28-google-sign-in-without-pop-ups.md`, which comes with that change. This change stands without it.
