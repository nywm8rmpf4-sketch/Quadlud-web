import {verifiedPose} from './tango-tutor446.mjs';
// Display only the transitive dependencies of the actual witness and exclusions.
// The independent reader checked the full archive before issuing this pose.
function causal(body){
 if(body.format!=='scoped-graph/1')return body;
 const g={...body.graph},z=body.causes.witness;
 for(const kind of ['nodes','facts','captures']){
  const more=g.projection?.[kind]||{};
  check(Object.keys(more).every(k=>!Object.hasOwn(g[kind],k)),'shadowed support');
  g[kind]={...g[kind],...more};
 }
 const needed=new Set();
 function include(key){
  if(key==='public'||key==='inner/assume'||needed.has(key))return;
  const n=g.nodes[key];check(n,'unknown producer');
  needed.add(key);
  for(const {ref} of n.refs){
   for(const name of g.captures[ref].path){
    const {origin}=g.facts[name];
    if(!['public','inner/assume'].includes(origin))check(g.nodes[origin].order<n.order,'forward source');
    include(origin);
   }
  }
 }
 include(z.key);
 const ordered=Object.keys(g.nodes).sort((a,b)=>g.nodes[a].order-g.nodes[b].order);
 const select=phase=>ordered.filter(k=>needed.has(k)&&g.nodes[k].phase===phase);
 check(equal(select('assumed'),body.causes.values),'value slice');
 for(const row of z.checks||[]){
  for(const x of [...(row.conflicts||[]),...(row.projected||[]),...(row.localCase?.sources||[])])include(x.key);
 }
 check(equal(select('assumed'),body.causes.order),'terminal slice');
 const outside=select('before');
 if(z.outer)check(equal(outside,z.outer),'outer slice');
 return {...body,graph:g,supportKeys:outside};
}
// QUADLUD · Private v7 projection, no demo data.
const clone=structuredClone;
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function check(ok,reason){if(!ok)throw Error(reason)}
function identity(w){return {n:w.n,state:w.state,edges:w.edges,game:w.game,diff:w.diff}}
// Input boundary: verified certificate, replay receipt and current Tutor snapshot.
// No game/session access. Model states never alias the caller's board.
function project(body,m,parent,lang){
 const check=ok=>{if(!ok)throw Error('unbound projection')};
 const eq=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
 check(['fr','en'].includes(lang));
 const t=(fr,en)=>lang==='fr'?fr:en;
 const label=([r,c])=>String.fromCharCode(65+r)+(c+1);
 const cell=i=>[Math.floor(i/6),i%6], name=i=>label(cell(i));
 const piece=v=>v?t('soleil','sun'):t('lune','moon');
 const fact=p=>p.cell?label(p.cell)+' = '+piece(p.value):label(p.a)+(p.relation==='SAME'?' = ':' ≠ ')+label(p.b);
 const list=xs=>xs.map(fact).join(', '), unit=(f,i)=>f==='row'?t('ligne ','row ')+String.fromCharCode(65+i):t('colonne ','column ')+(i+1);
 const g=body.graph,source=g||body,base=source.parent.state,publicBoard=structuredClone(parent);
 const [[r,c],v]=m.move,actual={cell:[r,c],value:v},frames=[];
 check(parent[r][c]===-1);
 const add=(kind,text,details={})=>frames.push({kind,text,...details});
 const finish=()=>{
  const after=structuredClone(publicBoard);after[r][c]=v;
  add('action',fact(actual),{move:m.move,after});
  eq(publicBoard,parent);
  if(lineCase)for(const f of frames)f.scope=['close','action'].includes(f.kind)?'closed':'active';
  return {publicBoard,frames};
 };
 const rules={
  RELATION_BALANCE:t('Équilibre des paires','Pair balance'),RELATION_CLOSURE:t('Liens successifs','Linked relations'),
  RELATION_PROPAGATION:t('Lien','Link'),TRIPLE_CONSTRAINT:t('Pas de triple','No triples'),
  BALANCE_QUOTA:t('Quota','Quota'),BALANCE_RELATION:t('Équilibre','Balance'),
  LINE_DOMAIN_SUPPORT:t('Configurations possibles','Possible patterns'),
  RELATION_BALANCE_COMPONENT:t('Chaîne','Chain')
 };
 function describe(n,key){
  check(rules[n.rule]);
  const premises=n.refs?.map(x=>x.claim)||n.premises;
  const paths=(n.refs||[]).filter(x=>x.claim.kind==='RELATION').map(({ref})=>
   g.captures[ref].path.map(k=>({id:k,...g.facts[k]})));
  return {key,rule:n.rule,premises,paths,conclusions:n.conclusions,
   text:rules[n.rule]+' · '+list(premises)+' → '+list(n.conclusions)};
 }
 const lineCase=g?.witness?.kind==='NO_LINE_COMPLETION';
 const outerKeys=body.supportKeys||g?.outer.slice(0,-1);
 const supports=g?outerKeys.map(k=>describe(g.nodes[k],k)):[];
 if(body.format==='component/1'){
  const n=g.nodes[g.result],line=body.checked.at(-1),w=g.reason.rejected;
  eq(line.key,g.result);
  const all=n.conclusions.map(x=>[x.cell,x.value]),first=all.findIndex(x=>JSON.stringify(x)===JSON.stringify(g.action));
  check(first>=0);all.unshift(...all.splice(first,1));
  const i=all.length-1-m.remaining.length;
  eq(all.slice(i),[m.move,...m.remaining]);
  const expected=structuredClone(base);
  for(const [[a,b],z] of all.slice(0,i))expected[a][b]=z;
  eq(parent,expected);
  const fixed=line.excess.filter(k=>base.flat()[k]===w.value),conditional=line.excess.filter(k=>base.flat()[k]===-1);
  check(fixed.length+conditional.length===line.excess.length);
  const root=n.conclusions[0],other={...root,value:1-root.value};
  const path=new Map([[label(root.cell),label(root.cell)]]);
  for(const {claim:p} of n.refs.filter(x=>x.claim.kind==='RELATION')){
   let a=label(p.a),b=label(p.b);if(!path.has(a))[a,b]=[b,a];
   check(path.has(a)&&!path.has(b));path.set(b,path.get(a)+(p.relation==='SAME'?' = ':' ≠ ')+b);
  }
  const where=unit(w.family,w.id),symbol=piece(w.value),total=line.excess.length;
  const text=i?path.get(label(actual.cell))+' · '+fact(root):
   conditional.map(k=>path.get(name(k))).join(' · ')+'. '+t('Déjà inscrit','Already placed')+' ('+symbol+') '+fixed.map(name).join(', ')+'. '+
   t('Si ','If ')+fact(other)+', '+conditional.map(name).join(', ')+t(' seraient des '+(w.value?'soleils':'lunes'),' would be '+(w.value?'suns':'moons'))+
   ' ('+where+', '+total+' > '+base.length/2+').';
  add('component',text,{supports,root,conditional,fixed,links:describe(n,g.result).paths,position:i+1,total:all.length});
  return finish();
 }
 eq(parent,base);eq(m.move,source.action);eq(m.remaining,[]);
 const x=g||body.proof.explanationData,h=x.assumption,w=x.witness,causes=body.causes;
 eq([h.cell,1-h.value],m.move);
 const local=structuredClone(base);
 check(local[h.cell[0]][h.cell[1]]===-1);local[h.cell[0]][h.cell[1]]=h.value;
 add('hypothesis',t('Supposons ','Assume ')+fact(h),{h,supports});
 const steps=g?causes.order.map(k=>describe(g.nodes[k],k)):x.causalTrace.map(n=>describe(n,n.id));
 if(lineCase){
  const z=causes.witness;
  eq(causes.order,z.fullInner);eq(causes.exclusion,z.additional);
  eq(causes.values,z.valueInner||causes.order.filter(k=>!z.additional.includes(k)));
  eq(causes.order.filter(k=>!causes.values.includes(k)),causes.exclusion);
  eq(causes.order.filter(k=>causes.values.includes(k)),causes.values);
  const chronology=Object.keys(g.nodes).filter(k=>g.nodes[k].phase==='assumed').sort((a,b)=>g.nodes[a].order-g.nodes[b].order);
  eq(chronology.filter(k=>causes.order.includes(k)),causes.order);
  if(z.traceLength!==undefined)eq(chronology.length,z.traceLength);
  frames[0].scope='active';
  frames[0].inventory={chronology,outer:outerKeys,terminal:causes.order,other:chronology.filter(k=>!causes.order.includes(k))};
 }else if(g){
  eq(steps.filter(s=>!causes.exclusion.includes(s.key)).map(s=>s.key),g.inner);
  eq(steps.filter(s=>causes.exclusion.includes(s.key)).map(s=>s.key),causes.exclusion);
  eq(causes.order,causes.witness.fullInner||g.inner);
 }
 function balance(ps,a,b){
  const axis=a[0]===b[0]?0:1,where=unit(axis?'column':'row',a[axis]);
  const pair=v=>ps.filter(x=>x.value===v).map(x=>label(x.cell)).join(t(' et ',' and '));
  check(ps.length===4&&ps.every(x=>x.cell[axis]===a[axis])&&ps.filter(x=>x.value===1).length===2);
  return t('Dans la ','In ')+where+', '+pair(1)+t(' sont deux soleils, ',' are suns, ')+pair(0)+t(' deux lunes. Pour avoir trois de chaque, ',' are moons. To get three of each, ')+label(a)+t(' et ',' and ')+label(b)+t(' doivent être opposées.',' must differ.');
 }
 for(const s of steps){
  let why=s.text;
  if(lineCase&&s.rule==='BALANCE_RELATION'){
   const [c]=s.conclusions;
   why=balance(s.premises,c.a,c.b);
  }
  if(s.rule==='BALANCE_QUOTA'){
   const cells=s.premises.map(p=>p.cell),row=cells.every(a=>a[0]===cells[0][0]);
   const line=row?local[cells[0][0]]:local.map(a=>a[cells[0][1]]);
   const totals=[0,1].map(z=>line.filter(v=>v===z).length);
   why+=' ('+totals[1]+' ☀, '+totals[0]+' ☾)';
  }
  for(const a of s.conclusions)if(a.type==='VALUE'){
   const [i,j]=a.cell;check(local[i][j]===-1);local[i][j]=a.value;
  }
  add('reasoning',t('Sous cette hypothèse','Under this assumption')+' · '+why,{cause:s});
 }
 const where=unit(w.family,w.id),shown=causes?.witness;
 let reason;
 if(w.kind==='NO_LINE_COMPLETION'){
  // Only a projection of admitted receipts. Bind each displayed reason
  // to the actual producer and word, never to an arbitrary shared edge.
  const index=([i,j])=>6*i+j;
  const cells=w.cells.map(index);
  eq(cells,Array.from({length:6},(_,i)=>w.family==='row'?6*w.id+i:6*i+w.id));
  const node=g.nodes[shown.key];
  eq(node.rule,w.kind);eq(node.refs.map(u=>u.claim),w.premises);
  const known=node.refs.map(({claim:p,ref})=>{
   const read=g.captures[ref];eq(read.raw,p);eq(read.path.length,1);
   const id=read.path[0],{origin,f}=g.facts[id],i=index(p.cell);
   eq([f.id,f.kind,f.cell,f.value],[p.factId,'VALUE',p.cell,p.value]);
   check(cells.includes(i));eq(local.flat()[i],p.value);
   eq(id,origin.split('/')[0]+'/'+p.factId);
   if(origin==='public'){eq(base.flat()[i],p.value);eq(f.source,'board')}

   else if(origin==='inner/assume')eq([p.cell,p.value],[h.cell,h.value]);
   else {
    check(causes.values.includes(origin));
    eq(f.deductionId,origin.split('/')[1]);
    eq(g.nodes[origin].conclusions.filter(c=>c.type==='VALUE'&&index(c.cell)===i&&c.value===p.value).length,1);
   }
   return {i,value:p.value,origin,id,ref};
  });
  eq(known.map(a=>[a.i,a.value]),shown.known);
  eq(new Set(known.map(a=>a.i)).size,known.length);
  const words=Array.from({length:64},(_,i)=>i.toString(2).padStart(6,'0')).filter(s=>s.split('1').length===4&&!/000|111/.test(s));
  eq(words.length,shown.words);eq(shown.survivors,[]);
  const excluded=[],kept=[];
  for(const word of words){
   const bad=known.filter(z=>+word[cells.indexOf(z.i)]!==z.value);
   if(bad.length)excluded.push({word,values:bad});else kept.push(word);
  }
  eq(kept,shown.remaining);eq(kept,shown.checks.map(q=>q.word));
  if(!kept.length){
   // The order is that of the verified witness. Do not optimize a proof here.
   let candidates=words;
   for(const z of known){
    const before=candidates;
    candidates=before.filter(word=>+word[cells.indexOf(z.i)]===z.value);
    const removed=before.filter(word=>!candidates.includes(word));
    add('filter',where+' · '+name(z.i)+' = '+piece(z.value)+'. '+
     t('Configurations restantes','Remaining patterns')+' · '+before.length+' → '+candidates.length+'.',
     {source:z,removed});
   }
   eq(candidates,kept);
  }
  add('patterns',where+' · '+list(w.premises)+'. '+t('Configurations compatibles avec ces valeurs','Patterns matching these values')+' · '+kept.length+' / '+words.length+'.',{known,excluded});
  const links=[];
  for(const key of [...outerKeys,...causes.order]){
   for(const c of g.nodes[key].conclusions)if(c.type==='RELATION'){
    check([0,1].includes(c.parity));eq(c.relation,c.parity?'OPPOSITE':'SAME');
    links.push({key,a:index(c.a),b:index(c.b),xor:c.parity});
   }
  }
  const printed=([a,b,p])=>g.parent.edges.some(([r,c,d,s])=>{
   const i=index([r,c]),j=i+(d==='d'?6:1);
   return ((i===a&&j===b)||(i===b&&j===a))&&+(s==='×')===p;
  });
  const rel=(a,b,p)=>name(a)+(p?' ≠ ':' = ')+name(b);
  const value=(i,v)=>name(i)+' = '+piece(v);
  const sourceText=key=>describe(g.nodes[key],key).text;
  for(const trial of shown.checks){
   const {word,conflicts,hops=[],route,printedConflict,projected,localCase}=trial;
   const values=new Map(cells.map((i,j)=>[i,+word[j]]));
   function reject(details,conflict,text,link=null){
    check(conflict.length>=1&&text);
    add('pattern',where+' · '+word+' (0 ☾, 1 ☀). '+text+t(' Configuration impossible.',' This pattern is impossible.'),
      {word,reasons:details,hops,conflict,link,trial});
   }
   if(printedConflict&&!route){
    const [a,b,xor]=printedConflict;
    check(printed(printedConflict)&&values.has(a)&&values.has(b)&&(values.get(a)^values.get(b))!==xor);
    reject([printedConflict],[a,b],t('Indice permanent','Printed clue')+' · '+rel(a,b,xor)+'. '+value(a,values.get(a))+', '+value(b,values.get(b))+'.',{a,b,xor,fixed:true});
    continue;
   }
   if(route){
    const a=route[0].from,b=route.at(-1).to;
    let pos=a,v=values.get(a);check(values.has(a)&&values.has(b));
    const parts=[value(a,v)],used=[];
    for(const {from,to,edge:e} of route){
     eq(pos,from);check((e.a===from&&e.b===to)||(e.b===from&&e.a===to));
     if(e.key){
      check(links.some(l=>equal(l,e)));used.push(e);
      parts.push(sourceText(e.key));
     }else check(printed([from,to,e.xor]));
     v^=e.xor;pos=to;parts.push(rel(from,to,e.xor)+' → '+value(to,v));
    }
    if(conflicts)eq(used,conflicts);
    check(v!==values.get(b));
    reject(route,[a,b],parts.join('. ')+t('. Or ','. But ')+value(b,values.get(b))+'.');
    continue;
   }
   if(localCase){
    const scoped=base.flat().slice(),parts=[];
    eq(localCase.cells,cells);eq(localCase.word,word);
    check(localCase.restore&&localCase.close==='reject-word-only');
    for(const [i,v] of values){check(scoped[i]===-1||scoped[i]===v);scoped[i]=v}
    for(const {source,a,b,c,value:v} of localCase.events){
     check(scoped[a]!==-1&&scoped[c]===-1);
     if(source==='triple'){
      eq(scoped[a],scoped[b]);eq(v,1-scoped[a]);
      parts.push(t('Pas de triple','No triples')+' · '+value(a,scoped[a])+', '+value(b,scoped[b])+' → '+value(c,v));
     }else{
      if(source==='printed')check(printed([a,c,b]));
      else{
       check(links.some(l=>l.key===source&&l.xor===b&&((l.a===a&&l.b===c)||(l.a===c&&l.b===a))));
       parts.push(sourceText(source));
      }
      eq(scoped[a]^b,v);parts.push(rel(a,c,b)+' → '+value(c,v));
     }
     scoped[c]=v;
    }
    check(localCase.reject.every(i=>scoped[i]===localCase.value));
    parts.push(t('Triple interdit','Forbidden triple')+' · '+localCase.reject.map(i=>value(i,scoped[i])).join(', '));
    reject(localCase.events,localCase.reject,parts.join('. ')+'.');
    continue;
   }
   if(projected){
    const parts=[];
    for(const q of projected){
     check(printed([q.from,q.to,q.xor])&&values.has(q.from));
     eq(values.get(q.from)^q.xor,q.expected);
     const c=g.nodes[q.key].conclusions[q.index];
     eq([c.type,index(c.cell),c.value],['VALUE',q.to,q.actual]);check(q.actual!==q.expected);
     parts.push(rel(q.from,q.to,q.xor)+' → '+value(q.to,q.expected)+t('. Or ','. But ')+sourceText(q.key));
    }
    reject(projected,projected.map(q=>q.to),parts.join('. ')+'.');
    continue;
   }

   for(const [a,b,p] of hops){
    check(values.has(a)&&g.parent.edges.some(([r,c,d,s])=>{
     const i=index([r,c]),j=i+(d==='d'?6:1);
     return ((i===a&&j===b)||(i===b&&j===a))&&+(s==='×')===p;
    }));
    const z=values.get(a)^p;if(values.has(b))eq(values.get(b),z);values.set(b,z);
   }
   const matches=links.filter(e=>values.has(e.a)&&values.has(e.b)&&(values.get(e.a)^values.get(e.b))!==e.xor);
   check(matches.length>0);eq(conflicts,matches);
   const reasons=matches.map(({key,a,b,xor})=>{
    const left=values.get(a),right=values.get(b);
    const premise=g.nodes[key].refs.map(r=>r.claim);
    const relation=name(a)+(xor?' ≠ ':' = ')+name(b);
    const fixed=g.parent.edges.some(([r,c,d])=>{
     const i=index([r,c]),j=i+(d==='d'?6:1);
     return Math.min(a,b)===i&&Math.max(a,b)===j;
    });
    let why;
    if(fixed)why=t('Indice permanent','Printed clue')+' · '+relation+'. ';
    else if(g.nodes[key].rule==='BALANCE_RELATION'){
     why=balance(premise,cell(a),cell(b))+' ';
    }else{
     check(['RELATION_CLOSURE','LINE_DOMAIN_SUPPORT','TRIPLE_CONSTRAINT'].includes(g.nodes[key].rule));
     why=sourceText(key)+'. ';
    }
    const printed=hops.filter(([,to])=>to===a||to===b);
    const clues=printed.map(([from,to,p])=>name(from)+' ('+piece(values.get(from))+')'+(p?' ≠ ':' = ')+name(to));
    const via=clues.length?t('Indices permanents','Printed clues')+' · '+clues.join(', ')+'. ':'';
    const result=name(a)+' = '+piece(left)+', '+name(b)+' = '+piece(right);
    return {key,a,b,xor,left,right,fixed,printed,text:why+via+t('Cet essai donne ','This pattern gives ')+result+t('. Cette configuration est donc impossible.','. This pattern is therefore impossible.')};

   });
   add('pattern',where+' · '+word+' (0 ☾, 1 ☀). '+reasons.map(r=>r.text).join(' '),{word,reasons,hops,trial});
  }
  reason=where+' · '+(kept.length?t('Chaque configuration restante conduit à une contradiction.','Every remaining pattern leads to a contradiction.'):t('Ces valeurs excluent les 14 configurations possibles.','These values rule out all 14 possible patterns.'));
 }else if(w.kind==='BALANCE_OVERFLOW'){
  check(w.cells.length>w.quota);
  reason=where+' · '+w.cells.map(label).join(', ')+' ('+piece(w.value)+') '+w.cells.length+' > '+w.quota+'.';
 }else if(w.kind==='BALANCE_DEFICIT'){
  const z=shown.deficit;
  reason=where+' · '+z.opposite.map(label).join(', ')+' ('+piece(1-z.value)+'). '+
   t('Maximum possible','At most')+' ('+piece(z.value)+') '+z.maximum+' < '+z.quota+'.';
 }else if(w.kind==='TRIPLE_OVERFLOW'){
  reason=w.cells.map(label).join('–')+' · '+(w.value?t('trois soleils consécutifs','three consecutive suns'):t('trois lunes consécutives','three consecutive moons'));
 }else throw Error('witness outside projection');
 add('contradiction',reason,{witness:shown||w});
 add('close',fact(h)+t(' est impossible. Hypothèse écartée.',' is impossible. Assumption dismissed.') );
 return finish();
}

function explainMove(body,m,lang,view,h){
 const fr=lang==='fr',t=(a,b)=>fr?a:b;
 const name=([r,c])=>String.fromCharCode(65+r)+(c+1);
 const symbol=v=>v?t('soleil','sun'):t('lune','moon');
 const plural=v=>v?t('soleils','suns'):t('lunes','moons');
 const join=arr=>arr.length<2?arr[0]:arr.slice(0,-1).join(', ')+t(' et ',' and ')+arr.at(-1);
 const [target,v]=m.move,answer=name(target)+' = '+symbol(v);
 const conclude=why=>why+t(' Donc ',' So ')+answer+'.';
 if(h){
  const conflict=view.frames.find(f=>f.kind==='contradiction');
  check(conflict&&equal(h.cell,target)&&h.value===1-v,'contradiction');
  return conclude(t('Avec ','With ')+name(target)+' = '+symbol(h.value)+t(', on aboutit à une contradiction. ',', we reach a contradiction. ')+conflict.text[0].toUpperCase()+conflict.text.slice(1).replace(/\.?$/,'.'));
 }
 if(body.format==='component/1'){
  const step=view.frames[0];
  return conclude((step.position===1?step.text:t('Liens depuis la case de départ · ','Links from the starting cell · ')+step.text+'.'));
 }
 const g=body.graph,d=body.display||g.nodes[g.result],e=d.explanationData||d.details;
 const ps=d.premises||d.refs.map(x=>x.claim),values=ps.filter(x=>x.cell),links=ps.filter(x=>!x.cell);
 const cells=join(values.map(x=>name(x.cell)));
 const unit=e.family==='row'?t('Ligne ','Row ')+String.fromCharCode(65+e.id):t('Colonne ','Column ')+(e.id+1);
 const edge=x=>name(x.a)+(x.relation==='SAME'||x.parity===0?' = ':' ≠ ')+name(x.b);
 check(d.conclusions.some(x=>equal(x.cell,target)&&x.value===v),'unproved action');
 switch(d.rule){
 case 'BALANCE_QUOTA':
  check(values.length===e.quota&&values.every(x=>x.value!==v),'quota');
  return conclude(cells+t(' contiennent déjà les trois '+plural(1-v)+' de la ',' already contain all three '+plural(1-v)+' in ')+unit[0].toLowerCase()+unit.slice(1)+'.');
 case 'TRIPLE_CONSTRAINT':
  check(values.length===2&&values.every(x=>x.value!==v),'pair');
  return conclude(cells+t(' contiennent deux '+plural(1-v)+'. Un troisième symbole identique formerait une suite interdite.',' contain two '+plural(1-v)+'. A third matching symbol would make a forbidden run.'));
 case 'RELATION_PROPAGATION':{
  const path=body.captures[links[0].captureId].path;
  return conclude(cells+' = '+symbol(values[0].value)+'. '+path.map(edge).join(', ')+t(' impose',' require')+(fr&&path.length>1?'nt':'')+(fr?'':path.length===1?'s':'')+(v===values[0].value?t(' le même symbole.',' the same symbol.'):t(' le symbole opposé.',' the opposite symbol.')));
 }
 case 'RELATION_BALANCE':
 case 'RELATION_BALANCE_COMPONENT':{
  if(e.mode==='OPPOSITE_CONTRIBUTION'){
   const fixed=values.filter(x=>x.value===1-v);
   check(links.every(x=>x.relation==='OPPOSITE')&&fixed.length+links.length===e.quota,'fixed symbols');
   return conclude(unit+' · '+links.map(edge).join(', ')+'. '+t('Chaque paire apporte un soleil et une lune. Avec ','Each pair contributes one sun and one moon. With ')+join(fixed.map(x=>name(x.cell)))+t(', les trois '+plural(1-v)+' sont déjà là.',', all three '+plural(1-v)+' are accounted for.'));
  }
  const w=e.rejected, rejected=1-e.forcedRootValue, members=e.component.members;
  const assumption=members.map(({cell,parity})=>({cell,value:rejected^parity}));
  check(assumption.some(x=>equal(x.cell,target)&&x.value===1-v),'orientation');
  const at=cell=>assumption.find(x=>equal(x.cell,cell))?.value??body.parent.state[cell[0]][cell[1]];
  const excess=w.cells.filter(c=>at(c)===w.value);
  const triple=w.kind==='TRIPLE_OVERFLOW';
  check(triple?excess.length===3:w.kind==='BALANCE_OVERFLOW'&&excess.length>3,'excess');
  const line=w.family==='row'?t('ligne ','row ')+String.fromCharCode(65+w.id):t('colonne ','column ')+(w.id+1);
  const why=triple?t('trois '+plural(w.value)+' de suite','three consecutive '+plural(w.value)):
    t(excess.length+' '+plural(w.value)+' au lieu de trois',excess.length+' '+plural(w.value)+' instead of three');
  return conclude(links.map(edge).join(', ')+'. '+t('Si ','If ')+name(target)+' = '+symbol(1-v)+t(', ces liens imposent ', ', these links imply ')+
   assumption.map(x=>name(x.cell)+' = '+symbol(x.value)).join(', ')+'. '+line+' · '+join(excess.map(name))+' → '+why+'.');
 }
 case 'LINE_DOMAIN_SUPPORT':{
  const i=target[e.family==='row'?1:0];
  check(e.domains.length&&e.domains.every(word=>word[i]===v),'domain');
  return conclude(unit+' · '+ps.map(x=>x.cell?name(x.cell)+' = '+symbol(x.value):edge(x)).join(', ')+'. '+t('Avec trois soleils, trois lunes et aucune suite de trois, ','With three suns, three moons and no triples, ')+
   (e.domains.length===1?t('la seule configuration possible impose le symbole en ','the only possible pattern forces the symbol in '):
    t('les ','all ')+e.domains.length+t(' configurations possibles imposent le même symbole en ',' possible patterns force the same symbol in '))+name(target)+'.');
 }
 default:throw Error('missing reason');
 }
}

function frames(body,m,parent,ref){
 const g=body.graph,x=body.proof?.explanationData;
 const [cell,value]=m.move,[r,c]=cell;
 const rows=[],snap=state=>({state:clone(state),tangoDerivedRelations:[]});
 function emit(kind,scope,detail={}){
  rows.push({certificate:ref,pedagogyStageKind:kind,scopeState:scope,
    beforeSnapshot:snap(parent),snapshot:snap(parent),...detail});
 }
 const h=g?.assumption||x?.assumption;
 if(h){
  check(equal([h.cell,1-h.value],m.move),'opposite');
  const local=clone(parent);
  local[h.cell[0]][h.cell[1]]=h.value;
  emit('hypothesis','active',{hypothesis:h});
  const steps=g?body.causes.order.map(key=>{
   const n=g.nodes[key];check(n.phase==='assumed','phase');
   return {key,rule:n.rule,premises:n.refs.map(r=>r.claim),conclusions:n.conclusions};
  }):x.causalTrace.map(n=>({key:n.id,rule:n.rule,premises:n.premises,conclusions:n.conclusions}));
  for(const cause of steps){
   const {premises,conclusions}=cause;
   let unitBefore;
   if(cause.rule==='BALANCE_QUOTA'){
    const axis=premises.every(p=>p.cell[0]===premises[0].cell[0])?0:1;
    const id=premises[0].cell[axis],line=axis?local.map(row=>row[id]):local[id];
    const count=v=>line.filter(x=>x===v).length,quota=line.length/2;
    check(premises.every(p=>p.cell[axis]===id&&local[p.cell[0]][p.cell[1]]===p.value),'quota premise');
    check(conclusions.every(p=>p.cell[axis]===id&&count(1-p.value)===quota),'quota target');
    unitBefore={family:axis?'column':'row',id,quota,sunCount:count(1),moonCount:count(0)};
   }
   emit('reasoning','active',{cause,unitBefore});
   for(const a of conclusions)if(a.type==='VALUE'){
    const [i,j]=a.cell;check(local[i][j]===-1,'occupied');local[i][j]=a.value;
   }
  }
  if(g?.witness?.kind==='NO_LINE_COMPLETION'){
   const presentation=project(body,m,parent,'fr').frames;
   for(const frame of presentation.slice(rows.length,-3)){
    check(['patterns','pattern','filter'].includes(frame.kind),'unexpected track');
    emit(frame.kind,'active');
   }
  }
  emit('contradiction','active',{witness:body.causes?.witness||x.witness});
  emit('close','closed'); // no presentation, target, conclusion or action
 }
 const after=clone(parent);check(after[r][c]===-1,'target');after[r][c]=value;
 emit('action',h?'closed':'public',{target:cell,action:{cell,value},snapshot:snap(after)});
 for(const language of ['fr','en']){
  const view=h||body.format==='component/1'?project(body,m,parent,language):null;
  const title=([a,b],z)=>String.fromCharCode(65+a)+(b+1)+' = '+(language==='fr'?(z?'soleil':'lune'):(z?'sun':'moon'));
  for(const [index,row] of rows.entries()){
   let text=title(cell,value);
   if(view){
    const line=g?.witness?.kind==='NO_LINE_COMPLETION';
    if(line)check(view.frames.length===rows.length,'length');
    const model=line?view.frames[index]:view.frames.find(f=>f.kind===row.pedagogyStageKind&&(f.kind!=='reasoning'||f.cause.key===row.cause.key));
    check(model&&model.text,'frame');
    if(line)check(model.kind===row.pedagogyStageKind&&model.scope===row.scopeState&&
     model.cause?.key===row.cause?.key&&(model.kind==='action'?equal(model.move,m.move):!model.move&&!model.after),'track');
    text=model.text;
    if(model.kind==='hypothesis'&&model.supports.length){
     (row.supports??={})[language]=model.supports;
     text=model.supports.map(s=>s.text).join('. ')+'. '+text;
    }
    if(language==='fr'&&row.scopeState==='active'){
     const witness=g?.witness||x?.witness;
     if(['filter','patterns','pattern','contradiction'].includes(model.kind)){
      row.area=witness.cells;
      if(model.kind==='pattern'){
       const link=model.trial&&model.conflict?model.link:model.reasons[0];
       if(link)row.linkTrial=link;
       row.trial=clone(model.trial);
       row.trialWord=model.word;
       row.conflict=model.conflict||[link.a,link.b];
      }
      if(model.kind==='filter')row.filtered=model.source.i;
      if(model.kind==='contradiction')row.conflict=(model.witness?.deficit?.opposite||witness.cells).map(([r,c])=>6*r+c);
     }
    }
    if(model.kind==='action'){
      check(equal(model.after,row.snapshot.state),'action snapshot');
      if(body.format==='component/1')text=view.frames[0].text+' '+text;
    }else check(equal(view.publicBoard,row.snapshot.state),'public snapshot');
   }
   if(row.pedagogyStageKind==="action")text=explainMove(body,m,language,view,h);
   (row.caption??={})[language]=text;
   if(row.scopeState==='active'){
    const label=language==='fr'?'Hypothèse temporaire':'Temporary assumption';
    const adjacent=(a,b)=>Math.abs(a-b)===6||Math.abs(a-b)===1&&Math.floor(a/6)===Math.floor(b/6);
    if(!row.trial&&!row.linkTrial&&g?.witness?.kind==='NO_LINE_COMPLETION'){
     const prev=rows.slice(0,index+1).reverse().find(x=>x.cause?.rule==='BALANCE_RELATION');
     if(prev&&['reasoning','patterns','contradiction'].includes(row.pedagogyStageKind)){
      const c=prev.cause.conclusions[0],at=([r,c])=>6*r+c,a=at(c.a),b=at(c.b);
      if(adjacent(a,b)){
       const fixed=g.parent.edges.some(([r,c,d])=>6*r+c===Math.min(a,b)&&Math.abs(a-b)===(d==='d'?6:1));
       row.linkTrial={a,b,xor:c.parity,fixed,printed:[]};
      }
     }
    }
    const l=row.linkTrial;
    const legend=l&&!l.fixed&&adjacent(l.a,l.b)?(l.xor?' ×':' =')+(language==='fr'?' violet pointillé · lien déduit sous cette hypothèse':' dotted purple · link derived under this assumption'):'';
    (row.projection??={})[language]=label+' · '+title(h.cell,h.value)+(legend?' ·'+legend:'');
   }
   if(row.pedagogyStageKind==='close')check(!row.projection&&!row.action&&!row.target,'closed');
  }
 }
 return clone(rows);
}

export function present(pose,recordLegacy){
 const {certificate,event,parent,mark,trace}=verifiedPose(pose);
 const matches=globalThis.QuadludTangoPatternExplainer.forReplay(parent,...event.move);
 const body=causal(certificate);
 const replay=trace?{...body,checked:trace}:body;
 const base=repel(frames(replay,event,parent.state,mark.ref),body,parent,matches);
 // BIND1 used these exact stages. Retain only their kinds during validation.
 recordLegacy?.(base.map(row=>row.pedagogyStageKind));
 const rows=explainRelations(replay,base);
 // ADR-014: derive from the parent, render the same real move throughout.
 // Trial marks belong only to the overlay. Never write them to a snapshot.
 if(rows.length>1){
  const end=rows.at(-1);
  check(equal([end.action.cell,end.action.value],event.move),'unbound move');
  for(const row of rows){
   row.snapshot=clone(end.snapshot);
   row.proofMove=clone(end.action.cell);
   row.projectionVersion='446-rel2';
  }
 }
 return rows;
}
// Same conservative benefit rule as the compact classic display. Retain
// hypotheses, siblings and visible one-step proofs. Replace a derived edge
// only if its selected producer can be explained from the same public facts.
function repel(rows,b,p,matches){
 const printed=b.display?.premises;
 if(!matches.length||rows.length!==1||!printed?.some(x=>x.kind==='RELATION'&&!x.explicit&&x.dependencies?.length))return rows;
 const simpler=matches.filter(m=>m.premises.length<=printed.length);
 if(!simpler.length)return rows;
 // Only the repelled pair has this two-link explanation. Never switch
 // premise sets to use an unrelated match for the same value.

 const d=b.display,[a]=rows;
 if(rows.length!==1||d?.rule!=='RELATION_PROPAGATION'||b.chain?.length!==2||!equal(b.parent,p))return rows;
 const [t,last]=b.chain,[v,r]=d.premises;
 if(!equal(last,d)||d.premises.length!==2||v.kind!=='VALUE'||v.source!=='board'||v.hypothesis||
    t.rule!=='TRIPLE_CONSTRAINT'||t.premises.length!==1||r.kind!=='RELATION'||r.explicit||
    r.relation!=='OPPOSITE'||!equal(r.dependencies,[t.id])||!(equal([r.a,r.b],[v.cell,a.target])||equal([r.b,r.a],[v.cell,a.target])))return rows;
 if(r.path?.length!==1||r.path[0].explicit!==false||r.path[0].deductionId!==t.id||
    r.path[0].parity!==1||!equal([r.path[0].a,r.path[0].b],[r.a,r.b])||
    !t.conclusions.some(c=>c.type==='RELATION'&&c.parity===1&&c.relation==='OPPOSITE'&&equal([c.a,c.b],[v.cell,a.target])))return rows;
 const q=t.premises[0], [i,j]=v.cell, x=v.value;
 if(q.kind!=='RELATION'||!q.explicit||q.relation!=='SAME'||q.hypothesis||p.state[i][j]!==x||
    a.action.value!==1-x||!equal(a.action.cell,a.target)||!equal(a.beforeSnapshot.state,p.state))return rows;
 const area=[v.cell,q.a,q.b], [u,w]=q.a,[y,z]=q.b;
 if(![q.a,q.b].some(c=>equal(c,a.target))||p.state[u][w]!==-1||p.state[y][z]!==-1||
   !(i===u&&u===y&&z===w+1&&(j===w-1||j===z+1)||j===w&&w===z&&y===u+1&&(i===u-1||i===y+1))||
   !p.edges.some(e=>equal(e,[u,w,u===y?'r':'d','='])))return rows;
 const patternId='TANGO-P006';
 const found=simpler.some(m=>m.patternId===patternId&&
    equal(m.premises,[{kind:'cell',cell:v.cell,value:x},{kind:'relation',a:q.a,b:q.b,parity:0,explicit:true}])&&
    equal(m.conclusions,[q.a,q.b].map(cell=>({kind:'value',cell,value:1-x}))));
 if(!found)return rows;
 const [A,B,C]=area.map(([i,j])=>String.fromCharCode(65+i)+(j+1));
 function stage(kind,fr,en){return {certificate:a.certificate,patternId,pedagogyStageKind:kind,scopeState:'public',area:clone(area),
  beforeSnapshot:clone(a.beforeSnapshot),snapshot:clone(a.beforeSnapshot),caption:{fr,en}}}
 return [stage('where',`Regarde les trois cases alignées ${A}, ${B} et ${C}.`,`Look at the three cells in a line: ${A}, ${B} and ${C}.`),
  stage('rule',`Le signe = impose le même symbole en ${B} et ${C}. Trois symboles identiques à la suite sont interdits.`,`The = sign requires matching symbols at ${B} and ${C}. Three identical symbols in a row are forbidden.`),
  stage('why',`Avec ${x?'le soleil':'la lune'} en ${A}, répéter ce symbole dans la paire donnerait trois ${x?'soleils':'lunes'} à la suite.`,`With a ${x?'sun':'moon'} at ${A}, repeating that symbol in the pair would give three ${x?'suns':'moons'} in a row.`),
  {...a,patternId,grounds:clone(d.premises)}];
}

// ADR-014: an explanation is a view of one move. Only the last row acts.
// Work backwards from the selected consumer, never from the played value.
// A graph capture indexes scoped facts; a flat certificate indexes ordered hops.
function explainRelations(body,rows){
 const g=body.graph,leaf=body.display||g?.nodes[g.result];
 const scoped=body.format==='scoped-graph/1';
 if(!leaf||(!scoped&&rows.length!==1))return rows;
 const first=rows[0],base=(g||body).parent,steps=[],done=new Set();
 const used=new Set();
 const nodes=g?g.nodes:Object.fromEntries(body.chain.map(n=>[n.id,n]));
 const premises=n=>n.premises||n.refs.map(x=>x.claim);
 const index=([r,c])=>6*r+c;
 const name=([r,c])=>String.fromCharCode(65+r)+(c+1);
 const parity=p=>p.parity??(p.relation==='SAME'?0:1);
 const edge=p=>name(p.a)+(parity(p)?' ≠ ':' = ')+name(p.b);
 const tag=p=>[Math.min(index(p.a),index(p.b)),Math.max(index(p.a),index(p.b)),parity(p)].join('/');
 const pair=p=>({a:p.a,b:p.b,parity:parity(p)});
 const fact=(p,fr)=>p.cell?name(p.cell)+' = '+(p.value?(fr?'soleil':'sun'):(fr?'lune':'moon')):edge(p);
 const unit=(e,fr)=>e.family==='row'?(fr?'Ligne ':'Row ')+String.fromCharCode(65+e.id):(fr?'Colonne ':'Column ')+(e.id+1);
 // References are local to this verified certificate. Bind by producer AND
 // endpoints/parity, never by a shared coordinate or a remembered screen.
 const sources=new Map(),reads=new Map(),paths=new Map();
 const sourceId=(key,p)=>key+':'+tag(p);
 function provide(row,key,ps){
  for(const p of ps)sources.set(sourceId(key,p),row);
 }
 function consume(row,refs){
  for(const ref of refs)if(ref){
   const {p,source}=ref;
   check(source&&row,'unshown relation');
   if(!reads.has(source))reads.set(source,new Map());
   const outputs=reads.get(source);
   if(!outputs.has(tag(p)))outputs.set(tag(p),{p:pair(p),consumers:new Set()});
   outputs.get(tag(p)).consumers.add(row);
  }
 }
 function fromHop(h){
  if(!h.explicit)return {p:h,source:sources.get(sourceId(h.key,h))};
 }
 function retain(ordered){
  for(const [source,outputs] of reads){
   const start=ordered.indexOf(source);
   const conditional=!!(source.cause||source.relationProof.binding?.conditional);
   for(const {p,consumers} of outputs.values()){
    const uses=[...consumers].map(r=>ordered.indexOf(r));
    const end=Math.max(...uses);
    check(start>=0&&Math.min(...uses)>start,'relation lifetime');
    for(let i=start+1;i<=end;i++){
     const frame=ordered[i];
     check(frame.scopeState!=='closed'&&(!conditional||frame.scopeState==='active'),'relation scope');
     (frame.contextLinks??=[]).push({...clone(p),conditional,from:start,through:end,usedHere:consumers.has(frame)});
    }
   }
  }
  return ordered.map(row=>row.relationProof?clone(row):row);
 }
 function link(n,j,trial=null){
  const p=premises(n)[j];
  if(p.kind==='VALUE'){
   check(!p.hypothesis&&base.state[p.cell[0]][p.cell[1]]===p.value,'non-public value');
   return;
  }
  check(p.kind==='RELATION'&&!p.hypothesis,'non-public link');
  const hops=g?g.captures[n.refs[j].ref].path.map(k=>{
   const {f,origin}=g.facts[k];return {...f,key:origin};
  }):body.captures[p.captureId].path.map(h=>({...h,key:h.deductionId}));
  let at=p.a,xor=0;
  const path=[];
  for(const h of hops){
   const to=equal(at,h.a)?h.b:equal(at,h.b)?h.a:null;
   check(to&&[0,1].includes(h.parity),'broken link');
   if(h.explicit){
    check(base.edges.some(([r,c,d,s])=>tag({a:[r,c],b:[r+(d==='d'),c+(d==='r')],parity:+(s!=='=')})===tag(h)),'unprinted');
   }else{
    const producer=nodes[h.key];
    const inside=producer?.phase==='assumed';
    check(producer&&(!g||(inside?trial?.seen.has(h.key):producer.phase==='before')&&producer.order<n.order)&&
     producer.conclusions.some(v=>v.type==='RELATION'&&tag(v)===tag(h)),'missing link producer');
    if(!inside)prove(producer,h,h.key);
   }
   path.push({a:at,b:to,parity:h.parity});at=to;xor^=h.parity;
  }
  check(path.length&&equal(at,p.b)&&xor===parity(p),'wrong composition');
  if(path.length===1)return fromHop(hops[0]);
  if(!trial&&paths.has(tag(p)))return {p,source:paths.get(tag(p))};

  const flips=path.reduce((a,v)=>a+v.parity,0);
  add('composition',path,p,null,fr=>{
   const why=fr?(xor?'On change de symbole un nombre impair de fois':'On change de symbole un nombre pair de fois'):
    (xor?'The symbol flips an odd number of times':'The symbol flips an even number of times');
   const effect=fr?(xor?'les extrémités sont opposées':'les extrémités sont identiques'):
    (xor?'the ends differ':'the ends match');
   const prefix=!trial?'':trial.mixed?(fr?'Sous cette hypothèse · ':'Under this assumption · '):(fr?'Liens imprimés · ':'Printed links · ');
   return prefix+path.map(edge).join(', ')+'. '+why+' ('+flips+'), '+(fr?'donc ':'so ')+effect+'. '+edge(p)+'.';
  });
  const row=steps.at(-1);
  consume(row,hops.map(fromHop));
  if(trial){
   steps.pop();
   row.scopeState='active';
   row.projection=clone(first.projection);
   row.relationProof.binding={consumer:trial.key,reference:j,origins:hops.map(h=>h.key),conditional:trial.mixed};
   trial.before.push(row);
  }else paths.set(tag(p),row);
  return {p,source:row};
 }
 function add(rule,ps,h,details,caption){
  steps.push({certificate:first.certificate,scopeState:'public',pedagogyStageKind:'reasoning',
   beforeSnapshot:first.beforeSnapshot,snapshot:first.snapshot,
   relationProof:{rule,inputs:ps.map(p=>p.cell?{cell:p.cell,value:p.value}:pair(p)),output:pair(h),details},
   caption:{fr:caption(true),en:caption(false)}});
 }
 function producerDetails(n,h,key,ps){
  if(n.explanationData||n.details)return n.explanationData||n.details;
  const row=body.checked.find(v=>v.key===key);
  check((scoped||body.format==='component/1')&&row.rule===n.rule,'unbound trace');
  const [family,id]=(row.unit||row.name).split(':');
  const target=[h.a,h.b].find(c=>!ps.some(p=>equal(p.a,c)||equal(p.b,c)));
  return {family,id:Number(id),target,domains:row.domain?.map(w=>Array.from(w,Number))};
 }
 function prove(n,h,key){
  used.add(key);
  const triple=n.rule==='TRIPLE_CONSTRAINT';
  const id=key+':'+(triple?'pair':tag(h));
  if(done.has(id))return;
  const ps=premises(n),e=producerDetails(n,h,key,ps);
  const inputs=ps.map((_,j)=>link(n,j));
  done.add(id);
  const domain=n.rule==='LINE_DOMAIN_SUPPORT';
  if(triple)check(e.target&&n.conclusions.length===2&&n.conclusions.every(o=>o.type==='RELATION'&&o.parity===1),'triple outputs');
  if(domain){
   const axis=e.family==='row'?1:0;
   check(e.domains.length&&e.domains.every(w=>(w[h.a[axis]]^w[h.b[axis]])===h.parity),'unproved relation');
  }
  // One triple proves opposition to both members. Explain the pair once.
  add(n.rule,ps,h,domain?{family:e.family,id:e.id,domains:e.domains}:null,fr=>{
   const given=ps.map(p=>fact(p,fr)).join(', '),result=edge(h)+'.';
   const prefix=unit(e,fr)+' · '+given+'. ';
   if(n.rule==='TRIPLE_CONSTRAINT')
    return prefix+(fr?'Pour éviter trois symboles identiques de suite, ':'To avoid three identical symbols in a row, ')+name(e.target)+(fr?' doit être à l’opposé de la paire. Donc ':' must be opposite to the pair. So ')+n.conclusions.map(edge).join(', ')+'.';
   if(n.rule==='BALANCE_RELATION')
    return prefix+(fr?'Avec deux soleils et deux lunes déjà placés, il reste un de chaque. Donc ':'Two suns and two moons are in place. One of each remains. So ')+result;
   check(domain,'unsupported relation rule');
   const cells=Array.from({length:6},(_,i)=>e.family==='row'?[e.id,i]:[i,e.id]);
   const same=(a,b)=>ps.some(p=>p.a&&tag(p)===tag({a:cells[a],b:cells[b],parity:0}));
   const opp=(a,b)=>ps.some(p=>p.a&&tag(p)===tag({a:cells[a],b:cells[b],parity:1}));
   const c=i=>name(cells[i]);
   // Two balanced pairs leave exactly one of each symbol for the ends.
   if(tag(h)===tag({a:cells[0],b:cells[5],parity:1})&&same(2,3))
    return prefix+c(1)+(fr?' et ':' and ')+c(4)+(fr?' doivent être à l’opposé de la paire centrale pour éviter un triple. Au milieu, deux soleils et deux lunes. Il reste un de chaque aux extrémités. Donc ':' must be opposite to the middle pair to prevent triples. The middle four contain two suns and two moons. One of each remains at the ends. So ')+result;
   if(tag(h)===tag({a:cells[0],b:cells[5],parity:1})&&same(0,1)&&opp(1,2)&&opp(3,4))
    return prefix+(fr?'Les paires ':'The pairs ')+c(1)+'–'+c(2)+(fr?' et ':' and ')+c(3)+'–'+c(4)+(fr?' apportent chacune un soleil et une lune. Il en reste un de chaque. Donc ':' each contribute one sun and one moon. One of each remains. So ')+result;
   return prefix+(fr?'Avec trois soleils, trois lunes et aucun triple, toutes les possibilités ci-dessous donnent ':'With three suns, three moons and no triples, every pattern below gives ')+result;
  });
  if(triple)steps.at(-1).relationProof.outputs=n.conclusions.map(pair);
  provide(steps.at(-1),key,triple?n.conclusions:[h]);
  consume(steps.at(-1),inputs);
 }
 if(scoped){
  // Only follow reads of the selected inner causes. Mixed paths become valid
  // inside the trial only: introduce their public hops, never their result.
  const required=new Set(body.supportKeys);
  const insertions=new Map(),seen=new Set();
  for(const key of body.causes.order){
   const n=g.nodes[key];
   const row=rows.find(r=>r.cause?.key===key);
   const inputs=n.refs.map(({claim,ref},j)=>{
    if(claim.kind!=='RELATION')return;
    const path=g.captures[ref].path.map(k=>g.facts[k]);
    const mixed=path.some(h=>nodes[h.origin]?.phase==='assumed');
    const printed=path.every(h=>h.origin==='public');
    // A relation claim may have hypothesis=false even for a mixed path.
    // Check each producer in the selected causal order, not the claim flag.
    if(mixed||printed){
     if(path.length===1)return fromHop({...path[0].f,key:path[0].origin});
     if(!insertions.has(key))insertions.set(key,[]);
     return link(n,j,{seen,key,mixed,before:insertions.get(key)});
    }else return link(n,j);
   });
   consume(row,inputs);
   provide(row,key,n.conclusions.filter(c=>c.type==='RELATION'));
   seen.add(key);
  }
  // An exclusion may read a public relation directly, without an inner
  // propagation. Keep its exact endpoints, parity and originating node.
  const cell=i=>[Math.floor(i/6),i%6];
  const patterns=rows.filter(r=>r.pedagogyStageKind==='pattern');
  for(const [i,row] of (body.causes.witness.checks||[]).entries()){
   const events=(row.localCase?.events||[]).map(e=>({key:e.source,a:e.a,b:e.c,xor:e.b}));
   for(const x of [...(row.conflicts||[]),...events]){
    if(!required.has(x.key)&&!seen.has(x.key))continue;
    const h={a:cell(x.a),b:cell(x.b),parity:x.xor};
    const producer=nodes[x.key];
    check(producer.phase===(required.has(x.key)?'before':'assumed')&&
     producer.conclusions.some(c=>c.type==='RELATION'&&tag(c)===tag(h)),'exclusion link');
    if(required.has(x.key))prove(producer,h,x.key);
    check(patterns[i]?.trialWord===row.word,'wrong exclusion');
    consume(patterns[i],[fromHop({...h,key:x.key})]);
   }
  }
  check([...required].every(key=>used.has(key)),'missing public support');
  check(first.hypothesis&&(!required.size||steps.length),'missing assumption');
  // Keep the original hypothesis, all inner causes and all discharges.
  // Their public support summary is now detailed just before the trial.
  if(required.size)for(const language of ['fr','en']){
   const prefix=first.supports[language].map(s=>s.text).join('. ')+'. ';
   check(first.caption[language].startsWith(prefix),'unbound support summary');
   first.caption[language]=first.caption[language].slice(prefix.length);
  }
  for(const row of rows)row.relationSummary=true;
  const ordered=rows.flatMap(row=>[...(insertions.get(row.cause?.key)||[]),row]);
  check(ordered.length===rows.length+[...insertions.values()].reduce((sum,v)=>sum+v.length,0),'missing consumer');
  return retain([...steps,...ordered]);
 }
 const ps=premises(leaf);
 // Propagation along printed edges already spells out every hop.
 if(!ps.some(p=>p.kind==='RELATION'&&!p.explicit&&
   (leaf.rule!=='RELATION_PROPAGATION'||p.dependencies?.length)))return rows;
 consume(first,ps.map((_,j)=>link(leaf,j)));
 if(!steps.length)return rows;
 const e=leaf.explanationData||leaf.details;
 first.relationSummary=true;
 first.grounds=ps.map(p=>p.cell?{cell:p.cell}:pair(p));
 if(leaf.rule==='LINE_DOMAIN_SUPPORT')first.domainView={family:e.family,id:e.id,domains:e.domains};
 for(const step of steps)step.proofMove=first.target;
 return retain([...steps,first]);
}
