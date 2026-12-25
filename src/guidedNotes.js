const clean = (value) => String(value ?? '').trim();
const normalize = (value) => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const GENERIC_FILLER_PATTERNS = [
  /^read (the )?(prompt|question)( carefully)?$/,
  /^read (the )?(prompt|question) and (identify|determine) what (must|needs to) be (entered|done|answered)$/,
  /^identify what (the question|prompt) (is asking|asks)$/,
  /^complete (the )?(current )?(response|response field|answer)$/,
  /^enter (your|the) (answer|response)$/,
  /^solve (the )?(problem|question)$/,
  /^work (the )?(problem|question)$/,
  /^think carefully$/,
  /^check (your|the) answer$/,
  /^check the response and revise (any )?(named )?incorrect part(s)?$/,
  /^use the graph$/,
  /^use the table$/,
];

const MATH_SIGNAL = /(variable|equation|function|input|output|domain|range|interval|slope|rate|intercept|vertex|maximum|minimum|asymptote|factor|term|coefficient|inverse|operation|substitut|ordered pair|coordinate|table|graph|axis|scale|discrete|continuous|mapping|relation|denominator|numerator|inequality|endpoint|open circle|closed circle|system|sequence|ratio|difference|quadratic|linear|exponential|absolute value|units?|x-value|y-value|zero|solution|expression|model|quantity|quantities|symmetr|increasing|decreasing|positive|negative)/i;

export const isMeaningfulGuidedInstruction = (text) => {
  const value = clean(text);
  if (!value) return false;
  const normalized = normalize(value);
  if (GENERIC_FILLER_PATTERNS.some((pattern) => pattern.test(normalized))) return false;
  return MATH_SIGNAL.test(value) || value.split(/\s+/).length >= 12;
};

const normalizeAuthoredStep = (raw, index) => {
  if (typeof raw === 'string') {
    return isMeaningfulGuidedInstruction(raw)
      ? { id: `guided-${index + 1}`, title: `Guidance ${index + 1}`, instruction: clean(raw) }
      : null;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const instruction = clean(raw.instruction || raw.text || raw.note || raw.guidance);
  if (!isMeaningfulGuidedInstruction(instruction)) return null;
  return {
    id: clean(raw.id) || `guided-${index + 1}`,
    title: clean(raw.title) || clean(raw.label) || `Guidance ${index + 1}`,
    instruction,
    stageId: clean(raw.stageId || raw.stage) || null,
    stageKind: clean(raw.stageKind || raw.kind) || null,
  };
};

export const getAuthoredGuidedNotes = (question = {}) => {
  const rawSteps = Array.isArray(question?.guidedNotes?.steps)
    ? question.guidedNotes.steps
    : Array.isArray(question?.guidedSteps)
      ? question.guidedSteps
      : [];
  return rawSteps.map(normalizeAuthoredStep).filter(Boolean);
};

const stageGuidance = (stage = {}, question = {}) => {
  const kind = clean(stage.kind);
  const title = clean(stage.guidanceTitle) || clean(stage.prompt) || ({
    quantityRoles: 'Identify the quantities',
    axisSetup: 'Set up the axes',
    equationInput: 'Write the relationship',
    tableInput: 'Complete the table',
    functionGraph: 'Build the graph',
    coordinatePlot: 'Plot the ordered pairs',
    domainInput: 'Describe the domain',
    rangeInput: 'Describe the range',
    classification: 'Classify the relationship',
    intervalConstruction: 'Graph the interval',
    mappingDiagram: 'Build the mapping',
  }[kind] || 'Work the current math step');

  const notation = clean(stage.notation || question.notation).toLowerCase();
  const graphMode = clean(stage.graphMode || question.graphMode || question.continuity).toLowerCase();
  const guidanceByKind = {
    quantityRoles: 'Which quantity can you choose? That is the input; the one that changes because of it is the output.',
    axisSetup: 'Put the input on the horizontal axis and the output on the vertical. Pick a scale that fits.',
    equationInput: 'Find the starting value and the rate of change. Then check that the units agree on both sides.',
    tableInput: 'Substitute each input into the rule and write the output. Keep exact fractions and decimals.',
    functionGraph: `Plot accurate key points from your table or equation${graphMode === 'continuous' ? ', then connect them' : ''}. Keep the table values exact.`,
    coordinatePlot: 'Each row is a point (input, output). Connect the points only if values between them make sense.',
    domainInput: `Give every allowable input, not just the ones shown. ${notation === 'set' ? 'Use set notation.' : 'Use an interval; check which endpoints are included.'}`,
    rangeInput: `Give every output the relation can make. ${notation === 'set' ? 'Write each value once.' : 'Use an interval; look for a highest or lowest value.'}`,
    classification: 'Time, distance and volume are usually continuous. Counts are discrete.',
    intervalConstruction: 'Put a dot at each endpoint: closed for ≤ or ≥, open for < or >. Shade the solutions.',
    mappingDiagram: 'List each input and output once, and draw an arrow for every pair. A function has one arrow from each input.',
  };
  const instruction = clean(stage.guidance || stage.guidedNote) || guidanceByKind[kind];
  return instruction && isMeaningfulGuidedInstruction(instruction)
    ? { id: `stage-${clean(stage.id) || kind}`, title, instruction, stageId: clean(stage.id) || null, stageKind: kind || null }
    : null;
};

const typeGuidance = (question = {}) => {
  const type = clean(question.type || question.toolId);
  const specs = {
    stepAlgebra: [
      ['Choose the inverse operation', 'What is being done to the variable? Undo it on both sides.'],
      ['Show the cancellation', 'Cross out only what your operation cancels. Simplify, then repeat until the variable is alone.'],
    ],
    algebra: [
      ['Plan the equation move', 'Find what keeps the variable from being alone. Undo it on both sides.'],
    ],
    literal: [
      ['Isolate the requested variable', 'Treat the other letters as numbers. Undo adding or subtracting first, then multiplying or dividing, on both sides.'],
    ],
    table: [
      ['Complete the table mathematically', 'Substitute each input into the rule and write the output. Keep exact fractions and decimals.'],
    ],
    numberLine: [
      ['Build the inequality graph', 'Mark the boundary: closed for ≤ or ≥, open for < or >. Shade the side that makes it true.'],
    ],
    intervalNumberLine: [
      ['Build the interval', 'Closed endpoints are included; open ones are not. Shade the values the inequalities allow.'],
    ],
    relationMapping: [
      ['Track each input', 'Draw one arrow for each ordered pair. An input with two outputs means it is not a function.'],
    ],
    graphAnalysis: [
      ['Read the graph by feature', 'Take one feature at a time and find it on the graph. Then write its x-values or y-values.'],
    ],
    functionGraph: [
      ['Use the function structure', 'Start with the key point, such as a vertex or an intercept. Plot accurate points before connecting.'],
      ['Check the requested attributes', 'Read each feature from the graph you built. Write intervals with x-values, not y-values.'],
    ],
    functionInvestigation: [
      ['Use the function structure', 'Find the key feature first, then plot points that show the shape. Check any endpoint or restriction.'],
      ['Analyze the finished graph', 'Read each feature from the finished graph. Write where it increases or decreases in x-values.'],
    ],
    relationshipModel: [
      ['Connect the representations', 'Start with the input and the output. Keep the same relationship in the equation, table and graph.'],
    ],
    graphScenarioMatch: [
      ['Match behavior to context', 'Check what each axis means and where the graph starts. Then match where it rises, falls or stays flat.'],
    ],
    graphComparison: [
      ['Compare one feature at a time', 'Use the feature the question names, such as symmetry or intercepts. Say how each graph shows it.'],
    ],
    openSortBoard: [
      ['Use one rule for each group', 'Say what the cards in a group share. Check that on every card.'],
    ],
    constraintFunctionBuilder: [
      ['Satisfy the constraints, not one secret equation', 'Change one number at a time until every condition is true. Check the graph.'],
    ],
  };
  return (specs[type] || []).map(([title, instruction], index) => ({ id: `type-${type}-${index + 1}`, title, instruction }));
};

export const resolveGuidedNotes = (question = {}, { mode = 'automatic' } = {}) => {
  if (mode === 'off') return [];
  const authored = getAuthoredGuidedNotes(question);
  if (authored.length || mode === 'authoredOnly') return authored;

  const workflow = Array.isArray(question?.workflow) ? question.workflow : [];
  if (workflow.length) return workflow.map((stage) => stageGuidance(stage, question)).filter(Boolean);
  return typeGuidance(question).filter((step) => isMeaningfulGuidedInstruction(step.instruction));
};
