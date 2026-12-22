# An unverified email in the rules (2026-12-13)

Found by the export lane while fixing sign-in; measured and fixed by the rules lane at the lead's request.

## What was wrong

`firestore.rules` (the rules deployed today) matches a record to its teacher by address in 45 places
(`request.auth.token.email`) and never asks whether that address is verified. Each of those places also needs
the server-issued `role: teacher` claim. The server already refuses an unverified address everywhere
(`functions/functionsCommon.js` `callerEmail`: `email_verified !== false`); the rules did not.

A signed-in account can change its own address without proving it owns the new one: Auth's `accounts:update`,
which anyone can call with their own ID token and the app's public web API key (the app has no screen for it;
none is needed). The new token says `email_verified: false` and still carries the account's custom claims.
`resolveSignedInRole` treats the unverified address as no address and answers "needs link", but it does not take
the claim away, and nothing else does (no blocking function, no revoke on email change).

## What it opened (measured, rules emulator, made-up data)

The isolation matrix's records (163 collection paths, each seeded as teacher A's), main's rules, a token
`{ role: teacher, email: A's address, email_verified: false }` on another account. Compared with a different
verified teacher, it gained 87 cells, among them:

- read: `grades` and every `grades/*` record (response detail, support evidence, support profile revisions,
  service log, accommodation adjustments, engagement minutes, scratchpads, SIS gradebook snapshots and others),
  mastery profiles and history, session summaries, CCMR plans, path interventions, assignment overrides, parent
  contact logs, presence, live challenge rooms and their records, class rewards and points;
- write: `grades` update; create on response detail, support evidence, support profile revisions, the service
  log, SIS gradebook snapshots, parent contact logs and support events; path history create, update and delete;
  scratchpads update and delete; ask-teacher questions; help acknowledgements; spotlight requests.

What a rule ties to the uid (assignment drafts, question reviews, review screenshots, teacher preferences,
walkthroughs, grade transfer snapshots) stayed closed. Taking an administrator's address gave nothing: that
power comes from claims, not the address.

## Could it happen today

Three things must all hold:

1. The person already has a teacher claim (any current teacher, or someone who has taken over a teacher's
   account). A teacher signing in with Google can change the address just as a password one can (Auth emulator).
2. The address they take has no sign-in account yet, for example a teacher of record who has never signed in.
   An address another account already has is refused (`EMAIL_EXISTS`), under the setting "one account per email
   address".
3. The project lets an account change its address directly. With email enumeration protection on, Auth refuses a
   direct change and accepts only "verify before update", which needs a click in the new address's inbox.

The repository cannot say which settings the project has; the owner checks them (below).

## The fix

One helper, `verifiedEmail()`, in `firestore.rules` (and in the district draft, until the rules promotion made it one file), read at all 45
comparisons: the token's address when `email_verified` is not `false`, and otherwise an error (as a token with no
address is today), so every comparison with it refuses. A token with no flag, or `true`, is read exactly as before:
every existing rules test and the isolation matrix's table are unchanged. Every teacher who can sign in today has a
verified address (Google says so, and a password account gets its teacher claim only once verified), so nothing
changes for a teacher signed in normally. `tests/rules/unverifiedEmailRules.test.mjs` measures it on both files:
the impostor is decided exactly as any other teacher, A's own account with an unverified address keeps only what
its uid opens, and `email_verified: true` reads as today. Three mutations (no check, a strict `== true`, one
comparison reading the token directly) each fail it.

## For the owner

The rules let a teacher who changes their sign-in email to another teacher's address, without proving they own it,
read and change that teacher's students' grades and records. The server's own functions already refused this; the
rules did not, and the fix makes them refuse it the same way. Whether it can happen on the live project today
depends on settings in the Firebase console, under Authentication: Settings, User actions, "Email enumeration
protection" (if it is on, an address cannot be changed without a click in the new inbox, which closes it);
Settings, User account linking (with "Link accounts that use the same email", only an address that has no account
yet can be taken; with "Create multiple accounts for each identity provider", any teacher's can); and Sign-in
method, whether Email/Password is on. Nothing has been deployed: rules reach the live project only when you deploy
them, and nothing changes for a teacher who signs in as they do today.
