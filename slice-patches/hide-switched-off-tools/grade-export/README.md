# Grade Export without the sync (T7), its own patch

**OWNER-GATED**, with the main cut's question. Off as shipped, behind the same switch and the same one function (`toolsOfDistrict`). The audit's word: TAKE once the owner says yes; it would rather read "in your gradebook" and "These files" than "in Gradebook" and "Gradebook files", which were written before this patch. **Not READY:** the whole suite and the browser jobs are to run.

**It sits on this stack, in this order,** on base `9c9f13f819e7`:

1. `../1-HIDE-SWITCHED-OFF-TOOLS.patch`, `../2-VITE-SWITCH-LINE.patch` (fourth cut, tree `ec8cabcfb650`)
2. the integrator's `STUDENT-ID-KEEPS-WHAT-WAS-TYPED.patch` (Q681, sha256 `469040f67cf8…`)
3. row 59's `0060-Set-F-10-GRADE-EXPORT-REASON-WORDS.patch` (sha256 `6174b6e12220…`), **alone, not the whole set of 82**. Its code applies. Its ledger record meets Q681's in one file and was joined by hand, both kept.

| | |
| --- | --- |
| `GRADE-EXPORT-WITHOUT-THE-SYNC.patch` | sha256 `c6c933b3ef38b7366e32038a57b90cc0869f4f035c270806b143f527082b2041` |
| Tree before | `507af9e261c907153149a9fa0098f54f1355b8e8` |
| Tree after | `2c80ee6690e243ddd1267d3a6632329ee753fb94` |

Without 0060 its ledger record does not apply; the code does not depend on it.

## What a district without the sync sees

- No "Automatic TEAMS sync", in either view.
- "Final grades as CSV files", and "Gradebook" where it said TEAMS. Both were written already for such a district and never reached.
- After a corrected ID: "export again so **your gradebook** gets their grades" (new words, for the owner).
- In the review before a download, no row about "Overwrite existing grades?": that is TEAMS's own question.

## Shown

- Switch off, all 784 built files are the stack's, byte for byte.
- `hideSwitchedOffGradeExport.test.mjs` draws the screen in four views: off and on are the same for the current district; no TEAMS anywhere in it, titles and labels too, for another. The review before a download is held by source only.
- Ledger from the base in one step, the whole stack: exit 0.
- Near tests: 400, none red.
- **One expectation changed**, being what this patch changes: `tests/platform/gradeExportDistrict.test.mjs:95`, `const EXPORT_WORDS = gradeExportWords();` is now `let EXPORT_WORDS = gradeExportWords();`.

## Not changed, for the lead

**The files themselves.** Another district's download is still laid out as the current district's gradebook imports it, and its MANIFEST.txt still says whether to answer YES to "Overwrite existing grades?". The platform has a plain layout for such a district; choosing it changes what is in a file, not what a screen says.
