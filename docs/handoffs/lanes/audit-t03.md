# Auditor for track 3: the company's own sign-in

**Branch:** `claude/lane-audit-t03`. **Reports to:** the lanes lead. **Audits:** the track 3 lane.

## Now (30 December 2026)

**Ready, and waiting for the lane's first piece. No verdict yet: no patch has been sent.**

| | |
| --- | --- |
| Base read | `ad2e1ba374aa`, the tip of `claude/lane-after-release-set` |
| Design read | `docs/plans/2026-12-29-company-sign-in.md` at `32fb69ce81a5` on `claude/lane-company-sign-in-design` |
| Sealed rig | Commit `8590bdb9345e`, run on the base: its last line was "chromium 159.0.8154.112: proved". Stopped afterwards |
| Code read | In whole or in part: the request wrapper, the sign-in labels, the role labels, the district records reader, the administrative log's writer, reader and deletion code, and the matching parts of the database rules |
| Tests run on the base | `districtRequestCoverage`, `adminAuthority`, `districtRequest`, `administratorDistrict`, `districtAdminRules` (platform): 52 of 52 |

**Not run yet:** the rules suite, the whole platform suite, the emulator suites, first load, and any walk of the app beyond the rig's own proof.

## What each piece will be tried against, beyond the common list

1. Enter with no line written: the log's write made to fail, and each way in tried.
2. Change or remove a line: from a browser, from every server function, and after a student is deleted.
3. Reach another district: by name, by a second visit, by a save on its way when the visit changes.
4. The district can read every one of its lines, and no other district's.
5. With the switch off: the built site is the base's byte for byte, and every function answers as it did.

## Verdicts

None yet.
