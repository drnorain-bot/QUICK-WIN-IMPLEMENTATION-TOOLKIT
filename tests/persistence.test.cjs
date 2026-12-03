const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
function app(initial) {
  let stored = initial && JSON.stringify(initial);
  const listeners = {};
  const elements = {side:{}, content:{}, saved:{}};
  const context = {localStorage:{getItem:()=>stored, setItem:(_,v)=>{stored=v}}, document:{getElementById:id=>elements[id], addEventListener:(name,fn)=>{listeners[name]=fn}, querySelector:()=>null}, window:{scrollTo(){}}, confirm:()=>true};
  vm.createContext(context);
  scripts.forEach(s => vm.runInContext(s, context));
  return {context, listeners, read:()=>JSON.parse(stored)};
}
test('editing all perspectives preserves and reloads an older assessment',()=>{
  const old={title:'Earlier',journey:[],bottlenecks:[{name:'Wait',effects:'Old',patient:4,staff:3}],priority:'Wait',options:[{name:'Option'}],readiness:{decision:'Wait'},plan:{owner:'Team'},evaluation:{decision:'Continue'}};
  const a=app(old); const values={patientPerspective:'<script> & "',patientSource:'Survey',patientAvailability:'Available',staffPerspective:'Staff observation',staffSource:'Workshop',staffAvailability:'Partial'};
  for(const [key,value] of Object.entries(values)) a.listeners.input({target:{dataset:{path:'bottlenecks.0.'+key},value,type:'text',setCustomValidity(){}}});
  const saved=a.read();const expected=structuredClone(old);Object.assign(expected.bottlenecks[0],values);assert.deepEqual(saved,expected);
  const b=app(saved);assert.equal(vm.runInContext('data.bottlenecks[0].patientPerspective',b.context),values.patientPerspective);
  const rendered=vm.runInContext('renderScreen2()',b.context);assert.ok(rendered.includes('&lt;script&gt; &amp; &quot;'));assert.ok(!rendered.includes('<script>'));
  for(const fn of ['renderScreen1','renderScreen2','renderScreen7']) assert.doesNotThrow(()=>vm.runInContext(fn+'()',b.context));
});
test('removing the first bottleneck keeps the others and their selection',()=>{
 const a=app({title:'Example',journey:[],bottlenecks:[{name:'One'},{name:'Two',patientPerspective:'Second'},{name:'Three',staffPerspective:'Third'}],priority:'Three',options:[],readiness:{},plan:{},evaluation:{}});
 a.listeners.click({target:{closest:selector=>selector==='[data-remove]'?{dataset:{remove:'bottlenecks:0'}}:null}});
 const saved=a.read();assert.equal(saved.bottlenecks[0].patientPerspective,'Second');assert.equal(saved.bottlenecks[1].staffPerspective,'Third');assert.equal(saved.priority,'Three');
});

test('matching choices and older option scores survive editing and reload',()=>{
 const old={title:'Example',journey:[],bottlenecks:[{name:'Wait'}],priority:'Wait',options:[{name:'Change appointment times',fit:'Yes',impact:4,reason:'Arrivals cluster'}],readiness:{},plan:{},evaluation:{}};
 const a=app(old);for(const [path,value] of Object.entries({'options.0.suitability':'Partly suitable','options.0.suitabilityReason':'Check staff capacity','initiative':'Change appointment times','initiativeWhy':'Addresses arrivals'})) a.listeners.input({target:{dataset:{path},value,type:'text',setCustomValidity(){}}});
 const saved=a.read();assert.equal(saved.options[0].impact,4);assert.equal(saved.options[0].fit,'Yes');assert.equal(saved.options[0].suitability,'Partly suitable');assert.equal(saved.options[0].suitabilityReason,'Check staff capacity');assert.equal(saved.initiativeWhy,'Addresses arrivals');
 const b=app(saved);assert.equal(vm.runInContext('data.options[0].suitability',b.context),'Partly suitable');assert.equal(vm.runInContext('data.options[0].impact',b.context),4);
});

test('readiness statuses preserve earlier notes and later-stage data on reload',()=>{
 const old={title:'Earlier',journey:[],bottlenecks:[{name:'Wait',patientPerspective:'Travel difficulty',staffPerspective:'Busy clinic'}],priority:'Wait',initiative:'Stagger times',options:[],readiness:{d0:{evidence:'Staff gap',action:'Discuss'},decision:'Address gaps first'},plan:{owner:'Clinic'},evaluation:{decision:'Continue'}};
 const a=app(old);let screen=vm.runInContext('renderScreen4()',a.context);assert.ok(screen.includes('Travel difficulty'));assert.ok(screen.includes('Staff gap'));assert.ok(screen.includes('Not yet known'));
 a.listeners.input({target:{dataset:{path:'readiness.d0.status'},value:'Needs attention',type:'select-one',setCustomValidity(){}}});const saved=a.read();assert.equal(saved.readiness.d0.evidence,'Staff gap');assert.equal(saved.readiness.d0.action,'Discuss');assert.equal(saved.plan.owner,'Clinic');assert.equal(saved.evaluation.decision,'Continue');assert.equal(saved.readiness.d0.status,'Needs attention');const b=app(saved);assert.equal(vm.runInContext('data.readiness.d0.status',b.context),'Needs attention');
});

test('readiness source matches the bundled screen',()=>{assert.ok(html.includes(fs.readFileSync(__dirname+'/../screens/readiness.js','utf8')))});

test('readiness indication follows six statuses and preserves the team decision',()=>{
 const base={title:'Test',journey:[],bottlenecks:[{name:'Wait'}],priority:'Wait',initiative:'Stagger',options:[],readiness:{decision:'Reconsider initiative',reason:'Team judgment'},plan:{},evaluation:{}};
 const a=app(base);for(let i=0;i<6;i++)base.readiness['d'+i]={status:'Ready'};
 const b=app(base);assert.match(vm.runInContext('renderScreen4()',b.context),/Potentially ready to proceed/);
 const target={dataset:{path:'readiness.d0.status'},value:'Needs attention',type:'select-one',setCustomValidity(){},checkValidity(){return true}};b.listeners.change({target});assert.match(vm.runInContext('renderScreen4()',b.context),/Address gaps first/);assert.match(vm.runInContext('renderScreen4()',b.context),/Needs attention: People/);
 target.dataset.path='readiness.d1.status';target.value='Not yet known';b.listeners.change({target});let html=vm.runInContext('renderScreen4()',b.context);assert.match(html,/Address gaps first/);assert.match(html,/Not yet known or unselected: Process/);
 target.dataset.path='readiness.d0.status';target.value='Ready';b.listeners.change({target});assert.match(vm.runInContext('renderScreen4()',b.context),/More information needed/);assert.equal(b.read().readiness.decision,'Reconsider initiative');
 const missing=app({...base,readiness:{}});assert.match(vm.runInContext('renderScreen4()',missing.context),/More information needed/);
});

test('action table preserves legacy notes and other assessment information',()=>{
 const old={title:'Example',journey:[],bottlenecks:[{name:'Wait'}],priority:'Wait',initiative:'Stagger',options:[],readiness:{d0:{status:'Needs attention'}},plan:{actions:'Earlier notes',metric:'Waiting time'},evaluation:{decision:'Continue'}};
 const a=app(old);a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action:'addplanitem'}}:null}});let saved=a.read();assert.equal(saved.plan.actions,'Earlier notes');assert.equal(saved.plan.metric,'Waiting time');assert.equal(saved.evaluation.decision,'Continue');assert.equal(saved.actionItems.length,1);
 a.listeners.input({target:{dataset:{path:'actionItems.0.action'},value:'Discuss schedule',type:'text',setCustomValidity(){}}});saved=a.read();const b=app(saved);assert.equal(vm.runInContext('data.actionItems[0].action',b.context),'Discuss schedule');assert.match(vm.runInContext('renderScreen5()',b.context),/Earlier notes/);assert.match(vm.runInContext('renderScreen5()',b.context),/Address gaps first/);
 a.listeners.click({target:{closest:s=>s==='[data-remove]'?{dataset:{remove:'actionItems:0'}}:null}});assert.equal(a.read().actionItems.length,0);assert.equal(a.read().plan.actions,'Earlier notes');
});

test('workbook scenarios stay linked through scoring, planning and simulated results',()=>{
 for(const [action,hospital,issue,score,decision] of [['scenarioA','Hospital Simulasi A','Discharge delay',23,'Consider scale-up'],['scenarioB','Hospital Simulasi B','OT lists full',22,'Adapt and retest'],['scenarioC','Hospital Simulasi C','Incomplete routine CT referrals and coordination delays',21,'Stop']]){
  const x=app();x.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action}}:null}});const saved=x.read();assert.ok(saved.hospital.includes(hospital));assert.equal(saved.priority,issue);assert.equal(saved.bottlenecks[0].name,issue);assert.equal(vm.runInContext('score(data.bottlenecks[0])',x.context),score);assert.equal(saved.actionItems.length,2);assert.ok(saved.plan.metric);assert.ok(saved.evaluation.followup.includes('simulated'));assert.equal(saved.evaluation.decision,decision);assert.equal(saved.readiness.d0.status, action==='scenarioA' ? 'Ready' : 'Needs attention');assert.equal(Object.keys(saved.readiness).filter(k=>/^d[0-5]$/.test(k)).length,6);assert.ok(saved.plan.start);assert.ok(saved.plan.review);assert.ok(saved.plan.source);assert.equal(app(saved).read().priority,issue);
 }
});

test('fictional hospitals retain linked readiness and implementation details across screens',()=>{
 for(const action of ['scenarioA','scenarioB','scenarioC']){const x=app();x.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action}}:null}});const saved=x.read(),r=app(saved);for(const fn of ['renderScreen0','renderScreen1','renderScreen2','renderScreen3','renderScreen4','renderScreen5','renderScreen6','renderScreen7'])assert.doesNotThrow(()=>vm.runInContext(fn+'()',r.context));assert.match(vm.runInContext('renderScreen4()',r.context),/Fictional example/);assert.match(vm.runInContext('renderScreen5()',r.context),/Address gaps first/);assert.ok(saved.plan.notes.includes('Fictional'));assert.ok(saved.evaluation.source.includes('Fictional'));}
});

test('evaluation retains earlier feedback and displays plan context after new feedback is saved',()=>{
 const old={title:'Fictional',journey:[],bottlenecks:[{name:'Wait'}],priority:'Wait',initiative:'Stagger',options:[],readiness:{},plan:{metric:'Wait minutes',baseline:'95',target:'60'},evaluation:{feedback:'Earlier combined notes',followup:'70',decision:'Adapt and retest'}};
 const a=app(old);let html=vm.runInContext('renderScreen6()',a.context);for(const v of ['Wait minutes','95','60','Earlier combined notes'])assert.ok(html.includes(v));
 for(const [path,value] of Object.entries({'evaluation.patientFeedback':'Patient theme','evaluation.staffFeedback':'Staff theme','evaluation.unintendedEffects':'Check access'})) a.listeners.input({target:{dataset:{path},value,type:'text',setCustomValidity(){}}});
 const saved=a.read();assert.equal(saved.evaluation.feedback,'Earlier combined notes');assert.equal(saved.evaluation.decision,'Adapt and retest');assert.equal(saved.plan.baseline,'95');let b=app(saved);assert.equal(vm.runInContext('data.evaluation.patientFeedback',b.context),'Patient theme');assert.equal(vm.runInContext('data.evaluation.staffFeedback',b.context),'Staff theme');
});
test('evaluation screen source matches bundle',()=>{assert.ok(html.includes(fs.readFileSync(__dirname+'/../screens/evaluation.js','utf8')))});

test('summary carries action rows and separate feedback without losing older notes',()=>{
 const old={title:'Fictional',hospital:'A',unit:'Ward',journey:[],bottlenecks:[{name:'Wait'}],priority:'Wait',initiative:'Checklist',options:[],readiness:{d0:{status:'Needs attention'},d1:{status:'Not yet known'}},plan:{actions:'Earlier notes',target:'60'},evaluation:{feedback:'Earlier feedback',patientFeedback:'Patient theme',staffFeedback:'Staff theme',unintendedEffects:'Access gap'},actionItems:[{action:'<check>',responsible:'Lead',status:'In progress'}]};
 const a=app(old),html=vm.runInContext('renderScreen7()',a.context);for(const v of ['&lt;check&gt;','Lead','In progress','Earlier notes','Patient theme','Staff theme','Access gap','Earlier feedback','Address gaps first','Process'])assert.ok(html.includes(v),v);assert.equal(a.read().plan.actions,'Earlier notes');
});
test('summary screen source matches the bundle',()=>assert.ok(html.includes(fs.readFileSync(__dirname+'/../screens/summary.js','utf8'))));

test('summary includes warnings, conditions, evidence, domain statuses and safe missing values',()=>{
 const old={title:'  ',lead:'Team lead',hospital:'  ',unit:' ',journey:[],bottlenecks:[{name:'Wait',patientPerspective:'Patient before',staffPerspective:'Staff before'}],priority:'Wait',initiative:'Plan',evidence:'Fictional evidence and sources',modifiable:'Workflow',options:[],readiness:{d0:{status:'Ready',evidence:'  '},reason:'Proceed only if cover is confirmed'},plan:{scope:'Ward',risks:'Protect patients',actions:' ',period:'Week'},evaluation:{feedback:' ',g0:'Effectiveness evidence',g1:'Feasibility',g2:'Sustainability',g3:'Replicability',period:'Month',source:'Measured source'},actionItems:[{action:' ',responsible:'  ',targetDate:' ',status:' '}]};
 const a=app(old),before=JSON.stringify(a.read()),out=vm.runInContext('renderScreen7()',a.context);for(const v of ['Fictional evidence and sources','Proceed only if cover is confirmed','Protect patients','Effectiveness evidence','Patient before','Staff before','Measured source','Team lead','Not yet entered','unvalidated rules','Ready'])assert.ok(out.includes(v),v);assert.ok(!out.includes('Earlier action notes'));assert.ok(!out.includes('Earlier combined feedback'));assert.equal(JSON.stringify(a.read()),before);
});
test('newly loaded hospital and demo examples carry a printable fictional marker',()=>{
 for(const action of ['scenarioA','scenarioB','scenarioC','demo']){const a=app();a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action}}:null}});const out=vm.runInContext('renderScreen7()',a.context);assert.ok(out.includes('Fictional example – simulated data'),action);assert.ok(out.includes('Fictional')||out.includes('fictional'));}
 assert.ok(html.includes('@media print'));assert.ok(html.includes('header,aside,.actions'));
});
test('shared readiness rule yields same provisional result across screens without evidence',()=>{
 const saved={title:'Example',journey:[],bottlenecks:[],options:[],readiness:Object.fromEntries(Array.from({length:6},(_,i)=>['d'+i,{status:'Ready'}])),plan:{},evaluation:{}};const a=app(saved);for(const f of ['renderScreen4','renderScreen5','renderScreen7'])assert.ok(vm.runInContext(f+'()',a.context).includes('Potentially ready to proceed'));assert.ok(vm.runInContext('renderScreen7()',a.context).includes('without evidence'));
});

test('summary retains implementation context, extra measures and feedback provenance',()=>{
 const fixture={title:'Fictional',journey:[],bottlenecks:[{name:'Wait',patientPerspective:'Patient theme',patientAvailability:'Available',patientSource:'Survey',staffPerspective:'Staff theme',staffAvailability:'Partial',staffSource:'Workshop'}],priority:'Wait',options:[],readiness:{},plan:{notes:'Readiness gaps were addressed before the simulated pilot',additional:'Staff overtime and patient experience'},evaluation:{}};
 const a=app(fixture);const result=vm.runInContext('renderScreen7()',a.context);for(const phrase of ['Readiness gaps were addressed before the simulated pilot','Staff overtime and patient experience','Survey','Available','Workshop','Partial','Evidence text recorded for 0 of 6 domains'])assert.ok(result.includes(phrase),phrase);
 assert.equal(a.read().plan.notes,fixture.plan.notes);
 fixture.bottlenecks.push({name:'Wait'});const b=app(fixture);assert.ok(vm.runInContext('renderScreen7()',b.context).includes('bottleneck name is not unique'));
});

test('fictional hospitals load distinct service journeys and preserve them on reload',()=>{
 for(const [key,expected] of [['scenarioA','Discharge decision'],['scenarioB','Prepare the theatre list'],['scenarioC','Prepare the CT referral']]){
  const a=app();a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action:key}}:null}});const saved=a.read();assert.equal(saved.journey.length,3);assert.equal(saved.journey[0].stage,expected);for(const step of saved.journey){assert.ok(step.observation);assert.match(step.evidence,/fictional workflow/i)}assert.equal(app(saved).read().journey[0].stage,expected);
 }
});

test('both bottlenecks in every hospital have clearly fictional patient and staff examples',()=>{
 for(const key of ['scenarioA','scenarioB','scenarioC']){const a=app();a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action:key}}:null}});const saved=a.read();assert.equal(saved.bottlenecks.length,2);for(const issue of saved.bottlenecks){for(const side of ['patient','staff']){assert.ok(issue[side+'Perspective']);assert.ok(issue[side+'Source'].toLowerCase().includes('fictional'));assert.equal(issue[side+'Availability'],'Available')}}assert.equal(app(saved).read().bottlenecks[1].patientPerspective,saved.bottlenecks[1].patientPerspective)}
});

test('fictional action dates precede the pilot and evaluation follows the same case',()=>{
 for(const [key,expectedStart,expectedEnd] of [['scenarioA','2025-10-12','2025-12-26'],['scenarioB','2025-10-12','2025-12-26'],['scenarioC','2025-10-26','2025-11-22']]){
  const a=app();a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action:key}}:null}});let x=a.read();assert.equal(x.plan.start,expectedStart);assert.equal(x.plan.review,expectedEnd);assert.equal(x.evaluation.period,expectedStart+' to '+expectedEnd);for(const row of x.actionItems){assert.match(row.targetDate,/^2025-10-\d\d$/);assert.ok(row.targetDate<=x.plan.start);assert.equal(row.status,'Completed')}assert.ok(x.evaluation.patientFeedback.includes('Simulated'));assert.ok(x.evaluation.staffFeedback.includes('Simulated'));assert.ok(x.plan.additional.includes('Simulated'));assert.ok(x.evaluation.unintendedEffects);assert.deepEqual(app(x).read().actionItems,x.actionItems);
 }
});

test('fictional hospitals have connected information through every toolkit stage',()=>{
 for(const key of ['scenarioA','scenarioB','scenarioC']){const a=app();a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action:key}}:null}});const v=a.read();for(const key of ['title','hospital','unit','lead','concern','priority','priorityReason','causes','evidence','modifiable','unknown','initiative','initiativeWhy'])assert.ok(v[key],key);assert.equal(v.journey.length,3);for(const issue of v.bottlenecks)for(const field of ['name','effects','patientPerspective','patientSource','patientAvailability','staffPerspective','staffSource','staffAvailability'])assert.ok(issue[field],field);assert.ok(v.options[0].suitabilityReason);for(let i=0;i<6;i++){assert.ok(v.readiness['d'+i].status);assert.ok(v.readiness['d'+i].evidence);assert.ok(v.readiness['d'+i].action)}for(const row of v.actionItems)for(const field of ['action','responsible','targetDate','status'])assert.ok(row[field],field);for(const field of ['scope','owner','start','review','metric','baseline','target','source','measureOwner','period','additional','risks','notes'])assert.ok(v.plan[field],field);for(const field of ['followup','period','source','patientFeedback','staffFeedback','unintendedEffects','g0','g1','g2','g3','decision','rationale','lessons'])assert.ok(v.evaluation[field],field);assert.equal(v.exampleKind,'hospital-scenario');assert.ok(v.evidence.includes('Fictional workbook'));
 }
});

test('cancelling fictional scenario replacement preserves current assessment',()=>{
 const current={title:'Existing',journey:[],bottlenecks:[{name:'Existing issue'}],options:[],readiness:{},plan:{actions:'Keep these notes'},evaluation:{}};const a=app(current);let prompts=0;a.context.confirm=()=>{prompts++;return false};a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action:'scenarioA'}}:null}});assert.equal(prompts,1);assert.deepEqual(a.read(),current);
});

test('fictional timelines and measures clearly report preparation, balancing results and priority rationale',()=>{
 for(const key of ['scenarioA','scenarioB','scenarioC']){const a=app();a.listeners.click({target:{closest:s=>s==='[data-action]'?{dataset:{action:key}}:null}});let v=a.read();assert.ok(v.priorityReason.includes('scored higher'));assert.ok(v.plan.notes.includes('Fictional pre-pilot review'));assert.ok(v.plan.period.includes('2025'));assert.ok(v.evaluation.source.includes('Baseline'));assert.ok(v.evaluation.unintendedEffects.includes('Simulated'));assert.ok(v.bottlenecks[1].patientSource.includes('simulated'));assert.ok(!v.bottlenecks[1].patientSource.includes('not collected'));assert.ok(v.plan.start<'2026-12-03');assert.ok(v.plan.review<'2026-12-03');if(key==='scenarioC'){assert.ok(v.plan.metric.includes('proxy'));assert.ok(v.evaluation.source.includes('not measured'))}}
});

test('summary displays effects for the unique priority and avoids ambiguous attribution',()=>{
 const old={title:'Fictional',journey:[],bottlenecks:[{name:'Delay',effects:'Patients wait <longer> & staff coordinate'},{name:'Other',effects:'Other effect'}],priority:'Delay',options:[],readiness:{},plan:{},evaluation:{}};
 const a=app(old);const before=JSON.stringify(a.read());let out=vm.runInContext('renderScreen7()',a.context);assert.ok(out.includes('Patients wait &lt;longer&gt; &amp; staff coordinate'));assert.ok(!out.includes('Other effect'));assert.equal(JSON.stringify(a.read()),before);
 old.bottlenecks.push({name:'Delay',effects:'Ambiguous effect'});let b=app(old);out=vm.runInContext('renderScreen7()',b.context);assert.ok(out.includes('bottleneck name is not unique'));assert.ok(!out.includes('Ambiguous effect'));assert.ok(!out.includes('Patients wait &lt;longer&gt;'));
 old.priority='';let c=app(old);assert.ok(vm.runInContext('renderScreen7()',c.context).includes('until a bottleneck is selected'));
});
