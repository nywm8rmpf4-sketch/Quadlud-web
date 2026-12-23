/*
 * QUADLUD — Grille 6 pedagogy lifecycle adapter
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Proprietary software. Copying, modification, redistribution or exploitation without prior written authorization is prohibited.
 */
(function(root,factory){const api=factory(root);if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.QuadludSudokuPedagogy=api})(typeof globalThis!=='undefined'?globalThis:this,function(root){'use strict';
const RUNTIME_DEPENDENCIES=Object.freeze(["findSudokuRank1Hint","findSudokuRank2Hint","hintS","justifySudokuAt","sudokuCandidate","sudokuErrorFromAction","sudokuLogicSession","sudokuReasoningPresenter","sudokuUnitCells","sudokuVisibleErrors","trainingBuildSudokuDirect","trainingSetSudokuBase","trainingSudokuDirectHint","walkthroughGenerateSudokuNext"]);
function dependencyNames(){return RUNTIME_DEPENDENCIES}
const TRAINING_FIXTURES=Object.freeze({"S_CONTRADICTION_R1":{"game":"sudoku","diff":"medium","n":6,"sol":[[6,2,1,5,4,3],[5,4,3,6,2,1],[2,1,5,4,3,6],[4,3,6,2,1,5],[1,5,4,3,6,2],[3,6,2,1,5,4]],"empty":[2,3,4,5,6,7,11,13,16,18,20,21,28,29,30,31,33],"state":[[6,2,0,0,0,0],[0,0,3,6,2,0],[2,0,5,4,0,6],[0,3,0,0,1,5],[1,5,4,3,0,0],[0,0,2,0,5,4]],"sel":null,"generated":true,"unique":true,"completed":false},"S_CONTRADICTION_R2":{"game":"sudoku","diff":"hard","n":6,"sol":[[2,3,4,1,5,6],[5,6,1,4,2,3],[6,4,5,2,3,1],[3,1,2,5,6,4],[4,2,6,3,1,5],[1,5,3,6,4,2]],"empty":[1,3,4,5,6,8,9,11,13,15,16,19,20,21,22,25,26,27,28,30,34,35],"state":[[2,0,4,0,0,0],[0,6,0,0,2,0],[6,0,5,0,0,1],[3,0,0,0,0,4],[4,0,0,0,0,5],[0,5,3,6,0,0]],"sel":null,"generated":true,"unique":true,"completed":false}});
function trainingFixture(id){const value=TRAINING_FIXTURES[String(id||'')];return value==null?null:JSON.parse(JSON.stringify(value))}
function tutorRoot({historyRoot,puzzleSnapshot,fromCoach,empty}){

  // A missing, malformed or inconsistent root is not a license to
  // substitute the player's current position for the initial puzzle.
  const state=historyRoot?.state;
  if(historyRoot?.game!=='sudoku'||!Array.isArray(state)||state.length!==6||
      !empty||typeof empty.has!=='function')return null;
  const played=puzzleSnapshot()?.state;
  let blanks=0;
  for(let r=0;r<6;r++){
    if(!Array.isArray(state[r])||state[r].length!==6)return null;
    for(let c=0;c<6;c++){
      const v=state[r][c];
      if(!Number.isInteger(v)||v<0||v>6||empty.has(6*r+c)!==(v===0))return null;
      if(v===0)blanks++;else if(v!==played?.[r]?.[c])return null;
    }
  }
  return blanks===empty.size?historyRoot:null;
}
// Local witness from public digits only. A duplicate in a row is a
// contradiction of the played position, not a test against the solution.
function directRootConflict(initial,played,empty){
  if(!tutorRoot({historyRoot:initial,puzzleSnapshot:()=>played,empty})||
      played.game!=='sudoku'||played.state?.length!==6)return null;
  let target=null;
  for(let r=0;r<6;r++){
    if(!Array.isArray(played.state[r])||played.state[r].length!==6)return null;
    for(let c=0;c<6;c++){
      const v=played.state[r][c];
      if(v===initial.state[r][c])continue;
      if(target||initial.state[r][c]!==0||!Number.isInteger(v)||v<1||v>6)return null;
      target=[r,c];
    }
  }
  if(!target)return null;
  const [r,c]=target,value=played.state[r][c],j=initial.state[r].indexOf(value);
  if(j<0)return null;
  return {game:'sudoku',rule:'S_ROW_DUPLICATE',target,other:[r,j],cells:[target,[r,j]],value};
}
 function same(a,b){
  if(a===null||typeof a!=='object')return Object.is(a,b);
  if(!b||typeof b!=='object'||Object.getPrototypeOf(a)!==Object.getPrototypeOf(b)||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Reflect.ownKeys(b);
  return Reflect.ownKeys(a).length===keys.length&&keys.every(k=>{
   const x=Object.getOwnPropertyDescriptor(a,k),y=Object.getOwnPropertyDescriptor(b,k);
   return x&&'value' in x&&'value' in y&&x.enumerable===y.enumerable&&same(x.value,y.value);
  });
 }
 function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
// Rebuild the public proof before trusting any supplied rule or length.
// Keep source and projected data paired until the explicit consent event.
function admitCoachStep({result,presentation,reasoning,canonical,state,replay}){
 const {session,...step}=result;
 if(!same(step,replay))throw Error('Coach proof differs from public replay');
 const p=canonical.presentValueStep(replay,state);
 if(!same(presentation,p)||!same(reasoning,canonical.legacyValueStepReasoning(replay)))throw Error('Coach projection mismatch');
 if(replay.logicalSteps!==1||replay.deduction.rule!=='NAKED_SINGLE')return null;
 const {row,column}=p.action.target,value=p.action.value;
 const values=replay.deduction.conclusions.filter(x=>x.value===value&&same(x.cell,[row,column]));
 if(values.length!==1||!Number.isInteger(value)||value<1||value>6||state[row][column]!==0)throw Error('Invalid placement');
 const proof=freeze(structuredClone(replay)),view=freeze(structuredClone(p));
 const narrative=canonical.coachSingle(proof,state);
 return Object.freeze({row,column,value,narrative,seal(flow,message){
   const snapshot=freeze(structuredClone({flow,message}));
   return (active,last)=>{
    const {session:ignored,...source}=result;
    return same(source,proof)&&same(view,presentation)&&same(active,snapshot.flow)&&
     same(message,snapshot.message)&&same(last,snapshot.message.reasoning);
   };
 }});
}
function createAdapter(d={}){const common=d.common||{},runtime=d.runtime||{},services=Object.freeze({...common,...runtime,gameUi:d.gameUi}),need=n=>{let fn=services[n];if(typeof fn!=='function')throw new TypeError(`Sudoku pedagogy dependency missing: ${n}`);return fn},clone=x=>need('cloneGrid')(x),walkthroughSnapshot=c=>({state:clone(c.state)});return Object.freeze({
 audit:Object.freeze({directRootConflict}),
 visibleErrors:()=>need('sudokuVisibleErrors')(),errorFromAction:a=>need('sudokuErrorFromAction')(a),errorRuleTitle:e=>{if(!e)return '';if(e.rule==='S_ROW_DUPLICATE')return `${need('tr')('errorDuplicate')} · ${need('tr')('rowLabel')}`;if(e.rule==='S_COLUMN_DUPLICATE')return `${need('tr')('errorDuplicate')} · ${need('tr')('columnLabel')}`;if(e.rule==='S_BOX_DUPLICATE')return `${need('tr')('errorDuplicate')} · 2×3`;return need('tr')('errorRule')},errorDetailedMessage:e=>{if(!e)return '';let L=need('lang')(),other=e.other?need('cellName')(...e.other):'';if(L==='fr'){if(e.rule==='S_ROW_DUPLICATE')return `Le chiffre ${e.value} apparaît déjà dans la même ligne (${other}).`;if(e.rule==='S_COLUMN_DUPLICATE')return `Le chiffre ${e.value} apparaît déjà dans la même colonne (${other}).`;if(e.rule==='S_BOX_DUPLICATE')return `Le chiffre ${e.value} apparaît déjà dans le même bloc 2×3 (${other}).`}if(L==='en'){if(e.rule==='S_ROW_DUPLICATE')return `Digit ${e.value} already appears in the same row (${other}).`;if(e.rule==='S_COLUMN_DUPLICATE')return `Digit ${e.value} already appears in the same column (${other}).`;if(e.rule==='S_BOX_DUPLICATE')return `Digit ${e.value} already appears in the same 2×3 box (${other}).`}return need('tr')('errorConflict')},masteryActionEligible:()=>true,auditActionEligible:()=>true,auditAllowsNoPrimaryChange:()=>false,historyActionText:()=>'',genericHintFallbackAllowed:m=>m?.reasoning?.source!=='sudoku-inference-engine',auditNeutralValue:()=>0,auditConstructiveValue:v=>v>=1&&v<=6,auditMoveText:r=>`${r.action?.value} · ${need('cellName')(r.target.row,r.target.column)}`,historyChangeText:ch=>`${ch.to} · ${need('cellName')(ch.row,ch.column)}`,
 canAcceptHypothesis:j=>!(j?.logicalStatus&&j.logicalStatus!=='not-yet-proven'),suppressUnjustifiedAfterComplete:()=>false,firstKnownLogicalMove:()=>{let step=need('sudokuLogicSession')().nextValueStep();return step?.deduction?need('sudokuReasoningPresenter')().legacyValueStepReasoning(step):null},justifyMove:({change})=>need('justifySudokuAt')(change.row,change.column,change.to),
 explorationContradiction:()=>{try{let session=need('sudokuLogicSession')(),w=session.diagnose();if(w)return {bad:true,kind:'logic',html:need('sudokuReasoningPresenter')().contradictionText(w)};let step=session.nextValueStep();if(step.status==='contradiction'&&step.contradiction)return {bad:true,kind:'logic',html:need('sudokuReasoningPresenter')().contradictionText(step.contradiction)}}catch(_){return {bad:true,kind:'logic',html:need('tr')('hintError')}}return null},
 masteryDirectHint:()=>{let step=need('sudokuLogicSession')().nextValueStep(),value=need('sudokuReasoningPresenter')().valueStepConclusion(step),primary=step?.primaryDeduction||step?.deduction,technique=need('sudokuReasoningPresenter')().techniqueForDeduction(primary);return value&&technique?{r:value.cell[0],c:value.cell[1],v:value.value,technique,rank:need('sudokuReasoningPresenter')().coachRank(primary)}:null},learningMoveText:h=>need('lang')()==='fr'?`Place le chiffre ${h.v} en ligne ${h.r+1}, colonne ${h.c+1}.`:`Place digit ${h.v} at row ${h.r+1}, column ${h.c+1}.`,applyLearningMove:h=>{let c=need('getCurrent')();c.state[h.r][h.c]=h.v;c.sel=[h.r,h.c];need('drawGameUi')();return true},
 trainingHintForTechnique:({id,rank})=>rank===0?need('trainingSudokuDirectHint')(id):rank===1?need('findSudokuRank1Hint')():need('findSudokuRank2Hint')(),trainingRandomProgress:({p})=>{let c=need('getCurrent')();c.empty=new Set();c.state=c.sol.map(r=>[...r]);for(let r=0;r<6;r++)for(let col=0;col<6;col++)if(Math.random()>p){c.empty.add(r*6+col);c.state[r][col]=0}},prepareTrainingBase:diff=>need('trainingSetSudokuBase')(need('sudokuCandidate')(diff),diff),buildDirectTraining:(id,deadline)=>need('trainingBuildSudokuDirect')(id,deadline),trainingTargetStillCorrect:h=>need('getCurrent')().state[h.r][h.c]===h.v,trainingCoachText:h=>need('lang')()==='fr'?`Place le chiffre ${h.v} en ligne ${h.r+1}, colonne ${h.c+1}.`:`Place digit ${h.v} at row ${h.r+1}, column ${h.c+1}.`,trainingRevealLabel:()=>need('tr')('digitRevealed'),applyTrainingMove:h=>{let c=need('getCurrent')();c.state[h.r][h.c]=h.v;c.sel=[h.r,h.c];need('drawGameUi')();return true},coachAction:h=>({type:'PLACE_DIGIT',value:h.v}),
 localizedHint:({target,rank,value})=>{let [r,c]=target,loc=`${need('tr')('rowLabel')} ${r+1}, ${need('tr')('columnLabel')} ${c+1}`,action=`${need('tr')('placeDigit')} ${value}`;let reasons=[need('tr')('directReason'),need('tr')('rank1Reason'),need('tr')('rank2Reason'),need('tr')('rank3Reason')];return {move:`${action} — ${loc}.`,where:need('tr')('visibleOnly'),why:reasons[Math.max(0,Math.min(3,Number(rank)||0))]}},
 pieceName:v=>String(v),coachLookText:({target})=>{let [r,c]=target;return `${need('tr')('rowLabel')} ${r+1} · ${need('tr')('columnLabel')} ${c+1}`},
 coachContextCells:({target,message})=>{let [r,c]=target,out=[];if(message?.reasoning?.source==='sudoku-inference-engine'){let used=false;for(let cell of message.reasoning.focusCells||[]){out.push([...cell]);used=true}for(let unit of message.reasoning.focusUnits||[])for(let cell of need('sudokuUnitCells')(unit)){out.push([...cell]);used=true}if(used)return out}let br=Math.floor(r/2)*2,bc=Math.floor(c/3)*3;for(let rr=br;rr<br+2;rr++)for(let cc=bc;cc<bc+3;cc++)out.push([rr,cc]);return out},runCoachHint:()=>need('hintS')(input=>{
   const publicSession=need('sudokuLogicSession')(null,input.state);
   // No duplicate advanced search when the public grid has no direct single.
   if(!publicSession.nakedSingleDeductions().length){
     if(input.result.logicalSteps===1&&input.result.deduction.rule==='NAKED_SINGLE')throw Error('Unsupported single');
     return null;
   }
   return admitCoachStep({...input,replay:publicSession.nextValueStep()});
 }),afterFinish:()=>{},
 // Both Tutor entries require the initial givens, including after a saved move.
 walkthroughRootSnapshot:tutorRoot,walkthroughVisibleClone:(c,root)=>c&&root?{game:c.game,diff:c.diff,n:6,state:clone(root.state||c.state),empty:new Set(c.empty||[]),sel:null,completed:false}:null,walkthroughSnapshot,walkthroughComplete:c=>c.state.every(row=>row.every(v=>v>=1&&v<=6))&&!need('sudokuLogicSession')(c,c.state).diagnose(),walkthroughGenerateNext:()=>need('walkthroughGenerateSudokuNext')(),
 walkthroughBoard:args=>need('gameUi')().walkthroughBoard(args),walkthroughContradictionText:()=>need('tr')('walkthroughStalled'),walkthroughAfterRender:()=>{},walkthroughInitialize:s=>s
})}return Object.freeze({createAdapter,dependencyNames,trainingFixture})});
