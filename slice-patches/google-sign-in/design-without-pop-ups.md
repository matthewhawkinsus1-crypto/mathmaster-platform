# Continue with Google when pop-ups are blocked

28 December 2026. The design, and what was built. The owner's word: plan for pop-up blockers, because we cannot speak for every district or personal device.

It comes after the small mend (`2026-12-28-google-sign-in-by-redirect.md`, a patch of its own), which only ends the silence. This one makes the sign-in work.

**Nothing here has been tried on the live site.** The test and its limits are below.

## In short

- The Google window stays the first way, **exactly as it is today**, for everyone whose browser allows it.
- When the browser refuses the window, the page itself goes to Google and comes back signed in. This time it works, because Google's answer comes back to **the site's own address**.
- The owner adds two return addresses in the Google Cloud console first.
- If the code went out before that, nobody who can sign in today would lose anything. It should still wait for step 5 below.

## What the owner does

Do these before the code is released. Steps 1 to 3 change nothing that people see.

1. **Find the right client.** Firebase console → Authentication → Sign-in method → Google → "Web SDK configuration". Copy the **Web client ID** shown there.
2. **Add the two return addresses.** Google Cloud console, the same project → APIs & Services → Credentials → OAuth 2.0 Client IDs → open the client **with that ID**. Under **Authorized redirect URIs**, add these two, exactly, and save:
   - `https://mathmaster-aleks.web.app/__/auth/handler`
   - `https://app.mathmasterlearning.org/__/auth/handler`

   **Remove nothing.** The address ending in `firebaseapp.com/__/auth/handler` is what today's window uses. If the same client also holds a return address for the Google Classroom connection, leave that too.
3. **Check the site's addresses.** Firebase console → Authentication → Settings → Authorized domains: both `mathmaster-aleks.web.app` and `app.mathmasterlearning.org` are listed. Add one that is missing.
4. **Wait, then check.** Google says a change like this can take from five minutes to a few hours. Then open each of these in a browser:
   - `https://mathmaster-aleks.web.app/__/auth/handler`
   - `https://app.mathmasterlearning.org/__/auth/handler`

   Each should show Firebase's own short message (something like "The requested action is invalid", which is right here), **not MathMaster**. If MathMaster opens, stop and say so.
5. **Check the return addresses themselves.** Step 4 does not show that step 2 took. Open each of these, with the client ID from step 1 in place of `CLIENT_ID`:
   - `https://accounts.google.com/o/oauth2/v2/auth?client_id=CLIENT_ID&response_type=code&scope=openid%20email&prompt=select_account&redirect_uri=https%3A%2F%2Fmathmaster-aleks.web.app%2F__%2Fauth%2Fhandler`
   - `https://accounts.google.com/o/oauth2/v2/auth?client_id=CLIENT_ID&response_type=code&scope=openid%20email&prompt=select_account&redirect_uri=https%3A%2F%2Fapp.mathmasterlearning.org%2F__%2Fauth%2Fhandler`

   Google asking which account to use: the address is in place. Close the page; do not choose. `redirect_uri_mismatch`: it is not, or not yet. **The code is not released until both ask for an account.**
6. **After the code is out,** once on each address, in Chrome: Settings → Privacy and security → Site settings → Pop-ups and redirects → add the site under "Not allowed". Press Continue with Google. The whole page goes to Google and comes back signed in. Take the site off that list again. Do it once in Firefox and once in Safari too, if they are at hand.

**If Google asks more in step 2.** The console may say that the new domain will be added to the sign-in ("consent") screen's authorized domains. If it says that this needs a new **verification** by Google, stop before saving and tell us: whether it applies depends on how that screen is set up, which the code cannot show.

## If the order is wrong

| | A browser that allows the window | A browser that blocks it |
| --- | --- | --- |
| Owner's steps done, code not out | As today | As today (with the small mend: told to allow pop-ups) |
| **Code out, steps not done** | **As today** | Goes to a Google page that says the request is not valid (`redirect_uri_mismatch`). Back returns to the sign-in screen, which then says to allow pop-ups. Still no worse off for signing in, but a confusing page: so the steps come first |
| Both done | As today | **Signed in** |

This is why the window keeps its present helper address. Firebase's page suggests changing `authDomain` for everything. Done that way, a missed step 2 would stop Google sign-in for **everyone**. Here only the second way uses the new address.

## How it works

1. The person presses Continue with Google. The window is tried, as today.
2. The browser refuses it (`auth/popup-blocked`), or keeps nothing for Google's window (`auth/web-storage-unsupported`). If the page is on one of our two addresses, the code for the second way is loaded, a note is left in this tab, and the page goes to Google.
3. Google returns to `https://<this address>/__/auth/handler`. Firebase Hosting serves that page itself. It keeps the answer under this address and returns to the page the person was on.
4. The page sees the note and stays on its ordinary loading screen while it reads the answer. The page and the helper are now one address, so the browser has nothing to keep apart.
5. The account is signed in and goes on as after the window: role, linking a new student, Home.

**No answer** (the person came back without choosing, or step 2 was missed): the note is used up and the person is told the window was blocked and to allow pop-ups. That is said only in a browser of its own, where it is true: a page inside another app is never sent (below). It never tries again by itself, so there is no loop. If Google does not answer within half a minute, the person is told to check the network and can go on; an answer that comes later signs nobody in.

**The code:** a second, separate Firebase sign-in object with this address as its helper, in memory only, used for this one trip (`src/auth/ownAddressAuth.js`, `src/auth/googleByPage.js`); then the account is handed to the ordinary one (`updateCurrentUser`, which Firebase allows within one project). The ordinary one, and its configuration, are not touched.

**On any other address** (a preview, a developer's machine), the second way is not offered: Google would refuse the return address. The message shows.

## What was asked to be covered

- **A tab on one address, signed in on the other.** As today: a browser keeps a sign-in per address. The trip starts and ends on the same address, so it never moves a person between them.
- **Hosting's rewrite and `/__/auth/`.** Our rewrite to `index.html` would match `/__/auth/handler`, but Hosting answers its own `/__/` paths before any redirect, file or rewrite ([its documented order](https://firebase.google.com/docs/hosting/full-config)). So `firebase.json` does not change. Step 4 above is the proof on the live site.
- **Service worker.** The site has none, so nothing can answer in Hosting's place.
- **Connecting Google Classroom.** A different flow: the server's own (`getGoogleAuthUrl`, `oauthCallback`), with its own client ID and one return address, both from the server's settings. No code of it changes. Whether its client is the same one as sign-in's **cannot be seen in the code**, since the ID is a secret. Either way it is safe, because the steps only add addresses.
- **A Classroom assignment link.** Its address, with the launch in it, is the page Google returns to, so the assignment opens and the two-hour rule applies as after the window.
- **"Keep me signed in".** The choice is stored before the trip and used after it. Unticked, the sign-in lasts for the tab, as today.
- **A shared Chromebook.** Google's own page asks which account. The second sign-in object keeps nothing on the device. The note belongs to the tab, is used up by the next page load, and is worth nothing after ten minutes. Nothing of a trip stays in the tab once the page has loaded again. Each trip has a name of its own, and Firebase keeps Google's answer under it. So a trip that one student walked away from never signs in the next one, even if it is finished later with Forward. With one name for all trips it did: a third person who went to Google and came back without choosing was signed in as the first.
- **A blocker that opens the window and shuts it at once.** To the site that looks like a person closing it, so the second way is not offered and the person reads that the window closed. Left as it is.
- **Going Back from Google.** A browser may show the sign-in screen exactly as it was left, with its button still waiting. The page notices that and starts afresh.
- **An app's built-in browser** (a link opened inside another app). Google itself refuses to sign people in there, by window or by page. So the page does not go; the student reads the owner's sentence that points to their ID and PIN (Q672). The page knows such an app by what it says of itself. One that hides it is sent to Google, refused there, and comes back to "Allow pop-ups"; the ID and PIN form is on the same screen.
- **First load.** The second way is loaded only when the window was refused. The sign-in screen gains only the check for the note: 393 bytes more than before either mend.

## How it is tested

**In a real Chromium with its storage separation on.** Playwright turns that off, and with it off the broken way passes, so the journey turns it back on. It runs the real app, Firebase's own sign-in code and real tokens:

1. The pop-up blocker refuses the window; the page goes to the helper **on the site's own address** and comes back; the student reaches Home, and the sign-in lasts as long as they asked (until the tab is closed, or kept in).
2. **The control:** the same trip with the helper on another address, which is how the site stands today. It must fail. If it ever passes, the separation is off and the journey proves nothing. (With the separation turned off by hand, it did pass, and the journey failed.)
3. Back from Google with no answer: the message, and the button works.
4. The window allowed: nobody is sent anywhere.
5. A new student's account comes back to "Connect your account".
6. An address the owner has not added, and a page inside another app: nobody is sent, and each is told why.
7. The connection is lost on the way back: told, and nobody is signed in.
8. A shared computer: the first student leaves for Google and goes Back, the next signs in with a PIN, and Forward finishes the first one's trip. The next student stays signed in. A third, who comes back from Google with nothing chosen, is not signed in as the first.

Run it with `npm run test:google-sign-in-browser:emulator`.

**What stands in for the real thing:** Google's page and the script Firebase loads from Google, because no test may leave the machine; and the emulator's helper page in place of Hosting's. The test browser reloads the page on Back instead of showing it as it was left, so that mend is held by a unit test only.

**What no test here can show:** a teacher's account by page (the trip is the same; the journey uses students); that Hosting serves the helper on both addresses, that the console steps are right, and Firefox and Safari. Firebase documents this set-up for all three browsers. The owner's steps 4 to 6 are the check.

## Going back

Release the version before it. The two return addresses can stay: nothing uses them.

## Two choices

1. **The page goes to Google without asking again.** The person has already pressed Continue with Google. The other choice was a button, with one more press and one more sentence.
2. **No build switch.** The way back is the version before. A switch would add one more thing to turn on; the order table shows the code is safe without one.
