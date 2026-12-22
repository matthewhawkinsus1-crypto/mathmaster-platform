import React from 'react';
import { formatBuildStamp } from '../../platform/runtime/buildInfo.js';
import { publicPageIds, publicPageLabel, publicPagePath } from '../../app/public/publicPagePaths.js';

// Which build is this device actually running?
//
// A missing button on one student's phone is either a defect or a cached
// bundle from before the fix shipped, and until this existed the only way to
// tell them apart was to deploy again and look again. One short commit id in
// the footer answers it in a screenshot.
//
// Small, grey, and at the bottom. It is for the adult debugging the problem,
// not for the student, and it must never compete with the work on the page.
export default function BuildStamp({ align = 'center', style = null }) {
  const stamp = formatBuildStamp();
  const today = (
    <p
      data-mathmaster-build={stamp.shortSha}
      title={stamp.detail}
      style={{
        margin: '26px 0 0', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-subtle)',
        textAlign: align, letterSpacing: '.03em', ...style,
      }}
    >
      {stamp.label}
    </p>
  );
  // With the public pages on, Privacy, Terms and Contact sit above the stamp,
  // each opening beside the student's work. Off (as shipped) this is `today`.
  return globalThis.__PUBLIC_PAGES__ ? (
    <>
      <nav aria-label="About MathMaster" data-mm-public-links="footer" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: align, gap: '0 18px', marginTop: 26, fontSize: 'calc(13 * var(--mm-px))' }}>
        {publicPageIds().map((page) => (
          <a key={page} href={publicPagePath(page)} target="_blank" rel="noopener" aria-label={`${publicPageLabel(page)} (opens in a new tab)`} style={{ padding: '6px 2px', color: 'var(--mm-primary-text)', fontWeight: 600, textDecoration: 'underline' }}>
            {publicPageLabel(page)}
          </a>
        ))}
      </nav>
      {today}
    </>
  ) : today;
}
