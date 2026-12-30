# One rules step: two patches, released together

The owner has said yes (Q735): both go out in one release. This page is what that release needs.
Nothing here has been merged or deployed.

| Order | Patch | sha256 | Audited |
| --- | --- | --- | --- |
| 1 | `1-past-classes-and-sign-in-off.patch` (the teacher view lane's 1b, the same file) | `e94e3c519ccf…` | by the rules lane: TAKE |
| 2 | `2-a-roster-row-two-fields-only-the-server-may-set.patch` | `7ce9d19bde67…` | by audit seven: TAKE |

Full checksums: `SHA256SUMS`. Patch 2 needs patch 1 in front of it.

## What the step changes

- `firestore.rules`, and three files under `tests/rules/`. No function, no screen, no index, no stored record, no switch.
- A roster row: the past classes, the times the sign-in was off, and two more fields are the server's alone to set.
- Every save the app makes to a roster row today passes as before (`tests/rules/rosterRowServerFields.test.mjs`).

| Base | After 1 | After both |
| --- | --- | --- |
| `main` `69f365799` | `8d496624f678` | `19bca4485ff0` |
| the launch line, `b094128cc` | `89e9445d64c5` | `add22b0e602a` |

`firestore.rules` after both, on either base: sha256 `c72ba305c1e353fcab084e981107efb07468f477c28417743f83a5e354678872`.
Before: `e67c1326fb397a8ecfd9142b15b933bb900f4733ac5b83b62427cc3c47249c93`.

## Before the release

1. Both patches on `main`, in order, as one pull request with nothing else in it. From that merge on, **any** release from
   `main` carries these rules, a hotfix included.
2. Main's own CI run for that commit is green (`ci.yml`, about 45 minutes after the merge). The release tool refuses without it.
3. In the Firebase console, the rules now live are the "before" text above. If they are not, stop and ask: the release would
   then change more than this page says.
4. The district switch stays as it is. This step neither reads it anew nor turns it.
5. No order against functions: the server's own writes are not held by rules, so nothing has to ship first.
   The screens patch that follows (number 27 on the launch line's list) ships only after these rules are live.

## The release

From a clean checkout of current `main`, through the release tool only (`AGENTS.md`, "Deploy"):

```bash
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # only after the plan has been read
```

- **Read the plan.** For these four files alone it lists one target, `firestore:rules`. If it lists more, `main` holds other
  work that is not live yet, and the release ships that too: the owner should know before it runs.
- Never a raw `firebase deploy --only firestore:rules`, and none of the older deploy scripts (`AGENTS.md`).
- Outside class hours.

## After the release

1. In the console, the live rules contain `rosterStatusAsNewOnClientCreate`, and their text is the "after both" one above.
2. Ordinary work still saves: a teacher's support profile, a grade repair, and a student's time in a lesson.
3. An administrator can still turn a student's sign-in off and on again: that goes through the server.
4. A roster-row save refused on any of these is the sign to undo. Do not try the refusals on the live site; the emulator tests hold them.

## The undo

- Best: a revert of the pull request on `main`, then the same release tool.
- Faster: the "rules" line under rollback in the release's own report. Check first that the `firestore.rules` it restores has the
  "before" sha256. **Never restore an older text than that one:** the district check is in it, and the switch is on.
- The tool's report says to roll Hosting back with the rules. This step ships no screen that needs the new rules, so if
  the plan held rules alone, Hosting can stay.
- No stored record changes either way. If number 27 has shipped by then, take it back first.
