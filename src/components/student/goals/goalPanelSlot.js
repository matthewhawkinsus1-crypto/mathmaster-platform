/*
 * WHERE "MY GOAL" MEETS MY PROGRESS: the one file MyMathPathProgress.jsx imports for it.
 *
 * My Progress draws it only inside a test of globalThis.__STUDENT_GOALS__ (vite.config.js, from the district profile's
 * studentGoals switch). With the switch off nothing uses this file or what it imports, and the build drops them whole
 * (vite.config.js says these modules run nothing when imported), so every built file is byte for byte what it was
 * (tests/platform/studentGoalPanelFold.test.mjs builds the screen both ways; the slice's report carries the comparison
 * of the two whole builds).
 *
 * With the switch on the panel is part of My Math Path's own file, which is fetched when a student opens it. A file of
 * its own was tried: the bundler then split what it shares with the first load, adding about a kilobyte to it. As it
 * is, no first-load file changes with the switch on either (tests/platform/studentGoalPanelFirstLoad.test.mjs).
 *
 * If the panel cannot be drawn, nothing is drawn in its place and the rest of My Progress stays.
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { Component, createElement } from 'react';
import MyGoalPanel from './MyGoalPanel.jsx';
import MyCycleGoalPanel from './MyCycleGoalPanel.jsx';

class GoalPanelBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn('My goal could not be drawn:', error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** One student's panel: by key, so nothing of one student's is ever kept for the next. */
export function GoalPanelSlot({ studentId, onPractice }) {
  // In a build with goal cycles on (globalThis.__GOAL_CYCLES__, vite.config.js) a class sets goals in its cycle,
  // and that panel stands here; off (as shipped), it is in no built file and the earlier panel is as it was.
  return createElement(GoalPanelBoundary, { key: studentId },
    createElement(globalThis.__GOAL_CYCLES__ ? MyCycleGoalPanel : MyGoalPanel, { studentId, onPractice }));
}
