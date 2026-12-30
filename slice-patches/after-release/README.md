# Three patches on the launch line

They apply in this order on `claude/lane-after-release-set` at `7e54fc738c6c4fc6cf15fce44d57395a3db03af1`.

| # | Patch | What a person notices | Box | The owner's yes |
| --- | --- | --- | --- | --- |
| 1 | `1-AUDIT-SERVER-MARKED-ONLY.patch` | Full Assignment Audit refuses to put a question MathMaster cannot mark into a DOL or a Quiz, and names it | a | Q295 |
| 2 | `2-REPLACEMENT-ASKS-THE-SECTION.patch` | Nothing on any screen. The server gives a new version of a finished question only where the screen offers one | d | Q721 |
| 3 | `3-LIVE-UPGRADE-SERVER-MARKED-ONLY.patch` | A live content upgrade and Repair from Library refuse the same thing, and name the question | a | Q721 |

Checked on that commit. On the later tip `b094128cc` the same files apply and the ledger is clean; the trees differ there.

| # | sha256 | Tree after it |
| --- | --- | --- |
| 1 | `fbcd13bef0618cd7067291d7cea78611b464718a1864e78182d6f94c1d46eb99` | `f21a92438414a334ae313ff7c1713cdb5550074a` |
| 2 | `a248ccd5f67d896f670af032ae8ae22572a0243327f29ec9ab86d156834e2ce6` | `33c8bcc5c3fc34779d4bea24c94b214cd6f86f37` |
| 3 | `e30d8efd612aa7d89b002a577c78d643131905a8e3f0e39db4c0340e6cec5aec` | `891e281e6882ccd138961e7ad8ba6c96807d7411` |

Patches 1 and 2 are the audited cuts: outside the ledger records, every added and removed line is the same.
What they do is on [their](../AUDIT-SERVER-MARKED-ONLY.md) [pages](../REPLACEMENT-ASKS-THE-SECTION.md).
All three need a Functions release. No rules, no indexes, nothing stored is changed.

## Patch 3

It uses the check patch 1 adds, so it needs patch 1. Server files: `functions/authoringFunctions.js` and
`functions/lib/assignmentContentVersion.js`. No screen file changes: both screens already show the server's message.

- **Only the questions that change are judged.** An assignment that already holds such a question can still be
  upgraded, as long as the newer content leaves that question as it is. If the newer content changes it and
  MathMaster still cannot mark it, the upgrade is refused.
- **Where the upgrade is refused.** At the preview, when nothing the teacher chooses could help. Otherwise at the
  save: "Retire + replacement" with such a question is refused, and "Retire only" is accepted.
- **The number in the message** is the number of the question being replaced, the one the preview shows.
- **Repair from Library** still restores the questions it is normally used for, in a DOL too: MathMaster marks them.
- Nothing is written when either refuses: not the assignment, a student's record or a log entry.

## Checks

| Check | Result |
| --- | --- |
| Signed-in callables, emulator, all three patches | 185 of 185, 7 of them new for patch 3 |
| Callable isolation, emulator | 5 of 5 |
| The other emulator suites (`test:challenge-finish`) | 897 of 897 |
| Whole platform suite, all three patches | 25,579 tests: 25,577 pass, 2 skipped, 0 fail |
| The screen checks (CI job `polish-screens`) | 28 of 28 |
| Switch ledger | 0 for each patch, and 0 for all three in one step |
| Planted faults, patch 3 | Each of its three checks removed in turn: its own test fails each time |
| First load, `first-load-bytes/measure.mjs` | Sign-in, student Home and teacher Home: 0 bytes |
| The file Pre-Flight loads | 0 bytes. The build leaves patch 1's function out, since only the server calls it |

## Not checked

- Neither refusal of patch 3 was looked at in a browser. The upgrade window's code shows the server's message, its
  error code and its reason.
