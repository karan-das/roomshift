export function tokens(s){
 const t=String(s).normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[];
 return [...t,...t.slice(1).map((w,i)=>t[i]+'_'+w)];
}
export function train(data){
 const vocab=new Set(), counts={}, totals={}, docs={};let N=0;
 for(const [label,examples] of Object.entries(data)){counts[label]={};totals[label]=0;docs[label]=examples.length;N+=examples.length;
  for(const example of examples)for(const token of tokens(example)){vocab.add(token);counts[label][token]=(counts[label][token]||0)+1;totals[label]++;}}
 return {version:1,vocab:[...vocab].sort(),counts,totals,docs,N};
}
export function classify(model,input){
 const vocab=new Set(model.vocab), features=tokens(input).filter(x=>vocab.has(x));
 const labels=Object.keys(model.docs);
 const scored=labels.map(label=>({label,score:Math.log(model.docs[label]/model.N)+features.reduce((sum,t)=>sum+Math.log(((model.counts[label][t]||0)+1)/(model.totals[label]+vocab.size)),0)}));
 const max=Math.max(...scored.map(x=>x.score)),sum=scored.reduce((acc,x)=>acc+Math.exp(x.score-max),0);
 const ranked=scored.map(x=>({label:x.label,score:Math.exp(x.score-max)/sum})).sort((a,b)=>b.score-a.score);
 const text=String(input).toLowerCase(), mentionsLift=/(\blift\b|\belevator\b|लिफ्ट)/u.test(text), question=/\?|\b(maybe|might|could|if|tomorrow|whether|hypothetically)\b/i.test(text);
 const confirmed=mentionsLift&&!question&&features.length>=3&&ranked[0].score>=0.62&&ranked[0].label!=='unclear'&&!/\b(no|not)\s+(longer\s+)?(broken|down|outage|out of order|unavailable)\b/i.test(text);
 return {intent:confirmed?ranked[0].label:'unclear',score:ranked[0].score,ranked,features:features.length,reason:confirmed?'Supported lift status intent recognized.':'A definite supported lift status was not confidently established. Clarify before planning.'};
}
