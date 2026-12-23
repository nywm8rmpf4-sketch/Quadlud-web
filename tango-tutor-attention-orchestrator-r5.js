/*
 * QUADLUD — Soleil/Lune Tutor attention orchestration R5
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Proprietary software. Copying, modification, redistribution or exploitation
 * without prior written authorization is prohibited.
 */
(function(root,factory){
  const api=factory(root);
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.QuadludTangoTutorAttentionOrchestratorR5=api;
  if(typeof document!=='undefined')api.install();
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
'use strict';

const VERSION=4;
const TOKEN='3.1.9-hf3.9-r5.4';
let previousGenerate=null;

function copy(value){return value==null?value:JSON.parse(JSON.stringify(value))}
function cellKey(cell){return Array.isArray(cell)&&cell.length>=2?`${Number(cell[0])}:${Number(cell[1])}`:''}
function fallbackSnapshot(work){return {state:copy(work?.state||[]),tangoDerivedRelations:copy(work?.tangoDerivedRelations||[])}}
function snapshot(work){try{return typeof walkthroughSnapshot==='function'?copy(walkthroughSnapshot(work)):fallbackSnapshot(work)}catch(_){return fallbackSnapshot(work)}}
function currentTutor(){try{return typeof walkthroughSession!=='undefined'?walkthroughSession:null}catch(_){return null}}
function planner(){const p=root.QuadludTangoPlayedMovePlanner;return p&&typeof p.sessionFromPublicBoard==='function'?p:null}
function runtime(){const r=root.QuadludTangoPlayedMoveRuntime;return r&&typeof r.selectDisplayProof==='function'?r:null}
function human(){const h=root.QuadludTangoHumanPedagogyR4;return h&&typeof h.proofStagesForDeduction==='function'?h:null}
function presenter(){try{return typeof tangoReasoningPresenter==='function'?tangoReasoningPresenter():null}catch(_){return null}}
function complete(){try{return typeof walkthroughComplete==='function'&&walkthroughComplete()}catch(_){return false}}
function firstValueTarget(d){const c=(d?.conclusions||[]).find(x=>x?.type==='VALUE'&&Array.isArray(x.cell));return c?c.cell.slice():null}
function isR5Continuation(plan){return !!(plan?.status==='move'&&plan?.recentDependencyContinuation===true&&plan?.localAttentionContinuation===true&&Array.isArray(plan?.target))}
function isPendingConclusionContinuation(plan){return !!(plan?.status==='move'&&plan?.pendingConclusionContinuation===true&&Array.isArray(plan?.target))}
function publicPuzzleFor(session){return {n:session.work?.n||session.base?.n||6,state:copy(session.work.state),edges:copy(session.work?.edges||session.base?.edges||[])}}

function pendingConclusionContinuation(session){
  const P=planner(),A=P?._attentionTest;
  if(!P||!session?.work?.state||!A||typeof A.tutorRecentContext!=='function'||typeof A.contextualDirectPlan!=='function')return null;
  try{
    const context=A.tutorRecentContext();
    if(!Array.isArray(context?.pendingConclusions)||!context.pendingConclusions.length)return null;
    const engine=P.sessionFromPublicBoard(publicPuzzleFor(session),session.work.state),plan=A.contextualDirectPlan(engine,session.base?.diff,{},context);
    return isPendingConclusionContinuation(plan)?{engine,plan,kind:'pending-conclusion'}:null
  }catch(_){return null}
}

function needsDependencyProbe(context,localContext){
  if(!localContext?.localExpansionApplied)return false;
  const recent=new Set((context?.recentCells||[]).map(cellKey).filter(Boolean));
  return (context?.recentActionCells||[]).some(cell=>{const key=cellKey(cell);return !!key&&!recent.has(key)})
}

function dependencyProbeContext(session,P){
  const A=P?._attentionTest;if(!A||typeof A.tutorRecentContext!=='function'||typeof A.expandContextAlongAxis!=='function'||typeof A.contextualDependencyPlan!=='function')return null;
  try{
    const context=A.tutorRecentContext(),localContext=A.expandContextAlongAxis(context,session?.work?.state,A.LOCAL_AXIS_RADIUS);
    return needsDependencyProbe(context,localContext)?{A,context,localContext}:null
  }catch(_){return null}
}

function contextualContinuation(session){
  const P=planner();if(!P||!session?.work?.state)return null;
  const probe=dependencyProbeContext(session,P);if(!probe)return null;
  try{
    const engine=P.sessionFromPublicBoard(publicPuzzleFor(session),session.work.state),plan=probe.A.contextualDependencyPlan(engine,session.base?.diff,{},probe.context,probe.localContext);
    return isR5Continuation(plan)?{engine,plan,kind:'dependency'}:null
  }catch(_){return null}
}

function materializeContinuation(session,engine,rawPlan){
  const R=runtime(),H=human(),P=presenter();if(!R||!H||!P)return false;
  const displayProof=R.selectDisplayProof(engine,rawPlan),displayDeduction=displayProof?.deduction||rawPlan?.deduction;
  if(!displayDeduction)return false;
  const plan={...copy(rawPlan),displayProof:copy(displayProof),displayDeduction:copy(displayDeduction)};
  const stages=H.proofStagesForDeduction(displayDeduction,P);if(!Array.isArray(stages)||!stages.length)return false;
  const [r,c]=plan.target||[],value=plan.value;
  if(!Number.isInteger(r)||!Number.isInteger(c)||(value!==0&&value!==1)||session.work?.state?.[r]?.[c]!==-1)return false;

  const pendingContinuation=plan.pendingConclusionContinuation===true;
  const dependencyContinuation=!pendingContinuation&&plan.recentDependencyContinuation===true&&plan.localAttentionContinuation===true;
  const beforeSnapshot=snapshot(session.work);
  session.work.state[r][c]=value;session.work.tangoDerivedRelations=[];session.tangoLogic=null;
  const finalSnapshot=snapshot(session.work);
  stages.forEach((stage,index)=>{
    const last=index===stages.length-1,presentation=stage.presentation||P.presentation(stage.deduction),reasoning=P.legacyReasoning(stage.deduction),stageTarget=last?[r,c]:(firstValueTarget(stage.deduction)||[r,c]);
    const info={
      rule:presentation?.rule||displayDeduction.rule,
      technique:presentation?.technique,
      rank:presentation?.rank??displayDeduction.rank,
      techniqueLevel:presentation?.techniqueLevel??displayDeduction.techniqueLevel,
      target:[r,c],
      presentation,
      deduction:reasoning,
      where:presentation?.explanation?.where||'',
      why:presentation?.explanation?.why||'',
      move:last?(presentation?.explanation?.move||P.conclusionText(displayDeduction)):'',
      automatic:[],
      pedagogyStageKind:stage.kind,
      metrics:{
        plannerStatus:'move',selectionStatus:plan.selectionStatus||null,candidateCount:Number(plan.candidateCount)||0,
        humanCandidateCount:Number(plan.humanCandidateCount)||0,humanGlobalSelection:false,frontierComplete:plan.frontierComplete!==false,
        humanProofPolicy:H.POLICY||displayProof?.policy||null,humanProofKind:displayProof?.kind||'engine-proof',
        humanProofCostVector:Array.isArray(displayProof?.costVector)?displayProof.costVector.slice():null,
        humanProofTraceCollapsed:!!displayProof?.traceCollapsed,
        pendingConclusionContinuation,
        localAttentionContinuation:dependencyContinuation,
        recentDependencyContinuation:dependencyContinuation,
        localAttentionAxis:copy(plan.localAttentionAxis||null),recentActionCells:copy(plan.recentActionCells||[])
      },
      beforeSnapshot:copy(beforeSnapshot)
    };
    info.proofTarget=stageTarget;info.snapshot=copy(last?finalSnapshot:beforeSnapshot);session.moves.push(info)
  });
  session.tangoTutorStatus='human-progressive-move';session.tangoTutorSelectionStatus=plan.selectionStatus||null;
  if(complete()){session.done=true;session.total=session.moves.length}
  return true
}

// One unconsumed sibling of an atomic, public R8 quota. Never persisted.
const quotaTail=new WeakMap();
function quotaIdentity(s,m){
  return JSON.stringify([root.document?.documentElement?.lang,s.base.diff,s.base.n,s.base.edges,s.initial,s.work.n,s.work.edges,snapshot(s.work),
    m.rule,m.technique,m.target,m.deduction,m.presentation.proofDetails,m.presentation.action,m.presentation.focus,m.beforeSnapshot,m.snapshot,m.metrics,m.pedagogyStageKind]);
}
function rememberQuota(s,start){
  if(s.moves.length!==start+1)return;
  const m=s.moves[start];
  if(m?.rule!=='BALANCE_QUOTA'||m.metrics?.tutorPlannerMode!=='precomputed-guarded'||
     m.pedagogyStageKind!=='action'||m.deduction?.conclusions?.length!==2)return;
  const d=m.presentation?.proofDetails?.primary,P=presenter();
  if(!d||!P?.advancedExplanation||!m.presentation.explanation)return;
  const why=P.advancedExplanation(d);
  if(!why||!why.includes(P.conclusionText(d)))return;
  m.why=m.presentation.explanation.why=why;
  quotaTail.set(s,{work:s.work,base:s.base,plan:s.moves,start,key:quotaIdentity(s,m)});
}
function takeQuota(s){
  const t=quotaTail.get(s);quotaTail.delete(s);
  if(!t||s.work!==t.work||s.base!==t.base||s.moves!==t.plan||s.moves.length!==t.start+1||
     s.index!==s.moves.length||quotaIdentity(s,s.moves[t.start])!==t.key)return null;
  const m=s.moves[t.start],d=m.presentation.proofDetails.primary,x=d.explanationData;
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(d.rule!=='BALANCE_QUOTA'||m.rule!==d.rule||x.reason!=='QUOTA_REACHED'||x.quota!==3||
     !['row','column'].includes(x.family)||!Number.isInteger(x.id)||x.id<0||x.id>=6||
     !eq(d.premises,m.deduction.premises)||!eq(d.conclusions,m.deduction.conclusions)||
     !eq(d.conclusions,m.presentation.action.conclusions)||!eq(d,m.presentation.proofDetails.final)||
     m.automatic.length||d.dependencies.length||m.presentation.proofDetails.supports.length)return null;
  const [a,b]=d.conclusions,v=a.value,parent=m.beforeSnapshot.state;
  if(!eq(m.target,a.cell)||![0,1].includes(v)||x.forcedValue!==v||b.value!==v||
     a.type!=='VALUE'||b.type!=='VALUE'||parent.length!==6||parent.some(row=>row.length!==6))return null;
  const cells=Array.from({length:6},(_,i)=>x.family==='row'?[x.id,i]:[i,x.id]);
  const matching=value=>cells.filter(([r,c])=>parent[r][c]===value);
  const fixed=matching(1-v);
  if(fixed.length!==3||matching(v).length!==1||!eq(matching(-1),[a.cell,b.cell])||
     !eq(x.remaining,[a.cell,b.cell])||x.sunCount!==matching(1).length||x.moonCount!==matching(0).length||
     !eq(fixed,d.premises.map(p=>p.cell))||d.premises.some(p=>p.kind!=='VALUE'||p.value!==1-v||
       p.source!=='board'||p.hypothesis!==false||p.dependencies.length))return null;
  const expected=copy(parent);expected[a.cell[0]][a.cell[1]]=v;
  if(!eq(expected,s.work.state)||!eq(m.snapshot,snapshot(s.work))||
     !eq(planner()?._attentionTest.tutorRecentContext().pendingConclusions,[{cell:b.cell,value:v}]))return null;
  const P=presenter(),why=P.advancedExplanation(d),move=P.conclusionText({conclusions:[b]});
  if(!why||!move)return null;
  const presentation=copy(m.presentation);
  presentation.explanation={...presentation.explanation,why,move};
  presentation.action.conclusions=[copy(b)];
  return {rule:d.rule,technique:m.technique,rank:m.rank,techniqueLevel:m.techniqueLevel,
    target:b.cell.slice(),proofTarget:b.cell.slice(),presentation,deduction:copy(m.deduction),
    where:presentation.explanation.where,why,move,automatic:[],pedagogyStageKind:'action',
    metrics:{...m.metrics,selectionStatus:'pending-quota',pendingConclusionContinuation:true,
      candidateCount:0,humanCandidateCount:0,humanGlobalSelection:false},beforeSnapshot:snapshot(s.work)};
}
function continueQuota(s){
  let entry;
  try{entry=takeQuota(s)}catch(_){return false}
  if(!entry)return false;
  const [r,c]=entry.target;
  s.work.state[r][c]=entry.presentation.action.conclusions[0].value;
  s.tangoLogic=null;entry.snapshot=snapshot(s.work);s.moves.push(entry);
  s.tangoTutorSelectionStatus=entry.metrics.selectionStatus;
  if(complete()){s.done=true;s.total=s.moves.length}
  return true
}

function install(){
  const current=root.walkthroughGenerateTangoNext;if(typeof current!=='function')return false;
  if(current.__quadludTutorAttentionOrchestratorR5===true)return true;
  previousGenerate=current;
  const wrapped=function(...args){
    const session=currentTutor();if(!session||session.base?.game!=='tango'||session.done||session.stalled)return previousGenerate(...args);
    if(continueQuota(session))return true;
    const start=session.moves.length;
    const selected=pendingConclusionContinuation(session)||contextualContinuation(session);
    if(selected&&materializeContinuation(session,selected.engine,selected.plan))return true;
    const ok=previousGenerate(...args);
    if(ok)rememberQuota(session,start);
    return ok
  };
  wrapped.__quadludTutorAttentionOrchestratorR5=true;wrapped.__quadludPrevious=current;root.walkthroughGenerateTangoNext=wrapped;return true
}

return Object.freeze({VERSION,TOKEN,install,isR5Continuation,isPendingConclusionContinuation,pendingConclusionContinuation,needsDependencyProbe,dependencyProbeContext,contextualContinuation,materializeContinuation,_test:Object.freeze({snapshot,fallbackSnapshot,firstValueTarget,isR5Continuation,isPendingConclusionContinuation,pendingConclusionContinuation,needsDependencyProbe,dependencyProbeContext})});
});
