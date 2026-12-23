/*
 * QUADLUD — canonical move qualification and trust-boundary bridge
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Proprietary software. Copying, modification, redistribution or exploitation
 * without prior written authorization is prohibited.
 */
(function(root,factory){
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.QuadludMoveTrust=api;
  if(typeof document!=='undefined')api.installBrowserBridge();
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
  'use strict';
  const attest=(function integrity(){
 const json=JSON.stringify,format='3.2.1/expert-r4/2';
 const coordinate=i=>Number.isInteger(i)&&i>=0&&i<6;
 function encode(s,h,n){
  try{
   const a=n.action,p=h.nodes[n.parent],start=h.nodes.h0,r=a.reasoning;
   if(s.game!=='tango'||s.diff!=='expert'||s.training||s.n!==6||!s.attemptId||
      h!==s.moveHistory||h.schema!==1||h.nodes[n.id]!==n||p===n||p.id!==n.parent||
      !p.children.includes(n.id)||n.error||a.type!=='COACH_APPLY'||a.game!=='tango'||
      a.coachStage!==3||a.coachFlowVersion!==8||!Number.isFinite(a.at)||
      r.schema!==2||r.game!=='tango'||r.source!=='tango-inference-engine'||
      r.humanProofPolicy!=='tango-human-proof-minimal-v4'||!r.humanProofKind||!r.rule||
      !Array.isArray(r.premises)||!r.premises.length||!Array.isArray(r.conclusions))return null;
   const {target,value}=r.selectedMove,[row,column]=target;
   if(target.length!==2||!coordinate(row)||!coordinate(column)||![0,1].includes(value)||
      !r.conclusions.some(c=>c.type==='VALUE'&&json(c.cell)===json(target)&&c.value===value)||
      p.snapshot.game!=='tango'||p.snapshot.state[row][column]!==-1||
      json(a.changes)!==json([{row,column,from:-1,to:value}]))return null;
   const after=p.snapshot.state.map(line=>line.slice());after[row][column]=value;
   if(n.snapshot.game!=='tango'||json(after)!==json(n.snapshot.state)||
      n.snapshot.tangoPendingCell!==null||json(n.snapshot.tangoDerivedRelations)!=='[]')return null;
   // No cursor, child preference, or other mutable bookkeeping in the binding.
   return format+'/'+globalThis.DifficultyRating.fingerprintCanonical({format,attempt:s.attemptId,started:s.startedAt,game:s.game,level:s.diff,
     givens:[...s.givens].sort((a,b)=>a-b),edges:s.edges,initial:start.snapshot,
     rootAt:start.action.at,parent:p.id,parentAt:p.action.at,before:p.snapshot,
     id:n.id,action:a,after:n.snapshot})
  }catch{return null}
 }
 function issue(s,h,parent,before,reasoning){
  const n=h.nodes[h.cursor];
  if(h!==s.moveHistory||n.parent!==parent.id||h.nodes[parent.id]!==parent||
    json(parent.snapshot)!==before||json(n.action.reasoning)!==json(reasoning)||
    json(n.snapshot.state)!==json(s.state))return false;
  const value=encode(s,h,n);
  if(!value)return false;
  n.expertIntegrity=value;
  return true
 }
 function read(s,h,n){
  if(n.expertIntegrity===undefined&&!(s?.game==='tango'&&s.diff==='expert'&&!s.training&&
    (n.action?.type==='COACH_APPLY'||n.action?.coachFlowVersion===8||n.qualification?.origin==='guided')))return null;
  if(typeof n.expertIntegrity!=='string'||n.expertIntegrity!==encode(s,h,n))
   return {schema:1,status:'LEGAL_UNPROVED',source:'visible-state',origin:'guided',assessment:'unknown',reason:'expert-integrity'};
  return null // Retain the normal gates. Matching does not grant authority.
 }
 return {issue,read}
})();
  const VERSION=5,SCHEMA=1;
  const STATUS=Object.freeze({PROVED_LOGICAL:'PROVED_LOGICAL',LEGAL_UNPROVED:'LEGAL_UNPROVED',CONTRADICTORY:'CONTRADICTORY',INVALID:'INVALID'});
  const GUIDED_ACTION_TYPES=Object.freeze(['COACH_APPLY','LEARNING_GUIDED']);
  const CANONICAL_NODE_STATUSES=Object.freeze([STATUS.PROVED_LOGICAL,STATUS.LEGAL_UNPROVED,STATUS.CONTRADICTORY]);
  function guidedAction(action){return GUIDED_ACTION_TYPES.includes(String(action?.type||''))}
  function logicalStatus(justification){return justification?.logicalStatus??justification?.detail?.logicalStatus??null}
  function contradictionEvidence(justification){return justification?.contradiction??justification?.detail?.contradiction??null}
  function isCanonicalQualification(value){return !!value&&value.schema===SCHEMA&&CANONICAL_NODE_STATUSES.includes(value.status)&&value.source==='visible-state'&&['player','guided'].includes(value.origin)}
  function transactionQualification({proof,reason}={}){
    return {schema:SCHEMA,status:proof?.status||STATUS.LEGAL_UNPROVED,source:'visible-state',origin:proof?.origin||'player',
      assessment:proof?'evaluated':'unknown',...(!proof&&reason?{reason}:{})}
  }
  // A veto, never a source of authority. Only follow explicit board dependencies.
  const assessment=n=>n.placement?root.QuadludTangoPlacement?.read(n):n.justification;
  const deduction=n=>assessment(n)?.detail?.deduction;
  function checkInputs(n,start,accept){
    const ps=deduction(n)?.premises;
    if(!Array.isArray(ps)||!ps.length)return false;
    for(const p of ps){
      if(p?.source!=='given'&&p?.source!=='board')continue;
      if(p.kind!=='VALUE'||!Array.isArray(p.cell)||p.cell.length!==2||
         !p.cell.every(i=>Number.isInteger(i)&&i>=0&&i<6))return false;
      const [r,c]=p.cell;
      if(p.source==='given'){
        if(start?.snapshot?.state?.[r]?.[c]!==p.value)return false;
      }else if(![0,1].includes(p.value)||p.hypothesis||!accept(6*r+c,p.value))return false;
    }
    return true;
  }
  function verifiedWriter(n,q,r,c,from,v){
    const a=n.action;
    if(q?.status!==STATUS.PROVED_LOGICAL||a?.game!=='tango'||!Array.isArray(a.changes)||
       !a.changes.some(x=>x?.row===r&&x.column===c&&x.from===from&&x.to===v))return false;
    if(a.type==='COACH_APPLY')return true;
    const j=assessment(n),d=j?.detail?.deduction;
    return a.type==='SET_SYMBOL'&&j?.status==='justified'&&j.source==='visible-state'&&
      Array.isArray(d?.premises)&&d.premises.length>0&&Array.isArray(d.conclusions)&&
      d.conclusions.some(x=>x?.type==='VALUE'&&x.cell?.[0]===r&&x.cell?.[1]===c&&x.value===v);
  }
  const linked=(parent,n)=>parent?.snapshot?.game==='tango'&&parent.id===n.parent&&
    Array.isArray(parent.children)&&parent.children.includes(n.id);
  const startNode=n=>n?.id==='h0'&&n.action?.type==='START'&&n.parent==null;
  // Individual reads walk just this node's lineage, never a cached cursor.
  function supportedValues(node,h,owner){
    const nodes=h?.nodes,seen=new Set(),needed=new Map();
    const collect=(key,v)=>{
      if(needed.has(key)&&needed.get(key)!==v)return false;
      needed.set(key,v);return true;
    };
    if(h?.schema!==1||nodes?.[node.id]!==node||!checkInputs(node,nodes.h0,collect))return false;
    let child=node;
    while(child.id!=='h0'){
      const n=nodes[child.parent];
      if(!linked(n,child)||seen.has(n))return false;
      seen.add(n);
      const parent=nodes[n.parent];let manual=false;
      for(const [key,v] of needed){
        const r=Math.floor(key/6),c=key%6;
        if(n.snapshot.state?.[r]?.[c]!==v||n.id==='h0')return false;
        const from=parent?.snapshot?.state?.[r]?.[c];
        if(from===v)continue;
        const guided=n.action?.type==='COACH_APPLY';
        const q=guided?qualificationForNode(n,undefined,h,owner):historical(n,n.justification,h,owner);
        if(!verifiedWriter(n,q,r,c,from,v))return false;
        manual ||= !guided;
        needed.delete(key);
      }
      if(manual&&!checkInputs(n,nodes.h0,collect))return false;
      child=n;
    }
    return !needed.size&&startNode(child);
  }
  // Private to one ordered boundary pass. Each requested cell advances at
  // most once per edge. Read snapshots too, so a missing delta cannot hide a change.
  function orderedValues(path,h,latest=null){
    const cells=new Map(),accepted=[];
    let valid=h.schema===1&&startNode(path[0])&&h.nodes.h0===path[0],index=0;
    function accept(key,v){
      // Only for the live projection. Even restoring the same value later
      // cannot make a future writer the source of an earlier deduction.
      if(latest&&latest[key]>=index)return false;
      const r=Math.floor(key/6),c=key%6;
      const slot=cells.get(key),last=index-1;
      const value=path[last].snapshot.state?.[r]?.[c];
      if(value!==v)return false;
      // Walk only the new interval, stopping at its most recent change.
      // A cell without a writer cannot justify a board premise.
      let verified=slot?.verified??false;
      for(let i=last;i>(slot?.at??0);i--){
        const from=path[i-1].snapshot.state?.[r]?.[c];
        if(from!==value){
          verified=verifiedWriter(path[i],accepted[i],r,c,from,value);
          break;
        }
      }
      cells.set(key,{at:last,verified});
      return verified;
    }
    return {
      advance(i){
        index=i;
        valid=valid&&h.nodes[path[i].id]===path[i]&&linked(path[i-1],path[i]);
      },
      supports:n=>valid&&checkInputs(n,path[0],accept),
      record(q){accepted[index]=q}
    };
  }
  function inactive(reason){
    return {schema:SCHEMA,status:STATUS.LEGAL_UNPROVED,source:'visible-state',
      origin:'player',assessment:'unknown',reason};
  }
  const queenProof=n=>n?.action?.type==='COACH_APPLY'?n.action.reasoning:n?.justification?.detail?.deduction;
  function locked(n){
    if(n?.action?.game!=='queens')return false;
    const d=queenProof(n),p=d?.premises?.[0];
    return d?.rule==='LOCKED_UNIT'&&p?.kind==='candidate_set'&&Array.isArray(p.excluded)&&
      p.excluded.some(f=>!f?.dependencies?.length);
  }
  // Cursor: last writer on this branch. History: last writer at each step.
  function queenProjection(path,h,owner,atMove=false){
    const result=new Map(),size=path[0].snapshot.state?.length;
    if(owner&&owner.game!=='queens')return result;
    if(!Number.isInteger(size)||size<1||size>64)return result;
    const cell=c=>Array.isArray(c)&&c.length===2&&c.every(x=>Number.isInteger(x)&&x>=0&&x<size);
    const key=([r,c])=>r*size+c,latest=new Int32Array(size*size);
    for(let i=0;i<path.length;i++){
      const n=path[i],prev=path[i-1],grid=n.snapshot.state;
      if(!Array.isArray(grid)||grid.length!==size||
         i&&(!Array.isArray(prev.children)||!prev.children.includes(n.id)))return result;
      for(let r=0;r<size;r++){
        if(!Array.isArray(grid[r])||grid[r].length!==size)return result;
        for(let c=0;c<size;c++){
          if(![0,1,2].includes(grid[r][c]))return result;
          if(!atMove&&i&&prev.snapshot.state[r][c]!==grid[r][c])latest[r*size+c]=i;
        }
      }
    }
    const supported=new Set();
    for(let i=1;i<path.length;i++){
      const n=path[i],a=n.action,d=queenProof(n),prev=path[i-1].snapshot.state;
      // Advance by snapshot delta, never by a declaration in the action.
      if(atMove)for(let r=0;r<size;r++)for(let c=0;c<size;c++){
        if(prev[r][c]===n.snapshot.state[r][c])continue;
        const k=r*size+c;
        latest[k]=i;
        supported.delete(k);
      }
      let q=assessNode(n,undefined,h,owner,false,null);
      if(q?.status===STATUS.PROVED_LOGICAL&&a?.game==='queens'){
        const guided=a.type==='COACH_APPLY',j=n.justification;
        const proved=guided?guidedShape(n):j?.source==='visible-state'&&j.status==='justified'&&!n.error;
        const targets=new Set();
        if(proved&&d?.schema===2&&d.game==='queens'&&d.source==='queens-inference-engine'&&
           d.rule&&Array.isArray(d.premises)&&d.premises.length&&Array.isArray(d.conclusions)){
          for(const x of d.conclusions)if(x?.value===1&&cell(x.cell))targets.add(key(x.cell));
        }
        const writes=[];
        if(Array.isArray(a.changes))for(const ch of a.changes){
          const pos=[ch?.row,ch?.column];
          if(cell(pos)&&ch.to===1&&ch.from===0&&prev[ch.row][ch.column]===0&&
             n.snapshot.state[ch.row][ch.column]===1&&latest[key(pos)]===i&&targets.has(key(pos))&&
             (guided||cell(j.target)&&key(j.target)===key(pos)))writes.push(key(pos));
        }
        if(locked(n)){
          const p=d.premises?.[0];
          const valid=writes.length&&d.premises.length===1&&p.excluded.every(f=>{
              if(f?.kind!=='fact'||!cell(f.cell)||f.value!==1||f.hypothesis!==false||!Array.isArray(f.dependencies))return false;
              const [r,c]=f.cell,k=key(f.cell);
              // Automatically derived Xs are not manual exclusions on the board.
              if(f.dependencies.length)return prev[r][c]===0;
              return prev[r][c]===1&&latest[k]<i&&supported.has(k);
            });
          if(!valid)q=inactive('unverified-locked-exclusion');
        }
        if(q.status===STATUS.PROVED_LOGICAL)for(const k of writes)supported.add(k);
      }
      result.set(n,q);
    }
    return result;
  }
  // One projection for all manual placements on this cursor's branch.
  // trustBoundary separately checks each prefix without consulting the future.
  const patchMove=n=>n?.action?.game==='patches'&&n.action.type==='PATCH_RECTANGLE';
  // CELL_SINGLETON is a claim about the public domains before the placement.
  function singletonParent(node,d,h,owner){
    const parent=h?.nodes?.[node.parent],prev=parent?.snapshot,cell=d.explanationData?.cell;
    const {region,rectangle}=node.action,engine=root.PatchesLogic;
    if(!engine||owner?.game!=='patches'||!parent||parent.id!==node.parent||
       h.nodes[node.id]!==node||!Array.isArray(parent.children)||!parent.children.includes(node.id)||
       prev?.game!=='patches'||!Array.isArray(prev.paint)||!rectangle||
       !Array.isArray(cell)||cell.length!==2||!cell.every(v=>Number.isInteger(v)&&v>=0&&v<owner.n)||
       prev.paint[cell[0]]?.[cell[1]]!==null||!Array.isArray(d.premises)||!Array.isArray(d.conclusions))return false;
    const {rectKey}=engine.helpers,key=rectKey(rectangle),selected=node.snapshot?.patchSelectedRects?.[region];
    if(!selected||rectKey(selected)!==key||!d.conclusions.some(c=>c?.type==='SELECTED_RECT'&&
       c.clue===region&&c.rectangle&&rectKey(c.rectangle)===key))return false;
    let domains;
    try{domains=engine.createSession({n:owner.n,ids:owner.ids,clues:owner.clues,paint:prev.paint,
      selectedRects:prev.patchSelectedRects,logicEvidence:prev.patchLogicEvidence})}
    catch(_){return false}
    if(domains.owner(cell)||d.premises.length!==domains.ids.length)return false;
    let found=false;
    for(const id of domains.ids){
      const p=d.premises.find(x=>x?.kind==='CANDIDATE_SET'&&x.clue===id),active=domains.activeCandidates(id);
      if(!Array.isArray(p?.remaining)||p.remaining.length!==active.length)return false;
      for(const [index,candidate] of active.entries()){
        if(p.remaining[index]!==candidate.key)return false;
        if(!candidate.cells.some(([r,c])=>r===cell[0]&&c===cell[1]))continue;
        if(found||id!==region||candidate.key!==key)return false;
        found=true;
      }
    }
    return found;
  }
  // Keep only original, still active writers. Later paint cannot repair an old certificate.
  function patchProjection(path,h,owner){
    const result=new Map(),size=owner?.n;
    if(owner?.game!=='patches'||!Number.isInteger(size)||size<5||size>10)return result;
    const latest=new Int32Array(size*size),writers=new Int32Array(size*size);
    for(let i=0;i<path.length;i++){
      const grid=path[i].snapshot.paint,prev=path[i-1];
      if(!Array.isArray(grid)||grid.length!==size||
         i&&(!Array.isArray(prev.children)||!prev.children.includes(path[i].id)))return result;
      for(let r=0;r<size;r++){
        if(!Array.isArray(grid[r])||grid[r].length!==size)return result;
        for(let c=0;c<size;c++)if(i&&prev.snapshot.paint[r][c]!==grid[r][c])latest[r*size+c]=i;
      }
    }
    const engine=root.PatchesLogic;
    function retained(i,n){
      const {region,rectangle}=n.action,d=n.justification?.detail?.deduction;
      const prev=path[i-1].snapshot,selected=n.snapshot.patchSelectedRects?.[region];
      if(!rectangle||!selected||!engine)return false;
      const {rectKey,rectCells}=engine.helpers,key=rectKey(rectangle);
      if(rectKey(selected)!==key||!['r0','r1','c0','c1'].every(k=>
         Number.isInteger(rectangle[k])&&rectangle[k]>=0&&rectangle[k]<size)||
         rectangle.r0>rectangle.r1||rectangle.c0>rectangle.c1)return false;
      if(!rectCells(rectangle).every(([r,c])=>n.snapshot.paint[r][c]===region&&
         latest[r*size+c]<=i))return false;
      if(d?.rule!=='CELL_SINGLETON')return true;
      const cell=d.explanationData?.cell;
      if(!Array.isArray(cell)||cell.length!==2||!cell.every(x=>Number.isInteger(x)&&x>=0&&x<size)||
         prev.paint[cell[0]][cell[1]]!=null||!Array.isArray(d.premises)||
         !d.conclusions?.some(x=>x?.type==='SELECTED_RECT'&&x.clue===region&&
           x.rectangle&&rectKey(x.rectangle)===key))return false;
      let lost=false;
      const paint=prev.paint.map((row,r)=>row.map((id,c)=>{
        if(id==null)return null;
        const k=r*size+c,w=writers[k];
        if(w&&latest[k]===w&&result.get(path[w])?.status===STATUS.PROVED_LOGICAL)return id;
        lost=true;return null;
      }));
      if(!lost)return true;
      // Only recompute public domains for the original witness cell, no move search.
      let domains;
      try{domains=engine.createSession({n:size,clues:owner.clues,ids:owner.ids,paint})}
      catch(_){return false}
      let found=false;
      for(const id of domains.ids){
        const p=d.premises.find(x=>x?.kind==='CANDIDATE_SET'&&x.clue===id);
        if(!Array.isArray(p?.remaining))return false;
        for(const candidate of domains.activeCandidates(id)){
          if(!candidate.cells.some(([r,c])=>r===cell[0]&&c===cell[1]))continue;
          if(id!==region||candidate.key!==key||!p.remaining.includes(key))return false;
          found=true;
        }
      }
      return found;
    }
    for(let i=1;i<path.length;i++){
      const n=path[i],q=assessNode(n,undefined,h,owner,false,null);
      result.set(n,patchMove(n)&&q?.status===STATUS.PROVED_LOGICAL&&!retained(i,n)
        ?inactive('inactive-rectangle-evidence'):q);
      for(let r=0;r<size;r++)for(let c=0;c<size;c++)
        if(path[i-1].snapshot.paint[r][c]!==n.snapshot.paint[r][c])writers[r*size+c]=i;
    }
    return result;
  }
  const digitMove=n=>n?.action?.game==='sudoku'&&n.action.type==='SET_DIGIT';
  // The engine numbers facts on the public input, with the target cleared.
  function digitParent(n,j,h){
    const p=h?.nodes?.[n.parent],a=n.action,ch=a.changes?.[0],d=j?.detail?.deduction;
    if(!p||p.id!==n.parent||h.nodes[n.id]!==n||!Array.isArray(p.children)||!p.children.includes(n.id)||
       p.snapshot?.game!=='sudoku'||n.snapshot?.game!=='sudoku'||!Array.isArray(a.changes)||a.changes.length!==1||
       !ch||!ch.to||j?.status!=='justified'||j.source!=='visible-state'||d?.source!=='sudoku-inference-engine'||
       d.schema!==2||d.game!=='sudoku'||!Array.isArray(d.dependencies)||!d.dependencies.length)return false;
    const {row:r,column:c}=ch,prev=p.snapshot.state,next=n.snapshot.state;
    if(!Number.isInteger(r)||r<0||r>=6||!Number.isInteger(c)||c<0||c>=6||
       !Array.isArray(prev)||prev.length!==6||!Array.isArray(next)||next.length!==6||
       prev[r]?.[c]!==ch.from||next[r]?.[c]!==ch.to||ch.from===ch.to||
       !Number.isInteger(ch.to)||ch.to<1||ch.to>6||j.target?.[0]!==r||j.target?.[1]!==c||
       d.target?.row!==r||d.target?.column!==c||!Array.isArray(d.conclusions)||
       !d.conclusions.some(x=>x?.type==='VALUE'&&x.cell?.[0]===r&&x.cell?.[1]===c&&x.value===ch.to))return false;
    let key='';
    for(let y=0;y<6;y++){
      if(!Array.isArray(prev[y])||prev[y].length!==6||!Array.isArray(next[y])||next[y].length!==6)return false;
      for(let x=0;x<6;x++){
        const v=prev[y][x],target=y===r&&x===c;
        if(!Number.isInteger(v)||v<0||v>6||!target&&next[y][x]!==v)return false;
        key+=target?0:v;
      }
    }
    return d.parentDigits===key;
  }
  // Fact IDs restart at F1 on each neutralized parent (SudokuLogic.seedValueFacts).
  // Only the final dependency list selects inputs, never the full search trace.
  function digitProjection(path,h,owner){
    const result=new Map(),latest=new Int32Array(36);
    if(owner&&owner.game!=='sudoku')return result;
    for(let i=0;i<path.length;i++){
      const n=path[i],grid=n.snapshot.state,prev=path[i-1];
      if(!Array.isArray(grid)||grid.length!==6||i&&
         (!Array.isArray(prev.children)||!prev.children.includes(n.id)))return result;
      for(let r=0;r<6;r++){
        if(!Array.isArray(grid[r])||grid[r].length!==6)return result;
        for(let c=0;c<6;c++){
          const v=grid[r][c];
          if(!Number.isInteger(v)||v<0||v>6)return result;
          if(i&&prev.snapshot.state[r][c]!==v)latest[r*6+c]=i;
        }
      }
    }
    function live(i,n){
      const {row:r,column:c}=n.action.changes[0],prev=path[i-1].snapshot.state,d=n.justification.detail.deduction;
      if(latest[6*r+c]!==i)return false;
      const inputs=new Set(d.dependencies);
      let fact=0;
      for(let k=0;k<36;k++){
        const y=Math.floor(k/6),x=k%6;
        if(k===6*r+c)continue;
        if(!prev[y][x]||!inputs.has('F'+(++fact)))continue;
        const writer=latest[k];
        if(writer>=i||writer&&result.get(path[writer])?.status!==STATUS.PROVED_LOGICAL)return false;
      }
      return true;
    }
    for(let i=1;i<path.length;i++){
      const n=path[i],q=assessNode(n,undefined,h,owner,false,null);
      result.set(n,digitMove(n)&&q?.status===STATUS.PROVED_LOGICAL&&!live(i,n)
        ?inactive('inactive-digit-evidence'):q);
    }
    return result;
  }
  function cursorQualifications(h,owner){
    const nodes=h?.nodes,path=[],seen=new Set(),result=new Map();
    if(h?.schema!==1||!nodes||owner&&owner.moveHistory!==h)return result;
    const patches=nodes[h.cursor]?.snapshot?.game==='patches';
    const sudoku=nodes[h.cursor]?.snapshot?.game==='sudoku';
    const queens=nodes[h.cursor]?.snapshot?.game==='queens';
    for(let n=nodes[h.cursor];n;n=nodes[n.parent]){
      if(seen.has(n)||nodes[n.id]!==n||n.snapshot?.game!==(patches?'patches':sudoku?'sudoku':queens?'queens':'tango')||path.length>=10000)return result;
      path.push(n);seen.add(n);
      if(startNode(n))break;
    }
    if(!startNode(path.at(-1))||path[0]?.id!==h.cursor)return result;
    path.reverse();
    if(patches)return patchProjection(path,h,owner);
    if(sudoku)return digitProjection(path,h,owner);
    if(queens)return queenProjection(path,h,owner);
    const latest=new Int32Array(36);
    // Snapshot deltas also catch an omitted or incomplete action.
    for(let i=1;i<path.length;i++){
      const prev=path[i-1],n=path[i];
      if(!linked(prev,n))return result;
      for(let k=0;k<36;k++){
        const r=Math.floor(k/6),c=k%6;
        const a=prev.snapshot.state?.[r]?.[c],b=n.snapshot.state?.[r]?.[c];
        if(![-1,0,1].includes(a)||![-1,0,1].includes(b))return result;
        if(a!==b)latest[k]=i;
      }
    }
    const ordered=orderedValues(path,h,latest);
    for(let i=1;i<path.length;i++){
      const n=path[i],a=n.action;
      ordered.advance(i);
      let q=assessNode(n,undefined,h,owner,false,ordered);
      if(a?.type==='SET_SYMBOL'&&q?.status===STATUS.PROVED_LOGICAL){
        const ch=a.changes?.[0];
        if(a.changes?.length!==1||!ch||latest[6*ch.row+ch.column]!==i||
           ![0,1].includes(ch.to)||n.snapshot.state[ch.row]?.[ch.column]!==ch.to)
          q=inactive('superseded-placement');
      }
      ordered.record(q);result.set(n,q);
    }
    return result;
  }
  function qualificationForNode(node,justification=node?.justification,history,owner,broken=false){
    const session=owner||(typeof current!=='undefined'?current:null);
    const h=history||session?.moveHistory;
    if(h&&(patchMove(node)||digitMove(node)||locked(node)||node?.action?.game==='tango'&&node.action.type==='SET_SYMBOL')&&
       justification===node.justification&&!broken)
      return cursorQualifications(h,session).get(node)||inactive('outside-active-path');
    return assessNode(node,justification,history,owner,broken,null);
  }
  function assessNode(node,justification=node?.justification,history,owner,broken,ordered){
    if(node){
      const s=owner||(typeof current!=='undefined'?current:null);
      const refusal=attest.read(s,history||s?.moveHistory,node);
      if(refusal)return refusal;
      // Necessary premises only. Never promote a declaration on this check.
      const a=node.action,r=a?.reasoning;
      if(a?.game==='tango'&&a.type==='COACH_APPLY'&&r?.rule==='RELATION_PROPAGATION'){
        const ps=r.premises;
        if(!Array.isArray(ps)||!ps.some(p=>p?.kind==='VALUE')||!ps.some(p=>p?.kind==='RELATION'))
          return {schema:SCHEMA,status:STATUS.LEGAL_UNPROVED,source:'visible-state',origin:'guided',
            assessment:'unknown',reason:'missing-propagation-premise'};
      }
    }
    const result=historical(node,justification,history,owner,broken);
    if(patchMove(node)&&result?.status===STATUS.PROVED_LOGICAL&&justification?.detail?.deduction?.rule==='CELL_SINGLETON'){
      const session=owner||(typeof current!=='undefined'?current:null);
      if(!singletonParent(node,justification.detail.deduction,history||session?.moveHistory,session))
        return inactive('unverified-singleton-parent');
    }
    if(digitMove(node)&&result?.status===STATUS.PROVED_LOGICAL&&
       !digitParent(node,justification,history||owner?.moveHistory||(typeof current!=='undefined'?current?.moveHistory:null)))
      return inactive('unverified-digit-parent');
    if(node?.action?.game==='tango'&&node.action.type==='SET_SYMBOL'&&result?.status===STATUS.PROVED_LOGICAL){
      const session=owner||(typeof current!=='undefined'?current:null);
      const ps=deduction(node)?.premises,h=history||session?.moveHistory;
      if(Array.isArray(ps)&&ps.some(p=>p?.source==='board'||p?.source==='given')&&
         !(ordered?ordered.supports(node):h?supportedValues(node,h,session):!ps.some(p=>p?.source==='board')))
        return {...result,status:STATUS.LEGAL_UNPROVED,assessment:'unknown',reason:'unverified-board-premise'};
    }
    return result;
  }
  // Lab: necessary structure only. Never issue a permission or replay a move.
  function guidedShape(node){
    const a=node.action,r=a?.reasoning,g=node.snapshot?.game;
    if(a?.type!=='COACH_APPLY'||a.game!==g||r?.schema!==2||r.game!==g||
       r.source!==g+'-inference-engine'||typeof r.rule!=='string'||!r.rule.trim()||
       !Array.isArray(r.premises)||!r.premises.length||
       !r.premises.every(p=>typeof p?.kind==='string'&&p.kind.trim())||
       !Array.isArray(r.conclusions)||!r.conclusions.length||!Array.isArray(a.changes))return false;
    const cell=c=>Array.isArray(c)&&c.length===2&&c.every(x=>Number.isInteger(x)&&x>=0);
    const same=(c,d)=>cell(c)&&cell(d)&&c[0]===d[0]&&c[1]===d[1];
    const delta=(c,v)=>cell(c)&&Number.isInteger(v)&&a.changes.some(d=>d?.row===c[0]&&d.column===c[1]&&
      d.to===v&&d.from!==v)&&(g==='patches'?node.snapshot.paint:node.snapshot.state)?.[c[0]]?.[c[1]]===v;
    return r.conclusions.some(c=>{
      if(!c)return false;
      if(g==='sudoku')return c.type==='VALUE'&&r.action?.type==='PLACE_DIGIT'&&
        r.action.value===c.value&&same(c.cell,[r.target?.row,r.target?.column])&&delta(c.cell,c.value);
      if(g==='tango')return c.type==='VALUE'&&delta(c.cell,c.value)&&
        (!(a.coachFlowVersion>=7)||r.selectedMove?.value===c.value&&same(c.cell,r.selectedMove.target));
      if(g==='queens')return [1,2].includes(c.value)&&delta(c.cell,c.value);
      if(g!=='patches'||!Number.isInteger(c.clue))return false;
      if(c.type==='OWNER')return delta(c.cell,c.clue);
      const rect=node.snapshot.patchSelectedRects?.[c.clue];
      return c.type==='SELECTED_RECT'&&!!rect&&['r0','c0','r1','c1'].every(k=>
        Number.isInteger(rect[k])&&rect[k]===c.rectangle?.[k]);
    });
  }
  function historical(node,justification=node?.justification,history,owner,broken=false){
    if(!node||node.id==='h0'||node.action?.type==='START')return null;
    // Never deserialize authority for a transaction. Only the owning
    // lifecycle can supply evidence for this exact live edge.
    const adapter=root.QuadludGameSessionAdapters?.[node.snapshot?.game];
    if(node.action?.type==='LOGICAL_TRANSACTION'||adapter?.transactionEvidence){
      if(broken)return transactionQualification({reason:'broken-path'});
      return transactionQualification(adapter?.transactionAssessment?.(node,history,owner)||
        {proof:adapter?.transactionEvidence?.(node,history,owner)})
    }
    if(node.placement&&node.action?.game==='tango'&&node.action.type==='SET_SYMBOL'&&!node.error){
      const j=root.QuadludTangoPlacement?.read(node,owner,history);
      const pending=root.QuadludTangoPlacement?.pending(node);
      const valid=!pending&&j?.status==='justified'&&j.source==='visible-state';
      return {schema:SCHEMA,status:valid?STATUS.PROVED_LOGICAL:STATUS.LEGAL_UNPROVED,
        source:'visible-state',origin:'player',assessment:pending?'pending':valid?'evaluated':'unknown',
        ...(pending?{}:{at:j?.at,reason:j?.detail?.reason})};
    }
    if(node.action?.game==='queens'&&['QUEEN_CYCLE','QUEEN_DRAG'].includes(node.action.type)&&
       !node.error&&justification?.status==='unknown'&&justification.detail?.reason==='budget-exhausted')
      return inactive('budget-exhausted');
    const stored=isCanonicalQualification(node.qualification)?node.qualification:null;
    if(stored&&stored.status!==STATUS.PROVED_LOGICAL)return {...stored};
    if(!stored&&node.error)return {schema:SCHEMA,status:STATUS.CONTRADICTORY,source:'visible-state',origin:'player'};
    if((guidedAction(node.action)||stored?.origin==='guided')&&!guidedShape(node))
      return {schema:SCHEMA,status:STATUS.LEGAL_UNPROVED,source:'visible-state',origin:'guided',
        assessment:'unknown',reason:'unverified-guided-action'};
    if(stored)return {...stored};
    if(guidedAction(node.action))return {schema:SCHEMA,status:STATUS.PROVED_LOGICAL,source:'visible-state',origin:'guided'};
    const j=justification||null,logical=String(logicalStatus(j)||'');
    if(j?.status==='justified'&&j?.source==='visible-state')return {schema:SCHEMA,status:STATUS.PROVED_LOGICAL,source:'visible-state',origin:'player'};
    if(logical==='incorrect'||logical==='contradictory'||!!contradictionEvidence(j))return {schema:SCHEMA,status:STATUS.CONTRADICTORY,source:'visible-state',origin:'player'};
    return {schema:SCHEMA,status:STATUS.LEGAL_UNPROVED,source:'visible-state',origin:'player'}
  }
  function classifyAttempt({changed,node}={}){if(changed===false)return STATUS.INVALID;return qualificationForNode(node)?.status||STATUS.LEGAL_UNPROVED}
  function invalidBoundary(cursorNodeId=null){return Object.freeze({schema:SCHEMA,valid:false,boundaryNodeId:null,cursorNodeId:cursorNodeId||null,undoCount:0,untrustedPlayerCount:0,unprovedPlayerCount:0,contradictoryPlayerCount:0,firstBreakNodeId:null,firstBreakReason:'invalid-history'})}
  function trustBoundary(history,owner){
    const cursorNodeId=history?.cursor||null,nodes=history?.nodes;
    if(!cursorNodeId||!nodes||typeof nodes!=='object'||!nodes.h0||!nodes[cursorNodeId])return invalidBoundary(cursorNodeId);
    const reverse=[],seen=new Set();let node=nodes[cursorNodeId],guard=0;
    while(node&&guard++<10000){if(seen.has(node.id))return invalidBoundary(cursorNodeId);seen.add(node.id);reverse.push(node);if(node.id==='h0')break;node=node.parent?nodes[node.parent]:null}
    if(reverse.at(-1)?.id!=='h0')return invalidBoundary(cursorNodeId);
    const path=reverse.reverse();let boundaryIndex=0,broken=false,firstBreakNodeId=null,firstBreakReason=null,untrustedPlayerCount=0,unprovedPlayerCount=0,contradictoryPlayerCount=0;
    const chain=root.QuadludGameSessionAdapters?.[path[0].snapshot?.game]?.transactionPathAssessments?.(path,history,owner);
    const queens=!chain&&path[0].snapshot?.game==='queens'&&path.some(locked)
      ?queenProjection(path,history,owner,true):null;
    if(queens&&queens.size!==path.length-1)return invalidBoundary(cursorNodeId);
    const ordered=!chain&&path[0].snapshot?.game==='tango'?orderedValues(path,history):null;
    for(let i=1;i<path.length;i++){
      ordered?.advance(i);
      const item=path[i],q=queens&&locked(item)?queens.get(item):chain?transactionQualification(chain.results[i]||{reason:chain.reason}):
        assessNode(item,undefined,history,owner,broken,ordered),safe=!!q&&q.status===STATUS.PROVED_LOGICAL;
      ordered?.record(q);
      if(!broken&&safe){boundaryIndex=i;continue}
      if(!broken){broken=true;firstBreakNodeId=item.id;firstBreakReason=q?.status||STATUS.LEGAL_UNPROVED}
      if(q?.origin!=='guided'&&q?.status!==STATUS.PROVED_LOGICAL){
        untrustedPlayerCount++;
        if(q?.status===STATUS.CONTRADICTORY)contradictoryPlayerCount++;else unprovedPlayerCount++
      }
    }
    return Object.freeze({schema:SCHEMA,valid:true,boundaryNodeId:path[boundaryIndex].id,cursorNodeId,undoCount:path.length-1-boundaryIndex,untrustedPlayerCount,unprovedPlayerCount,contradictoryPlayerCount,firstBreakNodeId,firstBreakReason})
  }
  function neutralizedEvidenceKey(beforeKey,action){
    if(!beforeKey||!action||guidedAction(action)||typeof root?.auditPrimaryChange!=='function'||typeof root?.gamePedagogy!=='function')return beforeKey;
    let change,audit;try{change=root.auditPrimaryChange(action);audit=root.gamePedagogy()?.audit}catch(_){return beforeKey}
    if(!change||!audit||typeof audit.constructiveValue!=='function'||typeof audit.neutralValue!=='function'||!audit.constructiveValue(change.to))return beforeKey;
    const neutral=audit.neutralValue();if(change.from===neutral)return beforeKey;
    let snapshot;try{snapshot=JSON.parse(beforeKey)}catch(_){return beforeKey}
    const matrix=Array.isArray(snapshot?.state)?snapshot.state:Array.isArray(snapshot?.paint)?snapshot.paint:null,row=matrix?.[change.row];
    if(!Array.isArray(row)||change.column<0||change.column>=row.length||row[change.column]!==change.from)return beforeKey;
    row[change.column]=neutral;try{return JSON.stringify(snapshot)}catch(_){return beforeKey}
  }
  function attachQualification(node,justification=node?.justification){const q=historical(node,justification);if(q)node.qualification={...q};return q}
  function currentBoundary(){try{return trustBoundary(typeof current==='undefined'?null:current?.moveHistory||null,typeof current==='undefined'?null:current)}catch(_){return invalidBoundary(null)}}
  function translate(key){try{return typeof root?.tr==='function'?String(root.tr(key)):String(key)}catch(_){return String(key)}}
  function trustReturnMessage(boundary){
    const parts=[translate('reasoningAudit'),`${translate('undo')} × ${boundary?.undoCount||0}`];
    if(boundary?.unprovedPlayerCount)parts.push(`${translate('moveUnjustified')} × ${boundary.unprovedPlayerCount}`);
    if(boundary?.contradictoryPlayerCount)parts.push(`${translate('errorDetected')} × ${boundary.contradictoryPlayerCount}`);
    return parts.join(' · ')
  }
  // C01a: the v4 trust boundary remains a veto, never an undo instruction.
  // A return proposal needs separate local evidence. Limit this first adapter
  // to a single placement after a native initial state, with no earlier branch.
  const starts=new WeakMap();
  let pending=null;
  function revokeReturn(){
    if(!pending)return;
    pending=null;
    const button=root.document?.getElementById('coachReturnRoot');
    if(button)button.disabled=true
  }
  function printedClues(s){
    if(!Array.isArray(s.ids)||s.ids.length>676)return null;
    return s.ids.map(id=>{
      const {pos,mode}=s.clues[id];
      return {id,pos,mode,shape:mode==='both'||mode==='shape'?s.clues[id].shape:null,
        size:mode==='both'||mode==='size'?s.clues[id].size:null};
    });
  }
  // A displayed explanation is neither a return ticket nor a move permission.
  let explanation=null;
  function clearExplanation(){explanation=null}
  function observeExplanation(session,h,node,proof,language,state,box,detail,offer){
    if(proof.sign!=='×'||proof.delta[3]!==0)return;
    const [row,column]=proof.delta;
    const seen=explanation={session,h,node,row,column,language,state,attempt:session.attemptId,
      root:h.nodes.h0,action:node.action,seed:starts.get(session),visible:false};
    root.requestAnimationFrame(()=>root.requestAnimationFrame(()=>{
      if(explanation!==seen||pending!==offer||current!==session||root.document.hidden||
         h.nodes[h.cursor]!==node||root.lang()!==language||root.historySnapshotKey()!==state)return;
      const item=box.querySelector('.coach-error-item');
      if(!item?.isConnected||item.innerText.trim()!==root.QuadludTangoPedagogyTextFinalizer?.finalizeText(detail))return;
      const r=item.getBoundingClientRect(),style=root.getComputedStyle(item);
      if(r.width<=0||r.height<=0||r.left<0||r.top<0||r.bottom>root.innerHeight||r.right>root.innerWidth||
         style.visibility!=='visible'||Number(style.opacity)===0)return;
      seen.visible=[0.15,0.5,0.85].every(k=>item.contains(root.document.elementFromPoint(
        r.left+r.width/2,r.top+r.height*k)));
    }));
  }
  function consumeExplanation(s,before,a){
    const seen=explanation;
    clearExplanation();
    if(!seen?.visible||seen.session!==s||s.attemptId!==seen.attempt||seen.language!==root.lang()||
       s.moveHistory!==seen.h||before!==seen.state||s.completed||s.training||s.exploration?.active)return false;
    const {h,node,row,column}=seen,child=h.nodes[h.cursor],d=a.changes?.[0];
    return h.nodes.h0===seen.root&&h.nodes.h1===node&&node.action===seen.action&&
      seen.seed===rootIdentity(s,JSON.stringify(seen.root.snapshot))&&JSON.stringify(node.snapshot)===before&&
      child?.parent===node.id&&child.action===a&&a.game==='tango'&&a.type==='SET_SYMBOL'&&
      a.changes.length===1&&d.row===row&&d.column===column&&d.from===0&&d.to===1&&
      a.target?.row===row&&a.target?.column===column&&s.state[row][column]===1&&
      s.tangoPendingCell===null&&!s.tangoDerivedRelations?.length
  }
  function rootIdentity(session,key){
    if(session.game==='tango')return JSON.stringify([key,session.attemptId,session.diff,[...session.givens],session.edges]);
    if(session.game==='patches')return JSON.stringify([key,session.attemptId,session.n,printedClues(session)]);
    return session.game==='queens'?JSON.stringify([key,session.attemptId,session.n,session.reg]):key
  }
  function conflict(session,h,node){
    try{
      const seed=starts.get(session),base=h.nodes.h0;
      if(!seed||base?.id!=='h0'||base.parent!==null||session.training||session.completed||session.exploration?.active||
         node?.id!=='h1'||node.parent!=='h0'||h.cursor!==node.id||
         base.children?.length!==1||base.children[0]!==node.id||node.children?.length||
         rootIdentity(session,JSON.stringify(base.snapshot))!==seed||root.historySnapshotKey()!==JSON.stringify(node.snapshot))return null;
      if(session.game==='tango'){
        if(!session.attemptId)return null;
        const proof=root.gamePedagogy().audit.directRootConflict(base.snapshot,node.snapshot,session.empty,
          {action:node.action,givens:[...session.givens],edges:session.edges});
        return proof?.sign==='×'&&proof.delta[3]===0?proof:null
      }
      if(session.game==='patches'){
        if(!session.attemptId||h.nodes.h1!==node||node.children?.length!==0)return null;
        return root.gamePedagogy().audit.directRootConflict(base.snapshot,node.snapshot,null,
          {action:node.action,n:session.n,clues:printedClues(session)},root.lang())||null
      }
      if(session.game==='queens'){
        if(!session.attemptId||session.n!==session.reg?.length)return null;
        return root.gamePedagogy().audit.directRootConflict(base.snapshot,node.snapshot,session.empty,
          {action:node.action,reg:session.reg},root.lang())||null
      }
      const receipt=session.game==='nonogram'?
        root.QuadludGameSessionAdapters.nonogram.transactionEvidence(node,h,session):null;
      return root.gamePedagogy().audit.directRootConflict?.(base.snapshot,node.snapshot,session.empty,receipt,session.game==='nonogram'?root.lang():undefined)||null
    }catch(_){return null}
  }
  function consultUnverified(session){
    revokeReturn();
    session.hintFlow=null;
    root.clearHintFocus?.();
    const h=session.moveHistory,node=h?.nodes?.[h.cursor],proof=h&&conflict(session,h,node);
    if(!proof){
      const message=root.lang()==='fr'?'Je ne peux pas justifier un conseil sur cette position. Tu peux continuer à jouer.':
        root.lang()==='en'?'I can’t justify a hint for this position. You can keep playing.':translate('noLogicalHint');
      root.showHintNotice(message);
      return false
    }
    const language=root.lang(),mosaic=session.game==='nonogram';
    const sun=session.game==='tango';
    const direct=sun||session.game==='queens'||session.game==='patches';
    const directButton=(direct||session.game==='sudoku')?root.QuadludInitialReturn?.button(root.QuadludI18nCatalog,language,1):null;
    const directText=sun?proof.returnDetail?.[language]:proof.detail;
    if(direct&&(!directText?.trim()||!directButton)){
      root.showHintNotice(translate('errorDetected'));
      return false
    }
    const detail=direct?directText:mosaic?proof.offer?.detail:proof.cells.map(([r,c])=>root.a11yCoord(r,c)+' = '+proof.value).join(' · ');
    const title=mosaic?proof.offer?.title:null;
    if(mosaic&&(!proof.offer?.button?.trim()||typeof detail!=='string'||!detail.trim()||
       typeof title!=='string'||!title.trim())){
      root.showHintNotice(translate('errorDetected'));
      return false
    }
    root.focusVisibleErrors([proof]);
    root.showHintNotice('<b>'+(sun?translate('errorDetected'):mosaic?title:root.errorRuleTitle(proof))+'</b><div class="coach-error-item">'+detail+'</div>');
    const notice=root.document.getElementById('hintNotice'),box=notice?.querySelector('.hint-notice-text');
    if(!box||!detail||(!mosaic&&!directButton))return false;
    const button=root.document.createElement('button');
    button.type='button';button.id='coachReturnRoot';button.className='btn error-return-btn';
    button.textContent=mosaic?proof.offer.button:directButton;
    box.appendChild(button);
    const offer=pending={},rendered=box.innerHTML,source=JSON.stringify(proof),state=root.historySnapshotKey();
    if(sun)observeExplanation(session,h,node,proof,language,state,box,detail,offer);
    const initial=h.nodes.h0;
    notice.querySelector('#hintClose')?.addEventListener('click',revokeReturn,{once:true});
    button.onclick=event=>{
      if(pending!==offer||!event.isTrusted)return;
      // Consume exactly once, including a rejected, obsolete activation.
      pending=null;
      const intact=button.isConnected&&notice===root.document.getElementById('hintNotice')&&
        notice.contains(box)&&box.contains(button)&&box.innerHTML===rendered;
      button.disabled=true;
      if(!intact||root.document.querySelector('#modal,dialog[open],[aria-modal=true]')||
         current!==session||session.moveHistory!==h||h.nodes.h0!==initial||h.nodes[h.cursor]!==node||
         language!==root.lang()||state!==root.historySnapshotKey()||!root.historyCanUndo()||
         JSON.stringify(conflict(session,h,node))!==source)return;
      root.closeHintNotice();
      root.undoMoves(1);
    };
    return false
  }
  function installBrowserBridge(){
    if(!root)return false;let installed=false;
    if(typeof root.auditConstructiveChange==='function'&&root.auditConstructiveChange.__quadludE1MoveTrust!==true){
      const previous=root.auditConstructiveChange;
      const wrapped=function(action){
        try{const change=typeof root.auditPrimaryChange==='function'?root.auditPrimaryChange(action):null,audit=root.gamePedagogy?.()?.audit;if(change&&audit?.constructiveValue?.(change.to))return change}catch(_){}
        return previous(action)
      };
      wrapped.__quadludE1MoveTrust=true;root.auditConstructiveChange=wrapped;installed=true
    }
    if(typeof root.evaluateMoveJustification==='function'&&root.evaluateMoveJustification.__quadludE1MoveTrust!==true){
      const previous=root.evaluateMoveJustification;
      const wrapped=function(beforeKey,action,error=null){return previous(error?beforeKey:neutralizedEvidenceKey(beforeKey,action),action,error)};
      wrapped.__quadludE1MoveTrust=true;root.evaluateMoveJustification=wrapped;installed=true
    }
    if(typeof root.applyAuditResult==='function'&&root.applyAuditResult.__quadludE1MoveTrust!==true){
      const previous=root.applyAuditResult;
      const wrapped=function(node,result){const returned=previous(node,result);attachQualification(node,node?.justification??result);return returned};
      wrapped.__quadludE1MoveTrust=true;root.applyAuditResult=wrapped;installed=true
    }
    if(typeof root.currentTrustBoundary!=='function'||root.currentTrustBoundary.__quadludE1MoveTrust!==true){currentBoundary.__quadludE1MoveTrust=true;root.currentTrustBoundary=currentBoundary;installed=true}
    if(typeof root.installGeneratedSession==='function'&&root.installGeneratedSession.__quadludE2MoveTrust!==true){
      const previous=root.installGeneratedSession;
      const wrapped=function(...args){
        const session=previous.apply(this,args);
        try{if(session&&typeof current!=='undefined'&&current===session&&!session.moveHistory&&typeof root.historyInit==='function')root.historyInit(false)}catch(_){}
        if(session&&typeof current!=='undefined'&&current===session&&args[3]?.context==='normal'&&!args[3].metadata&&
           root.gamePedagogy().audit.directRootConflict)starts.set(session,rootIdentity(session,root.historySnapshotKey()));
        return session
      };
      wrapped.__quadludE2MoveTrust=true;root.installGeneratedSession=wrapped;installed=true
    }
    if(typeof root.launch==='function'&&root.launch.__quadludE2MoveTrust!==true){
      const previous=root.launch;
      const wrapped=function(...args){try{root.closeHintNotice?.()}catch(_){}return previous.apply(this,args)};
      wrapped.__quadludE2MoveTrust=true;root.launch=wrapped;installed=true
    }
    if(typeof root.pedagogicalHintForGame==='function'&&root.pedagogicalHintForGame.__quadludE2MoveTrust!==true){
      const previous=root.pedagogicalHintForGame;
      const wrapped=function(...args){
        if(typeof current!=='undefined'&&current&&!current.training&&!current.completed&&
           (typeof paused==='undefined'||!paused)){
          const b=currentBoundary();
          if(!b.valid||(b.undoCount>0&&!(current.game==='tango'&&root.QuadludCoachSession?.returnedCheckpoint?.(b))))
            return consultUnverified(current);
        }
        return previous.apply(this,args)
      };
      wrapped.__quadludE2MoveTrust=true;root.pedagogicalHintForGame=wrapped;installed=true
    }
    return installed||root.applyAuditResult?.__quadludE1MoveTrust===true
  }
  return Object.freeze({VERSION,SCHEMA,STATUS,GUIDED_ACTION_TYPES,isCanonicalQualification,guidedShape,cursorQualifications,qualificationForNode,classifyAttempt,trustBoundary,currentBoundary,trustReturnMessage,revokeReturn,clearExplanation,consumeExplanation,installBrowserBridge})
});
