# The screens read and save a district's own settings (lane: rules promotion)

Boxes **b** (behind `OWN_SETTINGS`, or behind `readDistrictSettings`) and **c** (the same requests, written another way).

**First settings release:** `OWN_SETTINGS` is `saveBoth`. Each teacher's save goes to the district's own copy as well as the shared document. Nobody sees a change, except a teacher whose settings cannot be read, who is told (Q611).

**Second settings release:** `OWN_SETTINGS` is `readOwn` and `readDistrictSettings` is on. The first district's screens and the server read its own copy, compared equal to the shared document before the release. Both are still saved.

**What it is for:** the bell schedule, marking periods, course settings, folders, pacing, weekly goals and skill overrides are one district's documents today. With the switch on, each district's people read and save their own.

**Off:** the build has none of it. Every read, live read and save is the one made before, checked call for call (`tests/platform/districtSettings.test.mjs`, `tests/platform/ownSettings.test.mjs`). The bell schedule's save asks through the same module as the others; its two requests are the same two.

**The server's half:** with `readDistrictSettings` on, only the district the shared documents belong to falls back to them. Any other gets the built-in values, and its saves go to its own copy alone.

First load, compressed, as shipped: 650.6 KB for a student and 766.3 KB for a teacher, the same as before. With the switch on it adds 0.7 KB to each.

The safe order, and the words for a failed read (the owner's yes, Q611 and Q612): `docs/plans/2026-12-26-shared-settings-by-district.md`.
