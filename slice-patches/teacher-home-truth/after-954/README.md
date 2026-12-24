# The eight patches on main after #928 and #954

**Use these, not `after-928/`, once #954 is on main.** Patches 1 and 6 have new files here, because #954 and they both add rows to one ledger record (`src/App.jsx.json`). Both sides' rows are kept. No code differs. The other six apply as they are.

The same files apply after #988 too: it shares no file with them.

| Patch | File | sha256 (first 16) | Tree on `91a552ff0ea1` (after #954) | Tree on `1429c922c794` (after #954 and #988) |
|---|---|---|---|---|
| 1 | **here** | `d8fa15ad7f0a5952` | `23995cfdeb8f77ae496638cdd32a1ee49d8fc0c6` | `3a168cb00ff48e7b1c0fc556208bce043a233819` |
| 2 | as before, `../` | `f8af1c321362255e` | `ce3e9201be87a28a624a6c167cae6d7d1cd606dd` | `6882b272228404b99febfb6e95fe06183fd7f768` |
| 3 | as before, `../` | `0795ffef6212b368` | `9612842b784e0804abe516d8e79c515a797abb2b` | `0bd4ac5e7a8fce92897d64632e348ef9d8d82e48` |
| 4 | as before, `../` | `886e4e3514a9992e` | `b65b12182ff8957e77fede8357d4c29d68e5cc4d` | `35a2b7f47c4c4424eb204d3e7bafc23e096ebbe9` |
| 5 | as before, `../` | `6e2cde34146469ce` | `f3216f1a204e554b4c85de64198b9652c845c711` | `95866d31a40e6a53488dd4d70b743de30ce4ad15` |
| 6 | **here** | `5eee146f938869ac` | `b0261fd8b64a294defe263c6396b611909c91117` | `c701686c2bca106def534d425b49379dbe16a3d9` |
| 7 | as before, `../` | `3901c89890b974f8` | `e72bef9c2657b05c497369f8ab140bb2c459361c` | `ed5b80c5e6538d39a441321086efe5f4f9deb7e7` |
| 8 | as before, `../` | `46872d00234e279e` | `93735761747860c0e8e2dd9a4437d9b0f8723169` | `e8d793d2496753e9f9c24670f93c4395fe9583bc` |

**Ledger.** After #954: each patch on the one before 0; from the base, up to 4 together 0, 5 or more 1, as before (patch 5 changes lines patch 1 added), so 5 to 8 are each opened from main once the ones before are on it. After #988: 0 for the first four together.

Checked on the tree after 4, on #954's base: lint 0, build 0, 1,522 related tests passed, 0 failed. First load, as written / as downloaded: sign-in 0 / 0, student -405 / -108, teacher -2,910 / -801. The full suite has not run on these bases.
