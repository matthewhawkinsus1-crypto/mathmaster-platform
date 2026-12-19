# Proposal: the roster row's `district` written by the server only (rules, on paper)

**Status: a proposal for the owner, not built.** It changes the rules deployed today (`firestore.rules`), so it is a release of its own. It is not part of R2 and not part of the rules promotion: that patch must equal the draft byte for byte. Asked for by the lead on 2026-12-19, after audit four's R2 verdict (row `d123772bc` on `claude/lane-audit-four`).

## The gap

A student's roster row (`grades/{studentId}`) carries `district`, written by the server (creation stamps and the backfill). Today the rules let the student's own teacher write that field to any value:
- `tests/rules/districtStampRules.test.mjs`, "KNOWN GAP", passes;
- its own comment says it "must be refused before anything trusts it".

R2 as first cut trusted it. A student's sign-in label, and each request's district, came from that field.

**R2 no longer trusts it.** On the lead's ruling, R2 decides a student's district from their class, which no browser can write (`tests/rules/classDistrictServerOnly.test.mjs`, under the rules deployed today and the draft). It refuses when the roster row names another district.

So this proposal is not needed for R2's safety. It closes the field anyway. With R2, a teacher who writes a wrong value locks their own student out until the server or an administrator puts it right; it is no longer a way into another district.

## The change

In the `match /grades/{studentId}` block of `firestore.rules`, and of `firestore.rules.district-draft`, add two helpers and use them:

```
// The roster row's district is the server's (stamps, the backfill): no browser writes it.
function rosterDistrictUnchanged() {
  return request.resource.data.get('district', null) == resource.data.get('district', null);
}
function rosterDistrictAbsentOnClientCreate() {
  return !request.resource.data.keys().hasAny(['district']);
}
```

- `allow update`: add `&& rosterDistrictUnchanged()` beside `rosterAuthorizationUnchanged()`.
- `allow create`: add `&& rosterDistrictAbsentOnClientCreate()` beside `sisIdentityAbsentOnClientCreate()`.

**Why "unchanged" and not `browserDistrictKeyAllowed()`.** The browser never writes a roster row's `district`:
- R3's 22 writes do not include `grades`: see the list of write sites (`SITES`) in `tests/platform/browserCarriesDistrict.test.mjs`;
- its updates are partial (`updateDoc`, `transaction.update`, `batch.update`), and a partial update keeps the stored value.

So no browser write needs the field, and the strictest form refuses nothing the app does.

**The administrator.** A root administrator's browser is bound by the same line, so a wrong value is put right by the server (its stamps, the backfill and its undo), not from a browser. Whether the administrator should keep a browser way to change it is the owner's call.

## Cost

- **Reads:** none. Both helpers compare the request with the stored document, which the rule already has. No `get()` or `exists()`, so no read is billed per student request.
- **Writes refused:** none that the app makes today. Check with the switch-off suites and the rules suites, and with `tests/rules/districtListQueries.test.mjs`, which computes every browser write to `grades` from the draft.

## Tests (when built)

- Turn the KNOWN GAP round: the teacher's merge of `district: ELSEWHERE` is refused, and the stored value is unchanged. Delete "KNOWN GAP" from its name, as its comment says.
- The same for the student's own update, a district administrator's and the root administrator's.
- Every create carrying `district` is refused.
- An update that does not mention `district` still passes on a stamped row and leaves it in place (today's `districtStampRules` "ordinary saves" cases).

## Release

A rules release, before or after R2; R2 does not depend on it. The owner sees the rules change first.
