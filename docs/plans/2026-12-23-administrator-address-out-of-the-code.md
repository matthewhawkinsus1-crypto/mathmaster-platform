# Taking the administrator's address out of the code

Design only, 23 December 2026. No code is changed by this note. It comes from reading `main` 5083a3cd6; nothing in it has been run.
"The address" below is the one sign-in address that may administer MathMaster. This note does not write it.

## The short answer

1. **Replace the address in the code with its fingerprint** (a SHA-256 of the address in lower case). The server checks "does this
   verified sign-in address have that fingerprint?" There is no setting to forget, so no release can lock the administrator out.
2. **A server setting is possible, and is written out below, but I do not recommend it.** It adds a way to be locked out and gives
   almost nothing back: a Cloud Functions setting only changes when the functions are released again, which is what changing the code needs too.

**What neither does:** the address stays in this public repository's history, and in every copy already made. A fingerprint also lets
someone who already guesses the address confirm the guess. Knowing the address opens nothing: signing in as it still needs that
account. The gain is that the address is no longer printed in the code or sent to every browser.

## What reads it today

| Where | What it does with it |
| --- | --- |
| **Database and storage rules** | **Nothing.** The database rules read two labels on the sign-in, `admin` and `rootAdmin`; the storage rules read no sign-in. No rules change is needed. |
| `functions/shared/rolePolicy.mjs`, `rolePolicyIdentity.cjs` | The two places that set it. A test holds them equal. |
| `functions/lib/auth.js` | `isRootAdminEmail`, asked in about 60 places in the main functions. It answers at once, without waiting. |
| `resolveSignedInRole` | Gives the two labels to that address at sign-in, and to nobody else. This is the root of the whole permission. |
| `requireRootAdmin` (main functions and `functions-path-admin`) | Needs both labels **and** the address. Its refusal message prints the address. |
| `accountsFunctions.js` (pre-release clean-out), and three operator scripts | Protect that account from deletion. |
| Three places compare with the constant directly | `functionsCommon.js:1397`, `mathPathFunctions.js:1616`, `lib/retroactiveAccommodation.js:133`. They must move to `isRootAdminEmail`. |
| **The browser** | Six files. `rolePolicy.mjs` is in the app every visitor downloads, **so the address is public on the live site today**, whatever the repository does. |

The browser's use is only for what to show; the server decides again every time. One use matters: if the sign-in's labels are out of
date, the address is what still shows the administrator the Administration tab (`TeacherWorkspace.jsx:316`). That must keep working.

## Recommended: the fingerprint

- `rolePolicyIdentity.cjs` and `rolePolicy.mjs` hold the fingerprint. `isRootAdminEmail` in the functions hashes the address it is
  given and compares. Same callers, same answer, still at once. An empty or unreadable address is never the administrator.
- `authorizeRootAdmin` and `isRootAdmin` are given that check instead of an address. Both labels are still required.
- Refusal messages say "the MathMaster administrator" without the address, and still say which account the person is on.
- The clean-out's protected list asks `isRootAdminEmail` (it already does, beside the list).
- **Browser:** the six files use the role the server gave. The app already asks `resolveSignedInRole` each time it starts for a teacher and
  then refreshes the sign-in's labels (`AuthProvider.jsx:129-140`), so the out-of-date-labels fallback should no longer be needed. That is
  from reading; a test must show it before the address leaves the browser.

**Why there is no gap during the release.** Functions go out in groups, so for some minutes old and new run together. Old ones know
the address, new ones its fingerprint, and both name the same one account. Labels already given stay as they are, so nobody has to
sign in again. The browser goes last, after the server.

**Why nobody else gets in.** The permission is still both labels and the match. The labels are only given on the match.

**Tests to write first:** the fingerprint is the present address's (a test on `main` can compare the two before the address goes); any
letter case and spaces round it; a near miss; same domain; empty, missing and unverified addresses; both labels with the wrong
address; the right address without the labels; both functions codebases agree; the built app holds neither the address nor its domain
part; out-of-date labels still reach the Administration tab.

## If the owner still wants a setting

- **Where:** `functions/.env.<project id>` and the same file in `functions-path-admin/`. They are not in the repository. The other two
  homes are worse: a database record would make anyone who can write that record the administrator, and has to be waited for in some 60 places
  that answer at once; Secret Manager must be attached to every function.
- **The lockout to design against:** a release from a checkout without the file (a new Cloud Shell, a second computer) puts out
  functions that know no administrator. The present code avoids a setting for exactly this reason, and says so.
- **So three guards:** (a) the release tool refuses, before its first step, if either file is missing, the two differ, or the value is not one plain
  address; (b) the setting counts only when its fingerprint matches the one in the code, so a wrong or tampered value lets nobody
  in; (c) with no setting, the fingerprint alone decides, so nobody is locked out.
- With (b) and (c) the setting decides nothing. It could only be read for a message. That is why I recommend stopping at the fingerprint.
  Dropping (b) and (c) makes it a real setting, and brings the lockout back.
- **It must reach every function at once.** The release tool deploys only functions whose code changed, so a changed setting alone
  would reach none, or some. Every release that changes it must name all functions (`--only functions,path-admin`).

## What the owner's terminal runs

Recommended path: one ordinary release, no new file and nothing to type in.

```
node scripts/release-firebase.mjs              # the plan; deploys nothing
node scripts/release-firebase.mjs --execute    # server first, then the site
node scripts/release-firebase.mjs --whats-live # both functions codebases and the site name this commit
```

Keep one signed-in administrator window open throughout. Afterwards: (1) in that window, open Administration; (2) in a private window,
sign in as the administrator and open it; (3) sign in as a test teacher and see that there is no Administration tab.

**If (2) fails:** the open window still has its labels, but new functions would refuse it too. The way back is the release report's own
roll-back commands, which need the owner's Google Cloud access and not an administrator sign-in.

For the setting, before those commands, in the checkout used for every release: create the two files, each with the one line
`MATHMASTER_ADMIN_ADDRESS=` and the address, then use `--only functions,path-admin` on the first two commands.

## Changing WHO the administrator is

This is a different job, and neither design does it by itself. The rules trust the labels alone, and the old account's labels stay on it, and
in any sign-in it still has open, until they are taken off. So: release the new fingerprint, sign in as the new account and check it,
then remove the old account's labels and end its sessions. The platform-administrator work (`functions/shared/platformRoles.mjs`, off
today) already plans a company-owned account; if that is near, do the two together. Its list of addresses is empty now and should
hold fingerprints from the start.

## Order and size

1. Browser uses the server's answer (own patch; the address leaves the app).
2. Fingerprint in both codebases, messages, the three direct comparisons, operator scripts.
3. The eight documents and example files that still print the address, and the districts' names in other documents, as a clean-up.

## For the owner

- **Q:** Fingerprint, or a setting file you must keep in every place you release from? **Recommended: the fingerprint.**
- **Q:** Clean the address out of old history too? It means rewriting the public history, which breaks every open branch and does not
  reach copies already made. **Recommended: no.**
