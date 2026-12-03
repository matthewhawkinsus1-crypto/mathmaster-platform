import React, { createContext, useContext } from 'react';

/*
 * HOW A TOOL'S DIRECTIONS ARE DRAWN WHERE THEY ARE SHOWN.
 *
 * A tool's TaskCard hands its "How to do this" up as an element
 * (ToolShell.jsx TaskCardDirections), drawn later by whoever shows it. Work
 * View's Help drawer shows it folded, so the hints under it stay on a phone's
 * first screen. The question's Notes pop-up was opened to read it, so there it
 * is drawn opened: the pop-up wraps it in <TaskDirectionsOpen>.
 *
 * A module of its own, with nothing but React in it: the question engine
 * imports it, and must not pull the tools' shell into the first load.
 */
const TaskDirectionsOpenContext = createContext(false);

export const TaskDirectionsOpen = ({ children }) => React.createElement(TaskDirectionsOpenContext.Provider, { value: true }, children);

export const useTaskDirectionsOpen = () => useContext(TaskDirectionsOpenContext);
