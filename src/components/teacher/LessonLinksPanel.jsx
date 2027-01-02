/*
 * THE WEB LINKS IN A LESSON THAT NOBODY HAS LOOKED AT YET.
 *
 * Drawn in Pre-Flight's Check step from what linksToReview found
 * (src/platform/preflight/lessonLinksPreflight.js). It computes nothing. The
 * address is shown as text and never as a link: this screen must not be the
 * place where an unknown page gets opened with one press.
 *
 * An answer takes its own button away, so the focus goes to the first button
 * left, and after the last answer to a line that says so. Both are Tab stops:
 * the review's dialog sends Tab from anything else back to its top.
 */
import { useEffect, useId, useRef } from 'react';
import { ADDED_HONORS_QUESTION } from '../../platform/preflight/lessonLinksPreflight.js';

const BUTTON = { minHeight: 44, padding: '8px 13px', borderRadius: 8, border: '1px solid var(--mm-border-strong, var(--mm-warning-border))', background: 'var(--mm-surface)', color: 'var(--mm-text)', fontWeight: 800, cursor: 'pointer' };

export default function LessonLinksPanel({ links = [], onKeep, onRemove, onRemoveHonorsQuestion, headingLevel = 4 }) {
  const headingId = useId();
  const answered = useRef(false);
  const place = useRef(null);
  const count = links.length;
  useEffect(() => { if (answered.current) (place.current?.querySelector('button') || place.current)?.focus(); }, [count]);
  const answer = (act) => { answered.current = true; act(); };
  if (!count) {
    if (!answered.current) return null;
    return <p ref={place} tabIndex={0} data-lesson-links-panel={0} style={{ margin: '0 0 18px', fontSize: 'calc(13 * var(--mm-px))' }}>You have looked at every web link.</p>;
  }
  const Heading = `h${headingLevel}`;
  return (
    <section ref={place} data-lesson-links-panel={links.length} aria-labelledby={headingId} style={{ marginBottom: 18, padding: 14, border: '1px solid var(--mm-warning-border)', borderRadius: 10, background: 'var(--mm-warning-bg)', color: 'var(--mm-text)', textAlign: 'left', overflowWrap: 'anywhere' }}>
      <Heading id={headingId} style={{ margin: 0, fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.4, color: 'var(--mm-warning-text)' }}>
        {links.length === 1 ? 'A web link you did not type here' : `${links.length} web links you did not type here`}
      </Heading>
      <p style={{ margin: '5px 0 8px', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.5 }}>
        {links.length === 1 ? 'It' : 'They'} came with the lesson, and students could open {links.length === 1 ? 'it' : 'them'}. MathMaster has not checked where {links.length === 1 ? 'it goes' : 'they go'}. Keep only what you know.
      </p>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
        {links.map((link) => (
          <li key={link.url} style={{ padding: 10, borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
            {link.title && <strong style={{ display: 'block' }}>{link.title}</strong>}
            <span style={{ display: 'block' }}>{link.url}</span>
            <span style={{ display: 'block', color: 'var(--mm-text-muted)' }}>Where: {link.places.join(', ')}</span>
            <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {link.removable && <button type="button" aria-label={`Remove ${link.url}`} onClick={() => answer(() => onRemove(link.url))} style={BUTTON}>Remove</button>}
              {link.places.includes(ADDED_HONORS_QUESTION) && <button type="button" aria-label={`Remove the added Honors question, which holds ${link.url}`} onClick={() => answer(onRemoveHonorsQuestion)} style={BUTTON}>Remove the added Honors question</button>}
              <button type="button" aria-label={`Keep ${link.url}`} onClick={() => answer(() => onKeep(link.url))} style={BUTTON}>Keep</button>
            </span>
            {!link.removable && link.places.some((place) => place !== ADDED_HONORS_QUESTION) && <span style={{ display: 'block', marginTop: 6 }}>To take it out, edit that part of the lesson and read it in again.</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
