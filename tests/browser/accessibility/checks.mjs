/*
 * What the accessibility sweep reads on one screen (sweep.mjs).
 *
 *   runAxe        axe-core over the scene, with the failing element's HTML and
 *                 axe's own failure summary kept for the report. Two passes:
 *                 the WCAG 2.0 / 2.1 A and AA rules (what the ratchet counts),
 *                 and axe's "best-practice" rules (heading order, landmarks),
 *                 which are advice and not WCAG failures.
 *   readStructure what automation of rules misses but a script can still read:
 *                 the page's language and title, its heading outline and
 *                 landmarks, whether every math box, graph and picture has a
 *                 text alternative, which regions announce changes, any timer,
 *                 and any dialog (named, modal, holding focus).
 *
 * Both run in the page and change nothing on it.
 */
import { AXE_PATH } from '../accessibilityAudit.mjs';
import { stableTarget, WCAG_TAGS } from '../../../scripts/lib/accessibilityRatchet.mjs';

const asList = (value) => (value == null ? [] : (Array.isArray(value) ? value : [value]));

/** 'wcag143' -> '1.4.3', 'wcag2411' -> '2.4.11'. */
export const criterionOfTag = (tag) => {
  const match = /^wcag(\d)(\d)(\d{1,2})$/.exec(tag);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : null;
};

const shape = (entries) => entries.map((entry) => ({
  rule: entry.id,
  impact: entry.impact || null,
  help: entry.help,
  helpUrl: entry.helpUrl,
  criteria: [...new Set(entry.tags.map(criterionOfTag).filter(Boolean))],
  nodes: entry.nodes.map((node) => ({
    target: stableTarget(node.target),
    html: String(node.html || '').replace(/\s+/g, ' ').slice(0, 300),
    summary: String(node.failureSummary || '').replace(/\s+/g, ' ').slice(0, 400),
  })),
}));

// Rules about the page as a whole. The sweep leaves them out on a standalone harness page (one question mounted in a
// test page): its <html>, its title and its landmarks are the test page's own.
export const PAGE_LEVEL_RULES = ['html-has-lang', 'html-lang-valid', 'document-title', 'bypass', 'landmark-one-main', 'page-has-heading-one', 'region', 'meta-viewport'];

export const runAxe = async (page, { include = null, exclude = null, pageLevel = true } = {}) => {
  const hasAxe = await page.evaluate(() => typeof window.axe?.run === 'function');
  if (!hasAxe) await page.addScriptTag({ path: AXE_PATH });
  const run = (tags, resultTypes) => page.evaluate(async ({ tags: values, inc, exc, types }) => {
    const context = { include: inc.length ? inc.map((selector) => [selector]) : [['html']] };
    if (exc.length) context.exclude = exc.map((selector) => [selector]);
    const result = await window.axe.run(context, { runOnly: { type: 'tag', values }, resultTypes: types, elementRef: false });
    const pick = (list) => list.map((entry) => ({
      id: entry.id, impact: entry.impact, help: entry.help, helpUrl: entry.helpUrl, tags: entry.tags,
      nodes: entry.nodes.map((node) => ({ target: node.target, html: node.html, failureSummary: node.failureSummary })),
    }));
    return { version: result.testEngine?.version || null, violations: pick(result.violations), incomplete: pick(result.incomplete), passes: result.passes.length };
  }, { tags, inc: asList(include), exc: asList(exclude), types: resultTypes });
  const wcag = await run([...WCAG_TAGS], ['violations', 'incomplete', 'passes']);
  const advice = await run(['best-practice'], ['violations']);
  const kept = (entries) => (pageLevel ? entries : entries.filter((entry) => !PAGE_LEVEL_RULES.includes(entry.id)));
  wcag.violations = kept(wcag.violations);
  advice.violations = kept(advice.violations);
  return {
    axeVersion: wcag.version,
    violations: shape(wcag.violations),
    needsReview: shape(wcag.incomplete).map((entry) => ({ rule: entry.rule, help: entry.help, criteria: entry.criteria, nodes: entry.nodes.length, example: entry.nodes[0]?.target || null })),
    rulesPassed: wcag.passes,
    advice: shape(advice.violations),
  };
};

/* eslint-disable no-undef */
const STRUCTURE = ({ rootSelector }) => {
  const root = (rootSelector && document.querySelector(rootSelector)) || document.body;
  const drawn = (el) => {
    if (!el.checkVisibility?.({ checkVisibilityCSS: true })) return false;
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };
  const hiddenFromReader = (el) => Boolean(el.closest('[aria-hidden="true"], [inert]'));
  const text = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const labelledBy = (el) => (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map((id) => text(document.getElementById(id))).join(' ').trim();
  const describedBy = (el) => (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => text(document.getElementById(id))).join(' ').trim();
  const nameOf = (el) => (el.getAttribute('aria-label') || '').trim() || labelledBy(el) || text(el.querySelector(':scope > title')) || (el.getAttribute('alt') || '').trim() || (el.getAttribute('title') || '').trim();
  const where = (el) => {
    const parts = [];
    for (let node = el; node && node !== document.body && parts.length < 4; node = node.parentElement) {
      const cls = typeof node.className === 'string' ? node.className.split(/\s+/).filter(Boolean)[0] : null;
      parts.unshift(`${node.localName}${node.id && !/\d{3,}|:r/.test(node.id) ? `#${node.id}` : ''}${cls ? `.${cls}` : ''}`);
    }
    return parts.join(' > ');
  };

  // Headings, in document order, as a screen reader's heading list gives them.
  const headings = [...root.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')]
    .filter((el) => drawn(el) && !hiddenFromReader(el))
    .map((el) => ({ level: Number(el.getAttribute('aria-level')) || Number(el.localName.slice(1)) || 2, text: text(el).slice(0, 60) }));
  const skipped = [];
  // A level is skipped between two headings (h1 then h3). Where the outline starts is not a skip: a dialog's own
  // first heading is rightly an h2.
  headings.forEach((heading, index) => {
    if (!index) return;
    const before = headings[index - 1];
    if (heading.level - before.level > 1) skipped.push(`h${before.level} "${before.text}" then h${heading.level} "${heading.text}"`);
  });

  // Landmarks.
  const landmarks = {
    main: [...document.querySelectorAll('main, [role="main"]')].filter(drawn).length,
    navigation: [...document.querySelectorAll('nav, [role="navigation"]')].filter(drawn).map((el) => nameOf(el) || null),
    banner: [...document.querySelectorAll('header, [role="banner"]')].filter((el) => drawn(el) && !el.closest('main, article, section, aside, nav')).length,
  };
  const firstLink = [...document.querySelectorAll('a[href], button')].find((el) => !hiddenFromReader(el));
  const skipLink = firstLink && /skip/i.test(text(firstLink)) ? text(firstLink) : null;

  // Graphics a student or teacher must be able to read without seeing them.
  // A picture inside a named control is the control's; a small unnamed one that
  // is not hidden is listed apart (most are decoration that should be hidden).
  const graphics = [];
  for (const el of root.querySelectorAll('svg, canvas, img, [role="img"], [role="application"], [role="graphics-document"]')) {
    if (!drawn(el) || hiddenFromReader(el)) continue;
    if (el.localName !== 'svg' && el.closest('svg')) continue;
    if (el.getAttribute('role') === 'presentation' || el.getAttribute('role') === 'none') continue;
    if (el.localName === 'img' && el.getAttribute('alt') === '') continue;
    const control = el.closest('button, a[href], [role="button"], [role="tab"], [role="link"], [role="radio"], [role="checkbox"], [role="menuitem"], [role="option"], label, summary');
    if (control && control !== el) continue;
    const box = el.getBoundingClientRect();
    const name = nameOf(el);
    const description = describedBy(el);
    // An svg with no role and no name is not announced as a picture; the text inside it is read as plain text.
    const innerText = el.localName === 'svg' ? text(el) : (el.localName === 'canvas' ? text(el) : '');
    graphics.push({
      kind: el.getAttribute('role') || el.localName,
      large: box.width >= 96 && box.height >= 96,
      named: Boolean(name),
      described: Boolean(description),
      innerText: Boolean(innerText),
      name: name.slice(0, 80) || null,
      where: where(el),
    });
  }

  // Math entry boxes (MathLive's <math-field>, and plain inputs) and their names.
  const fields = [];
  for (const el of root.querySelectorAll('math-field, input:not([type="hidden"]), textarea, select, [role="textbox"], [role="combobox"], [contenteditable="true"]')) {
    if (!drawn(el) || hiddenFromReader(el)) continue;
    if (el.localName !== 'math-field' && el.closest('math-field')) continue;
    const label = el.id ? text(document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) : '';
    const wrapping = text(el.closest('label'));
    const name = (el.getAttribute('aria-label') || '').trim() || labelledBy(el) || label || wrapping || (el.getAttribute('title') || '').trim();
    fields.push({ kind: el.localName === 'math-field' ? 'math-field' : (el.getAttribute('role') || el.localName), named: Boolean(name), placeholderOnly: !name && Boolean(el.getAttribute('placeholder')), where: where(el) });
  }

  // Static mathematics: MathLive draws it into a shadow root; a screen reader needs words beside it.
  const math = [...root.querySelectorAll('math-span, math-div, .ML__latex, .katex, math')].filter((el) => drawn(el) && !el.parentElement?.closest('math-span, math-div, .ML__latex, .katex, math, math-field'));
  const mathSpoken = math.filter((el) => {
    if (hiddenFromReader(el)) {
      // Hidden picture of the math: fine when words stand beside it for a screen reader.
      const holder = el.closest('[aria-hidden="true"]').parentElement;
      return Boolean(holder && [...holder.querySelectorAll('*')].some((node) => !node.closest('[aria-hidden="true"]') && text(node)));
    }
    return Boolean(nameOf(el) || el.closest('[aria-label], [aria-labelledby]'));
  }).length;

  // Regions that announce a change, timers, dialogs.
  const live = [...document.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"], [role="timer"], output')]
    .map((el) => ({ kind: el.getAttribute('role') || `aria-live=${el.getAttribute('aria-live')}` || el.localName, hasText: Boolean(text(el)), where: where(el) }));
  const timers = [...document.querySelectorAll('[role="timer"]')].filter(drawn).map((el) => ({ name: nameOf(el) || null, text: text(el).slice(0, 60) }));
  const dialogs = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open]')].filter(drawn).map((el) => ({
    name: nameOf(el) || null,
    modal: el.getAttribute('aria-modal') === 'true' || (el.localName === 'dialog' && el.matches(':modal')),
    holdsFocus: el.contains(document.activeElement),
    where: where(el),
  }));

  // Controls that show only an icon: named or not.
  const controls = [...root.querySelectorAll('button, [role="button"], a[href], summary')].filter((el) => drawn(el) && !hiddenFromReader(el));
  const visibleText = (el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"], svg, .sr-only, .visually-hidden, .mm-visually-hidden').forEach((node) => node.remove());
    return text(copy);
  };
  const iconOnly = controls.filter((el) => visibleText(el).length <= 1);
  const iconOnlyUnnamed = iconOnly.filter((el) => !nameOf(el) && !text(el));

  return {
    lang: document.documentElement.getAttribute('lang') || null,
    title: document.title || null,
    headings: { count: headings.length, h1: headings.filter((heading) => heading.level === 1).length, skipped: skipped.slice(0, 8), first: headings.slice(0, 3) },
    landmarks,
    skipLink,
    graphics: {
      large: graphics.filter((entry) => entry.large).length,
      largeWithoutText: graphics.filter((entry) => entry.large && !entry.named && !entry.described && !entry.innerText).map((entry) => `${entry.kind} at ${entry.where}`),
      largeNames: graphics.filter((entry) => entry.large && entry.named).map((entry) => entry.name).slice(0, 4),
      smallNotHidden: graphics.filter((entry) => !entry.large && !entry.named).length,
    },
    fields: {
      total: fields.length,
      mathFields: fields.filter((entry) => entry.kind === 'math-field').length,
      unnamed: fields.filter((entry) => !entry.named).map((entry) => `${entry.kind}${entry.placeholderOnly ? ' (placeholder only)' : ''} at ${entry.where}`),
    },
    math: { shown: math.length, withWords: mathSpoken },
    live,
    timers,
    dialogs,
    iconButtons: { total: iconOnly.length, unnamed: iconOnlyUnnamed.map(where).slice(0, 12) },
  };
};
/* eslint-enable no-undef */

export const readStructure = (page, { include = null } = {}) => page.evaluate(STRUCTURE, { rootSelector: asList(include)[0] || null });
