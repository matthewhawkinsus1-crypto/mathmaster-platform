/*
 * GRAPHS OF INEQUALITIES IN X AND Y, SOLVED A SECOND WAY (slice A5 of docs/plans/2026-12-22-built-in-ai-design.md; used by
 * lessonAnswerCheck.mjs). It shares no code with the systems workspace or its marking.
 *
 *   halfPlane       "2x − y < 4" as a line, solid or dashed, and the side to shade. null when it is not a straight line in x and y.
 *   regionOf        where all of them overlap: empty, bounded or unbounded, and its corners.
 *   wrongAbout      what a hint, a step or a written answer says about the graph that is not so, and whether all of it was read.
 *
 * Pure.
 */
import { linearRow, plainRelation } from './lessonSecondWay.mjs';
import { evaluate } from './algebra/safeMath.mjs';

const near = (a, b, slack = 1e-7) => Math.abs(a - b) <= slack * Math.max(1, Math.abs(a), Math.abs(b));

/** ax + by < c or ax + by ≤ c, with a² + b² = 1, whichever way it was written. A line (=) keeps `line: true`. */
export const halfPlane = (relation) => {
  const parts = plainRelation(relation).split(/(<=|>=|=|<|>)/);
  if (parts.length !== 3) return null;
  const row = linearRow(parts[0], parts[2], ['x', 'y']);
  const size = row ? Math.hypot(row[0], row[1]) : 0;
  if (size < 1e-9) return null;
  const scale = parts[1][0] === '>' ? -size : size;
  const [a, b, c] = row.map((value) => value / scale);
  if (parts[1] === '=') return { a, b, c, line: true };
  // Above a rising line is also to its left. `side` is the usual word, and every word in `sides` is true.
  const sides = [...(Math.abs(b) < 1e-9 ? [] : [b > 0 ? 'below' : 'above']), ...(Math.abs(a) < 1e-9 ? [] : [a > 0 ? 'left' : 'right'])];
  return { a, b, c, strict: parts[1].length === 1, style: parts[1].length === 1 ? 'dashed' : 'solid', side: sides[0], sides };
};
const sameLine = (one, other) => [1, -1].some((sign) => near(one.a, sign * other.a) && near(one.b, sign * other.b) && near(one.c, sign * other.c));
export const sameHalfPlane = (one, other) => near(one.a, other.a) && near(one.b, other.b) && near(one.c, other.c) && one.strict === other.strict;

const offset = ({ a, b, c }, [x, y]) => a * x + b * y - c;
const isOn = (plane, point) => Math.abs(offset(plane, point)) <= 1e-6 * Math.max(1, ...point.map(Math.abs));
/** Is the point a solution of this one inequality? */
export const holdsAt = (plane, point) => (isOn(plane, point) ? !plane.strict : offset(plane, point) < 0);

const FAR = 1e5;
/** { kind: 'empty' | 'bounded' | 'unbounded', corners: [{ x, y, included }], inside: [x, y] | null }, or { reason }. */
export const regionOf = (planes) => {
  const crossings = planes.flatMap((one, index) => planes.slice(index + 1).map((other) => {
    const turn = one.a * other.b - other.a * one.b;
    if (Math.abs(turn) < 1e-9) return null;
    return [(one.c * other.b - other.c * one.b) / turn, (one.a * other.c - other.a * one.c) / turn].map((value) => (Math.abs(value) < 1e-9 ? 0 : value));
  })).filter(Boolean);
  if (crossings.flat().some((value) => Math.abs(value) > FAR / 10)) return { reason: 'two of its lines cross too far away' };
  // A very large square, cut by one line after another. What still reaches its edge goes on for ever.
  let shape = [[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]];
  for (const plane of planes) {
    shape = shape.flatMap((point, index) => {
      const next = shape[(index + 1) % shape.length];
      const [here, there] = [offset(plane, point), offset(plane, next)];
      const crossing = (here < 0 && there > 0) || (here > 0 && there < 0) ? [point.map((value, at) => value + (next[at] - value) * (here / (here - there)))] : [];
      return [...(here <= 0 ? [point] : []), ...crossing];
    });
  }
  const area = Math.abs(shape.reduce((sum, [x, y], index) => { const [p, q] = shape[(index + 1) % shape.length]; return sum + x * q - p * y; }, 0)) / 2;
  if (area < 1e-3) {
    // Nothing at all, or a line or a point that is hard to call. Moving every boundary out a little tells them apart.
    const loose = planes.map((plane) => ({ ...plane, c: plane.c + 1e-6 }));
    const touching = planes.flatMap((one, index) => planes.slice(index + 1).filter((other) => near(one.a, -other.a) && near(one.b, -other.b) && loose[index].c + other.c >= 0 && near(one.c, -other.c, 1e-5)));
    return touching.length || shape.length ? { reason: 'its shaded parts meet in a line or a point only' } : { kind: 'empty', corners: [], inside: null };
  }
  const isFar = ([x, y]) => Math.max(Math.abs(x), Math.abs(y)) >= FAR * 0.999;
  // Corners again from the lines themselves: the cutting above is good enough to find them, not to state them.
  const corners = [];
  crossings.forEach((point) => {
    if (!planes.every((plane) => isOn(plane, point) || offset(plane, point) < 0)) return;
    if (corners.some((corner) => near(corner.x, point[0]) && near(corner.y, point[1]))) return;
    corners.push({ x: point[0], y: point[1], included: planes.every((plane) => holdsAt(plane, point)) });
  });
  const middle = [0, 1].map((at) => shape.reduce((sum, point) => sum + point[at], 0) / shape.length);
  return { kind: shape.some(isFar) ? 'unbounded' : 'bounded', corners, inside: middle };
};

/* ------------------------------------------------- what the words say about the graph */

const NUMBER = String.raw`-?\d+(?:\.\d+)?(?:\/\d+)?`;
const POINT = new RegExp(String.raw`\(\s*(${NUMBER})\s*,\s*(${NUMBER})\s*\)`, 'g');
export const pointsIn = (words) => [...plainRelation(words).matchAll(POINT)].map(([, x, y]) => [x, y].map((value) => evaluate(value)));
// A side of a relation as it stands in a sentence: numbers, x, y and signs, with nothing that is a word.
const SIDE = String.raw`(?=[-+*/^().\s]*[\dxy])(?:[-+*/^().\d\s]|(?<![A-Za-z])[xy](?![A-Za-z])|(?<=\d)[xy](?![A-Za-z]))+`;
const WORKS = String.raw`(?:works?\b|satisf(?:y|ies)\b|makes? (?:it|them|both|the inequality|each inequality|both inequalities) true)`;
const TOKEN = new RegExp([
  String.raw`(?<axis>\bcross(?:es)? [xy] = 0 at (?:${NUMBER}|¶)|\by-intercept is (?:at )?¶)`, String.raw`(?<nth>\b(?:first|second|third)(?= (?:line|inequality|boundary)))`,
  String.raw`(?<leftOut>\bline (?:is|are) (?:not (?:included|part of|a solution|in the)|left out)|\bpoints on the line are (?:not|left out))`, String.raw`(?<included>\bline (?:is|are) (?:also )?(?:included|part of|in the solution)|\bpoints on the line are (?:also )?(?:included|solutions))`,
  String.raw`(?<fails>\b(?:does not|doesn['’]t|do not|cannot) ${WORKS}|\bfails\b(?! the)|\bmakes? (?:it|the inequality) false)`, String.raw`(?<works>\b${WORKS}(?! (?:neither|only|one|the (?:first|second|third)|if)))`,
  String.raw`(?<relation>${SIDE}(?:<=|>=|=|<|>)${SIDE})`, '(?<symbol><=|>=|<|>)', String.raw`(?<style>\b(?:solid|dashed)\b)`, String.raw`(?<side>\b(?:above|below)\b|\bto (?:the|its) (?:left|right)\b|\bshaded? (?:left|right)\b|\b(?:left|right) (?:side|half)\b)`,
  String.raw`(?<all>\b(?:both|all|every|each|two|three)\b(?! points))`, String.raw`(?<shade>\bshad\w*)`, String.raw`(?<unbounded>\bunbounded\b)`, String.raw`(?<bounded>\bbounded\b|\bclosed in\b)`,
  String.raw`(?<none>\bno solutions?\b)`, String.raw`(?<meet>\bcorners?\b|\bmeets?\b|\bintersects?\b|\bcross(?:es)?(?= at))`, String.raw`(?<plot>\bplot\b|\bthrough\b)`, String.raw`(?<notSolution>\b(?:not (?:a solution|in the (?:overlap|region))))`,
  String.raw`(?<solution>\b(?:is|are) (?:a solution|in the (?:overlap|region))\b)`, String.raw`(?<outside>\b(?:without|away from|not (?:hold|contain|have)) ¶)`, String.raw`(?<holding>\b(?:with|containing|contains|holds?|holding|has|includes|including) ¶)`, '(?<point>¶)',
  String.raw`(?<slope>\bslope (?:is|of|=) ${NUMBER})`, String.raw`(?<intercept>\by-intercept (?:is|of|=) ${NUMBER})`,
].join('|'), 'gi');
/** The relation without a bracket that has lost its other half: "(y > 2x + 1, dashed)" is cut at its comma. */
const wholeBrackets = (found) => {
  let words = found.replace(/^[\s)]+|[\s(]+$/g, '');
  const extra = () => [...words].reduce((sum, one) => sum + (one === '(' ? 1 : one === ')' ? -1 : 0), 0);
  while (words.startsWith('(') && extra() > 0) words = words.slice(1).trim();
  while (words.endsWith(')') && extra() < 0) words = words.slice(0, -1).trim();
  if (/^\([^()]*(?:\([^()]*\)[^()]*)*\)$/.test(words)) words = words.slice(1, -1);
  return words;
};
/** What may stand between "solid" and its own line: "solid y = 2", "the dashed line is y = 2x". */
const STYLE_OF = /^\s*(?:(?:boundary|line|is|for|at)\s*)*:?\s*$/i;
/** What may stand between a side and its own line: "above y = 2", "to the left of x = 3", "below the dashed line y = 2x". */
const SIDE_OF = /^\s*(?:of\b\s*)?(?:(?:the|its|a)\b\s*)?(?:(?:solid|dashed|boundary)\b\s*)*(?:line\b\s*)?$/i;
const NOT_THIS = /(?:\b(?:not|no|never|instead of|rather than)|n['’]t)\s+(?:(?:use|draw|be|make|shade[ds]?|is|a|an|the|it|line)\s+)*(?:solid|dashed|above|below|left|right|bounded|unbounded|closed)\b/i;
/** Words in a written answer that say nothing about the graph by themselves. */
const FILLER = /\b(?:the|a|an|line|lines|and|with|region|is|are|boundary|half-plane|half-planes|overlap|written)\b|[\s.,:;()→]/gi;

/**
 * { wrong, sure, whole }. `wrong` is the first thing said that is not so, or null; `sure` is false when it may only be something this
 * cannot read. `whole` is true only when every word was read and held against the graph, and the words give all of it: each line by
 * its inequality or by its style and side; or "no solution"; or a closed region by its corners. A written answer must pass that.
 * A hint need not: it asks questions and teaches rules.
 */
export const wrongAbout = (words, planes, region, testPoint = null) => {
  let wrong = null;
  let sure = false;
  let whole = true;
  const given = planes.map(() => new Set());
  const give = (about, what) => planes.forEach((plane, index) => { if (about.includes(plane)) given[index].add(what); });
  const cornersSaid = new Set();
  let regionSaid = '';
  const fail = (what, certain = true) => { if (!wrong) sure = certain; wrong ||= what.replace(/<=/g, '≤').replace(/>=/g, '≥'); };
  const only = planes.length === 1 ? planes : null;
  // Points come out first: their comma and brackets would cut the sentence.
  const points = [];
  const text = plainRelation(String(words).replace(/\$|\\[()[\]]/g, ' ')).replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1/$2)').replace(/\b(?:underneath|under|beneath)\b/gi, 'below').replace(/\bover the line\b/gi, 'above the line')
    .replace(/\b([xy]) is (less|greater) than( or equal to)? (?=[-\dxy(])/gi, (_, name, way, equal) => `${name} ${way.toLowerCase() === 'less' ? '<' : '>'}${equal ? '=' : ''} `).replace(/\bthe x-axis\b/gi, 'y = 0').replace(/\bthe y-axis\b/gi, 'x = 0').replace(POINT, (_, x, y) => { points.push([evaluate(x), evaluate(y)]); return ' ¶ '; }).replace(/ {2,}/g, ' ');
  let nextPoint = 0;
  for (const sentence of text.split(/[.;!](?=\s|$)|(?<=\?)|\n/)) {
    const skipped = (sentence.match(/¶/g) || []).length;
    // A question, a choice, and a rule with an "if" say nothing about this graph.
    if (/\?|\bsolid or dashed\b|\bdashed or solid\b|\b(?:if|otherwise|only when)\b/i.test(sentence)) { nextPoint += skipped; whole = false; continue; }
    // "Solid for ≤ or ≥, dashed for < or >" is the rule itself.
    for (const [, style, symbol] of sentence.matchAll(/\b(solid|dashed) (?:for|means|with) (<=|>=|<|>)/gi)) if ((symbol.length === 2) !== (style.toLowerCase() === 'solid')) fail(`"${sentence.trim()}"`);
    const line = sentence.replace(/\b(?:solid|dashed) (?:for|means|with) (?:<=|>=|<|>)(?: or (?:<=|>=|<|>))?/gi, ' ');
    let about = only;
    let shading = false;
    let meeting = false;
    let plotting = false;
    let last = null;
    const before = {};
    const say = (certain) => fail(`"${sentence.replace(/\s*¶\s*/g, ' … ').trim()}"`, certain);
    // "Do not use a dashed line", "above, not below": what is said is the opposite of the word.
    if (NOT_THIS.test(line)) { say(false); nextPoint += skipped; whole = false; continue; }
    const tokens = [...line.matchAll(TOKEN)];
    const bare = !line.includes('¶') && !line.replace(TOKEN, ' ').replace(FILLER, ' ').replace(/\b(?:so|it|then)\b/gi, ' ').trim();
    tokens.forEach(({ groups, 0: found, index }, at) => {
      const next = tokens.slice(at + 1).find((token) => token.groups.relation && /[xy]/i.test(token[0]));
      if (groups.relation) {
        if (!/[xy]/i.test(found)) {
          const [left, sign, right] = found.split(/(<=|>=|=|<|>)/);
          const said = /^\s*(?:,\s*)?(?:which )?(?:is |gives )?(?:a )?(true|false)\b/i.exec(line.slice(index + found.length))?.[1];
          try {
            const [a, b] = [left, right].map((side) => evaluate(side));
            const holds = { '=': near(a, b), '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[sign];
            if (said && holds !== (said.toLowerCase() === 'true')) say();
          } catch { /* Arithmetic cut short by a word. Nothing is claimed about it. */ }
          whole = false;
          return;
        }
        const plane = halfPlane(wholeBrackets(found));
        const value = /^\s*[xy]\s*=\s*0\s*$/.test(found); // "y when x = 0" is where to look, unless an axis is a boundary.
        const mine = plane && planes.filter((one) => (plane.line ? sameLine(plane, one) : sameHalfPlane(plane, one)));
        if (!mine?.length) { whole = false; if (!value) { say(planes.length === 1 && Boolean(plane) && !plane.line); about = null; } return; }
        // "Shade above y = −2": the side stands before its line.
        const { side, style } = before;
        if (side && SIDE_OF.test(line.slice(side.end, index))) { if (mine.every((one) => !one.sides.includes(side.said))) say(); else give(mine, 'side'); }
        if (style && STYLE_OF.test(line.slice(style.end, index))) { if (mine.every((one) => one.style !== style.said)) say(); else give(mine, 'style'); }
        if (!plane.line) give(mine, 'all');
        about = mine;
        return;
      }
      if (groups.symbol) { about = [{ style: found.length === 2 ? 'solid' : 'dashed', sides: [found[0] === '>' ? 'above' : 'below'], symbol: true }]; return; }
      if (groups.all) { about = planes; return; }
      if (groups.nth) { const mine = planes[['first', 'second', 'third'].indexOf(found.split(' ')[0].toLowerCase())]; whole = false; if (mine) about = [mine]; return; }
      if (groups.leftOut || groups.included) {
        whole = false;
        if (about && about.every((one) => (one.style === 'solid') !== Boolean(groups.included))) say();
        return;
      }
      if (groups.axis) {
        whole = false;
        const upright = /x = 0|y-intercept/i.test(found);
        const at = found.endsWith('¶') ? points[nextPoint] : null;
        if (at) { nextPoint += 1; last = { point: at }; }
        const value = at ? null : evaluate(new RegExp(`${NUMBER}$`).exec(found)[0]);
        if (!(about?.[0]?.symbol ? planes : about || planes).some((one) => isOn(one, at || (upright ? [0, value] : [value, 0])))) say();
        return;
      }
      if (groups.works || groups.fails) {
        whole = false;
        if (last?.point && planes.every((plane) => holdsAt(plane, last.point)) !== Boolean(groups.works)) say();
        return;
      }
      if (groups.style) {
        before.style = { said: found.toLowerCase(), end: index + found.length };
        if (next && STYLE_OF.test(line.slice(before.style.end, next.index))) return;
        if (!about) { whole = false; return; }
        if (about.some((one) => one.style !== found.toLowerCase())) { if (about === planes || about.length === 1) say(); else whole = false; } else give(about, 'style');
        return;
      }
      if (groups.shade) { shading = true; return; }
      if (groups.side) {
        const side = /left|right|above|below/i.exec(found)[0].toLowerCase();
        before.side = { said: side, end: index + found.length };
        if (next && SIDE_OF.test(line.slice(before.side.end, next.index))) return;
        if (tokens[at + 1]?.groups.all && SIDE_OF.test(line.slice(before.side.end, tokens[at + 1].index))) about = planes;
        const said = shading || /shad/i.test(found) || /(?:solid|dashed)[\s,]*$/i.test(line.slice(0, index)) || whole || bare;
        if (!said || !about) { whole = false; return; }
        // "≥ shades above" is a rule for y alone. It says nothing of left and right.
        if (about[0]?.symbol && /left|right/.test(side)) { whole = false; return; }
        if (about.some((one) => !one.sides.includes(side))) say(); else give(about, 'side');
        return;
      }
      if (groups.unbounded) { if (region.kind !== 'unbounded') say(); regionSaid = 'unbounded'; return; }
      if (groups.bounded) { if (region.kind !== 'bounded') say(); regionSaid = 'bounded'; return; }
      if (groups.none) { if (region.kind !== 'empty') say(); regionSaid = 'empty'; return; }
      if (groups.meet) { meeting = true; plotting = false; return; }
      if (groups.plot) { plotting = true; meeting = false; return; }
      if (groups.point) {
        const point = points[nextPoint];
        nextPoint += 1;
        last = { point };
        if (meeting) { const corner = region.corners.findIndex(({ x, y }) => near(x, point[0]) && near(y, point[1])); if (corner >= 0) cornersSaid.add(corner); if (corner < 0 && planes.filter((plane) => isOn(plane, point)).length < 2) say(); return; }
        if (plotting && about && !about[0].symbol) { if (!about.some((plane) => isOn(plane, point))) say(); return; }
        whole = false;
        return;
      }
      if (groups.holding || groups.outside) {
        const point = points[nextPoint];
        nextPoint += 1;
        last = { point };
        // The side to shade holds the point only when the point is a solution.
        if (shading && (about?.[0]?.symbol ? planes : about || planes).every((plane) => holdsAt(plane, point)) !== Boolean(groups.holding)) say();
        whole = false;
        return;
      }
      if (groups.slope || groups.intercept) {
        const number = evaluate(new RegExp(`${NUMBER}$`).exec(found)[0]);
        if (!planes.some(({ a, b, c }) => Math.abs(b) > 1e-9 && near(groups.slope ? -a / b : c / b, number))) say();
        whole = false;
        return;
      }
      const point = last?.point || testPoint;
      if (!point) { whole = false; return; }
      if (planes.every((plane) => holdsAt(plane, point)) !== Boolean(groups.solution)) say();
    });
    if (line.replace(TOKEN, ' ').replace(FILLER, '')) whole = false;
  }
  const allGiven = given.every((said) => said.has('all') || (said.has('style') && said.has('side')));
  const isAll = allGiven || (region.kind === 'empty' && regionSaid === 'empty') || (regionSaid === 'bounded' && cornersSaid.size === region.corners.length);
  return { wrong, sure, whole: whole && isAll };
};
