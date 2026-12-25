# On the second joined set, `92c7fee40ce2` (tree `4332f4695177`), 25 December

Two commits, in order (`git am`). **These replace every earlier cut.**

| # | Patch | sha256 | Tree after | Owner's yes |
| --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch` (was `c01f18eaad5c`) | `188b0b0d653d90d9470ef9565e846fa7a58a0082e06e3d642a33271ccd0ff95c` | `229308d3db45431c2915b72e8ccc8747e69da908` | to build: 25 December, 16:00 UTC, group 3: O62, O63, O65, O76, O82 |
| 2 | `2-rows-34-35-36-projector-and-medal.patch`, the same file as on #1013 | `a9a4302e2e0c5c3ac6696eb837f6460cd66fa852c5fa8d12b5f49fca390fab5c` | `71dd50ca5136cc199d6e2fdb359e5a6666805c3e` (alone on the base `0cd5af150c81`) | 23 December, group 8 |

**New code in 1, and why.** The base brings `app/teacher/storedCopy.js`: when a student has left a teacher, Home loads the page again by itself, to delete what the browser keeps. That is the very moment a contact for that student is refused, and its words are kept in the page's memory: the reload lost them, after the notice had said they were kept. Now Home waits while such words are kept (`holdsUnsavedContacts`, one line in `quiet`); the delete stays owed, to the next Home or the sign-out. One test over the real `storedCopy.js`, red without the line. All other lines are those audit two took. A contact still waiting to be sent was never at risk: nothing is deleted while anything is unsent.

- Ledger: exit 0 for each and for both from the base in one step; `oxlint` clean; 2,117 platform tests that read these files pass on the end tree; no test lost.
- No server function, rule or index: nothing to release but the site.
