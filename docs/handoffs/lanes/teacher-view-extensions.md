# The browser extensions when the new view is the standard

What `extensions/mathmaster` (1.2.6) needs from MathMaster, in each teacher
view. From the code on main `c874fbe1d`. Nothing was published or uploaded.

## Headline

**Nothing in the extension stops working when the new view becomes the
default.** It reads no MathMaster page and opens no MathMaster address. It
calls three sets of functions MathMaster puts on its own window, and both views
put them there, from the same code. What goes wrong is words: 7 of its messages
name a screen the new view calls something else.

**One gap has nothing to do with the view, and needs the owner.** The combined
extension cannot send TEAMS failure notices. See the end.

## What it depends on

| It needs | Classic | New view | At the flip |
|---|---|---|---|
| One open tab on `mathmaster-aleks.web.app` or `app.mathmasterlearning.org`, any page | Same | Same: no address changes | Works |
| `window.mathmasterTeamsSync` v1: `listClasses`, `linkSections`, `publish`, `postReportCards`, `step` | Every teacher screen | Every teacher screen. The workspace installs it, and both views are the same workspace | Works |
| `publish`: the newest grades sent first | While **Grade Export** is open | While any **TEAMS** tab is open (Sync, Differences, Routes & make-ups, Outlook, TEAMS gradebook, Files) | Works. Elsewhere it uses the last published grades and says so, as today |
| The words `Open Grade Export` in `publish`'s refusal (`panel.js`) | Said by `teamsSyncBridge.js` | Same sentence | Works. **Rewording that sentence in MathMaster would stop hand syncs from every other screen.** Leave it until the extension no longer reads it |
| `window.mathmasterTeamsAttendance` v2: `listClasses`, `mirror` | Every teacher screen | Every teacher screen | Works |
| `window.mathmasterFamilyMessages` v1: `status`, `claim`, `start`, `report`, `release` | While **Discipline Tracker**, or **Parent Contact → Message a family**, is open | While **Class → Conduct**, or **Families → Contact → Message a family**, is open | Works, but the message saying where to go is wrong |

Selectors on MathMaster's pages: **none**. Every selector in the extension is
for TEAMS or SchoolStatus. Its one content script runs on TEAMS's attendance
pages only.

## The words that are wrong in the new view

| Said by | It says | The new view calls it |
|---|---|---|
| `lib/chromeTabs.js` | Student Support → Discipline Tracker | Class → Conduct |
| `panel.js`, `panel.html` | Discipline Tracker → Messages to families; Parent Contact → Message a family | Class → Conduct; Families → Contact → Message a family |
| `panel.js` | Grade Export → Automatic TEAMS sync → "TEAMS gradebook" | TEAMS → TEAMS gradebook |
| `panel.js`, `schedule.js` | Grade Export → "Match lessons…" | TEAMS → Routes & make-ups |
| `panel.js` | Open Grade Export to send the newest first | TEAMS → Sync |
| `lib/teams/teamsPage.js`, `attendanceAuto.js`, `lib/schoolstatus/runner.js` | Grade Export; the Discipline Tracker; Parent Contact | As above |

## The proposed patch: X1

`slice-patches/X1-extension-names/`, on main itself, changing only
`extensions/mathmaster` and adding one test file. Version 1.2.7.

- One new file, `lib/mathmasterPlaces.js`, holds each name for both views, as
  "Grade Export (new view: TEAMS → Sync)". The extension cannot tell which view
  a teacher uses, so it says both.
- Two lines on the extension's page say where those screens are in the new
  view. They also cover the last row above and `schedule.js`: a test holds the
  three files byte for byte to the two older extensions, and another pins
  `schedule.js`'s sentence, so none of them is changed.
- `mathmasterExtensionPlaces.test.mjs` reads the new view's own list of places.
  Rename a screen there and this test fails.

It can go out before or after the flip: it is right in both views.

## The gap: TEAMS failure notices

MathMaster's **Failure notices** screen queues emails for an extension to send
through TEAMS (`window.mathmasterTeamsNotices`). Only the older **TEAMS Sync**
(`extensions/teams-sync`, `teamsEmail*.js`) can send them. The combined
extension has no such code, and its README tells the teacher to turn TEAMS Sync
off first. So a teacher on the combined extension queues notices that nothing
sends. The screen says to open "MathMaster TEAMS Sync", which that teacher has
turned off.

This is true today in both views. The redesign plan (D4) says the combined
extension "already carries everything"; it does not.

**Recommendation:** copy `teams-sync`'s sender into the combined extension, byte
for byte as its other TEAMS code is, before the older one is retired. That is a
separate piece of work: it emails real families, so it needs the owner's yes
and a live check with a test student. Until then, a teacher who sends failure
notices keeps TEAMS Sync.

## Not checked

- No live TEAMS, SchoolStatus or Chrome Web Store. The extension was not loaded
  in Chrome; its page was drawn without its script to look at it.
- Which version teachers have installed.
