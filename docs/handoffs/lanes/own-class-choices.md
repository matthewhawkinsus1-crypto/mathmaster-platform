# Lane: only a class's own teacher changes its Path, pacing and skills

Branch `claude/lane-teacher-settings-step-1`. The owner's yes to build it: Q587 (T15), 26 December 2026. Two parts, sent apart. **Turning it on is its own question.**

**Today** the three are shared documents that hold every class (`settings/classPacing`, `weeklyPathGoals`, `skillOverrides`). A teacher's browser writes the whole document, so any teacher can change any class, and a page left open puts back what a colleague has just changed.

**Part 1, behind `OWN_CLASS_CHOICES`, off.** A save goes to the server (`teachingSettings`, action `classChoice`; `functions/shared/classChoicesStore.mjs`), which checks the class's teacher of record and changes only that class, in one transaction. Every screen and server job reads the same documents in the same shape. While district copies are written too, each copy is changed from its own content.

**Part 2, `firestore.rules`.** A teacher's browser can no longer write the three documents. The main administrator still can, as with every other settings document.

## Order

1. The server, then the site, with part 1 switched on.
2. The rules, only once no open page is older than that. Before it, they would refuse every save of these three.

To go back: the rules first, then the switch.

## With each district's own settings (the rules lane's `OWN_SETTINGS`)

With `OWN_CLASS_CHOICES` on, the server is the only writer of the three, whatever position `OWN_SETTINGS` is in:

| | Server saves |
| --- | --- |
| The first district (the shared documents are its own) | the shared document and its own copy, each changed from what it holds, both or neither |
| Any other district | its own copy alone |

- **No second rule for it.** The server asks `sharedSettingsDocs`, which already names the places; that lane's change to it gives no shared place for another district, and this save already takes that answer.
- **The server's dual write is on before either**, as it is today (`dualWriteDistrictSettings`). Without it the first district's own copy would fall behind.
- **Which goes first:** their branch, then this one on it. The two switches may then go on in either order, and `OWN_CLASS_CHOICES` before a second district's first sign-in is best: a browser then never saves these three.
- **Before a second district's first sign-in, both `readDistrictSettings` and `requestDistrictFromAccount` are on** (the rules lane's condition; steps 6 and 9 of its page, before step 10). With the first off, a second district's save would also change the first district's document, and would start its own copy from it. With the second off, its save counts as the first district's.
- **A test to add when this is joined to their branch:** for another district with no copy yet, a save starts from empty and never reads the shared document. It cannot be written on main, where every district still has the shared place. Run by hand with the two put together, 27 December: it holds, and the first district's save changes both.
- **Part 2 goes last, and is cut again on their rules.** There the same list of names also opens a district's own copy to be read. The three leave the list of what a teacher's browser may save, in both places, and stay in the list of what it may read. Create, update and delete all use the shorter list. The main administrator's own browser saves stay, in both places. Their three tests that say a teacher saves all seven change with it (`districtOwnSettings`, `ownSettingsThroughRules`, `sharedSettingsByDistrict`), and perhaps the two isolation tables.

## What it decides

- A co-teacher who is not the class's teacher of record can no longer change these (Q623, the owner's yes). They see only their own classes on these screens, so they cannot open another's. A page still open when a class changes hands is told: "Only this class's teacher can change its Path, pacing and skills." Neither can the main administrator from the class's page.
- A choice saved long ago under a period, not a class, is still read, and can no longer be changed or removed by a teacher. Saving for the class replaces it for that class.
- An archived class cannot be changed.
