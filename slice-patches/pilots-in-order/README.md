# The eight pilot patches, in the order they are placed

**Nothing here is merged, released or turned on before the owner's yes by number.** The same eight patches as in their own folders, stacked on main `4c57c407a3e5cbdf2e173ca1a4085d780359282f` (tree `e5e4f47dbb7a531455664a68b0d025708153f043`). Each goes on the one before it with nothing to settle.

| Patch | From | Tree after it | sha256 |
|---|---|---|---|
| `0001-Minutes-on-My-Math-Path-are-recorded-for-the-pilots.patch` | `pilot-1-path-minutes` | `69c1fd8ed87af586674107c8c72c1a2abddae7ab` | `4e6d500d7c62f0b80145b43583135cd09a91bed1da2082bc919286e5a5b987c1` |
| `0002-The-pilot-results-report-a-pilot-s-record-its-weeks-.patch` | `pilot-2-report-functions` | `4ff6f734921b7aaae7bf3eb2183a012ac39c109a` | `85b885401b557ad38d23a71c4084ae69be7336f609f6ed4d3a2008b8caeaf9e6` |
| `0003-The-pilots-start-check-and-end-check.patch` | `pilot-3-start-end-checks` | `56ded7ed657ef4bc4c79328b9d72131256d97c43` | `97e1c3a1a43e87989b5ff5a273ac1de3fd9f0371f7348026012a2744548e8d5e` |
| `0004-The-pilot-report-s-growth-between-the-start-check-an.patch` | `pilot-5-growth` | `7542125e417f9677b01739c076c7997d2eed9b6e` | `7cc9531f4b5df87fc235cdc9ce88df22d05e9ef70d8057cc8774ab8524d8b493` |
| `0005-The-Monday-command-store-a-pilot-s-ended-weeks-from-.patch` | `pilot-7-monday-command` | `75f406cd80f09630ce75246aeee97f9d6e9ac34b` | `72cc33a084887be62222c5480bd3514155da693942e9b3c465c86d7a886ce497` |
| `0006-Start-a-pilot-from-the-terminal.patch` | `pilot-8-start-a-pilot` | `bd52f15874816c3b1d016ed36351504887616715` | `5e41480f556ab008d54cbf5aab0a94b931351fa09c459fd44d2305b9c8f21f33` |
| `0007-Which-days-a-student-opened-MathMaster-behind-its-ow.patch` | `pilot-4-days-opened` | `49bd5fb60a832d1f0effb06f5cfccdd8e0f038ea` | `ab272519419b29d8f083384d99db4203e7a8dbb17e5e75cc5dc4926b4c3b90de` |
| `0008-A-terminal-tool-for-the-switches-that-keep-every-ans.patch` | `pilot-6-answer-switch-tool` | `1f1dd4aa2def139192ea73ef5b169b14a1c2b87d` | `1480ecffc0bd8962f03ac3444ad00305c4fbd73d65c2f9a50ea4a7cc5968a278` |

Each folder's own patch was cut on an earlier main, so its sum and tree differ. The only difference in what they change is the counts in `docs/commercial/data-map.md`, which a script writes, in the seventh.

**If main moves:** cut the stack again and take what `node scripts/generate-district-data-map.mjs` writes.

## Checks on the whole stack

Running; added here when done.
