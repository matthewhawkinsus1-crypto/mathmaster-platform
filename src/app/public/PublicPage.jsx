/*
 * A PUBLIC PAGE: PRIVACY, TERMS OR CONTACT.
 *
 * Fetched on demand (publicPageSlot.js), never in a first load, and drawn in
 * place of the app, so it opens without signing in and asks nothing of the
 * account. It reads no student data. Signed out it calls no server; signed in, the
 * app's ordinary sign-in check still runs around it.
 *
 * Plain on purpose: one column of text, headings in order, real links, a skip
 * link, the page named in the title. Its colours are the theme's tokens, so
 * light, dark and forced colours follow; publicPages.css holds print.
 */
import './publicPages.css';
import { SkipToContent, useDocumentTitle } from '../../components/common/pageChrome.jsx';
import { MAIN_CONTENT_ID } from '../../components/common/skipTarget.js';
import { DRAFT_NOTICE, OWNER_BLANK, PUBLIC_PAGE_WORDS } from './publicPageWords.js';
import { publicPageIds, publicPageLabel, publicPagePath } from './publicPagePaths.js';

// The blank is drawn as its own marked run, so it cannot be read past.
const withBlanks = (text) => text.split(OWNER_BLANK).flatMap((part, index) => (index === 0
  ? [part]
  : [<strong key={index} className="mm-public__blank">{OWNER_BLANK}</strong>, part]));

// Neighbouring bullets become one list; everything else is a paragraph.
const blocksOf = (items) => items.reduce((blocks, item) => {
  const last = blocks[blocks.length - 1];
  if (item.list && last?.list) last.items.push(item);
  else blocks.push(item.list ? { list: true, items: [item] } : item);
  return blocks;
}, []);

export default function PublicPage({ page }) {
  const words = PUBLIC_PAGE_WORDS[page];
  useDocumentTitle(`${words.title} – MathMaster`);
  return (
    <div className="mm-public">
      <SkipToContent />
      <header className="mm-public__header">
        <a className="mm-public__home" href="/">MathMaster</a>
        <nav aria-label="About MathMaster">
          <ul className="mm-public__nav">
            {publicPageIds().map((id) => (
              <li key={id}>
                <a href={publicPagePath(id)} aria-current={id === page ? 'page' : undefined}>{publicPageLabel(id)}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="mm-public__main">
        <h1>{words.title}</h1>
        {words.status !== 'approved' && <p className="mm-public__draft" role="note">{DRAFT_NOTICE}</p>}
        {words.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {blocksOf(section.items).map((block) => (block.list ? (
              <ul key={block.items[0].id}>
                {block.items.map((item) => <li key={item.id} data-sentence={item.id}>{withBlanks(item.text)}</li>)}
              </ul>
            ) : (
              <p key={block.id} data-sentence={block.id}>{withBlanks(block.text)}</p>
            )))}
          </section>
        ))}
      </main>
      <footer className="mm-public__footer">
        <a href="/">Back to MathMaster</a>
      </footer>
    </div>
  );
}
