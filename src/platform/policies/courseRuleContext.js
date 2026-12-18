import { createContext, useContext } from 'react';

/*
 * THE COURSE THE NO-CALCULATOR RULE READS, for whatever student screen is
 * open (courseCalculatorRule.mjs). The student shell provides the course of
 * the student's class, or null when the student has none; a teacher's preview
 * and a demo have no provider, so no rule. Every screen that asks a calculator
 * resolver reads it here and passes it as `course`.
 */
export const CourseRuleContext = createContext(null);
export const useRuleCourse = () => useContext(CourseRuleContext);
