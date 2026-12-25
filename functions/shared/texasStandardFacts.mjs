// WHAT MATHMASTER KNOWS ABOUT EACH TEXAS STANDARD, WITHOUT ITS OFFICIAL WORDING:
// its code, course, strand and classification, and how the courses connect.
//
// A first load needs these for every student and teacher. It does not need the
// wording of 272 standards, which was most of what it downloaded, so that is
// in texasStandardDescriptions.mjs and comes after the first screen is drawn
// (src/platform/path/standardsText.js).
//
// WHICH ONE TO IMPORT. texasStandards.mjs is still the whole registry: it is
// this file with each `description` put on its standard. Import that one
// everywhere, on the server too. Import THIS one only in a module the first
// load needs, and never read `description` there: until the wording is here
// a standard has none.


export const TEXAS_PERFORMANCE_LEVELS = [
  {
    key: 'didNotMeet',
    label: 'Did Not Meet Grade Level',
    shortLabel: 'Did Not Meet',
    description: 'Needs significant, ongoing academic intervention to demonstrate the assessed knowledge and skills.',
  },
  {
    key: 'approaches',
    label: 'Approaches Grade Level',
    shortLabel: 'Approaches',
    description: 'Shows developing command of the assessed knowledge and skills and is likely to benefit from targeted intervention.',
  },
  {
    key: 'meets',
    label: 'Meets Grade Level',
    shortLabel: 'Meets',
    description: 'Shows solid command of the assessed knowledge and skills and a high likelihood of success with limited targeted support.',
  },
  {
    key: 'masters',
    label: 'Masters Grade Level',
    shortLabel: 'Masters',
    description: 'Shows strong command and can apply the assessed knowledge and skills in varied contexts with little or no intervention.',
  },
];

export const TEXAS_MATH_COURSES = [
  { id: 'grade6', label: 'Grade 6', shortLabel: '6', order: 6, registryStatus: 'active', rule: '19 TAC §111.26', prerequisiteCourseIds: [] },
  { id: 'grade7', label: 'Grade 7', shortLabel: '7', order: 7, registryStatus: 'active', rule: '19 TAC §111.27', prerequisiteCourseIds: [] },
  { id: 'grade8', label: 'Grade 8', shortLabel: '8', order: 8, registryStatus: 'active', rule: '19 TAC §111.28', prerequisiteCourseIds: [] },
  { id: 'algebra1', label: 'Algebra I', shortLabel: 'Alg I', order: 9, registryStatus: 'active', rule: '19 TAC §111.39', prerequisiteCourseIds: ['grade8'] },
  { id: 'geometry', label: 'Geometry', shortLabel: 'Geo', order: 10, registryStatus: 'planned', rule: '19 TAC §111.41', prerequisiteCourseIds: ['algebra1'] },
  { id: 'algebra2', label: 'Algebra II', shortLabel: 'Alg II', order: 11, registryStatus: 'active', rule: '19 TAC §111.40', prerequisiteCourseIds: ['algebra1'] },
  { id: 'precalculus', label: 'Precalculus', shortLabel: 'Precal', order: 12, registryStatus: 'planned', rule: '19 TAC §111.42', prerequisiteCourseIds: ['algebra1', 'geometry', 'algebra2'] },
];

export const ALGEBRA_I_REPORTING_CATEGORIES = {
  1: 'Number and Algebraic Methods',
  2: 'Describing and Graphing Linear Functions, Equations and Inequalities',
  3: 'Writing and Solving Linear Functions, Equations and Inequalities',
  4: 'Quadratic Functions and Equations',
  5: 'Exponential Functions and Equations',
};

export const ALGEBRA_II_STRANDS = {
  1: 'Mathematical Process Standards',
  2: 'Attributes of Functions and Their Inverses',
  3: 'Systems of Equations and Inequalities',
  4: 'Quadratic and Square Root Functions, Equations, and Inequalities',
  5: 'Exponential and Logarithmic Functions and Equations',
  6: 'Cubic, Cube Root, Absolute Value, and Rational Functions, Equations, and Inequalities',
  7: 'Number and Algebraic Methods',
  8: 'Data',
};

const algebraIProcess = (code) => ({
  code,
  courseId: 'algebra1',
  course: 'Algebra I',
  strand: 1,
  strandLabel: 'Mathematical Process Standards',
  classification: 'process',
  reportingCategory: null,
});

const algebraIContent = (code, strand, reportingCategory, classification) => ({
  code,
  courseId: 'algebra1',
  course: 'Algebra I',
  strand,
  // The label is the STAAR REPORTING CATEGORY, so it is keyed off the reporting
  // category and nothing else. The previous guard also required the TEKS strand
  // number to be 2-5, which silently blanked every standard from A.6 onward —
  // all of quadratics (RC 4) and all of exponentials (RC 5), 26 of Algebra I's
  // 49 standards. Two things depended on it: the student-facing "what this
  // question is building" dialog, which lost its category line for half the
  // course, and the weekly Path's variety logic, which had no strand to spread
  // work across. Process standards carry no reporting category and stay null.
  strandLabel: reportingCategory ? (ALGEBRA_I_REPORTING_CATEGORIES[reportingCategory] || null) : null,
  classification,
  reportingCategory,
});

// Algebra I TEKS in 19 TAC §111.39. Readiness/supporting classifications follow
// the current Algebra I STAAR blueprint structure. Process standards are tracked separately.
export const ALGEBRA_I_TEKS = [
  algebraIProcess('A.1A'),
  algebraIProcess('A.1B'),
  algebraIProcess('A.1C'),
  algebraIProcess('A.1D'),
  algebraIProcess('A.1E'),
  algebraIProcess('A.1F'),
  algebraIProcess('A.1G'),

  algebraIContent('A.2A', 2, 3, 'readiness'),
  algebraIContent('A.2B', 2, 3, 'supporting'),
  algebraIContent('A.2C', 2, 3, 'readiness'),
  algebraIContent('A.2D', 2, 3, 'supporting'),
  algebraIContent('A.2E', 2, 3, 'supporting'),
  algebraIContent('A.2F', 2, 3, 'supporting'),
  algebraIContent('A.2G', 2, 3, 'supporting'),
  algebraIContent('A.2H', 2, 3, 'supporting'),
  algebraIContent('A.2I', 2, 3, 'readiness'),

  algebraIContent('A.3A', 3, 2, 'supporting'),
  algebraIContent('A.3B', 3, 2, 'readiness'),
  algebraIContent('A.3C', 3, 2, 'readiness'),
  algebraIContent('A.3D', 3, 2, 'readiness'),
  algebraIContent('A.3E', 3, 2, 'supporting'),
  algebraIContent('A.3F', 3, 2, 'supporting'),
  algebraIContent('A.3G', 3, 2, 'supporting'),
  algebraIContent('A.3H', 3, 2, 'supporting'),

  algebraIContent('A.4A', 4, 2, 'supporting'),
  algebraIContent('A.4B', 4, 2, 'supporting'),
  algebraIContent('A.4C', 4, 2, 'supporting'),

  algebraIContent('A.5A', 5, 3, 'readiness'),
  algebraIContent('A.5B', 5, 3, 'supporting'),
  algebraIContent('A.5C', 5, 3, 'readiness'),

  algebraIContent('A.6A', 6, 4, 'readiness'),
  algebraIContent('A.6B', 6, 4, 'supporting'),
  algebraIContent('A.6C', 6, 4, 'supporting'),

  algebraIContent('A.7A', 7, 4, 'readiness'),
  algebraIContent('A.7B', 7, 4, 'supporting'),
  algebraIContent('A.7C', 7, 4, 'readiness'),

  algebraIContent('A.8A', 8, 4, 'readiness'),
  algebraIContent('A.8B', 8, 4, 'supporting'),

  algebraIContent('A.9A', 9, 5, 'supporting'),
  algebraIContent('A.9B', 9, 5, 'supporting'),
  algebraIContent('A.9C', 9, 5, 'readiness'),
  algebraIContent('A.9D', 9, 5, 'readiness'),
  algebraIContent('A.9E', 9, 5, 'supporting'),

  algebraIContent('A.10A', 10, 1, 'supporting'),
  algebraIContent('A.10B', 10, 1, 'supporting'),
  algebraIContent('A.10C', 10, 1, 'supporting'),
  algebraIContent('A.10D', 10, 1, 'supporting'),
  algebraIContent('A.10E', 10, 1, 'readiness'),
  algebraIContent('A.10F', 10, 1, 'supporting'),

  algebraIContent('A.11A', 11, 1, 'supporting'),
  algebraIContent('A.11B', 11, 1, 'readiness'),

  algebraIContent('A.12A', 12, 1, 'supporting'),
  algebraIContent('A.12B', 12, 1, 'supporting'),
  algebraIContent('A.12C', 12, 1, 'supporting'),
  algebraIContent('A.12D', 12, 1, 'supporting'),
  algebraIContent('A.12E', 12, 1, 'supporting'),
];

const algebraIIProcess = (code) => ({
  code,
  courseId: 'algebra2',
  course: 'Algebra II',
  strand: 1,
  strandLabel: ALGEBRA_II_STRANDS[1],
  classification: 'process',
  reportingCategory: null,
});

const algebraIIContent = (code, strand) => ({
  code,
  courseId: 'algebra2',
  course: 'Algebra II',
  strand,
  strandLabel: ALGEBRA_II_STRANDS[strand],
  classification: 'content',
  reportingCategory: null,
});

// Algebra II TEKS in 19 TAC §111.40. Algebra II currently has no STAAR EOC
// blueprint, so MathMaster does not invent readiness/supporting labels for these standards.
export const ALGEBRA_II_TEKS = [
  algebraIIProcess('A2.1A'),
  algebraIIProcess('A2.1B'),
  algebraIIProcess('A2.1C'),
  algebraIIProcess('A2.1D'),
  algebraIIProcess('A2.1E'),
  algebraIIProcess('A2.1F'),
  algebraIIProcess('A2.1G'),

  algebraIIContent('A2.2A', 2),
  algebraIIContent('A2.2B', 2),
  algebraIIContent('A2.2C', 2),
  algebraIIContent('A2.2D', 2),

  algebraIIContent('A2.3A', 3),
  algebraIIContent('A2.3B', 3),
  algebraIIContent('A2.3C', 3),
  algebraIIContent('A2.3D', 3),
  algebraIIContent('A2.3E', 3),
  algebraIIContent('A2.3F', 3),
  algebraIIContent('A2.3G', 3),

  algebraIIContent('A2.4A', 4),
  algebraIIContent('A2.4B', 4),
  algebraIIContent('A2.4C', 4),
  algebraIIContent('A2.4D', 4),
  algebraIIContent('A2.4E', 4),
  algebraIIContent('A2.4F', 4),
  algebraIIContent('A2.4G', 4),
  algebraIIContent('A2.4H', 4),

  algebraIIContent('A2.5A', 5),
  algebraIIContent('A2.5B', 5),
  algebraIIContent('A2.5C', 5),
  algebraIIContent('A2.5D', 5),
  algebraIIContent('A2.5E', 5),

  algebraIIContent('A2.6A', 6),
  algebraIIContent('A2.6B', 6),
  algebraIIContent('A2.6C', 6),
  algebraIIContent('A2.6D', 6),
  algebraIIContent('A2.6E', 6),
  algebraIIContent('A2.6F', 6),
  algebraIIContent('A2.6G', 6),
  algebraIIContent('A2.6H', 6),
  algebraIIContent('A2.6I', 6),
  algebraIIContent('A2.6J', 6),
  algebraIIContent('A2.6K', 6),
  algebraIIContent('A2.6L', 6),

  algebraIIContent('A2.7A', 7),
  algebraIIContent('A2.7B', 7),
  algebraIIContent('A2.7C', 7),
  algebraIIContent('A2.7D', 7),
  algebraIIContent('A2.7E', 7),
  algebraIIContent('A2.7F', 7),
  algebraIIContent('A2.7G', 7),
  algebraIIContent('A2.7H', 7),
  algebraIIContent('A2.7I', 7),

  algebraIIContent('A2.8A', 8),
  algebraIIContent('A2.8B', 8),
  algebraIIContent('A2.8C', 8),
];

// Grades 6 to 8, 19 TAC §§111.26-111.28: each section's number and the letters
// under it ('' is a section with no letters, such as 7.2). Section 1 is the
// process standards, stored apart from the course's content. MathMaster does
// not invent STAAR readiness or supporting labels here.
const middleSchool = (grade, sections) => sections.flatMap(([strand, letters]) => (letters ? [...letters] : ['']).map((letter) => ({
  code: `${grade}.${strand}${letter}`,
  courseId: `grade${grade}`,
  course: `Grade ${grade}`,
  strand,
  classification: strand === 1 ? 'process' : 'content',
  reportingCategory: null,
})));

export const GRADE_6_TEKS = middleSchool(6, [
  [1, 'ABCDEFG'], [2, 'ABCDE'], [3, 'ABCDE'], [4, 'ABCDEFGH'], [5, 'ABC'], [6, 'ABC'], [7, 'ABCD'], [8, 'ABCD'], [9, 'ABC'], [10, 'AB'], [11, ''], [12, 'ABCD'], [13, 'AB'], [14, 'ABCDEFGH'],
]);
export const GRADE_7_TEKS = middleSchool(7, [
  [1, 'ABCDEFG'], [2, ''], [3, 'AB'], [4, 'ABCDE'], [5, 'ABC'], [6, 'ABCDEFGHI'], [7, ''], [8, 'ABC'], [9, 'ABCD'], [10, 'ABC'], [11, 'ABC'], [12, 'ABC'], [13, 'ABCDEF'],
]);
export const GRADE_8_TEKS = middleSchool(8, [
  [1, 'ABCDEFG'], [2, 'ABCD'], [3, 'ABC'], [4, 'ABC'], [5, 'ABCDEFGHI'], [6, 'ABC'], [7, 'ABCD'], [8, 'ABCD'], [9, ''], [10, 'ABCD'], [11, 'ABC'], [12, 'ABCDEFG'],
]);

export const TEXAS_STANDARDS_BY_COURSE = {
  grade6: GRADE_6_TEKS,
  grade7: GRADE_7_TEKS,
  grade8: GRADE_8_TEKS,
  algebra1: ALGEBRA_I_TEKS,
  algebra2: ALGEBRA_II_TEKS,
};

export const TEXAS_MATH_ACTIVE_COURSES = TEXAS_MATH_COURSES.filter((course) => TEXAS_STANDARDS_BY_COURSE[course.id]?.length);
export const ALL_TEXAS_MATH_STANDARDS = Object.values(TEXAS_STANDARDS_BY_COURSE).flat();

const STANDARD_LOOKUP = new Map(ALL_TEXAS_MATH_STANDARDS.map((standard) => [standard.code, standard]));

export const normalizeTeksCode = (value) => {
  const raw = String(value ?? '').trim().toUpperCase().replace(/\s+/g, '');
  if (!raw) return '';

  // Middle school: 6.6A, 7.7, 8.5I, and parenthesized forms such as 8.5(I).
  const middleSchool = raw.match(/^([6-8])\.?([0-9]{1,2})(?:\.?\(?([A-Z])\)?)?$/);
  if (middleSchool) return `${middleSchool[1]}.${Number(middleSchool[2])}${middleSchool[3] || ''}`;

  // Algebra II: A2.4F, A2.4(F), 2A.4F, 2A.4(F), A2.4.F.
  const algebraII = raw.match(/^(?:A2|2A)\.?([1-8])\.?\(?([A-Z])\)?$/);
  if (algebraII) return `A2.${Number(algebraII[1])}${algebraII[2]}`;

  // TEA Algebra I answer-key export format, e.g. A1.3.2.I -> A.2I.
  const assessedFormat = raw.match(/^A1\.([1-5])\.(\d{1,2})\.([A-Z])$/);
  if (assessedFormat) return `A.${Number(assessedFormat[2])}${assessedFormat[3]}`;

  // Algebra I: A.2A, A2A, A.2(A), A.2.A.
  const algebraI = raw.match(/^A\.?([0-9]{1,2})\.?\(?([A-Z])\)?$/);
  if (algebraI) return `A.${Number(algebraI[1])}${algebraI[2]}`;

  return raw;
};

export const getTexasStandard = (code) => STANDARD_LOOKUP.get(normalizeTeksCode(code)) || null;

export const getTexasStandards = (codes = []) => (Array.isArray(codes) ? codes : [codes])
  .map((code) => getTexasStandard(code))
  .filter(Boolean);

export const getTexasCourse = (courseId) => TEXAS_MATH_COURSES.find((course) => course.id === courseId) || null;

export const getTexasCoursePrerequisites = (courseId) => (getTexasCourse(courseId)?.prerequisiteCourseIds || []).map(getTexasCourse).filter(Boolean);

export const getTexasStandardsForCourse = (courseId) => TEXAS_STANDARDS_BY_COURSE[courseId] || [];

export const inferTexasCourseIdFromTeks = (code) => getTexasStandard(code)?.courseId || null;

export const getAlgebraITeksByClassification = (classification) => ALGEBRA_I_TEKS
  .filter((standard) => standard.classification === classification);

export const isKnownAlgebraITeks = (code) => getTexasStandard(code)?.courseId === 'algebra1';
export const isKnownAlgebraIITeks = (code) => getTexasStandard(code)?.courseId === 'algebra2';
export const isKnownMiddleSchoolTeks = (code) => ['grade6', 'grade7', 'grade8'].includes(getTexasStandard(code)?.courseId);
export const isKnownTexasMathTeks = (code) => Boolean(getTexasStandard(code));

// Vertical links are instructional connections, not a TEA claim that one standard
// is the exclusive prerequisite of another. They preserve the grade-level target
// while giving MathMaster a transparent route to prior-course support.
export const TEXAS_VERTICAL_ALIGNMENT = {
  // Algebra I <- Grade 8 foundations
  'A.2A': ['8.5G', '8.5H', '8.5I'],
  'A.2B': ['8.4A', '8.4C', '8.5I'],
  'A.2C': ['8.4C', '8.5A', '8.5B', '8.5I'],
  'A.2D': ['8.5A', '8.5E', '8.5F'],
  'A.2E': ['8.4A', '8.5I'],
  'A.2F': ['8.4A', '8.5I'],
  'A.2G': ['8.4A', '8.5I'],
  'A.2H': ['8.8A', '8.8C'],
  'A.2I': ['8.5I', '8.9'],
  'A.3A': ['8.4A', '8.4C'],
  'A.3B': ['8.4B', '8.4C'],
  'A.3C': ['8.4B', '8.4C', '8.5A', '8.5B', '8.5I'],
  'A.3D': ['8.8A', '8.8C'],
  'A.3E': ['8.5A', '8.5B', '8.10C'],
  'A.3F': ['8.5I', '8.9'],
  'A.3G': ['8.5I', '8.9'],
  'A.3H': ['8.8A', '8.8C'],
  'A.4A': ['8.11A'],
  'A.4B': ['8.11A'],
  'A.4C': ['8.5C', '8.5D', '8.11A'],
  'A.5A': ['8.8A', '8.8C'],
  'A.5B': ['8.8A', '8.8C'],
  'A.5C': ['8.5I', '8.9'],
  'A.6A': ['8.5G', '8.5H'],
  'A.6B': ['8.5G', '8.8C'],
  'A.6C': ['8.5G', '8.8C'],
  'A.7A': ['8.5G', '8.5I'],
  'A.7B': ['8.7C', '8.8C'],
  'A.7C': ['8.10A', '8.10C'],
  'A.8A': ['8.2B', '8.8C'],
  'A.8B': ['8.5C', '8.5D', '8.11A'],
  'A.9A': ['8.5G', '8.5H'],
  'A.9B': ['8.5H', '8.12C', '8.12D'],
  'A.9C': ['8.5G', '8.5H', '8.12C', '8.12D'],
  'A.9D': ['8.5G', '8.5H'],
  'A.9E': ['8.5C', '8.5D', '8.11A'],
  'A.10A': ['7.3A', '7.3B', '7.7'],
  'A.10B': ['7.3A', '7.3B', '7.7'],
  'A.10C': ['7.3A', '7.3B', '7.7'],
  'A.10D': ['7.7', '7.11A'],
  'A.10E': ['7.7', '7.11A'],
  'A.10F': ['7.7', '7.11A'],
  'A.11A': ['8.2B', '7.3A'],
  'A.11B': ['6.7A', '6.7D', '8.2C'],
  'A.12A': ['8.5G', '8.5H', '8.5I'],
  'A.12B': ['8.5G', '8.5I'],
  'A.12C': ['8.5G', '8.12C', '8.12D'],
  'A.12D': ['8.5G', '8.12C', '8.12D'],
  'A.12E': ['8.5G', '8.5H'],

  // Grade 8 <- Grade 7 foundations (selected high-leverage vertical links)
  '8.2A': ['7.2'],
  '8.2D': ['7.2', '7.3A'],
  '8.4A': ['7.4A', '7.4B', '7.4C', '7.7'],
  '8.4B': ['7.4A', '7.4B', '7.4C', '7.7'],
  '8.4C': ['7.4A', '7.4B', '7.4C', '7.7'],
  '8.5A': ['7.4A', '7.4C', '7.7'],
  '8.5B': ['7.7'],
  '8.5E': ['7.4A', '7.4B', '7.4C'],
  '8.5F': ['7.4A', '7.4C', '7.7'],
  '8.5G': ['7.7'],
  '8.5H': ['7.7'],
  '8.5I': ['7.4A', '7.7'],
  '8.8A': ['7.10A', '7.10B', '7.11A'],
  '8.8C': ['7.11A', '7.11B'],
  '8.9': ['7.7', '7.11A'],
  '8.11A': ['7.12A', '7.12B', '7.12C'],
  '8.12C': ['7.13E'],
  '8.12D': ['7.13E'],

  // Grade 7 <- Grade 6 foundations (selected high-leverage vertical links)
  '7.2': ['6.2A', '6.2C', '6.2D'],
  '7.3A': ['6.3D', '6.3E'],
  '7.3B': ['6.3A', '6.3D', '6.3E'],
  '7.4A': ['6.4B', '6.4D', '6.5A', '6.6C'],
  '7.4B': ['6.4B', '6.4D', '6.5A'],
  '7.4C': ['6.4C', '6.4D', '6.5A'],
  '7.7': ['6.6A', '6.6B', '6.6C'],
  '7.10A': ['6.9A', '6.9C'],
  '7.10B': ['6.9B'],
  '7.11A': ['6.10A', '6.10B'],
  '7.11B': ['6.10B'],
  '7.12A': ['6.12A', '6.12B', '6.12C'],
  '7.12B': ['6.13A', '6.13B'],
  '7.12C': ['6.12A', '6.13A'],
  '7.13E': ['6.5B', '6.14D'],

  'A2.2A': ['A.3C', 'A.6A', 'A.7A', 'A.9A', 'A.9D', 'A.12A', 'A.12B'],
  'A2.2B': ['A.12A', 'A.12B', 'A.3C', 'A.7A'],
  'A2.2C': ['A.6A', 'A.7A', 'A.9A', 'A.9D', 'A.12A'],
  'A2.2D': ['A.12A', 'A.12B'],
  'A2.3A': ['A.2I', 'A.5C'],
  'A2.3B': ['A.5C'],
  'A2.3C': ['A.5C', 'A.7A', 'A.8A'],
  'A2.3D': ['A.5C', 'A.7A', 'A.8A'],
  'A2.3E': ['A.2H', 'A.3D', 'A.3H'],
  'A2.3F': ['A.3D', 'A.3H'],
  'A2.3G': ['A.3D', 'A.3H'],
  'A2.4A': ['A.6B', 'A.6C', 'A.7A'],
  'A2.4B': ['A.6B', 'A.7A'],
  'A2.4C': ['A.7C', 'A.11B'],
  'A2.4D': ['A.6B', 'A.7A', 'A.8A'],
  'A2.4E': ['A.8B', 'A.4C'],
  'A2.4F': ['A.8A', 'A.10E', 'A.11A', 'A.11B'],
  'A2.4G': ['A.8A', 'A.11A'],
  'A2.4H': ['A.5B', 'A.7A', 'A.8A'],
  'A2.5A': ['A.9A', 'A.9D'],
  'A2.5B': ['A.9B', 'A.9C', 'A.12C', 'A.12D'],
  'A2.5C': ['A.9C', 'A.9D', 'A.11B'],
  'A2.5D': ['A.9C', 'A.11B'],
  'A2.5E': ['A.9C', 'A.11B'],
  'A2.6A': ['A.7C', 'A.11B', 'A.12A'],
  'A2.6B': ['A.11A', 'A.11B'],
  'A2.6C': ['A.3E', 'A.7C'],
  'A2.6D': ['A.2C', 'A.5A'],
  'A2.6E': ['A.5A'],
  'A2.6F': ['A.5B'],
  'A2.6G': ['A.7C', 'A.12A'],
  'A2.6H': ['A.2D', 'A.12E'],
  'A2.6I': ['A.5A', 'A.10E', 'A.10F', 'A.12E'],
  'A2.6J': ['A.5A', 'A.12E'],
  'A2.6K': ['A.2A', 'A.6A', 'A.9A', 'A.12A'],
  'A2.6L': ['A.2D'],
  'A2.7A': ['A.11A', 'A.11B'],
  'A2.7B': ['A.10A', 'A.10B', 'A.10D'],
  'A2.7C': ['A.10C', 'A.10D'],
  'A2.7D': ['A.7B', 'A.10E', 'A.10F'],
  'A2.7E': ['A.7B', 'A.10E', 'A.10F'],
  'A2.7F': ['A.10A', 'A.10B', 'A.10C', 'A.10D'],
  'A2.7G': ['A.11A', 'A.11B'],
  'A2.7H': ['A.11B'],
  'A2.7I': ['A.2A', 'A.6A', 'A.9A', 'A.12A'],
  'A2.8A': ['A.4A', 'A.4B', 'A.4C', 'A.8B', 'A.9E'],
  'A2.8B': ['A.4A', 'A.4C', 'A.8B', 'A.9E'],
  'A2.8C': ['A.4B', 'A.4C', 'A.8B', 'A.9E'],
};

const buildReverseVerticalAlignment = () => {
  const reverse = {};
  Object.entries(TEXAS_VERTICAL_ALIGNMENT).forEach(([nextCode, priorCodes]) => {
    priorCodes.forEach((priorCode) => {
      if (!reverse[priorCode]) reverse[priorCode] = [];
      if (!reverse[priorCode].includes(nextCode)) reverse[priorCode].push(nextCode);
    });
  });
  return reverse;
};

export const TEXAS_VERTICAL_ALIGNMENT_NEXT = buildReverseVerticalAlignment();

export const getTexasVerticalAlignment = (code) => {
  const normalized = normalizeTeksCode(code);
  const current = getTexasStandard(normalized);
  return {
    current,
    prior: (TEXAS_VERTICAL_ALIGNMENT[normalized] || []).map(getTexasStandard).filter(Boolean),
    next: (TEXAS_VERTICAL_ALIGNMENT_NEXT[normalized] || []).map(getTexasStandard).filter(Boolean),
  };
};

export const getTexasVerticalPath = (code, { direction = 'prior', maxDepth = 3 } = {}) => {
  const start = getTexasStandard(code);
  if (!start) return [];
  const visited = new Set([start.code]);
  const levels = [{ depth: 0, courseId: start.courseId, standards: [start] }];
  let frontier = [start];
  for (let depth = 1; depth <= Math.max(0, Number(maxDepth) || 0); depth += 1) {
    const next = [];
    frontier.forEach((standard) => {
      const linked = getTexasVerticalAlignment(standard.code)[direction] || [];
      linked.forEach((item) => {
        if (visited.has(item.code)) return;
        visited.add(item.code);
        next.push(item);
      });
    });
    if (!next.length) break;
    const byCourse = new Map();
    next.forEach((standard) => {
      if (!byCourse.has(standard.courseId)) byCourse.set(standard.courseId, []);
      byCourse.get(standard.courseId).push(standard);
    });
    byCourse.forEach((standards, courseId) => levels.push({ depth, courseId, standards }));
    frontier = next;
  }
  return levels;
};

export const getCoursePathwayNeighbors = (courseId) => {
  const current = getTexasCourse(courseId);
  if (!current) return { previous: null, current: null, next: null };
  const ordered = [...TEXAS_MATH_COURSES].sort((a, b) => a.order - b.order);
  const index = ordered.findIndex((course) => course.id === courseId);
  return {
    previous: index > 0 ? ordered[index - 1] : null,
    current,
    next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null,
  };
};

export const TEXAS_STANDARDS_FRAMEWORK = {
  state: 'TX',
  standardsName: 'TEKS',
  defaultCourseId: 'algebra1',
  activeCourseIds: TEXAS_MATH_ACTIVE_COURSES.map((course) => course.id),
  courses: {
    grade6: { rule: '19 TAC §111.26', expectationCount: 59, processCount: 7, contentCount: 52 },
    grade7: { rule: '19 TAC §111.27', expectationCount: 50, processCount: 7, contentCount: 43 },
    grade8: { rule: '19 TAC §111.28', expectationCount: 52, processCount: 7, contentCount: 45 },
    algebra1: {
      rule: '19 TAC §111.39',
      stateAssessmentBlueprint: 'STAAR Algebra I',
      readinessCount: 16,
      supportingCount: 33,
      processCount: 7,
    },
    algebra2: {
      rule: '19 TAC §111.40',
      stateAssessmentBlueprint: null,
      contentCount: 48,
      processCount: 7,
      note: 'Algebra II is tracked as course TEKS. MathMaster does not assign Algebra I STAAR readiness/supporting labels to Algebra II standards.',
    },
  },
  note: 'MathMaster performance levels are instructional estimates, not official STAAR classifications or scale scores.',
};
