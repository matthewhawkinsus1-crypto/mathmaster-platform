# Auditor for track 4: a parent's view

Branch `claude/lane-audit-t04`. The lane: `claude/lane-t04-parent-view`. Newest first.

## 2026-12-30, 15:20 UTC: READY, NOTHING TO AUDIT YET

- **Base:** `ad2e1ba374aa`, the tip of `claude/lane-after-release-set`. The lane's branch was not on the repository when I looked.
- **Sealed rig** (`8590bdb9345e`) on that base, `npm ci` at the root and in `functions/`: every check ok, last line "proved" (Chromium). Stopped again; the checkout is clean. Not tried: `SCHOOL=1`, `DRIVERS=1`, `PREVIEW=1`, Firefox, WebKit.
- **Read:** `docs/plans/2026-12-22-parent-access-design.md` on `claude/lane-parent-access-design` (the short answer, the questions, sections 8 and 9), the sign-in and claims code, and the parts of `firestore.rules` a new kind of sign-in meets. Not the whole rules file, and no function by function reading yet.
- **Not run:** no suite, no emulator test of my own, no first-load measure. There is no patch yet.

### What I will hold each piece to, beside the common list

1. A parent of one child is refused everything of another child: a sibling not tied to them, a classmate, another class, another district; by changed ids, by lists, by an old open session after the tie ends, and by a sign-in with no role yet.
2. A parent's browser reads no collection directly: every collection is tried, get and list, in every rules file the change touches, with the district switch off and on.
3. Every callable is called as a parent, from a generated list, the ones outside the request wrapper too.
4. The server sends named fields only. A made-up child with a name, scores, supports, a goal, extra time and a classmate is planted, and none may come out that the piece does not say it shows. No answer key, hint or solution.
5. The same words, whether or not an address is known.
6. One person who is a teacher and a parent, and a child and a parent on one computer: neither sign-in changes the other.
7. Combining, deleting and moving a student, the district's export and purge, and a restored backup all leave no tie standing that should not.
