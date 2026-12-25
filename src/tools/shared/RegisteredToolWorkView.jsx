import React, { useEffect, useRef, useState } from 'react';
import EnlargeableFigure from '../../components/common/EnlargeableFigure.jsx';
import { WORK_VIEW_INVENTORY } from '../workViewInventory.js';
import { getToolCatalogEntry } from '../toolCatalog.js';
import useMobileInteractionMode from '../../platform/mobile/useMobileInteractionMode.js';
import { useRenderPerformance } from '../../platform/performance/useRenderPerformance.js';
import { useHintUseReporter, useOwnHintLadder } from './ToolRuntimeContext';
import { HintPanel } from './ToolShell';
import { readToolCheck, sameToolCheck, toolCheckRailAction } from './toolCheckMirror.js';
import { useQuestionLifecycle } from '../../platform/question/QuestionLifecycleContext.jsx';
import { workViewCapabilityWord } from '../../platform/student/studentWords.js';

// The caption's word for a capability is the student's own word for the thing
// ("Number boxes", "Tables"), never the key split into words: `numericControls`
// read "numeric Controls", then "Numeric controls" (studentWords.js, VH-32).
const descriptor = (key) => ({
  label: workViewCapabilityWord(key),
  studentState: !['task', 'help', 'instruction'].includes(key),
});

const capabilityDescriptor = (key, { taskText, helpText }) => {
  if (key === 'task') return { ...descriptor(key), content: taskText };
  // No instruction content: this wrapper only knows the authored prompt, which
  // Work View already shows as the task in its header. Filling the instruction
  // banner with the same prompt showed the student the task twice and pushed
  // the workspace ~60px down (live QA, Connect the Line, 1536×900). A tool that
  // knows its current step publishes its own instruction.
  if (key === 'instruction') return descriptor(key);
  if (key === 'help') return { ...descriptor(key), content: helpText };
  return descriptor(key);
};

// Final-registry safety net: Stage 3D tools enlarge their existing instance in
// place. Tool-owned actions and published graph controls merge into this shell;
// this wrapper never constructs a second copy or owns response state.
export default function RegisteredToolWorkView({ toolId, questionData = {}, children }) {
  useRenderPerformance('UniversalWorkView', toolId);
  const inventory = WORK_VIEW_INVENTORY[toolId];
  const mobile = useMobileInteractionMode();
  const reportHintUse = useHintUseReporter();
  // Inside a question with the platform's hint ladder, that ladder is this
  // Work View's Help (QuestionEngine publishes it to the shell) and it already
  // holds the question's authored hints (student pass 3, HELP-10). Only where
  // there is no platform ladder and hints are allowed does this wrapper offer
  // them itself.
  const ownLadder = useOwnHintLadder();
  // The tool's own Check, mirrored into the rail (TOOL-13, toolCheckMirror.js).
  // A hidden marker finds the element that holds the tool; an observer keeps
  // the rail's words and disabled state in step with the button.
  const markerRef = useRef(null);
  const [toolCheck, setToolCheck] = useState(null);
  useEffect(() => {
    const root = markerRef.current?.parentElement;
    if (!root) return undefined;
    const read = () => {
      const next = readToolCheck(root);
      setToolCheck((current) => (sameToolCheck(current, next) ? current : next));
    };
    read();
    if (typeof MutationObserver !== 'function') return undefined;
    const observer = new MutationObserver(read);
    // From the question's work area when there is one: its <fieldset disabled>
    // and `inert` close the tool's button without touching the button itself.
    const watched = root.closest?.('[data-work-view-area]') || root;
    observer.observe(watched, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'aria-disabled', 'hidden', 'style', 'class', 'inert'] });
    return () => observer.disconnect();
  }, []);
  // A closed question reviewed in Work View offers no Check at all (TOOL-13
  // review S1): nothing there can be checked.
  const { terminal: questionClosed } = useQuestionLifecycle();
  if (!inventory || inventory.status !== 'migrated') return children;

  // A sample with no prompt of its own (the Math Tools Lab's; every student question has one) is named by the
  // tool's own name, as the dialog is (TL42), not by its program id: "Complete the inverseCompositionLab activity."
  // read as code, and the id was a word longer than a phone's line.
  const catalogName = getToolCatalogEntry(toolId)?.label;
  const taskText = String(
    questionData?.prompt
      || questionData?.task
      || questionData?.scenario
      || (catalogName ? `Complete the ${catalogName} activity.` : 'Complete this activity.'),
  ).trim();

  // The question's AUTHORED HINTS are help, not directions. The Work View
  // Help drawer printed all of them at once, unrecorded, on every activity —
  // including a DOL, where the tool's own hint panel is withheld. Where they
  // are allowed they are offered the way every tool offers hints — one at a
  // time, each reveal reported.
  const authoredHints = ownLadder && Array.isArray(questionData?.hints)
    ? questionData.hints.map((hint) => String(hint || '').trim()).filter(Boolean)
    : [];
  const helpText = authoredHints.length
    ? <HintPanel hints={authoredHints} onHintUsed={() => reportHintUse?.()} />
    : null;

  // NO HELP OF ITS OWN OTHERWISE (student pass 3, TOOL-3). This wrapper used to
  // publish "Use the directions and controls in this workspace…" for 15 tools,
  // and it replaced the platform's Help — "Ask my teacher" included — while
  // the directions it pointed to were hidden. The drawer now carries the
  // tool's TaskCard steps (`directions`) and the platform's Help itself.
  const capabilities = Object.fromEntries(inventory.capabilities
    .filter((key) => !['primaryActions', 'secondaryActions', 'undo', 'fitView', 'panZoom'].includes(key))
    .filter((key) => !(key === 'help' && !helpText))
    .map((key) => [key, capabilityDescriptor(key, { taskText, helpText })]));
  const checkAction = questionClosed ? null : toolCheckRailAction(toolCheck, markerRef.current?.parentElement);
  if (checkAction) capabilities.primaryActions = [checkAction];

  // The tool's own name, never its program id (TL42): the dialog is read as
  // "Matrix Lab, Work View", and the name is its title when there is no task.
  const toolName = getToolCatalogEntry(toolId)?.label || 'This tool';

  return (
    <EnlargeableFigure
      label={toolName}
      taskText={taskText}
      capabilities={capabilities}
      openEnlarged={Boolean(mobile?.isCompactPhone)}
      dismissKey={`mm.workview.phone.dismissed.${toolId}`}
      presentationKey={questionData?.questionId || questionData?.id || questionData?.prompt || toolId}
    >
      <span ref={markerRef} hidden data-tool-check-marker />
      {children}
    </EnlargeableFigure>
  );
}
