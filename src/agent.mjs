import {classify} from './classifier.mjs';
import {model} from './model.mjs';

export const rooms=Object.freeze([
 {id:'A',name:'A · Exam hall',floor:1,capacity:12,features:['exam','teaching']},
 {id:'B',name:'B · Studio',floor:1,capacity:10,features:['teaching']},
 {id:'G',name:'G · Seminar room',floor:0,capacity:16,features:['exam','teaching']}
]);
export const sessions=Object.freeze([
 {id:'exam',name:'Mathematics exam',people:12,needsStepFree:true,feature:'exam',movable:true,start:'10:00',end:'11:30'},
 {id:'group',name:'Design workshop',people:8,needsStepFree:false,feature:'teaching',movable:true,start:'10:00',end:'11:30'}
]);
export const initial=Object.freeze({exam:'A',group:'G'});
export function allowed(session,room,world){
 return !!room && !world.blocked.includes(room.id)&&room.capacity>=session.people&&room.features.includes(session.feature)&&(!session.needsStepFree||room.floor===0||world.lift==='working');
}
const overlaps=(a,b)=>a.start<b.end&&b.start<a.end;
export function validateState(state,world){
 const violations=[];
 for(const s of sessions){
  const r=rooms.find(r=>r.id===state[s.id]);
  if(!r)violations.push({type:'room',session:s.id});
  else{
   if(world.blocked.includes(r.id))violations.push({type:'availability',session:s.id});
   if(s.people>r.capacity)violations.push({type:'capacity',session:s.id});
   if(!r.features.includes(s.feature))violations.push({type:'equipment',session:s.id});
   if(s.needsStepFree&&r.floor!==0&&world.lift!=='working')violations.push({type:'accessibility',session:s.id});
  }
 }
 for(let i=0;i<sessions.length;i++)for(let j=i+1;j<sessions.length;j++)if(state[sessions[i].id]===state[sessions[j].id]&&overlaps(sessions[i],sessions[j]))violations.push({type:'booking',session:sessions[j].id});
 return violations;
}
export function solve(world,start=initial){
 const key=s=>sessions.map(x=>s[x.id]).join(',');
 const queue=[{state:{...start},moves:[]}],seen=new Set([key(start)]);
 let explored=0;
 for(let i=0;i<queue.length;i++){
  const {state,moves}=queue[i];explored++;
  if(validateState(state,world).length===0)return {moves,state,explored};
  for(const s of sessions){
   if(!s.movable)continue;
   for(const r of rooms){
    if(state[s.id]===r.id||!allowed(s,r,world))continue;
    if(sessions.some(other=>other.id!==s.id&&state[other.id]===r.id&&overlaps(s,other)))continue;
    const next={...state,[s.id]:r.id},k=key(next);
    if(seen.has(k))continue;seen.add(k);
    queue.push({state:next,moves:[...moves,{session:s.id,from:state[s.id],to:r.id}]});
   }
  }
 }
 return {moves:null,state:null,explored};
}
// Independently replay the proposed actions, check the destination and all final constraints.
export function verify(moves,world,start=initial){
 let state={...start};const errors=[];
 if(!Array.isArray(moves))return {valid:false,errors:['No plan to verify'],state:null};
 for(const m of moves){
  const s=sessions.find(x=>x.id===m.session),r=rooms.find(x=>x.id===m.to);
  if(!s||!r||!s.movable||m.from!==state[s?.id]||m.from===m.to){errors.push('Invalid move sequence');break;}
  if(world.blocked.includes(r.id)||s.people>r.capacity||!r.features.includes(s.feature)||(s.needsStepFree&&r.floor>0&&world.lift!=='working')){errors.push('Destination constraint failed');break;}
  if(sessions.some(o=>o.id!==s.id&&state[o.id]===r.id&&o.start<s.end&&s.start<o.end)){errors.push('Room already booked');break;}
  state[s.id]=r.id;
 }
 errors.push(...validateState(state,world).map(x=>x.type+' · '+x.session));
 return {valid:errors.length===0,errors,state};
}
export const initialWorld=()=>({lift:'working',blocked:[]});
export function runAgent(input,blocked=[],start=initial,previous=initialWorld()){
 if(typeof input!=='string'||!input.trim()||input.length>320)throw new Error('Enter an incident in 1–320 characters.');
 if(!Array.isArray(blocked)||blocked.some(id=>!rooms.some(r=>r.id===id)))throw new Error('Invalid blocked room.');
 const interpretation=classify(model,input);
 const trace=[{name:'Interpret incident',detail:interpretation.reason,status:interpretation.intent==='unclear'?'warning':'done'}];
 if(interpretation.intent==='unclear')return {status:'clarify',interpretation,trace,moves:[],state:{...start},world:previous};
 const world={lift:interpretation.intent==='lift_outage'?'failed':'working',blocked:[...new Set(blocked)]};
 const violations=validateState(start,world);
 trace.push({name:'Inspect campus schedule',detail:rooms.length+' rooms · '+sessions.length+' concurrent sessions · '+violations.length+' initial constraint violation(s)',status:'done'});
 const solution=solve(world,start);
 trace.push({name:'Search feasible relocations',detail:solution.explored+' distinct states explored · '+(solution.moves===null?'no complete feasible plan':solution.moves.length+' move(s)'),status:solution.moves===null?'warning':'done'});
 if(solution.moves===null)return {status:'blocked',interpretation,trace,moves:[],state:{...start},world,violations,explored:solution.explored};
 const audit=verify(solution.moves,world,start);
 trace.push({name:'Independently verify',detail:audit.valid?'Route, capacity, room features and bookings pass':'Rejected: '+audit.errors.join(', '),status:audit.valid?'done':'warning'});
 return {status:audit.valid?(solution.moves.length?'ready':'safe'):'blocked',interpretation,trace,moves:audit.valid?solution.moves:[],state:audit.valid?audit.state:{...start},world,violations,explored:solution.explored,audit};
}
