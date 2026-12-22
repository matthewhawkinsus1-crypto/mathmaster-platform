/*
 * THE ADDRESSES OF THE PUBLIC PAGES (docs/handoffs/lanes/public-pages.md).
 *
 * Privacy, Terms and Contact: their ids, addresses and link words, and which
 * of them an address names. Asked only inside a test of the build's switch
 * (globalThis.__PUBLIC_PAGES__), by main.jsx, LoginScreen.jsx, BuildStamp.jsx
 * and the page itself.
 *
 * This file imports nothing and runs nothing: every top-level statement is a
 * function. So with the switch off the build drops all of it, and no file
 * that names it keeps an import (tests/platform/publicPagesFold.test.mjs).
 */

/** The three pages, in the order their links are drawn. */
export const publicPageIds = () => ['privacy', 'terms', 'contact'];

/** The address of a page. */
export const publicPagePath = (page) => `/${page}`;

/** The words of a page's link. */
export const publicPageLabel = (page) => ({ privacy: 'Privacy', terms: 'Terms', contact: 'Contact' })[page] || '';

/**
 * Which public page an address names, or null. Only the three exact
 * addresses (a trailing slash and capitals are allowed): everything else is
 * the app's, exactly as before.
 */
export const publicPageAt = (pathname = '') => {
  const name = String(pathname || '').toLowerCase().replace(/\/+$/, '').replace(/^\//, '');
  return publicPageIds().includes(name) ? name : null;
};
