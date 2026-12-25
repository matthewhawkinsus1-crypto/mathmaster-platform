# The pressed student's card stays in view (polish row 665)

**File:** `src/TexasStandardsDashboard.jsx`, one hunk: the opening tag of the card beside the Student Matrix, and a comment above it.

**Box a: seen with every switch off, and waits for the owner's yes.**

**Why there is no switch.** It is a layout fault on a screen teachers use today, in both teacher views. In a long class the card sat beside the top of the table, so pressing a name low in the list opened the card screens above and pressing seemed to do nothing. A switch would leave the fault for everyone until someone turned it on.

**What changes with every switch off.** On a screen wide enough for the card to sit beside the table, the card stays 12 pixels from the top of the screen while the list scrolls, and a card taller than the screen scrolls inside itself. Nothing else: no words, no numbers, no data read or written. On a narrow screen the card is under the table, as before.

**Held by:** `tests/platform/matrixStudentPanelStaysInView.test.mjs` and `tests/browser/matrixStudentPanel.mjs`.
