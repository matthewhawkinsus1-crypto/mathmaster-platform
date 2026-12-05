/*
 * A laid-out question figure (questionFigure.js layoutQuestionFigure) as SVG
 * markup. One serializer for every place a figure is drawn — the student's
 * screen (QuestionFigure.jsx), the printed worksheet
 * (assignmentWorksheetVisuals.js) and the tests — so they cannot drift.
 *
 * Lines and text are drawn in currentColor, the text colour of whatever
 * holds the figure: the page's dark text on paper and in the light theme, the
 * theme's text colour in the dark one. Every authored string is
 * escaped; nothing here is ever read as markup.
 */
import { FIGURE_STROKE_WIDTH } from './questionFigure.js';

const escapeXml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const n = (value) => String(Math.round(Number(value) * 100) / 100);
const pointsAttr = (points) => points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');

const STROKE = `stroke="currentColor" stroke-width="${FIGURE_STROKE_WIDTH}" stroke-linejoin="round" stroke-linecap="round"`;

const textMarkup = (item) => {
  // Centered on (x, y): the baseline sits about a third of the size below the middle.
  const baseline = item.y + item.fontSize * 0.35;
  const spans = item.runs.map((run) => (
    run.italic
      ? `<tspan font-style="italic" font-family="'Times New Roman', Times, serif" font-size="${n(item.fontSize * 1.12)}">${escapeXml(run.text)}</tspan>`
      : `<tspan>${escapeXml(run.text)}</tspan>`
  )).join('');
  const style = item.role === 'note' ? ' font-style="italic"' : '';
  return `<text x="${n(item.x)}" y="${n(baseline)}" text-anchor="middle" font-size="${n(item.fontSize)}" fill="currentColor" stroke="none"${style} data-figure-part="${escapeXml(item.role)}">${spans}</text>`;
};

const itemMarkup = (item) => {
  switch (item.kind) {
    case 'polygon': return `<polygon points="${pointsAttr(item.points)}" fill="none" ${STROKE} data-figure-part="${item.role}"/>`;
    case 'polyline': return `<polyline points="${pointsAttr(item.points)}" fill="none" ${STROKE} data-figure-part="${item.role}"/>`;
    case 'line': return `<line x1="${n(item.x1)}" y1="${n(item.y1)}" x2="${n(item.x2)}" y2="${n(item.y2)}" ${STROKE} data-figure-part="${item.role}"/>`;
    case 'path': return `<path d="${escapeXml(item.d)}" fill="none" stroke="currentColor" stroke-width="1.2" data-figure-part="${item.role}"/>`;
    case 'circle': return `<circle cx="${n(item.cx)}" cy="${n(item.cy)}" r="${n(item.r)}" fill="none" ${STROKE} data-figure-part="${item.role}"/>`;
    case 'dot': return `<circle cx="${n(item.cx)}" cy="${n(item.cy)}" r="${n(item.r)}" fill="currentColor" stroke="none" data-figure-part="${item.role}"/>`;
    case 'arrow': {
      const [x, y] = item.at;
      const [dx, dy] = item.direction;
      const back = [x - dx * 9, y - dy * 9];
      const side = [-dy * 4, dx * 4];
      return `<polygon points="${pointsAttr([[x, y], [back[0] + side[0], back[1] + side[1]], [back[0] - side[0], back[1] - side[1]]])}" fill="currentColor" stroke="none" data-figure-part="${item.role}"/>`;
    }
    case 'text': return textMarkup(item);
    default: return '';
  }
};

/** The drawing inside the svg element: lines first, then text over them. */
export const figureSvgBody = (layout) => {
  if (!layout) return '';
  const shapes = layout.items.filter((item) => item.kind !== 'text').map(itemMarkup);
  const texts = layout.items.filter((item) => item.kind === 'text').map(itemMarkup);
  return [...shapes, ...texts].join('');
};

/**
 * A whole svg element: role="img", named by the figure's accessible
 * description, sized at its natural width and scaling down to its column.
 */
export const figureSvgMarkup = (layout, { label = '' } = {}) => {
  if (!layout) return '';
  const name = label || layout.description;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.width} ${layout.height}" width="${layout.width}" height="${layout.height}" role="img" aria-label="${escapeXml(name)}" font-family="Arial, Helvetica, sans-serif" style="display:block;width:100%;max-width:${layout.width}px;height:auto;margin:0 auto" data-question-figure="${escapeXml(layout.type)}" data-mm-drawing=""><title>${escapeXml(name)}</title>${figureSvgBody(layout)}</svg>`;
};
