/* QUADLUD — Copyright © 2026 Serge Benoliel. All rights reserved. */
(function(root){
  'use strict';
  let active=null,serial=0;
  const now=()=>WebPlatform.clock.nowMs();
  const version=1;
  function cancel(){
    if(!active)return;
    const t=active;active=null;
    clearTimeout(t.timer);t.worker.terminate();
  }
  function boardOf(session,parent){
    const b=tangoLogicBoard(session,parent.snapshot.state,parent.snapshot.tangoDerivedRelations||[]);
    return {...b,givens:[...b.givens]};
  }
  function unaided(s){
    return !s.hintUsed&&!s.walkthroughUsed&&!s.masteryPendingAid&&!s.hintFlow&&
      !s.exploration?.active&&!s.training&&!s.learning&&!s.challenge&&!s.daily&&!s.completed&&!s.statsClosed;
  }
  function exact(d,r,c,value){
    return d?.premises?.length&&d.conclusions?.some(x=>x.type==='VALUE'&&
      x.cell?.[0]===r&&x.cell[1]===c&&x.value===value);
  }
  // A repeated gesture can have a new verdict. The historical assessment stays put.
  // Never grant a permission or issue mastery on this read.
  function read(n,s=current,h=s?.moveHistory){
    const x=n?.placement;
    if(!x)return n?.justification;
    const {row:r,column:c,value:v}=x;
    const unknown=reason=>({schema:1,status:'unknown',source:'visible-state',logicalStatus:'unknown',
      at:x.at,target:[r,c],detail:{reason}});
    if(x.status==='unknown')return unknown(x.reason);
    if(x.status!=='justified'||!s||s.moveHistory!==h||h?.schema!==1||h.nodes?.[n.id]!==n||x.version!==version||
       !x.attempt||s.attemptId!==x.attempt||n.error||n.parent!=='h0'||x.child!==n.id||
       n.action?.type!=='SET_SYMBOL'||n.action.game!=='tango'||x.actionAt!==n.action.at||
       n.action.changes?.length!==1)return unknown('unbound');
    const p=h.nodes.h0,ch=n.action.changes[0],j=x.proof||n.justification;
    if(!p?.children?.includes(n.id)||ch.row!==r||ch.column!==c||ch.from!==-1||ch.to!==v||
       p.snapshot.state[r]?.[c]!==-1||n.snapshot.state[r]?.[c]!==v||
       x.end!==historySnapshotKey(n.snapshot)||x.key!==JSON.stringify(boardOf(s,p))||
       j?.source!=='visible-state'||j.status!==x.status||j.target?.[0]!==r||j.target[1]!==c||
       (x.proof&&j.at!==x.at)||(j.status==='justified'&&!exact(j.detail?.deduction,r,c,v)))
      return unknown('unbound');
    return {...j,at:x.at};
  }
  function start(rec,beforeKey){
    cancel();
    const s=current,h=s.moveHistory,{node:n,parent:p,normalized:a}=rec;
    if(s.game!=='tango'||!unaided(s)||typeof s.attemptId!=='string'||!s.attemptId||
       n.error||p.id!=='h0'||p.parent!==null||p.action.type!=='START'||a.game!=='tango'||
       a.type!=='SET_SYMBOL'||a.changes?.length!==1||root.QuadludShownR4?.assisted(s,a))return false;
    const ch=a.changes[0],r=ch.row,c=ch.column;
    if(ch.from!==-1||![0,1].includes(ch.to)||p.snapshot.state[r][c]!==-1||
       beforeKey!==historySnapshotKey(p.snapshot))return false;
    const board=boardOf(s,p),expected=cloneGrid(board.state);
    expected[r][c]=ch.to;
    if(JSON.stringify(expected)!==JSON.stringify(n.snapshot.state))return false;
    const key=JSON.stringify(board),end=historySnapshotKey(n.snapshot),delta=JSON.stringify(ch);
    const revision=++serial,attempt=s.attemptId,started=performance.now(),t={node:n};
    const entry=(status,reason,at)=>({version,revision,attempt,child:n.id,actionAt:a.at,
      row:r,column:c,value:ch.to,status,reason,at});
    // Pending exists only while this exact task is alive. A cold read is conservative.
    n.placement=entry('unknown','interrupted',now());
    function matches(){
      return current===s&&s.attemptId===attempt&&s.moveHistory===h&&h.cursor===n.id&&
        h.nodes[n.id]===n&&n.action===a&&JSON.stringify(a.changes)==='['+delta+']'&&
        n.parent===p.id&&h.nodes[p.id]===p&&p.children.includes(n.id)&&
        historySnapshotKey(p.snapshot)===beforeKey&&JSON.stringify(boardOf(s,p))===key&&
        historySnapshotKey(n.snapshot)===end&&historySnapshotKey()===end;
    }
    function finish(reason,proof){
      if(active!==t)return;
      cancel();
      if(!matches())return;
      let result;
      try{
        if(proof?.status==='proven'&&exact(proof.deduction,r,c,ch.to)){
          const adapter=QuadludTangoPedagogy.createAdapter({runtime:{
            tangoLogicSession:()=>({proveAction:()=>proof}),proofResult,tangoReasoningPresenter
          }});
          const x=adapter.justifyMove({change:ch});
          if(x.status==='justified'&&exact(x.detail?.deduction,r,c,ch.to))result=x;
        }
      }catch(_){reason='presentation-error'}
      if(!result){
        result=proofResult('unknown',null,null,[r,c],{reason});
        result.logicalStatus='unknown';
      }
      let x=entry(result.status,result.status==='justified'?'proof':reason,result.at);
      if(result.status==='justified'){
        x.key=key;x.end=end;
        if(n.justification&&JSON.stringify(n.justification.detail)!==JSON.stringify(result.detail)){
          if(new TextEncoder().encode(JSON.stringify(result)).length<=8192)x.proof=result;
          else x=entry('unknown','proof-size',result.at);
        }
      }
      n.placement=x;
      if(!n.justification){
        applyAuditResult(n,result);
        if(!rec.existing&&result.status==='justified'&&result.technique&&unaided(s))
          masteryRecognizePlayerMove(beforeKey,a,null,result);
      }else syncReasoningAuditFromHistory();
      saveCurrent();
      if(x.status==='justified'&&unaided(s))root.QuadludCoachSession?.transition('placement',n,started);
    }
    try{
      t.worker=new Worker('./tango-placement-worker.js?v=3.2.1-l1-placement2',{name:'tango-placement'});
      t.worker.onmessage=({data})=>{
        if(data?.revision!==revision)return;
        if(data.version!==version||JSON.stringify(data.change)!==delta)return finish('invalid-response');
        finish(data.proof?.budgetHit?'hypothesis-budget':'unresolved',data.proof);
      };
      t.worker.onerror=t.worker.onmessageerror=()=>finish('worker-error');
      t.worker.postMessage({version,revision,board,change:ch});
      active=t;t.timer=setTimeout(()=>finish('timeout'),15000);
    }catch(_){
      t.worker?.terminate();n.placement=entry('unknown','dispatch-error',now());
      if(!n.justification)applyAuditResult(n,read(n,s,h));
    }
    return true;
  }
  root.QuadludTangoPlacement=Object.freeze({start,cancel,read,pending:n=>!!active&&active.node===n});
})(globalThis);
