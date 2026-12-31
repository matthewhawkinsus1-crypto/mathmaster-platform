// Algebra 1, Module 3, Topic 2, Lesson 2: systems by substitution. `a` is the lesson, `h` its Honors copy.
// The words of a step: what is done and why, then both in Spanish.
const w = (say, why, decir, porque) => ({ say, why, es: { say: decir, why: porque } });
const move = (act, by, why, porque) => {
  const [en, es] = { add: [`Add ${by} to both sides.`, `Suma ${by} a los dos lados.`], subtract: [`Subtract ${by} from both sides.`, `Resta ${by} de los dos lados.`], divide: [`Divide both sides by ${by}.`, `Divide los dos lados entre ${by}.`] }[act];
  return { move: { do: act, by }, ...w(en, why, es, porque) };
};
const alone = (name) => [`Now the $${name}$-term is alone.`, `Ahora el término con $${name}$ está solo.`];
const oneSide = (name) => [`Now $${name}$ is on one side only.`, `Ahora $${name}$ está en un solo lado.`];
const found = (name) => [`Now $${name}$ is known.`, `Ahora se conoce $${name}$.`];
// A line that is a true statement at the solution: the program puts these values in.
const at = (values, from, doing, gives, words) => ({ line: { ...(from ? { from } : {}), doing, gives }, keeps: 'true', with: values, ...words });
// Both values go into both equations.
const both = (put) => {
  const [[one, first], [two, second]] = Object.entries(put);
  return { check: { put }, ...w(`Check. Put $${first}$ in for $${one}$ and $${second}$ in for $${two}$.`, 'Both equations must come out true.', `Comprueba. Pon $${first}$ en lugar de $${one}$ y $${second}$ en lugar de $${two}$.`, 'Las dos ecuaciones deben ser verdad.') };
};
const system = (one, two) => ({ problem: `Solve the system $${one}$ and $${two}$.`, es: { problem: `Resuelve el sistema $${one}$ y $${two}$.` }, start: [one, two] });

// Step Algebra's tiles solve for x only, so a move on another letter is a line: each side gets the same thing done to it.
const onBoth = (line, done) => line.split(' = ').map(done).join(' = ');
const lineMove = (act, by, now, gives, name) => {
  const doing = onBoth(now, (side) => (act === 'divide' ? `\\frac{${side}}{${by}}` : `${side} ${act === 'add' ? '+' : '-'} ${by}`));
  const { say, why, es } = move(act, by, ...(act === 'divide' ? found(name) : alone(name)));
  return { line: { doing, gives }, keeps: 'solutions', say, why, es };
};
// A number and a letter as they are written: 1 and x is x, and a minus stands for itself.
const times = (number, name) => (number === 1 ? name : number === -1 ? `-${name}` : `${number}${name}`);
const plus = (number, name = '') => `${number < 0 ? '-' : '+'} ${name ? times(Math.abs(number), name) : Math.abs(number)}`;
/**
 * One letter is alone, or is made to be. `v` is that letter: v = au + b. The other equation is cx + dy = e.
 * With `first`, that equation is given as x + py = q, or px + y = q, and v is isolated in a step of its own.
 */
const substitute = (id, covers, { v, a, b, c, d, u, first = false }) => {
  const other = v === 'y' ? 'x' : 'y';
  const value = a * u + b;
  const [ofV, ofU] = v === 'y' ? [d, c] : [c, d];
  const e = ofV * value + ofU * u;
  const same = first ? `${b} ${plus(a, other)}` : `${times(a, other)} ${plus(b)}`;
  const ready = `${v} = ${same}`;
  const given = !first ? ready : v === 'x' ? `x ${plus(-a, 'y')} = ${b}` : `${times(-a, 'x')} + y = ${b}`;
  const two = `${times(c, 'x')} ${plus(d, 'y')} = ${e}`;
  const parts = first ? `${ofV * b} ${plus(ofV * a, other)}` : `${times(ofV * a, other)} ${plus(ofV * b)}`;
  const put = v === 'x' ? `${ofV}(${same}) ${plus(ofU, other)}` : `${times(ofU, other)} ${ofV < 0 ? '-' : '+'} ${Math.abs(ofV)}(${same})`;
  const opened = v === 'x' ? `${parts} ${plus(ofU, other)}` : `${times(ofU, other)} ${parts.startsWith('-') ? `- ${parts.slice(1)}` : `+ ${parts}`}`;
  const all = ofU + ofV * a;
  const rest = ofV * b;
  const kept = rest < 0 ? ['Then add', 'Luego suma', 'to', 'a'] : ['Then subtract', 'Luego resta', 'from', 'de'];
  const isolate = { line: { from: given, doing: v === 'x' ? `${given.split(' = ')[0]} ${plus(a, 'y')} = ${b} ${plus(a, 'y')}` : `${given.split(' = ')[0]} ${plus(a, 'x')} = ${b} ${plus(a, 'x')}`, gives: ready }, keeps: 'solutions', ...w(`Isolate $${v}$ in the first equation.`, `$${v}$ stands there with no number in front, so one move does it.`, `Despeja $${v}$ en la primera ecuación.`, `Ahí $${v}$ no tiene número delante, así que basta un paso.`) };
  const answer = v === 'x' ? { x: String(value), y: String(u) } : { x: String(u), y: String(value) };
  return {
    id, covers, ...system(given, two),
    steps: [
      ...(first ? [isolate] : []),
      { line: { ...(first ? { from: [ready, two] } : {}), doing: `${put} = ${e}`, gives: `${opened} = ${e}` }, keeps: 'words', because: `${v} is ${same}, and ${ofV}(${same}) is ${parts}`, ...w(`Put $${same}$ in place of $${v}$. Keep it in parentheses.`, `The $${ofV}$ multiplies all of $${v}$, so it multiplies both parts.`, `Pon $${same}$ en lugar de $${v}$. Déjalo entre paréntesis.`, `El $${ofV}$ multiplica toda la $${v}$, así que multiplica las dos partes.`) },
      { line: { doing: `${times(all, other)} ${plus(rest)} = ${e}`, gives: `${times(all, other)} = ${e - rest}` }, keeps: 'solutions', ...w(`Add the $${other}$-terms. ${kept[0]} ${Math.abs(rest)} ${kept[2]} both sides.`, `$${times(ofV * a, other)}$ and $${times(ofU, other)}$ make $${times(all, other)}$.`, `Suma los términos con $${other}$. ${kept[1]} ${Math.abs(rest)} ${kept[3]} los dos lados.`, `$${times(ofV * a, other)}$ y $${times(ofU, other)}$ hacen $${times(all, other)}$.`) },
      lineMove('divide', String(all), `${times(all, other)} = ${e - rest}`, `${other} = ${u}`, other),
      at({ [v]: value }, ready, `${v} = ${first ? `${b} ${a < 0 ? '-' : '+'} ${Math.abs(a)}(${u})` : `${a}(${u}) ${plus(b)}`}`, `${v} = ${value}`, w(`Put $${u}$ in for $${other}$ to find $${v}$.`, `Use the equation where $${v}$ is alone.`, `Pon $${u}$ en lugar de $${other}$ para hallar $${v}$.`, `Usa la ecuación donde $${v}$ está sola.`)),
      both(answer),
    ],
    answer: `x = ${answer.x}, y = ${answer.y}`,
  };
};

/** y is found from one equation, put in the other, and x is a fraction. px + y = q and rx + y = s. */
const exactPair = (id, covers, { p: before, q, r, s }) => {
  const over = r - before; const top = s - q;
  const [up, down] = over < 0 ? [-top, -over] : [top, over];
  const x = `\\frac{${up}}{${down}}`; const yUp = q * down - before * up; const y = `${yUp < 0 ? '-' : ''}\\frac{${Math.abs(yUp)}}{${down}}`;
  const same = `${q} ${plus(-before, 'x')}`;
  return {
    id, covers, ...system(`${times(before, 'x')} + y = ${q}`, `${times(r, 'x')} + y = ${s}`),
    steps: [
      { line: { from: `${times(before, 'x')} + y = ${q}`, doing: `${times(before, 'x')} + y ${plus(-before, 'x')} = ${same}`, gives: `y = ${same}` }, keeps: 'solutions', ...w('Isolate $y$ in the first equation.', '$y$ stands there with no number in front, so one move does it.', 'Despeja $y$ en la primera ecuación.', 'Ahí $y$ no tiene número delante, así que basta un paso.') },
      { line: { from: [`y = ${same}`, `${times(r, 'x')} + y = ${s}`], doing: `${times(r, 'x')} + ${same} = ${s}`, gives: `${q} ${plus(over, 'x')} = ${s}` }, keeps: 'words', because: `y is ${same}, and the x-terms together are ${over}x`, ...w('Put it in place of $y$ in the other equation.', `$${times(r, 'x')}$ and $${times(-before, 'x')}$ make $${times(over, 'x')}$.`, 'Ponlo en lugar de $y$ en la otra ecuación.', `$${times(r, 'x')}$ y $${times(-before, 'x')}$ hacen $${times(over, 'x')}$.`) },
      { line: { doing: `${times(over, 'x')} = ${top}`, gives: `x = ${x}` }, keeps: 'solutions', ...w(`Subtract ${q}. Then divide by $${over}$.`, 'It does not come out even. The fraction is exact.', `Resta ${q}. Luego divide entre $${over}$.`, 'No sale exacto en enteros. La fracción es exacta.') },
      at({ y: yUp / down }, `y = ${same}`, `y = \\frac{${q * down}}{${down}} ${plus(-before * up).replace(/(\d+)/, `\\frac{$1}{${down}}`)}`, `y = ${y}`, w('Put that fraction in for x to find $y$.', 'Write both parts with the same number below. Then add or subtract.', 'Pon esa fracción en lugar de x para hallar $y$.', 'Escribe las dos partes con el mismo número abajo. Luego suma o resta.')),
      { check: { put: { x, y } }, ...w('Check. Put both fractions in.', 'Both equations must come out true.', 'Comprueba. Pon las dos fracciones.', 'Las dos ecuaciones deben ser verdad.') },
    ],
    answer: `x = ${x}, y = ${y}`,
  };
};
/** n spiders and ants with so many legs: 8 for each spider and 6 for each ant. */
const spidersAndAnts = (id, covers, { spiders, ants }) => {
  const n = spiders + ants; const legs = 8 * spiders + 6 * ants;
  return {
    id, covers,
    problem: `A zoo keeps ${n} spiders, $s$, and ants, $a$. A spider has 8 legs and an ant has 6. There are ${legs} legs. How many are there of each?`,
    es: { problem: `Un zoológico tiene ${n} arañas, $s$, y hormigas, $a$. Una araña tiene 8 patas y una hormiga tiene 6. Hay ${legs} patas. ¿Cuántas hay de cada una?` },
    start: [`s + a = ${n}`, `8s + 6a = ${legs}`],
    steps: [
      { line: { from: `s + a = ${n}`, doing: `s + a - s = ${n} - s`, gives: `a = ${n} - s` }, keeps: 'solutions', ...w('Count the animals. Isolate a.', 'The letters stand there with no number in front.', 'Cuenta los animales. Despeja a.', 'Ahí las letras no tienen número delante.') },
      { line: { from: [`a = ${n} - s`, `8s + 6a = ${legs}`], doing: `8s + 6(${n} - s) = ${legs}`, gives: `2s + ${6 * n} = ${legs}` }, keeps: 'words', because: `a is ${n} - s, 6(${n} - s) is ${6 * n} - 6s, and 8s - 6s is 2s`, ...w(`Count the legs. Put $${n} - s$ in place of a.`, `8 legs for each spider and 6 for each ant add to ${legs}.`, `Cuenta las patas. Pon $${n} - s$ en lugar de a.`, `8 patas por araña y 6 por hormiga suman ${legs}.`) },
      lineMove('subtract', String(6 * n), `2s + ${6 * n} = ${legs}`, `2s = ${2 * spiders}`, 's'), lineMove('divide', '2', `2s = ${2 * spiders}`, `s = ${spiders}`, 's'),
      at({ a: ants }, `a = ${n} - s`, `a = ${n} - ${spiders}`, `a = ${ants}`, w(`Put ${spiders} in for s to find a.`, `The rest of the ${n} are ants.`, `Pon ${spiders} en lugar de s para hallar a.`, `El resto de los ${n} son hormigas.`)),
      both({ s: String(spiders), a: String(ants) }),
    ],
    answer: `s = ${spiders}, a = ${ants}`,
  };
};
/** y = ax - b and cx - y = e: the work ends with a number for x. */
const endsWithANumber = (id, covers, { a, b, c, x }) => {
  const y = a * x - b; const e = c * x - y; const over = c - a;
  return {
    id, covers,
    problem: `Solve $y = ${a}x - ${b}$ and $${c}x - y = ${e}$. How many solutions are there?`,
    es: { problem: `Resuelve $y = ${a}x - ${b}$ y $${c}x - y = ${e}$. ¿Cuántas soluciones hay?`, answer: `Una: $(${x}, ${y})$.` },
    start: [`y = ${a}x - ${b}`, `${c}x - y = ${e}`],
    steps: [
      { line: { doing: `${c}x - (${a}x - ${b}) = ${e}`, gives: `${c}x - ${a}x + ${b} = ${e}` }, keeps: 'words', because: `y is ${a}x - ${b}, and taking it away changes both signs`, ...w(`Put $${a}x - ${b}$ in place of $y$. Keep it in parentheses.`, 'All of it is taken away, so both signs change.', `Pon $${a}x - ${b}$ en lugar de $y$. Déjalo entre paréntesis.`, 'Todo eso se resta, así que cambian los dos signos.') },
      { line: { doing: `${times(over, 'x')} + ${b} = ${e}`, gives: `${times(over, 'x')} = ${e - b}` }, keeps: 'solutions', ...w(`Add the $x$-terms. Then subtract ${b}.`, 'x is still there. If x were gone, you would ask if the line left is true.', `Suma los términos con $x$. Luego resta ${b}.`, 'x sigue ahí. Si x ya no estuviera, preguntarías si la línea que queda es verdad.') },
      { line: { doing: `\\frac{${times(over, 'x')}}{${over}} = \\frac{${e - b}}{${over}}`, gives: `x = ${x}` }, keeps: 'solutions', ...w(`Divide both sides by $${over}$.`, 'x can be one number only, so the lines meet once.', `Divide los dos lados entre $${over}$.`, 'x solo puede ser un número, así que las rectas se cruzan una vez.') },
      at({ y }, `y = ${a}x - ${b}`, `y = ${a}(${x}) - ${b}`, `y = ${y}`, w(`Put ${x} in for x to find $y$.`, 'One x gives one $y$: one pair.', `Pon ${x} en lugar de x para hallar $y$.`, 'Una x da una $y$: un par.')),
      both({ x: String(x), y: String(y) }),
    ],
    answer: `x = ${x}, y = ${y}`,
    answerSays: `One: $(${x}, ${y})$.`,
  };
};
/** Two costs, each paid once and then for each time: c = av + b and c = dv + e. */
const sameCost = (id, covers, { a, b, d, v, what: [one, other, times_], es: [uno, otro, veces] }) => {
  const c = a * v + b; const e = c - d * v; const less = a - d;
  return {
    id, covers,
    problem: `${one} asks ${b} dollars once and ${a} a ${times_}. ${other} asks ${e} once and ${d} a ${times_}. After how many ${times_}s, $v$, is the cost, $c$, the same?`,
    es: { problem: `${uno} cobra ${b} dólares una vez y ${a} por ${veces}. ${otro} cobra ${e} una vez y ${d} por ${veces}. ¿Después de cuántas ${veces}s, $v$, es igual el costo, $c$?` },
    start: [`c = ${a}v + ${b}`, `c = ${d}v + ${e}`],
    steps: [
      { line: { doing: `${a}v + ${b} = c = ${d}v + ${e}`, gives: `${a}v + ${b} = ${d}v + ${e}` }, keeps: 'words', because: 'both are the cost c, and the costs are the same', ...w('Write the two costs equal.', `What each ${times_} costs multiplies v. What is paid once is added.`, 'Iguala los dos costos.', `Lo que cuesta cada ${veces} multiplica a v. Lo que se paga una vez se suma.`) },
      { ...lineMove('subtract', `${d}v`, `${a}v + ${b} = ${d}v + ${e}`, `${less}v + ${b} = ${e}`, 'v'), ...w(`Subtract ${d}v from both sides.`, oneSide('v')[0], `Resta ${d}v de los dos lados.`, oneSide('v')[1]) },
      lineMove('subtract', String(b), `${less}v + ${b} = ${e}`, `${less}v = ${e - b}`, 'v'),
      lineMove('divide', String(less), `${less}v = ${e - b}`, `v = ${v}`, 'v'),
      at({ c }, `c = ${a}v + ${b}`, `c = ${a}(${v}) + ${b}`, `c = ${c}`, w(`Put ${v} in for v to find the cost.`, `After ${v} ${times_}s each one has cost ${c} dollars.`, `Pon ${v} en lugar de v para hallar el costo.`, `Después de ${v} ${veces}s cada una ha costado ${c} dólares.`)),
      both({ v: String(v), c: String(c) }),
    ],
    answer: `v = ${v}, c = ${c}`,
  };
};
/** p items at one price and q at another, and one of the first with r of the second: ps + qh = A, s + rh = B. */
const twoBaskets = (id, covers, { p, q, r, s, h }) => {
  const first = p * s + q * h; const second = s + r * h; const over = q - p * r;
  return {
    id, covers,
    problem: `A shop sells ${p} shirts and ${q} hats for ${first} dollars, and 1 shirt, $s$, and ${r} hats, $h$, for ${second}. Find both prices.`,
    es: { problem: `Una tienda vende ${p} camisas y ${q} gorras por ${first} dólares, y 1 camisa, $s$, y ${r} gorras, $h$, por ${second}. Halla los dos precios.` },
    start: [`${p}s + ${q}h = ${first}`, `s + ${r}h = ${second}`],
    steps: [
      { line: { from: `s + ${r}h = ${second}`, doing: `s + ${r}h - ${r}h = ${second} - ${r}h`, gives: `s = ${second} - ${r}h` }, keeps: 'solutions', ...w('Write an equation for each total. Isolate s.', 'In the second one, s has no number in front.', 'Escribe una ecuación para cada total. Despeja s.', 'En la segunda, s no tiene número delante.') },
      { line: { from: [`s = ${second} - ${r}h`, `${p}s + ${q}h = ${first}`], doing: `${p}(${second} - ${r}h) + ${q}h = ${first}`, gives: `${over}h + ${p * second} = ${first}` }, keeps: 'words', because: `s is ${second} - ${r}h, ${p}(${second} - ${r}h) is ${p * second} - ${p * r}h, and -${p * r}h + ${q}h is ${over}h`, ...w(`Put $${second} - ${r}h$ in place of s.`, `$-${p * r}h$ and $${q}h$ make $${over}h$.`, `Pon $${second} - ${r}h$ en lugar de s.`, `$-${p * r}h$ y $${q}h$ hacen $${over}h$.`) },
      lineMove('subtract', String(p * second), `${over}h + ${p * second} = ${first}`, `${over}h = ${first - p * second}`, 'h'),
      lineMove('divide', String(over), `${over}h = ${first - p * second}`, `h = ${h}`, 'h'),
      at({ s }, `s = ${second} - ${r}h`, `s = ${second} - ${r}(${h})`, `s = ${s}`, w(`Put ${h} in for h to find s.`, `A hat is ${h} dollars and a shirt is ${s}.`, `Pon ${h} en lugar de h para hallar s.`, `Una gorra cuesta ${h} dólares y una camisa ${s}.`)),
      both({ s: String(s), h: String(h) }),
    ],
    answer: `s = ${s}, h = ${h}`,
  };
};

export default {
  lessons: {
    a: 'algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json',
    h: 'algebra1-module3/T2_L2_Solving_Systems_by_Substitution_Honors.json',
  },
  plans: [
    /* ---- warm-ups */
    {
      id: 'x-is-y-less-some',
      covers: ['a:m3t2l2-wu-1', 'h:m3t2l2h-wu-1'],
      ...system('x = y - 30', 'y = 7x - 60'),
      steps: [
        at({ y: 45 }, ['x = y - 30', 'y = 7x - 60'], 'y = 7(y - 30) - 60', 'y = 7y - 270', w('Put $y - 30$ in place of x.', 'The first equation says that x is the same as $y - 30$.', 'Pon $y - 30$ en lugar de x.', 'La primera ecuación dice que x es lo mismo que $y - 30$.')),
        at({ y: 45 }, null, '270 = 7y - y', '270 = 6y', w('Add 270, and subtract $y$.', 'Now $y$ is on one side only.', 'Suma 270 y resta $y$.', 'Ahora $y$ está en un solo lado.')),
        at({ y: 45 }, null, '\\frac{270}{6} = \\frac{6y}{6}', 'y = 45', w('Divide both sides by 6.', ...found('y').slice(0, 1), 'Divide los dos lados entre 6.', found('y')[1])),
        at({ x: 15, y: 45 }, 'x = y - 30', 'x = 45 - 30', 'x = 15', w('Put 45 in for $y$ to find x.', 'The solution is a pair: one number for x and one for $y$.', 'Pon 45 en lugar de $y$ para hallar x.', 'La solución es un par: un número para x y uno para $y$.')),
        both({ x: '15', y: '45' }),
      ],
      answer: 'x = 15, y = 45',
    },
    {
      id: 'x-is-already-a-number',
      covers: ['a:m3t2l2-wu-1', 'h:m3t2l2h-wu-1'],
      ...system('x = 23', 'y = -3x + 100'),
      steps: [
        at({ x: 23, y: 31 }, ['x = 23', 'y = -3x + 100'], 'y = -3(23) + 100', 'y = -69 + 100', w('Put 23 in place of x.', 'The first equation already says what x is.', 'Pon 23 en lugar de x.', 'La primera ecuación ya dice cuánto es x.')),
        at({ x: 23, y: 31 }, null, 'y = 100 - 69', ['x = 23', 'y = 31'], w('Add.', 'The solution is a pair: x comes first, then $y$.', 'Suma.', 'La solución es un par: primero x y luego $y$.')),
        both({ x: '23', y: '31' }),
      ],
      answer: 'x = 23, y = 31',
    },
    {
      id: 'open-and-gather',
      covers: ['a:m3t2l2-wu-2'],
      problem: 'Solve $3(x + 40) + 4x = 2x - 95$ for $x$.',
      es: { problem: 'Resuelve $3(x + 40) + 4x = 2x - 95$ para $x$.' },
      start: '3(x + 40) + 4x = 2x - 95',
      steps: [
        { line: { doing: '3x + 120 + 4x = 2x - 95', gives: '7x + 120 = 2x - 95' }, keeps: 'solutions', ...w('Multiply into the group. Then add the $x$-terms.', '3 times 40 is 120, and $3x$ and $4x$ make $7x$.', 'Multiplica en el grupo. Luego suma los términos con $x$.', '3 por 40 es 120, y $3x$ y $4x$ hacen $7x$.') },
        move('subtract', '2x', ...oneSide('x')), move('subtract', '120', ...alone('x')), move('divide', '5', ...found('x')),
        { check: { put: { x: '-43' } }, ...w('Check. Put -43 in for x.', 'Both sides must come out the same.', 'Comprueba. Pon -43 en lugar de x.', 'Los dos lados deben dar lo mismo.') },
      ],
      answer: 'x = -43',
    },
    {
      id: 'open-and-gather-again',
      covers: ['a:m3t2l2-wu-2'],
      problem: 'Solve $-5(x - 12) + 2x = x - 8$ for $x$.',
      es: { problem: 'Resuelve $-5(x - 12) + 2x = x - 8$ para $x$.' },
      start: '-5(x - 12) + 2x = x - 8',
      steps: [
        { line: { doing: '-5x + 60 + 2x = x - 8', gives: '-3x + 60 = x - 8' }, keeps: 'solutions', ...w('Multiply into the group. Then add the $x$-terms.', '-5 times -12 is 60, and $-5x$ and $2x$ make $-3x$.', 'Multiplica en el grupo. Luego suma los términos con $x$.', '-5 por -12 es 60, y $-5x$ y $2x$ hacen $-3x$.') },
        move('subtract', 'x', ...oneSide('x')), move('subtract', '60', ...alone('x')), move('divide', '-4', ...found('x')),
        { check: { put: { x: '17' } }, ...w('Check. Put 17 in for x.', 'Both sides must come out the same.', 'Comprueba. Pon 17 en lugar de x.', 'Los dos lados deben dar lo mismo.') },
      ],
      answer: 'x = 17',
    },
    {
      id: 'open-and-gather-once-more',
      covers: ['a:m3t2l2-wu-2'],
      problem: 'Solve $20(x - 30) - 30x = 40x + 900$ for $x$.',
      es: { problem: 'Resuelve $20(x - 30) - 30x = 40x + 900$ para $x$.' },
      start: '20(x - 30) - 30x = 40x + 900',
      steps: [
        { line: { doing: '20x - 600 - 30x = 40x + 900', gives: '-10x - 600 = 40x + 900' }, keeps: 'solutions', ...w('Multiply into the group. Then add the $x$-terms.', '20 times 30 is 600, and $20x$ and $-30x$ make $-10x$.', 'Multiplica en el grupo. Luego suma los términos con $x$.', '20 por 30 es 600, y $20x$ y $-30x$ hacen $-10x$.') },
        move('subtract', '40x', ...oneSide('x')), move('add', '600', ...alone('x')), move('divide', '-50', ...found('x')),
        { check: { put: { x: '-30' } }, ...w('Check. Put $-30$ in for x.', 'Both sides must come out the same.', 'Comprueba. Pon $-30$ en lugar de x.', 'Los dos lados deben dar lo mismo.') },
      ],
      answer: 'x = -30',
    },
    {
      id: 'clear-fractions-first',
      covers: ['h:m3t2l2h-wu-2'],
      problem: 'Solve $\\frac{1}{2}(x - 8) + \\frac{3}{4}x = 2x - 19$ for $x$.',
      es: { problem: 'Resuelve $\\frac{1}{2}(x - 8) + \\frac{3}{4}x = 2x - 19$ para $x$.' },
      start: '\\frac{1}{2}(x - 8) + \\frac{3}{4}x = 2x - 19',
      steps: [
        { line: { doing: '4 \\cdot \\frac{1}{2}(x - 8) + 4 \\cdot \\frac{3}{4}x = 4 \\cdot 2x - 4 \\cdot 19', gives: '2(x - 8) + 3x = 8x - 76' }, keeps: 'solutions', ...w('Multiply every term by 4.', 'Both 2 and 4 go into 4, so the fractions are gone.', 'Multiplica cada término por 4.', 'Tanto 2 como 4 caben en 4, así que ya no hay fracciones.') },
        { line: { doing: '2x - 16 + 3x = 8x - 76', gives: '5x - 16 = 8x - 76' }, keeps: 'solutions', ...w('Multiply into the group. Then add the $x$-terms.', '$2x$ and $3x$ make $5x$.', 'Multiplica en el grupo. Luego suma los términos con $x$.', '$2x$ y $3x$ hacen $5x$.') },
        move('subtract', '8x', ...oneSide('x')), move('add', '16', ...alone('x')), move('divide', '-3', ...found('x')),
        { check: { put: { x: '20' } }, ...w('Check. Put 20 in for x.', 'Both sides must come out the same.', 'Comprueba. Pon 20 en lugar de x.', 'Los dos lados deben dar lo mismo.') },
      ],
      answer: 'x = 20',
    },
    {
      id: 'clear-fractions-first-again',
      covers: ['h:m3t2l2h-wu-2'],
      problem: 'Solve $\\frac{1}{3}(x + 12) + \\frac{1}{6}x = x - 21$ for $x$.',
      es: { problem: 'Resuelve $\\frac{1}{3}(x + 12) + \\frac{1}{6}x = x - 21$ para $x$.' },
      start: '\\frac{1}{3}(x + 12) + \\frac{1}{6}x = x - 21',
      steps: [
        { line: { doing: '6 \\cdot \\frac{1}{3}(x + 12) + 6 \\cdot \\frac{1}{6}x = 6 \\cdot x - 6 \\cdot 21', gives: '2(x + 12) + x = 6x - 126' }, keeps: 'solutions', ...w('Multiply every term by 6.', 'Both 3 and 6 go into 6, so the fractions are gone.', 'Multiplica cada término por 6.', 'Tanto 3 como 6 caben en 6, así que ya no hay fracciones.') },
        { line: { doing: '2x + 24 + x = 6x - 126', gives: '3x + 24 = 6x - 126' }, keeps: 'solutions', ...w('Multiply into the group. Then add the $x$-terms.', '$2x$ and $x$ make $3x$.', 'Multiplica en el grupo. Luego suma los términos con $x$.', '$2x$ y $x$ hacen $3x$.') },
        move('subtract', '6x', ...oneSide('x')), move('subtract', '24', ...alone('x')), move('divide', '-3', ...found('x')),
        { check: { put: { x: '50' } }, ...w('Check. Put 50 in for x.', 'Both sides must come out the same.', 'Comprueba. Pon 50 en lugar de x.', 'Los dos lados deben dar lo mismo.') },
      ],
      answer: 'x = 50',
    },
    {
      id: 'clear-fractions-once-more',
      covers: ['h:m3t2l2h-wu-2'],
      problem: 'Solve $\\frac{1}{20}(x + 60) - \\frac{1}{10}x = 90 - x$ for $x$.',
      es: { problem: 'Resuelve $\\frac{1}{20}(x + 60) - \\frac{1}{10}x = 90 - x$ para $x$.' },
      start: '\\frac{1}{20}(x + 60) - \\frac{1}{10}x = 90 - x',
      steps: [
        { line: { doing: '20 \\cdot \\frac{1}{20}(x + 60) - 20 \\cdot \\frac{1}{10}x = 20 \\cdot 90 - 20 \\cdot x', gives: 'x + 60 - 2x = 1800 - 20x' }, keeps: 'solutions', ...w('Multiply every term by 20.', 'Both 20 and 10 go into 20, so the fractions are gone.', 'Multiplica cada término por 20.', 'Tanto 20 como 10 caben en 20, así que ya no hay fracciones.') },
        { line: { doing: '-x + 60 + 20x = 1800 - 20x + 20x', gives: '19x + 60 = 1800' }, keeps: 'solutions', ...w('Add the $x$-terms on the left. Then add 20x to both sides.', 'x less two of them is $-x$, and $-x + 20x$ is $19x$.', 'Suma los términos con $x$ de la izquierda. Luego suma 20x a los dos lados.', 'x menos dos de ellas es $-x$, y $-x + 20x$ es $19x$.') },
        { line: { doing: '19x + 60 - 60 = 1800 - 60', gives: '19x = 1740' }, keeps: 'solutions', ...w('Subtract 60 from both sides.', ...alone('x').slice(0, 1), 'Resta 60 de los dos lados.', alone('x')[1]) },
        { line: { doing: '\\frac{19x}{19} = \\frac{1740}{19}', gives: 'x = \\frac{1740}{19}' }, keeps: 'solutions', ...w('Divide both sides by 19.', 'It does not come out even. The fraction is exact.', 'Divide los dos lados entre 19.', 'No sale exacto en enteros. La fracción es exacta.') },
      ],
      answer: 'x = \\frac{1740}{19}',
    },
    {
      id: 'clear-fractions-with-fifteen',
      covers: ['h:m3t2l2h-wu-2'],
      problem: 'Solve $\\frac{1}{3}(x + 60) + \\frac{1}{5}x = 84 - x$ for $x$.',
      es: { problem: 'Resuelve $\\frac{1}{3}(x + 60) + \\frac{1}{5}x = 84 - x$ para $x$.' },
      start: '\\frac{1}{3}(x + 60) + \\frac{1}{5}x = 84 - x',
      steps: [
        { line: { doing: '15 \\cdot \\frac{1}{3}(x + 60) + 15 \\cdot \\frac{1}{5}x = 15 \\cdot 84 - 15 \\cdot x', gives: '5(x + 60) + 3x = 1260 - 15x' }, keeps: 'solutions', ...w('Multiply every term by 15.', 'Both 3 and 5 go into 15, so the fractions are gone.', 'Multiplica cada término por 15.', 'Tanto 3 como 5 caben en 15, así que ya no hay fracciones.') },
        { line: { doing: '5x + 300 + 3x = 1260 - 15x', gives: '8x + 300 = 1260 - 15x' }, keeps: 'solutions', ...w('Multiply into the group. Then add the $x$-terms.', '5 times 60 is 300, and $5x$ and $3x$ make $8x$.', 'Multiplica en el grupo. Luego suma los términos con $x$.', '5 por 60 es 300, y $5x$ y $3x$ hacen $8x$.') },
        { line: { doing: '8x + 300 + 15x - 300 = 1260 - 15x + 15x - 300', gives: '23x = 960' }, keeps: 'solutions', ...w('Add 15x to both sides, and subtract 300 from both sides.', ...alone('x').slice(0, 1), 'Suma 15x a los dos lados, y resta 300 de los dos lados.', alone('x')[1]) },
        { line: { doing: '\\frac{23x}{23} = \\frac{960}{23}', gives: 'x = \\frac{960}{23}' }, keeps: 'solutions', ...w('Divide both sides by 23.', 'It does not come out even. The fraction is exact.', 'Divide los dos lados entre 23.', 'No sale exacto en enteros. La fracción es exacta.') },
      ],
      answer: 'x = \\frac{960}{23}',
    },
    {
      id: 'compare-slopes-first',
      covers: ['a:m3t2l2-wu-3', 'h:m3t2l2h-wu-3'],
      problem: 'Without a graph: how do the lines $y = 5x + 17$ and $14x - 2y = 26$ meet?',
      es: { problem: 'Sin gráfica: ¿cómo se encuentran las rectas $y = 5x + 17$ y $14x - 2y = 26$?', answer: 'Las pendientes son 5 y 7. Son distintas, así que las rectas se cruzan en un punto.' },
      start: ['y = 5x + 17', '14x - 2y = 26'],
      steps: [
        { line: { from: '14x - 2y = 26', doing: '-2y = -14x + 26', gives: 'y = 7x - 13' }, keeps: 'solutions', ...w('Solve the second equation for $y$.', 'Then both lines show their slope and their $y$-intercept.', 'Despeja $y$ en la segunda ecuación.', 'Así las dos rectas muestran su pendiente y su intersección con el eje $y$.') },
        { line: { from: ['y = 5x + 17', 'y = 7x - 13'], doing: '5 \\overset{?}{=} 7', gives: '5 \\ne 7' }, keeps: 'true', ...w('Compare the slopes first.', 'The slopes are different, so the lines cross once.', 'Compara primero las pendientes.', 'Las pendientes son distintas, así que las rectas se cruzan una vez.') },
        { line: { from: ['y = 5x + 17', 'y = 7x - 13'], doing: '17 \\overset{?}{=} -13', gives: '17 \\ne -13' }, keeps: 'true', ...w('Look at the $y$-intercepts too.', 'They matter most when the slopes match: then ask if the lines are the same.', 'Mira también las intersecciones con el eje $y$.', 'Importan más si las pendientes coinciden: entonces pregunta si las rectas son la misma.') },
      ],
      proof: 'words',
      because: '14x - 2y = 26 is y = 7x - 13, and lines with slopes 5 and 7 cross once',
      answer: '5 and 7',
      answerSays: 'The slopes are 5 and 7. They are different, so the lines cross at one point.',
    },
    {
      id: 'compare-slopes-first-again',
      covers: ['a:m3t2l2-wu-3', 'h:m3t2l2h-wu-3'],
      problem: 'Without a graph: how do the lines $y = -9x + 25$ and $22x + 2y = 38$ meet?',
      es: { problem: 'Sin gráfica: ¿cómo se encuentran las rectas $y = -9x + 25$ y $22x + 2y = 38$?', answer: 'Las pendientes son $-9$ y $-11$. Son distintas, así que las rectas se cruzan en un punto.' },
      start: ['y = -9x + 25', '22x + 2y = 38'],
      steps: [
        { line: { from: '22x + 2y = 38', doing: '2y = -22x + 38', gives: 'y = -11x + 19' }, keeps: 'solutions', ...w('Solve the second equation for $y$.', 'Then both lines show their slope and their $y$-intercept.', 'Despeja $y$ en la segunda ecuación.', 'Así las dos rectas muestran su pendiente y su intersección con el eje $y$.') },
        { line: { from: ['y = -9x + 25', 'y = -11x + 19'], doing: '-9 \\overset{?}{=} -11', gives: '-9 \\ne -11' }, keeps: 'true', ...w('Compare the slopes first.', 'The slopes are different, so the lines cross once.', 'Compara primero las pendientes.', 'Las pendientes son distintas, así que las rectas se cruzan una vez.') },
        { line: { from: ['y = -9x + 25', 'y = -11x + 19'], doing: '25 \\overset{?}{=} 19', gives: '25 \\ne 19' }, keeps: 'true', ...w('Look at the $y$-intercepts too.', 'They matter most when the slopes match: then ask if the lines are the same.', 'Mira también las intersecciones con el eje $y$.', 'Importan más si las pendientes coinciden: entonces pregunta si las rectas son la misma.') },
      ],
      proof: 'words',
      because: '22x + 2y = 38 is y = -11x + 19, and lines with slopes -9 and -11 cross once',
      answer: '-9 and -11',
      answerSays: 'The slopes are $-9$ and $-11$. They are different, so the lines cross at one point.',
    },
    /* ---- one thing in place of another */
    {
      id: 'worth-the-same',
      covers: ['a:m3t2l2-cw-1', 'h:m3t2l2h-cw-1'],
      problem: 'In a game, 2 swords, $s$, trade for 7 rings, $r$. A shield, $d$, trades for 3 swords and 2 rings. How many rings is it worth?',
      es: { problem: 'En un juego, 2 espadas, $s$, se cambian por 7 anillos, $r$. Un escudo, $d$, se cambia por 3 espadas y 2 anillos. ¿Cuántos anillos vale?', answer: 'Un escudo vale 12.5 anillos.' },
      start: ['2s = 7r', 'd = 3s + 2r'],
      steps: [
        { line: { from: '2s = 7r', doing: '\\frac{2s}{2} = \\frac{7r}{2}', gives: 's = 3.5r' }, keeps: 'solutions', ...w('Write 2 swords equal 7 rings. Divide by 2.', 'One sword, $s$, is worth 3.5 rings.', 'Escribe 2 espadas igual a 7 anillos. Divide entre 2.', 'Una espada, $s$, vale 3.5 anillos.') },
        at({ s: 3.5, r: 1, d: 12.5 }, 'd = 3s + 2r', 'd = 3(3.5r) + 2r', 'd = 10.5r + 2r', w('A shield, $d$, is 3 swords and 2 rings. Put $3.5r$ in for s.', 'The two are worth the same, so one can stand in place of the other.', 'Un escudo, $d$, son 3 espadas y 2 anillos. Pon $3.5r$ en lugar de s.', 'Las dos cosas valen lo mismo, así que una puede tomar el lugar de la otra.')),
        at({ r: 1, d: 12.5 }, null, 'd = (10.5 + 2)r', 'd = 12.5r', w('Add the rings.', 'Now only rings are left, so shields and rings can be compared.', 'Suma los anillos.', 'Ahora solo quedan anillos, así que se pueden comparar escudos y anillos.')),
      ],
      proof: 'words',
      because: 'a sword is 3.5 rings, and 3 times 3.5, plus 2, is 12.5',
      answer: '12.5',
      answerSays: 'A shield is worth 12.5 rings.',
    },
    {
      id: 'two-facts-two-equations',
      covers: ['a:m3t2l2-cw-2', 'h:m3t2l2h-cw-2'],
      problem: 'Nuts cost 2.25 a pound and raisins 1.5. Ivy spends 36 dollars. She wants 3 times as many pounds of raisins, $r$, as nuts, $n$. Write a system.',
      es: { problem: 'Las nueces cuestan 2.25 por libra y las pasas 1.5. Ivy gasta 36 dólares. Quiere 3 veces tantas libras de pasas, $r$, como de nueces, $n$. Escribe un sistema.', answer: '$3n + 2r = 48$ y $r = 3n$.' },
      start: ['2.25n + 1.5r = 36', 'r = 3n'],
      steps: [
        { line: { from: '2.25n + 1.5r = 36', doing: '4 \\cdot 2.25n + 4 \\cdot 1.5r = 4 \\cdot 36', gives: '9n + 6r = 144' }, keeps: 'solutions', ...w('Write the cost. Then multiply every term by 4.', 'Price times pounds, for each food, adds to 36. Times 4, the decimals are gone.', 'Escribe el costo. Luego multiplica cada término por 4.', 'Precio por libras, de cada comida, suma 36. Por 4, ya no hay decimales.') },
        { line: { doing: '\\frac{9n}{3} + \\frac{6r}{3} = \\frac{144}{3}', gives: '3n + 2r = 48' }, keeps: 'solutions', ...w('Divide every term by 3.', '3 goes into 9, 6 and 144. Now the whole numbers are the smallest.', 'Divide cada término entre 3.', '3 cabe en 9, 6 y 144. Ahora los números enteros son los más pequeños.') },
        { line: { from: 'r = 3n', doing: '6 = 3(2)', gives: '6 = 6' }, keeps: 'true', ...w('Write the second fact. Try 2 pounds of nuts and 6 of raisins.', 'There are more raisins, so 3 multiplies the nuts, n. This pair fits.', 'Escribe el segundo dato. Prueba con 2 libras de nueces y 6 de pasas.', 'Hay más pasas, así que 3 multiplica las nueces, n. Este par cumple.') },
        { line: { from: '3n + 2r = 48', doing: '3(2) + 2(6) \\overset{?}{=} 48', gives: '18 \\ne 48' }, keeps: 'true', ...w('Put the same pair in the cost.', 'It is too little. A solution must fit both equations, not only one.', 'Pon el mismo par en el costo.', 'Es muy poco. Una solución debe cumplir las dos ecuaciones, no solo una.') },
      ],
      proof: 'words',
      because: '2.25n + 1.5r = 36 times 4 and divided by 3 is 3n + 2r = 48; 3 times as many pounds of raisins as nuts is r = 3n',
      answer: '3n + 2r = 48, r = 3n',
      answerSays: '$3n + 2r = 48$ and $r = 3n$.',
    },
    {
      id: 'read-a-crossing-between-grid-lines',
      covers: ['a:m3t2l2-cw-3'],
      problem: 'Where do $y = 3x - 2.4$ and $y = -x + 6.2$ cross? Read it from the graph as well as you can.',
      es: { problem: '¿Dónde se cruzan $y = 3x - 2.4$ y $y = -x + 6.2$? Léelo en la gráfica lo mejor que puedas.', answer: 'Cerca de $(2, 4)$. La gráfica da una estimación.' },
      start: ['y = 3x - 2.4', 'y = -x + 6.2'],
      steps: [
        { plane: { bounds: { xMin: -1, xMax: 7, yMin: -3, yMax: 7 }, lines: ['y = 3x - 2.4', 'y = -x + 6.2'] }, ...w('Look at where the lines cross.', 'The crossing is not on a corner of the grid.', 'Mira dónde se cruzan las rectas.', 'El cruce no está en una esquina de la cuadrícula.') },
        { line: { from: ['y = 3x - 2.4', 'y = -x + 6.2'], doing: 'x \\approx 2, y \\approx 4', gives: '(2, 4)' }, keeps: 'words', because: 'the lines cross at (2.15, 4.05), and the nearest corner of the grid is (2, 4)', ...w('Take the nearest corner of the grid.', 'It is 2 across and 4 up. This is an estimate.', 'Toma la esquina más cercana de la cuadrícula.', 'Está 2 a la derecha y 4 arriba. Es una estimación.') },
        { line: { from: 'y = -x + 6.2', doing: '4 \\overset{?}{=} -2 + 6.2', gives: '4 \\ne 4.2' }, keeps: 'true', ...w('Put the pair in the second equation.', 'It is close, but not exact. The equations are needed for the exact pair.', 'Pon el par en la segunda ecuación.', 'Está cerca, pero no es exacto. Para el par exacto se necesitan las ecuaciones.') },
      ],
      proof: 'words',
      because: 'the lines cross at (2.15, 4.05)',
      answer: '(2, 4)',
      answerSays: 'Near $(2, 4)$. The graph gives an estimate.',
    },
    {
      id: 'round-the-numbers-you-find',
      covers: ['a:m3t2l2-cw-4', 'h:m3t2l2h-cw-3'],
      problem: 'Solve $0.75x + 1.2y = 40$ and $y = 5x$. Round to the nearest hundredth.',
      es: { problem: 'Resuelve $0.75x + 1.2y = 40$ y $y = 5x$. Redondea a la centésima más cercana.', answer: '$x$ es más o menos 5.93 y $y$ es más o menos 29.65.' },
      start: ['0.75x + 1.2y = 40', 'y = 5x'],
      steps: [
        { line: { from: ['0.75x + 1.2y = 40', 'y = 5x'], doing: '0.75x + 1.2(5x) = 40', gives: '0.75x + 6x = 40' }, keeps: 'words', because: 'y is 5x, and 1.2 times 5 is 6', ...w('Put $5x$ in place of $y$.', 'The second equation says they are the same. Now there is only x.', 'Pon $5x$ en lugar de $y$.', 'La segunda ecuación dice que son lo mismo. Ahora solo hay x.') },
        { line: { doing: '6.75x = 40', gives: 'x = \\frac{40}{6.75}' }, keeps: 'solutions', ...w('Add the $x$-terms. Then divide by 6.75.', 'A calculator shows about 5.926, so x is about 5.93.', 'Suma los términos con $x$. Luego divide entre 6.75.', 'Una calculadora muestra más o menos 5.926, así que x es más o menos 5.93.') },
        { line: { from: 'y = 5x', doing: 'y = 5(5.93)', gives: 'y = 29.65' }, keeps: 'words', because: '5 times 5.93 is 29.65', ...w('Put 5.93 in for x to find $y$.', 'This $y$ is rounded too, because it comes from a rounded x.', 'Pon 5.93 en lugar de x para hallar $y$.', 'Esta $y$ también está redondeada, porque viene de una x redondeada.') },
        { line: { from: '0.75x + 1.2y = 40', doing: '0.75(5.93) + 1.2(29.65) = 40.0275', gives: '40.0275 \\ne 40' }, keeps: 'true', ...w('Check in the first equation.', 'It is close to 40, not exact, because the numbers were rounded.', 'Comprueba en la primera ecuación.', 'Está cerca de 40, no exacto, porque los números se redondearon.') },
      ],
      proof: 'words',
      because: '40 divided by 6.75 is 5.9259, and 5 times 5.93 is 29.65',
      answer: '5.93, 29.65',
      answerSays: '$x$ is about 5.93 and $y$ is about 29.65.',
    },
    /* ---- one equation is already solved for a letter */
    substitute('y-is-ready', ['a:m3t2l2-cw-5', 'h:m3t2l2h-cw-4', 'a:m3t2l2-pr-1', 'h:m3t2l2h-pr-16', 'h:m3t2l2h-pr-1'], { v: 'y', a: -7, b: -80, c: 14, d: -13, u: -11 }),
    substitute('y-is-ready-again', ['a:m3t2l2-cw-5', 'h:m3t2l2h-cw-4', 'a:m3t2l2-pr-1', 'h:m3t2l2h-pr-16', 'h:m3t2l2h-pr-1'], { v: 'y', a: -8, b: 40, c: 9, d: 2, u: 11 }),
    substitute('x-is-ready', ['a:m3t2l2-pr-2', 'h:m3t2l2h-pr-16', 'a:m3t2l2-pr-1', 'h:m3t2l2h-pr-1'], { v: 'x', a: -9, b: 80, c: 14, d: 11, u: 18 }),
    substitute('x-is-ready-again', ['a:m3t2l2-pr-2', 'h:m3t2l2h-pr-16', 'a:m3t2l2-pr-1', 'h:m3t2l2h-pr-1'], { v: 'x', a: 8, b: 60, c: 3, d: -4, u: -12 }),
    substitute('x-is-ready-once-more', ['a:m3t2l2-pr-2'], { v: 'x', a: 9, b: 60, c: 14, d: 9, u: -13 }),
    {
      id: 'both-are-ready',
      covers: ['a:m3t2l2-cw-19', 'h:m3t2l2h-cw-18', 'a:m3t2l2-pr-16'],
      ...system('y = 3x - 10', 'y = -2x + 45'),
      steps: [
        { line: { doing: '3x - 10 = y = -2x + 45', gives: '3x - 10 = -2x + 45' }, keeps: 'words', because: 'both expressions are equal to y', ...w('Write the two right sides equal to each other.', 'Both are $y$, and $y$ is one number at the crossing.', 'Escribe los dos lados derechos iguales entre sí.', 'Los dos son $y$, y en el cruce $y$ es un solo número.') },
        move('add', '2x', ...oneSide('x')), move('add', '10', ...alone('x')), move('divide', '5', ...found('x')),
        at({ y: 23 }, 'y = 3x - 10', 'y = 3(11) - 10', 'y = 23', w('Put 11 in for x to find $y$.', 'Either equation gives the same $y$ here.', 'Pon 11 en lugar de x para hallar $y$.', 'Las dos ecuaciones dan la misma $y$ aquí.')),
        both({ x: '11', y: '23' }),
      ],
      answer: 'x = 11, y = 23',
    },
    {
      id: 'the-exact-pair-is-a-fraction',
      covers: ['a:m3t2l2-pr-13'],
      ...system('y = 4x - 7', 'y = -x + 12'),
      steps: [
        { line: { doing: '4x - 7 = y = -x + 12', gives: '4x - 7 = -x + 12' }, keeps: 'words', because: 'both expressions are equal to y', ...w('Write the two right sides equal to each other.', 'Both are $y$, and $y$ is one number at the crossing.', 'Escribe los dos lados derechos iguales entre sí.', 'Los dos son $y$, y en el cruce $y$ es un solo número.') },
        { line: { doing: '5x - 7 = 12', gives: '5x = 19' }, keeps: 'solutions', ...w('Add x to both sides. Then add 7.', ...alone('x').slice(0, 1), 'Suma x a los dos lados. Luego suma 7.', alone('x')[1]) },
        { line: { doing: '\\frac{5x}{5} = \\frac{19}{5}', gives: 'x = \\frac{19}{5}' }, keeps: 'solutions', ...w('Divide both sides by 5.', 'A fraction is exact. A graph could not show it.', 'Divide los dos lados entre 5.', 'Una fracción es exacta. Una gráfica no podría mostrarla.') },
        at({ y: 41 / 5 }, 'y = -x + 12', 'y = -\\frac{19}{5} + \\frac{60}{5}', 'y = \\frac{41}{5}', w('Put that fraction in for x to find $y$.', '12 is the same as 60 fifths.', 'Pon esa fracción en lugar de x para hallar $y$.', '12 es lo mismo que 60 quintos.')),
      ],
      answer: 'x = \\frac{19}{5}, y = \\frac{41}{5}',
    },
    /* ---- a letter must be isolated first */
    substitute('isolate-x-first', ['a:m3t2l2-cw-6', 'h:m3t2l2h-cw-5', 'a:m3t2l2-pr-3', 'h:m3t2l2h-pr-1', 'a:m3t2l2-pr-15'], { v: 'x', a: 13, b: -90, c: 12, d: -11, u: 14, first: true }),
    substitute('isolate-x-first-again', ['a:m3t2l2-cw-6', 'h:m3t2l2h-cw-5', 'a:m3t2l2-pr-3', 'h:m3t2l2h-pr-1', 'a:m3t2l2-pr-15'], { v: 'x', a: 8, b: 80, c: 6, d: -11, u: -13, first: true }),
    substitute('isolate-y-first', ['a:m3t2l2-cw-6', 'h:m3t2l2h-cw-5', 'a:m3t2l2-pr-3', 'h:m3t2l2h-pr-1', 'a:m3t2l2-pr-15'], { v: 'y', a: -9, b: 270, c: 6, d: 4, u: 24, first: true }),
    substitute('isolate-y-first-again', ['a:m3t2l2-cw-6', 'h:m3t2l2h-cw-5', 'a:m3t2l2-pr-3', 'h:m3t2l2h-pr-1', 'a:m3t2l2-pr-15'], { v: 'y', a: 13, b: -430, c: 11, d: -2, u: 29, first: true }),
    exactPair('isolate-and-keep-it-exact', ['h:m3t2l2h-pr-2'], { p: 7, q: 19, r: -4, s: 6 }),
    exactPair('isolate-and-keep-it-exact-again', ['h:m3t2l2h-pr-2'], { p: 11, q: 21, r: -6, s: 8 }),
    {
      id: 'no-letter-stands-alone',
      covers: ['h:m3t2l2h-cw-6'],
      ...system('3x + 4y = 94', '5x - 2y = 44'),
      steps: [
        { line: { from: '3x + 4y = 94', doing: '3x = 94 - 4y', gives: 'x = \\frac{94 - 4y}{3}' }, keeps: 'solutions', ...w('Isolate x in the first equation.', 'Every letter has a number in front, so a fraction is fine.', 'Despeja x en la primera ecuación.', 'Cada letra tiene un número delante, así que una fracción está bien.') },
        { line: { from: ['x = \\frac{94 - 4y}{3}', '5x - 2y = 44'], doing: '5 \\cdot \\frac{94 - 4y}{3} - 2y = 44', gives: '5(94 - 4y) - 6y = 132' }, keeps: 'words', because: 'put in for x, then every term times 3', ...w('Put it in place of x. Then multiply every term by 3.', 'This clears the fraction, because 3 times one third is 1.', 'Ponlo en lugar de x. Luego multiplica cada término por 3.', 'Esto quita la fracción, porque 3 por un tercio es 1.') },
        { line: { doing: '470 - 20y - 6y = 132', gives: '470 - 26y = 132' }, keeps: 'solutions', ...w('Multiply each term inside by 5. Add the $y$-terms.', '$-20y$ and $-6y$ make $-26y$.', 'Multiplica por 5 cada término de adentro. Suma los términos con $y$.', '$-20y$ y $-6y$ hacen $-26y$.') },
        { line: { doing: '-26y = -338', gives: 'y = 13' }, keeps: 'solutions', ...w('Subtract 470. Then divide by $-26$.', ...found('y').slice(0, 1), 'Resta 470. Luego divide entre $-26$.', found('y')[1]) },
        at({ x: 14 }, 'x = \\frac{94 - 4y}{3}', 'x = \\frac{94 - 4(13)}{3}', 'x = 14', w('Put 13 in for $y$ to find x.', '94 less 52 is 42, and 42 divided by 3 is 14.', 'Pon 13 en lugar de $y$ para hallar x.', '94 menos 52 es 42, y 42 entre 3 es 14.')),
        both({ x: '14', y: '13' }),
      ],
      answer: 'x = 14, y = 13',
    },
    {
      id: 'clear-fractions-in-a-system',
      covers: ['h:m3t2l2h-pr-7'],
      ...system('\\frac{1}{4}x + \\frac{1}{5}y = 12', 'x - y = 12'),
      steps: [
        { line: { from: '\\frac{1}{4}x + \\frac{1}{5}y = 12', doing: '20 \\cdot \\frac{1}{4}x + 20 \\cdot \\frac{1}{5}y = 20 \\cdot 12', gives: '5x + 4y = 240' }, keeps: 'solutions', ...w('Multiply every term by 20.', 'Both 4 and 5 go into 20, so the fractions are gone.', 'Multiplica cada término por 20.', 'Tanto 4 como 5 caben en 20, así que ya no hay fracciones.') },
        { line: { from: 'x - y = 12', doing: 'x - y + y = 12 + y', gives: 'x = y + 12' }, keeps: 'solutions', ...w('Isolate x in the second equation.', 'x stands there with no number in front.', 'Despeja x en la segunda ecuación.', 'Ahí x no tiene número delante.') },
        { line: { from: ['5x + 4y = 240', 'x = y + 12'], doing: '5(y + 12) + 4y = 240', gives: '9y + 60 = 240' }, keeps: 'words', because: 'x is y + 12, 5(y + 12) is 5y + 60, and 5y + 4y is 9y', ...w('Put $y + 12$ in place of x.', '$5y$ and $4y$ make $9y$.', 'Pon $y + 12$ en lugar de x.', '$5y$ y $4y$ hacen $9y$.') },
        lineMove('subtract', '60', '9y + 60 = 240', '9y = 180', 'y'), lineMove('divide', '9', '9y = 180', 'y = 20', 'y'),
        at({ x: 32 }, 'x = y + 12', 'x = 20 + 12', 'x = 32', w('Put 20 in for $y$ to find x.', 'Use the equation where x is alone.', 'Pon 20 en lugar de $y$ para hallar x.', 'Usa la ecuación donde x está sola.')),
        both({ x: '32', y: '20' }),
      ],
      answer: 'x = 32, y = 20',
    },
    {
      id: 'decimals-in-a-system',
      covers: ['h:m3t2l2h-pr-8'],
      ...system('0.4x + 0.3y = 50', 'y = 2x + 30'),
      steps: [
        { line: { doing: '0.4x + 0.3(2x + 30) = 50', gives: '0.4x + 0.6x + 9 = 50' }, keeps: 'words', because: 'y is 2x + 30, and 0.3(2x + 30) is 0.6x + 9', ...w('Put $2x + 30$ in place of $y$. Keep it in parentheses.', 'The 0.3 multiplies both parts.', 'Pon $2x + 30$ en lugar de $y$. Déjalo entre paréntesis.', 'El 0.3 multiplica las dos partes.') },
        { line: { doing: 'x + 9 = 50', gives: 'x = 41' }, keeps: 'solutions', ...w('Add the $x$-terms. Then subtract 9.', '$0.4x$ and $0.6x$ make one whole x.', 'Suma los términos con $x$. Luego resta 9.', '$0.4x$ y $0.6x$ hacen una x entera.') },
        at({ y: 112 }, 'y = 2x + 30', 'y = 2(41) + 30', 'y = 112', w('Put 41 in for x to find $y$.', 'Use the equation that already says what $y$ is.', 'Pon 41 en lugar de x para hallar $y$.', 'Usa la ecuación que ya dice cuánto es $y$.')),
        both({ x: '41', y: '112' }),
      ],
      answer: 'x = 41, y = 112',
    },
    /* ---- how the work can end */
    endsWithANumber('ends-with-a-number', ['a:m3t2l2-pr-7', 'h:m3t2l2h-pr-3', 'h:m3t2l2h-pr-4', 'a:m3t2l2-pr-12'], { a: 13, b: 160, c: 10, x: 22 }),
    endsWithANumber('ends-with-a-number-again', ['a:m3t2l2-pr-7', 'h:m3t2l2h-pr-3', 'h:m3t2l2h-pr-4', 'a:m3t2l2-pr-12'], { a: 7, b: 40, c: 3, x: 12 }),
    endsWithANumber('ends-with-a-number-once-more', ['a:m3t2l2-pr-7', 'h:m3t2l2h-pr-3'], { a: 8, b: 70, c: 6, x: 12 }),
    {
      id: 'ends-with-a-true-line',
      covers: ['a:m3t2l2-cw-8', 'h:m3t2l2h-cw-8', 'a:m3t2l2-pr-8'],
      problem: 'Solve $x = 4y + 13$ and $3x - 12y = 39$. How many solutions are there?',
      es: { problem: 'Resuelve $x = 4y + 13$ y $3x - 12y = 39$. ¿Cuántas soluciones hay?', answer: 'Todos los puntos de la recta: las dos ecuaciones dicen lo mismo.' },
      start: ['x = 4y + 13', '3x - 12y = 39'],
      steps: [
        { line: { doing: '3(4y + 13) - 12y = 39', gives: '12y + 39 - 12y = 39' }, keeps: 'words', because: 'x is 4y + 13, and 3(4y + 13) is 12y + 39', ...w('Put $4y + 13$ in place of x.', 'The 3 multiplies both parts.', 'Pon $4y + 13$ en lugar de x.', 'El 3 multiplica las dos partes.') },
        { line: { doing: '12y - 12y + 39 = 39', gives: '39 = 39' }, keeps: 'solutions', ...w('Add the $y$-terms.', '$y$ is gone, and the line left is true whatever $y$ is.', 'Suma los términos con $y$.', '$y$ ya no está, y la línea que queda es verdad sea lo que sea $y$.') },
        { line: { from: ['x = 4y + 13', '3x - 12y = 39'], doing: ['17 = 4(1) + 13', '3(17) - 12(1) = 39'], gives: ['17 = 17', '39 = 39'] }, keeps: 'true', ...w('Try $y$ as 1. Then x is 17.', 'It fits both. Any other $y$ would do so too: it is one line, written two ways.', 'Prueba con $y$ igual a 1. Entonces x es 17.', 'Cumple las dos. Cualquier otra $y$ también: es una sola recta, escrita de dos maneras.') },
      ],
      proof: 'words',
      because: '3 times x = 4y + 13 is 3x - 12y = 39, so the two lines are one',
      answer: 'every point of the line',
      answerSays: 'Every point of the line: the two equations say the same.',
    },
    {
      id: 'ends-with-a-false-line',
      covers: ['a:m3t2l2-cw-10', 'h:m3t2l2h-cw-10', 'a:m3t2l2-pr-9'],
      problem: 'Solve $y = 5x - 8$ and $10x - 2y = 31$. How many solutions are there?',
      es: { problem: 'Resuelve $y = 5x - 8$ y $10x - 2y = 31$. ¿Cuántas soluciones hay?', answer: 'Ninguna: las rectas nunca se encuentran.' },
      start: ['y = 5x - 8', '10x - 2y = 31'],
      steps: [
        { line: { doing: '10x - 2(5x - 8) = 31', gives: '10x - 10x + 16 = 31' }, keeps: 'words', because: 'y is 5x - 8, and -2(5x - 8) is -10x + 16', ...w('Put $5x - 8$ in place of $y$.', 'The -2 multiplies both parts.', 'Pon $5x - 8$ en lugar de $y$.', 'El -2 multiplica las dos partes.') },
        { line: { doing: '0x + 16 = 31', gives: '16 = 31' }, keeps: 'solutions', ...w('Add the $x$-terms.', 'x is gone, and the line left is never true.', 'Suma los términos con $x$.', 'x ya no está, y la línea que queda nunca es verdad.') },
        { line: { from: '10x - 2y = 31', doing: '-2y = -10x + 31', gives: 'y = 5x - 15.5' }, keeps: 'solutions', ...w('Solve the second equation for $y$ to see why.', 'The lines have the same slope, 5, and start at different heights.', 'Despeja $y$ en la segunda ecuación para ver por qué.', 'Las rectas tienen la misma pendiente, 5, y empiezan a alturas distintas.') },
      ],
      proof: 'words',
      because: 'the lines are y = 5x - 8 and y = 5x - 15.5',
      answer: 'none',
      answerSays: 'None: the lines never meet.',
    },
    {
      id: 'count-the-pairs-that-make-sense',
      covers: ['a:m3t2l2-cw-11'],
      problem: 'Pens cost 1 dollar and pads cost 2. Lee spends exactly 16 dollars, so $x + 2y = 16$. How many ways are there?',
      es: { problem: 'Los bolígrafos cuestan 1 dólar y los blocs 2. Lee gasta exactamente 16 dólares, así que $x + 2y = 16$. ¿De cuántas maneras?', answer: 'Hay 9 maneras.' },
      start: 'x + 2y = 16',
      steps: [
        { line: { from: 'x + 2y = 16', doing: 'x + 2(0) = 16', gives: 'x = 16' }, keeps: 'words', because: 'with no pads all 16 dollars go to pens', ...w('Start with 0 pads.', 'All the money goes to pens. This pair makes sense: whole numbers, none below 0.', 'Empieza con 0 blocs.', 'Todo el dinero va a bolígrafos. Este par tiene sentido: números enteros, ninguno menor que 0.') },
        { line: { from: 'x + 2y = 16', doing: 'x + 2(3) = 16', gives: 'x = 10' }, keeps: 'words', because: '3 pads cost 6, and 10 dollars are left for pens', ...w('Try 3 pads.', 'This pair works too. The equation alone does not say which one Lee chose.', 'Prueba con 3 blocs.', 'Este par también funciona. La ecuación sola no dice cuál eligió Lee.') },
        { line: { from: 'x + 2y = 16', doing: '2(8) = 16', gives: '16 = 16' }, keeps: 'true', ...w('Go up until the money is gone: 8 pads.', 'With 9 pads it would cost too much.', 'Sigue hasta gastar el dinero: 8 blocs.', 'Con 9 blocs costaría demasiado.') },
        { line: { from: '0, 1, 2, \\ldots, 8', doing: '8 + 1', gives: '9' }, keeps: 'words', because: 'from 1 to 8 there are 8 numbers, and 0 is one more', ...w('Count the pads from 0 to 8.', 'That is 8 numbers, and one more for 0.', 'Cuenta los blocs de 0 a 8.', 'Son 8 números, y uno más por el 0.') },
      ],
      proof: 'words',
      because: 'y can be any whole number from 0 to 8, and x is then 16 - 2y',
      answer: '9',
      answerSays: 'There are 9 ways.',
    },
    {
      id: 'choose-the-number-that-matches',
      covers: ['h:m3t2l2h-cw-11'],
      problem: 'For which number $c$ do $y = 6x + 5$ and $18x - 3y = c$ have every point in common?',
      es: { problem: '¿Para qué número $c$ tienen $y = 6x + 5$ y $18x - 3y = c$ todos los puntos en común?' },
      start: ['y = 6x + 5', '18x - 3y = c'],
      steps: [
        { line: { doing: '18x - 3(6x + 5) = c', gives: '18x - 18x - 15 = c' }, keeps: 'words', because: 'y is 6x + 5, and -3(6x + 5) is -18x - 15', ...w('Put $6x + 5$ in place of $y$. Leave c as it is.', 'The -3 multiplies both parts.', 'Pon $6x + 5$ en lugar de $y$. Deja c como está.', 'El -3 multiplica las dos partes.') },
        { line: { doing: '-15 = c', gives: 'c = -15' }, keeps: 'solutions', ...w('Add the $x$-terms.', 'x is gone. The line left is true only when c is -15.', 'Suma los términos con $x$.', 'x ya no está. La línea que queda es verdad solo cuando c es -15.') },
        { line: { from: '18x - 3y = c', doing: '18(1) - 3(11) = -15', gives: '-15 = -15' }, keeps: 'true', ...w('Check with a point of the first line, $(1, 11)$.', 'It fits the second line too, with this c.', 'Comprueba con un punto de la primera recta, $(1, 11)$.', 'También cumple la segunda recta, con esta c.') },
      ],
      proof: 'words',
      because: 'putting 6x + 5 in for y leaves -15 = c',
      answer: 'c = -15',
    },
    {
      id: 'choose-the-number-in-front',
      covers: ['h:m3t2l2h-pr-9'],
      problem: 'For which number $k$ do $kx + 3y = 50$ and $y = -4x + 7$ have no point in common?',
      es: { problem: '¿Para qué número $k$ no tienen $kx + 3y = 50$ y $y = -4x + 7$ ningún punto en común?' },
      start: ['kx + 3y = 50', 'y = -4x + 7'],
      steps: [
        { line: { doing: 'kx + 3(-4x + 7) = 50', gives: 'kx - 12x + 21 = 50' }, keeps: 'words', because: 'y is -4x + 7, and 3(-4x + 7) is -12x + 21', ...w('Put $-4x + 7$ in place of $y$. Leave k as it is.', 'The 3 multiplies both parts.', 'Pon $-4x + 7$ en lugar de $y$. Deja k como está.', 'El 3 multiplica las dos partes.') },
        { line: { doing: '(k - 12)x = 50 - 21', gives: '(k - 12)x = 29' }, keeps: 'words', because: 'kx - 12x is (k - 12)x, and 21 is taken from both sides', ...w('Put the $x$-terms together. Subtract 21.', 'x is multiplied by $k - 12$.', 'Junta los términos con $x$. Resta 21.', 'x está multiplicada por $k - 12$.') },
        { line: { doing: '12 - 12 = 0', gives: 'k = 12' }, keeps: 'words', because: 'at k = 12 the line is 0 = 29, which is never true; at any other k, x is 29 divided by k - 12', ...w('Choose k so that x goes away.', 'With k as 12 the line says 0 = 29. That is never true, so no point fits.', 'Elige k para que x desaparezca.', 'Con k igual a 12 la línea dice 0 = 29. Nunca es verdad, así que ningún punto cumple.') },
      ],
      proof: 'words',
      because: '(k - 12)x = 29 has no solution only when k - 12 is 0',
      answer: 'k = 12',
    },
    /* ---- situations */
    {
      id: 'one-starts-later',
      covers: ['a:m3t2l2-cw-7', 'h:m3t2l2h-cw-7'],
      problem: 'Two printers print 14 pages a minute. The second starts 5 minutes after the first. Write the pages, $y$, of each, $x$ minutes after the first starts.',
      es: { problem: 'Dos impresoras imprimen 14 páginas por minuto. La segunda empieza 5 minutos después de la primera. Escribe las páginas, $y$, de cada una, $x$ minutos después de que empieza la primera.', answer: '$y = 14x$ y $y = 14(x - 5)$.' },
      start: ['y = 14x', 'y = 14(x - 5)'],
      steps: [
        { line: { from: 'y = 14x', doing: '14(20)', gives: '280' }, keeps: 'words', because: '20 minutes at 14 pages a minute', ...w('The first printer has run for x minutes.', 'After 20 minutes it has printed 14 pages, 20 times.', 'La primera impresora ha trabajado x minutos.', 'Después de 20 minutos ha impreso 14 páginas, 20 veces.') },
        { line: { from: 'y = 14(x - 5)', doing: '14(20 - 5)', gives: '210' }, keeps: 'words', because: 'the second has run 5 minutes less, 15 minutes', ...w('The second has run for 5 minutes less.', 'So its time is $x - 5$. At the same moment it has printed 210 pages.', 'La segunda ha trabajado 5 minutos menos.', 'Así que su tiempo es $x - 5$. En el mismo momento ha impreso 210 páginas.') },
        { line: { from: 'y = 14(x - 5)', doing: 'y = 14 \\cdot x - 14 \\cdot 5', gives: 'y = 14x - 70' }, keeps: 'solutions', ...w('Open the group.', '70 is what the first printed before the second began.', 'Abre el grupo.', '70 es lo que imprimió la primera antes de que empezara la segunda.') },
      ],
      proof: 'words',
      because: 'the first has run x minutes and the second x - 5, both at 14 pages a minute',
      answer: 'y = 14x, y = 14(x - 5)',
      answerSays: '$y = 14x$ and $y = 14(x - 5)$.',
    },
    {
      id: 'two-prices-one-total',
      covers: ['a:m3t2l2-cw-9', 'h:m3t2l2h-cw-9'],
      problem: 'Ben buys 9 folders for 33 dollars. Red ones, $r$, cost 2 dollars and blue ones, $b$, cost 5. Write two equations. Are they the same line?',
      es: { problem: 'Ben compra 9 carpetas por 33 dólares. Las rojas, $r$, cuestan 2 dólares y las azules, $b$, cuestan 5. Escribe dos ecuaciones. ¿Son la misma recta?', answer: '$r + b = 9$ y $2r + 5b = 33$. No son la misma recta: sus pendientes son distintas.' },
      start: ['r + b = 9', '2r + 5b = 33'],
      steps: [
        { line: { from: 'r + b = 9', doing: 'r + b - r = 9 - r', gives: 'b = -r + 9' }, keeps: 'solutions', ...w('Count the folders. Then solve for $b$.', 'Red and blue together make 9.', 'Cuenta las carpetas. Luego despeja $b$.', 'Las rojas y las azules juntas son 9.') },
        { line: { from: '2r + 5b = 33', doing: '5b = -2r + 33', gives: 'b = -\\frac{2}{5}r + \\frac{33}{5}' }, keeps: 'solutions', ...w('Now the money. Solve for $b$ again.', '2 for each red one and 5 for each blue one add to 33.', 'Ahora el dinero. Despeja $b$ otra vez.', '2 por cada roja y 5 por cada azul suman 33.') },
        { line: { from: ['b = -r + 9', 'b = -\\frac{2}{5}r + \\frac{33}{5}'], doing: '-1 \\overset{?}{=} -\\frac{2}{5}', gives: '-1 \\ne -\\frac{2}{5}' }, keeps: 'true', ...w('Compare the two slopes.', 'They are different, so these are two lines that cross once.', 'Compara las dos pendientes.', 'Son distintas, así que son dos rectas que se cruzan una vez.') },
      ],
      proof: 'words',
      because: 'the slopes are -1 and -2/5',
      answer: 'r + b = 9, 2r + 5b = 33',
      answerSays: '$r + b = 9$ and $2r + 5b = 33$. They are not the same line: their slopes are different.',
    },
    {
      id: 'how-many-of-each',
      covers: ['a:m3t2l2-cw-12', 'h:m3t2l2h-cw-12', 'a:m3t2l2-pr-4', 'h:m3t2l2h-pr-13'],
      problem: 'A lot has 60 cars, $c$, and motorcycles, $m$. A car has 4 wheels and a motorcycle 2. There are 196 wheels. How many are there of each?',
      es: { problem: 'Un estacionamiento tiene 60 carros, $c$, y motos, $m$. Un carro tiene 4 ruedas y una moto 2. Hay 196 ruedas. ¿Cuántos hay de cada uno?' },
      start: ['c + m = 60', '4c + 2m = 196'],
      steps: [
        { line: { from: 'c + m = 60', doing: 'c + m - c = 60 - c', gives: 'm = 60 - c' }, keeps: 'solutions', ...w('Count the vehicles. Isolate m.', 'The letters stand there with no number in front.', 'Cuenta los vehículos. Despeja m.', 'Ahí las letras no tienen número delante.') },
        { line: { from: ['m = 60 - c', '4c + 2m = 196'], doing: '4c + 2(60 - c) = 196', gives: '2c + 120 = 196' }, keeps: 'words', because: 'm is 60 - c, 2(60 - c) is 120 - 2c, and 4c - 2c is 2c', ...w('Count the wheels. Put $60 - c$ in place of m.', '4 wheels for each car and 2 for each motorcycle add to 196.', 'Cuenta las ruedas. Pon $60 - c$ en lugar de m.', '4 ruedas por carro y 2 por moto suman 196.') },
        lineMove('subtract', '120', '2c + 120 = 196', '2c = 76', 'c'), lineMove('divide', '2', '2c = 76', 'c = 38', 'c'),
        at({ m: 22 }, 'm = 60 - c', 'm = 60 - 38', 'm = 22', w('Put 38 in for c to find m.', 'The rest of the 60 are motorcycles.', 'Pon 38 en lugar de c para hallar m.', 'El resto de los 60 son motos.')),
        both({ c: '38', m: '22' }),
      ],
      answer: 'c = 38, m = 22',
    },
    spidersAndAnts('how-many-of-each-again', ['a:m3t2l2-pr-4'], { spiders: 29, ants: 26 }),
    {
      id: 'what-the-pair-means',
      covers: ['h:m3t2l2h-pr-14'],
      problem: 'Cars, $c$, and motorcycles, $m$, fit $c + m = 60$ and $4c + 2m = 196$. The solution is $(38, 22)$. What does it say?',
      es: { problem: 'Carros, $c$, y motos, $m$, cumplen $c + m = 60$ y $4c + 2m = 196$. La solución es $(38, 22)$. ¿Qué dice?', answer: 'Hay 38 carros y 22 motos: 60 vehículos con 196 ruedas.' },
      start: ['c + m = 60', '4c + 2m = 196'],
      steps: [
        { line: { from: 'c + m = 60', doing: '38 + 22 = 60', gives: '60 = 60' }, keeps: 'true', ...w('The first number is c: 38 cars.', 'With 22 motorcycles that makes 60 vehicles.', 'El primer número es c: 38 carros.', 'Con 22 motos son 60 vehículos.') },
        { line: { from: '4c + 2m = 196', doing: '4(38) + 2(22) = 196', gives: '152 + 44 = 196' }, keeps: 'true', ...w('The second number is m: 22 motorcycles.', 'The cars have 152 wheels and the motorcycles 44.', 'El segundo número es m: 22 motos.', 'Los carros tienen 152 ruedas y las motos 44.') },
      ],
      proof: 'words',
      because: 'the pair is in the order (c, m), and it fits both equations',
      answer: '38, 22',
      answerSays: 'There are 38 cars and 22 motorcycles: 60 vehicles with 196 wheels.',
    },
    {
      id: 'a-mix-at-a-price',
      covers: ['h:m3t2l2h-pr-10'],
      problem: 'A shop mixes tea at 6 dollars a pound, $x$, and at 14, $y$, to make 30 pounds worth 9 a pound. How much of each?',
      es: { problem: 'Una tienda mezcla té de 6 dólares por libra, $x$, y de 14, $y$, para hacer 30 libras que valen 9 por libra. ¿Cuánto de cada uno?' },
      start: ['x + y = 30', '6x + 14y = 9 \\cdot 30'],
      steps: [
        { line: { from: 'x + y = 30', doing: 'x + y - x = 30 - x', gives: 'y = 30 - x' }, keeps: 'solutions', ...w('Add the pounds. Isolate $y$.', 'The two kinds together weigh 30 pounds.', 'Suma las libras. Despeja $y$.', 'Los dos tipos juntos pesan 30 libras.') },
        { line: { from: ['y = 30 - x', '6x + 14y = 9 \\cdot 30'], doing: '6x + 14(30 - x) = 270', gives: '-8x + 420 = 270' }, keeps: 'words', because: 'y is 30 - x, 14(30 - x) is 420 - 14x, 6x - 14x is -8x, and 9 times 30 is 270', ...w('Add what they are worth. Put $30 - x$ in place of $y$.', '30 pounds worth 9 dollars each are worth 270.', 'Suma lo que valen. Pon $30 - x$ en lugar de $y$.', '30 libras que valen 9 dólares cada una valen 270.') },
        { line: { doing: '-8x = -150', gives: 'x = 18.75' }, keeps: 'solutions', ...w('Subtract 420. Then divide by -8.', '18.75 pounds of the first kind.', 'Resta 420. Luego divide entre -8.', '18.75 libras del primer tipo.') },
        at({ y: 11.25 }, 'y = 30 - x', 'y = 30 - 18.75', 'y = 11.25', w('Put 18.75 in for x to find $y$.', 'The rest of the 30 pounds is the second kind.', 'Pon 18.75 en lugar de x para hallar $y$.', 'El resto de las 30 libras es del segundo tipo.')),
        both({ x: '18.75', y: '11.25' }),
      ],
      answer: 'x = 18.75, y = 11.25',
    },
    {
      id: 'lines-from-points',
      covers: ['a:m3t2l2-cw-13', 'h:m3t2l2h-cw-13'],
      problem: 'One line goes through $(0, 4)$ and $(3, 5)$. Another goes through $(0, -2)$ and $(1, 0)$. Where do they cross, exactly?',
      es: { problem: 'Una recta pasa por $(0, 4)$ y $(3, 5)$. Otra pasa por $(0, -2)$ y $(1, 0)$. ¿Dónde se cruzan, exactamente?' },
      start: ['y = \\frac{1}{3}x + 4', 'y = 2x - 2'],
      steps: [
        { plane: { points: [[0, 4], [3, 5]], on: ['y = \\frac{1}{3}x + 4', 'y = \\frac{1}{3}x + 4'], lines: ['y = \\frac{1}{3}x + 4'], arrows: [[[0, 4], [3, 5]]] }, ...w('The first line starts at 4. It goes up 1 for 3 across.', 'So its slope is one third, and its $y$-intercept is 4.', 'La primera recta empieza en 4. Sube 1 por cada 3 a la derecha.', 'Así que su pendiente es un tercio y su intersección con el eje $y$ es 4.') },
        { plane: { points: [[0, -2], [1, 0]], on: ['y = 2x - 2', 'y = 2x - 2'], lines: ['y = 2x - 2'], arrows: [[[0, -2], [1, 0]]] }, ...w('The second starts at -2. It goes up 2 for 1 across.', 'So its slope is 2, and its $y$-intercept is -2.', 'La segunda empieza en -2. Sube 2 por cada 1 a la derecha.', 'Así que su pendiente es 2 y su intersección con el eje $y$ es -2.') },
        { line: { from: ['y = \\frac{1}{3}x + 4', 'y = 2x - 2'], doing: '\\frac{1}{3}x + 4 = 2x - 2', gives: 'x + 12 = 6x - 6' }, keeps: 'words', because: 'both are y; then every term times 3', ...w('Write the right sides equal. Multiply every term by 3.', 'Both are $y$ at the crossing. Times 3, the fraction is gone.', 'Iguala los lados derechos. Multiplica cada término por 3.', 'Los dos son $y$ en el cruce. Por 3, ya no hay fracción.') },
        { line: { doing: '18 = 5x', gives: 'x = \\frac{18}{5}' }, keeps: 'solutions', ...w('Subtract x and add 6. Then divide by 5.', 'The graph could not show this number exactly.', 'Resta x y suma 6. Luego divide entre 5.', 'La gráfica no podría mostrar este número exacto.') },
        at({ y: 26 / 5 }, 'y = 2x - 2', 'y = \\frac{36}{5} - \\frac{10}{5}', 'y = \\frac{26}{5}', w('Put that fraction in for x to find $y$.', '2 times 18 fifths is 36 fifths, and 2 is 10 fifths.', 'Pon esa fracción en lugar de x para hallar $y$.', '2 por 18 quintos es 36 quintos, y 2 es 10 quintos.')),
      ],
      answer: 'x = \\frac{18}{5}, y = \\frac{26}{5}',
    },
    {
      id: 'a-line-from-a-table',
      covers: ['a:m3t2l2-cw-14', 'h:m3t2l2h-cw-14'],
      problem: 'A table has $x$ as 2, 4, 6 and $y$ as 11, 17, 23. Write the equation of the line.',
      es: { problem: 'Una tabla tiene 2, 4, 6 para $x$ y 11, 17, 23 para $y$. Escribe la ecuación de la recta.' },
      start: ['17 = 4m + b', '23 = 6m + b'],
      steps: [
        { line: { from: '\\frac{17 - 11}{4 - 2}', doing: '\\frac{6}{2}', gives: '3' }, keeps: 'value', ...w('Find the slope from the first two rows.', '$y$ goes up 6 while x goes up 2. So $y$ goes up 3 for each 1.', 'Halla la pendiente con las dos primeras filas.', '$y$ sube 6 mientras x sube 2. Así que $y$ sube 3 por cada 1.') },
        { line: { from: '\\frac{23 - 17}{6 - 4}', doing: '\\frac{6}{2}', gives: '3' }, keeps: 'value', ...w('Try the next two rows.', 'It is 3 again, so the points are on one line.', 'Prueba con las dos filas siguientes.', 'Es 3 otra vez, así que los puntos están en una recta.') },
        { line: { from: '11 = 3(2) + b', doing: '11 - 6 = b', gives: 'b = 5' }, keeps: 'solutions', ...w('Put the first row in $y = 3x + b$.', '3 times 2 is 6, and 5 more makes 11.', 'Pon la primera fila en $y = 3x + b$.', '3 por 2 es 6, y 5 más hacen 11.') },
        { line: { from: 'b = 5', doing: 'y = 3x + b', gives: 'y = 3x + 5' }, keeps: 'words', because: 'the slope is 3 and b is 5', ...w('Write the equation.', 'The slope is 3 and the $y$-intercept is 5.', 'Escribe la ecuación.', 'La pendiente es 3 y la intersección con el eje $y$ es 5.') },
      ],
      proof: 'words',
      because: '3 times 2, 4 and 6, plus 5, is 11, 17 and 23',
      answer: 'y = 3x + 5',
    },
    {
      id: 'one-costs-more',
      covers: ['a:m3t2l2-cw-15', 'h:m3t2l2h-cw-15', 'a:m3t2l2-cw-16', 'h:m3t2l2h-cw-16', 'a:m3t2l2-pr-5'],
      problem: 'A boat has 400 seats below, $x$, and 160 on top, $y$. A seat below costs 12 dollars more. When all are sold, 15440 dollars come in. Find both prices.',
      es: { problem: 'Un barco tiene 400 asientos abajo, $x$, y 160 arriba, $y$. Un asiento de abajo cuesta 12 dólares más. Cuando se venden todos, entran 15440 dólares. Halla los dos precios.' },
      start: ['x = y + 12', '400x + 160y = 15440'],
      steps: [
        { line: { from: ['x = y + 12', '400x + 160y = 15440'], doing: '400(y + 12) + 160y = 15440', gives: '560y + 4800 = 15440' }, keeps: 'words', because: 'x is y + 12, 400(y + 12) is 400y + 4800, and 400y + 160y is 560y', ...w('Seats times price add to 15440. Put $y + 12$ in place of x.', 'x is the dearer seat, so it is $y$ and 12 more.', 'Asientos por precio suman 15440. Pon $y + 12$ en lugar de x.', 'x es el asiento más caro, así que es $y$ más 12.') },
        lineMove('subtract', '4800', '560y + 4800 = 15440', '560y = 10640', 'y'), lineMove('divide', '560', '560y = 10640', 'y = 19', 'y'),
        at({ x: 31 }, 'x = y + 12', 'x = 19 + 12', 'x = 31', w('Put 19 in for $y$ to find x.', 'On top a seat is 19 dollars. Below it is 12 more.', 'Pon 19 en lugar de $y$ para hallar x.', 'Arriba un asiento cuesta 19 dólares. Abajo cuesta 12 más.')),
        both({ x: '31', y: '19' }),
      ],
      answer: 'x = 31, y = 19',
    },
    {
      id: 'two-parts-of-a-whole',
      covers: ['h:m3t2l2h-pr-6', 'a:m3t2l2-pr-5'],
      problem: 'A rope of 67 feet is cut in two. The long part, $p$, is 13 feet longer than the short part, $s$. How long is each?',
      es: { problem: 'Una cuerda de 67 pies se corta en dos. La parte larga, $p$, mide 13 pies más que la corta, $s$. ¿Cuánto mide cada una?' },
      start: ['p = s + 13', 'p + s = 67'],
      steps: [
        { line: { from: ['p = s + 13', 'p + s = 67'], doing: 's + 13 + s = 67', gives: '2s + 13 = 67' }, keeps: 'words', because: 'p is s + 13, and s + s is 2s', ...w('The parts add to 67. Put $s + 13$ in place of p.', 'Now there is only one letter.', 'Las partes suman 67. Pon $s + 13$ en lugar de p.', 'Ahora hay una sola letra.') },
        lineMove('subtract', '13', '2s + 13 = 67', '2s = 54', 's'), lineMove('divide', '2', '2s = 54', 's = 27', 's'),
        at({ p: 40 }, 'p = s + 13', 'p = 27 + 13', 'p = 40', w('Put 27 in for s to find p.', 'The long part is 13 feet more.', 'Pon 27 en lugar de s para hallar p.', 'La parte larga mide 13 pies más.')),
        both({ p: '40', s: '27' }),
      ],
      answer: 'p = 40, s = 27',
    },
    {
      id: 'two-parts-of-a-whole-again',
      covers: ['h:m3t2l2h-pr-6', 'a:m3t2l2-pr-5'],
      problem: 'A rope of 85 feet is cut in two. The long part, $p$, is 21 feet longer than the short part, $s$. How long is each?',
      es: { problem: 'Una cuerda de 85 pies se corta en dos. La parte larga, $p$, mide 21 pies más que la corta, $s$. ¿Cuánto mide cada una?' },
      start: ['p = s + 21', 'p + s = 85'],
      steps: [
        { line: { from: ['p = s + 21', 'p + s = 85'], doing: 's + 21 + s = 85', gives: '2s + 21 = 85' }, keeps: 'words', because: 'p is s + 21, and s + s is 2s', ...w('The parts add to 85. Put $s + 21$ in place of p.', 'Now there is only one letter.', 'Las partes suman 85. Pon $s + 21$ en lugar de p.', 'Ahora hay una sola letra.') },
        lineMove('subtract', '21', '2s + 21 = 85', '2s = 64', 's'), lineMove('divide', '2', '2s = 64', 's = 32', 's'),
        at({ p: 53 }, 'p = s + 21', 'p = 32 + 21', 'p = 53', w('Put 32 in for s to find p.', 'The long part is 21 feet more.', 'Pon 32 en lugar de s para hallar p.', 'La parte larga mide 21 pies más.')),
        both({ p: '53', s: '32' }),
      ],
      answer: 'p = 53, s = 32',
    },
    sameCost('when-two-plans-cost-the-same', ['a:m3t2l2-pr-6', 'h:m3t2l2h-pr-5', 'h:m3t2l2h-pr-6'], { a: 22, b: 34, d: 13, v: 13, what: ['One pool', 'Another', 'visit'], es: ['Una piscina', 'Otra', 'visita'] }),
    sameCost('when-two-plans-cost-the-same-again', ['a:m3t2l2-pr-6', 'h:m3t2l2h-pr-5', 'h:m3t2l2h-pr-6'], { a: 10, b: 18, d: 6, v: 14, what: ['One pool', 'Another', 'visit'], es: ['Una piscina', 'Otra', 'visita'] }),
    twoBaskets('two-baskets-two-totals', ['a:m3t2l2-cw-17', 'h:m3t2l2h-cw-17', 'a:m3t2l2-pr-14'], { p: 4, q: 4, r: 4, s: 13, h: 11 }),
    {
      id: 'use-the-prices-you-found',
      covers: ['a:m3t2l2-cw-18', 'a:m3t2l2-pr-16'],
      problem: 'A shirt costs 13 dollars and a hat 16. What do $4$ shirts and $2$ hats cost?',
      es: { problem: 'Una camisa cuesta 13 dólares y una gorra 16. ¿Cuánto cuestan $4$ camisas y $2$ gorras?' },
      start: '4(13) + 2(16)',
      steps: [
        { line: { doing: '4 \\cdot 13 + 2 \\cdot 16', gives: '52 + 32' }, keeps: 'value', ...w('Multiply each price by how many.', '4 shirts are 52 dollars, and 2 hats are 32.', 'Multiplica cada precio por la cantidad.', '4 camisas son 52 dólares, y 2 gorras son 32.') },
        { line: { doing: '50 + 30 + 2 + 2', gives: '84' }, keeps: 'value', ...w('Add the two parts: tens first, then ones.', 'The total is 84 dollars.', 'Suma las dos partes: primero decenas, luego unidades.', 'El total es 84 dólares.') },
      ],
      answer: '84',
    },
    {
      id: 'the-question-asks-for-more',
      covers: ['h:m3t2l2h-pr-15'],
      problem: 'If $y = 3x - 20$ and $2x + y = 45$, what is $x + y$?',
      es: { problem: 'Si $y = 3x - 20$ y $2x + y = 45$, ¿cuánto es $x + y$?', answer: '$x + y = 32$' },
      start: ['y = 3x - 20', '2x + y = 45'],
      steps: [
        { line: { doing: '2x + 3x - 20 = 45', gives: '5x - 20 = 45' }, keeps: 'words', because: 'y is 3x - 20', ...w('Put $3x - 20$ in place of $y$.', '$2x$ and $3x$ make $5x$.', 'Pon $3x - 20$ en lugar de $y$.', '$2x$ y $3x$ hacen $5x$.') },
        move('add', '20', ...alone('x')), move('divide', '5', ...found('x')),
        at({ y: 19 }, 'y = 3x - 20', 'y = 3(13) - 20', 'y = 19', w('Put 13 in for x to find $y$.', 'You are not done yet: read again what is asked.', 'Pon 13 en lugar de x para hallar $y$.', 'Todavía no has terminado: lee otra vez qué se pide.')),
        { line: { from: 'x + y', doing: '13 + 19', gives: '32' }, keeps: 'value', with: { x: 13, y: 19 }, ...w('Add x and $y$.', 'That is what the question asks for.', 'Suma x e $y$.', 'Eso es lo que se pide.') },
      ],
      proof: 'words',
      because: 'x is 13 and y is 19, which fit both equations',
      answer: '32',
      answerSays: '$x + y = 32$',
    },
    /* ---- the work of others, and which way to begin */
    {
      id: 'put-in-for-the-wrong-letter',
      covers: ['a:m3t2l2-pr-10', 'h:m3t2l2h-pr-11'],
      problem: 'Eva has $x = 3y + 2$ and $5x + y = 106$. She wrote $5x + (3y + 2) = 106$. Is it right?',
      es: { problem: 'Eva tiene $x = 3y + 2$ y $5x + y = 106$. Escribió $5x + (3y + 2) = 106$. ¿Está bien?', answer: 'No. $3y + 2$ es x, no y. Debe ser $5(3y + 2) + y = 106$, y entonces $y = 6$ y $x = 20$.' },
      start: ['x = 3y + 2', '5x + y = 106'],
      steps: [
        { line: { from: ['x = 3y + 2', '5x + y = 106'], doing: '5x + (3y + 2) = 106', gives: '5x + 3y + 2 = 106' }, keeps: 'words', because: 'this is what she wrote: 3y + 2 in place of y, though it is x', ...w('Look for what she replaced.', 'She put $3y + 2$ where $y$ was. But $3y + 2$ is equal to x.', 'Busca lo que cambió.', 'Puso $3y + 2$ donde estaba $y$. Pero $3y + 2$ es igual a x.') },
        { line: { from: ['x = 3y + 2', '5x + y = 106'], doing: '5(3y + 2) + y = 106', gives: '16y + 10 = 106' }, keeps: 'words', because: 'x is 3y + 2, 5(3y + 2) is 15y + 10, and 15y + y is 16y', ...w('Put it where x is. Now there is only $y$.', 'One letter left is a good sign. Hers still had two.', 'Ponlo donde está x. Ahora solo hay $y$.', 'Que quede una letra es buena señal. En lo suyo quedaban dos.') },
        lineMove('subtract', '10', '16y + 10 = 106', '16y = 96', 'y'), lineMove('divide', '16', '16y = 96', 'y = 6', 'y'),
        at({ x: 20 }, 'x = 3y + 2', 'x = 3(6) + 2', 'x = 20', w('Put 6 in for $y$ to find x.', 'Use the equation that already says what x is.', 'Pon 6 en lugar de $y$ para hallar x.', 'Usa la ecuación que ya dice cuánto es x.')),
        both({ x: '20', y: '6' }),
      ],
      answer: 'x = 20, y = 6',
      answerSays: 'No. $3y + 2$ is x, not y. It should be $5(3y + 2) + y = 106$, and then $y = 6$ and $x = 20$.',
    },
    {
      id: 'which-letter-is-quickest',
      covers: ['a:m3t2l2-pr-11', 'h:m3t2l2h-pr-12'],
      problem: 'Which letter would you isolate first in $6x + y = 97$ and $5x - 4y = 47$? Then solve.',
      es: { problem: '¿Qué letra despejarías primero en $6x + y = 97$ y $5x - 4y = 47$? Luego resuelve.', answer: '$y$ en la primera ecuación. La solución es $(15, 7)$.' },
      start: ['6x + y = 97', '5x - 4y = 47'],
      steps: [
        { line: { from: ['6x + y = 97', '5x - 4y = 47'], doing: ['6x = 97 - y', '5x = 4y + 47'], gives: ['x = \\frac{97 - y}{6}', 'x = \\frac{4y + 47}{5}'] }, keeps: 'solutions', ...w('See what happens with x in each one.', 'x has a number in front both times, so a fraction comes.', 'Mira qué pasa con x en cada una.', 'x tiene un número delante las dos veces, así que sale una fracción.') },
        { line: { from: '6x + y = 97', doing: '6x + y - 6x = 97 - 6x', gives: 'y = 97 - 6x' }, keeps: 'solutions', ...w('Now try $y$ in the first one.', 'One move, and no fraction. This is the quick way.', 'Ahora prueba con $y$ en la primera.', 'Un paso, y sin fracción. Este es el camino rápido.') },
        { line: { from: ['y = 97 - 6x', '5x - 4y = 47'], doing: '5x - 4(97 - 6x) = 47', gives: '29x - 388 = 47' }, keeps: 'words', because: 'y is 97 - 6x, -4(97 - 6x) is -388 + 24x, and 5x + 24x is 29x', ...w('Put it in place of $y$ in the other equation.', '$5x$ and $24x$ make $29x$.', 'Ponlo en lugar de $y$ en la otra ecuación.', '$5x$ y $24x$ hacen $29x$.') },
        move('add', '388', ...alone('x')), move('divide', '29', ...found('x')),
        at({ y: 7 }, 'y = 97 - 6x', 'y = 97 - 6(15)', 'y = 7', w('Put 15 in for x to find $y$.', 'Use the equation where $y$ is alone.', 'Pon 15 en lugar de x para hallar $y$.', 'Usa la ecuación donde $y$ está sola.')),
        both({ x: '15', y: '7' }),
      ],
      answer: 'x = 15, y = 7',
      answerSays: '$y$ in the first equation. The solution is $(15, 7)$.',
    },
  ],
};
