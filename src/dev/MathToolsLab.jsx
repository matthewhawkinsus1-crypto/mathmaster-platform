import React, { useMemo, useState } from 'react';
import { getToolDefinition, listTools } from '../tools/toolRegistry';
import { ToolRuntimeProvider } from '../tools/shared/ToolRuntimeContext';
import './MathToolsLab.css';
import { PLANE_SPACE } from '../../functions/shared/learningDesignSwitches.mjs';
import { planeSpaceLabSample } from '../tools/planeSpace/planeSpaceToolLoader.js';

// Exported so the browser open-audit can mount every tool with the same
// realistic spec a teacher sees on the preview bench.
export const SAMPLE_SPECS = {
  dataModelingLab: { mode:'full', points:[[1,2],[2,3],[3,5],[4,5],[5,7],[6,8],[7,10]], causationSupported:false, expectedModel:'linear', predictionX:8 },
  regressionCalculator: { prompt:'Use the source data to calculate and interpret r.', sourceData:[[1,3],[2,5],[3,6],[4,9],[5,10]], requireInterpretation:true },
  inverseCompositionLab: { mode:'restriction', f:{type:'quadratic',a:1,h:2,k:-1,inverseBranch:'right',domain:{min:2}}, g:{type:'linear',a:-1,h:0,k:4}, x:5 },
  systemsWorkspace: { mode:'linearQuadratic', linearQuadratic:{line:{m:1,b:2},quadratic:{a:1,b:0,c:-4}} },
  parabolaGeometryLab: { mode:'features', h:1,k:-1,p:2,orientation:'vertical' },
  polynomialWorkshop: { mode:'graphConnection', roots:[{root:-2,multiplicity:2},{root:3,multiplicity:1}],leadingCoefficient:0.35,targetRoot:-2 },
  signSolutionAnalyzer: { mode:'rational', numeratorFactors:[{root:-2,multiplicity:1},{root:3,multiplicity:1}],denominatorFactors:[{root:1,multiplicity:1}],relation:'>=' },
  sequenceExplorer: { mode:'compare',studentActions:['plotSequence'],left:{kind:'arithmetic',first:5,difference:4},right:{kind:'geometric',first:1,ratio:2},compareN:7,leftLabel:'Arithmetic A',rightLabel:'Geometric B' },
  complexPlaneLab: { mode:'rotation',z:{re:3,im:1},quarterTurns:1 },
  exponentialLogBridge: { mode:'inverse',function:{a:2,base:2,h:1,k:-3},x:3 },
  transformationsLab: { mode:'plotTransform',family:'linear',function:{type:'linear',a:1,h:2,k:-1},sourcePoints:[[-2,-2],[0,0],[2,2]],graphBounds:{xMin:-8,xMax:8,yMin:-8,yMax:8} },
  representationMatch: { mode:'completeSet',targetId:'linear' },
  functionInvestigation2: { mode:'domainRange',function:{type:'squareRoot',a:-2,h:3,k:1} },
  graphing2: { mode:'standardForm',standard:{A:2,B:1,C:4} },
  stepAlgebra2: { equation:{a:3,b:6,c:21} },
  functionOperationsLab: { mode:'operations', f:{type:'linear',a:2,b:1}, g:{type:'linear',a:-1,b:4}, x:2 },
  intervalNumberLine: { min:-8,max:8,step:1,variable:'x',ask:['graph','interval'],intervals:[{min:-3,max:5,minClosed:true,maxClosed:false}] },
  relationMapping: { pairs:[{x:-2,y:3},{x:1,y:2},{x:3,y:-1}],ask:['mapping','domain','range','isFunction'] },
  openSortBoard: {
    items:[
      {id:'a',label:'y = 2x + 1'},
      {id:'b',label:'y = x²'},
      {id:'c',label:'y = -3x + 4'},
      {id:'d',label:'y = (x - 1)²'},
    ],
    minGroups:2,
    maxGroups:2,
    requireGroupNames:false,
    requireRationale:false,
    validSchemes:[{id:'family',groups:[{itemIds:['a','c']},{itemIds:['b','d']}]}],
  },
  constraintFunctionBuilder: { allowedFamilies:['quadratic','absolute','linear'],constraints:[{id:'family',kind:'family',value:'quadratic',label:'A quadratic relation'}],graph:{xMin:-8,xMax:8,yMin:-8,yMax:8} },
  linearTableWorkbench: {
    mode:'deriveEquation',
    rows:[{x:-2,y:5.5},{x:1,y:4.75},{x:4,y:4},{x:7,y:3.25}],
    requiredComparisons:3,
  },
  expressionMeaning: {
    questionId:'preview-expression-meaning',
    expressions:[
      {id:'rate',expression:'15',unit:'dollars per shirt',contextMeaning:'selling price earned for each shirt sold',mathRole:'rate of change / slope'},
      {id:'constant',expression:'-45',unit:'dollars',contextMeaning:'value associated with the three shirts given away',mathRole:'y-intercept / constant term'},
      {id:'adjustedInput',expression:'(t - 3)',unit:'shirts',contextMeaning:'shirts available to sell after three are given away',mathRole:'adjusted input'},
    ],
    choiceBanks:{
      units:['dollars per shirt','dollars','shirts','minutes'],
      contextMeanings:['selling price earned for each shirt sold','value associated with the three shirts given away','shirts available to sell after three are given away','total time spent selling'],
      mathRoles:['rate of change / slope','y-intercept / constant term','adjusted input','independent variable'],
    },
  },
  representationBridge: {
    mode:'linear',
    source:{kind:'table',rows:[{x:0,y:-20},{x:2,y:-10},{x:4,y:0},{x:6,y:10}]},
    context:{
      inputLabel:'items sold',outputLabel:'profit',inputUnit:'items',outputUnit:'dollars',
      rateUnit:'dollars per item',rateMeaning:'profit earned for each item sold',
      yInterceptMeaning:'starting profit after paying the booth fee',
      zeroMeaning:'number of items that must be sold to break even',
    },
    requiredStages:['rateEvidence','generalForm','factoredForm','graph','meaning'],
    requiredComparisons:3,
    graphBounds:{xMin:-2,xMax:8,yMin:-25,yMax:15},
    feedbackTiming:'checkpoint',
  },
  solutionReview2: { solutionSteps:['Identify the target.','Use a mathematically valid strategy.','Verify in the original problem.'] },
  // The Matrix Lab's solve view: write A·X = B, then X = A⁻¹B on the calculator.
  matrixLab: {
    questionId:'preview-matrix-lab',
    mode:'solve',
    prompt:'Solve the system using technology with matrices.',
    equations:['2x - 3y = 7','y + z = -5','x + 2y + 4z = -17'],
    variables:['x','y','z'],
    technology:{operations:['inverse','inverseTimes']},
  },
  // The Radical Workshop's simplify view: factor, then take the root.
  radicalWorkshop: {
    questionId:'preview-radical-workshop',
    mode:'simplify',
    prompt:'Simplify $3\\sqrt{72x^5y^2}$.',
    index:2,
    coefficient:3,
    radicand:'72x^5y^2',
  },
  // Answer Formats' match table (docs/platform/RESPONSE_FORMATS_TOOL.md): native radio rows, which the
  // draft sweep (tests/browser/toolDraftSyncSweep.mjs) answers like a student. The row ids are named like
  // keys on purpose: the draft keeps ids as values, so the server backup still takes it.
  responseFormats: {
    questionId:'preview-response-formats',
    mode:'matchTable',
    prompt:'Consider the system x + y = 5 and 2x − y = 1. Select the correct answer in each row.',
    rowHeader:'Ordered Pair',
    columns:['In the solution set','Not in the solution set'],
    rows:[
      {id:'solution',label:'$(2, 3)$',correctColumn:'In the solution set'},
      {id:'score',label:'$(0, 5)$',correctColumn:'Not in the solution set'},
      {id:'p3',label:'$(1, 1)$',correctColumn:'Not in the solution set'},
    ],
  },
  // Plane Space: only while its switch is on.
  ...((globalThis.__PLANE_SPACE__ ?? PLANE_SPACE) ? { planeSpace: planeSpaceLabSample() } : null),
};

export default function MathToolsLab() {
  const tools = useMemo(() => listTools(), []);
  const [toolId, setToolId] = useState('transformationsLab');
  // The new teacher view opens on the list: the first tool opens itself full screen, over the menu, before
  // anyone asked for one (first-hour review, row 40). The classic view opens on it, as always.
  const [picked, setPicked] = useState(false);
  const chosen = picked || typeof document === 'undefined' || document.documentElement.dataset.teacherView !== 'new';
  const [eventLog, setEventLog] = useState([]);
  const definition = getToolDefinition(toolId);
  const Tool = definition.component;
  const onAction = (type, payload) => setEventLog((log) => [{ type, payload, at:new Date().toLocaleTimeString() }, ...log].slice(0, 8));

  return <div style={{ minHeight:'100vh', background:'var(--mm-primary-subtle)', color:'var(--mm-text-strong)', fontFamily:'Inter, ui-sans-serif, system-ui, sans-serif' }}>
    {/* White text on this gradient has to stay opaque: dimmed to 85-90% it measured 4.1-4.4:1 against the lighter end,
        and the pill is darkened, not lightened, for the same reason (TT27). */}
    <header style={{ background:'linear-gradient(135deg,#174ea6,#2468e5)', color:'#fff', padding:'24px 28px' }}>
      <div style={{ maxWidth:1180, margin:'0 auto', display:'flex', justifyContent:'space-between', gap:18, alignItems:'center', flexWrap:'wrap' }}>
        {/* The bench opens inside the teacher's workspace, under its level-2 "Math Tools Lab": for a screen reader its title is level 3, so the page keeps one level-1 heading. The tag, and so the look, stay. */}
        <div><div style={{fontWeight:900,fontSize:'calc(13 * var(--mm-px))',letterSpacing:1.1}}>MATHMASTER · TOOL PREVIEW</div><h1 aria-level={3} style={{margin:'5px 0 0',fontSize:'calc(30 * var(--mm-px))',color:'inherit'}}>Math Tools Preview Bench</h1><p style={{margin:'6px 0 0'}}>Try any interactive tool the way a student sees it. Nothing here is graded or saved. Worked answers are shown on this page only — students never see them.</p></div>
        <div style={{background:'rgba(0,0,0,.2)',border:'1px solid rgba(255,255,255,.28)',padding:'10px 14px',borderRadius:12,fontWeight:800}}>Teacher preview</div>
      </div>
    </header>
    {/* Sidebar pattern: a 260px tool list beside the tool on wide screens, stacked
        on a phone (the old fixed 260px column pushed the tool off-screen). */}
    <div style={{ maxWidth:1180, margin:'0 auto', padding:24, display:'flex', flexWrap:'wrap', alignItems:'flex-start', gap:20 }}>
      <aside className="mm-tools-lab-list" style={{ flex:'1 1 260px', maxWidth:'100%', background:'var(--mm-surface)', border:'1px solid var(--mm-tint-border)', borderRadius:16, padding:14, height:'fit-content', position:'sticky', top:16, boxSizing:'border-box' }}>
        <h2 style={{fontSize:'calc(15 * var(--mm-px))',margin:'4px 6px 10px'}}>Tools</h2>
        <div style={{display:'grid',gap:6}}>{tools.map((tool)=><button key={tool.toolId} type="button" onClick={()=>{setPicked(true);setToolId(tool.toolId);setEventLog([]);}} style={{textAlign:'left',padding:'10px 11px',borderRadius:9,border:chosen&&toolId===tool.toolId?'1px solid #1a73e8':'1px solid transparent',background:chosen&&toolId===tool.toolId?'var(--mm-primary-subtle)':'transparent',color:'var(--mm-text)',fontWeight:chosen&&toolId===tool.toolId?800:600,cursor:'pointer'}}>{tool.label}</button>)}</div>
      </aside>
      {/* The tool and what the bench says about it: the accessibility certification audits each tool here
          (tests/browser/accessibilityTeacherScreens.mjs, the Lab's other tools). */}
      {!chosen && <p style={{flex:'999 1 420px', minWidth:0, margin:0, padding:16}}>Choose a tool from the list to try it.</p>}
      {chosen && <section className="mm-tools-lab-tool" style={{flex:'999 1 420px', minWidth:0}}>
        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}>{definition.courses.map(course=><span key={course} style={{padding:'6px 9px',borderRadius:999,background:'var(--mm-surface)',border:'1px solid var(--mm-tint-border)',fontSize:'calc(12 * var(--mm-px))',fontWeight:800}}>{course}</span>)}</div>
        {/* The teacher bench is the one surface that may show worked answers:
            it exists to inspect a tool, not to be graded by it. */}
        <ToolRuntimeProvider showImmediateFeedback revealAnswers>
          <Tool questionData={SAMPLE_SPECS[toolId] || {}} onAction={onAction} attemptRecord={{isCorrect:false,attemptNumber:2,score:.5,response:{sample:'student response'}}} />
        </ToolRuntimeProvider>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',gap:16,marginTop:18}}>
          <div style={{background:'var(--mm-surface)',border:'1px solid var(--mm-tint-border)',borderRadius:14,padding:16}}><h3 style={{marginTop:0,fontSize:'calc(15 * var(--mm-px))'}}>Capability Contract</h3><pre style={{whiteSpace:'pre-wrap',fontSize:'calc(12 * var(--mm-px))',margin:0}}>{JSON.stringify(definition.capabilities,null,2)}</pre></div>
          <div style={{background:'var(--mm-surface)',border:'1px solid var(--mm-tint-border)',borderRadius:14,padding:16}}><h3 style={{marginTop:0,fontSize:'calc(15 * var(--mm-px))'}}>Attempt Event Preview</h3>{eventLog.length?eventLog.map((event,i)=><div key={i} style={{padding:'7px 0',borderBottom:'1px solid var(--mm-tint-border)',fontSize:'calc(12 * var(--mm-px))'}}><strong>{event.type}</strong> · {event.at}</div>):<p style={{color:'var(--mm-text-muted)',fontSize:'calc(13 * var(--mm-px))'}}>Interact with the tool and submit a response to inspect its contract event.</p>}</div>
        </div>
      </section>}
    </div>
  </div>;
}
