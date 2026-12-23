/*
 * QUADLUD — per-game generated-session + serializable-state lifecycle adapters
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Proprietary software. Copying, modification, redistribution or exploitation
 * without prior written authorization is prohibited.
 */
(function(root,factory){
  const api=factory(root,typeof module==='object'&&module.exports?require:null);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.QuadludGameSessionAdapters=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root,nodeRequire){
  'use strict';

  const VERSION=4;
  const PATCH_PALETTE=Object.freeze(['#f3c6a8','#b9d9c1','#c6d4ed','#e2c3df','#f0dc9d','#c7e0e3','#d5ceb8','#d4e3b4','#edbfc1','#c8c4e8','#e5d0a4','#b7d7d1']);

  function cloneGrid(value){return Array.isArray(value)?value.map(row=>Array.isArray(row)?[...row]:row):value}
  function cloneJson(value){return value==null?value:JSON.parse(JSON.stringify(value))}
  function emptyPatchEvidence(){return {schema:1,owners:[],notOwners:[],selected:[],eliminated:[]}}
  function commonSession(game,diff,g){return {game,diff,difficultyProfile:g.difficultyProfile,generationStats:g.generationStats,generated:true,unique:true,completed:false}}
  function matrixChanges(before,after,key){
    const a=before?.[key],b=after?.[key];if(!Array.isArray(a)||!Array.isArray(b))return [];
    const out=[];for(let r=0;r<Math.min(a.length,b.length);r++)for(let c=0;c<Math.min(a[r]?.length||0,b[r]?.length||0);c++)if(a[r][c]!==b[r][c])out.push({row:r,column:c,from:a[r][c],to:b[r][c]});
    return out
  }
  function singleCellAction(type){return (_session,action,changes)=>{
    const out={...action};if(out.type==='MOVE'&&changes.length===1){const ch=changes[0];out.type=type;out.target={row:ch.row,column:ch.column}}return out
  }}
  function solvedAgainstSolution(session){return !!session?.state&&Array.isArray(session.sol)&&session.state.every((row,r)=>row.every((value,c)=>value===session.sol?.[r]?.[c]))}
  function nonogramLogic(){
    const value=nodeRequire?nodeRequire('./nonogram-logic.js'):root?.NonogramLogic;
    if(!value||typeof value.validatePuzzle!=='function'||typeof value.applyLogicalMove!=='function')throw new Error('QUADLUD NonogramLogic unavailable');
    return value
  }
  function nonogramCellFromId(id){const m=/^r(\d+)c(\d+)$/.exec(String(id||''));return m?[Number(m[1]),Number(m[2])]:null}
  function nonogramUserMove(row,column,state){
    const L=nonogramLogic(),r=Number(row),c=Number(column),s=Number(state);
    if(!Number.isInteger(r)||r<0||!Number.isInteger(c)||c<0)throw new TypeError('Invalid Nonogram cell coordinates');
    if(![L.UNKNOWN,L.FILLED,L.EMPTY].includes(s))throw new TypeError('Invalid Nonogram user cell state');
    const entity={kind:'cell',id:L.cellId(r,c)};
    return {schema:1,techniqueId:null,rank:0,targets:[entity],effects:[{type:'SET_CELL',target:entity,state:s,stateName:L.STATE_NAMES[s]}],focus:[{entity,role:'target'}],evidence:{schema:1,kind:'user-mark'}}
  }
  function patchShape(cells){
    if(!Array.isArray(cells)||!cells.length)return 'libre';
    const rs=cells.map(x=>x[0]),cs=cells.map(x=>x[1]),h=Math.max(...rs)-Math.min(...rs)+1,w=Math.max(...cs)-Math.min(...cs)+1;
    if(h*w!==cells.length)return 'libre';
    return h===w?'carré':h>w?'vertical':'horizontal'
  }

  // Only the live producer calls this hook. The summary never supplies proof.
  function initialManual(s,{existing,node:n,parent:p},game,type,match){
    const h=s.moveHistory,a=n.action,j=n.justification;
    if(existing!==false||n.firstAssessment!==undefined||n.error||s.game!==game||
       !s.attemptId||s.training||s.learning||s.challenge||s.daily||s.exploration?.active||
       s.completed||s.statsClosed||s.hintUsed||s.walkthroughUsed||s.masteryPendingAid||
       h.cursor!==n.id||h.nodes[n.id]!==n||h.nodes[n.parent]!==p||!p.children.includes(n.id)||
       n.snapshot.game!==game||p.snapshot.game!==game||a.game!==game||a.type!==type||
       !Array.isArray(a.changes)||!a.changes.length||j?.source!=='visible-state'||j.schema!==1||
       !Number.isSafeInteger(j.at)||j.at<0||j.logicalStatus!==j.detail?.logicalStatus)return;
    const {at,status,logicalStatus}=j,d=j.detail?.deduction;
    if(status==='justified'&&logicalStatus==='proven'){
      if(d?.schema!==2||d.game!==game||d.source!==game+'-inference-engine'||
         typeof d.rule!=='string'||!d.rule.trim()||!Array.isArray(d.premises)||!d.premises.length||
         !Array.isArray(d.conclusions)||!d.conclusions.length)return;
    }else{
      const limited=game==='queens'&&status==='unknown'&&j.detail?.reason==='budget-exhausted';
      if((!limited&&status!=='unjustified')||logicalStatus!=='not-yet-proven'||d||j.detail.contradiction)return;
    }
    if(match(s,p.snapshot,n.snapshot,a,j.target,d))n.firstAssessment={at,status,logicalStatus};
  }
  const atCell=(x,r,c)=>Array.isArray(x)&&x.length===2&&x[0]===r&&x[1]===c;
  function singleCycle(s,parent,child,a,target,d){
    if(a.changes.length!==1)return false;
    const {row:r,column:c,from,to}=a.changes[0];
    return atCell(a.primaryTarget,r,c)&&atCell(target,r,c)&&from===0&&[1,2].includes(to)&&
      parent.state[r]?.[c]===0&&child.state[r]?.[c]===to&&
      (!d||d.conclusions.some(x=>x?.value===to&&atCell(x.cell,r,c)));
  }
  function paintedRectangle(s,parent,child,a,target,d){
    const id=a.region,rect=a.rectangle,keys=['r0','r1','c0','c1'];
    const matches=x=>keys.every(k=>Number.isInteger(rect?.[k])&&rect[k]>=0&&rect[k]<s.n&&x?.[k]===rect[k]);
    if(!Number.isInteger(id)||!Array.isArray(target)||!matches(child.patchSelectedRects?.[id]))return false;
    const {r0,r1,c0,c1}=rect,inside=(r,c)=>r>=r0&&r<=r1&&c>=c0&&c<=c1;
    const pos=s.clues?.[id]?.pos;
    if(!Array.isArray(pos)||!inside(...pos)||r1<r0||c1<c0)return false;
    let i=0,k=0;
    for(let r=0;r<s.n;r++)for(let c=0;c<s.n;c++){
      const from=parent.paint[r]?.[c],to=child.paint[r]?.[c];
      if(inside(r,c)){
        if((from!==null&&from!==id)||to!==id||!atCell(target[i++],r,c))return false;
      }else if(to!==(from===id?null:from))return false;
      if(from!==to){
        const ch=a.changes[k++];
        if(ch?.row!==r||ch.column!==c||ch.from!==from||ch.to!==to)return false;
      }
    }
    return i===target.length&&k===a.changes.length&&(!d||d.conclusions.some(x=>
      x?.type==='SELECTED_RECT'&&x.clue===id&&matches(x.rectangle)));
  }
  const queens=Object.freeze({
    // Called synchronously between live evaluation and publication, never on read/restore.
    prepareRepeatAudit(s,rec,beforeKey,j){
      const {node:n,parent:p,normalized:a,history:h}=rec,q=n.qualification,d=j?.detail?.deduction;
      if(q?.reason!=='budget-exhausted'||q.status!=='LEGAL_UNPROVED'||q.origin!=='player'||
         !rec.existing||n.error||s.game!=='queens'||!s.attemptId||s.training||s.learning||
         s.challenge||s.daily||s.exploration?.active||s.completed||s.statsClosed||
         s.moveHistory!==h||h.cursor!==n.id||h.nodes[n.id]!==n||h.nodes[n.parent]!==p||
         !p.children.includes(n.id)||n.action!==a||a.game!=='queens'||a.type!=='QUEEN_CYCLE'||
         j?.schema!==1||j.status!=='justified'||j.source!=='visible-state'||
         j.logicalStatus!=='proven'||j.detail?.logicalStatus!=='proven'||j.detail.contradiction||
         d?.schema!==2||d.game!=='queens'||d.source!=='queens-inference-engine'||!d.rule||
         !Array.isArray(d.premises)||!d.premises.length||!Array.isArray(d.conclusions)||
         JSON.stringify(p.snapshot)!==beforeKey||JSON.stringify(s.state)!==JSON.stringify(n.snapshot.state)||
         !singleCycle(s,p.snapshot,n.snapshot,a,j.target,d))return;
      // Let the normal trust reader classify this occurrence. Keep firstAssessment intact.
      delete n.qualification
    },
    recordFirstAssessment(s,rec){initialManual(s,rec,'queens','QUEEN_CYCLE',singleCycle)},
    createGeneratedSession(diff,g){if(!g)throw new Error('Invalid queens generated session input');return {...commonSession('queens',diff,g),n:g.n,reg:g.reg,sol:g.sol,state:Array.from({length:g.n},()=>Array(g.n).fill(0))}},
    snapshot(session){return {game:'queens',state:cloneGrid(session.state)}},
    applySnapshot(session,snapshot){if(snapshot?.game!=='queens')return false;session.state=cloneGrid(snapshot.state);return true},
    hasProgress(session){return !!session.state?.flat?.().some(v=>v!==0)},
    resetState(session){session.state=Array.from({length:session.n},()=>Array(session.n).fill(0));return true},
    historyChanges(before,after){return matrixChanges(before,after,'state')},
    normalizeHistoryAction:singleCellAction('SET_QUEEN_CELL'),
    validateVictory(session){
      const n=Number(session?.n)||0,state=session?.state,sol=session?.sol;
      const solved=!!session&&session.game==='queens'&&Array.isArray(state)&&Array.isArray(sol)&&state.every((row,r)=>row?.[sol[r]]===2)&&state.flat().filter(v=>v===2).length===n;
      return Object.freeze({solved,reasonKey:solved?null:'gridIncomplete'})
    }
  });
  const tango=Object.freeze({
    createGeneratedSession(diff,g,options={}){
      if(!g)throw new Error('Invalid tango generated session input');const state=Array.from({length:6},()=>Array(6).fill(-1));for(const i of g.givens)state[Math.floor(i/6)][i%6]=g.sol[Math.floor(i/6)][i%6];
      const out={...commonSession('tango',diff,g),n:6,sol:g.sol,givens:g.givens,edges:g.edges,state};if(options.context!=='challenge')out.tangoDerivedRelations=[];return out
    },
    snapshot(session){return {game:'tango',state:cloneGrid(session.state),tangoPendingCell:session.tangoPendingCell?[...session.tangoPendingCell]:null,tangoDerivedRelations:cloneJson(session.tangoDerivedRelations||[])}},
    applySnapshot(session,snapshot){if(snapshot?.game!=='tango')return false;session.state=cloneGrid(snapshot.state);session.tangoPendingCell=snapshot.tangoPendingCell?[...snapshot.tangoPendingCell]:null;session.tangoDerivedRelations=cloneJson(snapshot.tangoDerivedRelations||[]);return true},
    hasProgress(session){return !!session.state?.some((row,r)=>row.some((v,c)=>!session.givens?.has(r*6+c)&&v!==-1))},
    resetState(session){session.tangoPendingCell=null;session.tangoDerivedRelations=[];session.state=Array.from({length:6},()=>Array(6).fill(-1));for(const i of session.givens||[])session.state[Math.floor(i/6)][i%6]=session.sol[Math.floor(i/6)][i%6];return true},
    historyChanges(before,after){return matrixChanges(before,after,'state')},
    normalizeHistoryAction:singleCellAction('SET_SYMBOL'),
    validateVictory(session){const solved=!!session&&session.game==='tango'&&solvedAgainstSolution(session);return Object.freeze({solved,reasonKey:solved?null:'tangoIncomplete'})}
  });
  const sudoku=Object.freeze({
    createGeneratedSession(diff,g){if(!g)throw new Error('Invalid sudoku generated session input');return {...commonSession('sudoku',diff,g),n:6,sol:g.sol,empty:g.empty,state:g.sol.map((row,r)=>row.map((v,c)=>g.empty.has(r*6+c)?0:v)),sel:null}},
    snapshot(session){return {game:'sudoku',state:cloneGrid(session.state)}},
    applySnapshot(session,snapshot){if(snapshot?.game!=='sudoku')return false;session.state=cloneGrid(snapshot.state);return true},
    hasProgress(session){return !!session.state?.some((row,r)=>row.some((v,c)=>session.empty?.has(r*6+c)&&v!==0))},
    resetState(session){session.state=session.sol.map((row,r)=>row.map((v,c)=>session.empty.has(r*6+c)?0:v));return true},
    historyChanges(before,after){return matrixChanges(before,after,'state')},
    normalizeHistoryAction:singleCellAction('SET_DIGIT'),
    // Descriptive only. Never restore authority or backfill an existing child.
    recordFirstAssessment(s,{existing,node:n,parent:p}){
      const a=n.action,j=n.justification,h=s.moveHistory;
      if(existing!==false||n.firstAssessment!==undefined||!j||n.error||s.game!=='sudoku'||
         !s.attemptId||s.training||s.learning||s.daily||s.challenge||s.exploration?.active||s.completed||
         h.cursor!==n.id||h.nodes[n.id]!==n||h.nodes[n.parent]!==p||a.game!=='sudoku'||
         a.type!=='SET_DIGIT'||a.changes?.length!==1||j.source!=='visible-state'||j.schema!==1)return;
      const {row:r,column:c,from,to}=a.changes[0],{at,status,logicalStatus}=j;
      if(from!==0||!Number.isInteger(to)||to<1||to>6||p.snapshot.state[r]?.[c]!==0||
         n.snapshot.state[r]?.[c]!==to||j.target?.[0]!==r||j.target?.[1]!==c||
         !Number.isSafeInteger(at)||at<0||logicalStatus!==j.detail?.logicalStatus)return;
      if(status==='justified'&&logicalStatus==='proven'||
         status==='unjustified'&&['not-yet-proven','incorrect'].includes(logicalStatus)||
         status==='unknown'&&logicalStatus==='contradictory')
        n.firstAssessment={at,status,logicalStatus};
    },
    validateVictory(session){const solved=!!session&&session.game==='sudoku'&&solvedAgainstSolution(session);return Object.freeze({solved,reasonKey:solved?null:'sudokuIncomplete'})}
  });
  // Only two lines through a previously blank cell. No search over grids.
  // A mark can depend on earlier marks only along a fully proved live path.
  const markReceipts=new WeakMap();
  // One forward pass per read. No verdict survives a new read or navigation.
  // The root and each edge are checked against the issuing session by matches.
  function markPath(path,history,owner){
    const results=[null];
    let reason;
    try{
      if(path[0]?.id!=='h0'||path[0].parent!==null)reason='invalid-root';
      for(let i=1;i<path.length&&!reason;i++){
        const node=path[i],receipt=markReceipts.get(node);
        if(i>100)reason='depth-limit';
        else if(!receipt)reason='missing-receipt';
        else if(receipt.parent!==path[i-1])reason='invalid-parent';
        else if(!receipt.samePredecessor())reason='parent-replaced';
        else if(!receipt.matches(history,owner))reason='invalid-edge';
        if(reason){reason+=':'+node.id;break}
        results.push({proof:receipt.proof});
        if(receipt.proof.status!=='PROVED_LOGICAL')reason='unproved-parent:'+node.id
      }
    }catch(_){reason='incomplete-read'}
    return {results,reason}
  }
  function markAssessment(node,history,owner){
    const path=[node];
    try{
      while(path.at(-1)?.id!=='h0'){
        if(path.length>100)return {reason:'depth-limit'};
        const parent=markReceipts.get(path.at(-1))?.parent;
        if(!parent)return {reason:'missing-receipt:'+path.at(-1)?.id};
        path.push(parent)
      }
      const {results,reason}=markPath(path.reverse(),history,owner);
      return results[path.length-1]||{reason:reason||'invalid-root'}
    }catch(_){return {reason:'incomplete-read'}}
  }
  function markProof(node,history,owner){return markAssessment(node,history,owner).proof||null}
  function markLine(L,axis,index,offset,clues,state){
    const lines=L.placementStrings(state.length,clues,state);
    if(!lines.length)return null;
    const filled=lines.filter(bits=>bits[offset]==='1').length;
    const value=filled===0?L.EMPTY:filled===lines.length?L.FILLED:L.UNKNOWN;
    return Object.freeze({axis,index,offset,clues,state:Object.freeze(state),placements:Object.freeze(lines),value})
  }
  function prepareMark(session,transaction,before){
    const L=nonogramLogic(),grid=session.puzzle,h=session.moveHistory,parent=h.nodes[h.cursor];
    if(!parent||parent.id!==h.cursor||grid.rows>10||grid.cols>10)return;
    const move=transaction.move,effect=move.effects[0],pair=nonogramCellFromId(effect?.target?.id);
    if(!pair||![L.FILLED,L.EMPTY].includes(effect.state))return;
    const [row,column]=pair,to=effect.state;
    if(JSON.stringify(move)!==JSON.stringify(nonogramUserMove(row,column,to)))return;
    const puzzle=L.validatePuzzle(grid),state=L.validateState(puzzle,before.state);
    if(state[row]?.[column]!==L.UNKNOWN)return;
    const gridKey=()=>JSON.stringify([grid.game,grid.rows,grid.cols,grid.rowClues,grid.colClues]);
    const prior=JSON.stringify(before),identity=gridKey();
    if(JSON.stringify(parent.snapshot)!==prior)return;
    // No persisted verdict, skipped mark, correction or conditional assumption
    // can serve as an established premise. Maximum 100 single-cell assertions.
    const initial=h.nodes.h0;
    if(initial?.id!=='h0'||initial.parent!==null||initial.snapshot.state.some(line=>line.some(Boolean)))return;
    if(parent!==initial&&markProof(parent,h,session)?.status!=='PROVED_LOGICAL')return;
    const horizontal=markLine(L,'row',row,column,puzzle.rowClues[row],state[row].slice());
    const vertical=markLine(L,'column',column,row,puzzle.colClues[column],state.map(line=>line[column]));
    if(!horizontal||!vertical||horizontal.value&&vertical.value&&horizontal.value!==vertical.value)return;
    const forced=horizontal.value||vertical.value;
    const status=!forced?'LEGAL_UNPROVED':forced===to?'PROVED_LOGICAL':'CONTRADICTORY';
    const proof=Object.freeze({schema:1,source:'visible-state',status,row,column,to,parent:parent.id,
      puzzle,state,lines:Object.freeze([horizontal,vertical])});
    const expected=cloneGrid(state);expected[row][column]=to;
    const after=JSON.stringify({game:before.game,state:expected});
    const change=JSON.stringify([{row,column,from:L.UNKNOWN,to}]);
    const predecessor=markReceipts.get(parent);
    return (recorded,now)=>{
      const node=recorded.node,action=node.action,id=node.id;
      markReceipts.delete(node);
      if(action.game!==session.game||action.type!=='LOGICAL_TRANSACTION'||action.transaction!==transaction)return;
      const matches=(history,owner)=>
        (!owner||owner===session)&&(!history||history===h)&&session.moveHistory===h&&session.puzzle===grid&&
        h.nodes[id]===node&&node.id===id&&node.parent===proof.parent&&h.nodes[node.parent]===parent&&
        parent.id===proof.parent&&markReceipts.get(parent)===predecessor&&
        parent.children.includes(id)&&node.action===action&&action.type==='LOGICAL_TRANSACTION'&&
        action.game===puzzle.game&&session.game===puzzle.game&&action.transaction===transaction&&
        JSON.stringify(action.changes)===change&&JSON.stringify(node.snapshot)===after&&
        JSON.stringify(parent.snapshot)===prior&&gridKey()===identity&&
        (h.cursor!==id||JSON.stringify(session.state)===JSON.stringify(expected));
      if(recorded.parent===parent&&h.cursor===id&&matches(h,session)){
        markReceipts.set(node,{matches,proof,parent,samePredecessor:()=>markReceipts.get(parent)===predecessor});
        // Publication time only. The live receipt remains the sole evidence.
        if(recorded.existing===false&&node.firstAssessment===undefined&&session.attemptId&&
           !session.training&&!session.learning&&!session.daily&&!session.challenge&&
           !session.exploration?.active&&!session.completed){
          const at=now();
          if(Number.isSafeInteger(at)&&at>=0)node.firstAssessment={at,status:proof.status}
        }
      }
    }
  }
  // Rebuild only the active, publicly verifiable prefix. No persisted permission.
  function restoreGuidedEvidence(session){
    try{
      const h=session.moveHistory,path=[];
      if(h.schema!==1||session.training||session.learning||session.completed)return;
      let n=h.nodes[h.cursor];
      while(n.id!=='h0'){
        if(path.length>=100||h.nodes[n.id]!==n)return;
        path.push(n);n=h.nodes[n.parent]
      }
      if(h.nodes.h0!==n||n.parent!==null||n.action.type!=='START'||n.snapshot.game!=='nonogram'||
        JSON.stringify(n.snapshot.state)!==JSON.stringify(nonogramLogic().createState(session.puzzle)))return;
      for(const child of path.reverse()){
        if(!verifyGuided(session,h,n,child))break;
        n=child
      }
    }catch(_){return}
  }
  function recordGuidedEvidence(session,rec){
    const {node,parent,history:h}=rec;
    if(rec.changed&&h===session.moveHistory&&h.cursor===node.id)verifyGuided(session,h,parent,node)
  }
  function verifyGuided(session,h,parent,node){
    markReceipts.delete(node);
    try{
      const L=nonogramLogic(),a=node.action,r=a.reasoning,grid=session.puzzle,id=node.id;
      if(node.error||
          a.game!=='nonogram'||a.type!=='COACH_APPLY'||a.coachFlowVersion!==1||a.coachStage!==4||
          r.schema!==2||r.game!==a.game||r.source!=='nonogram-logic-engine'||r.action.type!=='APPLY_LOGICAL_MOVE'||
          grid.rows>10||grid.cols>10)return;
      const puzzle=L.validatePuzzle(grid),from=parent.snapshot,m=r.action.move,{axis,index}=m.evidence.line;
      const exact=L.analyzeGridLine(puzzle,from.state,axis,index).deduction?.move;
      const j=JSON.stringify;
      if(!exact||j(exact)!==j(m)||r.technique!==exact.techniqueId||r.rank!==exact.rank||
          exact.targets[0].id!==L.cellId(r.target.row,r.target.column))return;
      const after={game:'nonogram',state:L.applyLogicalMove(puzzle,from.state,exact)};
      const changes=matrixChanges(from,after,'state');
      if(!changes.length||j(changes)!==j(a.changes))return;
      const prior=j(from),next=j(after),key=j(puzzle),action=j(a),previous=markReceipts.get(parent);
      const matches=(history,owner)=>(!owner||owner===session)&&(!history||history===h)&&
        session.moveHistory===h&&session.puzzle===grid&&session.game==='nonogram'&&j(L.validatePuzzle(grid))===key&&
        h.nodes[id]===node&&node.id===id&&node.parent===parent.id&&h.nodes[node.parent]===parent&&
        parent.children.includes(id)&&node.action===a&&!node.error&&j(a)===action&&
        j(parent.snapshot)===prior&&j(node.snapshot)===next&&(h.cursor!==id||j(session.state)===j(after.state));
      if(!matches(h,session))return;
      markReceipts.set(node,{parent,matches,samePredecessor:()=>markReceipts.get(parent)===previous,
        proof:Object.freeze({schema:1,source:'visible-state',status:'PROVED_LOGICAL',origin:'guided',parent:parent.id,move:exact})});
      return true
    }catch(_){return}
  }
  const nonogram=Object.freeze({
    recordGuidedEvidence,restoreGuidedEvidence,
    prepareTransactionEvidence:prepareMark,transactionEvidence:markProof,
    transactionAssessment:markAssessment,transactionPathAssessments:markPath,
    createGeneratedSession(diff,g){
      if(!g||g.game!=='nonogram'||!g.puzzle)throw new Error('Invalid nonogram generated session input');
      const L=nonogramLogic(),p=L.validatePuzzle(g.puzzle);
      if(g.validationState!=null&&(!g.validationState||!Array.isArray(g.validationState.solutionGrid)))throw new Error('Invalid nonogram validation state');
      return {
        game:'nonogram',diff,difficultyProfile:cloneJson(g.difficultyProfile),generationStats:cloneJson(g.generationStats),generated:true,unique:g.unique!==false,completed:false,
        seed:g.seed??null,generatorVersion:g.generatorVersion??null,fingerprint:g.fingerprint??g.generationStats?.fingerprint??null,
        puzzle:cloneJson(p),validationState:cloneJson(g.validationState),state:L.createState(p)
      }
    },
    snapshot(session){
      if(session?.game!=='nonogram')throw new Error('Invalid nonogram session');
      return {game:'nonogram',state:cloneGrid(session.state)}
    },
    applySnapshot(session,snapshot){
      if(snapshot?.game!=='nonogram')return false;
      const L=nonogramLogic();session.state=L.createState(session.puzzle,snapshot.state);return true
    },
    hasProgress(session){const L=nonogramLogic();return !!session?.state?.some(row=>row.some(v=>v!==L.UNKNOWN))},
    resetState(session){const L=nonogramLogic();session.state=L.createState(session.puzzle);return true},
    reasoningView(session){
      if(!session||session.game!=='nonogram')throw new Error('Invalid nonogram session');
      const L=nonogramLogic(),p=L.validatePuzzle(session.puzzle),state=L.validateState(p,session.state);
      return {game:'nonogram',publicPuzzle:cloneJson(p),visibleState:{game:'nonogram',state:cloneGrid(state)},metadata:{source:'nonogram-session-lifecycle',visibleOnly:true}}
    },
    historyChanges(before,after){return matrixChanges(before,after,'state')},
    normalizeHistoryAction(_session,action,changes){
      const out={...action};
      if(out.type==='MOVE'&&changes.length===1){const ch=changes[0];out.type='SET_NONOGRAM_CELL';out.target={row:ch.row,column:ch.column};out.state=ch.to}
      return out
    },
    validateVictory(session){
      const L=nonogramLogic(),solved=!!session&&session.game==='nonogram'&&L.isSolved(session.puzzle,session.state);
      return Object.freeze({solved,reasonKey:solved?null:'nonogramIncomplete'})
    },
    applyLogicalMove(session,move){
      if(!session||session.game!=='nonogram')throw new Error('Invalid nonogram session');
      const L=nonogramLogic();
      if(move?.techniqueId!=null){session.state=L.applyLogicalMove(session.puzzle,session.state,move);return {state:cloneGrid(session.state)}}
      if(!Array.isArray(move?.effects)||!move.effects.length)throw new Error('Nonogram user LogicalMove requires effects');
      const next=cloneGrid(session.state),seen=new Set();
      for(const effect of move.effects){
        if(effect?.type!=='SET_CELL'||effect.target?.kind!=='cell')throw new Error('Unsupported Nonogram user LogicalMove effect');
        const cell=nonogramCellFromId(effect.target.id);if(!cell)throw new Error(`Invalid Nonogram cell id ${effect.target?.id}`);
        const [r,c]=cell;if(r<0||r>=session.puzzle.rows||c<0||c>=session.puzzle.cols)throw new Error(`Nonogram cell ${effect.target.id} is outside puzzle`);
        const state=Number(effect.state);if(![L.UNKNOWN,L.FILLED,L.EMPTY].includes(state))throw new Error('Invalid Nonogram user cell state');
        if(seen.has(effect.target.id))throw new Error(`Duplicate Nonogram user cell effect ${effect.target.id}`);seen.add(effect.target.id);next[r][c]=state
      }
      session.state=next;return {state:cloneGrid(session.state)}
    },
    createCellMove:nonogramUserMove
  });
  const patches=Object.freeze({
    recordFirstAssessment(s,rec){initialManual(s,rec,'patches','PATCH_RECTANGLE',paintedRectangle)},
    createGeneratedSession(diff,g){if(!g)throw new Error('Invalid patches generated session input');return {...commonSession('patches',diff,g),n:g.n,reg:g.reg,ids:g.ids,cellsBy:g.cellsBy,clues:g.clues,paint:Array.from({length:g.n},()=>Array(g.n).fill(null)),patchSelectedRects:{},patchLogicEvidence:emptyPatchEvidence(),pal:[...PATCH_PALETTE],active:g.ids[0]}},
    snapshot(session){return {game:'patches',paint:cloneGrid(session.paint),patchSelectedRects:cloneJson(session.patchSelectedRects||{}),patchLogicEvidence:cloneJson(session.patchLogicEvidence||emptyPatchEvidence())}},
    applySnapshot(session,snapshot){if(snapshot?.game!=='patches')return false;session.paint=cloneGrid(snapshot.paint);session.patchSelectedRects=cloneJson(snapshot.patchSelectedRects||{});session.patchLogicEvidence=cloneJson(snapshot.patchLogicEvidence||emptyPatchEvidence());return true},
    hasProgress(session){return !!session.paint?.flat?.().some(v=>v!==null)},
    resetState(session){session.paint=Array.from({length:session.n},()=>Array(session.n).fill(null));session.patchSelectedRects={};session.patchLogicEvidence=emptyPatchEvidence();return true},
    historyChanges(before,after){return matrixChanges(before,after,'paint')},
    normalizeHistoryAction:singleCellAction('SET_REGION_CELL'),
    validateVictory(session,options={}){
      if(!session||session.game!=='patches')return Object.freeze({solved:false,reasonKey:'patchAll'});
      if(options.strictGeneratedSolution===true){
        const solved=Array.isArray(session.paint)&&Array.isArray(session.reg)&&session.paint.every((row,r)=>row.every((value,c)=>value===session.reg?.[r]?.[c]));
        return Object.freeze({solved,reasonKey:solved?null:'patchAll'})
      }
      const n=Number(session.n)||0,paint=session.paint,ids=session.ids||[],clues=session.clues||{};
      if(!Array.isArray(paint)||!paint.every(row=>Array.isArray(row)&&row.every(v=>v!==null)))return Object.freeze({solved:false,reasonKey:'patchAll'});
      const cluePositions=new Map(ids.map(id=>[clues[id].pos.join(','),id]));
      for(const id of ids){
        const cells=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(paint[r][c]===id)cells.push([r,c]);
        if(!cells.length)return Object.freeze({solved:false,reasonKey:'patchEach'});
        const own=clues[id].pos;
        if(!cells.some(([r,c])=>r===own[0]&&c===own[1]))return Object.freeze({solved:false,reasonKey:'patchOwn'});
        if(cells.some(([r,c])=>cluePositions.has(`${r},${c}`)&&cluePositions.get(`${r},${c}`)!==id))return Object.freeze({solved:false,reasonKey:'patchTwo'});
        const set=new Set(cells.map(x=>x.join(','))),seen=new Set([cells[0].join(',')]),queue=[cells[0]];
        while(queue.length){const [r,c]=queue.pop();for(const [rr,cc] of [[r+1,c],[r-1,c],[r,c+1],[r,c-1]]){const key=`${rr},${cc}`;if(set.has(key)&&!seen.has(key)){seen.add(key);queue.push([rr,cc])}}}
        if(seen.size!==cells.length)return Object.freeze({solved:false,reasonKey:'patchConnected'});
        const clue=clues[id],shape=patchShape(cells);
        if(shape==='libre')return Object.freeze({solved:false,reasonKey:'patchRect'});
        if((clue.mode==='both'||clue.mode==='size')&&cells.length!==clue.size)return Object.freeze({solved:false,reasonKey:'patchSize'});
        if((clue.mode==='both'||clue.mode==='shape')&&shape!==clue.shape)return Object.freeze({solved:false,reasonKey:'patchShape'});
      }
      return Object.freeze({solved:true,reasonKey:null});
    }
  });

  return Object.freeze({VERSION,PATCH_PALETTE,queens,tango,sudoku,patches,nonogram});
});
