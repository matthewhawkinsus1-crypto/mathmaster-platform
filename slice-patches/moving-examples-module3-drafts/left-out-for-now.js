// Not shown by the player yet: it cannot tell the answer of these seven questions, so it shows them no written example.
// Kept for the day it can. They use the helpers of the file each came from.
export const leftOut = [
// from module3-t1-l3.js
    {
      id: 'what-each-part-means',
      covers: ['a:m3l3-cw-2', 'a:m3l3-pr-15'],
      problem: 'A boat trip costs $45h + 60$ dollars for $h$ hours. What does each part mean?',
      es: { problem: 'Un paseo en bote cuesta $45h + 60$ dólares por $h$ horas. ¿Qué significa cada parte?', answer: '45 son los dólares por cada hora, $45h$ son los dólares de todas las horas y 60 son los dólares que se pagan aunque no pase ninguna hora.' },
      start: '45h + 60',
      steps: [
        { line: { from: '45h + 60', doing: '45(0) + 60', gives: '60' }, keeps: 'value', with: { h: 0 }, ...w('Put 0 in for h.', 'With no hours, 60 dollars are left. They do not depend on h.', 'Pon 0 en lugar de h.', 'Sin horas quedan 60 dólares. No dependen de h.') },
        { line: { from: '45h + 60', doing: '45(1) + 60', gives: '105' }, keeps: 'value', with: { h: 1 }, ...w('Put 1 in for h.', 'One hour more costs 45 dollars more. So 45 is in dollars per hour.', 'Pon 1 en lugar de h.', 'Una hora más cuesta 45 dólares más. Así que 45 está en dólares por hora.') },
        { line: { from: '45h + 60', doing: '45(2) + 60', gives: '150' }, keeps: 'value', with: { h: 2 }, ...w('Put 2 in for h.', 'It goes up by 45 dollars again. The part $45h$ is in dollars too.', 'Pon 2 en lugar de h.', 'Sube 45 dólares otra vez. La parte $45h$ también son dólares.') },
      ],
      proof: 'words',
      because: 'the value is 60 at h = 0 and goes up by 45 for each hour',
      answer: '45, 45h, 60',
      answerSays: '45 is the dollars for each hour, $45h$ is the dollars for all the hours, and 60 is the dollars paid even with no hours.',
    },
// from module3-t2-l1.js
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
// from module3-t2-l1.js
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
// from module3-t2-l2.js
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
];
