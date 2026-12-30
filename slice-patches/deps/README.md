# node-forge: the HIGH notice in the two functions folders (29 December 2026)

**Patch:** `node-forge-1.5.0-lockfiles.patch`, sha256
`a56de4a44ed2236b8185bae1439f341c0733fcb5bb7d98d4debb80606dd25765`, cut on main
`5196b9014aee2c44ae5d5e078370b7119adb4045`, tree after
`6f73715fd9721637f090c7c9d1d215bf15b86e32`. Two files, three lines each:
`functions/package-lock.json` and `functions-path-admin/package-lock.json`,
node-forge 1.4.4 to 1.5.0. No `package.json`, no code, no baseline changed.

**Confirmed.** On main, `npm audit --omit=dev` reports one HIGH in each folder:
node-forge up to 1.4.6 (seven advisories, all mended in 1.5.0). The nightly
check `scripts/check-dependency-advisories.mjs` says "1 high advisories, above
the record of 0" for both, so the next nightly run (09:41 UTC) goes red. With
the patch it says "at or below the record": high 0 in both. The root folder
has no node-forge and is unchanged (critical 1, high 5, its record).

**What brings it in.** Only `firebase-admin` 12.7.0 (it asks for `^1.3.1`, so
1.5.0 is inside what it accepts). Nothing of ours names node-forge.

**Do we call the affected part? No.** All seven advisories are about checking
certificates (X.509 chains, name constraints, signatures) and forge's own
`http` client. firebase-admin calls node-forge in one place only,
`lib/app/credential-internal.js`: `forge.pki.privateKeyFromPem`, to read the
private key handed to `cert()`. That checks no certificate. And the deployed
functions never call `cert()`: they start with `initializeApp()` and no key.
Two other ways reach that call, both only reading a key: `cert()` in
`scripts/lib/districtDataCli.mjs`, for the emulator with a throwaway key; and
(audit seven found) the default credentials, when an operator script is run
with `GOOGLE_APPLICATION_CREDENTIALS` naming a key file. None of the seven
advisories is about reading a key. So no user is exposed today; the mend is
to keep the nightly record at 0, not an emergency.

**Why 1.5.0 and not 1.6.0.** 1.5.0 is the first version with all seven
mended, published 27 December. 1.6.0 was published on 29 December 00:21 UTC,
hours before this was cut: `npm update` picks it, and I did not take a
version that new. The lockfile lines carry the registry's own address and
checksum for 1.5.0.

**Checked.**
- `npm ci` in both folders from the patched lockfiles: exit 0, node-forge
  1.5.0 installed, lockfiles not rewritten.
- `cert()` on 1.5.0 reads a PKCS#8 and a PKCS#1 key and refuses a bad one.
- The 1,252 platform test files that load functions code: 14,113 tests,
  14,111 pass, 2 skipped, 0 failed.
- The nightly check: red on main, green with the patch.
- Not run: any emulator suite, any GitHub workflow, a deploy.

**The release.** The lockfiles are what a functions deploy installs from, so
the live functions get 1.5.0 only at the next deploy of each codebase
(`default` and `path-admin`). Since no deployed function reaches the changed
code, it needs no release of its own and can ride with the next functions
release. On main it turns the nightly check green at once, deploy or not.

**Audit seven: TAKE.** Both packages' checksums match the lockfile lines; 30
made-up keys read the same on 1.4.4 and 1.5.0 as by Node's own reader. The
nightly went red on 29 December, 17:32 UTC. 1.5.0 is itself two days old;
1.6.0 adds stricter reading of malformed keys, and no advisory asks for it.

## The joined set on R6's main (29 December, owner's yes Q687 and Q690)

On main `9c66336b559e99ab2a5b130501ab909295211c06` (tree `1ed10363a8a9`), in
this order, both unchanged byte for byte:

1. `slice-patches/deps/node-forge-1.5.0-lockfiles.patch`
   `a56de4a44ed2236b8185bae1439f341c0733fcb5bb7d98d4debb80606dd25765`, tree
   after `f19970a3d48ae04799f7641ef7c35f0e1d574a8a`.
2. `slice-patches/ci-set/18-platform-tests-time-limit-40.patch`
   `df4b194948d7a383806a2dd0fadcace8bdbca12187a642a16d43c52609a409bd`, END TREE
   `8d3d2cf1237dbfc9d2de1b4abf0e81feb9f11b29`.

Four files: the two functions lockfiles, the platform-tests job's limit in
`.github/workflows/full-platform-suite.yml`, and the new
`tests/platform/platformSuiteTimeLimit.test.mjs`. On that tree here: `npm ci`
in both functions folders exit 0; the nightly advisory check green; the
limit's test with the workflow, advisory and deploy tests beside it 69 of 69;
lint 0. Not run: the whole suite, emulator suites, any workflow.

Why the limit, on this base: since R6, shard 2 was cancelled at 25 minutes
twice. Not a hang: R6 added five test files, which dealt the two slowest
compute-only files (`workedExampleMathsAudit.test.mjs`, 131 s alone, and
`worksheetPagesAsRead.test.mjs`, 121 s) to the end of shard 2. Note: this
set adds one test file, so the deal moves once more; both slow files then
fall in shard 3.

## The ledger box for the node-forge hunk (30 December)

Pull request 1033 (head `d0691f3778bcb06f3d1b16a5065e04cc44ba72d1`) was red on
the switch ledger alone: "NO BOX: functions/package-lock.json +2364,3". My
lockfile patch came without its box; that was my miss.

`node-forge-ledger-box.patch`, sha256
`ec9594385d6be2ba91c3b946f39c40bd704de36fbbc38f7a7488fb5eb7d915b4`, cut on
`d0691f3778bc`, tree after `7df50e3edc6e26f9ba827d48d80f204cbeebd450`. Only
`docs/plans/switch-ledger/`: one line in `functions/package-lock.json.json`
(box d, a fix) and a new `notes/node-forge-1.5.0.md` saying why.

With it, `npm run ledger:switches` against origin/main at `9c66336b559e`
exits 0: (d) a fix 1, total 1, nothing unexplained. The ledger's own tests 109
of 109; lint 0.

The 11,728 "ON THE BASE" lines only inform: the check exits 0 with them
there. Nothing is moved to `on-main/` here. R5's branch (`d6fdd3328e85`)
changes six ledger files, none under `on-main/` and not this record, so this
patch does not clash with it.
