/*
 * QUADLUD — Soleil-Lune pedagogy lifecycle adapter
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Proprietary software. Copying, modification, redistribution or exploitation without prior written authorization is prohibited.
 */
(function(root,factory){const api=factory(root);if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.QuadludTangoPedagogy=api})(typeof globalThis!=='undefined'?globalThis:this,function(root){'use strict';
const RUNTIME_DEPENDENCIES=Object.freeze(["findTangoLogicalHint","findTangoRank1Hint","findTangoRank2Hint","hintT","proofResult","tangoCandidate","tangoErrorFromAction","tangoLogicSession","tangoReasoningPresenter","tangoVisibleErrors","trainingBuildTangoDirect","trainingSetTangoBase","walkthroughGenerateTangoNext"]);
const TUTOR_SYNC_BUDGET_MS=250;
function dependencyNames(){return RUNTIME_DEPENDENCIES}
const TRAINING_FIXTURES=Object.freeze({"T_CONTRADICTION_R1":{"game":"tango","diff":"medium","n":6,"sol":[[0,1,1,0,0,1],[0,1,1,0,1,0],[1,0,0,1,0,1],[1,0,1,1,0,0],[0,1,0,0,1,1],[1,0,0,1,1,0]],"givens":[3,4,7,8,21,22,31],"edges":[[2,1,"d","="],[1,1,"r","="],[4,0,"r","×"],[4,1,"r","×"],[1,0,"d","×"]],"state":[[-1,-1,-1,0,0,-1],[-1,1,1,-1,-1,-1],[-1,-1,-1,-1,-1,-1],[-1,-1,-1,1,0,-1],[-1,-1,-1,-1,-1,-1],[-1,0,-1,-1,-1,-1]],"generated":true,"unique":true,"completed":false,"tangoPendingCell":null},"T_CONTRADICTION_R2":{"game":"tango","diff":"hard","n":6,"sol":[[0,1,0,1,1,0],[0,1,1,0,0,1],[1,0,1,1,0,0],[0,1,0,0,1,1],[1,0,0,1,0,1],[1,0,1,0,1,0]],"givens":[1,4,5,6,7,8,9,10,13,16,17,18,19,22,29,30,31,32,33,35],"edges":[[3,2,"r","="],[2,0,"d","×"],[0,1,"d","="],[1,3,"r","="],[3,3,"r","×"],[4,1,"r","="],[1,1,"r","="]],"state":[[-1,1,-1,-1,1,0],[0,1,1,0,0,-1],[-1,0,-1,-1,0,0],[0,1,-1,-1,1,-1],[-1,-1,-1,-1,-1,1],[1,0,1,0,-1,0]],"generated":true,"unique":true,"completed":false,"tangoPendingCell":null}});
function trainingFixture(id){const value=TRAINING_FIXTURES[String(id||'')];return value==null?null:JSON.parse(JSON.stringify(value))}
// Consultation only. Never promote this observation to a placement verdict.
function directRootConflict(initial,played,_empty,context){
 const {action,givens,edges}=context||{};
 if(initial?.game!=='tango'||played?.game!=='tango'||action?.game!=='tango'||
    action.type!=='SET_SYMBOL'||action.changes?.length!==1||!Array.isArray(givens)||!Array.isArray(edges)||
    initial.tangoPendingCell!==null||initial.tangoDerivedRelations?.length!==0||played.tangoDerivedRelations?.length!==0)return null;
 const {row:r,column:c,from,to}=action.changes[0];
 const valid=x=>Number.isInteger(x)&&x>=0&&x<6;
 if(!valid(r)||!valid(c)||from!==-1||![0,1].includes(to)||action.target?.row!==r||action.target?.column!==c||
    JSON.stringify(played.tangoPendingCell)!==JSON.stringify(to===0?[r,c]:null))return null;
 const pos=r*6+c,root=initial.state;
 if(root?.length!==6||givens.includes(pos)||!root.every((line,i)=>line.length===6&&
    line.every((v,j)=>givens.includes(i*6+j)?v===0||v===1:v===-1)))return null;
 const expected=root.map(line=>line.slice());expected[r][c]=to;
 if(JSON.stringify(expected)!==JSON.stringify(played.state))return null;
 for(const [i,j,dir,sign] of edges){
  const y=i+Number(dir==='d'),x=j+Number(dir==='r');
  if(![i,j,y,x].every(valid)||!['r','d'].includes(dir)||!['=','×'].includes(sign))return null;
  const a=i*6+j,b=y*6+x,other=pos===a?b:pos===b?a:null;
  if(other===null||!givens.includes(other))continue;
  const same=expected[i][j]===expected[y][x];
  if(same===(sign==='='))continue;
  const label=(u,v)=>String.fromCharCode(65+u)+(v+1),left=label(i,j),right=label(y,x);
  const fr=same?(to===0?'deux lunes':'deux soleils'):'une lune et un soleil';
  const en=same?(to===0?'two moons':'two suns'):'a moon and a sun';
  return {game:'tango',source:'visible-state',cells:[[i,j],[y,x]],sign,given:other,delta:[r,c,from,to],
    returnDetail:{fr:`${left} et ${right} affichent ${fr}. Le lien ${sign} impose deux symboles ${same?'différents':'identiques'}.`,
      en:`${left} and ${right} show ${en}. The ${sign} link requires ${same?'different':'matching'} symbols.`}};
 }
 return null
}
function createAdapter(d={}){const common=d.common||{},runtime=d.runtime||{},services=Object.freeze({...common,...runtime,gameUi:d.gameUi}),need=n=>{let fn=services[n];if(typeof fn!=='function')throw new TypeError(`Tango pedagogy dependency missing: ${n}`);return fn},clone=x=>need('cloneGrid')(x),copy=x=>JSON.parse(JSON.stringify(x)),walkthroughSnapshot=c=>({state:clone(c.state),tangoDerivedRelations:copy(c.tangoDerivedRelations||[])});
 const walkthroughGeneratePlayedMove=s=>s?.privatePlan===true&&d.privateTutor.advance(s);
 return Object.freeze({
 audit:Object.freeze({directRootConflict}),
 visibleErrors:()=>need('tangoVisibleErrors')(),errorFromAction:a=>need('tangoErrorFromAction')(a),errorRuleTitle:e=>need('tr')('errorRule'),errorDetailedMessage:e=>{if(!e)return '';let L=need('lang')();if(L==='fr'){if(e.rule==='T_BALANCE_ROW')return `Cette ligne contient maintenant plus de trois symboles identiques, alors qu’elle doit contenir exactement 3 soleils et 3 lunes.`;if(e.rule==='T_BALANCE_COLUMN')return `Cette colonne contient maintenant plus de trois symboles identiques, alors qu’elle doit contenir exactement 3 soleils et 3 lunes.`;if(e.rule==='T_NO_THREE')return `Ce coup crée trois symboles identiques consécutifs, ce qui est interdit.`;if(e.rule==='T_RELATION_EQUAL')return `Les deux cases reliées par « = » doivent contenir le même symbole.`;if(e.rule==='T_RELATION_OPPOSITE')return `Les deux cases reliées par « × » doivent contenir des symboles différents.`}if(L==='en'){if(e.rule==='T_BALANCE_ROW')return `This row now contains more than three identical symbols; it must contain exactly 3 suns and 3 moons.`;if(e.rule==='T_BALANCE_COLUMN')return `This column now contains more than three identical symbols; it must contain exactly 3 suns and 3 moons.`;if(e.rule==='T_NO_THREE')return `This move creates three identical consecutive symbols, which is forbidden.`;if(e.rule==='T_RELATION_EQUAL')return `The two cells linked by “=” must contain the same symbol.`;if(e.rule==='T_RELATION_OPPOSITE')return `The two cells linked by “×” must contain different symbols.`}return need('tr')('errorConflict')},masteryActionEligible:()=>true,auditActionEligible:()=>true,auditAllowsNoPrimaryChange:()=>false,historyActionText:()=>'',genericHintFallbackAllowed:()=>true,auditNeutralValue:()=>-1,auditConstructiveValue:v=>v===0||v===1,
 auditMoveText:r=>`${(r.action?.value===1?(need('lang')()==='fr'?'soleil ☀':'sun ☀'):(need('lang')()==='fr'?'lune ☾':'moon ☾'))} · ${need('cellName')(r.target.row,r.target.column)}`,historyChangeText:ch=>`${(ch.to===1?(need('lang')()==='fr'?'soleil ☀':'sun ☀'):(need('lang')()==='fr'?'lune ☾':'moon ☾'))} · ${need('cellName')(ch.row,ch.column)}`,
 canAcceptHypothesis:()=>true,suppressUnjustifiedAfterComplete:()=>false,
 firstKnownLogicalMove:()=>{let t=need('tangoLogicSession')(),r=t.nextDeduction();return r.deduction?need('tangoReasoningPresenter')().legacyReasoning(r.deduction):null},
 justifyMove:({change})=>{let t=need('tangoLogicSession')(),p=t.proveAction([change.row,change.column],change.to);if(p.status==='proven'){let ded=p.deduction,presenter=need('tangoReasoningPresenter')(),view=ded?presenter.presentation(ded):null,x=need('proofResult')('justified',view?.technique??null,view?.rank??0,[change.row,change.column],{logicalStatus:'proven',deduction:ded?presenter.legacyReasoning(ded):null});x.logicalStatus='proven';return x}let x=need('proofResult')('unjustified',null,null,[change.row,change.column],{logicalStatus:p.status,contradiction:p.contradiction||null});x.logicalStatus=p.status;return x},
 explorationContradiction:()=>{let t=need('tangoLogicSession')(),w=t.diagnose();return w?{bad:true,kind:'logic',html:need('tangoReasoningPresenter')().contradictionText(w)}:null},
 masteryDirectHint:()=>need('findTangoLogicalHint')(),
 learningMoveText:h=>{let name=h.v===1?(need('lang')()==='fr'?'un soleil ☀':'a sun ☀'):(need('lang')()==='fr'?'une lune ☾':'a moon ☾');return need('lang')()==='fr'?`Place ${name} en ligne ${h.r+1}, colonne ${h.c+1}.`:`Place ${name} at row ${h.r+1}, column ${h.c+1}.`},
 applyLearningMove:h=>{let c=need('getCurrent')();c.state[h.r][h.c]=h.v;need('drawGameUi')();return true},trainingHintForTechnique:({rank})=>rank===0?need('findTangoLogicalHint')():rank===1?need('findTangoRank1Hint')():need('findTangoRank2Hint')(),
 trainingRandomProgress:({p})=>{let c=need('getCurrent')();c.state=Array.from({length:6},()=>Array(6).fill(-1));c.givens=new Set();for(let r=0;r<6;r++)for(let col=0;col<6;col++)if(Math.random()<p){c.state[r][col]=c.sol[r][col];c.givens.add(r*6+col)}},
 prepareTrainingBase:diff=>{let g=need('tangoCandidate')(diff);need('trainingSetTangoBase')(g,diff,true);need('getCurrent')().edges=g.edges},buildDirectTraining:(id,deadline)=>need('trainingBuildTangoDirect')(id,deadline),trainingTargetStillCorrect:h=>need('getCurrent')().state[h.r][h.c]===h.v,
 trainingCoachText:h=>{let name=h.v===1?(need('lang')()==='fr'?'un soleil ☀':'a sun ☀'):(need('lang')()==='fr'?'une lune ☾':'a moon ☾');return need('lang')()==='fr'?`Place ${name} en ligne ${h.r+1}, colonne ${h.c+1}.`:`Place ${name} at row ${h.r+1}, column ${h.c+1}.`},trainingRevealLabel:()=>need('tr')('cellRevealed'),applyTrainingMove:h=>{let c=need('getCurrent')();c.state[h.r][h.c]=h.v;need('drawGameUi')();return true},coachAction:h=>({type:h.v===1?'PLACE_SUN':'PLACE_MOON',value:h.v}),
 localizedHint:({target,rank,value})=>{let [r,c]=target,loc=`${need('tr')('rowLabel')} ${r+1}, ${need('tr')('columnLabel')} ${c+1}`,action=value===1?need('tr')('placeSun'):need('tr')('placeMoon');let reasons=[need('tr')('directReason'),need('tr')('rank1Reason'),need('tr')('rank2Reason'),need('tr')('rank3Reason')];return {move:`${action} — ${loc}.`,where:need('tr')('visibleOnly'),why:reasons[Math.max(0,Math.min(3,Number(rank)||0))]}},
 pieceName:v=>v===1?(need('lang')()==='fr'?'soleil ☀':'sun ☀'):(need('lang')()==='fr'?'lune ☾':'moon ☾'),coachLookText:({target})=>{let [r,c]=target;return `${need('tr')('rowLabel')} ${r+1} · ${need('tr')('columnLabel')} ${c+1}`},coachContextCells:()=>[],runCoachHint:()=>need('hintT')(),afterFinish:()=>{},
 walkthroughRootSnapshot:({historyRoot,puzzleSnapshot})=>historyRoot||puzzleSnapshot(),
 walkthroughVisibleClone:(c,root)=>c&&root?{game:c.game,diff:c.diff,n:6,state:clone(root.state||c.state),givens:new Set(c.givens||[]),edges:(c.edges||[]).map(x=>[...x]),tangoDerivedRelations:copy(root.tangoDerivedRelations||[]),tangoPendingCell:null,completed:false}:null,
 walkthroughSnapshot,walkthroughComplete:c=>c.state.every(row=>row.every(v=>v===0||v===1))&&!need('tangoLogicSession')(c,c.state,c.tangoDerivedRelations||[]).diagnose(),walkthroughGenerateNext:s=>walkthroughGeneratePlayedMove(s),
 walkthroughBoard:args=>need('gameUi')().walkthroughBoard(args),
 walkthroughContradictionText:x=>need('tangoReasoningPresenter')().contradictionText(x),walkthroughAfterRender:()=>{},walkthroughInitialize:s=>s?.privatePlan===true&&d.privateTutor.initialize(s)
 })}return Object.freeze({createAdapter,dependencyNames,trainingFixture})});
