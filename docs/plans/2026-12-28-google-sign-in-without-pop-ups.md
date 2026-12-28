# Continue with Google when pop-ups are blocked

Design, 28 December 2026. For audit nine. The owner's word: plan for pop-up blockers, because we cannot speak for every district or personal device.

It comes after the small mend (`2026-12-28-google-sign-in-by-redirect.md`, a patch of its own), which only ends the silence. This one makes the sign-in work.

**Nothing here has been tried on the live site.** What was read, what was tried, and what only the owner or a real device can show is said in each part.

## In short

- The Google window stays the first way, **exactly as it is today**, for everyone whose browser allows it.
- When the browser refuses the window, the page itself goes to Google and comes back signed in. This time it works, because Google's answer comes back to **the site's own address**.
- The owner adds two return addresses in the Google Cloud console first.
- If the code goes out before that, nobody who can sign in today loses anything.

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
5. **After the code is out,** once on each address, in Chrome: Settings → Privacy and security → Site settings → Pop-ups and redirects → add the site under "Not allowed". Press Continue with Google. The whole page goes to Google and comes back signed in. Take the site off that list again. Do it once in Firefox and once in Safari too, if they are at hand.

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
4. The sign-in screen sees the note, says "Finishing sign in…", and reads the answer. The page and the helper are now one address, so the browser has nothing to keep apart.
5. The account is signed in and goes on as after the window: role, linking a new student, Home.

**No answer** (the person came back without choosing, or step 2 was missed): the note is used up and the small mend's message shows. It never tries again by itself, so there is no loop.

**The code:** a second, separate Firebase sign-in object with this address as its helper, in memory only, used for this one trip; then the account is handed to the ordinary one (`updateCurrentUser`, which Firebase allows within one project). The ordinary one, and its configuration, are not touched.

**On any other address** (a preview, a developer's machine), the second way is not offered: Google would refuse the return address. The message shows.

## What was asked to be covered

- **A tab on one address, signed in on the other.** As today: a browser keeps a sign-in per address. The trip starts and ends on the same address, so it never moves a person between them.
- **Hosting's rewrite and `/__/auth/`.** Our rewrite to `index.html` would match `/__/auth/handler`, but Hosting answers its own `/__/` paths before any redirect, file or rewrite ([its documented order](https://firebase.google.com/docs/hosting/full-config)). So `firebase.json` does not change. Step 4 above is the proof on the live site.
- **Service worker.** The site has none, so nothing can answer in Hosting's place.
- **Connecting Google Classroom.** A different flow: the server's own (`getGoogleAuthUrl`, `oauthCallback`), with its own client ID and one return address, both from the server's settings. No code of it changes. Whether its client is the same one as sign-in's **cannot be seen in the code**, since the ID is a secret. Either way it is safe, because the steps only add addresses.
- **A Classroom assignment link.** Its address, with the launch in it, is the page Google returns to, so the assignment opens and the two-hour rule applies as after the window.
- **"Keep me signed in".** The choice is stored before the trip and used after it. Unticked, the sign-in lasts for the tab, as today.
- **A shared Chromebook.** The note belongs to the tab and is used once. The second sign-in object keeps nothing on the device. Google's own page still asks which account.
- **Going Back from Google.** A browser may show the sign-in screen exactly as it was left, with its button still waiting. The page notices that and starts afresh.
- **An app's built-in browser** (a link opened inside another app). Google itself refuses to sign people in there, by window or by page. The student's ID and PIN remain, or opening the link in Chrome or Safari.
- **First load.** The second way is loaded only when the window was refused. The sign-in screen gains only the check for the note. Target: under 200 bytes on the sign-in screen against main; the measured figure goes in the patch's README.

## How it is tested

**In a real Chromium with its storage separation on.** Playwright turns that off, and with it off the broken way passes, so the journey turns it back on. It runs the real app, Firebase's own sign-in code and real tokens:

1. The pop-up blocker refuses the window; the page goes to the helper **on the site's own address** and comes back; the student reaches Home, and the sign-in lasts as long as they asked.
2. **The control:** the same trip with the helper on another address, which is how the site stands today. It must fail. If it ever passes, the separation is off and the journey proves nothing.
3. Back from Google with no answer: the message, and the button works.
4. The window allowed: nobody is sent anywhere.
5. A new student's account comes back to "Connect your account".

**What stands in for the real thing:** Google's page and the script Firebase loads from Google, because no test may leave the machine; and the emulator's helper page in place of Hosting's.

**What no test here can show:** that Hosting serves the helper on both addresses, that the console steps are right, and Firefox and Safari. Firebase documents this set-up for all three browsers. The owner's steps 4 and 5 are the check.

## Going back

Release the version before it. The two return addresses can stay: nothing uses them.

## For the auditor to weigh

1. **Going to Google without asking.** When the window is refused, the page goes at once. The other choice is a button ("Continue in this page"), one more press and one more sentence for the owner to approve. This design goes at once: the person has already pressed Continue with Google.
2. **No build switch.** The way back is the version before. A switch would add one more thing to turn on; the order table shows the code is safe without one.
