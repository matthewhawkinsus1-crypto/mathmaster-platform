# node-forge 1.5.0 in the functions lockfile

Box **d**, a fix: one hunk, `functions/package-lock.json` +2364,3, the three lines that name node-forge's version, address and checksum (1.4.4 to 1.5.0). The owner's yes: Q687, 29 December 2026.

**Why a fix:** `npm audit` reported one HIGH notice for node-forge up to 1.4.6 (seven advisories, all about checking certificates), and the nightly advisory check went red against its record of 0. 1.5.0 is the first version with all seven mended.

**What changes for a user: nothing.** Only `firebase-admin` brings node-forge in, and uses it in one place, to read a private key handed to it. The deployed functions start with no key, so they never reach it. Operator scripts that are given a key reach the key reader, which no advisory concerns.

**Why no switch:** a package version in a lockfile cannot sit behind one. `functions-path-admin/package-lock.json` has the same three lines; the ledger does not read that folder.

Held by `scripts/check-dependency-advisories.mjs` (the nightly check) and its record, `scripts/dependency-advisories-baseline.json`, which stays at 0.
