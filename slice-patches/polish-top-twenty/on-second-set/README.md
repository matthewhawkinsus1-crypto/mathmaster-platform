# On the second joined set, head `692792e8d1e6`, 25 December

Two commits, in order (`git am`). **These replace every earlier cut.**

| # | Patch | sha256 | Tree after | Owner's yes |
| --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch` (was `188b0b0d653d`: 10 and 3 bytes on two first loads) | `acd0b7073d8a1a189f4cf7e5ce5eb9294c7aae967c05904528c2654ff05703c9` | `1cc36835faf122469d016f11a86e185d8ee4543a` | to build: 25 December, 16:00 UTC, group 3: O62, O63, O65, O76, O82 |
| 2 | `2-rows-34-35-36-projector-and-medal.patch`, the same file as on #1013 | `a9a4302e2e0c5c3ac6696eb837f6460cd66fa852c5fa8d12b5f49fca390fab5c` | `6758b274e758de91dd23eb4f7d3df5e00f75c92e` | 23 December, group 8 |

**New code in 1, and why.** The base brings `app/teacher/storedCopy.js`: when a student has left a teacher, Home loads the page again by itself, to delete what the browser keeps. That is the very moment a contact for that student is refused, and its words are kept in the page's memory: the reload lost them, after the notice had said they were kept. Now Home waits while such words are kept (`holdsUnsavedContacts`, one line in `quiet`); the delete stays owed, to the next Home or the sign-out. One test over the real `storedCopy.js`, red without the line. All other lines are those audit two took. A contact still waiting to be sent was never at risk: nothing is deleted while anything is unsent.

- **Audit two drove that moment** with the real Firestore library and the repository's rules, the connection back 1 to 7 seconds after Home opens: the words kept 7 of 7, without the line lost 7 of 7. `storedCopyJourney` passes whole (the audit's run).
- First load by content, names still: 0, 0, -19. The kept contacts are now at the end of `platform/teacher/parentContactCenter.js`: a file of their own was a chunk of its own, and cost bytes (audit two).
- Ledger: exit 0 for each and for both from the base in one step; `oxlint` clean; 2,117 platform tests that read these files pass on the end tree; no test lost.
- No server function, rule or index: nothing to release but the site.
