# Lane: connectors and rostering

**Branch:** `claude/lane-connectors-rostering`, cut from `claude/district-platform-phase2`.
**Goal:** make the platform sellable to a district without TEAMS, and design rostering once, in the standard's own terms.
**This file is the lane's status.** It is updated and pushed after every step.

## Done

Nothing yet. The lane started on 2026-12-10.

## In progress

1. The design document, `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`.

## Next

2. A second gradebook connector, `csv-export`: grade files for a district with no gradebook system.
3. The gradebook contract tightened where the second connector shows it was shaped by TEAMS.
4. The rostering contract in the standard's terms, `manual` re-expressed against it, and a `roster-file` connector that reads a file and reports what would change. It writes nothing.
5. The lookup for outside ids, as a pure module.
6. If time remains: a walkthrough test of the new teacher view for a made-up district with `csv-export` and no messaging.

## How to verify

Baseline taken on this branch before any change (2026-12-10, after `npm run build`):

| Path | Bytes (gzip) | Files |
| --- | --- | --- |
| signIn | 136813 | 20 |
| studentHome | 705690 | 192 |
| teacherHome | 828666 | 236 |

The teacher's first load has about 10 bytes of room under its limit, so nothing in this lane may join a first load.

## Needs the owner

Nothing yet.
