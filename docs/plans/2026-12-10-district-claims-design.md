# The district on every sign-in (priorities item 9, second half): options and a recommendation

**Date:** 2026-12-10
**Status:** design, with step a built on 2026-12-10 (the one function, every sign-in path through it, the switch `issueDistrictClaim` off; `tests/platform/districtSignInClaims.test.mjs`). The account-list script and the counter (step b) are not built. No account changes until the switch is turned on, and turning it on is the owner's go-ahead (it writes to every sign-in account).
**Reads with:** the tenancy design, sections 2.2, 5.1 and step 3 of section 6; `functions/shared/districtTenancy.mjs` (`callerDistrictId` already reads the claim).

## What this is for

The server and the database rules have to know which district the person asking belongs to, without asking the browser. The place both can read is the sign-in itself: a small label, `district`, that only the server can put there. Today no sign-in carries one, and the server treats everyone as the one current district.

## What was checked first (the tenancy design's unverified point 1)

A student who signs in with an ID and PIN gets their role in two places at once: inside the sign-in token the server mints, and on the account. The open question was what an already signed-in student's session does when the account's label changes later. Run in the sign-in emulator on 2026-12-10:

| Tried | Result |
| --- | --- |
| Add `district` to the account while a PIN session is open, then let the session refresh (it does so by itself within an hour) | **The session carries `district`.** A backfill reaches students who never sign in again ("Keep me signed in"). |
| The token the session was started with says one thing and the account says another | **The token wins for as long as that session lasts.** So the token a PIN sign-in mints must carry the right district itself, read from the same roster record the sign-in already reads. |
| Clear the account's labels while a PIN session is open | The session keeps the labels its token started with. (This is how the platform already behaves; closing a student's access is done by ending their sessions, which the code does. Noted, not changed.) |

The emulator is not the production service. The first row is the one the plan relies on, so it is measured again in production before anything depends on it: the server counts requests whose sign-in has no `district` (step 4 below), and enforcement waits for that count to reach zero.

## Options

| | A. A label on the sign-in, written by the server (**recommended**) | B. No label: look the person up on every request | C. A separate pool of accounts per district |
| --- | --- | --- | --- |
| How | `district` is added wherever the server already writes `role`. | Each request reads the person's roster or staff record to find their district. | The sign-in provider's own multi-tenancy. |
| Database rules | Read the label for free. | Each rule needs an extra record read; several rules are already at the limit of reads a rule may make. | Would work, differently. |
| Cost per request | None. | One more read on each of about 240 server functions and on every rule. | None. |
| Platform staff, shared content, a person in two districts later | Straightforward. | Straightforward. | Much harder (the strategy document, area 4, rules this out). |
| What it takes | One function all sign-in paths share; a one-time pass over existing accounts. | No account changes, but it cannot serve the rules. | Moving every account. |

**Recommendation: A.** It is what the tenancy design assumed, it is the only option the rules can use without extra reads, and the stamp and the feature switches already read the claim when it is present. B is kept as the cross-check in step 4: while the label is new, the server compares it with the person's record and reports a disagreement.

## The design

1. **One place writes sign-in labels.** Today nine places in the server set an account's labels and one mints a PIN token, each building the labels by hand, and each **replaces** whatever was there. A label added by a one-time pass would be wiped at the person's next sign-in. So all of them go through one function that adds the district, and a test fails on any sign-in label written anywhere else. The two places that deliberately **clear** an account's labels (unlinking a Google account, switching a teacher off) keep clearing everything.
2. **Where the district comes from.** From the person's own record, never from the browser: a teacher's staff record, a student's roster record. While those records carry no district (before the backfill), and while there is one district, it is the current district. A record that names a district the platform does not have is refused, as `callerDistrictId` already does.
3. **A switch, off.** `issueDistrictClaim` in `DISTRICT_TENANCY`. Off: every label is exactly what it is today, byte for byte, and tests hold that. On: new and renewed sign-ins carry `district`.
4. **People who do not sign in again.**
   - A teacher's labels are checked at every start of the app, so teachers get it at their next visit (the check gains "and the district is right").
   - A student signed in with Google, or with a PIN and "Keep me signed in", is not re-checked today when their token already has a role. A one-time, dry-run-by-default script covers them: it goes through the account list and adds `district` to every account that has a role and no district (merging, never replacing; an account whose labels were cleared stays cleared). The start-of-app check is deliberately **not** taught to add the label for these students: it would have to trust a token that may be up to an hour stale, and could hand labels back to a Google account a teacher has just unlinked. The script reads the account itself, so it cannot.
5. **Knowing it worked.** Requests whose sign-in has no district are counted by function name in the server log. The count is part of the server guard's one summary line per request (the server-enforcement design, step 1), which is the one place that knows which function is running; it is not built separately. Enforcement (item 11's "claim required", and the rules) waits until that count has been zero for a full school day.
6. **The PIN token carries it.** Because the token wins over the account for the life of a session, the PIN sign-in puts the district in both.

## Order, and who says go

| Step | Changes for users | Writes to production | Go-ahead |
| --- | --- | --- | --- |
| a. Build 1 to 3 and 6 with the switch off; tests. **Built 2026-12-10** | Nothing | Nothing | None needed (the lead's) |
| b. Build the account-list script (dry run by default; handed to the export and purge lane with the backfill tool). The counter comes with the server guard | Nothing | Nothing | None needed |
| c. Turn the switch on | Nothing visible. New sign-ins carry one more label. | Account labels, as people sign in | **The owner's** |
| d. Run the script for existing accounts | Nothing visible | Every account's labels, once | **The owner's** |
| e. Watch the counter reach zero | Nothing | Nothing | None |

Nobody is signed out at any step, and nothing reads the label for a decision until server enforcement is turned on.

## Costs and risks

- **Size of the build:** about a week, mostly tests. One shared function, ten call sites, the start-of-app check, the script.
- **Running cost:** none per request. The one-time pass is one account write per person; the provider limits these to a few per second, so a few thousand accounts take some minutes.
- **Risk: a label wiped by an old code path.** Covered by the test in point 1 and by the counter.
- **Risk: the emulator differs from production on refresh.** Covered by the counter: if PIN sessions do not pick the label up at refresh, the count does not reach zero and those students get it at their next PIN sign-in instead. Enforcement simply waits longer.
- **Risk: a wrong district inside a PIN token lasts for that session.** It is read from the roster record the sign-in has just read; with one district it cannot be wrong. With two, a student moved between districts is a new account (decision Q7).
- **Undo:** turn the switch off. Labels already written are ignored by everything until enforcement.

## What stays the owner's

Turning the switch on (c) and running the one-time pass (d). Which account is the platform administrator (Q1) is separate and not touched here: the administrator's labels go through the same one function unchanged.
