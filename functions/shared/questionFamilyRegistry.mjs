/*
 * THE PLATFORM QUESTION FAMILY LIBRARY.
 *
 * One registry, keyed by id AND version. A question that references a family
 * either pins a version or, if it does not, means version 1 — deliberately NOT
 * "the latest". Shipping linear.twoStepEquation v2 must never change a question
 * that is already in front of a student; an assignment moves to v2 only when
 * its JSON says so.
 *
 * This is a representative library that proves the architecture across the
 * strands the brief names (linear equations, slope, intercepts, systems by two
 * methods, absolute value, vertex, zeros). Adding a family is: write it with
 * defineQuestionFamily, add it to a list below, add it to the property test.
 */

import { LINEAR_FAMILIES } from './questionFamiliesLinear.mjs';
import { LINEAR_CASE_FAMILIES } from './questionFamiliesLinearCases.mjs';
import { SYSTEMS_FAMILIES } from './questionFamiliesSystems.mjs';
import { SYSTEMS_ALGEBRAIC_FAMILIES } from './questionFamiliesSystemsAlgebraic.mjs';
import { NONLINEAR_FAMILIES } from './questionFamiliesNonlinear.mjs';
import { REPRESENTATION_FAMILIES } from './questionFamiliesRepresentations.mjs';
import { LINEAR_GRAPH_FAMILIES } from './questionFamiliesLinearGraphs.mjs';
import { TRANSFORMATION_FAMILIES } from './questionFamiliesTransformations.mjs';
import { MATRIX_FAMILIES } from './questionFamiliesMatrices.mjs';
import { PERPENDICULAR_FAMILIES } from './questionFamiliesPerpendicular.mjs';
import { POLYNOMIAL_FAMILIES } from './questionFamiliesPolynomials.mjs';
import { POLYNOMIAL_DIVISION_FAMILIES } from './questionFamiliesPolynomialDivision.mjs';
import { SOLVING_EQUATION_FAMILIES } from './questionFamiliesSolvingEquations.mjs';
import { INEQUALITY_FAMILIES } from './questionFamiliesInequalities.mjs';
import { INEQUALITY_SOLVING_FAMILIES } from './questionFamiliesInequalitySolving.mjs';
import { SYSTEMS_GRAPHING_FAMILIES } from './questionFamiliesSystemsGraphing.mjs';
import { SUBSTITUTION_FAMILIES } from './questionFamiliesSubstitution.mjs';
import { SYSTEMS_CONTEXT_FAMILIES } from './questionFamiliesSystemsContext.mjs';
import { INTERVAL_FAMILIES } from './questionFamiliesIntervals.mjs';
import { PARENT_TRANSFORMATION_FAMILIES } from './questionFamiliesParentTransformations.mjs';
import { RELATION_FAMILIES } from './questionFamiliesRelations.mjs';
import { GRAPH_READING_FAMILIES } from './questionFamiliesGraphReading.mjs';
import { FUNCTION_VALUE_FAMILIES } from './questionFamiliesFunctionValues.mjs';
import { INVERSE_FAMILIES } from './questionFamiliesInverses.mjs';
import { FUNCTION_CONTEXT_FAMILIES } from './questionFamiliesFunctionContexts.mjs';
import { TRANSFORMATION_LANGUAGE_FAMILIES } from './questionFamiliesTransformationLanguage.mjs';
import { FUNCTION_OPERATION_FAMILIES } from './questionFamiliesFunctionOperations.mjs';
import { GRAPH_RECOGNITION_FAMILIES } from './questionFamiliesGraphRecognition.mjs';

// Order matters only for listing. A family's later versions follow its first
// (linear.multiStepEquation v2, linear.twoStepEquation v2 — special cases,
// distribution and exact fractions); an unpinned reference still means v1.
// The linear-graph, transformation, matrix, perpendicular-line, polynomial and
// polynomial-division families are Recovery V2's: each can recognize the
// static questions it recovers (recoveryContent.mjs).
// The Module 3 families (solving equations, inequalities, systems by graphing
// and by substitution) back the Warm-Up and DOL slots of those lessons
// directly: each lesson question references its family.
// The interval family (RC01) recovers the static number-line Warm-Up and DOL
// questions no other family recognized: it is a Recovery V2 family too, as
// are the parent-function transformation families (RC01, Algebra II Honors
// Module 1 Lesson 2 Day 2's exit ticket), the Mapping Diagram family, the
// graphed domain-and-range family and the function-values families (RC01),
// and the inverse families, the graphed-intervals family and the filling-tank
// family (RC01's next shapes: Lessons 1 Day 2, 3 and 4), the
// transformation-language families (the transformations bridge lesson), the
// function-operation families (Lesson 4's exit ticket Q1 and Q2), and the
// graph-recognition families (the District DOL 1 review's Warm-Up Q2–Q4).
const REGISTERED = Object.freeze([
  ...LINEAR_FAMILIES,
  ...LINEAR_CASE_FAMILIES,
  ...SYSTEMS_FAMILIES,
  ...SYSTEMS_ALGEBRAIC_FAMILIES,
  ...NONLINEAR_FAMILIES,
  ...REPRESENTATION_FAMILIES,
  ...LINEAR_GRAPH_FAMILIES,
  ...TRANSFORMATION_FAMILIES,
  ...MATRIX_FAMILIES,
  ...PERPENDICULAR_FAMILIES,
  ...POLYNOMIAL_FAMILIES,
  ...POLYNOMIAL_DIVISION_FAMILIES,
  ...SOLVING_EQUATION_FAMILIES,
  ...INEQUALITY_FAMILIES,
  ...INEQUALITY_SOLVING_FAMILIES,
  ...SYSTEMS_GRAPHING_FAMILIES,
  ...SUBSTITUTION_FAMILIES,
  ...SYSTEMS_CONTEXT_FAMILIES,
  ...INTERVAL_FAMILIES,
  ...PARENT_TRANSFORMATION_FAMILIES,
  ...RELATION_FAMILIES,
  ...GRAPH_READING_FAMILIES,
  ...FUNCTION_VALUE_FAMILIES,
  ...INVERSE_FAMILIES,
  ...FUNCTION_CONTEXT_FAMILIES,
  ...TRANSFORMATION_LANGUAGE_FAMILIES,
  ...FUNCTION_OPERATION_FAMILIES,
  ...GRAPH_RECOGNITION_FAMILIES,
]);

const byKey = new Map();
const versionsById = new Map();

REGISTERED.forEach((family) => {
  const key = `${family.id}@${family.version}`;
  if (byKey.has(key)) throw new Error(`Question family ${key} is registered twice.`);
  byKey.set(key, family);
  versionsById.set(family.id, [...(versionsById.get(family.id) || []), family.version].sort((a, b) => a - b));
});

export const PLATFORM_FAMILY_IDS = Object.freeze([...versionsById.keys()].sort());

/** The version an unpinned reference means: the first one ever shipped. */
export const defaultFamilyVersion = (familyId) => (versionsById.get(String(familyId || '').trim()) || [])[0] ?? null;

export const getPlatformQuestionFamily = (familyId, version = null) => {
  const id = String(familyId || '').trim();
  const resolvedVersion = Number.isInteger(Number(version)) && Number(version) >= 1
    ? Number(version)
    : defaultFamilyVersion(id);
  if (resolvedVersion === null) return null;
  return byKey.get(`${id}@${resolvedVersion}`) || null;
};

export const hasPlatformQuestionFamily = (familyId) => versionsById.has(String(familyId || '').trim());

/** The newest version of every family, for authoring guides and Pre-Flight. */
export const listPlatformQuestionFamilies = () => PLATFORM_FAMILY_IDS.map((id) => {
  const versions = versionsById.get(id);
  return byKey.get(`${id}@${versions[versions.length - 1]}`);
});

/** Every registered family version (tests walk all of them). */
export const allRegisteredQuestionFamilies = () => [...REGISTERED];

/**
 * Families a Recovery question may draw on in place of `familyId`: the family
 * itself plus any other family that declares the same equivalence group.
 */
export const recoveryEquivalentFamilies = (familyId, version = null) => {
  const family = getPlatformQuestionFamily(familyId, version);
  if (!family) return [];
  const group = family.recovery.equivalenceGroup;
  return listPlatformQuestionFamilies().filter((candidate) => (
    candidate.recovery.eligible && candidate.recovery.equivalenceGroup === group
  ));
};
