/*
 * WHAT THE ACCESSIBILITY FIXES' BROWSER CASES SHARE.
 *
 * A case (cases/*.mjs) drives the real app on synthetic data with a keyboard
 * and answers [passed, what was read]. This file opens the page, reads
 * contrast from the painted colours, and reads the accessibility tree a screen
 * reader is given (Chromium's own, not the markup).
 */
import { newSchoolContext } from '../teacherWorkflow/schoolClock.mjs';
import { SCREENS } from '../accessibilityCertification.mjs';
import { NEW_TEACHER_VIEW_SCREENS, TEACHER_SCREENS } from '../accessibilityTeacherScreens.mjs';

/* eslint-disable no-undef */
const installReaders = () => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  // Any CSS colour, as [red, green, blue, alpha], by painting it.
  const channels = (value) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = 'rgba(0,0,0,0)';
    canvas.fillStyle = value;
    canvas.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;
    return [red, green, blue, alpha / 255];
  };
  const over = (top, under) => [0, 1, 2].map((index) => top[index] * top[3] + under[index] * (1 - top[3]));
  const luminance = (colour) => colour.map((part) => part / 255)
    .map((part) => (part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4))
    .reduce((sum, part, index) => sum + part * [0.2126, 0.7152, 0.0722][index], 0);
  // The colour painted behind `node` (itself included), every see-through layer laid on the one under it.
  const behind = (node) => {
    const layers = [];
    for (let at = node; at; at = at.parentElement) {
      const fill = channels(getComputedStyle(at).backgroundColor);
      if (fill[3] > 0) layers.push(fill);
      if (fill[3] === 1) break;
    }
    return layers.reverse().reduce((under, layer) => over(layer, under), [255, 255, 255]);
  };
  const ratio = (first, second) => {
    const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
    return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
  };
  window.a11y = {
    ratio: (first, second) => ratio(channels(first).slice(0, 3), channels(second).slice(0, 3)),
    /** An element's words against what is behind them. */
    words: (element) => { const back = behind(element); return ratio(over(channels(getComputedStyle(element).color), back), back); },
    /** Its keyboard ring against what the ring is drawn on; 1 when there is no ring. */
    ring: (element) => {
      const style = getComputedStyle(element);
      if (style.outlineStyle === 'none' || !parseFloat(style.outlineWidth)) return 1;
      const back = behind(parseFloat(style.outlineOffset) < 0 ? element : element.parentElement);
      return ratio(over(channels(style.outlineColor), back), back);
    },
    /** Its edge against what is around it. */
    edge: (element) => {
      const style = getComputedStyle(element);
      if (style.borderTopStyle === 'none' || !parseFloat(style.borderTopWidth)) return 1;
      const back = behind(element.parentElement);
      return ratio(over(channels(style.borderTopColor), back), back);
    },
    /** What has the keyboard: 'body' when nothing does. */
    focused: () => {
      const at = document.activeElement;
      if (!at || at === document.body) return 'body';
      return `${at.tagName.toLowerCase()} "${(at.getAttribute('aria-label') || at.innerText || at.name || at.id || '').trim().replace(/\s+/g, ' ').slice(0, 60)}"`;
    },
  };
};
/* eslint-enable no-undef */

const LOCAL = /^((https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|data:|blob:)/;

export const createKit = ({ browser, origins }) => {
  /** One page of its own for `body`, on the school's clock; nothing but localhost is reached. */
  const withPage = async ({ width = 1366, height = 768, theme = 'light', motion = 'reduce', ...rest } = {}, body) => {
    const context = await newSchoolContext(browser, { viewport: { width, height }, colorScheme: theme, reducedMotion: motion, ...rest });
    await context.route('**/*', (route) => (LOCAL.test(route.request().url()) ? route.continue() : route.abort()));
    await context.addInitScript(installReaders);
    try { return await body(await context.newPage()); } finally { await context.close(); }
  };
  /** The certification's own scene, reached as a person reaches it. */
  const openScene = async (page, screenId, sceneId = null) => {
    const screen = [...SCREENS, ...TEACHER_SCREENS, ...NEW_TEACHER_VIEW_SCREENS].find((entry) => entry.id === screenId);
    if (screen.open) await screen.open(page, origins);
    let first = true;
    for (const scene of screen.scenes) {
      await scene.run(page, origins, { first });
      first = false;
      if ((scene.id ?? null) === sceneId) return;
    }
    throw new Error(`no scene ${screenId}/${sceneId}`);
  };
  const appUrl = (query = '') => `${origins.app}/tests/browser/teacherWorkflow/index.html?reset=1${query}`;
  const focused = (page) => page.evaluate(() => window.a11y.focused());
  /** Every node of the accessibility tree a screen reader is given: { role, name, level, invalid, description }. */
  const tree = async (page) => {
    const session = await page.context().newCDPSession(page);
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    await session.detach();
    return nodes.filter((node) => !node.ignored).map((node) => {
      const properties = Object.fromEntries((node.properties || []).map((entry) => [entry.name, entry.value?.value]));
      return { role: node.role?.value, name: (node.name?.value || '').trim(), description: (node.description?.value || '').trim(), ...properties };
    });
  };
  /**
   * What the page's live regions say from now on, in order. A region is only
   * trusted when it was already on the page, empty or not, before its words
   * changed: one that arrives with its words in it is not reliably read.
   */
  const listen = (page) => page.evaluate(() => {
    const regions = () => [...document.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]')];
    const known = new Map(regions().map((region) => [region, region.textContent.trim()]));
    window.a11yHeard = [];
    const look = () => {
      for (const region of regions()) {
        const words = region.textContent.trim().replace(/\s+/g, ' ');
        if (known.has(region) && known.get(region) !== words && words) window.a11yHeard.push(words);
        known.set(region, words);
      }
    };
    window.a11yListening?.disconnect();
    window.a11yListening = new MutationObserver(look);
    window.a11yListening.observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  const heard = (page) => page.evaluate(() => window.a11yHeard);
  return { withPage, openScene, appUrl, focused, tree, listen, heard, origins };
};
