/*
 * WHERE THE PUBLIC PAGES MEET THE APP (docs/handoffs/lanes/public-pages.md).
 *
 * Privacy, Terms and Contact open at their own addresses without signing in.
 * This file is the only thing the first load knows about them, and only while
 * the build's switch is on (globalThis.__PUBLIC_PAGES__,
 * src/platform/publicPages/publicPagesSwitch.js):
 *
 *   main.jsx          draws <PublicPageSlot> in place of the app at one of
 *                     the three addresses (publicPagePaths.js says which);
 *   LoginScreen.jsx   draws the three links under the sign-in form;
 *   BuildStamp.jsx    draws the three links above the build stamp.
 *
 * TO LEAVE NOTHING BEHIND WITH THE SWITCH OFF
 * (tests/platform/publicPagesFold.test.mjs holds each):
 *   - the page itself (its words and its styles) is fetched on demand, and
 *     the lazy() that fetches it sits in the consequent of a switch test;
 *   - every top-level statement here is a declaration with nothing to run;
 *   - the only static import is react, which the first load already has;
 *   - only main.jsx imports this file. The sign-in page and the footer take
 *     the addresses from publicPagePaths.js, which imports nothing: a file
 *     that imports react and is shared with a later-loaded file leaves a bare
 *     import behind in that file even when nothing of it is used (tried).
 *
 * No JSX, so node can import this file in a test.
 */
import { Suspense, createElement, lazy } from 'react';

const PublicPage = globalThis.__PUBLIC_PAGES__ ? lazy(() => import('./PublicPage.jsx')) : null;

/** The page at this address, fetched on demand. */
export function PublicPageSlot({ page }) {
  return createElement(
    Suspense,
    { fallback: createElement('main', { style: { padding: 24 } }, 'Opening MathMaster…') },
    createElement(PublicPage, { page }),
  );
}
