/*
 * QUESTIONS ASKED IN WORDS, WORKED FROM THE WORDS.
 *
 * Each rule matches the WHOLE of a question it understands, from its first word
 * to its last, takes the numbers a student reads, and works the answer. A
 * question with one more sentence, or one word that could change what is asked,
 * does not match and is left alone: a rule never guesses. None reads the
 * question's generator, its key or its solution.
 *
 *   workedAnswer(prompt) -> { rule, answer } | null
 *
 * An answer is one of
 *   { number }           with { percent: true } when "35" and "35%" both say it
 *   { point: [x, y] }
 *   { line: [m, b] }     any spelling of y = mx + b
 *   { expression }       any spelling of the same expression
 *   { equation }         the same relation between the letters
 * Pure.
 */

const N = '(-?\\d+(?:\\.\\d+)?(?:/\\d+)?)';
const U = '(?: ?(?:cubic |square )?(?:units?|cm|m|inch(?:es)?|in|feet|ft|meters?|metres?|centimet(?:er|re)s?))?';
const value = (text) => { const [top, bottom] = String(text).split('/').map(Number); return bottom === undefined ? top : top / bottom; };

/** The prompt as plain words: no dollar signs round mathematics, `\frac{3}{4}` as 3/4, one space between words. */
export const plainPrompt = (prompt) => String(prompt ?? '')
  .replace(/\\\$/g, '')
  .replace(/\$/g, '')
  .replace(/\\left|\\right|\\displaystyle/g, '')
  .replace(/\\[dt]?frac\{\s*(-?\d+)\s*\}\{\s*(\d+)\s*\}/g, '$1/$2')
  .replace(/\^\{?\\circ\}?|°/g, ' degrees')
  .replace(/\\%/g, '%')
  .replace(/\\pi(?![A-Za-z])|π/g, 'pi')
  .replace(/\\(?:times|cdot)(?![A-Za-z])|[×·]/g, '*')
  .replace(/\\div(?![A-Za-z])|÷/g, '/')
  .replace(/\\(?:le|leq)(?![A-Za-z])|≤/g, '<=').replace(/\\(?:ge|geq)(?![A-Za-z])|≥/g, '>=')
  .replace(/\\(?:approx)(?![A-Za-z])|≈/g, '~')
  .replace(/[−–]/g, '-')
  .replace(/(\d)\{?,\}?(?=\d{3}(?!\d))/g, '$1')
  .replace(/(?<![A-Za-z])([a-z])\s*([-+])\s*(?=\d)/g, '$1$2')
  .replace(/\s+/g, ' ')
  .trim();

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const number = (result, extra = {}) => (Number.isFinite(result) ? { number: result, ...extra } : null);
/** "x+3", "x-3", "x" -> 3, -3, 0: what is added to x inside a bracket. */
const added = (text) => (text ? Number(text.replace(/\s/g, '')) : 0);
const coefficient = (text) => (text === '' || text === '+' || text === undefined ? 1 : text === '-' ? -1 : value(text));
const signedNumber = (text) => (text ? value(text.replace(/\s/g, '')) : 0);
const C = '(-?\\d*(?:\\.\\d+)?|-?\\d+/\\d+)'; // a coefficient, blank for 1
const PLUS = '\\s*([-+]\\s*\\d+(?:\\.\\d+)?)?'; // "+ 7", "- 7" or nothing
const P = `\\(\\s*${N}\\s*,\\s*${N}\\s*\\)`;
const LINE = `y\\s*=\\s*(?:${C}x)?${PLUS}`;

const rules = [];
const rule = (name, pattern, work) => rules.push({ name, pattern: new RegExp(`^${pattern}$`, 'i'), work });
const n = (work, extra) => (...parts) => number(work(...parts.map(value)), extra);

/* ---------------------------------------------------------------- numbers */
rule('opposite', `(?:What is|Find) the opposite of ${N}\\s*[?.]`, n((a) => -a));
rule('absolute value', `What is the absolute value of ${N}\\s*\\?`, n(Math.abs));
rule('farther from zero', `Which number is farther from zero: ${N} or ${N}\\?`, (a, b) => (near(Math.abs(value(a)), Math.abs(value(b))) ? null : number(Math.abs(value(a)) > Math.abs(value(b)) ? value(a) : value(b))));
rule('percent as decimal', `(?:Write ${N}% as a decimal\\.|What decimal has the same value as ${N}%\\?|Which decimal is equivalent to ${N}%\\?)`, (a, b, c) => number(value(a ?? b ?? c) / 100));
rule('fraction as percent', `(?:Express|Write|What is) ${N} as a percent[?.]`, (a) => number(value(a) * 100, { percent: true }));
rule('part as percent', `(?:A strip is divided into ${N} equal sections and ${N} sections are shaded\\. What percent of the strip is shaded\\?)`, (all, part) => number((100 * value(part)) / value(all), { percent: true }));
rule('percent of a number', `(?:What is|Find) ${N}% of ${N}[?.]`, n((p, a) => (p * a) / 100));
rule('whole from a percent', `${N} is ${N}% of what (?:whole|number)\\?`, n((a, p) => (100 * a) / p));
rule('rounding', `A whole number is ${N}\\. What is this number rounded to the nearest (ten|hundred|thousand)\\?`, (a, place) => { const unit = { ten: 10, hundred: 100, thousand: 1000 }[place.toLowerCase()]; return number(Math.floor(value(a) / unit + 0.5) * unit); });
rule('nested percent change', `A (?:price|quantity|value) of ${N} is increased by ${N}% and then the new price is decreased by ${N}%\\. What is the final price\\?`, n((a, up, down) => a * (1 + up / 100) * (1 - down / 100)));
rule('before an increase', `A quantity increases by ${N}% to a new value of ${N}\\. What was the original value\\?`, n((p, a) => a / (1 + p / 100)));
rule('percent change of a percent', `A reported percentage increases from ${N}% to ${N}%\\. By what percent did the reported percentage increase\\?`, (a, b) => number((100 * (value(b) - value(a))) / value(a), { percent: true }));
rule('discount then tax', `A ${N} item is discounted ${N}%, then taxed ${N}% on the sale price\\. What is the final price\\?`, n((a, off, tax) => a * (1 - off / 100) * (1 + tax / 100)));
rule('discount', `A ${N} item is on sale for ${N}% off\\. How much is the discount\\?`, n((a, p) => (a * p) / 100));
rule('years of simple interest', `A ${N} dollar loan at ${N}% simple interest costs ${N} dollars in interest\\. How many years was it held\\?`, n((a, r, i) => (100 * i) / (a * r)));
rule('simple interest', `.*?put ${N} into an account paying ${N}% simple interest a year\\. How much interest is earned in ${N} years\\?`, n((a, r, t) => (a * r * t) / 100));
rule('sample percent', `(?:In a random sample, ${N} of ${N} respondents choose option A\\. Estimate the population percent choosing A\\.)`, (a, b) => number((100 * value(a)) / value(b), { percent: true }));
rule('people from a percent', `In a survey of ${N} people, ${N}% selected one response\\. How many people selected that response\\?`, n((a, p) => (a * p) / 100));
rule('early share', `Of an order of ${N} \\w+(?: \\w+)?, ${N}% arrived early\\. How many arrived early\\?`, n((a, p) => (a * p) / 100));
rule('better of two offers', `An? [\\w ]+ costs ${N}\\. (?:One|One \\w+(?: \\w+)*) (?:shop |parts counter |supply depot )?takes ${N}% off(?:,| and) another takes ${N} off\\. How much (?:cheaper is the better offer|better is the stronger offer)\\?`, n((a, p, off) => Math.abs((a * p) / 100 - off)));
rule('more tax at the higher rate', `.*?earning ${N} pays ${N}% income tax in one bracket and ${N}% in another\\. How much more tax is paid at the higher rate\\?`, n((a, p, q) => (a * Math.abs(p - q)) / 100));
rule('balance after interest', `A card balance of ${N} is charged ${N}% interest for the month, then a payment of ${N} is made\\. What is owed\\?`, n((a, p, paid) => a * (1 + p / 100) - paid));
rule('average with x', `The average of the ${N} numbers ([-\\d., ]+?),? and x is ${N}\\. What is the value of x\\?`, (count, list, mean) => { const known = list.split(',').map((entry) => entry.trim()).filter(Boolean).map(Number); return known.length === value(count) - 1 ? number(value(mean) * value(count) - known.reduce((sum, entry) => sum + entry, 0)) : null; });
rule('IQR', `A data set has first quartile Q_1\\s*=\\s*${N} and third quartile Q_3\\s*=\\s*${N}\\. Find the IQR\\.`, n((a, b) => b - a));
rule('complement', `The complement of event A has probability ${N}\\. Find P\\(A\\)\\.`, n((a) => 1 - a));
rule('move on the number line', `Start at ${N} on a number line and move by ${N}\\. Where do you land\\?`, n((a, b) => a + b));
rule('move left or right', `Start at ${N} on a number line and move ${N} units (left|right)\\. Where do you land\\?`, (a, b, way) => number(value(a) + (way.toLowerCase() === 'left' ? -1 : 1) * value(b)));
rule('counters', `A pile holds ${N} positive counters and ${N} negative counters\\. What is the value of the pile\\?`, n((a, b) => a - b));

/* ---------------------------------------------------------------- measure */
rule('parallelogram', `A parallelogram can be rearranged into a rectangle with base ${N} and height ${N}\\. What is its area\\?`, n((b, h) => b * h));
rule('trapezoid', `Find the area of a trapezoid with bases ${N} and ${N} and height ${N}\\.`, n((a, b, h) => ((a + b) * h) / 2));
rule('triangle', `A triangle has base ${N}${U} and (?:perpendicular )?height ${N}${U}\\. What is (?:the|its) area(?: of the triangle)?(?:, in square \\w+)?\\?`, n((b, h) => (b * h) / 2));
rule('L shape', `An L-shaped figure can be split into rectangles ${N} by ${N} and ${N} by ${N} with no overlap\\. Find its area\\.`, n((a, b, c, d) => a * b + c * d));
rule('rectangle and triangle', `A composite figure is a ${N} by ${N} rectangle plus a triangle with base ${N} and height ${N} that does not overlap\\. Find total area\\.`, n((a, b, c, d) => a * b + (c * d) / 2));
rule('cut sheet', `A rectangular sheet is ${N} units by ${N} units\\. A rectangular piece ${N} units by ${N} units is removed\\. What is the area of the remaining sheet\\?`, n((a, b, c, d) => a * b - c * d));
rule('box volume', `A rectangular (?:prism|box) has length ${N}${U}, width ${N}${U},? and height ${N}${U}\\. What is (?:its volume|the volume[\\w ]*?)(?:, in cubic \\w+)?\\?`, n((a, b, c) => a * b * c));
rule('box surface', `A closed rectangular box has length ${N}${U}, width ${N}${U},? and height ${N}${U}\\. What is the surface area, in square \\w+, of the box\\?`, n((a, b, c) => 2 * (a * b + a * c + b * c)));
rule('box height', `A storage box has a rectangular base with area ${N} square units and volume ${N} cubic units\\. What is the height of the box\\?`, n((b, v) => v / b));
rule('cylinder from its base', `A cylinder has base area ${N} square units and height ${N} units\\. Find its volume\\.`, n((b, h) => b * h));
rule('pyramid from its base', `A triangular base has area ${N} and the pyramid height is ${N}\\. Find the triangular pyramid volume\\.`, n((b, h) => (b * h) / 3));
rule('prism surface', `A triangular prism has two triangular bases each of area ${N} and three rectangular lateral faces with areas ${N}, ${N},(?: and)? ${N}\\. Find total surface area\\.`, n((b, x, y, z) => 2 * b + x + y + z));
rule('missing face', `A rectangular prism has total surface area ${N}\\. Five faces total ${N} square units\\. What is the missing face area\\?`, n((all, five) => all - five));
rule('circumference with 3.14', `Use pi\\s*~\\s*3\\.14\\. Find the circumference of a circle with (radius|diameter) ${N}\\.`, (kind, a) => number(3.14 * value(a) * (kind.toLowerCase() === 'radius' ? 2 : 1)));
rule('circle area with 3.14', `Use pi\\s*~\\s*3\\.14 to approximate the area of a model circle with radius ${N}\\.`, n((r) => 3.14 * r * r));
rule('sphere with 3.14', `Use pi\\s*~\\s*3\\.14\\. A sphere has radius ${N}\\. Approximate its volume using V\\s*=\\s*4pi ?r\\^3/3\\.`, n((r) => (4 * 3.14 * r ** 3) / 3));
rule('diameter with 22/7', `A circle has circumference ${N} when pi is approximated by 22/7\\. Find the diameter\\.`, n((c) => (c * 7) / 22));
rule('circle area in pi', `A circle has radius ${N}${U}\\. Which expression gives its area\\?`, n((r) => Math.PI * r * r));
rule('circumference in pi', `A circular track has radius ${N}${U}\\. Which value is its circumference(?:, in meters)?\\?`, n((r) => 2 * Math.PI * r));
rule('frame', `A right triangular frame has perpendicular sides measuring ${N}${U} and ${N}${U}\\. What is the perimeter of the frame(?:, in \\w+)?\\?`, n((a, b) => a + b + Math.hypot(a, b)));
rule('similar areas', `Two similar triangles have corresponding side lengths ${N} and ${N}\\. If the smaller triangle has area ${N}, what is the area of the larger triangle\\?`, n((a, b, area) => area * (Math.max(a, b) / Math.min(a, b)) ** 2));
rule('similar side', `Two triangles are similar\\. The smaller triangle has perimeter ${N}${U}, and the larger triangle has perimeter ${N}${U}\\. A side of the smaller triangle is ${N}${U}\\. What is the length of the corresponding side of the larger triangle\\?`, n((p, q, s) => (s * q) / p));
rule('rectangle on a grid', `An axis-aligned rectangle has opposite vertices ${P} and ${P}\\. What is the (perimeter|area) of the rectangle\\?`, (a, b, c, d, kind) => { const [w, h] = [Math.abs(value(c) - value(a)), Math.abs(value(d) - value(b))]; return number(kind.toLowerCase() === 'area' ? w * h : 2 * (w + h)); });
rule('triangle on a grid', `Triangle ABC has vertices A${P}, B${P},(?: and)? C${P}\\. What is the area of triangle ABC\\?`, n((a, b, c, d, e, f) => Math.abs((c - a) * (f - b) - (e - a) * (d - b)) / 2));
rule('third angle', `A triangle has angle measures ${N} degrees, ${N} degrees, and x degrees\\. What is the value of x\\?`, n((a, b) => 180 - a - b));
rule('angles in a ratio', `Two angles of a triangle are in the ratio ${N} to ${N} and the third is ${N} degrees\\. What is the larger of the two\\?`, n((a, b, c) => ((180 - c) * Math.max(a, b)) / (a + b)));
rule('vertical angles', `Two lines intersect\\. A pair of vertical angles have measures ${N} degrees and \\(x\\s*\\+\\s*${N}\\) degrees\\. What is x\\?`, n((a, b) => a - b));

/* ---------------------------------------------------------------- lines */
const lineOf = (m, b) => [m === undefined && b !== undefined ? 0 : coefficient(m), signedNumber(b)];
rule('slope of a standard line', `(?:What is the slope of ${C}x\\s*([-+]\\s*\\d*)y\\s*=\\s*${N}\\?|The line is written in standard form ${C}x\\s*([-+]\\s*\\d*)y\\s*=\\s*${N}\\. Determine its slope without graphing it\\.)`, (a, b, c, d, e) => number(-coefficient(a ?? d) / coefficient((b ?? e).replace(/\s/g, ''))));
rule('across the horizontal axis', `Where does ${C}x\\s*([-+]\\s*\\d*)y\\s*=\\s*${N} cross the (horizontal|vertical) axis\\?`, (a, b, c, axis) => (axis.toLowerCase() === 'horizontal' ? { point: [value(c) / coefficient(a), 0] } : { point: [0, value(c) / coefficient(b.replace(/\s/g, ''))] }));
rule('line through a point with a slope', `A line has slope ${N} and passes through ${P}\\. Which equation represents the line\\?`, (m, x, y) => ({ line: [value(m), value(y) - value(m) * value(x)] }));
rule('line through two points', `Which line passes through ${P} and ${P}\\?`, (a, b, c, d) => { const m = (value(d) - value(b)) / (value(c) - value(a)); return { line: [m, value(b) - m * value(a)] }; });
rule('m plus b', `A line passes through ${P} and ${P}\\. The line can be written as y\\s*=\\s*mx\\+b\\. What is the value of m\\s*\\+\\s*b\\?`, n((a, b, c, d) => { const m = (d - b) / (c - a); return m + b - m * a; }));
rule('parallel line', `(?:Write the equation of the line parallel to ${LINE} that passes through ${P}\\.|Line \\\\ell is given by ${LINE}\\. Line k passes through ${P} and is parallel to line \\\\ell\\. Which equation represents line k\\?)`, (m, b, x, y, m2, b2, x2, y2) => { const slope = lineOf(m ?? m2, b ?? b2)[0]; return { line: [slope, value(y ?? y2) - slope * value(x ?? x2)] }; });
rule('parallel to a line through points', `A reference line passes through ${P} and ${P}\\. Write the equation of the line parallel to it that passes through ${P}\\.`, (a, b, c, d, x, y) => { const m = (value(d) - value(b)) / (value(c) - value(a)); return { line: [m, value(y) - m * value(x)] }; });
rule('perpendicular line', `Which line passes through ${P} and is perpendicular to y\\s*=\\s*${C}x${PLUS}\\?`, (x, y, m) => { const slope = -1 / coefficient(m); return { line: [slope, value(y) - slope * value(x)] }; });
rule('perpendicular to a standard line', `The line ${C}x\\s*([-+]\\s*\\d*)y\\s*=\\s*${N} has slope ${N}\\. Write the equation of the perpendicular line through ${P} in slope-intercept form\\.`, (a, b, c, told, x, y) => { const slope = coefficient(b.replace(/\s/g, '')) / coefficient(a); return { line: [slope, value(y) - slope * value(x)] }; });
rule('slope from a point and b', `A line is y\\s*=\\s*mx${PLUS} and passes through ${P}\\. Find the slope m\\.`, (b, x, y) => number((value(y) - signedNumber(b)) / value(x)));
rule('b from the x-intercept', `The line y\\s*=\\s*${C}x\\+b has x-intercept ${P}\\. What is the value of b\\?`, (m, x) => number(-coefficient(m) * value(x)));
rule('predict on a trend line', `A trend line is ${LINE}\\. Predict y when x\\s*=\\s*${N}\\.`, (m, b, x) => { const [slope, start] = lineOf(m, b); return number(slope * value(x) + start); });
rule('predict from two points', `A fitted linear model predicts y\\s*=\\s*${N} when x\\s*=\\s*${N} and y\\s*=\\s*${N} when x\\s*=\\s*${N}\\. What value does the model predict when x\\s*=\\s*${N}\\?`, n((y1, x1, y2, x2, x) => y1 + ((y2 - y1) / (x2 - x1)) * (x - x1)));
rule('slope from a change', `A table of values for points on a line shows that, as x increases from ${N} to ${N}, y changes from ${N} to ${N}\\. What is the slope of the line\\?`, n((x1, x2, y1, y2) => (y2 - y1) / (x2 - x1)));
rule('constant of proportionality', `A proportional graph contains the point ${P} and the origin\\. Find the constant of proportionality\\.`, n((x, y) => y / x));
rule('where two lines meet', `The graphs of ${LINE} and ${LINE} intersect at exactly one point\\. What is the (x|y)-coordinate of that point\\?`, (m1, b1, m2, b2, which) => { const [[a, b], [c, d]] = [lineOf(m1, b1), lineOf(m2, b2)]; const x = (d - b) / (a - c); return number(which.toLowerCase() === 'x' ? x : a * x + b); });
rule('third line through the crossing', `Two lines cross at ${P}, and a third line y\\s*=\\s*${C}x\\+c passes through the same point\\. What is c\\?`, (x, y, m) => number(value(y) - coefficient(m) * value(x)));
rule('residual', `A line of best fit predicts y\\s*=\\s*${N} at x\\s*=\\s*${N}, but an outlying observed point has y\\s*=\\s*${N}\\. If residual is defined as observed minus predicted, what is the residual for this point\\?`, n((predicted, x, seen) => seen - predicted));
rule('intercepts to an equation', `A line has x-intercept ${P} and y-intercept ${P}\\. Which equation represents the line\\?`, (a, zero, other, b) => (value(zero) === 0 && value(other) === 0 ? { line: [-value(b) / value(a), value(b)] } : null));

/* ---------------------------------------------------------------- parabolas and other functions */
const VERTEX = `${C}\\(\\s*x${PLUS}\\s*\\)\\^\\{?2\\}?${PLUS}`;
rule('vertex', `(?:What is|Find) the vertex of (?:the parabola )?(?:y|f\\(x\\))\\s*=\\s*${VERTEX}[?.]`, (a, h, k) => ({ point: [-signedNumber(h), signedNumber(k)] }));
rule('vertex as a pair', `Which ordered pair is the vertex of y\\s*=\\s*${VERTEX}\\?`, (a, h, k) => ({ point: [-signedNumber(h), signedNumber(k)] }));
rule('vertex of a shift', `The vertex of y\\s*=\\s*x\\^2 is \\(0,\\s*0\\)\\. What is the vertex of y\\s*=\\s*${VERTEX}\\?`, (a, h, k) => ({ point: [-signedNumber(h), signedNumber(k)] }));
rule('largest or least value', `The function f\\(x\\)\\s*=\\s*${VERTEX} has a (?:maximum|minimum) value\\. What is the (?:maximum|minimum) value\\?`, (a, h, k) => number(signedNumber(k)));
rule('b from the axis', `The parabola y\\s*=\\s*${C}x\\^2\\s*\\+\\s*bx${PLUS} has axis of symmetry x\\s*=\\s*${N}\\. What is b\\?`, (a, c, axis) => number(-2 * coefficient(a) * value(axis)));
rule('y-intercept of a product', `A quadratic function is f\\(x\\)\\s*=\\s*${C}\\(x${PLUS}\\)\\(x${PLUS}\\)\\. What is the y-coordinate of its y-intercept\\?`, (a, p, q) => number(coefficient(a) * signedNumber(p) * signedNumber(q)));
rule('b from two zeros', `A monic quadratic has zeros ${N} and ${N}\\. If it is written as x\\^2\\s*\\+\\s*bx\\s*\\+\\s*c, what is the value of (b|c)\\?`, (p, q, which) => number(which.toLowerCase() === 'b' ? -(value(p) + value(q)) : value(p) * value(q)));
rule('b plus c from two zeros', `The quadratic y\\s*=\\s*x\\^2\\s*\\+\\s*bx\\s*\\+\\s*c has zeros ${N} and ${N}\\. What is b\\s*\\+\\s*c\\?`, n((p, q) => p * q - p - q));
rule('other zero from the sum', `The sum of the zeros of a monic quadratic is ${N}\\. One zero is ${N}\\. Find the other zero\\.`, n((sum, one) => sum - one));
rule('vertex and a point', `A quadratic function has vertex ${P} and passes through ${P}\\. Which equation defines the function\\?`, (h, k, x, y) => ({ expression: `${(value(y) - value(k)) / (value(x) - value(h)) ** 2}(x-(${h}))^2+(${k})` }));
rule('x where f is zero', `For the linear function f\\(x\\)\\s*=\\s*${C}x${PLUS}, what value of x satisfies f\\(x\\)\\s*=\\s*0\\?`, (m, b) => number(-signedNumber(b) / coefficient(m)));
rule('input from an output', `For ([fghr])\\(x\\)\\s*=\\s*${C}x${PLUS}, the value of \\1\\(x\\) is ${N}\\. What input x produces this output\\?`, (name, m, b, out) => number((value(out) - signedNumber(b)) / coefficient(m)));
rule('exponent from an output', `For ([fghr])\\(x\\)\\s*=\\s*${C}\\(${N}\\)\\^x, the value of \\1\\(x\\) is ${N}\\. What is x\\?`, (name, a, b, out) => number(Math.round(1e9 * (Math.log(value(out) / coefficient(a)) / Math.log(value(b)))) / 1e9));
rule('start of an exponential', `A quantity follows the model Q\\(t\\)\\s*=\\s*a\\(${N}\\)\\^t\\. If Q\\(${N}\\)\\s*=\\s*${N}, what is the initial value a\\?`, n((b, t, q) => q / b ** t));
rule('slope of a function', `The linear function f\\(x\\)\\s*=\\s*kx${PLUS} satisfies f\\(${N}\\)\\s*=\\s*${N}\\. What is the value of k\\?`, (b, x, y) => number((value(y) - signedNumber(b)) / value(x)));
rule('growth factor', `An exponential function satisfies f\\(0\\)\\s*=\\s*${N} and f\\(2\\)\\s*=\\s*${N}\\. If f\\(x\\)\\s*=\\s*${C}b\\^x and b>0, what is the value of b\\?`, n((a, c) => Math.sqrt(c / a)));
rule('width of a range', `For f\\(x\\)\\s*=\\s*${C}x${PLUS} on ${N}\\s*<=\\s*x\\s*<=\\s*${N}, how wide is the range\\?`, (m, b, from, to) => number(Math.abs(coefficient(m)) * (value(to) - value(from))));
rule('composition', `Let f\\(x\\)\\s*=\\s*${C}x${PLUS} and g\\(x\\)\\s*=\\s*${C}x${PLUS}\\. What is f\\(g\\(${N}\\)\\)\\?`, (a, b, c, d, x) => number(coefficient(a) * (coefficient(c) * value(x) + signedNumber(d)) + signedNumber(b)));

/* ---------------------------------------------------------------- find the letter */
rule('k under a root', `The equation \\\\sqrt\\{x\\+k\\}\\s*=\\s*${N} has solution x\\s*=\\s*${N}\\. What is the value of k\\?`, n((r, x) => r * r - x));
rule('k over a sum', `The equation \\\\[dt]?frac\\{k\\}\\{\\s*x${PLUS}\\s*\\}\\s*=\\s*${N} has solution x\\s*=\\s*${N}\\. What is the value of k\\?`, (b, r, x) => number(value(r) * (value(x) + signedNumber(b))));
rule('middle coefficient of a product', `The product \\(${C}x${PLUS}\\)\\(${C}x${PLUS}\\) is ${C}x\\^2\\s*\\+\\s*kx${PLUS}\\. What is the value of k\\?`, (a, b, c, d) => number(coefficient(a) * signedNumber(d) + signedNumber(b) * coefficient(c)));
rule('difference of squares', `${C}x\\^2-k\\s*=\\s*\\(${C}x-${N}\\)\\(${C}x\\+${N}\\)\\. What is the value of k\\?`, (a, b, c, d, e) => (near(value(c), value(e)) ? number(value(c) * value(e)) : null));
rule('k that keeps one line', `The equations ${C}x\\s*\\+\\s*(\\d*)y\\s*=\\s*${N} and ${C}x\\s*\\+\\s*(\\d*)y\\s*=\\s*k represent the same line\\. What is the value of k\\?`, (a, b, c, d) => number((value(c) * coefficient(d)) / coefficient(a)));
rule('sum of like terms', `For all values of x, \\(${C}x${PLUS}\\)\\s*\\+\\s*\\(${C}x${PLUS}\\)\\s*=\\s*kx${PLUS}\\. What is the value of k\\?`, (a, b, c, d) => number(coefficient(a) + coefficient(c)));
rule('coefficient in a chained variation', `If y\\s*=\\s*${C}x, which expression gives x\\?`, (m) => ({ expression: `y/(${coefficient(m)})` }));
rule('a from a proportional point', `The point ${P} lies on the line y\\s*=\\s*\\(a${PLUS}\\)x, which represents a proportional relationship\\. What is the value of a\\?`, (x, y, b) => number(value(y) / value(x) - signedNumber(b)));
rule('p in a vertical line', `The equation ${C}x\\s*\\+\\s*\\(p${PLUS}\\)y\\s*=\\s*${N} represents a vertical line, where p is a constant\\. What is the value of p\\?`, (a, b) => number(-signedNumber(b)));
rule('p for a parallel', `The line ${C}x\\s*([-+]\\s*\\d*)y\\s*=\\s*${N} is parallel to the line ${C}x\\+py\\s*=\\s*${N}, where p is a constant\\. What is the value of p\\?`, (a, b, c, d) => number((coefficient(b.replace(/\s/g, '')) * coefficient(d)) / coefficient(a)));
rule('p for a perpendicular', `The lines ${C}x\\s*([-+]\\s*\\d*)y\\s*=\\s*${N} and px\\s*([-+]\\s*\\d*)y\\s*=\\s*${N} are perpendicular, where p is a constant\\. What is the value of p\\?`, (a, b, c, d) => number((-coefficient(b.replace(/\s/g, '')) * coefficient(d.replace(/\s/g, ''))) / coefficient(a)));
rule('remainder in plain sight', `When P\\(x\\)\\s*=\\s*\\(x${PLUS}\\)\\(.*\\)\\s*([-+]\\s*\\d+) is divided by x${PLUS}, what is the remainder\\?`, (a, r, b) => (added(a) === added(b) ? number(signedNumber(r)) : null));

/* ---------------------------------------------------------------- stories */
rule('two machines', `One machine fills ${N} crates an hour and another fills ${N}\\. How many more does the first fill in ${N} hours\\?`, n((a, b, t) => (a - b) * t));
rule('share the work', `A team of ${N} would finish a job in ${N} hours\\. After ${N} hours, ${N} more people join\\. How many more hours does it take\\?`, n((p, t, done, more) => (p * (t - done)) / (p + more)));
rule('one payment out', `Opening at ${N}, an account received ${N} and paid out once, finishing on ${N}\\. How large was the payment out\\?`, n((a, b, c) => a + b - c));
rule('monthly saving', `A family wants to save ${N} dollars in ${N} years before college, with equal monthly deposits and no interest\\. What monthly deposit is required\\?`, n((a, y) => a / (12 * y)));
rule('changes in turn', `A reading of ${N} degrees fell ${N} degrees overnight and rose ${N} degrees by noon\\. What is it at noon\\?`, n((a, b, c) => a - b + c));
rule('equal steps', `A line runs from ${N} to ${N} in ${N} equal steps\\. What value sits one step above ${N}\\?`, n((a, b, steps, from) => from + (b - a) / steps));

export const workedAnswer = (prompt) => {
  const text = plainPrompt(prompt);
  for (const { name, pattern, work } of rules) {
    const match = pattern.exec(text);
    if (!match) continue;
    const answer = work(...match.slice(1));
    return answer ? { rule: name, answer } : null;
  }
  return null;
};
export const WORD_RULES = rules.map((entry) => entry.name);

/**
 * "What is the value of k?" of a question that has no k in it. The letter asked
 * for must be somewhere in what the student reads.
 */
export const missingLetter = (question) => {
  const prompt = String(question?.prompt ?? '');
  const asked = /\bWhat is the (?:value|least possible value|greatest possible value) of \$?([a-z])\$?\s*\?\s*$/.exec(prompt);
  if (!asked) return null;
  const before = prompt.slice(0, asked.index).replace(/\\[A-Za-z]+/g, ' ');
  const shown = `${before} ${JSON.stringify([question.stimulus ?? '', question.context ?? '', question.graph ?? '', question.points ?? '']).replace(/"[^"]*":/g, ' ')}`;
  // In mathematics a letter stands beside digits and signs: 3k, (k-2), kx.
  const inMath = [...shown.matchAll(/\$([^$]*)\$/g)].some((match) => match[1].includes(asked[1])) || new RegExp(`(?:^|[^A-Za-z])[A-Za-z]?${asked[1]}[A-Za-z]?(?![A-Za-z])`).test(shown);
  return inMath ? null : asked[1];
};
