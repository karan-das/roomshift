import {rooms,sessions,initial,initialWorld,runAgent,verify} from './agent.mjs';
import {metrics} from './model.mjs';
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
let current={...initial},world=initialWorld(),pending=null,beforeState={...initial},view='before';
function status(kind,title,detail){const box=$('status');box.className='status-box '+kind;box.replaceChildren(make('span','','status-dot'));const body=make('div');body.append(make('b',title),make('p',detail));box.append(body);}
function renderMap(state,env,comparison=null){
 for(const room of rooms){const el=$('room-'+room.id),badge=$('badge-'+room.id),occ=$('occupant-'+room.id),session=sessions.find(s=>state[s.id]===room.id),blocked=env.blocked.includes(room.id),route=!!session&&session.needsStepFree&&room.floor>0&&env.lift!=='working';
  const moved=!!comparison&&!!session&&comparison[session.id]!==room.id;
  el.className='room'+(room.id==='G'?' ground-room':'')+(blocked||route?' restricted':'')+(moved?' moved':'');
  badge.textContent=blocked?'Unavailable':route?'No access':session?'Occupied':'Available';
  occ.replaceChildren();occ.className='occupant'+(!session?' vacant':'');
  if(session){occ.append(make('b',session.name),make('span',session.people+' people'+(session.needsStepFree?' · step-free':'')));}
  else{occ.textContent=blocked?'Conflicting booking':'No scheduled session';}
 }
 $('lift').className='lift'+(env.lift==='failed'?' failed':'');
 $('lift-status').textContent=env.lift==='failed'?'Out of service':'Operational';
 $('route-label').textContent=env.lift==='failed'?'Lift route unavailable':'Step-free route via lift';
}
function setView(next){view=next;$('before').setAttribute('aria-pressed',String(view==='before'));$('after').setAttribute('aria-pressed',String(view==='after'));if(view==='after'&&pending?.status==='ready')renderMap(pending.state,pending.world,beforeState);else renderMap(current,pending?.world??world);}
function renderTrace(trace){
 const list=$('trace');list.replaceChildren();
 for(const [i,item] of trace.entries()){const li=make('li');li.append(make('span',String(i+1).padStart(2,'0'),'trace-num'));const wrap=make('div');wrap.append(make('b',item.name),make('small',item.detail));li.append(wrap,make('span',item.status==='done'?'Complete':item.status==='warning'?'Needs attention':'Idle','trace-state '+item.status));list.append(li);}
}
function empty(text='Run the agent to see a verified relocation proposal.'){const container=make('div',undefined,'empty-plan');container.append(make('div','↗','empty-icon'),make('b','Awaiting analysis'),make('p',text));$('plan').replaceChildren(container);$('approval').hidden=true;}
function renderPlan(result){
 const p=$('plan');p.replaceChildren();$('approval').hidden=result.status!=='ready';
 const summary=make('div',undefined,'plan-summary'+(['blocked','clarify'].includes(result.status)?' warning':''));
 const title={ready:'Verified proposal',safe:'No move needed',blocked:'No feasible relocation',clarify:'Clarify the incident'}[result.status];
 const copy={ready:result.moves.length+' move(s) · '+result.explored+' states searched',safe:'Current room assignments satisfy all constraints.',blocked:'No valid complete plan found. The existing schedule remains unchanged.',clarify:'Provide a definite lift status; no change was made.'}[result.status];
 summary.append(make('b',title),make('p',copy));p.append(summary);
 const intent=make('p','ML intent: '+result.interpretation.intent.replaceAll('_',' ')+' · model score '+Math.round(result.interpretation.score*100)+'%','approval-note');p.append(intent);
 for(const [i,move] of result.moves.entries()){let s=sessions.find(x=>x.id===move.session);let row=make('div',undefined,'move');let data=make('div');data.append(make('h4',s.name),make('strong',move.from+' → '+move.to),make('small',s.people+' people · '+(s.needsStepFree?'step-free required':'standard route')));row.append(make('span',String(i+1).padStart(2,'0'),'move-no'),data);p.append(row);}
 if(result.audit?.valid){const checks=make('ul',undefined,'checks');for(const x of ['Accessible route','Room capacity','Room features','No overlapping bookings'])checks.append(make('li','✓  '+x));p.append(checks);}
}
function invalidate(){if(!pending)return;pending=null;$('after').disabled=true;setView('before');empty('Scenario changed. Run the agent again.');renderTrace([{name:'Scenario changed',detail:'Run again to analyze the new incident.',status:'idle'}]);status('','Ready to re-run','The previous proposal was discarded.');}
function run(){
 try{
  beforeState={...current};
  pending=runAgent($('incident').value,$('block-b').checked?['B']:[],current,world);
  renderPlan(pending);renderTrace(pending.trace);$('after').disabled=pending.status!=='ready';setView(pending.status==='ready'?'after':'before');
  const details={ready:['Verified relocation available','Review the proposed moves, then approve or discard.'],blocked:['No feasible plan','No partial relocation was applied.'],clarify:['More detail needed','Describe a definite elevator outage or restoration.'],safe:['Current schedule is safe','No relocation is necessary.']};
  status(pending.status,...details[pending.status]);
 }catch(err){status('clarify','Check your input',err.message);invalidate();}
}
$('run').addEventListener('click',run);
$('approve').addEventListener('click',()=>{if(pending?.status!=='ready')return;const audit=verify(pending.moves,pending.world,current);if(!audit.valid){status('blocked','Verification failed','Proposal was not applied.');return;}current={...audit.state};world={...pending.world};pending=null;$('after').disabled=true;setView('before');$('approval').hidden=true;status('approved','Simulation updated','The approved room assignments are now current.');const n=make('div',undefined,'plan-summary');n.append(make('b','Approved and applied'),make('p','Only the synthetic campus schedule was changed.'));$('plan').prepend(n);});
$('reject').addEventListener('click',()=>{pending=null;$('after').disabled=true;setView('before');empty('Proposal discarded. Original schedule preserved.');status('','Proposal discarded','No simulated room assignments were changed.');});
$('before').addEventListener('click',()=>setView('before'));$('after').addEventListener('click',()=>{if(!$('after').disabled)setView('after');});
function updateCount(){$('count').textContent=$('incident').value.length+'/320';}
$('incident').addEventListener('input',()=>{updateCount();invalidate();});$('block-b').addEventListener('change',invalidate);
$('preset-outage').addEventListener('click',()=>{$('incident').value='The lift is out of order and the upstairs exam needs an accessible route.';updateCount();invalidate();});
$('preset-restored').addEventListener('click',()=>{$('incident').value='The elevator has been repaired and is working again.';updateCount();invalidate();});
$('reset').addEventListener('click',()=>{current={...initial};world=initialWorld();pending=null;beforeState={...initial};$('block-b').checked=false;$('incident').value='The lift is out of order and the upstairs exam needs an accessible route.';$('after').disabled=true;setView('before');empty();renderTrace([{name:'Waiting for input',detail:'The agent will explain its actions here.',status:'idle'}]);status('','Ready for an incident','No schedule changes have been made.');updateCount();});
$('training-count').textContent=metrics.trainingExamples;$('holdout-score').textContent=metrics.correct+'/'+metrics.holdoutExamples;
for(const t of metrics.cases){$('eval-list').append(make('li',(t.correct?'✓ ':'× ')+t.input+' — '+t.predicted.replaceAll('_',' ')+' (expected '+t.expected.replaceAll('_',' ')+')'));}
setView('before');updateCount();
