/* QUADLUD — isolated Soleil-Lune Coach plan cache (B1).
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.QuadludTangoCoachPlanCache=api;
})(globalThis,function(){
  'use strict';
  const VERSION=1;
  const index=i=>Number.isInteger(i)&&i>=0&&i<6;
  const bit=x=>x===0||x===1;
  const id=x=>typeof x==='string'&&x.trim().length>0;
  function freeze(data){
    if(data&&typeof data==='object'&&!Object.isFrozen(data)){
      Object.freeze(data);
      for(const child of Object.values(data))freeze(child);
    }
    return data;
  }
  // Build a detached public payload. Never serialize the source session.
  function snapshot(input,preserveEdgeOrder){
    const {sessionId,puzzleId,diff,runtimeVersion,policyVersion,board}=input;
    if(![sessionId,puzzleId,runtimeVersion,policyVersion].every(id)||
       !['easy','medium','hard','expert'].includes(diff)||board.n!==6||
       !Array.isArray(board.state)||board.state.length!==6||!Array.isArray(board.edges))return null;
    // No externally asserted relation without a verified provenance contract.
    const derived=board.derivedRelations;
    if(derived!==undefined&&(!Array.isArray(derived)||derived.length))return null;
    const state=[];
    for(const row of board.state){
      if(!Array.isArray(row)||row.length!==6)return null;
      const values=[...row];
      if(values.some(x=>x!==-1&&!bit(x)))return null;
      state.push(values);
    }
    if(!Array.isArray(board.givens)&&!(board.givens instanceof Set))return null;
    const givens=[...new Set(board.givens)].sort((a,b)=>a-b);
    if(givens.some(i=>!Number.isInteger(i)||i<0||i>=36||state[Math.floor(i/6)][i%6]===-1))return null;
    const byPosition=new Map(),ordered=[];
    for(const edge of board.edges){
      if(!Array.isArray(edge)||edge.length!==4)return null;
      const [r,c,d,sign]=edge;
      if(!index(r)||!index(c)||!['r','d'].includes(d)||!['=','×'].includes(sign)||
         (d==='r'?c:r)===5)return null;
      const position=r+','+c+','+d;
      if(byPosition.has(position)&&byPosition.get(position)[3]!==sign)return null;
      const record=[r,c,d,sign];
      byPosition.set(position,record);
      if(preserveEdgeOrder)ordered.push(record);
    }
    // Equal-length relation paths are resolved in insertion order by TangoLogic.
    const edges=preserveEdgeOrder?ordered:[...byPosition.values()].sort();
    const payload=freeze({schema:VERSION,sessionId,puzzleId,diff,runtimeVersion,policyVersion,
      board:{n:6,state,givens,edges}});
    return {key:JSON.stringify(payload),payload};
  }
  function publicState(input,preserveEdgeOrder){
    try{return snapshot(input,preserveEdgeOrder);}catch{return null;}
  }
  // Correlation and shape checks only. B2 must establish planner parity;
  // B3 must still run the normal user-error gates before serving advice.
  function validReply(reply,request){
    if(!reply||reply.key!==request.key||reply.epoch!==request.epoch)return false;
    const p=reply.plan;
    if(p?.status!=='move'||!Array.isArray(p.target)||p.target.length!==2||
       !index(p.target[0])||!index(p.target[1])||!bit(p.value)||
       request.payload.board.state[p.target[0]][p.target[1]]!==-1||
       !Array.isArray(p.proofChain)||!p.proofChain.length||!id(p.deduction?.signature))return false;
    const display=p.displayProof;
    if(display&&(!Array.isArray(display.target)||display.target.length!==2||
       display.target[0]!==p.target[0]||display.target[1]!==p.target[1]||display.value!==p.value))return false;
    const exact=c=>c?.type==='VALUE'&&c.value===p.value&&Array.isArray(c.cell)&&
      c.cell.length===2&&c.cell[0]===p.target[0]&&c.cell[1]===p.target[1];
    return Array.isArray(p.deduction.conclusions)&&p.deduction.conclusions.some(exact)&&
      p.proofChain.some(step=>step?.signature===p.deduction.signature&&
        Array.isArray(step.conclusions)&&step.conclusions.some(exact));
  }
  function create(compute,{preserveEdgeOrder=false}={}){
    if(typeof compute!=='function')throw new TypeError('Coach compute port required');
    let active=null,epoch=0;
    function replace(next){
      const previous=active;
      active=next;
      if(previous&&!previous.plan){
        previous.finish(false);
        previous.controller.abort();
      }
    }
    function invalidate(){
      ++epoch;
      replace(null);
    }
    function start(input){
      const state=publicState(input,preserveEdgeOrder);
      if(!state){invalidate();return null;}
      if(active?.request.key===state.key)return active.ticket;
      ++epoch;
      const request=Object.freeze({...state,epoch}),controller=new AbortController();
      let finish;
      const done=new Promise(resolve=>{finish=resolve;});
      // A ticket never transports the plan. Even after awaiting done, the
      // caller must present the current view and this exact generation.
      const ticket=Object.freeze({epoch,done});
      const slot={request,ticket,controller,finish,plan:null};
      replace(slot);
      function reject(){
        if(active===slot)active=null;
        finish(false);
      }
      Promise.resolve().then(async()=>{
        if(active!==slot)return;
        const reply=await compute(request,controller.signal);
        if(active!==slot)return;
        const detached=structuredClone(reply);
        if(!validReply(detached,request))return reject();
        const plan=freeze(detached.plan);
        if(active!==slot)return;
        slot.plan=plan;
        finish(true);
      }).catch(reject);
      return ticket;
    }
    function read(ticket,current){
      if(!active||active.ticket!==ticket||!active.plan)return null;
      const state=publicState(current,preserveEdgeOrder);
      return state&&active?.ticket===ticket&&state.key===active.request.key?active.plan:null;
    }
    return Object.freeze({start,read,invalidate});
  }
  return Object.freeze({VERSION,create});
});
