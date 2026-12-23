/*
 * QUADLUD — Couronnes pedagogy lifecycle adapter
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Proprietary software. Copying, modification, redistribution or exploitation without prior written authorization is prohibited.
 */
(function(root,factory){const api=factory(root);if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.QuadludQueensPedagogy=api})(typeof globalThis!=='undefined'?globalThis:this,function(root){'use strict';
const RUNTIME_DEPENDENCIES=Object.freeze(["findQueenLogicalHint","findQueenRank1Hint","findQueenRank2Hint","findQueenRank3Hint","hintQ","proofResult","queenBoundedContradiction","queenErrorFromAction","queenImmediateContradictionDetail","queenLinearFocusPlan","queenLogicSession","queenLogicalComplete","queenRank3BranchSummary","queenReasoningPresenter","queenRegionFocusPlan","queenStateContradiction","queenVisibleErrors","queenWalkthroughRegionColor","queenZoneBadge","trainingBuildQueensGenerated","walkthroughGenerateQueensNext"]);
function dependencyNames(){return RUNTIME_DEPENDENCIES}
const TRAINING_GENERATED_DIFFICULTY=Object.freeze({
  Q_EXCLUSION_ROW:'medium',Q_EXCLUSION_COLUMN:'medium',Q_EXCLUSION_REGION:'medium',Q_EXCLUSION_ADJACENCY:'medium',
  Q_UNIQUE_ROW:'medium',Q_UNIQUE_COLUMN:'medium',Q_UNIQUE_REGION:'medium',Q_CONTRADICTION_R1:'medium',
  Q_CONTRADICTION_R2:'hard',Q_CONTRADICTION_R3:'hard'
});
function createAdapter(d={}){const common=d.common||{},runtime=d.runtime||{},services=Object.freeze({...common,...runtime,gameUi:d.gameUi}),need=n=>{let fn=services[n];if(typeof fn!=='function')throw new TypeError(`Queens pedagogy dependency missing: ${n}`);return fn},clone=x=>need('cloneGrid')(x),coordinate=(r,c)=>need('queenReasoningPresenter')().cellCoordinate(r,c),walkthroughSnapshot=c=>({state:clone(c.state)}),walkthroughLighthouseMarkup=()=>`<span class="queen lighthouse-piece walkthrough-lighthouse" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;display:grid;place-items:center;line-height:1;margin:0;padding:0;pointer-events:none"><span class="lighthouse-halo" aria-hidden="true" style="position:absolute;width:72%;height:72%;border-radius:50%;background:radial-gradient(circle,rgba(241,184,75,.32) 0%,rgba(241,184,75,.13) 42%,rgba(241,184,75,0) 72%);opacity:0;pointer-events:none"></span><svg class="lighthouse-svg" viewBox="0 0 64 64" focusable="false" aria-hidden="true" style="width:68%;height:68%;display:block;overflow:visible;filter:drop-shadow(0 1px 1px rgba(5,25,45,.16));transform-origin:center"><path class="lh-beam" d="M21 16 L5 11 L5 21 Z" style="fill:#f1b84b;opacity:.22"/><path class="lh-beam" d="M43 16 L59 11 L59 21 Z" style="fill:#f1b84b;opacity:.22"/><path class="lh-roof" d="M23 14 L32 7 L41 14 Z" style="fill:#0b2948"/><rect class="lh-lantern" x="24" y="14" width="16" height="10" rx="2" style="fill:#fff7e7;stroke:#0b2948;stroke-width:2.2"/><rect class="lh-light" x="29" y="16" width="6" height="6" rx="2" style="fill:#f1b84b"/><path class="lh-tower" d="M25 24 H39 L43 51 H21 Z" style="fill:#fff7e7;stroke:#0b2948;stroke-width:2.4;stroke-linejoin:round"/><rect class="lh-window" x="29" y="31" width="6" height="8" rx="1.5" style="fill:#0b2948"/><path class="lh-base" d="M18 51 H46 V56 H18 Z" style="fill:#0b2948"/><path class="lh-base" d="M14 57 H50 V60 H14 Z" style="fill:#0b2948"/></svg></span>`,walkthroughCoordinateMarkup=(n,linearPlan={rows:[],columns:[]})=>`<div class="queens-column-coordinates" aria-hidden="true" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${Array.from({length:n},(_,i)=>`<span class="${(linearPlan.columns||[]).includes(i)?'queen-unit-focus-label queen-unit-focus-column-label':''}">${i+1}</span>`).join('')}</div><div class="queens-row-coordinates" aria-hidden="true" style="grid-template-rows:repeat(${n},minmax(0,1fr))">${Array.from({length:n},(_,i)=>`<span class="${(linearPlan.rows||[]).includes(i)?'queen-unit-focus-label queen-unit-focus-row-label':''}">${String.fromCharCode(65+i)}</span>`).join('')}</div>`,reducedMotionRequested=()=>typeof root?.matchMedia==='function'&&root.matchMedia('(prefers-reduced-motion: reduce)').matches,nextFrame=fn=>typeof root?.requestAnimationFrame==='function'?root.requestAnimationFrame(fn):setTimeout(fn,16),playWalkthroughLighthouseAnimations=board=>{if(!board)return false;let cells=[...board.querySelectorAll('.cell[data-lighthouse-animate="1"]')];if(!cells.length)return false;if(reducedMotionRequested()){for(let cell of cells)cell.removeAttribute('data-lighthouse-animate');return false}nextFrame(()=>{for(let cell of cells){if(!cell.isConnected)continue;cell.removeAttribute('data-lighthouse-animate');cell.classList.remove('lighthouse-cell-enter');void cell.offsetWidth;nextFrame(()=>{if(!cell.isConnected)return;cell.classList.add('lighthouse-cell-enter');cell.addEventListener('animationend',()=>cell.classList.remove('lighthouse-cell-enter'),{once:true})})}});return true};
function singletonDetail(language,region,cell){
  const catalog=root.QuadludI18nCatalog,source=root.QuadludQueensI18n?.translations;
  if(typeof language!=='string'||!catalog?.SUPPORTED_LANGS?.includes(language)||
     !catalog.RTL_LANGS?.has||!source||!Object.hasOwn(source,language))return null;
  const row=catalog.getGameResources?.('queens')?.translations?.[language];
  const key='qlSingletonConflict',text=row&&Object.hasOwn(row,key)&&row[key];
  if(typeof text!=='string'||!text.trim()||text!==source[language]?.[key]||
     /[<>&{}\u202a-\u202e\u2066-\u2069]/.test(text.replace(/\{(region|cell)\}/g,''))||
     (text.match(/\{[a-z]+\}/g)||[]).sort().join(',')!=='{cell},{region}')return null;
  const format=x=>catalog.RTL_LANGS.has(language)?'\u2066'+x+'\u2069':String(x);
  return text.replace('{region}',format(region)).replace('{cell}',format(cell));
}
function directRootConflict(initial,played,_empty,edge,language){
  const {action,reg}=edge||{},n=reg?.length;
  if(initial?.game!=='queens'||played?.game!=='queens'||!Array.isArray(reg)||n<1||n>26||
     action?.game!=='queens'||action.type!=='QUEEN_CYCLE'||!Number.isFinite(action.at)||
     !Array.isArray(action.changes)||action.changes.length!==1)return null;
  const change=action.changes[0],r=change?.row,c=change?.column;
  if(![r,c].every(i=>Number.isInteger(i)&&i>=0&&i<n)||change.from!==0||change.to!==1||
     !Array.isArray(action.primaryTarget)||action.primaryTarget.length!==2||
     action.primaryTarget[0]!==r||action.primaryTarget[1]!==c)return null;
  for(const grid of [initial.state,played.state,reg]){
    if(!Array.isArray(grid)||grid.length!==n)return null;
    for(const row of grid)if(!Array.isArray(row)||row.length!==n)return null;
  }
  const id=reg[r][c],regions=new Set();
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const target=i===r&&j===c,v=reg[i][j];
    if(!Number.isInteger(v)||v<0||v>=n||(!target&&v===id)||
       initial.state[i][j]!==0||played.state[i][j]!==Number(target))return null;
    regions.add(v);
  }
  if(regions.size!==n)return null;
  const cell=coordinate(r,c),zone=id+1;
  const detail=singletonDetail(language,zone,cell);
  return {source:'visible-state',rule:'NO_CANDIDATE',cells:[[r,c]],region:id,at:action.at,detail};
}
return Object.freeze({
 audit:Object.freeze({directRootConflict}),
 visibleErrors:()=>need('queenVisibleErrors')(),errorFromAction:a=>need('queenErrorFromAction')(a),errorRuleTitle:e=>need('tr')('errorRule'),errorDetailedMessage:e=>{if(!e)return '';let L=need('lang')(),target=e.target?coordinate(...e.target):'',other=e.other?coordinate(...e.other):'';if(L==='fr'){if(e.rule==='Q_ROW')return `${target} et ${other} contiennent deux phares sur la même ligne.`;if(e.rule==='Q_COLUMN')return `${target} et ${other} contiennent deux phares dans la même colonne.`;if(e.rule==='Q_REGION')return `${target} et ${other} placent deux phares dans ${need('queenZoneBadge')(e.region)}.`;if(e.rule==='Q_ADJACENCY')return `Les phares en ${target} et ${other} se touchent : deux phares ne peuvent pas être adjacents, même en diagonale.`}if(L==='en'){if(e.rule==='Q_ROW')return `${target} and ${other} contain two lighthouses in the same row.`;if(e.rule==='Q_COLUMN')return `${target} and ${other} contain two lighthouses in the same column.`;if(e.rule==='Q_REGION')return `${target} and ${other} place two lighthouses in the same region.`;if(e.rule==='Q_ADJACENCY')return `The lighthouses at ${target} and ${other} touch; lighthouses may not be adjacent, even diagonally.`}return need('tr')('errorConflict')},masteryActionEligible:a=>!['QUEEN_DRAG','AUTO_CROSS_ENABLE'].includes(a?.type),auditActionEligible:a=>a?.type!=='AUTO_CROSS_ENABLE',auditAllowsNoPrimaryChange:()=>false,historyActionText:()=>'',genericHintFallbackAllowed:()=>true,auditNeutralValue:()=>0,auditConstructiveValue:v=>v===1||v===2,
 auditMoveText:r=>`${(r.action?.value===2?(need('lang')()==='fr'?'phare':'lighthouse'):'X')} · ${coordinate(r.target.row,r.target.column)}`,historyChangeText:ch=>`${(ch.to===2?(need('lang')()==='fr'?'phare':'lighthouse'):'X')} · ${coordinate(ch.row,ch.column)}`,
 canAcceptHypothesis:()=>true,suppressUnjustifiedAfterComplete:()=>false,
 firstKnownLogicalMove:()=>{let q=need('queenLogicSession')(),r=q.nextDeduction();return r.deduction?need('queenReasoningPresenter')().legacyReasoning(r.deduction):null},
 justifyMove:({change})=>{let q=need('queenLogicSession')(),p=q.proveAction([change.row,change.column],change.to,true);
  if(p.status==='not-yet-proven'&&p.reason==='budget-exhausted'){
    const x=need('proofResult')('unknown',null,null,[change.row,change.column],{logicalStatus:p.status,reason:p.reason});
    x.logicalStatus=p.status;return x
  }
  if(p.status==='proven'){let ded=p.deduction||null,presenter=need('queenReasoningPresenter')(),view=ded?presenter.presentation(ded):null,x=need('proofResult')('justified',view?.technique??null,view?.rank??p.fact?.rank??0,[change.row,change.column],{logicalStatus:'proven',deduction:ded?presenter.legacyReasoning(ded):null});x.logicalStatus='proven';return x}let x=need('proofResult')('unjustified',null,null,[change.row,change.column],{logicalStatus:p.status,contradiction:p.contradiction||null});x.logicalStatus=p.status;return x},
 explorationContradiction:({deadline})=>{if(need('queenStateContradiction')())return {bad:true,kind:'logic',html:need('queenImmediateContradictionDetail')()};let x=need('queenBoundedContradiction')(2,deadline);if(x?.bad)return {bad:true,kind:'logic',html:x.reason||need('queenRank3BranchSummary')(x)};return null},
 masteryDirectHint:()=>need('findQueenLogicalHint')(),
 learningMoveText:h=>need('lang')()==='fr'?`${h.v===2?'Place un phare':'Place un X'} en ${coordinate(h.r,h.c)}.`:`${h.v===2?'Place a lighthouse':'Place an X'} at ${coordinate(h.r,h.c)}.`,
 applyLearningMove:h=>{let c=need('getCurrent')();c.state[h.r][h.c]=h.v;need('drawGameUi')();return true},
 trainingHintForTechnique:({rank,deadline})=>rank===0?need('findQueenLogicalHint')():rank===1?need('findQueenRank1Hint')(deadline):rank===2?need('findQueenRank2Hint')(deadline):need('findQueenRank3Hint')(deadline),
 training:Object.freeze({exerciseDifficulty:({id})=>TRAINING_GENERATED_DIFFICULTY[id]||null,buildGenerated:({id,difficulty,context,deadline})=>need('trainingBuildQueensGenerated')({id,difficulty,context,deadline})}),
 trainingTargetStillCorrect:h=>need('getCurrent')().state[h.r][h.c]===h.v,
 trainingCoachText:h=>need('lang')()==='fr'?`${h.v===2?'Place un phare':'Place un X'} en ${coordinate(h.r,h.c)}.`:`${h.v===2?'Place a lighthouse':'Place an X'} at ${coordinate(h.r,h.c)}.`,
 trainingRevealLabel:()=>need('tr')('queenPlaced'),applyTrainingMove:h=>{let c=need('getCurrent')();c.state[h.r][h.c]=h.v;need('drawGameUi')();return true},coachAction:h=>({type:h.v===1?'MARK_X':'PLACE_QUEEN',value:h.v===1?1:2}),
 localizedHint:({target,rank,value})=>{let [r,c]=target,loc=coordinate(r,c),action=value===1?need('tr')('markX'):need('tr')('placeQueen');let reasons=[need('tr')('directReason'),need('tr')('rank1Reason'),need('tr')('rank2Reason'),need('tr')('rank3Reason')];return {move:`${action} — ${loc}.`,where:need('tr')('visibleOnly'),why:reasons[Math.max(0,Math.min(3,Number(rank)||0))]}},
 pieceName:v=>v===2?(need('lang')()==='fr'?'phare':'lighthouse'):'X',
 coachLookText:({target,current})=>{let [r,c]=target,loc=coordinate(r,c);return current?.reg?.[r]?`${need('tr')('zone')} ${current.reg[r][c]+1} · ${loc}`:loc},
 coachContextCells:({target,current})=>{let [r,c]=target,n=current?.n||6;if(!current?.reg?.[r])return [];let z=current.reg[r][c],out=[];for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++)if(current.reg[rr][cc]===z)out.push([rr,cc]);return out},runCoachHint:()=>need('hintQ')(),afterFinish:()=>{},
 walkthroughRootSnapshot:({historyRoot,puzzleSnapshot})=>historyRoot||puzzleSnapshot(),
 walkthroughVisibleClone:(c,root)=>c&&root?{game:c.game,diff:c.diff,n:c.n,reg:clone(c.reg),state:clone(root.state||c.state),completed:false}:null,
 walkthroughSnapshot,
 walkthroughComplete:()=>need('queenLogicalComplete')(),
 walkthroughGenerateNext:()=>need('walkthroughGenerateQueensNext')(),
 walkthroughBoard:({base:c,snapshot,deduction,previousSnapshot=null,animatePlacement=false})=>{let n=c.n||6,cells=[],animateKeys=new Set();if(animatePlacement&&previousSnapshot?.state)for(let r=0;r<n;r++)for(let col=0;col<n;col++)if(previousSnapshot.state[r]?.[col]!==2&&snapshot.state[r]?.[col]===2)animateKeys.add(`${r},${col}`);let context=new Set(need('queenReasoningPresenter')().premiseCells(deduction,c).map(x=>x.join(','))),conclusions=new Set((deduction?.conclusions||[]).map(x=>x.cell.join(','))),linearPlan=need('queenLinearFocusPlan')(deduction,c),focusedRows=new Set(linearPlan.rows||[]),focusedColumns=new Set(linearPlan.columns||[]),lineCells=new Set(),regions=need('queenRegionFocusPlan')(deduction,c),regionCells=new Set(),regionByCell=new Map(),temporaryCells=new Set((deduction?.walkthroughTemporaryCells||[]).map(x=>x.join(','))),hypothesisKey=Array.isArray(deduction?.walkthroughHypothesisCell)?deduction.walkthroughHypothesisCell.join(','):null,stageKind=String(deduction?.walkthroughStageKind||'');for(let r of focusedRows)for(let col=0;col<n;col++)lineCells.add(`${r},${col}`);for(let col of focusedColumns)for(let r=0;r<n;r++)lineCells.add(`${r},${col}`);for(let z of regions)for(let cell of z.cells){let k=cell.join(',');regionCells.add(k);regionByCell.set(k,{edges:z.edges[k]||[],badge:z.badge?.[0]===cell[0]&&z.badge?.[1]===cell[1]?z.label:null})}for(let r=0;r<n;r++)for(let col=0;col<n;col++){let k=`${r},${col}`,v=snapshot.state[r][col],rf=regionByCell.get(k),temporary=temporaryCells.has(k),hypothesis=temporary&&hypothesisKey===k,lineClass=(focusedRows.has(r)||focusedColumns.has(col)?' queen-line-focus':'')+(focusedRows.has(r)?' queen-line-focus-row':'')+(focusedColumns.has(col)?' queen-line-focus-column':''),edgeClasses=rf?(rf.edges||[]).map(e=>` queen-region-focus-${e}`).join(''):'',tempClass=temporary?' walkthrough-hypothetical-cell':'',hypClass=hypothesis?' walkthrough-hypothesis-cell':'',cls='cell walkthrough-cell'+(context.has(k)&&!regionCells.has(k)&&!lineCells.has(k)?' walkthrough-context':'')+(conclusions.has(k)?' walkthrough-target':'')+(rf?' queen-region-focus':'')+lineClass+edgeClasses+tempClass+hypClass,body=v===2?walkthroughLighthouseMarkup():v===1?'<span class="mark">×</span>':'',a11y=hypothesis?`<span class="walkthrough-hypothesis-badge" aria-hidden="true">H</span><span class="sr-only">${need('tr')('hypothesis')}</span>`:temporary?`<span class="sr-only">${need('tr')('consequence')}</span>`:'',badge=rf?.badge?` data-region-focus-badge="${rf.badge}"`:'',tempAttr=temporary?' data-walkthrough-temporary="1"':'',hypAttr=hypothesis?' data-walkthrough-hypothesis="1"':'',animateAttr=animateKeys.has(k)?' data-lighthouse-animate="1"':'';cells.push(`<div class="${cls}"${badge}${tempAttr}${hypAttr}${animateAttr} style="background:${need('queenWalkthroughRegionColor')(c.reg[r][col])}">${body}${a11y}</div>`)}return {html:`<div class="walkthrough-board-wrap walkthrough-queens-coordinate-wrap walkthrough-proof-stage-${stageKind||'deduction'}">${walkthroughCoordinateMarkup(n,linearPlan)}<div class="board walkthrough-board" data-walkthrough-proof-stage="${stageKind}" style="grid-column:2;grid-row:2;grid-template-columns:repeat(${n},minmax(0,1fr));grid-template-rows:repeat(${n},minmax(0,1fr))">${cells.join('')}</div></div>`}},
 walkthroughContradictionText:x=>need('queenReasoningPresenter')().contradictionText(x),walkthroughAfterRender:board=>playWalkthroughLighthouseAnimations(board),
 walkthroughInitialize:s=>{s.queenLogic=need('queenLogicSession')(s.work,s.work.state);s.work.state=clone(s.queenLogic.state);s.initial=walkthroughSnapshot(s.work);return s}
})}return Object.freeze({createAdapter,dependencyNames})});
