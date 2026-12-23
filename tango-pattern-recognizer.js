/* QUADLUD — Soleil-Lune pattern recognizer, A2.3d (P001–P018).
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Pure candidates only; not proofs, not a move selector.
 */
(function(root,factory){
  'use strict';
  const registry=typeof module==='object'&&module.exports
    ?require('./tango-pattern-registry.js'):root.QuadludTangoPatternRegistry;
  const api=factory(registry);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.QuadludTangoPatternRecognizer=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(Registry){
  'use strict';
  if(!Registry)throw new Error('Tango pattern registry unavailable');
  const VERSION=1,N=6,EMPTY=-1;
  const SUPPORTED=Object.freeze([
    'TANGO-P001','TANGO-P002','TANGO-P003','TANGO-P004','TANGO-P005',
    'TANGO-P006','TANGO-P007','TANGO-P008','TANGO-P009','TANGO-P010',
    'TANGO-P011','TANGO-P012','TANGO-P013','TANGO-P014','TANGO-P015',
    'TANGO-P016','TANGO-P017','TANGO-P018'
  ]);
  function freeze(value){
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){
      Object.values(value).forEach(freeze);Object.freeze(value);
    }
    return value;
  }
  function inRange(x){return Number.isInteger(x)&&x>=0&&x<N;}
  function isValue(x){return x===0||x===1;}
  function key(c){return c[0]*N+c[1];}
  function cellRef(c,value){return {kind:'cell',cell:c.slice(),value};}
  function relationRef(a,b,parity){return {kind:'relation',a:a.slice(),b:b.slice(),parity,explicit:true};}
  function resultValue(c,value){return {kind:'value',cell:c.slice(),value};}
  // Only public state and explicit printed edges. Derived relations are not
  // accepted as premises until a separately verified provenance contract exists.
  function snapshot(input){
    if(!input||input.n!==N||!Array.isArray(input.state)||input.state.length!==N||!Array.isArray(input.edges))return null;
    const state=[];
    for(const row of input.state){
      if(!Array.isArray(row)||row.length!==N)return null;
      const copy=[];
      for(let i=0;i<N;i++){const value=row[i];if(value!==EMPTY&&!isValue(value))return null;copy.push(value);}
      state.push(copy);
    }
    const edges=[],seen=new Map();
    for(const edge of input.edges){
      if(!Array.isArray(edge)||edge.length!==4)return null;
      const [r,c,axis,symbol]=edge;
      if(!inRange(r)||!inRange(c)||!['r','d'].includes(axis)||!['=','×'].includes(symbol))return null;
      const a=[r,c],b=axis==='r'?[r,c+1]:[r+1,c];
      if(!inRange(b[0])||!inRange(b[1]))return null;
      const parity=symbol==='='?0:1,k=key(a)+':'+key(b);
      if(seen.has(k)){if(seen.get(k)!==parity)return null;continue;}
      seen.set(k,parity);edges.push({a,b,parity,axis});
    }
    edges.sort((a,b)=>key(a.a)-key(b.a)||key(a.b)-key(b.b));
    return {state,edges};
  }
  function symmetry(family,reversed,value){
    const ops=[];
    if(family==='column')ops.push('transpose-row-column');
    if(reversed)ops.push('reverse-line');
    if(value===0)ops.push('invert-sun-moon');
    return ops.length>1?'composed':ops[0]||'identity';
  }
  function match(id,premises,context,conclusions,transform){
    const pattern=Registry.get(id);
    return freeze({
      patternId:id,expertiseTier:pattern.expertiseTier,
      recognitionInstanceId:JSON.stringify([id,premises,conclusions]),
      premises,context,focusSequence:premises.map(p=>({role:'substep-focus',entity:p})),
      conclusions,symmetryTransform:transform,
      proofRequest:{mustUseVisibleState:true,oracleMayValidate:true,oracleMayGenerateMissingMatch:false,failureAction:'reject-match',engineRules:pattern.engineRules.slice()},
      pedagogy:{nameFr:pattern.nameFr,nameEn:pattern.nameEn,mnemonicFr:pattern.mnemonicFr,levels:['where','rule','why','move'],primitiveProofOnDemand:true},
      status:'unvalidated-candidate'
    });
  }
  // Enumerate one shortest signed path per target, using only printed edges.
  // Check the entire component before emitting anything from this source.
  function pathsFrom(source,graph,value){
    const queue=[{cell:source,parity:0,path:[]}],seen=new Map([[key(source),queue[0]]]);
    let rootValue=EMPTY;
    for(let i=0;i<queue.length;i++){
      const {cell,parity,path}=queue[i],visible=value(cell);
      if(isValue(visible)){
        const required=visible^parity;
        if(isValue(rootValue)&&rootValue!==required)return [];
        rootValue=required;
      }
      for(const edge of graph.get(key(cell))){
        const next=key(edge.a)===key(cell)?edge.b:edge.a;
        const sign=parity^edge.parity,prior=seen.get(key(next));
        if(prior){
          if(prior.parity!==sign)return [];
          continue;
        }
        const entry={cell:next,parity:sign,path:path.concat(edge)};
        seen.set(key(next),entry);
        queue.push(entry);
      }
    }
    return queue;
  }
  function recognizeChains(edges,printed,value,out){
    const graph=new Map(),nodes=new Map();
    for(const edge of edges)for(const cell of [edge.a,edge.b]){
      const id=key(cell);
      if(!graph.has(id))graph.set(id,[]);
      graph.get(id).push(edge);
      nodes.set(id,cell);
    }
    for(const source of nodes.values()){
      const v=value(source);
      const paths=pathsFrom(source,graph,value);
      // P017 is reserved for components without a visible anchor.
      if(v===EMPTY&&paths.some(p=>isValue(value(p.cell))))continue;
      for(const {cell,parity,path} of paths){
        // Single links already belong to P001/P002.
        if(path.length<2||value(cell)!==EMPTY)continue;
        const links=path.map(e=>relationRef(e.a,e.b,e.parity));
        const context=[{kind:'chain',from:source.slice(),to:cell.slice()}];
        const transform=symmetry(path[0].axis==='r'?'row':'column',key(source)>key(cell),v);
        if(v===EMPTY){
          if(key(source)>=key(cell))continue;
          out.push(match('TANGO-P017',links,context,[relationResult(source,cell,parity)],transform));
          if(parity===0)recognizeMirror(source,cell,links,context,printed,out);
          continue;
        }
        out.push(match('TANGO-P014',[cellRef(source,v),...links],context,
          [resultValue(cell,v^parity)],transform));
      }
    }
  }
  // R3: a verified SAME path across positions 0–4 or 1–5 suffices.
  // Keep its printed links as premises so replay never trusts an inferred edge.
  function recognizeMirror(source,cell,links,context,printed,out){
    const row=source[0]===cell[0];
    if(!row&&source[1]!==cell[1])return;
    const axis=row?1:0;
    if(cell[axis]-source[axis]!==4)return;
    const reversed=source[axis]===1;
    const target=source.slice();
    target[axis]=reversed?0:5;
    const mirror=reversed?source:cell;
    const family=row?'row':'column';
    const conclusions=[];
    for(const end of [mirror,reversed?cell:source]){
      const a=reversed?target:end,b=reversed?end:target;
      if(!printed.has(key(a)+':'+key(b)))conclusions.push(relationResult(a,b,1));
    }
    if(conclusions.length)out.push(match('TANGO-P009',links,
      [{kind:family,id:source[1-axis]},...context],conclusions,symmetry(family,reversed,1)));
  }
  function relationResult(a,b,parity){
    return {kind:'relation',a:a.slice(),b:b.slice(),parity,explicit:false};
  }
  function recognizeLineRelations(cells,family,id,printed,value,out){
    const links=cells.slice(0,-1).map((a,i)=>printed.get(key(a)+':'+key(cells[i+1])));
    const premise=e=>relationRef(e.a,e.b,e.parity);
    const unit=()=>[{kind:family,id}];
    function unknown(i,j){
      return (j!==i+1||!links[i])&&(value(cells[i])===EMPTY||value(cells[j])===EMPTY);
    }
    // P018 uses quota only. It establishes opposition, never orientation.
    const holes=[],known=[];
    cells.forEach((c,i)=>{
      const v=value(c);
      if(v===EMPTY)holes.push(i);
      else known.push(cellRef(c,v));
    });
    if(holes.length===2&&known.filter(p=>p.value===1).length===2&&unknown(...holes)){
      out.push(match('TANGO-P018',known,unit(),
        [relationResult(cells[holes[0]],cells[holes[1]],1)],symmetry(family,false,known[0].value)));
    }
    for(let i=0;i<links.length;i++){
      const e=links[i];
      if(!e)continue;
      if(e.parity===0){
        // P015: all opposite-index links must flip in a legal six-cell unit.
        const conclusions=[];
        for(let j=1-i%2;j<5;j+=2){
          if(unknown(j,j+1))conclusions.push(relationResult(cells[j],cells[j+1],1));
        }
        if(conclusions.length)out.push(match('TANGO-P015',[premise(e)],unit(),
          conclusions,symmetry(family,i>2,1)));
      }else{
        // P016: disjoint opposite pairs reserve two of each symbol.
        for(let j=i+2;j<5;j++){
          if(!links[j]||links[j].parity!==1)continue;
          const [a,b]=[0,1,2,3,4,5].filter(k=>k!==i&&k!==i+1&&k!==j&&k!==j+1);
          if(unknown(a,b))out.push(match('TANGO-P016',[premise(e),premise(links[j])],
            unit(),[relationResult(cells[a],cells[b],1)],symmetry(family,i+j>4,1)));
        }
      }
    }
  }
  function recognize(input){
    const s=snapshot(input);
    if(!s)return Object.freeze([]);
    const value=c=>s.state[c[0]][c[1]],out=[];
    for(const {a,b,parity,axis} of s.edges){
      const av=value(a),bv=value(b);
      const family=axis==='r'?'row':'column',id=axis==='r'?a[0]:a[1];
      const offset=axis==='r'?a[1]:a[0];
      const at=i=>axis==='r'?[id,i]:[i,id];
      // Two copies outside a printed pair leave room for only one
      // more. An opposite pair reserves it; an equal pair cannot use it.
      if(parity===1||(av===EMPTY&&bv===EMPTY)){
        const outside=[0,1,2,3,4,5].filter(i=>i!==offset&&i!==offset+1).map(at);
        for(const v of [0,1]){
          const anchors=outside.filter(c=>value(c)===v);
          if(anchors.length!==2)continue;
          const targets=parity===1?outside.filter(c=>value(c)===EMPTY):[a,b];
          if(!targets.length)continue;
          out.push(match(parity===1?'TANGO-P012':'TANGO-P013',
            [...anchors.map(c=>cellRef(c,v)),relationRef(a,b,parity)],[{kind:family,id}],
            targets.map(c=>resultValue(c,1-v)),symmetry(family,offset>2,v)));
        }
      }
      // Equal central cells have opposite neighbours. The endpoints must
      // therefore split the remaining quota. An equal edge invokes P007
      // in reverse: it cannot match the opposite endpoint.
      if(parity===0&&[0,2,4].includes(offset)){
        const central=offset===2;
        for(const reversed of [false,true]){
          if(!central&&offset!==(reversed?4:0))continue;
          const sourceIndex=central?0:5;
          const anchor=at(reversed?5-sourceIndex:sourceIndex),v=value(anchor);
          if(!isValue(v))continue;
          const targets=central?[at(reversed?0:5)]:[a,b];
          if(!targets.every(c=>value(c)===EMPTY))continue;
          out.push(match(central?'TANGO-P010':'TANGO-P011',
            [cellRef(anchor,v),relationRef(a,b,0)],[{kind:family,id}],
            targets.map(c=>resultValue(c,1-v)),symmetry(family,reversed,v)));
        }
      }
      // P006: an equal pair cannot repeat either adjacent anchor
      // along its axis without creating three identical symbols.
      if(parity===0&&av===EMPTY&&bv===EMPTY){
        for(const reversed of [false,true]){
          const index=reversed?offset+2:offset-1;
          if(!inRange(index))continue;
          const source=at(index);
          const v=value(source);
          if(!isValue(v))continue;
          out.push(match(SUPPORTED[5],
            [cellRef(source,v),relationRef(a,b,0)],
            [{kind:family,id}],
            [resultValue(a,1-v),resultValue(b,1-v)],symmetry(family,reversed,v)));
        }
        continue;
      }
      if(!(isValue(av)&&bv===EMPTY)&&!(isValue(bv)&&av===EMPTY))continue;
      const reversed=av===EMPTY,source=reversed?b:a,target=reversed?a:b,v=value(source);
      out.push(match(parity===0?SUPPORTED[0]:SUPPORTED[1],
        [cellRef(source,v),relationRef(a,b,parity)],
        [{kind:family,id}],
        [resultValue(target,v^parity)],symmetry(family,reversed,v)));
    }
    const printed=new Map(s.edges.map(e=>[key(e.a)+':'+key(e.b),e]));
    for(const family of ['row','column'])for(let id=0;id<N;id++){
      const cells=Array.from({length:N},(_,i)=>family==='row'?[id,i]:[i,id]);
      recognizeLineRelations(cells,family,id,printed,value,out);
      const unit=()=>[{kind:family,id}];
      // The same quota contradiction covers both forbidden triples
      // of positions {0,1,5} and {0,4,5}, by reflection.
      const edgeValue=value(cells[0]);
      if(isValue(edgeValue)&&value(cells[5])===edgeValue){
        const targets=[cells[1],cells[4]].filter(c=>value(c)===EMPTY);
        if(targets.length)out.push(match('TANGO-P008',
          [cellRef(cells[0],edgeValue),cellRef(cells[5],edgeValue)],unit(),
          targets.map(c=>resultValue(c,1-edgeValue)),symmetry(family,false,edgeValue)));
      }
      for(const reversed of [false,true]){
        const line=reversed?cells.slice().reverse():cells;
        const v=value(line[0]);
        if(!isValue(v)||value(line[5])!==EMPTY)continue;
        for(const index of [1,4]){
          if(value(line[index])!==v)continue;
          out.push(match(index===1?'TANGO-P007':'TANGO-P009',
            [cellRef(line[0],v),cellRef(line[index],v)],unit(),
            [resultValue(line[5],1-v)],symmetry(family,reversed,v)));
        }
      }
      for(let i=0;i<N-2;i++){
        const triple=cells.slice(i,i+3),vals=triple.map(value);
        for(let target=0;target<3;target++){
          if(vals[target]!==EMPTY)continue;
          const pair=[0,1,2].filter(j=>j!==target),v=vals[pair[0]];
          if(!isValue(v)||vals[pair[1]]!==v)continue;
          out.push(match(target===1?SUPPORTED[3]:SUPPORTED[2],
            pair.map(j=>cellRef(triple[j],v)),unit(),
            [resultValue(triple[target],1-v)],symmetry(family,target===0,v)));
        }
      }
      for(const v of [0,1]){
        const known=cells.filter(c=>value(c)===v),unknown=cells.filter(c=>value(c)===EMPTY);
        if(known.length!==3||!unknown.length)continue;
        out.push(match(SUPPORTED[4],known.map(c=>cellRef(c,v)),unit(),
          unknown.map(c=>resultValue(c,1-v)),symmetry(family,false,v)));
      }
    }
    recognizeChains(s.edges,printed,value,out);
    // A contradiction elsewhere is not ruled out here. No consumer may use
    // these candidates as evidence before independent A3 validation.
    return Object.freeze(out);
  }
  return Object.freeze({VERSION,SUPPORTED,recognize});
});
