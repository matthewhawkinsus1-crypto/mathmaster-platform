/*
 * WHAT A PLACE OF THE NEW STUDENT VIEW SAYS ABOUT ITSELF (the build's slice 6:
 * My Path, Recovery, the Test Cycle, Tests and Rewards).
 *
 * These screens stay today's screens. Two things of theirs are drawn by the
 * frame instead: the way out, and the layout of an open question. So today's
 * screen marks two of its own elements, inside a fold of the build's switch:
 *
 * - its Back button, with `placeExit(title)`. The frame's Up place then names
 *   the level above, and pressing it presses that same button, so leaving does
 *   exactly what it does today;
 * - the box around a question, with `placeQuestion(facts)`: its title, which
 *   question of how many, and today's own Previous and Next.
 *
 * Both give props to spread on the element. A mark lives as long as its
 * element is on the page. Two kept at once (a review drawn over Corrections):
 * the last one marked is the one in front.
 *
 * Read only by the new view's later files, so with the switch off nothing
 * imports this. No DOM is touched here but the press; no React.
 */
let marks = [];
let listeners = [];
let shown = { exit: null, question: null };

const last = (kind) => {
  for (let i = marks.length - 1; i >= 0; i -= 1) if (marks[i].kind === kind && marks[i].node) return marks[i];
  return null;
};

const publish = () => {
  marks = marks.filter((mark) => mark.node);
  const next = { exit: last('exit'), question: last('question') };
  const same = (a, b) => (a && b ? a.node === b.node && a.words === b.words : !a && !b);
  if (same(next.exit, shown.exit) && same(next.question, shown.question)) return;
  // Copies: an element taken again changes its mark in place, and what was shown must not change with it.
  shown = { exit: next.exit && { ...next.exit }, question: next.question && { ...next.question } };
  listeners.forEach((listener) => listener());
};

// React hands a new callback on every draw: it lets go of the element, then takes it again, in one commit. Told at the
// end of that commit, so a draw that changes nothing tells nobody.
let asked = false;
const publishSoon = () => {
  if (asked) return;
  asked = true;
  queueMicrotask(() => { asked = false; publish(); });
};

const markFor = (kind, words, facts, alsoRef = null) => {
  let mine = null;
  return (node) => {
    if (alsoRef) alsoRef.current = node;
    if (node) {
      // An element taken again keeps its place in the order: a draw of the screen behind does not bring it to the front.
      const before = marks.find((mark) => mark.was === node && mark.kind === kind);
      mine = Object.assign(before || { kind, was: node }, { node, words, facts });
      if (!before) marks = [...marks, mine];
    } else if (mine) {
      mine.node = null;
      mine = null;
    }
    publishSoon();
  };
};

/** Props for today's own Back button. `title`: what is open, for the breadcrumb. `label`: the level above, when it is not the place. */
export const placeExit = (title, label = '') => ({ ref: markFor('exit', `${label}|${title}`, { title, label }), 'data-place-exit': '' });

/** Props for the box around an open question. Null facts: no question is drawn in it now. `alsoRef`: the box's own ref, kept. */
export const placeQuestion = (facts, alsoRef = null) => (facts
  ? { ref: markFor('question', JSON.stringify([facts.title, facts.sectionLabel, facts.number, facts.count, Boolean(facts.previous), Boolean(facts.next)]), facts, alsoRef), 'data-place-question': facts.previous || facts.next ? 'steps' : 'one' }
  : null);

/** The open question's handlers as they are now: they change with every draw, and nobody is told. */
export const placeQuestionFacts = () => last('question')?.facts || null;

/** Presses today's own Back button. */
export const leavePlace = () => last('exit')?.node.click();

export const placeState = () => shown;
export const subscribePlace = (listener) => {
  listeners = [...listeners, listener];
  return () => { listeners = listeners.filter((entry) => entry !== listener); };
};
