import React from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import ToolShell, { Panel, ToolSplit, ResultPill, TaskCard, HintPanel } from '../shared/ToolShell';
import CoordinatePlane from '../shared/CoordinatePlane';
import { decimalTolerance, round, roundForScreen } from '../shared/toolMath';
import useToolSubmission from '../shared/useToolSubmission';
import { UNANSWERED } from '../shared/judgmentChoices.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import parabolaGeometryGrader from '../../../functions/shared/serverGrading/tools/parabolaGeometryLab.mjs';
import {
  parabolaFeatures,
  parabolaFunction,
  sampleParabolaPoint,
} from './parabolaGeometryMath';
import { SubmitText } from '../shared/ToolRuntimeContext';

const inputStyle={width:'100%',padding:9,border:'1px solid var(--mm-tint-border)',borderRadius:8,boxSizing:'border-box'};
const actionStyle={marginTop:14,padding:'10px 16px',border:0,borderRadius:8,background:'#1a73e8',color:'#fff',fontWeight:800,cursor:'pointer'};

// Rounded for the screen, or to four significant figures where a copy of the
// rounded number would be marked wrong (0.001 for 0.00137).
const shown = (value, places) => {
  const few = round(value, places);
  return Math.abs(few - value) <= decimalTolerance(value) ? few : roundForScreen(value);
};

export default function ParabolaGeometryLab({ questionData = {}, onAction }) {
  const mode=questionData.mode || 'features';
  const {feedback,submit}=useToolSubmission(onAction);
  if(mode==='equidistance') return <Equidistance questionData={questionData} feedback={feedback} submit={submit} onAction={onAction}/>;
  if(mode==='fromGeometry') return <FromGeometry questionData={questionData} feedback={feedback} submit={submit} onAction={onAction}/>;
  if(mode==='equation') return <EquationMode questionData={questionData} feedback={feedback} submit={submit} onAction={onAction}/>;
  return <FeatureMode questionData={questionData} feedback={feedback} submit={submit} onAction={onAction}/>;
}

function ParabolaVisual({spec,point=null}){
  const features=parabolaFeatures(spec);
  const fn=parabolaFunction(spec);
  const points=[{x:features.vertex[0],y:features.vertex[1],label:'vertex',fill:'#1a73e8'},{x:features.focus[0],y:features.focus[1],label:'focus',fill:'#d93025'},...features.latusRectumEndpoints.map((p,i)=>({x:p[0],y:p[1],label:i===0?'latus rectum':'',fill:'#8a3ffc'}))];
  if(point) points.push({x:point[0],y:point[1],label:'P',fill:'#137333'});
  return <CoordinatePlane xMin={-10} xMax={10} yMin={-10} yMax={10} functions={fn?[fn]:[]} points={points} verticalLines={features.directrix.kind==='vertical'?[features.directrix.value]:[]} horizontalLines={features.directrix.kind==='horizontal'?[features.directrix.value]:[]}
    // A sideways curve is drawn below, not as a function: said by the plane, which way it opens only once values may be read.
    toolMarks={{ kinds: '1 curve.', features: `1 curve, opening to the ${spec.p>0?'right':'left'}.` }}>
    {/* Only a sideways parabola draws its own curve; an upright one is a function the plane draws and says itself. */}
    {spec.orientation==='horizontal' ? ({sx,sy})=> <path d={`M ${sx(features.vertex[0])} ${sy(features.vertex[1]-5)} Q ${sx(features.vertex[0]+(spec.p>0?4:-4))} ${sy(features.vertex[1])} ${sx(features.vertex[0])} ${sy(features.vertex[1]+5)}`} fill="none" stroke="#1a73e8" strokeWidth="3" data-mm-plane-part="line"/> : null}
  </CoordinatePlane>;
}

function FeatureMode({questionData,feedback,submit,onAction}){
  const spec={h:Number(questionData.h??1),k:Number(questionData.k??-1),p:Number(questionData.p??2),orientation:questionData.orientation||'vertical'};
  const features=parabolaFeatures(spec);
  const [focusX, setFocusX] = usePersistentToolState('focusX', ''); const [focusY, setFocusY] = usePersistentToolState('focusY', ''); const [directrix, setDirectrix] = usePersistentToolState('directrix', ''); const [latus, setLatus] = usePersistentToolState('latus', '');
  // The verdict comes from the shared grader the server runs; this view only
  // shows it. The same work is reported live so a deadline can finalize it.
  // Universal Undo over these answers (TOOL-2, useFieldUndoHistory.js).
  useFieldUndoHistory({questionData,fields:{focusX:[focusX,setFocusX],focusY:[focusY,setFocusY],directrix:[directrix,setDirectrix],latus:[latus,setLatus]}});
  const work={focusX,focusY,directrix,latus};
  useReportToolWork(work);
  const check=()=>{
    const result=gradeToolCheck(parabolaGeometryGrader,questionData,work);
    submit({ isCorrect: result.isCorrect, score: result.score },work,{mode:'features',parts:result.parts});
  };
  return <ToolShell title="Parabola Geometry Lab" subtitle="Connect vertex, focus, directrix, axis, opening direction, and latus rectum." badge="Algebra II · Focus/Directrix"><TaskCard question={questionData} task='Use the vertex and p to find the focus, the directrix and the latus rectum length.' steps={['Decide which way the parabola opens from the sign of p.', 'Step |p| from the vertex along the axis to reach the focus; step |p| the other way to reach the directrix.', 'The latus rectum is 4|p| long. Enter all four values, then check.']} /><ToolSplit><Panel title="Geometry view"><ParabolaVisual spec={spec}/><p><strong>Vertex:</strong> ({spec.h}, {spec.k}) &nbsp; <strong>p:</strong> {spec.p} &nbsp; <strong>opens:</strong> {features.opens}</p></Panel><Panel title="Identify geometric features"><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}><label>Focus x<input value={focusX} onChange={e=>setFocusX(e.target.value)} style={inputStyle}/></label><label>Focus y<input value={focusY} onChange={e=>setFocusY(e.target.value)} style={inputStyle}/></label></div><label style={{display:'block',marginTop:10}}>Directrix {features.directrix.kind==='horizontal'?'y':'x'} =<input value={directrix} onChange={e=>setDirectrix(e.target.value)} style={inputStyle}/></label><label style={{display:'block',marginTop:10}}>Latus rectum length<input value={latus} onChange={e=>setLatus(e.target.value)} style={inputStyle}/></label><button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check features</SubmitText></button>{feedback?<div style={{marginTop:12}}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect?'All geometric features agree with p.':`Focus and directrix are |p|=${Math.abs(spec.p)} from the vertex; latus rectum length is 4|p|.`}</ResultPill></div>:null}<HintPanel hints={['The focus sits inside the curve and the directrix is a line outside it — both exactly |p| from the vertex.', 'A positive p opens the parabola toward the focus; a negative p flips it.', 'The latus rectum is the chord through the focus perpendicular to the axis, and its length is always 4|p|.']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel></ToolSplit></ToolShell>;
}

function Equidistance({questionData,feedback,submit,onAction}){
  const spec={h:Number(questionData.h??0),k:Number(questionData.k??0),p:Number(questionData.p??2),orientation:questionData.orientation||'vertical'};
  const point=questionData.point || sampleParabolaPoint(spec,Number(questionData.offset??4));
  // "Is P on the parabola?" is unanswered until chosen (judgmentChoices.js); it
  // opened on "Yes". The shared grader reads unanswered as neither yes nor no.
  const [focusDistance, setFocusDistance] = usePersistentToolState('focusDistance', ''); const [directrixDistance, setDirectrixDistance] = usePersistentToolState('directrixDistance', ''); const [onCurve, setOnCurve] = usePersistentToolState('onCurve', UNANSWERED);
  useFieldUndoHistory({questionData,fields:{focusDistance:[focusDistance,setFocusDistance],directrixDistance:[directrixDistance,setDirectrixDistance],onCurve:[onCurve,setOnCurve]}});
  const work={focusDistance,directrixDistance,onCurve};
  useReportToolWork(work);
  const check=()=>{
    const result=gradeToolCheck(parabolaGeometryGrader,questionData,work);
    submit({ isCorrect: result.isCorrect, score: result.score },work,{mode:'equidistance',parts:result.parts});
  };
  return <ToolShell title="Parabola Geometry Lab" subtitle="Explore how the points of a parabola relate to its focus and directrix." badge="Algebra II · Geometric Definition"><TaskCard question={questionData} task='Measure how far P is from the focus and from the directrix, then decide whether P is on the parabola.' steps={['Use the distance formula from P to the focus.', 'The distance to the directrix is measured straight down (or across) — it is a perpendicular distance.', 'If the two distances match, P is on the parabola.']} /><ToolSplit><Panel title="Point-distance model"><ParabolaVisual spec={spec} point={point}/><p>Investigate P = <strong>({shown(point[0],2)}, {shown(point[1],2)})</strong>.</p></Panel><Panel title="Measure and decide"><label>Distance P → focus<input value={focusDistance} onChange={e=>setFocusDistance(e.target.value)} style={inputStyle}/></label><label style={{display:'block',marginTop:10}}>Perpendicular distance P → directrix<input value={directrixDistance} onChange={e=>setDirectrixDistance(e.target.value)} style={inputStyle}/></label><label style={{display:'block',marginTop:10}}>Is P on the parabola?<select value={onCurve} onChange={e=>setOnCurve(e.target.value)} style={inputStyle}><option value={UNANSWERED}>Choose…</option><option value="yes">Yes</option><option value="no">No</option></select></label><button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check equidistance</SubmitText></button>{feedback?<div style={{marginTop:12}}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect?'The two distances verify the parabola definition.':'A point is on the parabola only when the focus and directrix distances match.'}</ResultPill></div>:null}<HintPanel hints={['A parabola is defined as the set of points equally far from the focus and from the directrix.', 'Distance to a horizontal directrix y = c is just |y − c|; no square root needed.', 'Compare your two numbers. If they are equal, the point is on the curve; if not, it is off it.']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel></ToolSplit></ToolShell>;
}

function FromGeometry({questionData,feedback,submit,onAction}){
  const focus=questionData.focus || [2,3]; const directrix=questionData.directrix || {kind:'horizontal',value:-1};
  const [h, setH] = usePersistentToolState('h', ''); const [k, setK] = usePersistentToolState('k', ''); const [p, setP] = usePersistentToolState('p', '');
  useFieldUndoHistory({questionData,fields:{h:[h,setH],k:[k,setK],p:[p,setP]}});
  const work={h,k,p};
  useReportToolWork(work);
  const check=()=>{
    const result=gradeToolCheck(parabolaGeometryGrader,questionData,work);
    submit({ isCorrect: result.isCorrect, score: result.score },work,{mode:'fromGeometry',parts:result.parts});
  };
  return <ToolShell title="Parabola Geometry Lab" subtitle="Reverse the geometry: infer vertex and p from a focus and directrix." badge="Algebra II · Construct from Geometry"><TaskCard question={questionData} task='Work backwards from the focus and directrix to the vertex (h, k) and the value of p.' steps={['The vertex is halfway between the focus and the directrix.', 'p is the signed distance from the vertex to the focus.', 'Enter h, k and p, then check.']} /><ToolSplit><Panel title="Given"><p><strong>Focus:</strong> ({focus[0]}, {focus[1]})</p><p><strong>Directrix:</strong> {directrix.kind==='horizontal'?'y':'x'} = {directrix.value}</p><p style={{color:'var(--mm-text-muted)'}}>The vertex lies halfway between the focus and directrix along the axis of symmetry.</p></Panel><Panel title="Recover the parabola"><div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}><label>h<input value={h} onChange={e=>setH(e.target.value)} style={inputStyle}/></label><label>k<input value={k} onChange={e=>setK(e.target.value)} style={inputStyle}/></label><label>p<input value={p} onChange={e=>setP(e.target.value)} style={inputStyle}/></label></div><button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check geometry</SubmitText></button>{feedback?<div style={{marginTop:12}}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect?'Vertex and p reconstruct the given focus/directrix.':'Find the midpoint first; signed p points from vertex toward the focus.'}</ResultPill></div>:null}<HintPanel hints={['Sketch the focus and the directrix first. The vertex must sit between them.', 'Average the focus coordinate and the directrix value along the axis of symmetry to get the vertex.', 'p is positive when the focus is above (or right of) the vertex, negative when it is below (or left).']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel></ToolSplit></ToolShell>;
}

function EquationMode({questionData,feedback,submit,onAction}){
  const spec={h:Number(questionData.h??-2),k:Number(questionData.k??1),p:Number(questionData.p??1.5),orientation:questionData.orientation||'vertical'};
  // The opening direction is unanswered until chosen; it opened on "up".
  const [coefficient, setCoefficient] = usePersistentToolState('coefficient', ''); const [opening, setOpening] = usePersistentToolState('opening', UNANSWERED);
  useFieldUndoHistory({questionData,fields:{coefficient:[coefficient,setCoefficient],opening:[opening,setOpening]}});
  const work={coefficient,opening};
  useReportToolWork(work);
  const check=()=>{
    const result=gradeToolCheck(parabolaGeometryGrader,questionData,work);
    submit({ isCorrect: result.isCorrect, score: result.score },work,{mode:'equation',parts:result.parts});
  };
  const equation=spec.orientation==='horizontal'?`(y − ${spec.k})² = 4p(x − ${spec.h})`:`(x − ${spec.h})² = 4p(y − ${spec.k})`;
  return <ToolShell title="Parabola Geometry Lab" subtitle="Translate geometric parameter p into standard focus/directrix equation form." badge="Algebra II · Equation Form"><TaskCard question={questionData} task='Read the standard form and give the value of 4p and the direction the parabola opens.' steps={['Identify p from the equation.', 'Multiply it by 4 to get the coefficient.', 'Use the sign of p and the orientation to choose the opening direction.']} /><ToolSplit><Panel title="Standard form"><p style={{fontSize:'calc(20 * var(--mm-px))',fontWeight:900}}>{equation}</p><p>Vertex: ({spec.h}, {spec.k}) · p = {spec.p}</p></Panel><Panel title="Complete the interpretation"><label>Value of 4p<input value={coefficient} onChange={e=>setCoefficient(e.target.value)} style={inputStyle}/></label><label style={{display:'block',marginTop:10}}>Opening direction<select value={opening} onChange={e=>setOpening(e.target.value)} style={inputStyle}><option value={UNANSWERED}>Choose…</option>{['up','down','left','right'].map(v=><option key={v}>{v}</option>)}</select></label><button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check equation</SubmitText></button>{feedback?<div style={{marginTop:12}}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect?'Equation coefficient and opening agree with p.':'Remember the coefficient is 4p and the sign of p controls opening direction.'}</ResultPill></div>:null}<HintPanel hints={['In (x − h)² = 4p(y − k), the whole quantity 4p is the coefficient on the right.', 'The squared variable tells you the orientation: squaring x means it opens up or down.', 'A positive p opens up (or right); a negative p opens down (or left).']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel></ToolSplit></ToolShell>;
}
