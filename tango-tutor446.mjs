// QUADLUD · Copyright © 2026 Serge Benoliel. Private candidate.
import {catalog} from './tango-index446.mjs';
import {reader,digest} from './tango-replay446.mjs?v=rel1';
// Private snapshot from successful replay. Reject foreign or edited presentation input.
const issued=new WeakMap();
export function verifiedPose(pose){
 const original=issued.get(pose);
 check(original&&equal(original,pose),'Invalid or modified pose');
 return clone(original);
}
const rows=new Map(catalog.entries.map(row=>[row[0],row]));
const clone=structuredClone;
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const version=catalog.version;
const byId=id=>{check(rows.has(id),'Grid unavailable');return rows.get(id)};
const ids=Object.freeze([...rows.keys()]);
const asset=new URL('./tango446.bin',import.meta.url);
function publicRoot(root){
 const {n,state,edges,game,diff}=root;
 check(Object.keys(root).sort().join(',')==='diff,edges,game,n,state','Expected public root only');
 return clone({n,state,edges,game,diff});
}
export function list(level){
 return ids.filter(k=>level===undefined||k.split('-')[0]===level);
}
// Call once per app. Explicit dependency injection allows offline and Node checks.
export async function load(fetchAsset=globalThis.fetch){
 const response=await fetchAsset(new URL(asset));
 check(response.ok,'Missing tutor data');
 const pack=new Uint8Array(await response.arrayBuffer()).slice();
 check(pack.length===catalog.size&&await digest(pack)===catalog.pack,'Bad tutor data');
 async function open(id,initial,mark=null){
  const [,start,size,sha,inputSHA,planSHA,n,profile]=byId(id);
  const owner=publicRoot(initial),resume=clone(mark);
  const bytes=pack.slice(start,start+size);
  check(await digest(bytes)===sha,'Packet mismatch');
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const data=new Uint8Array(await new Response(stream).arrayBuffer());
  check(data[0]===91&&data[n+1]===44&&data.at(-1)===93,'Packet format');
  check(await digest(data.subarray(1,1+n))===inputSHA&&await digest(data.subarray(n+2,-1))===planSHA,'Source mismatch');
  const [input,plan]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
  check(input.id===id&&plan.id===id&&plan.tree===catalog.tree&&equal(publicRoot(input.root),owner),'Foreign root');
  // Reconstruct the log from the certificates. Never ship the archived reader board.
  const {log,traces}=await reader(profile)(input,clone(plan));
  const chain=new Map(plan.certs.map(c=>[c.ref,c.body]));
  const binding={version,id,inputSHA,planSHA};
  const count=log.length;
  function stamp(step){
   check(Number.isInteger(step)&&step>=0&&step<=count,'Bad cursor');
   return {...binding,step,ref:step?plan.actions[step-1].ref:null};
  }
  const position=resume===null?0:resume.step;
  if(resume!==null)check(equal(stamp(position),resume),'Foreign bookmark');
  // A pose is one move, including when a previous certificate proves several.
  // Parent = state immediately before this pose. Proof parent is inside certificate.
  function pose(step){
   const mark=stamp(step);
   check(step>0,'No action at start');
   const m=log[step-1],parent=clone(owner);
   for(let i=0;i<step-1;i++){
    const [[r,c],value]=log[i].move;
    parent.state[r][c]=value;
   }
   const item={mark,parent,trace:clone(traces.get(mark.ref)),event:clone(m),certificate:clone(chain.get(mark.ref)),
    first:plan.certs[m.origin-1].ref===plan.actions[step-1].ref&&
      (step===1||plan.actions[step-2].ref!==mark.ref)};
   issued.set(item,clone(item));return item;
  }
  return Object.freeze({id,count,position,stamp,pose});
 }
 return Object.freeze({version,open});
}
