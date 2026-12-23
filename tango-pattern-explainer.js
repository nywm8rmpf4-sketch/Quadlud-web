/* QUADLUD — Soleil-Lune, isolated post-selection proof checks (A3).
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 */
(function(root,factory){
  'use strict';
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./tango-pattern-recognizer.js'):root.QuadludTangoPatternRecognizer,
    node?require('./tango-generator.js'):root.QuadludTangoGenerator);
  if(node)module.exports=api;
  else root.QuadludTangoPatternExplainer=api;
})(globalThis,function(Recognizer,Oracle){
  'use strict';
  const coord=x=>Number.isInteger(x)&&x>=0&&x<6;
  const cell=c=>Array.isArray(c)&&c.length===2&&coord(c[0])&&coord(c[1]);
  const bit=v=>v===0||v===1;
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  const at=(b,c)=>b.state[c[0]][c[1]];
  const edgeKey=(a,b)=>a.join(',')+'>'+b.join(',');
  const legal=[];
  for(let mask=0;mask<64;mask++){
    const word=mask.toString(2).padStart(6,'0');
    if(!/000|111/.test(word)&&word.split('1').length===4)legal.push([...word].map(Number));
  }

  // Whitelist public fields. An epoch identifies a game/branch incarnation.
  function snapshot(input){
    if(input.n!==6||!Array.isArray(input.state)||input.state.length!==6||
       !Array.isArray(input.edges))return null;
    if(input.derivedRelations!==undefined&&
       (!Array.isArray(input.derivedRelations)||input.derivedRelations.length))return null;
    const state=[];
    for(const row of input.state){
      if(!Array.isArray(row)||row.length!==6||[...row].some(x=>x!==-1&&!bit(x)))return null;
      state.push([...row]);
    }
    const givens=input.givens===undefined?[]:input.givens;
    if(!Array.isArray(givens)&&!(givens instanceof Set))return null;
    const fixed=[...givens].sort((a,b)=>a-b);
    if(fixed.some(i=>!Number.isInteger(i)||i<0||i>=36||state[Math.floor(i/6)][i%6]===-1))return null;
    const printed=new Map(),edges=[];
    for(const edge of input.edges){
      if(!Array.isArray(edge)||edge.length!==4)return null;
      const [r,c,d,s]=edge,a=[r,c],b=d==='r'?[r,c+1]:[r+1,c];
      if(!cell(a)||!cell(b)||!['r','d'].includes(d)||!['=','×'].includes(s))return null;
      const key=edgeKey(a,b),sign=Number(s==='×');
      if(printed.has(key)){
        if(printed.get(key)!==sign)return null;
        continue;
      }
      printed.set(key,sign);
      edges.push([r,c,d,s]);
    }
    edges.sort();
    const board={n:6,state,edges,givens:fixed};
    return {board,printed,key:JSON.stringify(board)};
  }

  // The existing counter checks edges when filling a hole. Check fixed
  // facts first, including complete units and edges with no empty endpoint.
  // No completion is returned, and this veto never supplies proof support.
  function consistent({state,edges}){
    const clues=new Map();
    for(let r=0;r<6;r++){
      const row=state[r],column=state.map(line=>line[r]);
      for(const unit of [row,column]){
        if(!legal.some(w=>unit.every((x,i)=>x===-1||x===w[i])))return false;
      }
      row.forEach((v,c)=>{if(bit(v))clues.set(r*6+c,v);});
    }
    for(const [r,c,d,s] of edges){
      const a=state[r][c],b=d==='r'?state[r][c+1]:state[r+1][c];
      if(bit(a)&&bit(b)&&(a===b)!==(s==='='))return false;
    }
    return Oracle.countTangoSolutions(clues,edges,1)===1;
  }

  function visible({board,printed},p){
    if(p.kind==='cell')return cell(p.cell)&&bit(p.value)&&at(board,p.cell)===p.value;
    return p.kind==='relation'&&p.explicit===true&&cell(p.a)&&cell(p.b)&&bit(p.parity)&&
      printed.get(edgeKey(p.a,p.b))===p.parity;
  }
  // Reconstruct a simple path in order, including any cross-axis detour.
  function pathSign(links,from,to){
    let cursor=from,flips=0;
    const seen=new Set([String(from)]);
    for(const link of links){
      if(link.kind!=='relation')return null;
      cursor=same(cursor,link.a)?link.b:same(cursor,link.b)?link.a:null;
      if(!cursor||seen.has(String(cursor)))return null;
      seen.add(String(cursor));
      flips+=link.parity;
    }
    return same(cursor,to)?flips%2:null;
  }
  function entails(snapshot,m){
    if(!m.premises.length||!m.conclusions.length||!m.premises.every(p=>visible(snapshot,p)))return false;
    const chain=m.context.find(c=>c.kind==='chain');
    let facts=m.premises;
    if(chain){
      const anchor=facts[0].kind==='cell'?facts[0]:null;
      const sign=pathSign(anchor?facts.slice(1):facts,chain.from,chain.to);
      if(sign===null)return false;
      if(m.patternId==='TANGO-P014'){
        return anchor&&same(anchor.cell,chain.from)&&m.conclusions.every(c=>
          c.kind==='value'&&same(c.cell,chain.to)&&c.value===(anchor.value^sign));
      }
      facts=[{kind:'relation',a:chain.from,b:chain.to,parity:sign}];
      if(m.patternId==='TANGO-P017')return m.conclusions.every(c=>c.kind==='relation'&&
        same(c.a,chain.from)&&same(c.b,chain.to)&&c.parity===sign);
      if(m.patternId!=='TANGO-P009'||sign!==0)return false;
    }
    // Replay only the listed support. Other visible clues cannot rescue it.
    return lineEntails(m.context[0],facts,m.conclusions);
  }
  function lineEntails(unit,facts,results){
    const axis=unit.kind==='row'?0:1;
    function holds(w,f){
      const read=c=>c[axis]===unit.id?w[c[1-axis]]:undefined;
      if(f.kind==='cell'||f.kind==='value')return read(f.cell)===f.value;
      const a=read(f.a),b=read(f.b);
      return bit(a)&&bit(b)&&Number(a!==b)===f.parity;
    }
    const models=legal.filter(w=>facts.every(f=>holds(w,f)));
    return models.length>0&&models.every(w=>results.every(c=>holds(w,c)));
  }

  // Compare against freshly generated metadata, including provenance and focus.
  // Never use a caller-supplied recognitionInstanceId as proof.
  function equalData(a,b){
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equalData(a[k],b[k]));
  }
  // Post-replay only. Prove implications from public supports, without the
  // global consistency oracle. No authority to select or apply a move.
  function forReplay(input,target,value){
    const s=snapshot(input);
    if(!s||!cell(target)||at(s.board,target)!==-1||!bit(value))throw Error('invalid replay request');
    return Recognizer.recognize(s.board).filter(m=>
      m.conclusions.some(c=>c.kind==='value'&&same(c.cell,target)&&c.value===value)&&entails(s,m));
  }
  function verify(input,candidate){
    try{
      const s=snapshot(input);
      if(!s||!consistent(s.board))return false;
      const m=Recognizer.recognize(s.board).find(x=>equalData(x,candidate));
      return !!m&&!!entails(s,m);
    }catch{return false;}
  }
  function exact(plan,c){
    return c.type==='VALUE'&&cell(c.cell)&&same(plan.target,c.cell)&&c.value===plan.value;
  }
  function engineFact(p,type){
    if(type==='VALUE'&&cell(p.cell)&&bit(p.value))return {kind:'cell',cell:p.cell,value:p.value};
    if(type!=='RELATION'||!cell(p.a)||!cell(p.b)||same(p.a,p.b))return null;
    const parity=['SAME','OPPOSITE'].indexOf(p.relation);
    if(!bit(parity)||(p.parity!==undefined&&p.parity!==parity))return null;
    return {kind:'relation',a:p.a,b:p.b,parity,explicit:p.explicit===true};
  }
  function equivalent(a,b){
    if(a.kind!==b.kind)return false;
    if(a.kind==='cell')return same(a.cell,b.cell)&&a.value===b.value;
    return a.parity===b.parity&&((same(a.a,b.a)&&same(a.b,b.b))||(same(a.b,b.a)&&same(a.a,b.b)));
  }
  // Independently replay local causal steps. Unknown proof forms, branches,
  // unresolved dependencies and unrelated padding cannot earn a benefit.
  function classic(s,plan,pairOnly=false){
    const d=plan.deduction,trace=plan.proofChain;
    if(plan.status!=='move'||!cell(plan.target)||!bit(plan.value)||at(s.board,plan.target)!==-1||
       !Array.isArray(trace)||!trace.length||!equalData(trace[trace.length-1],d)||
       !d.conclusions.some(c=>exact(plan,c)))return false;
    const proved=new Map(),used=new Set();
    for(const step of trace){
      if(!step.id||proved.has(step.id)||!step.premises.length||!step.conclusions.length)return false;
      const facts=[],deps=new Set();
      for(const p of step.premises){
        const fact=engineFact(p,p.kind);
        if(!fact||p.hypothesis||!Array.isArray(p.dependencies))return false;
        if(!p.dependencies.length){
          if(!visible(s,fact))return false;
          if(fact.kind==='cell'&&!['given','board'].includes(p.source))return false;
        }else{
          if(fact.explicit||p.dependencies.length!==1)return false;
          const [id]=p.dependencies;
          if(!pairOnly||step!==trace[1]||p!==step.premises[1]){if(!proved.get(id)?.some(c=>equivalent(c,fact)))return false;}
          deps.add(id);
          used.add(id);
        }
        facts.push(fact);
      }
      if(!Array.isArray(step.dependencies)||step.dependencies.length!==deps.size||
         new Set(step.dependencies).size!==deps.size||!step.dependencies.every(id=>deps.has(id)))return false;
      const results=step.conclusions.map(c=>engineFact(c,c.type));
      if(results.some(c=>!c))return false;
      const points=[...facts,...results].flatMap(p=>p.kind==='cell'?[p.cell]:[p.a,p.b]);
      const axis=[0,1].find(i=>points.every(c=>c[i]===points[0][i]));
      if(axis===undefined||!lineEntails({kind:axis===0?'row':'column',id:points[0][axis]},facts,results))return false;
      proved.set(step.id,results);
    }
    return used.size===trace.length-1;
  }
  function benefit(plan,candidate){
    const display=plan.displayProof;
    if(!display)return plan.proofChain.length>1?'fewer-steps':null;
    if(!cell(display.target)||!same(display.target,plan.target)||display.value!==plan.value||
       !Array.isArray(display.displayDeductions)||!display.displayDeductions.length)return null;
    if(display.displayDeductions.length>1&&plan.proofChain.length>1)return 'fewer-steps';
    // A compact classic display may still rely on a non-printed relation.
    // Prefer all-visible support only without increasing the premise count.
    const step=display.displayDeductions[0];
    if(equalData(step,plan.deduction)&&candidate.premises.length<=step.premises.length&&
       step.premises.some(p=>p.kind==='RELATION'&&!p.explicit&&p.dependencies.length))
      return 'printed-support';
    return null;
  }
  function fingerprint(plan){
    return JSON.stringify([plan.status,plan.target,plan.value,plan.deduction,plan.proofChain,
      plan.displayProof,plan.displayDeduction]);
  }
  // Trust boundary: an already selected, engine-owned plan. Retain the
  // original proof and never accept a replacement plan during review.
  function check(input,plan,epoch,pairOnly){
    try{
      const s=snapshot(input);
      if(!s||!Number.isSafeInteger(epoch)||epoch<0||(pairOnly&&!canonicalPair(s,plan))||!classic(s,plan,pairOnly)||!consistent(s.board))return null;
      const stamp=pairOnly?JSON.stringify(plan):fingerprint(plan);
      const candidates=Recognizer.recognize(s.board);
      function review(current,currentEpoch,candidate){
        try{
          if(currentEpoch!==epoch||snapshot(current)?.key!==s.key||
             (pairOnly?JSON.stringify(plan):fingerprint(plan))!==stamp)return null;
          const fallback=reason=>Object.freeze({mode:'classic',plan,reason});
          if(!candidates.includes(candidate)||!entails(s,candidate))return fallback('invalid-support');
          const conclusion=candidate.conclusions.find(c=>c.kind==='value'&&
            same(c.cell,plan.target)&&c.value===plan.value);
          if(!conclusion)return fallback('different-move');
          const reason=benefit(plan,candidate);
          if(!reason)return fallback('no-benefit');
          return Object.freeze({mode:'pattern',plan,candidate,conclusion,reason});
        }catch{return null;}
      }
      return Object.freeze({candidates,review});
    }catch{return null;}
  }
  // Restricted witness: four successive cells A × B, C = D. B is
  // visible and C,D empty. The triple forces B × C and B × D.
  // Rebuild the entire trace, not just the endpoints or a supplied ID.
  function canonicalPair(s,plan){
    const source=plan.deduction?.premises?.[0]?.cell,target=plan.target;
    if(!cell(source)||!cell(target))return false;
    const dr=(target[0]-source[0])/2,dc=(target[1]-source[1])/2;
    if(!(dr===1&&dc===0||dr===0&&dc===1))return false;
    const point=i=>[source[0]+i*dr,source[1]+i*dc];
    const a=point(0),b=point(1),c=point(2),d=point(3);
    const value=at(s.board,a);
    if(!cell(d)||!bit(value)||at(s.board,b)!==1-value||at(s.board,c)!==-1||
       at(s.board,d)!==-1||plan.value!==value||
       s.printed.get(edgeKey(a,b))!==1||s.printed.get(edgeKey(c,d))!==0)return false;
    const link=(a,b,parity)=>({a,b,parity,explicit:true,source:'explicit',deductionId:null,dependencies:[]});
    const rel=(a,b)=>({a,b,parity:0,relation:'SAME'});
    const result=b2=>({type:'RELATION',a:b,b:b2,parity:1,relation:'OPPOSITE',rank:1});
    const unit=dr?'column':'row',id=dr?c[1]:c[0];
    const signature='TRIPLE_CONSTRAINT|'+b+'|'+c+'=1;'+b+'|'+d+'=1';
    const first={schema:1,id:'D1',signature,rule:'TRIPLE_CONSTRAINT',ruleCost:1,rank:1,
      techniqueLevel:1,techniqueKey:'T1',premises:[{kind:'RELATION',a:c,b:d,relation:'SAME',rank:0,
        source:null,hypothesis:false,explicit:true,dependencies:[],path:[link(c,d,0)]}],
      dependencies:[],focusCells:[b,c,d],focusRelations:[rel(c,d)],
      focusUnits:[{family:unit,id,key:unit+':'+id}],conclusions:[result(c),result(d)],
      explanationData:{family:unit,id,window:[b,c,d],pair:[c,d],target:b,mode:'RELATION'},
      priority:10,clarity:8,automatic:false};
    const index=a[0]*6+a[1],factId='F'+s.board.state.flat().slice(0,index+1).filter(bit).length;
    const end='RELATION_PROPAGATION|'+c+'='+value;
    const last={schema:1,id:'candidate:'+end,signature:end,rule:'RELATION_PROPAGATION',ruleCost:0,
      rank:1,techniqueLevel:0,techniqueKey:'T0',premises:[
        {kind:'VALUE',factId,cell:a,value,rank:0,source:s.board.givens.includes(index)?'given':'board',hypothesis:false,dependencies:[]},
        {kind:'RELATION',a,b:c,relation:'SAME',rank:1,source:null,hypothesis:false,explicit:false,dependencies:['D1'],
          path:[link(a,b,1),{a:b,b:c,parity:1,explicit:false,source:'derived',deductionId:'D1',dependencies:['D1'],support:first}]}],
      dependencies:['D1'],focusCells:[a,c],focusRelations:[rel(a,c)],focusUnits:[],
      conclusions:[{type:'VALUE',cell:c,value,rank:1}],
      explanationData:{source:a,target:c,sourceValue:value,parity:0,relation:'SAME'},
      priority:0,clarity:5,automatic:true};
    const display=plan.displayProof;
    if([plan,display].some(obj=>['hypothesis','hypotheses','dependencies','assumption','path'].some(k=>Object.hasOwn(obj,k))))return false;
    return display?.kind==='cognitive-simpler-engine-proof'&&display.witness===null&&
      plan.humanSignature===c+':'+value+'|'+signature+'|'+display.kind+'|global'&&
      equalData(plan.proofChain,[first,last])&&equalData(plan.startingDeduction,{...first,id:'candidate:'+signature})&&
      equalData(plan.deduction,last)&&equalData(plan.displayDeduction,last)&&
      equalData(display.deduction,last)&&equalData(display.displayDeductions,[last])&&
      equalData(display.target,c)&&display.value===value;
  }
  function prepare(input,plan,epoch){return check(input,plan,epoch,false);}
  function preparePair(input,plan,epoch){return check(input,plan,epoch,true);}
  return Object.freeze({VERSION:1,forReplay,verify,prepare,preparePair});
});
