# A web link in a lesson waits for the teacher (lane: built-in AI design)

**The switch on, as a patch of its own (box a; Q915).** It needs a website release and no server or rule change. To turn it back: the constant to false, and a website release.

**It came with one switch, off, and nobody saw a change:** `LESSON_LINK_CHECK` in `src/platform/preflight/lessonLinksPreflight.js`. Turning it on changes what a teacher sees and must do before creating some lessons, so it is the owner's yes.

**Why.** The built-in AI audit of 22 December 2026 (its risk 4) found that a web link in an AI's answer can be posted to Google Classroom with no word in Pre-Flight.

**With it on.** Pre-Flight's Check step lists every web address that came with a new lesson: its title, its address as plain text (it cannot be pressed), and where it is. The lesson cannot be created until the teacher presses Keep or Remove on each one. MathMaster does not open the address or judge it.

- **Every way in is the same:** built by MathMaster AI, pasted from another tool, or read from a file. A teacher who pastes their own lesson with their own links is asked too, because nothing tells the two apart.
- **Remove** works for the Classroom links, the words of the post, and the student notes. For an address inside a question or a section, the teacher can keep it, or edit the lesson and read it in again.
- **The Honors question an AI adds** is kept beside the lesson until Create, so it is read as well. Its way out is "Remove the added Honors question", which takes out the whole question.
- **A lesson that already exists** is asked only about an address that arrives while Pre-Flight is open.
- **What counts as an address:** one with `http://`, `https://` or `//`, one that starts with `www.`, or a bare name with one of 33 common endings. An e-mail address is not one. Every entry in the Classroom link list counts, whatever it says. A bare name with a rarer ending, in ordinary words, is not found.

**How often it would ask.** The 63 lesson files in this repository hold no web address, so none of them would be stopped.

**Off,** nothing is read, and Pre-Flight is as it was.

Tests: `tests/platform/lessonLinksPreflight.test.mjs`.
