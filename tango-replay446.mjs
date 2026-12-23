// QUADLUD · Copyright © 2026 Serge Benoliel. Private candidate.
// Equality for acyclic JSON, primitive dependency sets and indexed maps.
function same(a,b){
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Object.getPrototypeOf(a)!==Object.getPrototypeOf(b))return false;
 if(a instanceof Set)return a.size===b.size&&[...a].every(v=>b.has(v));
 if(a instanceof Map)return a.size===b.size&&[...a].every(([k,v])=>b.has(k)&&same(v,b.get(k)));
 if(Array.isArray(a)&&a.length!==b.length)return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
function fail(reason){throw new Error(reason||'Invalid Tutor certificate')}
function ok(condition,reason){if(!condition)fail(reason)}
const eq=(a,b,msg)=>ok(same(a,b),msg);
const assert={ok,fail,deepEqual:eq,equal:(a,b,m)=>ok(Object.is(a,b),m),
 notEqual:(a,b,m)=>ok(!Object.is(a,b),m),doesNotMatch:(v,re)=>ok(typeof v==='string'&&!re.test(v))};
const copy=structuredClone;
export async function digest(bytes){
 const bits=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(bits),x=>x.toString(16).padStart(2,'0')).join('');
}
'use strict';
export function reader(profile){
 ok(['hop1','closure'].includes(profile));
const clean=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='captureId'?undefined:v));
// Laboratory only. No selection modules.
'use strict';
const a=assert;
const CEL=cell=>{eq(cell.length,2);const [r,c]=cell;a.ok([r,c].every(i=>Number.isInteger(i)&&i>=0&&i<6));return 6*r+c};
const version='scope/1',tree='010438fda09d1f951f7019322ab4f4dc89f3bb21';
function branch(d,b,action){
 const x=d.explanationData,h=x.assumption,w=x.witness;
 eq(Object.keys(x).sort(),["assumption","causalTrace","contradictionType","witness"]);
 eq(d.schema,1);eq(d.rule,'ASSUMPTION_CONTRADICTION');eq(d.dependencies,[]);
 eq(d.signature,d.rule+'|'+action[0].join()+'='+action[1]);
 eq(action,[h.cell,1-h.value]);a.ok([0,1].includes(h.value));
 eq(b[CEL(h.cell)],-1);eq(x.contradictionType,'TRIPLE_OVERFLOW');eq(w.kind,x.contradictionType);
 const local=b.slice();local[CEL(h.cell)]=h.value;
 const [hyp,...facts]=d.premises;
 eq([hyp.kind,hyp.cell,hyp.value,hyp.hypothesis,hyp.dependencies],['ASSUMPTION',h.cell,h.value,true,[]]);
 eq(x.causalTrace.length,1);const q=x.causalTrace[0],u=q.explanationData;
 eq(q.schema,1);eq(q.rule,'BALANCE_QUOTA');eq(q.dependencies,[]);a.ok(q.id);
 eq(u.quota,3);eq(u.reason,'QUOTA_REACHED');eq(u.forcedValue,action[1]);
 a.ok(['row','column'].includes(u.family)&&Number.isInteger(u.id)&&u.id>=0&&u.id<6);
 const line=u.id+(u.family==='row'?0:6);
 const ids=Array.from({length:6},(_,j)=>line<6?6*line+j:6*j+line-6);
 eq([u.sunCount,u.moonCount],[1,0].map(v=>ids.filter(i=>local[i]===v).length));
 eq(q.premises.filter(p=>p.hypothesis).length,1);
 eq(q.premises.filter(p=>!p.hypothesis),facts);
 for(const p of q.premises){
  eq(p.kind,'VALUE');eq(p.dependencies,[]);eq(p.value,h.value);
  eq(p.source,p.hypothesis?'assumption':'board');
  if(p.hypothesis)eq(p.cell,h.cell);else eq(b[CEL(p.cell)],p.value);
 }
 const ends=q.conclusions.map(c=>{eq(c.type,'VALUE');return [CEL(c.cell),c.value]});
 eq(u.remaining,q.conclusions.map(c=>c.cell));
 eq(q.signature,q.rule+'|'+q.conclusions.map(c=>c.cell.join()+'='+c.value).join(';'));
 basic(local,[q.rule,q.premises.map(p=>[CEL(p.cell),p.value]),line,ends]);
 for(const [i,v] of ends)local[i]=v;
 eq([w.family,w.id,w.value],[u.family,u.id,action[1]]);
 eq(w.cells.length,3);eq(w.premises.length,3);
 const start=ids.indexOf(CEL(w.cells[0]));a.ok(start>=0);
 eq(w.cells.map(CEL),ids.slice(start,start+3));
 const consumed=[];
 w.premises.forEach((p,i)=>{
  const k=CEL(p.cell);eq(p.cell,w.cells[i]);eq(p.kind,'VALUE');eq(p.hypothesis,false);
  eq(p.value,w.value);eq(local[k],w.value);
  if(b[k]===-1){eq(p.source,'deduction');eq(p.dependencies,[q.id]);consumed.push(k)}
  else{eq(p.source,'board');eq(p.dependencies,[])}
 });
 eq(consumed,ends.map(([i])=>i));
 return {reject:h,inner:ends,witness:w.cells};
}
const readScope=function read(bytes,parent,reference){
 const p=JSON.parse(bytes);
 eq(Object.keys(p).sort(),['action','close','format','parent','proof','selection','tree']);
 eq(p.format,version);eq(p.tree,tree);eq(p.parent,parent);eq(p.selection,reference);
 eq(p.action,reference.action);const d=p.proof;
 const b=parent.state.flat(),trace=branch(d,b,p.action);
 eq(p.close,{rule:'discharge',assumption:trace.reject});
 eq(d.conclusions.length,1);const [c]=d.conclusions;
 eq([c.type,c.cell,c.value],['VALUE',...p.action]);
 const after=structuredClone(parent);after.state[c.cell[0]][c.cell[1]]=c.value;
 return {trace,after,action:p.action,remaining:[]};
}

function basic(s,cert){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function check(ok,msg){if(!ok)throw Error(msg)}
 const cell=i=>Number.isInteger(i)&&i>=0&&i<36;
 const lines=Array.from({length:12},(_,i)=>Array.from({length:6},(_,j)=>i<6?6*i+j:i-6+6*j));
 function edge(a,b,k){
  return root.edges.some(([r,c,d,z])=>a===6*r+c&&b===a+(d==='d'?6:1)&&k===(z==='='?0:1));
 }
 function triple(a,b,c){
  const t=[a,b,c].sort((i,j)=>i-j);
  check(t.every(cell)&&lines.some(l=>l.slice(0,4).some((_,j)=>eq(l.slice(j,j+3),t))),'triple');
 }
 function verifyProof(cert){
  const [kind,facts,link,ends]=cert;
  check(cert.length===4&&facts.every(([i,v,...rest])=>!rest.length&&cell(i)&&[0,1].includes(v)&&s[i]===v),'facts');
  const [[a,v]]=facts,[[t,w]]=ends;
  check(ends.every(([i,y,...rest])=>!rest.length&&cell(i)&&s[i]===-1&&[0,1].includes(y)),'conclusions');
  if(kind==='BALANCE_QUOTA'){
   const l=lines[link];check(Number.isInteger(link)&&l&&facts.length===3,'unit');
   check(eq(facts,l.filter(i=>s[i]===v).map(i=>[i,v]))&&eq(ends,l.filter(i=>s[i]===-1).map(i=>[i,1-v])),'quota');
   return;
  }
  check(ends.length===1,'single');
  if(kind==='TRIPLE_CONSTRAINT'){
   check(facts.length===2&&facts[1][1]===v&&w===1-v&&link===null,'pair');
   triple(a,facts[1][0],t);return;
  }
  check(kind==='RELATION_PROPAGATION'&&facts.length===1&&link.length===4,'rule');
}
verifyProof(cert)}
const words=Array.from({length:64},(_,i)=>i.toString(2).padStart(6,'0')).filter(w=>w.split('1').length===4&&!/000|111/.test(w));
const idx=([r,c])=>{assert.ok([r,c].every(x=>Number.isInteger(x)&&x>=0&&x<6));return r*6+c};
const pair=(a,b)=>[idx(a),idx(b)].sort((x,y)=>x-y).join('-');
const parity=r=>{assert.ok(['SAME','OPPOSITE'].includes(r));return +(r==='OPPOSITE')};
function checkPropagation(d){
 const x=d.explanationData,[v,p]=d.premises,[c]=d.conclusions;
 assert.equal(d.rule,'RELATION_PROPAGATION');
 assert.equal(d.premises.length,2);assert.equal(d.conclusions.length,1);
 assert.equal(v.kind,'VALUE');assert.equal(p.kind,'RELATION');assert.equal(c.type,'VALUE');
 assert.deepEqual(x.source,v.cell);assert.equal(x.sourceValue,v.value);
 assert.deepEqual(x.target,c.cell);assert.equal(x.relation,p.relation);
 assert.equal(pair(v.cell,c.cell),pair(p.a,p.b),'foreign endpoints');
 assert.equal(x.parity,parity(p.relation));
 assert.equal(c.value,v.value^x.parity);
}
function unit(f,i){return Array.from({length:6},(_,j)=>f==='row'?6*i+j:6*j+i)}
function count(board,cells){
 const values=cells.map(i=>board[i]);
 return {sun:values.filter(v=>v===1).length,moon:values.filter(v=>v===0).length,empty:values.filter(v=>v===-1).length};
}
function checkBalance(d,state,g,result){
 const b=state.flat(),cs=d.conclusions.map(c=>[idx(c.cell),c.value]),ids=cs.map(([i])=>i);
 assert.equal(new Set(ids).size,ids.length);assert.ok(ids.every(i=>b[i]===-1));
 let units;
 if(d.rule==='RELATION_BALANCE'){
  const x=d.explanationData;
  assert.equal(x.mode,'OPPOSITE_CONTRIBUTION');assert.equal(x.quota,3);
  const line=unit(x.family,x.id),seen=new Set(),visible=count(b,line);
  units=[[x.family+':'+x.id,line]];
  function take(i){assert.ok(line.includes(i)&&!seen.has(i),'duplicate or foreign cell');seen.add(i)}
  let pairs=0;
  for(const p of d.premises){
   if(p.kind==='VALUE')take(idx(p.cell));
   else{
    assert.equal(p.relation,'OPPOSITE');
    for(const a of [p.a,p.b]){take(idx(a));assert.equal(b[idx(a)],-1)}
    pairs++;
   }
  }
  assert.deepEqual([visible.sun,visible.moon,pairs],[x.knownSun,x.knownMoon,x.fixedOppositePairs]);
  assert.deepEqual(line.filter(i=>!seen.has(i)),ids);
  const left=[3-visible.moon-pairs,3-visible.sun-pairs];
  assert.ok(left.includes(0)&&left.includes(ids.length));
  assert.deepEqual(x.targets.map(idx),ids);assert.equal(x.forcedValue,left.indexOf(ids.length));
  assert.ok(cs.every(([,v])=>v===x.forcedValue));result.accounting={visible,pairs,leftMoonSun:left};
}}
// Only a direct, single-node certificate on public values and printed links.
// The shared admit/link path also checks the state, scope, traversal and signs.
// Printed component only. The witness is a subsegment, not the whole component.
function componentTriple(d){
 return d.rule==='RELATION_BALANCE_COMPONENT'&&d.explanationData.rejected.kind==='TRIPLE_OVERFLOW';
}
function componentFocus(d,board){
 const t=d.explanationData.rejected,cs=d.conclusions.map(c=>c.cell);
 const fixed=t.cells.filter(c=>!cs.some(q=>idx(q)===idx(c)));
 assert.ok(fixed.length<3&&new Set(t.cells.map(idx)).size===3);
 for(const c of fixed){
  const i=idx(c);
  eq(board[i],t.value,'false triple source');
  checkOccurrences(d,board);
  eq(d.premises.filter(p=>p.kind==='VALUE'&&idx(p.cell)===i).slice(0,1),
    [{kind:'VALUE',factId:'F'+board.slice(0,i+1).filter(v=>v!==-1).length,cell:c,value:t.value,rank:0,source:'board',hypothesis:false,dependencies:[]}],'missing triple source');
 }
 return [...cs,...fixed];
}
function pairedQuota(d){
 return d.rule==='RELATION_BALANCE'&&d.explanationData.mode==='SAME_ORIENTATION'&&d.explanationData.rejected.kind==='BALANCE_OVERFLOW';
}
function componentQueue(body,move){
 if(pairedQuota(body.display)){
  const c=body.display.conclusions;
  eq(body.chain.length,1);eq(c.length,2);eq(body.chain[0].conclusions,c);
  eq(c.map(x=>x.cell),body.display.explanationData.component.cells);
  eq(new Set(c.map(x=>idx(x.cell))).size,2);
  for(const x of c){
   eq(x.type,'VALUE');eq(x.value,body.display.explanationData.forcedRootValue);
   eq(body.parent.state.flat()[idx(x.cell)],-1,'occupied pair');
  }
  assert.ok(!Object.hasOwn(body,'quotaFirst'));
  if(Object.hasOwn(body,'componentFirst'))eq(body.componentFirst,[c[1].cell,c[1].value],'noncanonical override');
 }
 const moves=body.display.conclusions.map(c=>[c.cell,c.value]);
 const first=body.componentFirst??moves[0];
 eq(first,move,'wrong component start');
 const rest=moves.filter(([c])=>idx(c)!==idx(first[0]));
 eq(rest.length,moves.length-1);
 eq(moves.find(([c])=>idx(c)===idx(first[0])),first);
 return [first,...rest];
}

function printedComponent(packet,leaf){
 const {at,chain,captures,parent,display}=packet;
 eq(chain.length,1);eq(packet.applied,[]);eq(leaf.dependencies,[]);
 const x=leaf.explanationData,{family,id}=x.rejected;
 const cells=leaf.conclusions.map(c=>c.cell);
 eq(leaf.signature,leaf.rule+'|'+leaf.conclusions.map(c=>c.cell.join()+'='+c.value).join(';'));
 eq(leaf.id,'candidate:'+leaf.signature);
 if(componentTriple(leaf)){
  eq(display,{...leaf,focusCells:componentFocus(leaf,parent.state.flat())},'wrong component focus');
 }else eq(display,{...leaf,focusUnits:[{family,id}],explanationData:{...x,family,id}},'presentation mismatch');
 eq(leaf.focusUnits,[]);eq(leaf.focusCells,cells);
 const links=leaf.premises.filter(p=>p.kind==='RELATION');
 const refs=links.map(p=>p.captureId);
 eq(refs.toSorted(),Object.keys(captures).sort());
 const sessions=new Set(),edges=new Set(),values=new Set();
 const board=parent.state.flat();
 for(const p of leaf.premises){
  eq([p.hypothesis,p.rank,p.dependencies],[false,0,[]]);
  if(p.kind==='VALUE'){
   const i=idx(p.cell);
   eq(p.source,'board');eq(p.value,board[i],'wrong public value');
   eq(p.factId,'F'+board.slice(0,i+1).filter(z=>z!==-1).length,'wrong board fact');
   assert.ok(['TRIPLE_OVERFLOW','BALANCE_OVERFLOW'].includes(x.rejected.kind));values.add(i);
   continue;
  }
  eq([p.kind,p.source,p.explicit],['RELATION','explicit',true]);
  const r=captures[p.captureId];
  assert.ok(Number.isInteger(r.session)&&r.session>0);sessions.add(r.session);
  eq([r.scope,r.state],[at,board]);
  const path=r.path.map(({origin,supportSignature,...hop})=>{
   eq([origin,supportSignature],[undefined,undefined],'foreign printed support');
   return hop;
  });
  eq(path,[{a:p.a,b:p.b,parity:parity(p.relation),explicit:true,source:'explicit',deductionId:null}],'wrong capture');
  edges.add(pair(p.a,p.b));
 }
 eq(sessions.size,1,'foreign session');eq(edges.size,links.length);
 const root=cells[0],members=leaf.conclusions.map(c=>({
  cell:c.cell,parity:c.value^x.forcedRootValue,rank:0,dependencies:[]
 }));
 eq(x.component,{root,cells,members});
 eq(leaf.focusRelations,members.slice(1).map(m=>({a:root,b:m.cell,parity:m.parity,relation:m.parity?'OPPOSITE':'SAME'})));
}
// Direct derived component, one retained clone and one-hop relations.
// admit.link and prove independently replay every consumed producer.
// Only an observed root candidate applied as the first deduction on its own fork.
function checkTransfer(packet){
 const {chain,parent,at,binding:{line,transfer:t,lines,owners}}=packet;
 const [first]=chain;
 eq(line.length,3);eq(line.at(-1),1);
 eq([t.origin,t.target,t.final],[[1],line.slice(1),line],'sibling fork');
 assert.ok(Number.isSafeInteger(t.from)&&Number.isSafeInteger(t.to)&&t.from!==t.to);
 const state={state:parent.state,edges:parent.edges,seq:0};
 for(const s of [t.initial,t.state]){eq(s.state,state.state,'stale parent');eq(s.edges.toSorted(),state.edges.toSorted());eq(s.seq,0)}
 eq(t.finalState.state,parent.state);eq(t.finalState.edges.toSorted(),parent.edges.toSorted());
 eq(t.finalState.seq,bindingOrder(packet)-1);
 eq(t.retained,first,'wrong retained deduction');
 const a=t.application;
 eq(a.candidate,{...first,id:'candidate:'+first.signature},'wrong candidate');
 eq(a.applied,first,'wrong producer');eq(first.id,'D1');eq(first.dependencies,[]);
 eq(a.state,parent.state);eq(first.rule,'LINE_DOMAIN_SUPPORT');
 assert.ok([t.cutRoot,a.before,a.after,t.cut].every(Number.isSafeInteger));
 assert.ok(t.cutRoot<=a.before&&a.before<=a.after&&a.after<=t.cut,'late transfer');
 const rootRefs=first.premises.filter(p=>p.kind==='RELATION').map(p=>p.captureId);
 assert.ok(rootRefs.length);
 const uses=[];
 for(const [ref,c] of Object.entries(packet.captures)){
  const n=Number(ref.split('/')[1]);eq(ref,at+'/'+n);assert.ok(Number.isSafeInteger(n)&&n>=0);
  const inherited=rootRefs.includes(ref);
  eq(lines[ref],inherited?t.origin:t.target,'wrong fork');
  eq(owners[ref],inherited?t.from:t.to,'foreign owner');
  assert.ok(inherited?n<t.cutRoot:n>=a.after&&n<t.cut,'read outside transfer');
  for(const h of c.path)if(h.deductionId===first.id){
   assert.ok(!inherited);
   const found=a.facts.filter(f=>f.a.join()===h.a.join()&&f.b.join()===h.b.join());
   eq(found.length,1,'missing copied fact');
   const [f]=found;
   eq([f.kind,f.source,f.parity,f.deductionId,f.dependencies,f.explicit,f.hypothesis],
      ['RELATION','derived',h.parity,first.id,[first.id],false,false],'false support');
   uses.push(ref);
  }
 }
 assert.ok(uses.length);
 for(const f of a.facts)assert.ok(first.conclusions.some(x=>x.type==='RELATION'&&idx(x.a)===idx(f.a)&&idx(x.b)===idx(f.b)&&x.parity===f.parity),'foreign copied relation');
 return uses;
}
function bindingOrder(packet){return packet.binding.orders.at(-1)}

function checkOccurrences(leaf,board){
    const cells=leaf.explanationData.component.cells;
    // Public facts may occur once per affected unit. Require the complete native row then column inventory.
    const facts=[];
    for(const axis of [0,1])for(const id of new Set(cells.map(c=>c[axis]))){
     for(let j=0;j<6;j++){
      const cell=axis?[j,id]:[id,j],k=idx(cell),value=board[k];if(value===-1)continue;
      assert.ok([0,1].includes(value));
      facts.push({kind:'VALUE',factId:'F'+board.slice(0,k+1).filter(x=>x!==-1).length,cell,value,source:'board',rank:0,hypothesis:false,dependencies:[]});
     }
    }
    const links=leaf.premises.filter(x=>x.kind==='RELATION');
    eq(leaf.premises,[...links,...facts],'foreign repetition');
   }
function derivedComponent(packet,leaf){
 const {at,chain,captures,parent,display,binding}=packet;
 const {line,lines,owners,orders}=binding;
 if(binding.transfer)checkTransfer(packet);
 assert.ok(line.length>1&&line.at(-1)===1&&new Set(line).size===line.length);
 const board=parent.state.flat(),seen=new Map(),refs=[],sessions=new Set();
 eq(orders.length,chain.length);eq(leaf.explanationData.rejected.kind,'BALANCE_OVERFLOW');
 for(const [i,d] of chain.entries()){
  const order=orders[i];
  assert.ok(Number.isSafeInteger(order)&&order>(orders[i-1]||0),'future producer');
  eq(d.id,'D'+order,'wrong trace position');
  if(d!==leaf){
   assert.ok(['TRIPLE_CONSTRAINT','LINE_DOMAIN_SUPPORT','BALANCE_RELATION'].includes(d.rule));
   assert.ok(d.conclusions.every(c=>c.type==='RELATION'));
   if(d.rule!=='TRIPLE_CONSTRAINT')eq(d.explanationData.quota,3);
  }
  const consumed=new Set();
  for(const p of d.premises){
   eq(p.hypothesis,false);
   if(p.kind==='VALUE'){
    const k=idx(p.cell);
    eq([p.source,p.rank,p.dependencies,p.value,p.factId],['board',0,[],board[k],'F'+board.slice(0,k+1).filter(v=>v!==-1).length]);
    continue;
   }
   eq(p.kind,'RELATION');
   const id=p.captureId,c=captures[id];
   assert.ok(c&&!refs.includes(id),'missing or repeated read');refs.push(id);
   if(!binding.transfer)eq(lines[id],line.slice(1),'foreign clone');eq(c.session,owners[id]);
   assert.ok(Number.isSafeInteger(c.session)&&c.session>0);sessions.add(c.session);
   eq(c.scope,at,'foreign scope');eq(c.state,board);if(c.path.length>1||(p.source===null&&p.explicit===false&&p.path&&c.path[0]?.explicit===false)){
    // Captured edges may run backwards. Prove connectivity and consume each producer in path order.
    const used=new Set(),vertices=new Set([idx(p.a)]);let cursor=idx(p.a),xor=0,rank=0;
    eq(p.path.length,c.path.length);
    for(const [k,h] of c.path.entries()){
     const a=idx(h.a),b=idx(h.b),q=p.path[k];
     assert.ok((a===cursor||b===cursor)&&[0,1].includes(h.parity));
     cursor=a===cursor?b:a;assert.ok(!vertices.has(cursor),'cyclic path');vertices.add(cursor);xor^=h.parity;
     const hop={a:h.a,b:h.b,parity:h.parity,explicit:h.explicit,source:h.source,deductionId:h.deductionId};
     if(h.explicit===true){
      eq([h.source,h.deductionId,h.origin,h.supportSignature],['explicit',null,undefined,undefined]);
      eq(q,{...hop,dependencies:[]});
     }else{
      const v=seen.get(h.deductionId);assert.ok(v,'future hop');
      eq([h.explicit,h.source,h.origin,h.supportSignature],[false,'derived',v.premises.map(x=>x.captureId||null),v.signature]);
      eq(q,{...hop,dependencies:[v.id],support:v});
      eq(v.conclusions.filter(x=>x.type==='RELATION'&&pair(x.a,x.b)===pair(h.a,h.b)&&x.parity===h.parity).length,1);
      used.add(v.id);consumed.add(v.id);rank=Math.max(rank,v.rank);
     }
    }
    eq([cursor,xor,p.explicit,p.source,p.rank,p.dependencies],[idx(p.b),parity(p.relation),false,null,rank,[...used]]);
    continue;
   }
   eq(c.path.length,1);
   const h=c.path[0];
   eq([h.a,h.b,h.parity,h.explicit],[p.a,p.b,parity(p.relation),p.explicit]);
   if(h.explicit){
    eq([h.source,h.deductionId,h.origin,h.supportSignature,p.dependencies,p.rank],['explicit',null,undefined,undefined,[],0]);
    if(p.path)eq(p.path,[{a:h.a,b:h.b,parity:h.parity,explicit:true,source:'explicit',deductionId:null,dependencies:[]}]);
   }else{
    const producer=seen.get(h.deductionId);
    assert.ok(producer,'missing earlier producer');
    eq([p.source,h.source,p.rank,p.dependencies],['derived','derived',producer.rank,[producer.id]]);
    eq(producer.conclusions.filter(c=>pair(c.a,c.b)===pair(h.a,h.b)&&c.parity===h.parity).length,1);
    consumed.add(producer.id);
   }
  }
  eq(d.dependencies,[...consumed],'missing dependency');
  seen.set(d.id,d);
 }
 const needed=new Set();
 function visit(d){if(needed.has(d.id))return;needed.add(d.id);for(const k of d.dependencies)visit(seen.get(k))}
 visit(leaf);eq(needed,new Set(seen.keys()));eq(sessions.size,binding.transfer?2:1);
 for(const m of [lines,owners,captures])eq(Object.keys(m).sort(),refs.toSorted());
 const x=leaf.explanationData,{family,id}=x.rejected;
 eq(display,{...leaf,focusUnits:[{family,id}],explanationData:{...x,family,id}});
 eq(leaf.focusCells,leaf.conclusions.map(c=>c.cell));eq(x.component.cells,leaf.focusCells);
 eq(x.component.root,leaf.focusCells[0]);
 eq(leaf.signature,leaf.rule+'|'+leaf.conclusions.map(c=>c.cell.join()+'='+c.value).join(';'));
 eq(leaf.focusUnits,[]);
 const paths=new Map([[idx(x.component.root),[]]]);
 for(const p of leaf.premises.filter(p=>p.kind==='RELATION')){
  let a=idx(p.a),b=idx(p.b);if(!paths.has(a))[a,b]=[b,a];
  assert.ok(paths.has(a)&&!paths.has(b),'non-tree component');
  paths.set(b,[...new Set([...paths.get(a),...p.dependencies])]);
 }
 for(const m of x.component.members)eq(m.dependencies,paths.get(idx(m.cell)),'foreign member dependencies');
 eq(x.component.members.map(m=>[m.cell,m.parity]),leaf.conclusions.map(c=>[c.cell,c.value^x.forcedRootValue]));
 eq(leaf.focusRelations,x.component.members.slice(1).map(m=>({a:x.component.root,b:m.cell,parity:m.parity,relation:m.parity?'OPPOSITE':'SAME'})));
}

function admit(packet,parent){
 const lastRaw=packet.chain.at(-1);
 if(packet.chain.length===1 && (lastRaw?.rule==='RELATION_BALANCE_COMPONENT'||(lastRaw?.rule==='RELATION_BALANCE'&&lastRaw.explanationData.mode==='SAME_ORIENTATION')) && ['TRIPLE_OVERFLOW','BALANCE_OVERFLOW'].includes(lastRaw.explanationData.rejected.kind))
      checkOccurrences(lastRaw,parent.state.flat());
 const {chain,display,at}=packet;
 eq(packet.parent,parent);
 const result={nodes:[],paths:[]},state=parent.state,g={e:parent};
 const byId=new Map();
 for(const [order,d] of chain.entries()){
  assert.ok(d.id&&!byId.has(d.id),'duplicate');
  byId.set(d.id,{order,d});
 }
 const leaf=chain.at(-1);
 assert.ok(leaf,'missing chain');
 for(const key of ['rule','signature','premises','conclusions','dependencies'])eq(clean(display[key]),clean(leaf[key]));
 const activeIds=new Set();
 function link(d,index){
  assert.ok(!activeIds.has(d.id),'cycle');activeIds.add(d.id);
  const out=copy(d);
  for(const p of out.premises){
   if(p.kind!=='RELATION')continue;
   const record=packet.captures[p.captureId];
   assert.ok(record&&record.scope===at&&p.captureId.startsWith(at+'/'),'foreign capture');
   eq(record.state,state.flat());
   assert.ok(record.path?.length,'missing path');
   p.path=copy(record.path);
   const deps=new Set();
   for(const h of p.path){
    if(h.explicit){eq(h.deductionId,null);continue}
    const item=byId.get(h.deductionId);
    assert.ok(item,'missing support');
    assert.ok(!activeIds.has(item.d.id),'cycle');
    assert.ok(item.order<index,'future support');
    assert.equal(h.supportSignature,item.d.signature,'foreign signature');
    eq(h.origin,item.d.premises.map(q=>q.captureId||null));
    deps.add(h.deductionId);
    h.support=link(item.d,item.order);
   }
   eq([...deps].sort(),p.dependencies.toSorted());
  }
  activeIds.delete(d.id);return out;
 }
 if(leaf.rule==='RELATION_BALANCE'&&[display,leaf].some(q=>q.explanationData?.mode==='SAME_ORIENTATION'))
 {
   const y=leaf.explanationData,t=y.rejected;
   if(t.kind==='BALANCE_OVERFLOW'){
    for(const k of ['family','id']){
     if(Object.hasOwn(y,k))eq(y[k],t[k],'wrong source unit');
     eq(display.explanationData[k],t[k],'wrong presentation unit');
    }
    eq(display.explanationData,{...y,family:t.family,id:t.id},'changed display witness');
   }else eq(display.explanationData,y,'changed display witness');
  }
 if(leaf.rule==='LINE_DOMAIN_SUPPORT')eq(leaf.explanationData,display.explanationData);
 if(leaf.rule==='RELATION_BALANCE_COMPONENT'){
  if(packet.binding&&chain.length>1)derivedComponent(packet,leaf);
  else printedComponent(packet,leaf);
 }
 g.d=link(leaf,chain.length-1);
  const printed=new Map(g.e.edges.map(([r,c,d,s])=>[pair([r,c],d==='r'?[r,c+1]:[r+1,c]),+(s==='×')]));
 const done=new Map(),active=new Set();
 function prove(d){
  if(done.has(d.id)){assert.deepEqual(d,done.get(d.id));return}
  assert.ok(!active.has(d.id));active.add(d.id);
  const x=d.explanationData;
  if(d!==g.d)assert.ok(['row','column'].includes(x.family));
  const unit=Array.from({length:6},(_,i)=>x.family==='row'?[x.id,i]:[i,x.id]);
  const offset=a=>{if(d===g.d)return idx(a);const i=unit.map(idx).indexOf(idx(a));assert.ok(i>=0);return i};
  const vals=[],rels=[];
  for(const p of d.premises){
   assert.equal(p.hypothesis,false);
   if(p.kind==='VALUE'){
    assert.equal(p.source,'board');assert.deepEqual(p.dependencies,[]);
    assert.equal(state.flat()[idx(p.cell)],p.value);assert.ok([0,1].includes(p.value));
    vals.push([offset(p.cell),p.value]);continue;
   }
   assert.equal(p.kind,'RELATION');assert.ok(p.path.length);
   let at=idx(p.a),xor=0;
   const trace={id:d.id,from:at,hops:[]};result.paths.push(trace);
   for(const h of p.path){
    const a=idx(h.a),b=idx(h.b);
    assert.ok(a!==b&&(a===at||b===at));at=a===at?b:a;
    assert.ok([0,1].includes(h.parity));
    trace.hops.push([at,h.parity,h.deductionId]);
    if(h.explicit){
     assert.equal(h.source,'explicit');assert.equal(printed.get(pair(h.a,h.b)),h.parity);
    }else{
     assert.equal(h.source,'derived');assert.ok(h.support,'missing support');
     assert.equal(h.deductionId,h.support.id);prove(h.support);
     assert.ok(h.support.conclusions.some(c=>c.type==='RELATION'&&pair(c.a,c.b)===pair(h.a,h.b)&&c.parity===h.parity));
    }
    xor^=h.parity;
   }
   assert.equal(at,idx(p.b));assert.equal(xor,parity(p.relation));trace.xor=xor;
   rels.push([offset(p.a),offset(p.b),xor]);
  }
  if(d===g.d)return terminal(d,state,g,result);
  let domain;
  if(d.rule==='LINE_DOMAIN_SUPPORT'){
   domain=words.filter(w=>vals.every(([i,v])=>+w[i]===v)&&rels.every(([i,j,v])=>(w[i]^w[j])===v));
   assert.ok(domain.length);assert.equal(domain.length,x.domainCount);
   assert.deepEqual(x.domains.map(w=>w.join('')).sort(),domain);
  }else if(d.rule==='BALANCE_RELATION'){
   assert.equal(rels.length,0);assert.equal(new Set(vals.map(([i])=>i)).size,4);
   assert.equal(vals.length,4);assert.equal(vals.filter(([,v])=>v).length,2);
   assert.deepEqual(x.remaining,unit.filter((_,i)=>!vals.some(([k])=>i===k)));
   assert.equal(x.sunNeeded,1);assert.equal(x.moonNeeded,1);
   assert.equal(d.conclusions.length,1);const c=d.conclusions[0];
   assert.equal(pair(c.a,c.b),pair(...x.remaining));assert.equal(c.parity,1);
  }else{
   assert.equal(d.rule,'TRIPLE_CONSTRAINT');assert.equal(x.mode,'RELATION');
   const start=offset(x.window[0]);assert.deepEqual(x.window,unit.slice(start,start+3));assert.equal(x.window.length,3);
   assert.equal(vals.length,0);assert.equal(rels.length,1);assert.equal(rels[0][2],0);
   assert.equal(pair(...x.pair),pair(d.premises[0].a,d.premises[0].b));
   assert.deepEqual([...x.pair,x.target].map(idx).sort((a,b)=>a-b),x.window.map(idx));
   assert.deepEqual(d.conclusions.map(c=>pair(c.a,c.b)).sort(),x.pair.map(a=>pair(a,x.target)).sort());
   assert.ok(d.conclusions.every(c=>c.parity===1));
  }
  for(const c of d.conclusions){
   if(c.type==='VALUE'){assert.ok(domain&&domain.every(w=>+w[offset(c.cell)]===c.value));continue}
   assert.equal(c.type,'RELATION');assert.equal(c.parity,parity(c.relation));
   if(domain)assert.ok(domain.every(w=>(w[offset(c.a)]^w[offset(c.b)])===c.parity));
  }
  result.nodes.push({id:d.id,rule:d.rule,domain});active.delete(d.id);done.set(d.id,d);
 }
 prove(g.d);

 return result;
}
// Called only after replay has checked each fact, its producer and its scope.
function quotaWitness(w,ps,state,parent,line){
 const deficit=w.kind==='BALANCE_DEFICIT';
 assert.ok(deficit||w.kind==='BALANCE_OVERFLOW','unsupported terminal witness '+w.kind);
 eq(parent.n,6);eq(w.quota,parent.n/2);assert.ok([0,1].includes(w.value));
 assert.ok(['row','column'].includes(w.family)&&Number.isInteger(w.id)&&w.id>=0&&w.id<parent.n);
 const positions=unit(w.family,w.id),symbol=deficit?1-w.value:w.value;
 const used=ps.map(p=>{
  eq(p.kind,'VALUE');eq(p.value,symbol);
  const k=idx(p.cell);assert.ok(positions.includes(k));eq(state[k],symbol);
  return k;
 });
 eq(new Set(used).size,used.length,'duplicate quota position');
 const bound=positions.length-used.length;
 if(deficit){
  eq(w.cells.map(idx),positions);
  assert.ok(bound<w.quota,'deficit not established');
 }else{
  eq(w.cells,ps.map(p=>p.cell));eq(used.length,w.quota+1);
 }
 const detail={unit:w.family+':'+w.id,cells:w.cells,value:w.value,quota:w.quota};
 if(deficit)line.deficit={...detail,opposite:ps.map(p=>p.cell),maximum:bound};
 else line.overflow=detail;
}
// The native pair witness names the whole unit. Build a minimal excess
// certificate only after checking every public occurrence and both free cells.
function pairOverflow(d,state,ids,t,result){
 const line=unit(t.family,t.id),board=state.flat(),quota=state.length/2;
 eq(state.length,6);eq(t.cells.map(idx),line,'wrong overflow unit');
 if(Object.hasOwn(t,'quota'))eq(t.quota,quota);
 eq(t.value,1-d.explanationData.forcedRootValue);
 assert.ok(ids.every(i=>line.includes(i)),'pair outside unit');
 const visible=d.premises.filter(p=>p.kind==='VALUE'&&line.includes(idx(p.cell)));
 const known=visible.map(p=>idx(p.cell));
 eq(new Set(known).size,known.length,'duplicate visible position');
 eq(known.toSorted((a,b)=>a-b),line.filter(i=>board[i]!==-1),'missing unit fact');
 const sources=visible.filter(p=>p.value===t.value);
 assert.ok(sources.length<=quota&&sources.length+ids.length>quota,'no proven excess');
 const projected=board.slice();
 const assumed=ids.map(i=>{
  eq(projected[i],-1);projected[i]=t.value;
  return {kind:'VALUE',cell:[Math.floor(i/6),i%6],value:t.value};
 });
 const evidence=[...sources,...assumed].slice(0,quota+1);
 quotaWitness({...t,quota,cells:evidence.map(p=>p.cell)},evidence,projected,{n:state.length},result);
 result.sources=sources.map(p=>p.cell);
 result.conditional=assumed.map(p=>p.cell);
}
// Called only after admit has replayed every VALUE and RELATION on this parent.
function checkEqualPair(d,state,result){
 const x=d.explanationData,c=x.component,t=x.rejected,flat=state.flat();
 const links=d.premises.filter(p=>p.kind==='RELATION');
 eq(links.length,1);
 const [link]=links;
 eq(link.relation,'SAME','equal pair required');
 const cells=c.cells,ids=cells.map(idx);
 eq(ids.length,2);eq(new Set(ids).size,2);
 eq(c.root,cells[0]);eq(c.members.map(m=>[m.cell,m.parity]),cells.map(p=>[p,0]));
 eq(pair(link.a,link.b),pair(...cells));
 eq(ids.map(i=>flat[i]),[-1,-1],'occupied pair');
 assert.ok([0,1].includes(x.forcedRootValue));

 assert.ok(['row','column'].includes(t.family)&&Number.isInteger(t.id)&&t.id>=0&&t.id<6);
 const line=unit(t.family,t.id),window=t.cells.map(idx);
 if(t.kind==='BALANCE_OVERFLOW')pairOverflow(d,state,ids,t,result);
 else{
 eq(t.kind,'TRIPLE_OVERFLOW','uncovered equal-pair witness '+t.kind);
 const start=line.indexOf(window[0]);
 assert.ok(start>=0&&start<=3);eq(window,line.slice(start,start+3),'noncontiguous triple');
 eq(t.value,1-x.forcedRootValue);
 assert.ok(ids.every(i=>window.includes(i)),'triple outside pair');
 const fixed=window.find(i=>!ids.includes(i));
 eq(flat[fixed],t.value,'unjustified third value');
 assert.ok(d.premises.some(p=>p.kind==='VALUE'&&idx(p.cell)===fixed&&p.value===t.value),'missing third premise');
 }
 eq(d.conclusions.map(p=>[p.type,p.cell,p.value]),cells.map(p=>['VALUE',p,x.forcedRootValue]));
 eq(d.signature,d.rule+'|'+cells.map(p=>p.join(',')+'='+x.forcedRootValue).join(';'));
 result.pair={ids,window,rejected:t.value,forced:x.forcedRootValue};
}
// Called after admit's parent, causal order and edge-by-edge parity checks.
function directDomain(d,state,g,result){
 const ones=[16256,12412,3683,10650,5461,687],all=(1<<14)-1;
 const x=d.explanationData;
 eq(g.e.n,6);eq(x.quota,3);
 assert.ok(['row','column'].includes(x.family)&&Number.isInteger(x.id)&&x.id>=0&&x.id<6);
 const line=unit(x.family,x.id),values=line.map(i=>state.flat()[i]);
 const cell=i=>[Math.floor(line[i]/6),line[i]%6];
 const offset=c=>{const i=line.indexOf(idx(c));assert.ok(i>=0);return i};
 const known=new Map(),seen=new Set();
 let bits=all;
 for(const p of d.premises){
  if(p.kind==='VALUE'){
   const i=offset(p.cell);assert.ok(!seen.has(i));seen.add(i);eq(p.value,values[i]);
   bits&=p.value?ones[i]:all^ones[i];
  }else{
   eq(p.kind,'RELATION');const i=offset(p.a),j=offset(p.b),k=pair(p.a,p.b);
   assert.ok(i<j&&!known.has(k));known.set(k,parity(p.relation));
   const diff=ones[i]^ones[j];bits&=known.get(k)?diff:all^diff;
  }
 }
 eq([...seen].sort(),values.flatMap((v,i)=>v===-1?[]:[i]),'missing value');
 for(const [r,c,direction,symbol] of g.e.edges){
  const a=[r,c],b=[r+Number(direction==='d'),c+Number(direction==='r')];
  if(line.includes(idx(a))&&line.includes(idx(b)))eq(known.get(pair(a,b)),+(symbol==='×'),'missing printed relation');
 }
 assert.ok(bits);
 const domain=words.filter((_,i)=>bits&(1<<i)).map(w=>Array.from(w,Number));
 eq(x.domainCount,domain.length,'incomplete domain');
 eq(x.domains.toSorted(),domain.toSorted(),'wrong words');
  const constant=mask=>(bits&mask)===bits?1:(bits&mask)===0?0:null;
 const facts=[],signature=[];
 for(let i=0;i<6;i++){
  const v=constant(ones[i]);
  if(values[i]===-1&&v!==null){facts.push(['VALUE',cell(i),v]);signature.push(cell(i)+'='+v)}
 }
 assert.ok(facts.length);
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
  if(known.has(pair(cell(i),cell(j))))continue;
  const v=constant(ones[i]^ones[j]);
  if(v!==null){facts.push(['RELATION',cell(i),cell(j),v]);signature.push(cell(i)+'|'+cell(j)+'='+v)}
 }
 eq(d.conclusions.map(c=>{
  if(c.type==='VALUE')return [c.type,c.cell,c.value];
  eq(c.type,'RELATION');eq(c.parity,parity(c.relation));return [c.type,c.a,c.b,c.parity]
 }),facts,'inexact conclusions');
 eq(d.signature,d.rule+'|'+signature.join(';'));
 result.domain={bits,domain,facts};
}
function terminal(d,state,g,result){
 if(d.rule==='RELATION_BALANCE_COMPONENT'){
  const {forcedRootValue:root,rejected}=d.explanationData;
  return intrinsic.checkOrientations(d,d.premises,state.flat(),{root,rejected},result,true);
 }
 if(d.rule==='LINE_DOMAIN_SUPPORT')return directDomain(d,state,g,result);
 if(d.rule==='RELATION_BALANCE'&&d.explanationData.mode==='SAME_ORIENTATION')return checkEqualPair(d,state,result);
 if(d.rule==='RELATION_PROPAGATION')return checkPropagation(d);
 if(d.rule==='RELATION_BALANCE'&&d.explanationData.mode==='OPPOSITE_CONTRIBUTION')return checkBalance(d,state,g,result);
 if(['TRIPLE_CONSTRAINT','BALANCE_QUOTA'].includes(d.rule)&&d.premises.every(p=>p.kind==='VALUE')){
  const x=d.explanationData;
  const link=d.rule==='BALANCE_QUOTA'?x.id+(x.family==='column'?6:0):null;
  assert.ok(d.conclusions.every(c=>c.type==='VALUE'));
  return basic(state.flat(),[d.rule,d.premises.map(p=>[idx(p.cell),p.value]),link,d.conclusions.map(c=>[idx(c.cell),c.value])]);
 }
 throw Error('uncovered '+d.rule+' '+d.explanationData.mode);
}
const intrinsic=(()=>{
// Copyright © 2026 Serge Benoliel. Structural check only, no derivation or play.
'use strict';

function verify({nodes,from,fork,outer,inner,result,witness,facts,captures,action,parent,assumption,cut},direct=false){
 if(!direct){
 eq(fork.slice(1),from);eq(outer.at(-1),result);eq(nodes[result].phase,'discharge');
 assert.ok(inner.length>0);
 for(const list of [inner,outer]){
  let last=0;
  for(const key of list){
   const n=nodes[key];assert.ok(n.order>last);last=n.order;
   eq(n.phase,list===inner?'assumed':key===result?'discharge':'before');
  }
 }
 eq(nodes['inner/witness'].refs.map(t=>t.claim),witness.premises);
 eq(nodes[result].conclusions.map(c=>[c.cell,c.value]),[action]);
 eq([assumption.cell,1-assumption.value],action);
 }else{
  let last=0;
  for(const key of outer){
   const n=nodes[key];eq(n.phase,'before');assert.ok(key.startsWith('outer/')&&n.order>last);last=n.order;
   assert.ok(n.refs.every(r=>!r.open&&!r.projectedFrom));
  }
 }
 const seen=new Set(),used=new Set(),scope=k=>k.split('/')[0];
 for(const [key,n] of Object.entries(nodes)){
  const inside=scope(key)==='inner';
  if(n.phase==='before')assert.ok(!inside&&n.order<=cut);
  else if(n.phase==='assumed')assert.ok(inside&&n.order>cut&&n.order<nodes['inner/witness'].order);
  else if(n.phase==='witness')eq(key,'inner/witness');
  else {eq(key,result);assert.ok(n.order>nodes['inner/witness'].order)}
  for(const {claim,open,ref,projectedFrom} of n.refs){
   if(open){eq([key,open,claim.kind,claim.cell,claim.value],[result,'inner/assume','ASSUMPTION',assumption.cell,assumption.value]);continue}
   const r=captures[ref];assert.ok(r&&r.after<n.order);seen.add(ref);
   if(!direct&&key===result){
    eq(projectedFrom.session,fork);assert.ok(r.after<projectedFrom.order&&projectedFrom.order<nodes['inner/witness'].order);
    const dependencies=r.raw.dependencies.filter(id=>nodes['outer/'+id]?.phase==='before');
    eq(claim,{...r.raw,dependencies,rank:dependencies.length?r.raw.rank:0});
   }else eq(claim,r.raw);
   if(inside||(!direct&&key===result))eq(r.session,fork);
   else assert.ok(same(r.session,from)||same(r.session,from.slice(1)));
   const p=r.raw,deps=new Set();let cursor=p.a,parity=0;
   assert.ok(r.path.length);
   for(const name of r.path){
    const {origin,f}=facts[name];used.add(name);
    assert.equal(scope(name),scope(origin),'scope mismatch');
    if(origin===result)assert.fail('scope mismatch');
    eq(name.split('/')[1],f.id);eq(f.kind,p.kind);
    if(origin==='public'){
     eq(f.deductionId,null);
     if(f.kind==='VALUE')eq(parent.state[f.cell[0]][f.cell[1]],f.value);
     else assert.ok(f.explicit&&parent.edges.some(([x,y,dir,sign])=>same([f.a,f.b,f.parity],[[x,y],[x+(dir==='d'),y+(dir==='r')],Number(sign==='×')])));
    }else if(origin==='inner/assume'){
     eq(r.session,fork);eq([f.hypothesis,f.cell,f.value],[true,assumption.cell,assumption.value]);
    }else{
     const src=nodes[origin];assert.ok(src,'missing origin '+origin);
     assert.ok(src.order<=r.after&&src.order<n.order);
     if(scope(origin)==='inner')eq(r.session,fork);
     eq(origin.split('/')[1],f.deductionId);deps.add(f.deductionId);
     assert.ok(src.conclusions.some(c=>c.type===f.kind&&(c.type==='VALUE'?
      same([c.cell,c.value],[f.cell,f.value]):c.parity===f.parity&&[[c.a,c.b],[c.b,c.a]].some(pair=>same(pair,[f.a,f.b])))));
    }
    if(f.kind==='VALUE'){
     eq([r.path.length,p.factId,p.cell,p.value,p.rank,p.source,p.hypothesis],[1,f.id,f.cell,f.value,f.rank,f.source,f.hypothesis]);
     if(f.source==='relation-propagation'){
      const src=nodes[origin];eq(src.rule,'RELATION_PROPAGATION');
      eq(origin,'inner/D'+src.order);eq(r.session,fork);
      eq(src.conclusions,[{type:'VALUE',cell:f.cell,value:f.value,rank:f.rank}]);
      eq(src.refs.length,2);const [v,h]=src.refs.map(u=>captures[u.ref].raw);
      eq([v.kind,h.kind],['VALUE','RELATION']);eq(f.rank,Math.max(v.rank,h.rank));
      eq(pair(v.cell,f.cell),pair(h.a,h.b));assert.ok(['SAME','OPPOSITE'].includes(h.relation));eq(f.value,v.value^Number(h.relation==='OPPOSITE'));
     }
    }
    else{
     assert.ok(same(cursor,f.a)||same(cursor,f.b));cursor=same(cursor,f.a)?f.b:f.a;parity^=f.parity;
    }
   }
   if(p.kind==='RELATION'){
    eq([cursor,parity],[p.b,Number(p.relation==='OPPOSITE')]);
    if(r.baseId)eq(r.path.map(x=>facts[x].f.id),[r.baseId]);
   }
   eq([...deps].sort(),p.dependencies.toSorted());
  }
 }
 eq(used.size,Object.keys(facts).length);eq(seen.size,Object.keys(captures).length);
 return {nodes:Object.keys(nodes).length,reads:seen.size,facts:used.size,
  projectedExtras:Object.keys(nodes).filter(k=>nodes[k].phase==='assumed'&&!inner.includes(k))};
}
const words=Array.from({length:64},(_,i)=>i.toString(2).padStart(6,'0')).filter(w=>w.split('1').length===4&&!/000|111/.test(w));
const idx=([r,c])=>{assert.ok([r,c].every(x=>Number.isInteger(x)&&x>=0&&x<6));return r*6+c};
const pair=(a,b)=>[idx(a),idx(b)].sort((x,y)=>x-y).join('-');
const parity=r=>{assert.ok(['SAME','OPPOSITE'].includes(r));return +(r==='OPPOSITE')};
function checkPropagation(d){
 const x=d.explanationData,[v,p]=d.premises,[c]=d.conclusions;
 assert.equal(d.rule,'RELATION_PROPAGATION');
 assert.equal(d.premises.length,2);assert.equal(d.conclusions.length,1);
 assert.equal(v.kind,'VALUE');assert.equal(p.kind,'RELATION');assert.equal(c.type,'VALUE');
 assert.deepEqual(x.source,v.cell);assert.equal(x.sourceValue,v.value);
 assert.deepEqual(x.target,c.cell);assert.equal(x.relation,p.relation);
 assert.equal(pair(v.cell,c.cell),pair(p.a,p.b),'foreign endpoints');
 assert.equal(x.parity,parity(p.relation));
 assert.equal(c.value,v.value^x.parity);
}
function unit(f,i){return Array.from({length:6},(_,j)=>f==='row'?6*i+j:6*j+i)}
function count(board,cells){
 const values=cells.map(i=>board[i]);
 return {sun:values.filter(v=>v===1).length,moon:values.filter(v=>v===0).length,empty:values.filter(v=>v===-1).length};
}
function affected(ids){
 return [...new Set(ids.flatMap(i=>['row:'+Math.floor(i/6),'column:'+i%6]))].map(k=>{
  const [f,i]=k.split(':');return [k,unit(f,+i)]
 });
}
function violations(board,units){
 const out=[];
 for(const [k,cells] of units){
  const {sun,moon}=count(board,cells);
  if(sun>3||moon>3)out.push([k,'quota',sun,moon]);
  for(let j=0;j<4;j++){
   const a=cells.slice(j,j+3);
   if(board[a[0]]!==-1&&a.every(i=>board[i]===board[a[0]]))out.push([k,'triple',a,board[a[0]]]);
  }
 }
 return out;
}
function orientations(b,cs,d,result){const ids=cs.map(c=>c[0]);let units;
  assert.ok(ids.length>=3);
  units=affected(ids);assert.deepEqual(violations(b,units),[]);
  const relative=new Map([[ids[0],0]]);
  for(let j=0;j<ids.length;j++)for(const p of d.premises){
   let a=idx(p.a),z=idx(p.b);
   if(!relative.has(a))[a,z]=[z,a];
   if(!relative.has(a))continue;
   const v=relative.get(a)^parity(p.relation);
   if(relative.has(z))assert.equal(v,relative.get(z));else relative.set(z,v);
  }
  assert.equal(relative.size,ids.length);
  result.orientations=[0,1].map(root=>{
   const board=b.slice(),actions=ids.map(i=>[i,root^relative.get(i)]);
   for(const [i,v] of actions)board[i]=v;
   return {root,actions,violations:violations(board,units)};
  });
  const ok=result.orientations.filter(x=>!x.violations.length);
  assert.equal(ok.length,1);assert.deepEqual(ok[0].actions,cs);
}
// Copyright © 2026 Serge Benoliel. Offline, one pinned artifact. No planner.
const masks=[16256,12412,3683,10650,5461,687];
eq(words.length,14);
eq(masks,masks.map((_,i)=>words.reduce((a,w,j)=>a|(+w[i]<<j),0)));
const positions=c=>c.cell?[idx(c.cell)]:[idx(c.a),idx(c.b)];
function axis(items){
 const points=[...new Set(items.flatMap(positions))].sort((a,b)=>a-b);
 const units=affected(points).filter(([,u])=>points.every(i=>u.includes(i)));
 assert.equal(units.length,1);
 const [name,u]=units[0];return {name,offset:x=>u.indexOf(idx(x)),slots:points.map(i=>u.indexOf(i))};
}
function prove(n,ps,line){
 const cs=n.conclusions,vs=ps.filter(p=>p.kind==='VALUE'),rs=ps.filter(p=>p.kind==='RELATION');
 assert.ok(cs.length&&ps.length===vs.length+rs.length);
 for(const c of cs){
  if(c.type==='VALUE')assert.ok([0,1].includes(c.value));
  else {eq(c.type,'RELATION');eq(c.parity,parity(c.relation))}
 }
 if(n.rule==='RELATION_PROPAGATION'){
  const [v,r]=ps;
  checkPropagation({rule:n.rule,premises:ps,conclusions:cs,explanationData:{
   source:v.cell,sourceValue:v.value,target:cs[0].cell,relation:r.relation,parity:parity(r.relation)}});
  return;
 }
 if(n.rule==='RELATION_BALANCE_COMPONENT'){
  const b=Array(36).fill(-1),actions=cs.map(c=>[idx(c.cell),c.value]);
  const ids=new Set(actions.map(c=>c[0]));eq(ids.size,cs.length);
  assert.ok(n.phase==='assumed'&&rs.length&&cs.every(c=>c.type==='VALUE'));
  eq(ps,[...rs,...vs]);
  for(const v of vs){const i=idx(v.cell);assert.ok(!ids.has(i)&&(b[i]===-1||b[i]===v.value));b[i]=v.value}
  for(const r of rs)assert.ok(positions(r).every(i=>ids.has(i)));
  const rank=1+Math.max(...ps.map(v=>v.rank));assert.ok(cs.every(c=>c.rank===rank));
  orientations(b,actions,{premises:rs},line);return;
 }
 const {name,offset,slots}=axis([...ps,...cs]);line.unit=name;
 if(n.rule==='LINE_DOMAIN_SUPPORT'){
  const domain=words.filter(w=>vs.every(p=>+w[offset(p.cell)]===p.value)&&
   rs.every(p=>(w[offset(p.a)]^w[offset(p.b)])===parity(p.relation)));
  assert.ok(domain.length);
  for(const c of cs)assert.ok(domain.every(w=>c.type==='VALUE'?+w[offset(c.cell)]===c.value:
   (w[offset(c.a)]^w[offset(c.b)])===c.parity));
  line.domain=domain;return;
 }
 if(n.rule==='TRIPLE_CONSTRAINT'){
  eq(slots.length,3);eq(slots[2]-slots[0],2);
  if(rs.length){
   eq([vs.length,rs.length,parity(rs[0].relation),cs.length],[0,1,0,2]);
   const [r]=rs,target=cs.flatMap(c=>[c.a,c.b]).find(a=>!positions(r).includes(idx(a)));
   eq(cs.map(c=>pair(c.a,c.b)).sort(),[r.a,r.b].map(a=>pair(a,target)).sort());
   assert.ok(cs.every(c=>c.parity===1));
  }else{
   eq([vs.length,cs.length,cs[0].type],[2,1,'VALUE']);
   assert.ok(vs.every(v=>v.value===1-cs[0].value));
  }
  return;
 }
 eq(n.rule,'BALANCE_QUOTA');eq([rs.length,vs.length],[0,3]);
 const filled=new Set(vs.map(p=>idx(p.cell)));eq(filled.size,3);
 assert.ok(vs.every(p=>p.value===vs[0].value));
 assert.ok(cs.every(c=>c.type==='VALUE'&&!filled.has(idx(c.cell))&&c.value===1-vs[0].value));
 line.quota=[vs.map(p=>p.cell),vs[0].value];
}
function onlyOpposite(conclusions,assumption){
 eq(conclusions.map(c=>[c.type,c.cell,c.value]),[['VALUE',assumption.cell,1-assumption.value]],'only the discharged opposite');
}
// Validate only the dependency slice of the embedded supports. No dispatch
// of unrelated deductions, no authority for any remaining node.
// Compute obligations, not permissions. Projected claims are never premises.
// Only recorded paths can require producers beyond the declared slice.
function obligations(packet){
 const {nodes,captures,facts,result,fork,cut,inner,outer}=packet;
 const seen=new Set(),extras=new Set(),reads=new Map();
 const end=nodes['inner/witness'].order;
 for(const [key,n] of Object.entries(nodes)){
  if(key===result)continue;
  for(const {ref} of n.refs){
   assert.ok(ref&&!reads.has(ref),'duplicate read');
   reads.set(ref,key);
  }
 }
 function consume(ref,order,local){
  const r=captures[ref];
  assert.ok(r&&r.after<order,'late read');
  for(const name of r.path){
   const fact=facts[name];assert.ok(fact,'missing fact');
   const {origin,f}=fact;
   eq(name,origin.split('/')[0]+'/'+f.id,'foreign scope');
   if(origin==='public')continue;
   if(origin==='inner/assume'){assert.ok(local);continue}
   const n=nodes[origin];
   assert.ok(n&&origin!==result,'missing scoped producer');
   const inside=n.phase==='assumed';
   assert.ok(inside?local&&n.order>cut&&n.order<end:n.phase==='before'&&n.order<=cut,'foreign phase');
   eq(origin,(inside?'inner/':'outer/')+f.deductionId,'wrong owner');
   assert.ok(n.order<=r.after,'future source');
   if(seen.has(origin))continue;
   seen.add(origin);
   if(inside&&!inner.includes(origin))extras.add(origin);
   for(const u of n.refs)consume(u.ref,n.order,inside);
  }
 }
 for(const {ref,open,projectedFrom:p} of nodes[result].refs){
  if(open)continue;
  eq(p.session,fork);assert.ok(p.order>cut&&p.order<end);
  const k='inner/'+p.id;
  if(nodes[k])eq([reads.get(ref),nodes[k].order,nodes[k].rule],[k,p.order,p.rule],'moved projection');
  consume(ref,p.order,true);
 }
 for(const key of Object.keys(packet.projection?.nodes||{})){
  assert.ok(!seen.has(key)&&!inner.includes(key),'promoted projection');
  extras.add(key);seen.add(key);
  for(const u of nodes[key].refs)consume(u.ref,nodes[key].order,true);
 }
 for(const {ref} of nodes['inner/witness'].refs)consume(ref,end,true);
 for(const k of Object.keys(nodes))
  assert.ok(k===result||k==='inner/witness'||seen.has(k)||inner.includes(k)||outer.includes(k),'orphan producer');
 if(extras.size)for(const key of Object.keys(nodes))
  assert.ok(key===result||key==="inner/witness"||seen.has(key),"unused producer "+key);
 return extras;
}

// Ephemeral joined view only. The delivered graph keeps its original causal slice.
// Scoped opposite pairs, only on the conditional board of a registered triple.
function conditionalBalance(packet,n,ps,board,line){
 assert.ok(n.phase==='assumed');
 const key='inner/D'+n.order;
 const x=packet.projection?.balance?.[key]??n.account;
 if(!packet.projection?.balance?.[key]){
  assert.ok(packet.inner.includes(key)&&packet.nodes[key]===n);
  assert.ok(['BALANCE_DEFICIT','BALANCE_OVERFLOW','TRIPLE_OVERFLOW','NO_LINE_COMPLETION'].includes(packet.witness.kind));
  assert.equal(x.mode,'OPPOSITE_CONTRIBUTION');
  for(const p of ps)if(p.kind==='VALUE')eq(board[idx(p.cell)],p.value);
 }
 const {name}=axis([...ps,...n.conclusions]);
 eq(x.family+':'+x.id,name);
 assert.ok(Number.isInteger(x.id)&&x.id>=0&&x.id<6);
 assert.ok(ps.some(p=>p.kind==='RELATION'));
 assert.ok(n.conclusions.length&&n.conclusions.every(c=>c.type==='VALUE'&&[0,1].includes(c.value)));
 checkBalance({...n,premises:ps,explanationData:x},board,null,line);
 line.unit=name;
}

// Only bound projected closures use a batch cut. Unreferenced siblings grant nothing.
function batchCuts(view){
 const {nodes,fork,captures,facts,projection:reg}=view, cuts=new Map();
 const required=Object.keys(reg.nodes).filter(k=>nodes[k].rule==='RELATION_CLOSURE');
 if(!required.length){assert.ok(!reg.batches);return cuts}
 let last=view.cut,end=0;
 assert.ok(Array.isArray(reg.batches)&&reg.batches.length,'missing batch registry');
 for(const b of reg.batches){
  eq(b.session,fork,'foreign batch');
  assert.ok(Number.isSafeInteger(b.entry)&&b.entry>last&&b.begin>=end&&b.begin<b.end);
  const source=nodes['inner/D'+b.entry];
  assert.ok(source?.phase==='assumed'&&source.order===b.entry&&source.rule!=='RELATION_CLOSURE'&&source.conclusions.some(c=>c.type==='RELATION'),'batch source');
  eq(b.numbered.length,b.born.length);
  let linked=0,prev=b.begin-1;
  for(const [i,m] of b.born.entries()){
   const order=b.entry+i+1,key='inner/D'+order;
   eq(b.numbered[i],'D'+order,'moved member');
   eq([m.id,m.rule],['candidate:'+m.signature,'RELATION_CLOSURE']);
   assert.ok(order<nodes['inner/witness'].order&&m.refs.length>=2);
   for(const id of m.refs){
    assert.ok(Number.isSafeInteger(id)&&id>prev&&id<b.end,'moved member');prev=id;
   }
   const n=nodes[key];if(!n)continue;
   assert.ok(required.includes(key)&&!cuts.has(key));
   eq([n.order,n.phase,n.rule,n.signature,n.conclusions,n.refs.map(x=>x.ref)],
      [order,'assumed',m.rule,m.signature,m.conclusions,m.refs.map(id=>'read/'+id)],'moved member');
   for(const {ref,claim} of n.refs){
    const r=captures[ref];eq(r.session,fork,'foreign batch');eq(r.after,b.entry,'wrong batch cut');
    eq(r.raw,claim);eq(r.path.length,1);
    const {origin}=facts[r.path[0]];
    if(origin!=='public'){
     const src=nodes[origin];
     assert.ok(src&&src.order<=b.entry&&src.rule!=='RELATION_CLOSURE','late batch fact');
    }
   }
   cuts.set(key,b.entry);linked++;
  }
  assert.ok(linked);last=b.entry+b.born.length;end=b.end;
 }
 eq([...cuts.keys()].sort(),required.sort(),'incomplete batches');
 return cuts;
}

function joinProjection(packet){
 const reg=packet.projection;
 if(!reg)return packet;
 const column=packet.witness.kind==='NO_LINE_COMPLETION';
 assert.ok(column||['BALANCE_DEFICIT','BALANCE_OVERFLOW','TRIPLE_OVERFLOW'].includes(packet.witness.kind));
 if(column)for(const n of Object.values(reg.nodes)){
  eq(n.rule,'RELATION_PROPAGATION');assert.ok(n.conclusions.length&&n.conclusions.every(c=>c.type==='VALUE'));
 }
 const view={...packet};
 for(const name of ['nodes','facts','captures']){
  for(const k of Object.keys(reg[name]))assert.ok(!Object.hasOwn(packet[name],k),'shadowed record');
  view[name]={...packet[name],...reg[name]};
 }
 const batch=batchCuts(view);
 const {nodes,captures,facts,result,inner,cut,fork}=view;
 const reads=new Map(),projected=new Set(),extras=new Set(),orders=new Set();
 if(packet.witness.kind==='TRIPLE_OVERFLOW'){
  const keys=Object.keys(nodes).filter(k=>nodes[k].phase==='assumed'&&nodes[k].rule==='RELATION_BALANCE');
  eq(Object.keys(reg.balance).sort(),keys.sort());
 }
 const end=nodes['inner/witness'].order;
 for(const [key,n] of Object.entries(nodes)){
  if(key===result)continue;
  if(n.phase==='assumed'){
   eq(key,'inner/D'+n.order);
   assert.ok(n.order>cut&&n.order<end&&!orders.has(n.order),'foreign order');
   orders.add(n.order);
   if(!inner.includes(key))extras.add(key);
  }
  for(const {ref} of n.refs){
   assert.ok(ref&&!reads.has(ref),'duplicate consumer');reads.set(ref,key);
   if(n.phase==='assumed'){
    eq(captures[ref].session,fork,'foreign scope');
    eq(captures[ref].after,batch.get(key)??(n.order-1),'displaced read');
   }
  }
 }
 for(const k of Object.keys(reg.nodes))assert.ok(extras.has(k),'promoted projection');
 assert.ok(Object.keys(reg.nodes).length,'empty registry');
 const required=new Set();
 function visit(k){
  if(required.has(k))return;
  const n=nodes[k];assert.ok(n&&k!==result,'missing producer');
  required.add(k);
  for(const u of n.refs)for(const name of captures[u.ref].path){
   const {origin}=facts[name];
   if(origin==='public'||origin==='inner/assume')continue;
   assert.ok(nodes[origin],'missing producer');
   assert.ok(nodes[origin].order<n.order,'future producer');visit(origin);
  }
 }
 for(const u of nodes[result].refs){
  if(u.open)continue;
  assert.ok(!projected.has(u.ref),'duplicate projection');projected.add(u.ref);
  const key=reads.get(u.ref),n=nodes[key];
  // Non-derived projected claims without a captured consumer remain metadata.
  if(column&&!key&&!captures[u.ref].raw.path?.some(h=>h.support||h.source==='derived')){
   // As in obligations, account for the producers read by a flattened claim.
   // This does not grant a deduction to its unobserved consumer.
   const read=captures[u.ref];
   eq(read.session,fork);assert.ok(read.after<u.projectedFrom.order);
   for(const name of read.path){
    const {origin}=facts[name];
    if(origin==='public'||origin==='inner/assume')continue;
    assert.ok(nodes[origin]&&nodes[origin].order<=read.after,'missing producer');
    visit(origin);
   }
   continue;
  }
  assert.ok(n&&n.phase==='assumed','missing consumer');
  eq(u.projectedFrom,{session:fork,id:key.split('/')[1],order:n.order,rule:n.rule},'displaced consumer');
  visit(key);
 }
 for(const k of extras)assert.ok(required.has(k),'unreferenced projection');
 if(column)for(const k of Object.keys(reg.nodes)){
  assert.ok(nodes[k].refs.some(r=>projected.has(r.ref)&&captures[r.ref].raw.path?.some(h=>h.support||h.source==='derived')),'unbound projected support');
 }
 // The witness closure must be exact even if a surplus node migrated to graph.nodes.
 required.clear();visit('inner/witness');
 eq([...required].filter(k=>nodes[k].phase==='assumed').sort((a,b)=>nodes[a].order-nodes[b].order),inner,'terminal slice');
 return {...view,projectionKeys:extras,batch};
}

function boundSupports(packet,direct=false,componentMode=false){
 const {captures,nodes,facts,from,fork,cut,result,parent,assumption}=packet;
 const targets=new Set(),uses=new Map(),edits=[],done=new Map();
 for(const [key,n] of Object.entries(nodes))for(const u of n.refs){
  if(!u.ref||(!direct&&key===result))continue;
  if(!uses.has(u.ref))uses.set(u.ref,[]);
  uses.get(u.ref).push(key);
 }
 for(const [ref,r] of Object.entries(captures)){
  if(r.raw.path?.some(h=>h.support||h.source==='derived'))targets.add(ref);
 }
 const obligated=!direct&&packet.witness.kind==='NO_LINE_COMPLETION'?obligations(packet):(packet.projection?packet.projectionKeys:new Set());if(!targets.size&&!obligated.size)return packet;
 if(!direct){eq(fork.slice(1),from);eq(new Set(fork).size,fork.length)}
 const required=new Set(),inside=k=>k.startsWith('inner/');
 function need(key){
  if(required.has(key))return;
  const n=nodes[key];assert.ok(n&&(direct||key!==result),'missing producer');
  required.add(key);
  for(const u of n.refs)for(const name of captures[u.ref].path){
   const {origin}=facts[name];
   if(origin!=='public'&&origin!=='inner/assume'){
    assert.ok(nodes[origin]?.order<n.order,'forward reference');need(origin);
   }
  }
 }
 const added=obligated;
 for(const k of added)need(k);
 for(const ref of targets){
  const consumers=uses.get(ref);eq(consumers?.length,1,'unique scoped use');
  const [key]=consumers;need(key);
  const projected=nodes[result].refs.filter(v=>v.ref===ref);
  if(!direct&&projected.length){
   eq(projected.length,1);assert.ok(inside(key));
   eq(projected[0].projectedFrom,{session:fork,order:nodes[key].order,id:key.split('/')[1],rule:nodes[key].rule},'projected origin');
  }
 }
 function bindEdge(h,f,origin,ref,i){
  const {support:s,...edge}=h;
  const {id,rank,kind,hypothesis,...fact}=f;
  eq(edge,fact,'path fact');eq([kind,hypothesis],['RELATION',false]);
  if(origin==='public'){assert.ok(!s);return}
  const n=nodes[origin],line=done.get(origin);
  assert.ok(line&&s,'missing verified producer');
  eq([s.schema,s.id,s.rule,s.signature,s.rank,s.conclusions],
     [1,f.deductionId,n.rule,n.signature,rank,n.conclusions],'producer identity');
  eq([f.source,f.dependencies,f.explicit],['derived',[s.id],false]);
  const matches=n.conclusions.filter(c=>c.type==='RELATION'&&c.parity===f.parity&&pair(c.a,c.b)===pair(f.a,f.b));
  eq(matches.length,1,'edge conclusion');eq(matches[0].rank,rank);
  eq(s.premises.length,n.refs.length);
  s.premises.forEach(({captureId,...p},j)=>{
   const u=n.refs[j];
   assert.ok(Number.isSafeInteger(captureId)&&u.ref==='read/'+captureId&&ref!==u.ref,'misbound nested reference');
   // Includes the original (still instrumented) subpaths, byte for byte as data.
   eq(p,captures[u.ref].raw,'foreign nested copy');
  });
  eq(s.dependencies,[...new Set(s.premises.flatMap(p=>p.dependencies))]);
  const x=s.explanationData;if(direct&&!componentMode)eq(x,n.details);
  if(n.rule==='BALANCE_RELATION'){
   const [family,k]=line.name.split(':');
   eq(x,{family,id:+k,quota:3,remaining:line.opposite,sunNeeded:1,moonNeeded:1});
  }else if(n.rule==='LINE_DOMAIN_SUPPORT'){
   eq(x.family+':'+x.id,line.unit);eq(x.quota,3);eq(x.domainCount,line.domain.length);
   eq(x.domains.toSorted(),line.domain.map(w=>Array.from(w,Number)).toSorted(),'domain words');
  }else{
   eq(n.rule,'TRIPLE_CONSTRAINT');
   const p=captures[n.refs[0].ref].raw;
   eq(x.mode,'RELATION');eq(x.family+':'+x.id,line.unit);
   eq(x.pair,[p.a,p.b]);eq(x.target,n.conclusions[0].a);
   eq(x.window.map(idx),[idx(p.a),idx(p.b),idx(x.target)].sort((a,b)=>a-b));
  }
  edits.push({ref,i,origin});
 }
 const state=parent.state.flat();let branch,last=0;
 for(const key of [...required].sort((a,b)=>nodes[a].order-nodes[b].order)){
  const n=nodes[key],inner=inside(key);
  assert.ok(n.order>last&&key===(inner?'inner/':'outer/')+'D'+n.order,'node order');last=n.order;
  eq(inner,n.order>cut);eq(n.phase,inner?'assumed':'before');
  if(added.has(key)){
   assert.ok(inner&&n.refs.length&&n.order<nodes['inner/witness'].order);
   for(const {ref} of n.refs)eq(captures[ref].session,fork);
  }else assert.ok((inner?packet.inner:packet.outer).includes(key));
  if(inner&&!branch){branch=state.slice();eq(branch[idx(assumption.cell)],-1);branch[idx(assumption.cell)]=assumption.value}
  if(!direct&&packet.batch?.has(key)){
   assert.ok(added.has(key)&&inner&&n.rule==='RELATION_CLOSURE');
   const checked={key};
   closureProof(packet,n,done,checked);
   done.set(key,checked);continue;
  }
  const board=inner?branch:state;
  const ps=n.refs.map(({ref,open,projectedFrom})=>{
   const r=captures[ref],p=r.raw;
   assert.ok(!open&&!projectedFrom&&r.after===n.order-1,'foreign premise');
   assert.ok(same(r.session,inner?fork:from)||(!inner&&n.order===1&&same(r.session,from.slice(1))),'foreign premise');
   const deps=new Set();let cursor=p.a,sign=0;
   if(p.kind==='VALUE')eq(r.path.length,1);
   else {
    eq(p.kind,'RELATION');assert.ok(r.path.length);
    if(Object.hasOwn(p,'path'))eq(r.path.length,p.path.length);
    else {
     assert.ok(!direct&&inner&&n.rule==='RELATION_BALANCE_COMPONENT');
     eq(r.path.length,1);eq(r.session,fork);
     const name=r.path[0],{origin,f}=facts[name];
     eq(r.baseId,f.id);eq(f.hypothesis,false);eq(f.kind,'RELATION');
     const printed=origin==='public';
     eq(f.explicit,printed);eq(f.source,printed?'explicit':'derived');
     eq(f.dependencies,printed?[]:[f.deductionId]);
     eq(p,{kind:f.kind,a:f.a,b:f.b,relation:f.parity?'OPPOSITE':'SAME',rank:f.rank,source:f.source,hypothesis:false,explicit:printed,dependencies:f.dependencies});
     assert.ok(Number.isSafeInteger(f.rank)&&f.rank>=0);
     if(!printed){
      const src=nodes[origin];assert.ok(done.has(origin)&&src.order<n.order);
      eq(origin,(src.order>cut?'inner/':'outer/')+'D'+src.order);
      const [c,...extra]=src.conclusions.filter(c=>c.type==='RELATION'&&pair(c.a,c.b)===pair(f.a,f.b));
      eq(extra,[]);eq([c.parity,c.rank],[f.parity,f.rank]);
     }
    }
   }
   for(const [i,name] of r.path.entries()){
    const {origin,f}=facts[name];
    eq(name,origin.split('/')[0]+'/'+f.id,'fact scope');eq(f.kind,p.kind);
    if(origin==='public'){
     eq([f.deductionId,f.hypothesis,f.rank],[null,false,0]);
     if(f.kind==='VALUE')eq([f.source,state[idx(f.cell)]],['board',f.value]);
     else assert.ok(f.explicit&&parent.edges.some(([a,b,d,s])=>same([f.a,f.b,f.parity],[[a,b],[a+(d==='d'),b+(d==='r')],+(s==='×')])));
    }else if(origin==='inner/assume'){
     assert.ok(inner);eq([f.kind,f.source,f.hypothesis,f.cell,f.value],['VALUE','assumption',true,assumption.cell,assumption.value]);
    }else{
     assert.ok(done.has(origin)&&(!inside(origin)||inner)&&nodes[origin].order<=r.after,'unverified edge');
     eq(f.deductionId,origin.split('/')[1]);deps.add(f.deductionId);
     if(f.kind==='VALUE'){
      assert.ok(nodes[origin].conclusions.some(c=>same([c.type,c.cell,c.value,c.rank],[f.kind,f.cell,f.value,f.rank])));
      eq(f.hypothesis,false);
      if(f.source==='relation-propagation'){
       assert.ok(!direct&&inner&&inside(origin));
       const src=nodes[origin];eq(src.rule,'RELATION_PROPAGATION');
       eq(origin,'inner/D'+src.order);eq(r.session,fork);eq(r.raw.factId,f.id);
       eq(src.conclusions.length,1);eq(src.refs.length,2);
       const [v,h]=src.refs.map(u=>captures[u.ref].raw);
       eq([v.kind,h.kind],['VALUE','RELATION']);
       assert.ok(['SAME','OPPOSITE'].includes(h.relation));eq(f.value,v.value^Number(h.relation==='OPPOSITE'));eq(f.rank,Math.max(v.rank,h.rank));
       eq(pair(v.cell,f.cell),pair(h.a,h.b));
      }else eq(f.source,'deduction','wrong value source');
     }
    }
    if(p.kind==='VALUE'){
     eq([p.factId,p.cell,p.value,p.rank,p.source,p.hypothesis],[f.id,f.cell,f.value,f.rank,f.source,f.hypothesis]);
     eq(board[idx(f.cell)],f.value);
    }else{
     if(Object.hasOwn(p,'path'))bindEdge(p.path[i],f,origin,ref,i);
     assert.ok(same(cursor,f.a)||same(cursor,f.b),'broken path');
     cursor=same(cursor,f.a)?f.b:f.a;sign^=f.parity;
    }
   }
   if(p.kind==='RELATION'){
    eq([cursor,sign],[p.b,parity(p.relation)],'path parity');
    if(r.baseId)eq(r.path.map(x=>facts[x].f.id),[r.baseId]);
    if(p.baseId)eq(p.baseId,r.baseId);
   }
   eq(p.dependencies,[...deps]);return p;
  });
  const line={};
  if(componentMode&&key===result){
   assert.ok(direct&&!inner&&n.rule==='RELATION_BALANCE_COMPONENT');
   checkOrientations(n,ps,board,packet.reason,line);
  }else if(n.rule==='BALANCE_RELATION'){
   opposition(n,ps,board,line);
   const [family,k]=line.name.split(':');
   eq(ps.map(p=>idx(p.cell)),getUnit(family,+k).filter(i=>board[i]!==-1),'unit order');
  }else if(!direct&&n.rule==='RELATION_BALANCE'){
   conditionalBalance(packet,n,ps,board,line);
  }else if(!direct&&inner&&!added.size&&n.rule==='BALANCE_QUOTA'&&['NO_LINE_COMPLETION','TRIPLE_OVERFLOW','BALANCE_DEFICIT'].includes(packet.witness.kind)){
   // This is an original causal producer, not a projected consumer.
   eq(packet.inner.filter(k=>k===key).length,1,'duplicate quota producer');
   eq(Object.keys(nodes).filter(k=>nodes[k].phase==='assumed'&&nodes[k].order===n.order),[key]);
   eq(n.refs.length,3,'quota premises');
   const ids=n.refs.map(({ref})=>{
    assert.ok(/^read\/[0-9]+$/.test(ref)&&uses.get(ref)?.length===1);
    eq(uses.get(ref),[key]);return Number(ref.slice(5));
   });
   assert.ok(ids.every((v,i)=>Number.isSafeInteger(v)&&(!i||v>ids[i-1])),'quota read order');
   prove(n,ps,line);
   const [family,k]=line.unit.split(':'),cells=getUnit(family,+k);
   eq(ps.map(p=>idx(p.cell)),cells.filter(i=>board[i]===ps[0].value),'quota donors');
   const consumers=Object.values(nodes).filter(t=>t.order>n.order&&['assumed','witness'].includes(t.phase));
   const used=new Set();
   for(const t of consumers)for(const {ref} of t.refs){
    const r=captures[ref];
    for(const name of r.path){
     const {origin,f}=facts[name];if(origin!==key)continue;
     eq(r.session,fork);assert.ok(n.order<=r.after&&r.after<t.order);
     eq([f.kind,f.deductionId,f.source,f.hypothesis],['VALUE','D'+n.order,'deduction',false]);
     eq(n.conclusions.filter(c=>same([c.cell,c.value,c.rank],[f.cell,f.value,f.rank])).length,1,'quota output');
     used.add(idx(f.cell));
    }
   }
   assert.ok(used.size>0);
   eq(n.conclusions.map(c=>idx(c.cell)),cells.filter(i=>packet.witness.kind==='NO_LINE_COMPLETION'?used.has(i):board[i]===-1),'quota outputs');
  }else{
   assert.ok((!direct&&inner&&n.rule==='RELATION_BALANCE_COMPONENT')||['LINE_DOMAIN_SUPPORT','TRIPLE_CONSTRAINT','RELATION_PROPAGATION'].includes(n.rule)||(!direct&&added.size&&n.rule==='BALANCE_QUOTA'),'uncovered nested rule');
   prove(n,ps,line);
  }
  eq(n.signature,n.rule+'|'+n.conclusions.map(c=>c.type==='VALUE'?c.cell.join()+'='+c.value:[c.a,c.b].sort((a,b)=>idx(a)-idx(b)).join('|')+'='+c.parity).join(';'));
  for(const c of n.conclusions)if(c.type==='VALUE'){
   if(direct&&key===result){eq(board[idx(c.cell)],-1);continue}
   assert.ok(inner);eq(board[idx(c.cell)],-1);board[idx(c.cell)]=c.value;
  }
  done.set(key,line);
 }
 // The order above is causal. Replace only the checked nested references,
 // using the already bound earlier reads. All claims still compare strictly.
 const view=structuredClone(packet);
 for(const {ref,i,origin} of edits){
  const s=view.captures[ref].raw.path[i].support;
  s.premises=nodes[origin].refs.map(u=>view.captures[u.ref].raw);
 }
 for(const key of done.keys())for(const u of nodes[key].refs)eq(u.claim,view.captures[u.ref].raw,'canonical mismatch');
 return view;
}
// This checks a terminal witness on the local board, never the parent as a whole.
function tripleWitness(packet,ps,state,verified,line){
 const {parent,witness:w,nodes,result,captures,facts,assumption,fork}=packet;
 const n=nodes['inner/witness'];
 eq(parent.n,6);eq(w.kind,'TRIPLE_OVERFLOW');
 assert.ok(['row','column'].includes(w.family)&&Number.isInteger(w.id)&&w.id>=0&&w.id<6);
 assert.ok([0,1].includes(w.value)&&[0,1].includes(assumption.value));
 eq([w.cells.length,ps.length,n.conclusions.length],[3,3,0]);
 const unitCells=unit(w.family,w.id),cells=w.cells.map(idx),first=unitCells.indexOf(cells[0]);
 assert.ok(first>=0&&new Set(cells).size===3);
 eq(cells,unitCells.slice(first,first+3),'nonconsecutive triple');
 const origins=ps.map((p,i)=>{
  const read=captures[n.refs[i].ref];
  eq(read.session,fork);eq(read.path.length,1);
  const {origin,f}=facts[read.path[0]];
  eq([p.cell,p.kind,p.value,state[cells[i]]],[w.cells[i],'VALUE',w.value,w.value],'triple fact');
  eq([p.factId,p.source,p.hypothesis,p.rank],[f.id,f.source,f.hypothesis,f.rank]);
  if(origin==='public'){
   eq([f.hypothesis,f.source,f.deductionId,parent.state.flat()[cells[i]]],[false,'board',null,w.value]);
  }else{
   eq(parent.state.flat()[cells[i]],-1);
   if(origin==='inner/assume'){
    eq([p.cell,p.value,f.source,f.hypothesis],[assumption.cell,assumption.value,'assumption',true]);
   }else{
    const src=nodes[origin];assert.ok(verified.has(origin)&&src.phase==='assumed'&&origin.startsWith('inner/'));
    eq(f.hypothesis,false);
    assert.ok(f.source==='deduction'||(f.source==='relation-propagation'&&src.rule==='RELATION_PROPAGATION'));
   }
  }
  return origin;
 });
 eq(nodes[result].refs.filter(x=>x.open),[{open:'inner/assume',claim:{kind:'ASSUMPTION',
  cell:assumption.cell,value:assumption.value,rank:0,hypothesis:true,dependencies:[]}}],'lost assumption');
 line.triple={family:w.family,id:w.id,cells:w.cells,value:w.value,origins};
}

// Identity and chronology have also been checked by verify(packet).
// A closure is a path, not an axis, and may emit only one signed edge.
function closureProof({captures,facts,nodes,cut,fork},n,verified,line){
 eq([line.key,n.phase,n.conclusions.length],['inner/D'+n.order,'assumed',1]);
 const [c]=n.conclusions;
 eq(c.type,'RELATION');assert.ok(n.refs.length>=2);
 const edges=n.refs.map(({ref,claim:p})=>{
  const read=captures[ref];
  eq(read.session,fork);
  assert.ok(Number.isInteger(read.after)&&cut<=read.after&&read.after<n.order,'future read');
  eq(read.path.length,1);
  const [name]=read.path,{origin,f}=facts[name];
  const printed=origin==='public';
  const scope=printed?'public':nodes[origin].phase==='before'?'outer':'inner';
  eq(name,scope+'/'+read.baseId);
  const deps=printed?[]:[f.deductionId];
  eq([f.id,f.kind,f.a,f.b,f.parity,f.rank,f.source,f.explicit,f.hypothesis,f.dependencies],
     [read.baseId,'RELATION',p.a,p.b,parity(p.relation),p.rank,printed?'explicit':'derived',printed,false,deps]);
  eq([p.kind,p.source,p.explicit,p.hypothesis,p.dependencies],[f.kind,f.source,printed,false,deps]);
  if(printed)eq(f.rank,0); // printed endpoints and sign checked against parent in verify
  else {
   const src=nodes[origin];
   eq(origin,scope+'/D'+src.order);
   assert.ok(verified.has(origin)&&src.order<=read.after,'unavailable producer');
   eq(src.phase,scope==='outer'?'before':'assumed');
   const matches=src.conclusions.filter(d=>d.type==='RELATION'&&pair(d.a,d.b)===pair(f.a,f.b));
   eq(matches.length,1);
   eq([matches[0].parity,matches[0].rank],[f.parity,f.rank]);
  }
  return {name,origin,f};
 });
 let cursor=idx(c.a),xor=0,rank=0;
 const route=[cursor];
 for(const {f} of edges){
  const a=idx(f.a),b=idx(f.b);
  assert.ok(cursor===a||cursor===b,'displaced edge');
  cursor=cursor===a?b:a;
  assert.ok(!route.includes(cursor),'cyclic path');
  route.push(cursor);xor^=f.parity;rank=Math.max(rank,f.rank);
 }
 eq(cursor,idx(c.b),'wrong endpoint');
 eq([c.parity,parity(c.relation),c.rank],[xor,xor,rank],'wrong composition');
 eq(n.signature,'RELATION_CLOSURE|'+[c.a,c.b].sort((a,b)=>idx(a)-idx(b)).join('|')+'='+xor);
 line.closure={route,xor,edges:edges.map(({name,origin})=>[name,origin])};
}

function replay(packet,trace){
 packet=boundSupports(joinProjection(packet));
 verify(packet);
 const {nodes,assumption,parent,witness:w,action,result,captures,facts}=packet;
 const before=structuredClone(parent),verified=new Set(),deps=new Map();
 const pos=idx(assumption.cell);eq(parent.state.flat()[pos],-1);
 let branch=null,closed=false;
 const outer=parent.state.flat();
 for(const [key,n] of Object.entries(nodes).sort((a,b)=>a[1].order-b[1].order)){
  const line={key,rule:n.rule};trace.push(line);
  if(n.phase==='discharge'){
   // Never use the flattened claims as logical premises.
   eq(key,result);eq(n.rule,'ASSUMPTION_CONTRADICTION');assert.ok(closed&&branch===null);
   onlyOpposite(n.conclusions,assumption);
   eq(action,[assumption.cell,1-assumption.value]);eq(parent,before);eq(outer,parent.state.flat());
   line.only=action;return action;
  }
  if(n.phase==='assumed'&&!branch){assert.ok(!closed);branch=outer.slice();branch[pos]=assumption.value}
  const state=branch||outer,links=new Set();deps.set(key,links);
  const ps=n.refs.map(({ref,claim})=>{
   const read=captures[ref];eq(claim,read.raw);
   for(const id of read.path){
    const {origin,f}=facts[id];
    if(origin==='inner/assume'){assert.ok(branch);links.add(origin)}
    else if(origin!=='public'){assert.ok(verified.has(origin));links.add(origin)}
    if(f.kind==='VALUE')eq(state[idx(f.cell)],f.value);
   }
   return claim;
  });
  if(n.phase==='witness'){
   eq(w.kind,n.rule);
   let supports;
   if(w.kind==='TRIPLE_OVERFLOW'){assert.ok(branch&&!closed);tripleWitness(packet,ps,state,verified,line)}
   else if(w.kind==='NO_LINE_COMPLETION')supports=emptyLine(w,ps,parent,nodes,verified,line,false,packet.extra);
   else {
   quotaWitness(w,ps,state,parent,line);
   }
   if(supports)lineUnion(packet,verified,deps,line,supports);
   else {
   const needed=new Set();
   function visit(k){if(!needed.has(k)){needed.add(k);for(const dep of deps.get(k)||[])visit(dep)}}
   visit(key);assert.ok(needed.has('inner/assume'),'independent discharge');
   eq([...verified].filter(k=>needed.has(k)&&nodes[k].phase==='assumed'),packet.inner);
   }
   branch=null;closed=true;continue;
  }
  if(n.rule==='RELATION_CLOSURE'){
   const before=state.slice();closureProof(packet,n,verified,line);eq(state,before);
  }else if(n.rule==='BALANCE_RELATION'){
   const snapshot=state.slice();opposition(n,ps,state,line);eq(state,snapshot);
  }else if(n.rule==='RELATION_BALANCE')conditionalBalance(packet,n,ps,state,line);
  else {
   if(n.rule==='RELATION_BALANCE_COMPONENT'){
    const ids=n.conclusions.map(c=>idx(c.cell));
    assert.ok(branch&&ids.every(i=>state[i]===-1));
    const ordered=[];
    for(const fam of ['row','column'])for(const k of new Set(ids.map(i=>fam==='row'?Math.floor(i/6):i%6)))
      for(const i of unit(fam,k))if(state[i]!==-1)ordered.push([i,state[i]]);
    eq(ps.filter(p=>p.kind==='VALUE').map(p=>[idx(p.cell),p.value]),ordered,'unit occurrences');
    const rs=ps.filter(p=>p.kind==='RELATION');
    eq(new Set(rs.map(r=>pair(r.a,r.b))).size,rs.length);
    const reads=n.refs.map(u=>{assert.ok(/^read\/[1-9][0-9]*$/.test(u.ref));return Number(u.ref.slice(5))});
    assert.ok(reads.every((i,k)=>Number.isSafeInteger(i)&&(!k||i>reads[k-1])));
   }
   prove(n,ps,line);
  }
  for(const c of n.conclusions)if(c.type==='VALUE'){
   assert.ok(branch);eq(state[idx(c.cell)],-1);state[idx(c.cell)]=c.value;
  }
  verified.add(key);
 }
 assert.fail('no discharge');
}
const getUnit=unit;
// Offline only. Propagate a candidate word across printed edges, then check
// previously proved relations. No choices for unassigned cells.
// The trace is a chronology. Only the witnessed conflict edges and the
// premises actually read by their producers belong to the terminal proof.
function lineUnion(packet,verified,deps,line,supports){
 const {nodes,captures,facts,parent,witness:w,inner}=packet;
 const keys=[...verified],branch=keys.filter(k=>nodes[k].phase==='assumed');
 const uses=new Map(),conditional=new Set(['inner/assume']);
 const publicFacts=new Map();
 for(const k of [...keys,line.key]){
  const n=nodes[k],sources=[],roots=[];
  for(const {ref} of n.refs){
   const read=captures[ref];
   for(const name of read.path){
    const {origin}=facts[name];
    if(origin==='public'){roots.push(name);continue}
    if(origin!=='inner/assume'){
     assert.ok(uses.has(origin)&&nodes[origin].order<=read.after&&read.after<n.order,'inaccessible producer');
    }
    sources.push(origin);
   }
  }
  eq(new Set(sources),deps.get(k),'dependency mismatch');
  uses.set(k,sources);publicFacts.set(k,roots);
  if(sources.some(p=>conditional.has(p)))conditional.add(k);
 }
 const needed=new Set();
 function visit(k){
  if(k==='inner/assume'||needed.has(k))return;
  assert.ok(uses.has(k),'foreign cause');needed.add(k);
  for(const p of uses.get(k))visit(p);
 }
 visit(line.key);
 const inside=()=>branch.filter(k=>needed.has(k));
 line.valueInner=inside();
 // Support keys are produced from conflicts of this unit's surviving words.
 for(const k of supports)visit(k);
 line.fullInner=inside();
 for(const key of Object.keys(packet.projection?.nodes||{}))assert.ok(!needed.has(key),'promoted projection');
 line.additional=line.fullInner.filter(k=>!line.valueInner.includes(k));
 line.outer=keys.filter(k=>needed.has(k)&&nodes[k].phase==='before');
 line.public=[...new Set([...needed].flatMap(k=>publicFacts.get(k)))];
 line.relations=[...new Set(line.checks.flatMap(t=>(t.conflicts||[]).map(x=>x.key)))];
 const external=[...new Set(line.checks.flatMap(t=>(t.projected||[]).map(x=>x.key)))];
 if(external.length)line.projectedValues=external;
 line.traceLength=branch.length;
 // Original projection may carry just the value slice, or the full trace.
 if(!same(inner,line.valueInner))eq(inner,branch,'incomplete branch trace');
 const cells=unit(w.family,w.id),base=parent.state.flat();
 const fixed=new Map(cells.filter(i=>base[i]!==-1).map(i=>[i,base[i]]));
 for(const k of keys)if(!conditional.has(k))for(const c of nodes[k].conclusions){
  if(c.type!=='VALUE'||!cells.includes(idx(c.cell)))continue;
  if(fixed.has(idx(c.cell)))eq(fixed.get(idx(c.cell)),c.value);
  fixed.set(idx(c.cell),c.value);
 }
 const witness=nodes[line.key];
 for(const {ref,claim:p} of witness.refs){
  if(!captures[ref].path.some(name=>conditional.has(facts[name].origin))){
   const i=idx(p.cell);
   if(fixed.has(i))eq(fixed.get(i),p.value);
   fixed.set(i,p.value);
  }
 }
 const ps=[...fixed].map(([i,value])=>({cell:[Math.floor(i/6),i%6],kind:'VALUE',value}));
 const counter={};
 emptyLine(w,ps,parent,nodes,keys.filter(k=>!conditional.has(k)),counter,true,packet.extra);
 assert.ok(counter.survivors.length,'hypothesis unnecessary after closure');
 if(profile==='hop1'){
  assert.ok(!packet.extra);
  const legacy={oneHop:true};
  emptyLine(w,ps,parent,nodes,keys.filter(k=>!conditional.has(k)),legacy,true);
  assert.ok(counter.survivors.every(word=>legacy.survivors.includes(word)));
  line.restored=legacy.survivors;
 }else line.restored=counter.survivors;
 assert.ok(line.restored.length,'hypothesis unnecessary');
 assert.ok([...needed].some(k=>conditional.has(k)),'independent discharge');
}

function emptyLine(w,ps,parent,nodes,verified,line,counter=false,extra=null){
 const cells=unit(w.family,w.id),known=ps.map(p=>[idx(p.cell),p.value]);
 if(!counter){
   assert.ok(['row','column'].includes(w.family)&&Number.isInteger(w.id)&&w.id>=0&&w.id<6);
   if(ps.length===1)assert.ok(cells.includes(idx(ps[0].cell))&&[0,1].includes(ps[0].value));
   else eq(axis(ps).name,w.family+':'+w.id);
  }
 eq(w.cells.map(idx),cells);assert.ok(ps.every(p=>p.kind==='VALUE'));
 eq(new Set(known.map(([i])=>i)).size,ps.length);
 const remaining=words.filter(word=>known.every(([i,v])=>+word[cells.indexOf(i)]===v));
 const printed=parent.edges.map(([r,c,d,s])=>{
  assert.ok(['d','r'].includes(d)&&['×','='].includes(s));
  return [idx([r,c]),idx([r+(d==='d'),c+(d==='r')]),+(s==='×')];
 });
 const links=[];
 for(const key of verified)for(const c of nodes[key].conclusions)
  if(c.type==='RELATION')links.push({key,a:idx(c.a),b:idx(c.b),xor:c.parity});
 function test(word){
  const fixed=new Map(cells.map((cell,i)=>[cell,+word[i]])),hops=[];
  for(const [a,b,xor] of printed){
   if(!cells.includes(a)&&!cells.includes(b))continue;
   const [u,v]=cells.includes(a)?[a,b]:[b,a],value=fixed.get(u)^xor;
   if(fixed.has(v)&&fixed.get(v)!==value)return {word,printedConflict:[u,v,xor]};
   fixed.set(v,value);hops.push([u,v,xor]);
  }
  const conflicts=links.filter(({a,b,xor})=>fixed.has(a)&&fixed.has(b)&&(fixed.get(a)^fixed.get(b))!==xor);
  // Only a value already proved in this replay can contradict a projection.
  // Counterfactual replay supplies a strictly reduced set of producers.
  if(!conflicts.length){
   const projected=[];
   for(const [from,to,xor] of hops){
    if(cells.includes(to))continue;
    for(const key of verified){
     const n=nodes[key];
     for(const [index,c] of n.conclusions.entries()){
      if(c.type!=='VALUE'||idx(c.cell)!==to||c.value===fixed.get(to))continue;
      assert.ok(['before','assumed'].includes(n.phase));
      eq(key,(n.phase==='assumed'?'inner/':'outer/')+'D'+n.order);
      eq(parent.state.flat()[to],-1);
      eq(fixed.get(to),fixed.get(from)^xor);
      projected.push({key,index,from,to,xor,expected:fixed.get(to),actual:c.value});
     }
    }
   }
   if(projected.length)return {word,hops,conflicts,projected};
  }
  if(!conflicts.length&&!(counter&&line.oneHop)){
   // Only previously replayed producers and printed edges. No projected values.
   const edges=[...printed.map(([a,b,xor],index)=>({a,b,xor,index})),...links];
   const seen=new Map(cells.map((i,j)=>[i,{value:+word[j],path:[]}]));
   for(const [i,{value,path}] of seen){
    for(const edge of edges){
     const {a,b,xor}=edge;
     if(a!==i&&b!==i)continue;
     assert.ok(xor===0||xor===1);
     const j=i===a?b:a,expected=value^xor,step={from:i,to:j,edge};
     if(!seen.has(j)){seen.set(j,{value:expected,path:[...path,step]});continue}
     const other=seen.get(j);
     if(other.value===expected)continue;
     const route=[...path,step,...other.path.slice().reverse().map(({from,to,edge})=>({from:to,to:from,edge}))];
     const u=route[0].from,v=route.at(-1).to;
     assert.ok(cells.includes(u)&&cells.includes(v));
     const parity=route.reduce((p,s)=>p^s.edge.xor,0);
     assert.notEqual(+word[cells.indexOf(u)]^+word[cells.indexOf(v)],parity);
     const used=route.map(s=>s.edge).filter(e=>Object.hasOwn(e,'key'));
     return used.length?{word,hops,conflicts:used,route}:{word,hops,printedConflict:[u,v,parity],route};
    }
   }
  }
  return {word,hops,conflicts};
 }
 const checks=remaining.map(test);
 let survivors=checks.filter(t=>!t.printedConflict&&!t.conflicts.length&&!t.projected?.length).map(t=>t.word);
 // Only external, versioned evidence can close residual words. The original graph remains untouched.
 if(extra){
  const {words:expected,steps,reject}=extra;
  if(!counter)eq(survivors,expected,'not the residual domain');
  assert.ok(expected.length&&steps.length);
  const triple=(a,b,c)=>{
   const [i,j,k]=[a,b,c].sort((a,b)=>a-b),d=j-i;
   assert.ok((d===6||d===1&&Math.floor(i/6)===Math.floor(k/6))&&k-j===d);
  };
  for(const word of expected){
   if(counter&&!survivors.includes(word))continue;
   const v=parent.state.flat().slice(),sources=new Set(),events=[];
   const valid=i=>assert.ok(Number.isInteger(i)&&i>=0&&i<36);
   for(const [i,k] of cells.entries()){
    assert.ok(v[k]===-1||v[k]===+word[i]);v[k]=+word[i];
   }
   for(const step of steps){
    const [source,a,b,c]=step;eq(step,[source,a,b,c]);valid(a);valid(c);
    assert.ok(v[a]!==-1&&v[c]===-1);
    if(source==='triple'){
     valid(b);triple(a,b,c);eq(v[a],v[b]);v[c]=1-v[a]
    }else{
     assert.ok(b===0||b===1);
     const hits=([x,y,p])=>p===b&&((x===a&&y===c)||(x===c&&y===a));
     if(source==='printed')eq(printed.filter(hits).length,1,'printed relation');
     else {
      assert.ok(nodes[source]?.phase==='before');
      eq(links.filter(l=>l.key===source&&hits([l.a,l.b,l.xor])).length,1,'unproven relation');
      sources.add(source)
     }
     v[c]=v[a]^b;
    }
    events.push({source,a,b,c,value:v[c]});
   }
   const [i,j,k]=reject;eq(reject,[i,j,k]);reject.forEach(valid);triple(i,j,k);
   assert.ok(v[i]!==-1&&v[i]===v[j]&&v[i]===v[k]);eq(events.at(-1).c===i||events.at(-1).c===j||events.at(-1).c===k,true);
   const needed=new Set(reject);
   for(const {source,a,b,c} of events.slice().reverse()){
    assert.ok(needed.has(c),'extraneous step');needed.add(a);if(source==='triple')needed.add(b)
   }
   assert.ok(cells.some(c=>needed.has(c)&&parent.state.flat()[c]===-1));
   const row=checks.find(t=>t.word===word);
   row.localCase={cells,word,events,reject,value:v[i],sources:[...sources].map(key=>({key})),close:'reject-word-only',restore:true};
  }
  survivors=survivors.filter(word=>!checks.find(t=>t.word===word).localCase);
 }
 Object.assign(line,{words:words.length,known,remaining,checks,survivors});
 if(!counter)assert.equal(survivors.length,0,'unexcluded word');
 return new Set(checks.flatMap(t=>[...(t.localCase?.sources||[]),...(t.conflicts||[]),...(t.projected||[])].map(x=>x.key)));
}
function opposition(n,ps,state,line){
 const {name,offset}=axis([...ps,...n.conclusions]);
 const [family,id]=name.split(':'),unitCells=getUnit(family,+id).map(i=>[Math.floor(i/6),i%6]);
 const vals=ps.filter(p=>p.kind==='VALUE').map(p=>[offset(p.cell),p.value]);
 const rels=ps.filter(p=>p.kind!=='VALUE'),d=n;
 const x={remaining:unitCells.filter(c=>state[idx(c)]===-1),
  sunNeeded:3-vals.filter(([,v])=>v===1).length,moonNeeded:3-vals.filter(([,v])=>v===0).length};
 const unit=unitCells;
    assert.equal(rels.length,0);assert.equal(new Set(vals.map(([i])=>i)).size,4);
   assert.equal(vals.length,4);assert.equal(vals.filter(([,v])=>v).length,2);
   assert.deepEqual(x.remaining,unit.filter((_,i)=>!vals.some(([k])=>i===k)));
   assert.equal(x.sunNeeded,1);assert.equal(x.moonNeeded,1);
   assert.equal(d.conclusions.length,1);const c=d.conclusions[0];
   assert.equal(pair(c.a,c.b),pair(...x.remaining));assert.equal(c.parity,1);
 eq(c.type,'RELATION');eq(c.relation,'OPPOSITE');
 Object.assign(line,{name,vals,opposite:x.remaining});
}

// Called only after replay has checked each fact, its producer and its scope.
function quotaWitness(w,ps,state,parent,line){
 const deficit=w.kind==='BALANCE_DEFICIT';
 assert.ok(deficit||w.kind==='BALANCE_OVERFLOW','unsupported terminal witness '+w.kind);
 eq(parent.n,6);eq(w.quota,parent.n/2);assert.ok([0,1].includes(w.value));
 assert.ok(['row','column'].includes(w.family)&&Number.isInteger(w.id)&&w.id>=0&&w.id<parent.n);
 const positions=unit(w.family,w.id),symbol=deficit?1-w.value:w.value;
 const used=ps.map(p=>{
  eq(p.kind,'VALUE');eq(p.value,symbol);
  const k=idx(p.cell);assert.ok(positions.includes(k));eq(state[k],symbol);
  return k;
 });
 eq(new Set(used).size,used.length,'duplicate quota position');
 const bound=positions.length-used.length;
 if(deficit){
  eq(w.cells.map(idx),positions);
  assert.ok(bound<w.quota,'deficit not established');
 }else{
  eq(w.cells,ps.map(p=>p.cell));eq(used.length,w.quota+1);
 }
 const detail={unit:w.family+':'+w.id,cells:w.cells,value:w.value,quota:w.quota};
 if(deficit)line.deficit={...detail,opposite:ps.map(p=>p.cell),maximum:bound};
 else line.overflow=detail;
}

// A direct proof has no assumption, discharge or inner nodes.
function checkOrientations(n,ps,board,reason,line,printed=false){
  const actions=n.conclusions.map(c=>{
   eq(c.type,'VALUE');assert.ok([0,1].includes(c.value));
   const i=idx(c.cell);eq(board[i],-1);return [i,c.value];
  });
  const ids=new Set(actions.map(([i])=>i));eq(ids.size,actions.length);
  const links=ps.filter(p=>p.kind==='RELATION');
  for(const p of links)assert.ok(positions(p).every(i=>ids.has(i)));
  const values=new Set(ps.filter(p=>p.kind==='VALUE').map(p=>idx(p.cell)));
  const units=affected([...ids]);
  for(const [,cells] of units)for(const i of cells)if(board[i]!==-1)assert.ok(values.has(i));
  orientations(board,actions,{premises:links},line);
  const {root,rejected}=reason;
  eq(root,actions[0][1]);
  const bad=line.orientations[1-root],{family,id:u,value,cells,kind}=rejected;
  if(printed&&kind==='TRIPLE_OVERFLOW'){
   assert.ok([0,1].includes(value));
   eq(cells.length,3);
   const wanted=[family+':'+u,'triple',cells.map(idx),value];
   eq(bad.violations.filter(x=>same(x,wanted)),[wanted],'wrong component triple');
   line.triple=wanted;
   return;
  }
  eq(kind,'BALANCE_OVERFLOW');assert.ok([0,1].includes(value));
  const group=units.find(([k])=>k===family+':'+u);assert.ok(group);
  eq(cells.map(idx),group[1]);
  const projected=board.slice();
  for(const [i,v] of bad.actions)projected[i]=v;
  line.excess=group[1].filter(i=>projected[i]===value);
  assert.ok(line.excess.length>3);
}
// Direct certificate from a retained relational branch. No assumption scope.
function branchDomain(graph,work,id,at,move){
 eq([graph.parent,graph.id,graph.at,graph.action],[work,id,at,move]);
 const {from,outer,result,cut}=graph;
 assert.ok(from.length>=2&&from.at(-1)===1&&new Set(from).size===from.length);
 eq(outer.at(-1),result);eq(Object.keys(graph.nodes).sort(),outer.toSorted());
 eq(graph.nodes[result].order,cut);eq(graph.nodes[result].rule,'LINE_DOMAIN_SUPPORT');
 const g=boundSupports(graph,true);
 verify(g,true);
 const trace=[],seen=new Set(),needed=new Set();
 function visit(key){
  if(needed.has(key))return;
  needed.add(key);
  for(const u of g.nodes[key].refs)for(const ref of g.captures[u.ref].path){
   const {origin}=g.facts[ref];if(origin!=='public')visit(origin);
  }
 }
 visit(result);eq(needed,new Set(outer));
 for(const key of outer){
  const n=g.nodes[key],line={key,rule:n.rule};trace.push(line);
  eq(key,'outer/D'+n.order);
  const ps=n.refs.map(({ref,claim})=>{
   const r=g.captures[ref];
   assert.ok(!claim.hypothesis&&r.after===n.order-1);
   assert.ok(same(r.session,from)||(n.order===1&&same(r.session,from.slice(1))),'foreign clone');
   for(const name of r.path){
    const {origin,f}=g.facts[name];
    assert.ok(!f.hypothesis&&(origin==='public'||seen.has(origin)));
   }
   return claim;
  });
  if(key!==result)assert.ok(n.conclusions.every(c=>c.type==='RELATION'));
  if(key===result){
   directDomain({...n,premises:ps,explanationData:n.details},work.state,{e:work},line);
  }else if(n.rule==='BALANCE_RELATION'){
   const board=work.state.flat(),snapshot=board.slice();
   opposition(n,ps,board,line);
   const [family,key]=line.name.split(':'),id=Number(key);
   const occupied=getUnit(family,id).filter(i=>board[i]!==-1);
   eq(ps.map(p=>idx(p.cell)),occupied,'unit order');
   const refs=n.refs.map(({ref},i)=>{
    const r=g.captures[ref],p=ps[i];
    eq(r.session,from,'foreign balance reader');
    eq(r.path,['public/'+p.factId]);eq(p.source,'board');
    eq([p.value,p.rank,p.dependencies],[board[occupied[i]],0,[]]);
    const num=Number(ref.slice(5));assert.ok(Number.isSafeInteger(num)&&num>=0);
    eq(ref,'read/'+num);return num;
   });
   assert.ok(refs.every((v,i)=>!i||v===refs[i-1]+1),'balance read order');
   eq(n.details,{family,id,quota:3,remaining:line.opposite,sunNeeded:1,moonNeeded:1});
   eq(board,snapshot);line.reads=refs;
  }else{
   assert.ok(['TRIPLE_CONSTRAINT','LINE_DOMAIN_SUPPORT'].includes(n.rule));prove(n,ps,line);
   if(n.rule==='LINE_DOMAIN_SUPPORT'){
    eq(n.details.domainCount,line.domain.length);
    eq(n.details.domains.map(w=>w.join('')).sort(),line.domain);
   }
  }
  seen.add(key);
 }
 const leaf=g.nodes[result];eq(g.reason,leaf.details);
 const moves=leaf.conclusions.filter(c=>c.type==='VALUE').map(c=>[c.cell,c.value]);
 const i=moves.findIndex(m=>same(m,move));assert.ok(i>=0,'not a proved move');
 return {moves:[...moves.splice(i,1),...moves],trace};
}

function component(g,work,id,at,move){
 g=boundSupports(g,true,true);
 eq([g.parent,g.id,g.at,g.action],[work,id,at,move]);
 const {nodes,result,outer,from,cut,facts}=g;
 assert.ok(from.length>=2&&from.at(-1)===1);
 eq(outer.at(-1),result);eq(Object.keys(nodes).sort(),outer.toSorted());
 eq(nodes[result].order,cut);eq(nodes[result].rule,'RELATION_BALANCE_COMPONENT');
 verify(g,true);
 const board=work.state.flat(),trace=[],seen=new Set();
 for(const key of outer){
  const n=nodes[key],line={key,rule:n.rule};trace.push(line);
  const ps=n.refs.map(({ref,claim})=>{
   assert.ok(!claim.hypothesis);
   for(const name of g.captures[ref].path){
    const {f,origin}=facts[name];
    assert.ok(!f.hypothesis&&(origin==='public'||seen.has(origin)));
    if(f.kind==='VALUE')eq(board[idx(f.cell)],f.value);
    else {assert.ok([0,1].includes(f.parity));idx(f.a);idx(f.b)}
   }
   return claim;
  });
  if(key!==result){
   assert.ok(n.conclusions.every(c=>c.type==='RELATION'));
   if(n.rule==='BALANCE_RELATION')opposition(n,ps,board,line);
   else prove(n,ps,line);
   seen.add(key);continue;
  }
  checkOrientations(n,ps,board,g.reason,line);
  const moves=n.conclusions.map(c=>[c.cell,c.value]);
  const first=moves.findIndex(x=>same(x,move));assert.ok(first>=0);
  return {moves:[...moves.splice(first,1),...moves],trace};
 }
 assert.fail('missing component');
}
// An intervening move invalidates the entire unconsumed batch.
function take(batch,work){
 if(!same(batch.expected,work)){batch.moves.length=0;assert.fail('stale batch')}
 const move=batch.moves.shift(),[[r,c],v]=move;
 eq(batch.expected.state[r][c],-1);batch.expected.state[r][c]=v;
 return move;
}

return Object.assign(replay,{component,take,checkOrientations,branchDomain});})();
// Laboratory only. Derive material for presentation exclusively after replay.
function causes(graph,trace){
 const witness=trace.find(t=>t.key==='inner/witness');
 assert.ok(witness&&trace.at(-1).only);
 const values=witness.valueInner||graph.inner,exclusion=witness.additional||[],order=witness.fullInner||values;
 eq(order.filter(k=>!values.includes(k)),exclusion);
 eq(order.filter(k=>values.includes(k)),values);
 assert.ok(order.every(k=>graph.nodes[k].phase==='assumed'));
 // The checks keep the surviving words, printed edges and conflicts by origin.
 return {values,exclusion,order,witness};
}
function nextCertificate(certs,n,format,revision,id,at){
 const cert=certs[n];assert.ok(cert,'fresh certificate required');
 eq(cert.ref,[format,revision,id,at].join(':'),'stale reference');
 return cert;
}
async function readGraph(body,work,id,at,move){
 const graph=body.graph,trace=[];
 eq(graph.parent,work,'foreign parent');
 eq([graph.id,graph.at,graph.action],[id,at,move]);
 assert.ok(!Object.hasOwn(graph,'extra'));
 if(Object.hasOwn(body,'extra')){
  const hash=await digest(new TextEncoder().encode(JSON.stringify(graph).replace(/[^ -~]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+'\n'));
  const item=[{"graph":"c3de65092dd87f44dc4e97d87b3c4f7f2f035d4b9a4d96606b21eaf83983672c","reject":[12,13,14],"steps":[["outer/D15",6,1,12],["printed",7,1,13]],"words":["001011"]},{"graph":"2d1dd80b5a712998f821830a4e4606b0bc59af872df66e9b65bad526181562b0","reject":[24,25,26],"steps":[["printed",12,0,18],["triple",12,18,24],["triple",8,14,20],["printed",20,0,26],["printed",26,0,25]],"words":["101001","101010"]}].find(q=>q.graph===hash);assert.ok(item);eq(body.extra,item);
 }
 const action=intrinsic(body.extra?{...graph,extra:body.extra}:graph,trace);
 eq(action,move);
 const after=copy(work),[[r,c],value]=action;
 eq(after.state[r][c],-1);after.state[r][c]=value;
 eq(body.causes,causes(graph,trace),'incomplete causes');
 const inner=body.causes.order.flatMap(key=>graph.nodes[key].conclusions.filter(t=>t.type==='VALUE').map(t=>[idx(t.cell),t.value]));
 // Retain the existing public unit witnesses for presentation, never the trial board.
 const supports=trace.filter(t=>graph.nodes[t.key]?.phase==='before')
  .map(({key,rule,name,unit,domain})=>({key,rule,name,unit,domain}));
 return {graph:true,material:body.causes,count:trace.length,action,after,trace:{inner},supports};
}

function multi(d){return d?.rule==='BALANCE_QUOTA'&&d.conclusions.length>1}
// Display metadata and execution order are separate from the original deduction.
function quotaQueue(packet,parent,winner){
 const {chain,display}=packet;
 eq(packet.parent,parent,'quota parent');
 eq(chain.length,1);eq(packet.applied,[]);eq(packet.captures,{});
 const [raw]=chain,x=raw.explanationData,{family,id,forcedValue:v}=x;
 assert.ok(raw.rule==='BALANCE_QUOTA'&&display.rule===raw.rule&&['row','column'].includes(family));
 assert.ok(Number.isInteger(id)&&id>=0&&id<6&&[0,1].includes(v));
 const cells=Array.from({length:6},(_,i)=>family==='row'?[id,i]:[i,id]);
 const val=([a,b])=>parent.state[a][b],flat=parent.state.flat();
 const donors=cells.filter(c=>val(c)===1-v),targets=cells.filter(c=>val(c)===-1);
 assert.ok(targets.length,'no target');
 if(targets.length===1)assert.ok(!Object.hasOwn(packet,'quotaFirst'),'unexpected priority');
 eq(donors.length,3,'quota facts');
 eq(raw.premises,donors.map(cell=>({cell,kind:'VALUE',value:1-v,source:'board',rank:0,
  factId:'F'+flat.slice(0,idx(cell)+1).filter(z=>z!==-1).length,hypothesis:false,dependencies:[]})),'quota donors');
 eq(raw.focusUnits,[{family,id,key:family+':'+id}]);eq(raw.focusCells,cells);
 eq(raw.dependencies,[]);eq(raw.focusRelations,[]);
 eq(x,{family,id,quota:3,sunCount:cells.filter(c=>val(c)===1).length,
  moonCount:cells.filter(c=>val(c)===0).length,remaining:targets,forcedValue:v,reason:'QUOTA_REACHED'});
 eq(display,{...raw,focusCells:[...donors,...targets]},'quota focus');
 const moves=raw.conclusions.map(c=>[c.cell,c.value]);
 const picks=moves.filter(([cell,value])=>idx(cell)===idx(winner[0])&&value===winner[1]);
 eq(picks.length,1,'winner multiplicity');
 eq(raw.conclusions,targets.map(cell=>({type:'VALUE',cell,value:v,rank:1})),'quota conclusions');
 eq(raw.signature,'BALANCE_QUOTA|'+targets.map(c=>c.join()+'='+v).join(';'));
 const first=picks[0];eq(first,winner);
 return copy([first,...moves.filter(m=>m!==first)]);
}
function orderedQuota(packet,parent,winner){
 quotaQueue(packet,parent,winner);
 const first=packet.display.conclusions[0];
 return idx(first.cell)===idx(winner[0])?packet:{...packet,quotaFirst:copy(winner)};
}

// Strict final focus, derived after proof validation. Keep the two targets first.
function tripleCells(d){
 const x=d?.explanationData,t=x?.rejected;
 if(d?.rule!=='RELATION_BALANCE'||x.mode!=='SAME_ORIENTATION'||t.kind!=='TRIPLE_OVERFLOW')return null;
 const pair=x.component.cells;
 const rest=t.cells.filter(c=>!pair.some(q=>idx(q)===idx(c)));
 eq(rest.length,1);eq(d.focusCells,pair);
 return [...pair,...rest];
}

async function replay(input,{format,id,tree:revision,certs,actions}){
 eq([format,id,revision],['portable/1',input.id,tree]);
 const work=copy(input.root),board=work.state;
 const blanks=()=>board.flat().filter(v=>v===-1).length;
 const partial=false;
 if(partial)assert.ok(actions.length>0&&actions.length<blanks());else eq(actions.length,blanks());
 const log=[],traces=new Map();
 let n=0,ref,queue=[],closed,batch;
 for(const [at,{move,ref:origin}] of actions.entries()){
  const before=board.flat();
  if(!queue.length){
   const {ref:key,body}=nextCertificate(certs,n++,format,revision,id,at);
   ref=[format,revision,id,at].join(':');eq(key,ref);
   if(body.format==='branch-domain/1'){
    const checked=intrinsic.branchDomain(body.graph,work,id,at,move);
    queue=checked.moves;batch={expected:copy(work),moves:queue};
   }else if(body.format==='component/1'){
    const checked=intrinsic.component(body.graph,work,id,at,move);traces.set(ref,checked.trace);
    queue=checked.moves;batch={expected:copy(work),moves:queue};
   }else if(body.format==='scoped-graph/1'){
    const checked=await readGraph(body,work,id,at,move);
    queue=[checked.action];closed=checked;
    traces.set(ref,checked.supports);
   }else if(body.format==='scope/1'){
    const expected={id,at,action:move,policy:'tango-human-proof-minimal-v4',version:2};
    const verified=readScope(JSON.stringify(body),work,expected);
    eq(verified.remaining,[]);
    queue=[verified.action];closed=verified;
   }else{
    eq(body.at,at);
    if(body.directAction)checkDirect(body,work,move);else admit(body,work);
    const raw=body.chain.at(-1),exact=tripleCells(raw);
    if(exact)eq(body.display,{...raw,focusCells:exact},'misleading triple focus');
    queue=body.display.conclusions.filter(c=>c.type==='VALUE').map(c=>[c.cell,c.value]);
    assert.ok(queue.length);
    if(pairedQuota(raw)||componentTriple(raw)||(raw.rule==='RELATION_BALANCE_COMPONENT'&&raw.explanationData.rejected.kind==='BALANCE_OVERFLOW'&&Object.hasOwn(body,'componentFirst')))queue=componentQueue(body,move);
    else assert.ok(!Object.hasOwn(body,'componentFirst'));
    if(body.display.rule==='BALANCE_QUOTA'&&queue.length===1){
     eq(quotaQueue(body,work,move),queue,'single quota');
    }else if(multi(body.display)){
     const first=Object.hasOwn(body,'quotaFirst')?body.quotaFirst:queue[0];
     queue=quotaQueue(body,work,first);
     batch={expected:copy(work),moves:queue};
    }else if(body.display.rule==='RELATION_BALANCE_COMPONENT'||body.display.rule==='LINE_DOMAIN_SUPPORT'||(body.display.rule==='RELATION_BALANCE'&&body.display.explanationData.mode==='SAME_ORIENTATION'))
     batch={expected:copy(work),moves:queue};
   }
  }
  eq(origin,ref);eq(move,batch?intrinsic.take(batch,work):queue.shift(),'out of order');if(!queue.length)batch=null;
  const [cell,v]=move,k=idx(cell);
  eq(before[k],-1);assert.ok([0,1].includes(v));
  board[cell[0]][cell[1]]=v;
  eq(board.flat().filter((x,i)=>x!==before[i]).length,1);
  if(closed){
   eq(work,closed.after);
   for(const [i] of closed.trace.inner)eq(board.flat()[i],-1);
   eq(queue,[]);
   if(closed.graph){
   }
   closed=null;
  }
  const end=blanks()===0;eq(end,!partial&&at===actions.length-1);
  log.push({step:at+1,move,origin:n,remaining:copy(queue),end});
 }
 eq(queue,[]);eq(n,certs.length);if(partial)return {partial,log,board};
 for(const row of [...board,...board.map((_,i)=>board.map(r=>r[i]))]){
  eq(row.reduce((x,y)=>x+y),3);assert.doesNotMatch(row.join(''),/000|111/);
 }
 for(const [r,c,dir,sign] of input.root.edges)
  eq(board[r][c]===board[r+Number(dir==='d')][c+Number(dir==='r')],sign==='=');
 return {log,traces};
}

// One direct public certificate. The caller supplies the independently expected move.
function checkDirect(body,parent,action){
 eq(body.parent,parent,'foreign parent');
 eq(body.directAction,action,'different action');
 const d=body.display;
 eq(body.chain,[d]);eq(body.captures,{});eq(d.schema,1);eq(d.dependencies,[]);
 eq(d.conclusions.map(c=>[c.type,c.cell,c.value]),[['VALUE',...action]],'different conclusion');
 eq(d.signature,d.rule+'|'+action[0].join()+'='+action[1]);
 assert.ok(d.premises.every(p=>p.kind==='VALUE'&&p.source==='board'&&!p.hypothesis));
 const result=admit(body,parent);
 if(d.rule==='TRIPLE_CONSTRAINT'){
  const x=d.explanationData;
  eq([x.mode,x.target,x.value],['VALUE',...action]);
  eq(x.pair,d.premises.map(p=>p.cell));
  assert.ok(['row','column'].includes(x.family));
  const cells=unit(x.family,x.id),start=cells.indexOf(idx(x.window[0]));
  assert.ok(start>=0&&start<=3);
  eq(x.window.map(idx),cells.slice(start,start+3));
  eq([...x.pair,x.target].map(idx).sort((a,b)=>a-b),x.window.map(idx));
 }
 return result;
}

return replay;
}
