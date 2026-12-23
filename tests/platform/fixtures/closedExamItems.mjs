// MADE-UP ITEMS FOR THE CLOSED EXAM BANK'S TESTS. Not a Test, not new numbers for one, and never loaded anywhere:
// two designs in the shape a secure bank holds, built by arithmetic here. No real item is ever put in this
// repository (docs/plans/2026-12-22-question-banks-in-a-public-repository-options.md, option E).

const response = (label, expected) => [{ id: 'answer', label, inputProfile: 'number', expected: String(expected) }];
const support = (hint) => ({
  supportHints: [hint, 'Write the two amounts first.'],
  attemptFeedback: ['Read the question again and write what each number counts.'],
  solutionReview: { headline: 'Work with the two amounts', reasoning: ['Write the amounts.', 'Combine them as the question says.'], answerSummary: 'The total from the working.', commonError: 'Using only one of the two amounts.' },
});

const design = ({ id, label, hint, versions }) => ({
  id,
  familyId: id,
  familyVersion: 1,
  courseId: 'algebra1',
  active: true,
  validated: true,
  questionType: 'response',
  activityRole: 'test',
  label,
  dok: 1,
  difficultyBand: 2,
  representation: 'symbolic',
  taskType: 'procedural',
  assessedConstruct: label,
  alignmentKeys: ['texas:A.5A'],
  calculatorPolicy: 'scientific',
  ...versions[0],
  ...support(hint),
  variants: versions.map((version) => ({ ...version, ...support(hint) })),
});

export const FIXTURE_VERSIONS = 48;
const each = (make) => Array.from({ length: FIXTURE_VERSIONS }, (_, index) => make(index));

/** Two whole designs, new objects every time, so a test may spoil one. */
export const madeUpItems = () => [
  design({
    id: 'fixture_closed_crates',
    label: 'Made-up crates',
    hint: 'Crates of equal size: think of equal groups.',
    versions: each((n) => {
      const crates = 3 + (n % 8);
      const marbles = 211 + n;
      return { prompt: `A made-up shop fills ${crates} crates with ${marbles} marbles each. How many marbles is that?`, responseFields: response('Marbles', crates * marbles) };
    }),
  }),
  design({
    id: 'fixture_closed_kites',
    label: 'Made-up kites',
    hint: 'Some kites are taken away from the pile.',
    versions: each((n) => {
      const pile = 901 + 3 * n;
      const sold = 118 + n;
      return { prompt: `A made-up fair starts with ${pile} kites and sells ${sold}. How many kites are left?`, responseFields: response('Kites left', pile - sold) };
    }),
  }),
];

export const FIXTURE_IDS = Object.freeze(['fixture_closed_crates', 'fixture_closed_kites']);

/** The file an operator would hand the script. */
export const madeUpFile = (documents = madeUpItems()) => ({ kind: 'closed-exam-items', schemaVersion: 1, documents });

/** Every prompt and every answer long enough to recognise: what no message, log line or printed plan may hold. */
export const secretsOf = (documents) => documents.flatMap((item) => item.variants.flatMap((version) => [version.prompt, ...version.responseFields.map((field) => field.expected)]));

/** A Firestore stand-in: `stored` is { collection: { id: data } }. It counts reads by collection and refuses every write. */
export const readOnlyDatabase = (stored = {}, { failing = [] } = {}) => {
  const reads = [];
  const refuse = () => { throw new Error('this stand-in takes no write'); };
  const snapshot = ({ collection, id }) => {
    reads.push(collection);
    if (failing.includes(collection)) throw new Error(`unavailable: ${collection}`);
    const data = stored[collection]?.[id];
    return { id, exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) };
  };
  const doc = (collection, id) => ({ id, collection, path: `${collection}/${id}`, get: async () => snapshot({ collection, id }), set: refuse, create: refuse, update: refuse, delete: refuse });
  return {
    reads,
    collection: (name) => ({ doc: (id) => doc(name, id) }),
    getAll: async (...refs) => refs.filter((ref) => ref?.path).map(snapshot),
    batch: refuse,
    runTransaction: refuse,
  };
};
