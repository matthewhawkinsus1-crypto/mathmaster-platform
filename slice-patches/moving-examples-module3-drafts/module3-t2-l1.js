// Algebra 1, Module 3, Topic 2, Lesson 1: systems by graphing. `a` is the lesson, `h` its Honors copy.
// The words of a step: what is done and why, then both in Spanish.
const w = (say, why, decir, porque) => ({ say, why, es: { say: decir, why: porque } });
const move = (act, by, why, porque) => {
  const [en, es] = { add: [`Add ${by} to both sides.`, `Suma ${by} a los dos lados.`], subtract: [`Subtract ${by} from both sides.`, `Resta ${by} de los dos lados.`], divide: [`Divide both sides by ${by}.`, `Divide los dos lados entre ${by}.`] }[act];
  return { move: { do: act, by }, ...w(en, why, es, porque) };
};
const alone = ['Now the $x$-term is alone.', 'Ahora el término con $x$ está solo.'];
const oneSide = ['Now $x$ is on one side only.', 'Ahora $x$ está en un solo lado.'];
const found = ['Now $x$ is known.', 'Ahora se conoce $x$.'];
const line = (from, doing, gives, keeps, words) => ({ line: { ...(from ? { from } : {}), doing, gives }, keeps, ...words });
const inWords = (from, doing, gives, because, words) => ({ ...line(from, doing, gives, 'words', words), because });
// A line that is a true statement at the numbers given: the program puts these in.
const at = (values, from, doing, gives, words) => ({ ...line(from, doing, gives, 'true', words), with: values });
// Both values go into both equations.
const both = (x, y) => ({ check: { put: { x: String(x), y: String(y) } }, ...w(`Check. Put $${x}$ in for $x$ and $${y}$ in for $y$.`, 'Both equations must come out true.', `Comprueba. Pon $${x}$ en lugar de $x$ y $${y}$ en lugar de $y$.`, 'Las dos ecuaciones deben ser verdad.') });
const plane = (parts, words) => ({ plane: parts, ...words });
const bounds = (xMin, xMax, yMin, yMax) => ({ xMin, xMax, yMin, yMax });

// A number and a letter as they are written: 1 and x is x. A pair of whole numbers p and q is the fraction p/q.
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const number = (value) => {
  if (!Array.isArray(value)) return String(value);
  const [p, q] = value.map((one) => (value[1] < 0 ? -one : one) / gcd(...value));
  return q === 1 ? String(p) : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`;
};
const times = (value, name) => (value === 1 ? name : value === -1 ? `-${name}` : `${number(value)}${name}`);
const worth = (value) => (Array.isArray(value) ? value[0] / value[1] : value);
const minus = (value) => (Array.isArray(value) ? [-value[0], value[1]] : -value);
const plus = (value, name = '') => (worth(value) < 0 ? `- ${name ? times(minus(value), name) : number(minus(value))}` : `+ ${name ? times(value, name) : number(value)}`);
const straight = (m, b) => `y = ${times(m, 'x')} ${plus(b)}`;

/** Where ax + by = c meets each axis. */
const intercepts = (id, covers, { a, b, x, y }) => {
  const c = a * x; const given = `${times(a, 'x')} ${plus(b, 'y')} = ${c}`;
  return {
    id, covers,
    problem: `Where does the line $${given}$ meet each axis?`,
    es: { problem: `¿Dónde corta cada eje la recta $${given}$?` },
    start: given,
    steps: [
      at({ x }, given, `${times(a, 'x')} ${plus(b)}(0) = ${c}`, `${times(a, 'x')} = ${c}`, w('Put 0 in for $y$. On the $x$-axis the height is 0.', `Only $${times(a, 'x')}$ is left.`, 'Pon 0 en lugar de $y$. En el eje $x$ la altura es 0.', `Solo queda $${times(a, 'x')}$.`)),
      line(null, `\\frac{${times(a, 'x')}}{${a}} = \\frac{${c}}{${a}}`, `x = ${x}`, 'solutions', w(`Divide both sides by $${a}$.`, `The line meets the $x$-axis at $(${x}, 0)$.`, `Divide los dos lados entre $${a}$.`, `La recta corta el eje $x$ en $(${x}, 0)$.`)),
      at({ y }, given, `${a}(0) ${plus(b, 'y')} = ${c}`, `${times(b, 'y')} = ${c}`, w('Now put 0 in for $x$. The $y$-axis is where $x$ is 0.', `Only $${times(b, 'y')}$ is left.`, 'Ahora pon 0 en lugar de $x$. El eje $y$ es donde $x$ es 0.', `Solo queda $${times(b, 'y')}$.`)),
      line(null, `\\frac{${times(b, 'y')}}{${b}} = \\frac{${c}}{${b}}`, `y = ${y}`, 'solutions', w(`Divide both sides by $${b}$.`, `The line meets the $y$-axis at $(0, ${y})$.`, `Divide los dos lados entre $${b}$.`, `La recta corta el eje $y$ en $(0, ${y})$.`)),
    ],
    proof: 'words',
    because: `${a} times ${x} is ${c}, and ${b} times ${y} is ${c}`,
    answer: `(${x}, 0), (0, ${y})`,
  };
};

/** What a line does, from g(x) = mx + b. The words for "goes up" and "which x" are the question's own answers, so they are asked, not said. */
const features = (id, covers, { m, b }) => {
  const rule = `${times(m, 'x')} ${plus(b)}`; const [p, q] = Array.isArray(m) ? m : [m, 1];
  const zero = number([-b * q, p]); const up = p > 0;
  return {
    id, covers,
    problem: `For $g(x) = ${rule}$, find the slope and where its graph meets each axis.`,
    es: { problem: `Para $g(x) = ${rule}$, halla la pendiente y dónde corta su gráfica cada eje.` },
    functions: { g: rule },
    start: `g(x) = ${rule}`,
    steps: [
      inWords(`g(x) = ${rule}`, 'y = mx + b', [`m = ${number(m)}`, `b = ${b}`], `the number in front of x is ${number(m)}, and ${b} is added`, w('Read the slope and $b$ from the rule.', `The slope is negative when the line falls to the right. Is $${number(m)}$ above or below 0?`, 'Lee la pendiente y $b$ en la regla.', `La pendiente es negativa cuando la recta baja hacia la derecha. ¿Está $${number(m)}$ por encima o por debajo de 0?`)),
      line(`g(0)`, `${number(m)}(0) ${plus(b)}`, String(b), 'value', w('Put 0 in for $x$ to meet the $y$-axis.', `The graph meets the $y$-axis at $(0, ${b})$.`, 'Pon 0 en lugar de $x$ para hallar el corte con el eje $y$.', `La gráfica corta el eje $y$ en $(0, ${b})$.`)),
      line(`${rule} = 0`, `${times(m, 'x')} = ${-b}`, `x = ${zero}`, 'solutions', w(q === 1 ? `Set the rule equal to 0. Then divide by $${p}$.` : `Set the rule equal to 0. Multiply by ${q}, then divide by $${p}$.`, `The graph meets the $x$-axis at $(${zero}, 0)$.`, q === 1 ? `Iguala la regla a 0. Luego divide entre $${p}$.` : `Iguala la regla a 0. Multiplica por ${q} y luego divide entre $${p}$.`, `La gráfica corta el eje $x$ en $(${zero}, 0)$.`)),
      inWords([`(0, ${b})`, `(${zero}, 0)`], `m = ${number(m)}`, [`(0, ${b})`, `(${zero}, 0)`, `m = ${number(m)}`], 'the three results above, together', w('Picture the line through the two points.', 'It never stops, left or right. So ask: which $x$ does it reach? Which $y$?', 'Imagina la recta que pasa por los dos puntos.', 'Nunca termina, ni a la izquierda ni a la derecha. Pregunta: ¿a qué $x$ llega? ¿A qué $y$?')),
    ],
    proof: 'words',
    because: `the slope is ${up ? 'above' : 'below'} 0, g(0) is ${b}, and the rule is 0 at ${zero}`,
    answer: `m = ${number(m)}, (0, ${b}), (${zero}, 0)`,
    answerSays: `Slope $${number(m)}$. It meets the axes at $(0, ${b})$ and $(${zero}, 0)$.`,
    es2: `Pendiente $${number(m)}$. Corta los ejes en $(0, ${b})$ y $(${zero}, 0)$.`,
  };
};
const said = ({ es2, ...plan }) => ({ ...plan, es: { ...plan.es, answer: es2 } });

/** ax + by = c, as y = mx + b, with its intercepts and its graph. */
const everyWay = (id, covers, { a, b, x, y, box }) => {
  const c = a * x; const given = `${times(a, 'x')} ${plus(b, 'y')} = ${c}`; const slope = [-a, b]; const rule = straight(number(slope).includes('frac') ? slope : -a / b, y);
  return {
    id, covers,
    problem: `Write $${given}$ as $y = mx + b$. Then graph it from its intercepts.`,
    es: { problem: `Escribe $${given}$ como $y = mx + b$. Luego haz su gráfica con sus cortes con los ejes.` },
    start: given,
    steps: [
      line(given, `${times(b, 'y')} = ${times(-a, 'x')} ${plus(c)}`, rule, 'solutions', w(`Take the $x$-term from both sides. Then divide by $${b}$.`, `Now the slope shows: $${number(slope)}$.`, `Quita el término con $x$ de los dos lados. Luego divide entre $${b}$.`, `Ahora se ve la pendiente: $${number(slope)}$.`)),
      at({ x, y: 0 }, given, `${times(a, 'x')} ${plus(b)}(0) = ${c}`, `x = ${x}`, w('Put 0 in for $y$ in the first form.', `The $x$-intercept is $(${x}, 0)$.`, 'Pon 0 en lugar de $y$ en la primera forma.', `El corte con el eje $x$ es $(${x}, 0)$.`)),
      at({ x: 0, y }, rule, `y = ${number(slope)}(0) ${plus(y)}`, `y = ${y}`, w('Put 0 in for $x$ in the new form.', `The $y$-intercept is $(0, ${y})$. Both forms are the same line.`, 'Pon 0 en lugar de $x$ en la forma nueva.', `El corte con el eje $y$ es $(0, ${y})$. Las dos formas son la misma recta.`)),
      plane({ bounds: box, points: [[x, 0], [0, y]], on: [given, given] }, w('Plot the two intercepts.', 'Two points are enough for a line.', 'Marca los dos cortes.', 'Dos puntos bastan para una recta.')),
      plane({ lines: [given] }, w('Draw the line through them.', `Check the slope: from one point to the other it is $${number(slope)}$.`, 'Traza la recta que pasa por ellos.', `Comprueba la pendiente: de un punto al otro es $${number(slope)}$.`)),
    ],
    answer: rule,
  };
};

/** The two slopes and the two heights, with no graph. What they mean is the question's own answer, so it is asked. */
const compareLines = (id, covers, { m, b, a, d, c }) => {
  // The second line is ax + dy = c.
  const given = `${times(a, 'x')} ${plus(d, 'y')} = ${c}`; const slope = -a / d; const height = c / d; const rule = straight(slope, height);
  return {
    id, covers,
    problem: `Find the slope and the $y$-intercept of $${straight(m, b)}$ and of $${given}$.`,
    es: { problem: `Halla la pendiente y la intersección con el eje $y$ de $${straight(m, b)}$ y de $${given}$.` },
    start: [straight(m, b), given],
    steps: [
      inWords(straight(m, b), 'y = mx + b', [`m = ${m}`, `b = ${b}`], `the number in front of x is ${m}, and ${b} is added`, w('Read the first one. It is ready.', `The slope is $${m}$ and the $y$-intercept is $${b}$.`, 'Lee la primera. Ya está lista.', `La pendiente es $${m}$ y la intersección con el eje $y$ es $${b}$.`)),
      line(given, `${times(d, 'y')} = ${times(-a, 'x')} ${plus(c)}`, rule, 'solutions', w(`Solve the second for $y$. Divide every term by $${d}$.`, `Now it is ready too: the slope is $${slope}$ and the $y$-intercept is $${height}$.`, `Despeja $y$ en la segunda. Divide cada término entre $${d}$.`, `Ahora también está lista: la pendiente es $${slope}$ y la intersección con el eje $y$ es $${height}$.`)),
      inWords([straight(m, b), rule], `${m} \\overset{?}{=} ${slope}`, `${m} ${m === slope ? '=' : '\\ne'} ${slope}`, 'the two slopes, side by side', w('Compare the slopes first.', 'Ask: do lines like these have to cross?', 'Compara primero las pendientes.', 'Pregunta: ¿dos rectas así tienen que cruzarse?')),
      inWords([straight(m, b), rule], `${b} \\overset{?}{=} ${height}`, `${b} ${b === height ? '=' : '\\ne'} ${height}`, 'the two heights on the y-axis, side by side', w('Then compare the $y$-intercepts.', 'This matters most when the slopes match: is it one line, or two?', 'Luego compara las intersecciones con el eje $y$.', 'Importa más si las pendientes coinciden: ¿es una recta o son dos?')),
    ],
    proof: 'words',
    because: `${given} is ${rule}`,
    answer: `${m}, ${b}, ${slope}, ${height}`,
    answerSays: `First: slope $${m}$, $y$-intercept $${b}$. Second: slope $${slope}$, $y$-intercept $${height}$.`,
    es2: `Primera: pendiente $${m}$, intersección con el eje $y$ $${b}$. Segunda: pendiente $${slope}$, intersección con el eje $y$ $${height}$.`,
  };
};

/** Two lines drawn, and the point they share. The second can be given as ax + dy = c. */
const graphBoth = (id, covers, { m, b, k, h, x, box, given = null, over = 1 }) => {
  const [one, two] = [straight(m, b), straight(k, h)]; const y = m * x + b;
  return {
    id, covers,
    problem: `Graph $${one}$ and $${given ?? two}$. Where do they cross?`,
    es: { problem: `Haz la gráfica de $${one}$ y $${given ?? two}$. ¿Dónde se cruzan?` },
    start: [one, given ?? two],
    steps: [
      ...(given ? [line(given, `${times(over, 'y')} = ${times(k * over, 'x')} ${plus(h * over)}`, two, 'solutions', w('Solve the second equation for $y$.', 'Now its slope and its $y$-intercept show.', 'Despeja $y$ en la segunda ecuación.', 'Ahora se ven su pendiente y su intersección con el eje $y$.'))] : []),
      plane({ bounds: box, points: [[0, b]], on: [one], lines: [one] }, w(`Draw the first line. It meets the $y$-axis at $${b}$.`, 'Its slope says how much the height changes with each step to the right.', `Traza la primera recta. Corta el eje $y$ en $${b}$.`, 'Su pendiente dice cuánto cambia la altura con cada paso a la derecha.')),
      plane({ points: [[0, h]], on: [two], lines: [two] }, w(`Draw the second line. It meets the $y$-axis at $${h}$.`, 'Use its slope for the next points, as before.', `Traza la segunda recta. Corta el eje $y$ en $${h}$.`, 'Usa su pendiente para los puntos que siguen, como antes.')),
      plane({ points: [[x, y]], on: [one] }, w('Find the point that is on both lines.', `They cross at $(${x}, ${y})$.`, 'Busca el punto que está en las dos rectas.', `Se cruzan en $(${x}, ${y})$.`)),
      both(x, y),
    ],
    proof: 'words',
    because: `at x = ${x} both lines are at ${y}`,
    answer: `x = ${x}, y = ${y}`,
    answerSays: `They cross at $(${x}, ${y})$.`,
    es2: `Se cruzan en $(${x}, ${y})$.`,
  };
};

export default {
  lessons: {
    a: 'algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json',
    h: 'algebra1-module3/T2_L1_Solving_Systems_by_Graphing_Honors.json',
  },
  plans: [
    intercepts('where-a-line-meets-each-axis', ['a:m3t2l1-wu-1', 'a:m3t2l1-pr-5'], { a: 14, b: 9, x: -18, y: -28 }),
    intercepts('where-a-line-meets-each-axis-again', ['a:m3t2l1-wu-1', 'a:m3t2l1-pr-5'], { a: 3, b: 2, x: -12, y: -18 }),
    intercepts('where-a-line-meets-each-axis-once-more', ['a:m3t2l1-wu-1', 'a:m3t2l1-pr-5'], { a: 4, b: 3, x: 27, y: 36 }),
    intercepts('where-a-line-meets-each-axis-with-a-minus', ['a:m3t2l1-wu-1', 'a:m3t2l1-pr-5'], { a: 12, b: -10, x: 15, y: -18 }),
    said(features('what-a-line-does', ['a:m3t2l1-wu-3', 'h:m3t2l1h-wu-3'], { m: -7, b: 91 })),
    said(features('what-a-line-does-again', ['a:m3t2l1-wu-3', 'h:m3t2l1h-wu-3'], { m: 6, b: -78 })),
    said(features('what-a-line-does-with-a-fraction', ['h:m3t2l1h-wu-3', 'a:m3t2l1-wu-3'], { m: [7, 6], b: -15 })),
    everyWay('one-line-in-every-form', ['h:m3t2l1h-wu-1', 'h:m3t2l1h-pr-5'], { a: 7, b: 9, x: 18, y: 14, box: bounds(-3, 21, -4, 20) }),
    everyWay('one-line-in-every-form-again', ['h:m3t2l1h-wu-1', 'h:m3t2l1h-pr-5'], { a: 8, b: -5, x: 10, y: -16, box: bounds(-5, 15, -20, 4) }),
    {
      id: 'an-equation-for-a-total',
      covers: ['a:m3t2l1-cw-1', 'h:m3t2l1h-cw-1'],
      problem: 'A small bag holds 4 apples and a big one holds 9. There are 360 apples. With 45 small bags, how many big ones?',
      es: { problem: 'Una bolsa chica lleva 4 manzanas y una grande lleva 9. Hay 360 manzanas. Con 45 bolsas chicas, ¿cuántas grandes?', answer: 'Se necesitan 20 bolsas grandes.' },
      start: '4c + 9b = 360',
      steps: [
        inWords('? + ? = 360', '4c + 9b', '4c + 9b = 360', '4 apples in each of c small bags and 9 in each of b big ones make 360', w('Write the total. Use $c$ for small bags and $b$ for big ones.', 'What each bag holds multiplies how many bags there are.', 'Escribe el total. Usa $c$ para las bolsas chicas y $b$ para las grandes.', 'Lo que lleva cada bolsa multiplica el número de bolsas.')),
        at({ b: 20 }, null, '4(45) + 9b = 360', '180 + 9b = 360', w('Put 45 in for the small bags.', '45 small bags hold 180 apples.', 'Pon 45 en lugar de las bolsas chicas.', '45 bolsas chicas llevan 180 manzanas.')),
        line(null, '180 + 9b - 180 = 360 - 180', '9b = 180', 'solutions', w('Subtract 180 from both sides.', '180 apples are left for the big bags.', 'Resta 180 de los dos lados.', 'Quedan 180 manzanas para las bolsas grandes.')),
        line(null, '\\frac{9b}{9} = \\frac{180}{9}', 'b = 20', 'solutions', w('Divide both sides by 9.', 'Try another number of small bags. Does the equation still give a pair?', 'Divide los dos lados entre 9.', 'Prueba otro número de bolsas chicas. ¿La ecuación también da un par?')),
      ],
      proof: 'words',
      because: '4 times 45 is 180, and 9 times 20 is 180',
      answer: 'b = 20',
      answerSays: '20 big bags are needed.',
    },
    {
      id: 'what-an-intercept-means',
      covers: ['a:m3t2l1-cw-2', 'h:m3t2l1h-cw-2'],
      problem: 'Vans carry 8 people and buses 40. The trip has 560 people: $8v + 40b = 560$. Find both intercepts and say what they mean.',
      es: { problem: 'Una camioneta lleva 8 personas y un autobús 40. Viajan 560 personas: $8v + 40b = 560$. Halla los dos cortes con los ejes y di qué significan.', answer: '$(70, 0)$: 70 camionetas y ningún autobús. $(0, 14)$: ninguna camioneta y 14 autobuses.' },
      start: '8v + 40b = 560',
      steps: [
        at({ v: 70 }, '8v + 40b = 560', '8v + 40(0) = 560', '8v = 560', w('Put 0 in for the buses.', 'Now only the vans are left.', 'Pon 0 en lugar de los autobuses.', 'Ahora solo quedan las camionetas.')),
        line(null, '\\frac{8v}{8} = \\frac{560}{8}', 'v = 70', 'solutions', w('Divide both sides by 8.', 'The point $(70, 0)$ says: 70 vans, with no bus.', 'Divide los dos lados entre 8.', 'El punto $(70, 0)$ dice: 70 camionetas, sin autobús.')),
        at({ b: 14 }, '8v + 40b = 560', '8(0) + 40b = 560', '40b = 560', w('Now put 0 in for the vans.', 'Only the buses are left.', 'Ahora pon 0 en lugar de las camionetas.', 'Solo quedan los autobuses.')),
        line(null, '\\frac{40b}{40} = \\frac{560}{40}', 'b = 14', 'solutions', w('Divide both sides by 40.', 'The point $(0, 14)$ says: 14 buses, with no van.', 'Divide los dos lados entre 40.', 'El punto $(0, 14)$ dice: 14 autobuses, sin camioneta.')),
      ],
      proof: 'words',
      because: '8 times 70 is 560, and 40 times 14 is 560',
      answer: '(70, 0), (0, 14)',
      answerSays: '$(70, 0)$: 70 vans and no bus. $(0, 14)$: no van and 14 buses.',
    },
    {
      id: 'what-the-slope-means',
      covers: ['a:m3t2l1-cw-4', 'h:m3t2l1h-cw-4'],
      problem: 'On $8v + 40b = 560$, $v$ counts vans and $b$ buses, and $b$ is the height. What is the slope, and what does it mean?',
      es: { problem: 'En $8v + 40b = 560$, $v$ cuenta camionetas y $b$ autobuses, y $b$ es la altura. ¿Cuál es la pendiente y qué significa?', answer: 'La pendiente es $-0.2$: con 5 camionetas más, hace falta 1 autobús menos.' },
      start: '8v + 40b = 560',
      steps: [
        line(null, '40b = -8v + 560', 'b = -0.2v + 14', 'solutions', w('Solve for $b$. Divide every term by 40.', 'The number in front of $v$ is the slope: $-0.2$.', 'Despeja $b$. Divide cada término entre 40.', 'El número delante de $v$ es la pendiente: $-0.2$.')),
        line('-0.2(5)', '-\\frac{2}{10} \\cdot 5', '-1', 'value', w('See what 5 more vans do.', '5 vans carry 40 people, as many as 1 bus. So 1 bus stays home.', 'Mira qué hacen 5 camionetas más.', '5 camionetas llevan 40 personas, las mismas que 1 autobús. Así sobra 1 autobús.')),
        plane({ bounds: bounds(-10, 80, -4, 20), points: [[0, 14], [70, 0]], on: ['y = -0.2x + 14', 'y = -0.2x + 14'], lines: ['y = -0.2x + 14'] }, w('Now look at the graph. Vans go from 0 to 70.', 'The line itself goes on past both ends. The trip does not: there are never fewer than 0 vans.', 'Ahora mira la gráfica. Las camionetas van de 0 a 70.', 'La recta sigue más allá de los dos extremos. El viaje no: nunca hay menos de 0 camionetas.')),
      ],
      proof: 'words',
      because: 'b is -0.2v + 14, and -0.2 times 5 is -1',
      answer: '-0.2',
      answerSays: 'The slope is $-0.2$: with 5 more vans, 1 fewer bus is needed.',
    },
    {
      id: 'the-same-pairs-with-the-axes-traded',
      covers: ['a:m3t2l1-cw-5'],
      problem: 'Nia graphs $8v + 40b = 560$ with the buses, $b$, along the bottom and the vans, $v$, as the height. What is her slope?',
      es: { problem: 'Nia hace la gráfica de $8v + 40b = 560$ con los autobuses, $b$, abajo y las camionetas, $v$, como altura. ¿Cuál es su pendiente?', answer: 'Su pendiente es $-5$: por cada autobús más, hacen falta 5 camionetas menos.' },
      start: '8v + 40b = 560',
      steps: [
        line(null, '8v = -40b + 560', 'v = -5b + 70', 'solutions', w('Her height is $v$, so solve for $v$. Divide every term by 8.', 'The number in front of $b$ is her slope: $-5$.', 'Su altura es $v$, así que despeja $v$. Divide cada término entre 8.', 'El número delante de $b$ es su pendiente: $-5$.')),
        plane({ bounds: bounds(-4, 20, -10, 80), points: [[0, 70], [14, 0]], on: ['y = -5x + 70', 'y = -5x + 70'], lines: ['y = -5x + 70'] }, w('Look at her line. Buses are along the bottom.', 'It meets the axes at 70 vans and at 14 buses.', 'Mira su recta. Los autobuses están abajo.', 'Corta los ejes en 70 camionetas y en 14 autobuses.')),
        at({ v: 45, b: 5 }, '8v + 40b = 560', '8(45) + 40(5) \\overset{?}{=} 560', '360 + 200 = 560', w('Try one of her points: 5 buses and 45 vans.', 'Put it in the first equation. That is how to test any graph of it.', 'Prueba uno de sus puntos: 5 autobuses y 45 camionetas.', 'Ponlo en la primera ecuación. Así se prueba cualquier gráfica de ella.')),
      ],
      proof: 'words',
      because: 'v is -5b + 70',
      answer: '-5',
      answerSays: 'Her slope is $-5$: for each bus added, 5 fewer vans are needed.',
    },
    {
      id: 'a-second-fact-about-the-same-farm',
      covers: ['a:m3t2l1-cw-6', 'h:m3t2l1h-cw-5'],
      problem: 'A farm has 60 animals: ducks, $d$, and goats, $g$. Write an equation. Where does its line meet each axis?',
      es: { problem: 'Una granja tiene 60 animales: patos, $d$, y cabras, $g$. Escribe una ecuación. ¿Dónde corta su recta cada eje?', answer: '$d + g = 60$. Corta los ejes en $(60, 0)$ y $(0, 60)$.' },
      start: 'd + g = 60',
      steps: [
        inWords('? + ? = 60', 'd + g', 'd + g = 60', 'ducks and goats together are all the animals', w('Add the ducks and the goats.', 'Each animal counts once, so no letter has a number in front.', 'Suma los patos y las cabras.', 'Cada animal cuenta una vez, así que ninguna letra lleva número delante.')),
        at({ d: 60 }, null, 'd + 0 = 60', 'd = 60', w('Put 0 in for the goats.', 'All 60 are ducks: the point $(60, 0)$.', 'Pon 0 en lugar de las cabras.', 'Los 60 son patos: el punto $(60, 0)$.')),
        at({ g: 60 }, 'd + g = 60', '0 + g = 60', 'g = 60', w('Put 0 in for the ducks.', 'All 60 are goats: the point $(0, 60)$.', 'Pon 0 en lugar de los patos.', 'Los 60 son cabras: el punto $(0, 60)$.')),
      ],
      proof: 'words',
      because: 'd and g add to 60, and either can be 0',
      answer: 'd + g = 60, (60, 0), (0, 60)',
      answerSays: '$d + g = 60$. It meets the axes at $(60, 0)$ and $(0, 60)$.',
    },
    {
      id: 'what-a-shared-point-says',
      covers: ['a:m3t2l1-cw-8', 'h:m3t2l1h-cw-7', 'a:m3t2l1-pr-13', 'h:m3t2l1h-pr-9'],
      problem: 'A farm has $d$ ducks and $g$ goats: $d + g = 60$ and $2d + 4g = 190$ legs. The lines cross at $(25, 35)$. What does it mean?',
      es: { problem: 'Una granja tiene $d$ patos y $g$ cabras: $d + g = 60$ y $2d + 4g = 190$ patas. Las rectas se cruzan en $(25, 35)$. ¿Qué significa?', answer: 'Hay 25 patos y 35 cabras.' },
      start: ['d + g = 60', '2d + 4g = 190'],
      steps: [
        inWords('(d, g)', '(25, 35)', ['d = 25', 'g = 35'], 'the first number goes with d and the second with g', w('Match each number with its letter.', 'The first is along the bottom, $d$. The second is the height, $g$.', 'Une cada número con su letra.', 'El primero va abajo, $d$. El segundo es la altura, $g$.')),
        at({ d: 25, g: 35 }, 'd + g = 60', '25 + 35 \\overset{?}{=} 60', '60 = 60', w('Put both in the first equation.', '25 ducks and 35 goats are 60 animals.', 'Pon los dos en la primera ecuación.', '25 patos y 35 cabras son 60 animales.')),
        at({ d: 25, g: 35 }, '2d + 4g = 190', '2(25) + 4(35) \\overset{?}{=} 190', '50 + 140 = 190', w('Put both in the second equation too.', 'They have 190 legs together. One pair fits both facts.', 'Pon los dos también en la segunda ecuación.', 'Juntos tienen 190 patas. Un par cumple los dos datos.')),
      ],
      proof: 'words',
      because: 'the pair is (d, g), and it makes both equations true',
      answer: '(25, 35)',
      answerSays: 'There are 25 ducks and 35 goats.',
    },
    {
      id: 'what-a-shared-point-says-about-cost',
      covers: ['a:m3t2l1-pr-13', 'h:m3t2l1h-pr-9', 'a:m3t2l1-cw-8', 'h:m3t2l1h-cw-7'],
      problem: 'Two gyms cost $y = 12x + 45$ and $y = 15x + 18$ dollars for $x$ visits. The lines cross at $(9, 153)$. What does it mean?',
      es: { problem: 'Dos gimnasios cuestan $y = 12x + 45$ y $y = 15x + 18$ dólares por $x$ visitas. Las rectas se cruzan en $(9, 153)$. ¿Qué significa?', answer: 'Por 9 visitas, cada gimnasio cuesta 153 dólares.' },
      start: ['y = 12x + 45', 'y = 15x + 18'],
      steps: [
        inWords('(x, y)', '(9, 153)', ['x = 9', 'y = 153'], 'the first number goes with x and the second with y', w('Match each number with its letter.', '$x$ counts the visits: 9. $y$ is the cost in dollars: 153.', 'Une cada número con su letra.', '$x$ cuenta las visitas: 9. $y$ es el costo en dólares: 153.')),
        at({ x: 9, y: 153 }, 'y = 12x + 45', '153 \\overset{?}{=} 12(9) + 45', '153 = 108 + 45', w('Put both in the first equation.', 'The first gym costs 153 dollars for 9 visits.', 'Pon los dos en la primera ecuación.', 'El primer gimnasio cuesta 153 dólares por 9 visitas.')),
        at({ x: 9, y: 153 }, 'y = 15x + 18', '153 \\overset{?}{=} 15(9) + 18', '153 = 135 + 18', w('Put both in the second equation.', 'The second gym costs the same there. Say both numbers with their units.', 'Pon los dos en la segunda ecuación.', 'Ahí el segundo gimnasio cuesta lo mismo. Di los dos números con sus unidades.')),
      ],
      proof: 'words',
      because: 'the pair is (visits, dollars), and it makes both equations true',
      answer: '(9, 153)',
      answerSays: 'For 9 visits, each gym costs 153 dollars.',
    },
    {
      id: 'two-savers-two-lines',
      covers: ['a:m3t2l1-cw-9', 'h:m3t2l1h-cw-9'],
      problem: 'Ana has 60 dollars and saves 8 a week. Luis has 20 and saves 13. How much more does Ana have after 4 weeks?',
      es: { problem: 'Ana tiene 60 dólares y ahorra 8 por semana. Luis tiene 20 y ahorra 13. ¿Cuánto más tiene Ana después de 4 semanas?', answer: 'Ana tiene 20 dólares más.' },
      start: ['y = 8x + 60', 'y = 13x + 20'],
      steps: [
        inWords('y = mx + b', ['m = 8, b = 60', 'm = 13, b = 20'], ['y = 8x + 60', 'y = 13x + 20'], 'the weekly amount multiplies the weeks, and the first amount is added', w('Write an equation for each saver.', 'What is saved each week is the slope. What they start with is added.', 'Escribe una ecuación para cada uno.', 'Lo que ahorran cada semana es la pendiente. Lo que tienen al inicio se suma.')),
        line(['8(4) + 60', '13(4) + 20'], ['32 + 60', '52 + 20'], ['92', '72'], 'value', w('Put 4 in for the weeks in each one.', 'Ana has 92 dollars and Luis has 72.', 'Pon 4 en lugar de las semanas en cada una.', 'Ana tiene 92 dólares y Luis tiene 72.')),
        inWords(['92', '72'], '92 - 72', '20', '92 less 72 is 20', w('Subtract.', 'At the start it was 40. Is the space between two lines always the same? Look at the slopes.', 'Resta.', 'Al inicio era 40. ¿El espacio entre dos rectas es siempre igual? Mira las pendientes.')),
      ],
      proof: 'words',
      because: 'after 4 weeks they have 92 and 72',
      answer: '20',
      answerSays: 'Ana has 20 dollars more.',
    },
    said(graphBoth('when-two-savers-have-the-same', ['a:m3t2l1-cw-11', 'h:m3t2l1h-cw-11'], { m: 6, b: 20, k: 9, h: 5, x: 5, box: bounds(-1, 9, -8, 72) })),
    {
      id: 'who-saves-more-each-week',
      covers: ['a:m3t2l1-cw-13', 'h:m3t2l1h-cw-13'],
      problem: 'Rosa saves with $y = 3x + 4x + 25$ and Leo with $y = 8x + 25$. Leo says he saves more each week. Is that right?',
      es: { problem: 'Rosa ahorra con $y = 3x + 4x + 25$ y Leo con $y = 8x + 25$. Leo dice que ahorra más cada semana. ¿Es cierto?', answer: 'Sí. Rosa ahorra 7 cada semana y Leo ahorra 8.' },
      start: ['y = 3x + 4x + 25', 'y = 8x + 25'],
      steps: [
        line('y = 3x + 4x + 25', 'y = (3 + 4)x + 25', 'y = 7x + 25', 'solutions', w('Add the $x$-terms in the first one.', 'Rosa saves 7 each week, in two parts.', 'Suma los términos con $x$ en la primera.', 'Rosa ahorra 7 cada semana, en dos partes.')),
        line(['y = 7x + 25', 'y = 8x + 25'], '7 \\overset{?}{<} 8', '7 < 8', 'true', w('Compare the two slopes.', 'The slope is what is saved each week. 8 is more than 7.', 'Compara las dos pendientes.', 'La pendiente es lo que se ahorra cada semana. 8 es más que 7.')),
        line(['7(9) + 25', '8(9) + 25'], ['63 + 25', '72 + 25'], ['88', '97'], 'value', w('Try it: after 9 weeks.', 'Rosa has 88 dollars and Leo has 97. They began with the same.', 'Compruébalo: después de 9 semanas.', 'Rosa tiene 88 dólares y Leo tiene 97. Empezaron con lo mismo.')),
      ],
      proof: 'words',
      because: '3x + 4x is 7x, and 8 is more than 7',
      answer: '7, 8',
      answerSays: 'Yes. Rosa saves 7 each week and Leo saves 8.',
    },
    {
      id: 'sort-a-system-by-its-slopes',
      covers: ['a:m3t2l1-cw-14', 'h:m3t2l1h-cw-14', 'a:m3t2l1-pr-14', 'h:m3t2l1h-pr-15'],
      problem: 'Does the line $y = 6x + 5$ ever meet $y = 6x - 11$? Does it meet $y = 9x - 11$?',
      es: { problem: '¿La recta $y = 6x + 5$ se encuentra alguna vez con $y = 6x - 11$? ¿Y con $y = 9x - 11$?', answer: 'Con la primera, nunca. Con la segunda, una vez, donde $x = \\frac{16}{3}$.' },
      start: ['y = 6x + 5', 'y = 6x - 11', 'y = 9x - 11'],
      steps: [
        line(['y = 6x + 5', 'y = 6x - 11'], ['6 \\overset{?}{=} 6', '5 \\overset{?}{=} -11'], ['6 = 6', '5 \\ne -11'], 'true', w('Compare the slopes. Then compare the $y$-intercepts.', 'Same slope, but one starts at 5 and the other at $-11$. They stay 16 apart.', 'Compara las pendientes. Luego compara las intersecciones con el eje $y$.', 'La misma pendiente, pero una empieza en 5 y la otra en $-11$. Siempre están a 16.')),
        line(['y = 6x + 5', 'y = 9x - 11'], '6 \\overset{?}{=} 9', '6 \\ne 9', 'true', w('Now compare it with the other line.', 'The slopes are different, so the space between them closes, and they cross once.', 'Ahora compárala con la otra recta.', 'Las pendientes son distintas, así que el espacio entre ellas se cierra y se cruzan una vez.')),
        line('6x + 5 = 9x - 11', '16 = 3x', 'x = \\frac{16}{3}', 'solutions', w('To see it, set the two heights equal.', 'One $x$ works. Two lines with the same slope and the same start would be one line.', 'Para verlo, iguala las dos alturas.', 'Funciona una sola $x$. Dos rectas con la misma pendiente y el mismo inicio serían una sola recta.')),
      ],
      proof: 'words',
      because: 'the first two lines are always 16 apart, and the slopes 6 and 9 are different',
      answer: 'x = \\frac{16}{3}',
      answerSays: 'The first, never. The second, once, where $x = \\frac{16}{3}$.',
    },
    {
      id: 'try-the-crossing-in-both',
      covers: ['a:m3t2l1-cw-15', 'h:m3t2l1h-cw-15'],
      problem: 'The lines $y = 4x - 9$ and $y = x + 6$ cross at $(5, 11)$. Show it with the equations.',
      es: { problem: 'Las rectas $y = 4x - 9$ y $y = x + 6$ se cruzan en $(5, 11)$. Muéstralo con las ecuaciones.' },
      start: ['y = 4x - 9', 'y = x + 6'],
      steps: [
        plane({ bounds: bounds(-2, 10, -10, 16), points: [[5, 11]], on: ['y = 4x - 9'], lines: ['y = 4x - 9', 'y = x + 6'] }, w('Look at the crossing.', 'It is 5 across and 11 up.', 'Mira el cruce.', 'Está 5 a la derecha y 11 arriba.')),
        at({ x: 5, y: 11 }, 'y = 4x - 9', 'y = 4(5) - 9', 'y = 11', w('Put 5 in for $x$ in the first equation.', 'It gives 11, the height of the point.', 'Pon 5 en lugar de $x$ en la primera ecuación.', 'Da 11, la altura del punto.')),
        at({ x: 5, y: 11 }, 'y = x + 6', 'y = 5 + 6', 'y = 11', w('Put 5 in for $x$ in the second equation.', 'It gives 11 again. At this $x$ the two lines have the same height.', 'Pon 5 en lugar de $x$ en la segunda ecuación.', 'Da 11 otra vez. En esta $x$ las dos rectas tienen la misma altura.')),
        both(5, 11),
      ],
      proof: 'words',
      because: 'both equations give 11 at x = 5',
      answer: '(5, 11)',
    },
    said(graphBoth('graph-two-lines', ['a:m3t2l1-pr-1', 'h:m3t2l1h-pr-1'], { m: 1, b: 14, k: -2, h: -7, x: -7, box: bounds(-13, 5, -10, 17) })),
    said(graphBoth('graph-two-lines-again', ['a:m3t2l1-pr-1', 'h:m3t2l1h-pr-1'], { m: 1, b: -9, k: -2, h: 9, x: 6, box: bounds(-3, 11, -13, 12) })),
    said(graphBoth('graph-two-lines-in-two-forms', ['h:m3t2l1h-pr-1', 'h:m3t2l1h-pr-6', 'a:m3t2l1-pr-1'], { m: -1, b: -6, k: 1, h: 20, x: -13, box: bounds(-18, 4, -9, 23), given: '4x - 4y = -80', over: -4 })),
    said(graphBoth('graph-two-lines-in-two-forms-again', ['h:m3t2l1h-pr-1', 'h:m3t2l1h-pr-6', 'a:m3t2l1-pr-1'], { m: -3, b: 9, k: -1, h: -5, x: 7, box: bounds(-3, 11, -15, 12), given: '4x + 4y = -20', over: 4 })),
    said(compareLines('two-slopes-two-starts', ['a:m3t2l1-pr-4', 'h:m3t2l1h-pr-4'], { m: 7, b: 11, a: 40, d: -5, c: 85 })),
    said(compareLines('two-slopes-two-starts-again', ['a:m3t2l1-pr-4', 'h:m3t2l1h-pr-4'], { m: -9, b: 13, a: 45, d: 5, c: -95 })),
    {
      id: 'which-gym-for-many-visits',
      covers: ['a:m3t2l1-pr-9'],
      problem: 'Two gyms cost $y = 12x + 45$ and $y = 15x + 18$ dollars for $x$ visits. They cost the same at 9 visits. Which costs less for 20?',
      es: { problem: 'Dos gimnasios cuestan $y = 12x + 45$ y $y = 15x + 18$ dólares por $x$ visitas. Cuestan lo mismo en 9 visitas. ¿Cuál cuesta menos por 20?', answer: 'El primero: 285 dólares, y el segundo cuesta 318.' },
      start: ['y = 12x + 45', 'y = 15x + 18'],
      steps: [
        line(['12(9) + 45', '15(9) + 18'], ['108 + 45', '135 + 18'], ['153', '153'], 'value', w('Put 9 in for $x$ in each one.', 'For 9 visits each gym costs 153 dollars.', 'Pon 9 en lugar de $x$ en cada una.', 'Por 9 visitas cada gimnasio cuesta 153 dólares.')),
        line('12(20) + 45', '240 + 45', '285', 'value', w('Put 20 in for $x$ in the first one.', 'The first gym costs 285 dollars for 20 visits.', 'Pon 20 en lugar de $x$ en la primera.', 'El primer gimnasio cuesta 285 dólares por 20 visitas.')),
        line('15(20) + 18', '300 + 18', '318', 'value', w('Put 20 in for $x$ in the second one.', 'After the crossing, the one that asks less for each visit costs less.', 'Pon 20 en lugar de $x$ en la segunda.', 'Después del cruce, cuesta menos el que cobra menos por visita.')),
      ],
      proof: 'words',
      because: '285 is less than 318',
      answer: '285, 318',
      answerSays: 'The first: 285 dollars, and the second costs 318.',
    },
    {
      id: 'two-tanks-that-empty',
      covers: ['a:m3t2l1-pr-10'],
      problem: 'Tank A has 90 liters and loses 6 a minute. Tank B has 70 and loses 4. How much more is in A after 5 minutes?',
      es: { problem: 'El tanque A tiene 90 litros y pierde 6 por minuto. El tanque B tiene 70 y pierde 4. ¿Cuánto más hay en A después de 5 minutos?', answer: 'Hay 10 litros más.' },
      start: ['y = -6x + 90', 'y = -4x + 70'],
      steps: [
        inWords('y = mx + b', ['m = -6, b = 90', 'm = -4, b = 70'], ['y = -6x + 90', 'y = -4x + 70'], 'what is lost each minute is taken away, and the first amount is added', w('Write an equation for each tank.', 'Each one loses water, so its slope is negative.', 'Escribe una ecuación para cada tanque.', 'Cada uno pierde agua, así que su pendiente es negativa.')),
        line(['-6(5) + 90', '-4(5) + 70'], ['-30 + 90', '-20 + 70'], ['60', '50'], 'value', w('Put 5 in for the minutes in each one.', 'Tank A has 60 liters and tank B has 50.', 'Pon 5 en lugar de los minutos en cada una.', 'El tanque A tiene 60 litros y el tanque B tiene 50.')),
        inWords(['A: 60', 'B: 50'], '60 - 50', '10', '60 less 50 is 10', w('Subtract.', 'At the start it was 20. What do the two slopes say about the space between the lines?', 'Resta.', 'Al inicio era 20. ¿Qué dicen las dos pendientes del espacio entre las rectas?')),
      ],
      proof: 'words',
      because: 'after 5 minutes they hold 60 and 50',
      answer: '10',
      answerSays: 'There are 10 liters more.',
    },
    {
      id: 'try-a-pair-in-two-equations',
      covers: ['a:m3t2l1-pr-11'],
      problem: 'Is $(6, 5)$ the solution of $7x - y = 37$ and $x + 8y = 41$?',
      es: { problem: '¿Es $(6, 5)$ la solución de $7x - y = 37$ y $x + 8y = 41$?', answer: 'No. La segunda ecuación da 46, no 41.' },
      start: ['7x - y = 37', 'x + 8y = 41'],
      steps: [
        line('7(6) - 5', '42 - 5', '37', 'value', w('Put the pair in the first equation.', 'It gives 37. That one is true, but one is not enough.', 'Pon el par en la primera ecuación.', 'Da 37. Esa es verdad, pero una no basta.')),
        line('6 + 8(5)', '6 + 40', '46', 'value', w('Now put it in the second equation.', 'It gives 46.', 'Ahora ponlo en la segunda ecuación.', 'Da 46.')),
        line('x + 8y = 41', '46 \\overset{?}{=} 41', '46 \\ne 41', 'true', w('Compare it with the right side.', 'The solution must be on both lines. This point is only on the first.', 'Compáralo con el lado derecho.', 'La solución debe estar en las dos rectas. Este punto solo está en la primera.')),
      ],
      proof: 'words',
      because: 'at (6, 5) the second left side is 46, not 41',
      answer: '46',
      answerSays: 'No. The second equation gives 46, not 41.',
    },
    {
      id: 'they-only-look-different',
      covers: ['a:m3t2l1-pr-12'],
      problem: 'Omar says $y = 4x + 9$ and $12x - 3y = 15$ are one line, because both slopes are 4. Is he right?',
      es: { problem: 'Omar dice que $y = 4x + 9$ y $12x - 3y = 15$ son una sola recta, porque las dos pendientes son 4. ¿Tiene razón?', answer: 'No. Las pendientes son 4, pero una recta empieza en 9 y la otra en $-5$.' },
      start: ['y = 4x + 9', '12x - 3y = 15'],
      steps: [
        line('12x - 3y = 15', '-3y = -12x + 15', 'y = 4x - 5', 'solutions', w('Solve the second equation for $y$. Divide every term by $-3$.', 'Now both are written the same way.', 'Despeja $y$ en la segunda ecuación. Divide cada término entre $-3$.', 'Ahora las dos están escritas igual.')),
        line(['y = 4x + 9', 'y = 4x - 5'], '4 \\overset{?}{=} 4', '4 = 4', 'true', w('Compare the slopes.', 'He is right about this: both are 4.', 'Compara las pendientes.', 'En esto tiene razón: las dos son 4.')),
        line(['y = 4x + 9', 'y = 4x - 5'], '9 \\overset{?}{=} -5', '9 \\ne -5', 'true', w('Compare the $y$-intercepts too.', 'One line needs both to match. These are two lines.', 'Compara también las intersecciones con el eje $y$.', 'Una sola recta necesita que las dos cosas coincidan. Estas son dos rectas.')),
      ],
      proof: 'words',
      because: '12x - 3y = 15 is y = 4x - 5',
      answer: '4, 9, -5',
      answerSays: 'No. The slopes are 4, but one line starts at 9 and the other at $-5$.',
    },
    {
      id: 'which-totals-make-sense',
      covers: ['h:m3t2l1h-cw-8'],
      problem: 'A room has 80 tables: small ones, $s$, seat 4 and big ones, $b$, seat 9. They seat $P$ people. Solve for $P = 500$. What are the least and the greatest $P$?',
      es: { problem: 'Un salón tiene 80 mesas: las chicas, $s$, son para 4 y las grandes, $b$, para 9. Caben $P$ personas. Resuelve para $P = 500$. ¿Cuáles son la menor y la mayor $P$?', answer: '44 chicas y 36 grandes. La menor $P$ es 320 y la mayor es 720.' },
      start: ['s + b = 80', '4s + 9b = P'],
      steps: [
        inWords(['s + b = 80', '4s + 9b = 500'], ['4s + 4b = 320', '4s + 9b = 500'], '5b = 180', '4 times the first equation, taken from the second', w('Multiply the first by 4. Then subtract it from the second.', 'The $s$-terms are the same, so they are gone.', 'Multiplica la primera por 4. Luego réstala de la segunda.', 'Los términos con $s$ son iguales, así que se van.')),
        line(null, '\\frac{5b}{5} = \\frac{180}{5}', 'b = 36', 'solutions', w('Divide both sides by 5.', 'With 36 big tables, the other 44 are small.', 'Divide los dos lados entre 5.', 'Con 36 mesas grandes, las otras 44 son chicas.')),
        inWords('P = 4s + 9b', 'P = 4(80) + 9(0)', 'P = 320', 'with 80 small tables and no big one P is 320', w('Now the least $P$: every table is small.', 'A big table seats more, so any big one makes $P$ go up.', 'Ahora la menor $P$: todas las mesas son chicas.', 'En una mesa grande cabe más gente, así que cada grande hace subir $P$.')),
        inWords('P = 4s + 9b', 'P = 4(0) + 9(80)', 'P = 720', 'with 80 big tables and no small one P is 720', w('Then the greatest $P$: every table is big.', 'Past this, one letter would have to go below 0.', 'Luego la mayor $P$: todas las mesas son grandes.', 'Más allá, una letra tendría que bajar de 0.')),
      ],
      proof: 'words',
      because: '44 and 36 make 80 tables and 500 seats, and P is least with no big table and greatest with no small one',
      answer: '44, 36, 320, 720',
      answerSays: '44 small and 36 big. The least $P$ is 320 and the greatest is 720.',
      notUsed: ['44'],
    },
    {
      id: 'far-outside-the-window',
      covers: ['h:m3t2l1h-cw-16'],
      problem: 'On a graph from $-10$ to 10, $y = 0.25x + 9$ and $y = 0.3x + 4$ do not touch. Do they meet anywhere?',
      es: { problem: 'En una gráfica de $-10$ a 10, $y = 0.25x + 9$ y $y = 0.3x + 4$ no se tocan. ¿Se encuentran en algún lugar?', answer: 'Sí, en $(100, 34)$, lejos de lo que muestra la gráfica.' },
      start: ['y = 0.25x + 9', 'y = 0.3x + 4'],
      notUsed: ['10', '-10'],
      steps: [
        plane({ bounds: bounds(-10, 10, -10, 14), lines: ['y = 0.25x + 9', 'y = 0.3x + 4'] }, w('Look at the slopes, not only at the picture.', 'A picture shows a small part of a line. The equations hold all of it.', 'Mira las pendientes, no solo el dibujo.', 'Un dibujo muestra una parte pequeña de una recta. Las ecuaciones la tienen toda.')),
        inWords(['y = 0.25x + 9', 'y = 0.3x + 4'], '0.3x + 4 = y = 0.25x + 9', '0.3x + 4 = 0.25x + 9', 'both are the same height y at a crossing', w('Set the two heights equal.', 'If they ever meet, the heights are the same there.', 'Iguala las dos alturas.', 'Si alguna vez se encuentran, ahí las alturas son iguales.')),
        line(null, '0.05x = 5', 'x = 100', 'solutions', w('Subtract $0.25x$ and 4. Then divide by 0.05.', 'There is an $x$ that works. It is far to the right of 10.', 'Resta $0.25x$ y 4. Luego divide entre 0.05.', 'Hay una $x$ que funciona. Está muy a la derecha de 10.')),
        at({ y: 34 }, 'y = 0.25x + 9', 'y = 0.25(100) + 9', 'y = 34', w('Put 100 in for $x$ to find $y$.', 'The other equation gives 34 too.', 'Pon 100 en lugar de $x$ para hallar $y$.', 'La otra ecuación también da 34.')),
        both(100, 34),
      ],
      answer: 'x = 100, y = 34',
      answerSays: 'Yes, at $(100, 34)$, far from what the graph shows.',
    },
    {
      id: 'a-letter-for-the-slope',
      covers: ['h:m3t2l1h-cw-17'],
      problem: 'In $y = 7x + 9$ and $y = kx - 15$, $k$ is a number. For which $k$ do the lines never meet? Where do they meet when $k = 1$?',
      es: { problem: 'En $y = 7x + 9$ y $y = kx - 15$, $k$ es un número. ¿Para qué $k$ nunca se encuentran las rectas? ¿Dónde se encuentran cuando $k = 1$?', answer: 'Nunca se encuentran cuando $k = 7$. Cuando $k = 1$ se encuentran en $(-4, -19)$.' },
      start: ['y = 7x + 9', 'y = kx - 15'],
      steps: [
        inWords(['y = 7x + 9', 'y = kx - 15'], 'k \\overset{?}{=} 7', ['k = 7', '9 \\ne -15'], 'with k = 7 the slopes match and the starts, 9 and -15, do not', w('Lines never meet when only the slopes match.', 'So $k$ is 7. The $y$-intercepts, 9 and $-15$, are not the same.', 'Las rectas nunca se encuentran si solo coinciden las pendientes.', 'Así que $k$ es 7. Las intersecciones con el eje $y$, 9 y $-15$, no son iguales.')),
        inWords(['y = 7x + 9', 'y = 1x - 15'], '7x + 9 = y = x - 15', '7x + 9 = x - 15', 'at a crossing both are the same height y', w('Now put 1 in for $k$, and set the two heights equal.', '$1x$ is written $x$.', 'Ahora pon 1 en lugar de $k$, e iguala las dos alturas.', '$1x$ se escribe $x$.')),
        move('subtract', 'x', ...oneSide), move('subtract', '9', ...alone), move('divide', '6', ...found),
        at({ y: -19 }, 'y = x - 15', 'y = -4 - 15', 'y = -19', w('Put $-4$ in for $x$ to find $y$.', 'The other line gives $-19$ too: $7(-4) + 9$.', 'Pon $-4$ en lugar de $x$ para hallar $y$.', 'La otra recta también da $-19$: $7(-4) + 9$.')),
      ],
      proof: 'words',
      because: 'with k = 7 the slopes match and 9 is not -15, and with k = 1 both lines are at -19 when x is -4',
      answer: 'k = 7, (-4, -19)',
      answerSays: 'They never meet when $k = 7$. When $k = 1$ they meet at $(-4, -19)$.',
    },
    {
      id: 'a-crossing-between-grid-lines',
      covers: ['h:m3t2l1h-pr-7'],
      problem: 'Where do $y = 5x - 7$ and $y = -2x + 9$ cross? Read the graph first, then find it exactly.',
      es: { problem: '¿Dónde se cruzan $y = 5x - 7$ y $y = -2x + 9$? Lee primero la gráfica y luego hállalo exacto.' },
      start: ['y = 5x - 7', 'y = -2x + 9'],
      steps: [
        plane({ bounds: bounds(-2, 8, -9, 11), lines: ['y = 5x - 7', 'y = -2x + 9'] }, w('Read the graph. The crossing is a little to the right of $x = 2$.', 'No grid line goes through it, so the graph cannot tell the exact number.', 'Lee la gráfica. El cruce está un poco a la derecha de $x = 2$.', 'Ninguna línea de la cuadrícula pasa por él, así que la gráfica no da el número exacto.')),
        inWords(['y = 5x - 7', 'y = -2x + 9'], '5x - 7 = y = -2x + 9', '5x - 7 = -2x + 9', 'at a crossing both are the same height y', w('Set the two heights equal.', 'At the crossing, both lines have the same $y$.', 'Iguala las dos alturas.', 'En el cruce, las dos rectas tienen la misma $y$.')),
        line(null, '7x = 16', 'x = \\frac{16}{7}', 'solutions', w('Add $2x$ and 7 to both sides. Then divide by 7.', '16 sevenths is between 2 and 3, as the graph shows.', 'Suma $2x$ y 7 a los dos lados. Luego divide entre 7.', '16 séptimos está entre 2 y 3, como muestra la gráfica.')),
        at({ y: 31 / 7 }, 'y = -2x + 9', 'y = -\\frac{32}{7} + \\frac{63}{7}', 'y = \\frac{31}{7}', w('Put that fraction in for $x$ to find $y$.', '9 is the same as 63 sevenths.', 'Pon esa fracción en lugar de $x$ para hallar $y$.', '9 es lo mismo que 63 séptimos.')),
      ],
      answer: 'x = \\frac{16}{7}, y = \\frac{31}{7}',
    },
    {
      id: 'when-the-one-with-a-fee-wins',
      covers: ['h:m3t2l1h-pr-10'],
      problem: 'One truck costs $y = 0.3x + 48$ dollars for $x$ miles. Another costs $y = 0.7x + 20$. For which miles does the first cost less?',
      es: { problem: 'Un camión cuesta $y = 0.3x + 48$ dólares por $x$ millas. Otro cuesta $y = 0.7x + 20$. ¿Para cuántas millas cuesta menos el primero?', answer: 'Para más de 70 millas.' },
      start: ['y = 0.3x + 48', 'y = 0.7x + 20'],
      steps: [
        inWords(['y = 0.3x + 48', 'y = 0.7x + 20'], '0.3x + 48 \\overset{?}{<} 0.7x + 20', '0.3x + 48 < 0.7x + 20', 'the first costing less than the second is what is asked', w('Write that the first is less than the second.', '"Costs less" is an inequality. The sign opens toward the one that costs more.', 'Escribe que el primero es menor que el segundo.', '"Cuesta menos" es una desigualdad. El signo se abre hacia el que cuesta más.')),
        line(null, '0.3x + 48 - 0.3x - 20 < 0.7x + 20 - 0.3x - 20', '28 < 0.4x', 'solutions', w('Subtract $0.3x$ and 20 from both sides.', 'The first asks 28 dollars more at the start. The second asks 0.4 more a mile.', 'Resta $0.3x$ y 20 de los dos lados.', 'El primero cobra 28 dólares más al inicio. El segundo cobra 0.4 más por milla.')),
        line(null, '\\frac{28}{0.4} < \\frac{0.4x}{0.4}', 'x > 70', 'solutions', w('Divide both sides by 0.4. Then write $x$ first.', 'At 70 miles the two cost the same.', 'Divide los dos lados entre 0.4. Luego escribe $x$ primero.', 'En 70 millas los dos cuestan lo mismo.')),
        line(['0.3(90) + 48', '0.7(90) + 20'], ['27 + 48', '63 + 20'], ['75', '83'], 'value', w('Try 90 miles, which is more than 70.', 'The first costs 75 dollars and the second 83. The first does cost less there.', 'Prueba con 90 millas, que son más de 70.', 'El primero cuesta 75 dólares y el segundo 83. Ahí el primero sí cuesta menos.')),
      ],
      proof: 'words',
      because: '0.3x + 48 is less than 0.7x + 20 when x is more than 70',
      answer: 'x > 70',
      answerSays: 'For more than 70 miles.',
    },
    {
      id: 'two-lines-from-their-points',
      covers: ['h:m3t2l1h-pr-11'],
      problem: 'One line goes through $(0, 14)$ and $(7, 0)$, another through $(0, -11)$ and $(1, -8)$. Write both. Where do they cross?',
      es: { problem: 'Una recta pasa por $(0, 14)$ y $(7, 0)$, otra por $(0, -11)$ y $(1, -8)$. Escribe las dos. ¿Dónde se cruzan?' },
      start: ['y = -2x + 14', 'y = 3x - 11'],
      steps: [
        plane({ bounds: bounds(-2, 9, -13, 16), points: [[0, 14], [7, 0], [0, -11], [1, -8]], on: ['y = -2x + 14', 'y = -2x + 14', 'y = 3x - 11', 'y = 3x - 11'], lines: ['y = -2x + 14', 'y = 3x - 11'] }, w('Find where each line starts, on the $y$-axis.', 'One starts at 14 and the other at $-11$. That is $b$ in each equation.', 'Busca dónde empieza cada recta, en el eje $y$.', 'Una empieza en 14 y la otra en $-11$. Eso es $b$ en cada ecuación.')),
        inWords(['\\frac{0 - 14}{7 - 0}', '\\frac{-8 - (-11)}{1 - 0}'], ['m = -2, b = 14', 'm = 3, b = -11'], ['y = -2x + 14', 'y = 3x - 11'], '-14 divided by 7 is -2, and 3 divided by 1 is 3', w('Find each slope: up or down, over right.', 'The first goes down 14 in 7 steps. The second goes up 3 in 1 step.', 'Halla cada pendiente: lo que sube o baja, entre lo que avanza.', 'La primera baja 14 en 7 pasos. La segunda sube 3 en 1 paso.')),
        inWords(null, '3x - 11 = y = -2x + 14', '3x - 11 = -2x + 14', 'at a crossing both are the same height y', w('Set the two heights equal.', 'At the crossing, both lines have the same $y$.', 'Iguala las dos alturas.', 'En el cruce, las dos rectas tienen la misma $y$.')),
        line(null, '5x = 25', 'x = 5', 'solutions', w('Add $2x$ and 11 to both sides. Then divide by 5.', ...found.slice(0, 1), 'Suma $2x$ y 11 a los dos lados. Luego divide entre 5.', found[1])),
        at({ y: 4 }, 'y = -2x + 14', 'y = -2(5) + 14', 'y = 4', w('Put 5 in for $x$ to find $y$.', 'The other equation gives 4 too.', 'Pon 5 en lugar de $x$ para hallar $y$.', 'La otra ecuación también da 4.')),
        both(5, 4),
      ],
      answer: 'x = 5, y = 4',
    },
    {
      id: 'a-letter-in-front-of-y',
      covers: ['h:m3t2l1h-pr-12'],
      problem: 'For which $k$ are $7x + ky = 35$ and $21x + 24y = 105$ one line? Where do they meet when $k = -6$?',
      es: { problem: '¿Para qué $k$ son $7x + ky = 35$ y $21x + 24y = 105$ una sola recta? ¿Dónde se encuentran cuando $k = -6$?', answer: 'Son una sola recta cuando $k = 8$. Cuando $k = -6$ se encuentran en $(5, 0)$.' },
      start: ['7x + ky = 35', '21x + 24y = 105'],
      steps: [
        inWords('7x + ky = 35', '3 \\cdot 7x + 3 \\cdot ky = 3 \\cdot 35', '21x + 3ky = 105', 'every term of the first equation is multiplied by 3', w('Multiply the first equation by 3.', 'Then its $x$-term and its right side match the second.', 'Multiplica la primera ecuación por 3.', 'Así su término con $x$ y su lado derecho coinciden con la segunda.')),
        inWords(['21x + 3ky = 105', '21x + 24y = 105'], '3k = 24', 'k = 8', 'the y-terms must match too, and 24 divided by 3 is 8', w('Make the $y$-terms match too.', 'If the right sides did not match, ask what the slopes would still say.', 'Haz que los términos con $y$ también coincidan.', 'Si los lados derechos no coincidieran, pregunta qué dirían aún las pendientes.')),
        inWords(['21x + 24y = 105', '21x - 18y = 105'], '24y - (-18y) = 105 - 105', '42y = 0', 'with k = -6 three times the first is 21x - 18y = 105, and it is taken from the second', w('Now put $-6$ in for $k$: $3(-6)$ is $-18$. Subtract the two.', 'The $x$-terms are the same, so they are gone.', 'Ahora pon $-6$ en lugar de $k$: $3(-6)$ es $-18$. Resta las dos.', 'Los términos con $x$ son iguales, así que se van.')),
        at({ x: 5, y: 0 }, '7x - 6y = 35', '7x - 6(0) = 35', 'x = 5', w('So $y$ is 0. Put 0 in for $y$ to find $x$.', '7 times 5 is 35.', 'Así que $y$ es 0. Pon 0 en lugar de $y$ para hallar $x$.', '7 por 5 es 35.')),
      ],
      proof: 'words',
      because: 'with k = 8 the second equation is 3 times the first, and (5, 0) makes 7x - 6y = 35 and 21x + 24y = 105 true',
      answer: 'k = 8, (5, 0)',
      answerSays: 'They are one line when $k = 8$. When $k = -6$ they meet at $(5, 0)$.',
    },
    {
      id: 'does-a-third-line-go-through',
      covers: ['h:m3t2l1h-pr-13'],
      problem: 'Do $y = x + 9$, $y = -x + 21$ and $y = 4x - 7$ all go through one point?',
      es: { problem: '¿Pasan $y = x + 9$, $y = -x + 21$ y $y = 4x - 7$ por un mismo punto?', answer: 'No. Las dos primeras se cruzan en $(6, 15)$, y ahí la tercera está en 17.' },
      start: ['y = x + 9', 'y = -x + 21', 'y = 4x - 7'],
      steps: [
        inWords(['y = x + 9', 'y = -x + 21'], 'x + 9 = y = -x + 21', 'x + 9 = -x + 21', 'at a crossing both are the same height y', w('Start with two lines. Set their heights equal.', 'If there is one point for all, these two cross there.', 'Empieza con dos rectas. Iguala sus alturas.', 'Si hay un punto para todas, estas dos se cruzan ahí.')),
        line(null, '2x = 12', 'x = 6', 'solutions', w('Add $x$ to both sides and subtract 9. Then divide by 2.', ...found.slice(0, 1), 'Suma $x$ a los dos lados y resta 9. Luego divide entre 2.', found[1])),
        at({ y: 15 }, 'y = x + 9', 'y = 6 + 9', 'y = 15', w('Put 6 in for $x$ to find $y$.', 'The first two lines cross at $(6, 15)$.', 'Pon 6 en lugar de $x$ para hallar $y$.', 'Las dos primeras rectas se cruzan en $(6, 15)$.')),
        line('4(6) - 7', '24 - 7', '17', 'value', w('Now try that $x$ in the third line.', 'It gives 17, not 15. The third line goes past the point.', 'Ahora prueba esa $x$ en la tercera recta.', 'Da 17, no 15. La tercera recta no pasa por el punto.')),
      ],
      proof: 'words',
      because: 'the first two cross at (6, 15), and at x = 6 the third is at 17',
      answer: '(6, 15), 17',
      answerSays: 'No. The first two cross at $(6, 15)$, and there the third is at 17.',
    },
    {
      id: 'a-point-in-the-wrong-place',
      covers: ['h:m3t2l1h-pr-14'],
      problem: 'Mia graphs $5x + y = 30$ through $(0, 30)$ and $(30, 0)$. Fix her line. Where does it cross $y = 2x + 9$?',
      es: { problem: 'Mia traza $5x + y = 30$ por $(0, 30)$ y $(30, 0)$. Corrige su recta. ¿Dónde cruza a $y = 2x + 9$?', answer: 'Corta el eje $x$ en $(6, 0)$, y las rectas se cruzan en $(3, 15)$.' },
      start: ['5x + y = 30', 'y = 2x + 9'],
      steps: [
        line(['5(0) + 30', '5(30) + 0'], ['0 + 30', '150 + 0'], ['30', '150'], 'value', w('Try both of her points in the equation.', 'The first gives 30, as it must. The second gives 150, so it is not on the line.', 'Prueba sus dos puntos en la ecuación.', 'El primero da 30, como debe. El segundo da 150, así que no está en la recta.')),
        at({ x: 6 }, '5x + y = 30', '5x + 0 = 30', 'x = 6', w('Put 0 in for $y$ to fix it.', '5 times 6 is 30, so the point is $(6, 0)$. She forgot the 5.', 'Pon 0 en lugar de $y$ para corregirlo.', '5 por 6 es 30, así que el punto es $(6, 0)$. Olvidó el 5.')),
        inWords(['5x + y = 30', 'y = 2x + 9'], '5x + (2x + 9) = 30', '7x + 9 = 30', 'y is 2x + 9, and 5x + 2x is 7x', w('Put $2x + 9$ in place of $y$.', '$5x$ and $2x$ make $7x$.', 'Pon $2x + 9$ en lugar de $y$.', '$5x$ y $2x$ hacen $7x$.')),
        move('subtract', '9', ...alone), move('divide', '7', ...found),
        at({ y: 15 }, 'y = 2x + 9', 'y = 2(3) + 9', 'y = 15', w('Put 3 in for $x$ to find $y$.', 'The right lines cross at $(3, 15)$.', 'Pon 3 en lugar de $x$ para hallar $y$.', 'Las rectas correctas se cruzan en $(3, 15)$.')),
      ],
      proof: 'words',
      because: '(6, 0) makes 5x + y = 30 true, and (3, 15) makes both equations true',
      answer: '(6, 0), (3, 15)',
      answerSays: 'It meets the $x$-axis at $(6, 0)$, and the lines cross at $(3, 15)$.',
    },
    {
      id: 'more-than-the-pair',
      covers: ['h:m3t2l1h-pr-16'],
      problem: 'The lines $y = 4x - 9$ and $y = -3x + 33$ cross at $(a, b)$. What is $a + b$?',
      es: { problem: 'Las rectas $y = 4x - 9$ y $y = -3x + 33$ se cruzan en $(a, b)$. ¿Cuánto es $a + b$?', answer: '$a + b = 21$.' },
      start: ['y = 4x - 9', 'y = -3x + 33'],
      steps: [
        inWords(['y = 4x - 9', 'y = -3x + 33'], '4x - 9 = y = -3x + 33', '4x - 9 = -3x + 33', 'at a crossing both are the same height y', w('Set the two heights equal.', 'At the crossing, both lines have the same $y$.', 'Iguala las dos alturas.', 'En el cruce, las dos rectas tienen la misma $y$.')),
        move('add', '3x', ...oneSide), move('add', '9', ...alone), move('divide', '7', ...found),
        at({ y: 15 }, 'y = 4x - 9', 'y = 4(6) - 9', 'y = 15', w('Put 6 in for $x$ to find $y$.', 'So $a$ is 6 and $b$ is 15.', 'Pon 6 en lugar de $x$ para hallar $y$.', 'Así que $a$ es 6 y $b$ es 15.')),
        line('a + b', '6 + 15', '21', 'words', { ...w('Add them. That is what was asked.', 'Read the question again at the end: it wants one number, not the pair.', 'Súmalos. Eso es lo que se pide.', 'Lee la pregunta otra vez al final: quiere un número, no el par.'), because: 'a is 6 and b is 15' }),
      ],
      proof: 'words',
      because: 'the lines cross at (6, 15)',
      answer: '21',
      answerSays: '$a + b = 21$.',
    },
  ],
};
