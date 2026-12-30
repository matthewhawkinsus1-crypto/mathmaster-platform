# With "Keep me signed in", a second tab signs the first one out

Found 30 December while testing the Log Out wait. **It is on main (`23f5bdcca7c9`), and on the launch line.** No patch yet.

A student signs in with "Keep me signed in on this device" ticked, then opens MathMaster in a second tab. Real app, real rules, 2 of 2 on main:

- the first tab goes to the sign-in screen;
- the second says "MathMaster could not load your account".

| How they signed in | First tab | Second tab |
|---|---|---|
| Kept on the device | **signed out** | **could not load** |
| By a Google Classroom link | stays in | in |
| Not kept | stays in | asks for a sign-in, as meant |

**Why, read in the Firebase code:** the sign-in is put in the browser's `localStorage`, but a page that starts looks first in another store (IndexedDB), moves the sign-in there and removes the first copy. The first tab takes that for a sign-out. Why the second tab then fails was not looked into.

**Who meets it:** anyone who ticks that box, teachers too by the same code; only a student was tried. It should happen only until a page has been loaded again once after signing in, because the sign-in has then already moved; not tried.

**Likely mend:** keep such a sign-in in IndexedDB from the start (`indexedDBLocalPersistence`), where the next page looks first. Not built.
