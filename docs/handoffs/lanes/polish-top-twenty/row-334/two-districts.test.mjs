// Row 334, reproduced: two made-up districts, the Firestore emulator only. README.md beside this file says how to run it.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../../..')+'/'; const u=(p)=>pathToFileURL(R+p).href;
const { DISTRICT_FIELD, standInDistrictProfilesForTest, standInDistrictTenancyForTest, requestDistrict, districtProfileOf } = await import(u('functions/shared/districtTenancy.mjs'));
const { buildDistrictProfile } = await import(u('functions/shared/districtProfile.mjs'));
const { seedEmulator, isEmulatorOnlyProject } = await import(u('scripts/lib/districtTestFixture.mjs'));
const PROJECT=process.env.GCLOUD_PROJECT; assert.ok(process.env.FIRESTORE_EMULATOR_HOST && isEmulatorOnlyProject(PROJECT));
const fr=createRequire(R+'functions/index.js'); const rr=createRequire(R+'package.json');
const { initializeApp }=fr('firebase-admin/app'); const { getFirestore }=fr('firebase-admin/firestore');
const db=getFirestore(initializeApp({projectId:PROJECT},'r334'));
const { withRecordDistrict }=fr('./lib/districtRequest.js');
const plan=fr('./lib/weeklyPathServerPlan.js');
const { createServer }=await import(pathToFileURL(rr.resolve('vite')).href.replace(/index\.cjs$/,'dist/node/index.js'));
const React=(await import(pathToFileURL(rr.resolve('react')).href)).default; const { renderToStaticMarkup }=(await import(pathToFileURL(rr.resolve('react-dom/server')).href)).default;
standInDistrictProfilesForTest({'made-up-a':{name:'Made Up A',shortName:'A',state:'TX'},'made-up-b':{name:'Made Up B',shortName:'B',state:'TX'}});
const undo=standInDistrictTenancyForTest({readDistrictSettings:true,dualWriteDistrictSettings:true,requestDistrictFromAccount:true});
const as=(d,run)=>withRecordDistrict('r334',run)({data:{exists:true,data:()=>({[DISTRICT_FIELD]:d})}});
let vite,Pacing,opts,graph;
before(async()=>{
 const cls=(d,c)=>({district:d,name:`Class ${d} ${c}`,course:c,courseLevel:'standard',period:'Period 1',status:'active'});
 await seedEmulator(db,{
  'classes/a-alg1':cls('made-up-a','algebra1'),'classes/b-alg1':cls('made-up-b','algebra1'),
  'classes/a-alg2':cls('made-up-a','algebra2'),'classes/b-alg2':cls('made-up-b','algebra2'),
  'districts/made-up-b/settings/classPacing':{byClass:{'b-alg1':{currentWindow:1,windowCount:6,accelerationRadius:1}}},
 },{project:PROJECT});
 vite=await createServer({root:R,configFile:R+'vite.config.js',server:{middlewareMode:true,hmr:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
 Pacing=(await vite.ssrLoadModule('/src/components/teacher/PacingControls.jsx')).default;
 opts=await vite.ssrLoadModule('/src/platform/path/studentPathOptions.js'); graph=await vite.ssrLoadModule('/src/platform/path/skillGraph.js');
});
after(async()=>{undo();await vite?.close();});
const banner=(h)=>(h.match(/<strong>[^<]*district calendar is active[^]*?<\/div>/)||['(none)'])[0].replace(/<[^>]+>/g,'');
test('two districts',async()=>{
 const planner=await plan.loadWeeklyPlanner();
 for(const day of ['2026-08-20','2026-10-14','2027-02-10']) for(const c of ['alg1','alg2']){
  const now=Date.parse(day+'T17:00:00Z'); const got={};
  for(const d of ['a','b']) got[d]=await as('made-up-'+d,async()=>{
    assert.equal(requestDistrict(),'made-up-'+d);
    const snap=await db.doc(`classes/${d}-${c}`).get(); const rec={classId:snap.id,...snap.data()};
    const inputs=await plan.loadServerPathInputs({db,studentId:'made-up-student-'+d,classRecord:rec,planner,now});
    const html=renderToStaticMarkup(React.createElement(Pacing,{classes:[rec],activeClassId:rec.classId,pacingByClass:inputs.pacing?{[rec.classId]:inputs.pacing}:{},nowValue:now}));
    const skills=graph.getSkillGraph(rec.course);
    const p=opts.resolvePacingProvider({courseId:rec.course,skills,pacing:inputs.pacing,nowValue:now});
    const sp=planner.options.resolvePacingProvider({courseId:rec.course,skills,pacing:inputs.pacing,nowValue:now});
    const t=(x)=>JSON.stringify(skills.map(s=>x.getSkillWindow(s.skillId)?.engineTiming));
    return {ownPacing:inputs.pacing,screen:banner(html),framework:p.frameworkId,client:t(p),server:t(sp)};
  });
  console.log(day,c,'\n  A:',got.a.framework,'|',got.a.screen,'\n  B:',got.b.framework,'|',got.b.screen,'| B own saved pacing read:',JSON.stringify(got.b.ownPacing),'\n  same client timing',got.a.client===got.b.client,'same server timing',got.a.server===got.b.server);
  // The day this is fixed, this is the line that fails: turn it round then.
  assert.deepEqual([got.a.framework,got.a.screen,got.a.client,got.a.server],[got.b.framework,got.b.screen,got.b.client,got.b.server]);
 }
});
test('no place in a profile to name a calendar',()=>{
 for(const s of [{calendar:'x'},{pacingCalendar:null}]) assert.throws(()=>buildDistrictProfile('made-up-b',{name:'B',settings:s}),/Unknown setting/);
 console.log('settings of B:',Object.keys(districtProfileOf('made-up-b').settings).join(', '));
});
