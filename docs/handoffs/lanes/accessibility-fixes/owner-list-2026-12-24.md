# Accessibility fixes: one list for the owner's yes (24 December 2026)

With the owner as Q476.

Every line is built, has a clean full test run and has been audited. None changes a mark, a grade or points. A yes lets these merge when their checks are green. It releases nothing.

**Recommended: yes to all of them.** The line most people will notice is 1.

## Everyone sees these

| | What changes |
| --- | --- |
| 1 (L) | **The edge of every text box and list is darker**, on nearly every student and teacher screen, light and dark. Today the edges are so pale that some people cannot find the box. [Picture](pictures/i-boxes.png) |
| 2 (I) | "Not quite" is in a red that is easier to read. When a student types in a math answer box, the outline round it goes all the way round; today three sides are cut off. [Picture](pictures/i-answer-box.png) |
| 3 (C) | My Math Path, on a short window: the result of a try is no longer hidden behind the button. [Picture](pictures/c-path-result-633.png) |

## Only on a small, zoomed or large-text screen

| | What changes |
| --- | --- |
| 4 (J) | On a laptop zoomed to 200%, the "More" button above a question shows its whole word. [Picture](pictures/j-more-200.png) |
| 5 (U) | On a phone with very large text, or a laptop at 200%, the yellow Warm-Up banner scrolls away with the page. Today it covers more than half of a phone's screen. While it is scrolled away, the time left is not in view. [Picture](pictures/u-warmup-banner.png) |
| 6 (V) | On a phone with very large text, a pop-up notice takes at most two fifths of the screen, and its close button is always in view. Today it takes more than half. [Picture](pictures/v-notice.png) |

## Only for a student whose plan has high contrast (inclusion turns it on too)

| | What changes |
| --- | --- |
| 7 (O) | In dark mode, buttons and boxes get near-white edges. Today they get black edges on a dark page, which are harder to see than with no support at all. [Picture](pictures/o-high-contrast-dark.png) |
| 8 (S) | In My Math Path, the question is dark on light all over. Today it is white boxes on a black card. [Picture](pictures/k-path-high-contrast.png) |

## Only for someone using a keyboard or a screen reader

A person using a mouse sees no difference, except the dot in 10.

| | What changes |
| --- | --- |
| 9 (B) | In "Choose a question", the arrow keys look through the list and Enter opens the question. Today one arrow press leaves the question you are on. A small note under the list says "Press Enter to go". |
| 10 (G) | Live Challenge: a screen reader says when ten seconds are left, the result, and that the challenge is over. The pulsing dot by the player count stops after three beats. |
| 11 (H) | After a Test is submitted, after References closes and after "Next step", the keyboard goes to the right place. Today it is lost. |
| 12 (T) | On a phone, a screen reader is given the assignment's name as the page's heading. Today there is none. |
| 13 (W) | When a teacher uses the keyboard to press "Assign to class" in the Library, the keyboard goes to that lesson's dates and classes, and on Cancel it goes back beside the lesson or to the Assignments heading. Today it is lost both times. On a phone, Cancel also brings the page back to the lesson, with a mouse too. [Picture](pictures/w-assign-from-library.png) |

## Two that go with a yes already given

| | What changes |
| --- | --- |
| 14 (N) | Your yes to larger text (Q347) covered the screens. Each new record of larger text would also be marked as the new kind, so that reports can tell it from older ones. No screen changes and no old record changes. |
| 15 (Q) | "Decluttered interface" (Q191) hides the points on a question and on Home, as you chose. As built, it hides them on every other student screen too, because one bar draws them all. |

## Already answered, so not asked again

- Larger text itself (M): Q347. It had to wait for a clean full run and a finished audit, and now has both.
- Where the keyboard goes after a worked example (P): Q183.
- The three sentences on older records (R): Q184, and Q221 for high contrast.
- Opening all of these except 13 as pull requests: Q220. **Merging was still to be asked. M's merge has its yes in Q347; P, Q and R need theirs with this list.**

## Size of the first page load

Inside the ceilings already accepted (Q227, Q256, Q390), so there is nothing to ask. Bytes as written, over main `df50a21a8`:

| | Sign-in | A student's Home | A teacher's Home |
| --- | --- | --- | --- |
| Lines 1 to 5, 8 to 12, with P | 455 | 1,758 | 1,758 |
| Lines 6, 7, 14, 15, with M and R | 611 | 1,750 | 1,750 |
| Line 13 | 0 | 0 | 0 |
| All, with pull request 928 | 1,502 | 3,958 | 4,798 |
| Ceiling | 1,520 | 3,983 | 4,824 |

Longer notes and more pictures, by letter: [`delivery.md`](delivery.md).
