/*
 * QUADLUD — Soleil/Lune precomputed puzzle pool runtime
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Proprietary software. Copying, modification, redistribution or exploitation
 * without prior written authorization is prohibited.
 */
(function(root,factory){
  'use strict';
  const api=factory(root,(typeof module!=='undefined'&&module.exports)?require('./difficulty-rating.js'):root.DifficultyRating);
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.QuadludTangoPrecomputedPoolRuntime=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root,DR){
'use strict';
if(!DR)throw new Error('Soleil-Lune precomputed pool requires DifficultyRating');
const VERSION=4,SCHEMA=2,POOL_VERSION='tango-runtime-pool-v1',EXACT_DATA_SCHEMA=2,EXACT_DATA_VERSION='tango-runtime-pool-v321-446';
const DIFF={easy:'easy',facile:'easy',medium:'medium',moyen:'medium',hard:'hard',difficile:'hard',expert:'expert'};
const TIER={easy:0,medium:1,hard:2,expert:3};
const FINGERPRINT=/^qfp1-[0-9a-f]{32}$/;
const shards=new Map(),bags=new Map(),lastPicked=new Map();
const stats={puzzleHits:0,puzzleMisses:0,shardRejects:0,dataRejects:0,exactHits:0,legacyHits:0};
const copy=v=>v==null?v:JSON.parse(JSON.stringify(v));
const normalizeDiff=d=>DIFF[String(d||'').trim().toLowerCase()]||null;
function exactData(){
  if(root?.QuadludTangoRuntimePoolData)return root.QuadludTangoRuntimePoolData;
  if(typeof module!=='undefined'&&module.exports){try{return require('./tango-runtime-pool-data.js')}catch(_){return null}}
  return null
}
function validSolutionGrid(grid){return Array.isArray(grid)&&grid.length===6&&grid.every(row=>Array.isArray(row)&&row.length===6&&row.every(v=>v===0||v===1))}
function decodeSolution(bits){if(typeof bits!=='string'||bits.length!==36||/[^01]/.test(bits))return null;return Array.from({length:6},(_,r)=>Array.from({length:6},(_,c)=>Number(bits[r*6+c])))}
function validEdge(e){if(!Array.isArray(e)||e.length!==4)return false;const [r,c,d,rel]=e;if(!Number.isInteger(r)||!Number.isInteger(c)||!['r','d'].includes(d)||!['=','×'].includes(rel))return false;if(r<0||r>=6||c<0||c>=6)return false;return d==='r'?c<5:r<5}
function validGivenList(givens){return Array.isArray(givens)&&givens.length===new Set(givens).size&&givens.every(i=>Number.isInteger(i)&&i>=0&&i<36)}
function validateEntry(entry){
  if(!Array.isArray(entry)||entry.length<4)return false;
  const [solution,givens,edges,fingerprint]=entry;
  return !!decodeSolution(solution)&&validGivenList(givens)&&Array.isArray(edges)&&edges.every(validEdge)&&FINGERPRINT.test(String(fingerprint||''))
}
function validateExactEntry(entry){return !!entry&&typeof entry==='object'&&typeof entry.id==='string'&&validSolutionGrid(entry.solution)&&validGivenList(entry.givens)&&Array.isArray(entry.edges)&&entry.edges.every(validEdge)&&FINGERPRINT.test(String(entry.fingerprint||''))}
const allowed={"easy":["easy-001","easy-002","easy-003","easy-004","easy-005","easy-006","easy-007","easy-008","easy-009","easy-010","easy-011","easy-012","easy-013","easy-014","easy-015","easy-016","easy-017","easy-018","easy-019","easy-020","easy-021","easy-022","easy-023","easy-024","easy-025","easy-026","easy-027","easy-028","easy-029","easy-030","easy-031","easy-032","easy-033","easy-034","easy-035","easy-036","easy-037","easy-038","easy-039","easy-040","easy-041","easy-042","easy-043","easy-044","easy-045","easy-046","easy-047","easy-048","easy-049","easy-050","easy-051","easy-052","easy-053","easy-054","easy-055","easy-056","easy-057","easy-058","easy-059","easy-060","easy-061","easy-062","easy-063","easy-064","easy-065","easy-066","easy-067","easy-068","easy-069","easy-070","easy-071","easy-072","easy-073","easy-074","easy-075","easy-076","easy-077","easy-078","easy-079","easy-080","easy-081","easy-082","easy-083","easy-084","easy-085","easy-086","easy-087","easy-088","easy-089","easy-090","easy-091","easy-092","easy-093","easy-094","easy-095","easy-096","easy-097","easy-098","easy-099","easy-100","easy-101","easy-102","easy-103","easy-104","easy-105","easy-106","easy-107","easy-108","easy-109","easy-110","easy-111","easy-112","easy-113","easy-114","easy-115","easy-116","easy-117","easy-118","easy-119","easy-120"],"medium":["medium-001","medium-002","medium-003","medium-004","medium-005","medium-006","medium-007","medium-008","medium-009","medium-010","medium-011","medium-012","medium-013","medium-014","medium-015","medium-016","medium-017","medium-018","medium-019","medium-020","medium-021","medium-022","medium-023","medium-024","medium-025","medium-026","medium-027","medium-028","medium-029","medium-030","medium-031","medium-032","medium-033","medium-034","medium-035","medium-036","medium-037","medium-038","medium-039","medium-040","medium-041","medium-042","medium-043","medium-044","medium-045","medium-046","medium-047","medium-048","medium-049","medium-050","medium-051","medium-052","medium-053","medium-054","medium-055","medium-056","medium-057","medium-058","medium-059","medium-060","medium-061","medium-062","medium-063","medium-064","medium-065","medium-066","medium-067","medium-068","medium-069","medium-070","medium-071","medium-072","medium-073","medium-074","medium-075","medium-076","medium-077","medium-078","medium-079","medium-080","medium-081","medium-082","medium-083","medium-084","medium-085","medium-086","medium-087","medium-088","medium-089","medium-090","medium-091","medium-092","medium-093","medium-094","medium-095","medium-096","medium-097","medium-098","medium-099","medium-100","medium-101","medium-102","medium-103","medium-104","medium-105","medium-106","medium-107","medium-108","medium-109","medium-110","medium-111","medium-112","medium-113","medium-114","medium-115","medium-116","medium-117","medium-118","medium-119","medium-120"],"hard":["hard-001","hard-002","hard-003","hard-004","hard-005","hard-006","hard-007","hard-008","hard-009","hard-010","hard-011","hard-012","hard-013","hard-014","hard-015","hard-016","hard-017","hard-018","hard-019","hard-020","hard-021","hard-022","hard-023","hard-024","hard-025","hard-026","hard-027","hard-028","hard-029","hard-030","hard-031","hard-032","hard-033","hard-034","hard-035","hard-036","hard-037","hard-038","hard-039","hard-040","hard-041","hard-042","hard-043","hard-044","hard-045","hard-046","hard-047","hard-048","hard-049","hard-050","hard-051","hard-052","hard-053","hard-054","hard-055","hard-056","hard-057","hard-058","hard-059","hard-060","hard-061","hard-062","hard-063","hard-064","hard-065","hard-066","hard-067","hard-068","hard-069","hard-070","hard-071","hard-072","hard-073","hard-074","hard-075","hard-076","hard-077","hard-078","hard-079","hard-080","hard-081","hard-082","hard-083","hard-084","hard-085","hard-086","hard-087","hard-088","hard-089","hard-090","hard-091","hard-092","hard-093","hard-094","hard-095","hard-096","hard-097","hard-098","hard-099","hard-100","hard-101","hard-102","hard-103","hard-104","hard-105","hard-106","hard-107","hard-108","hard-109","hard-110","hard-111","hard-112","hard-113","hard-114","hard-115","hard-116","hard-117","hard-118","hard-119","hard-120"],"expert":["expert-001","expert-002","expert-003","expert-004","expert-005","expert-006","expert-007","expert-008","expert-009","expert-010","expert-011","expert-012","expert-013","expert-014","expert-015","expert-016","expert-017","expert-018","expert-019","expert-020","expert-021","expert-022","expert-023","expert-024","expert-025","expert-026","expert-027","expert-028","expert-029","expert-030","expert-031","expert-032","expert-033","expert-034","expert-035","expert-036","expert-037","expert-038","expert-040","expert-041","expert-042","expert-043","expert-044","expert-045","expert-046","expert-048","expert-049","expert-050","expert-053","expert-054","expert-055","expert-056","expert-057","expert-058","expert-059","expert-060","expert-062","expert-063","expert-064","expert-066","expert-067","expert-068","expert-070","expert-072","expert-075","expert-076","expert-077","expert-080","expert-081","expert-082","expert-083","expert-084","expert-085","expert-087","expert-088","expert-090","expert-091","expert-093","expert-095","expert-100","expert-104","expert-105","expert-108","expert-112","expert-118","expert-120"]};
function ids(d){return exactPool(d)?.map(x=>x.id)||[]}
function choose(d,id){
 const entries=exactPool(d),i=entries?.findIndex(e=>e.id===id);
 if(!(i>=0))throw new Error('Grid unavailable');
 return puzzleFromExactEntry(entries[i],d,entries.length,i)
}
function seeded(d,n){
 if(!Number.isInteger(n))throw new Error('Seed required');
 const a=ids(d);return choose(d,a[(n>>>0)%a.length])
}
function matches(c){
 try{
  const a=choose(c.diff,c.generationStats.poolEntryId);
  return c.generationStats.fingerprint===a.generationStats.fingerprint&&
   JSON.stringify(a.edges)===JSON.stringify(c.edges)&&JSON.stringify([...a.givens])===JSON.stringify([...c.givens])&&
   JSON.stringify(a.sol)===JSON.stringify(c.sol)
 }catch{return false}
}
function validateExactData(data){
  if(!data||Number(data.schema)!==EXACT_DATA_SCHEMA||String(data.version)!==EXACT_DATA_VERSION||!data.pools||typeof data.pools!=='object')return false;
  for(const d of ['easy','medium','hard','expert'])if(data.counts?.[d]!==allowed[d].length||!Array.isArray(data.pools[d])||data.pools[d].length!==allowed[d].length||data.pools[d].some((e,i)=>e?.id!==allowed[d][i])||!data.pools[d].every(validateExactEntry))return false;
  return true
}
function profileFromFingerprint(diff,fingerprint){
  const d=normalizeDiff(diff),tier=typeof DR.tierIndex==='function'?DR.tierIndex(d):TIER[d];
  if(!d||!Number.isInteger(tier)||!FINGERPRINT.test(String(fingerprint||'')))return null;
  return {schema:DR.SCHEMA_VERSION??1,ratingVersion:DR.RATING_VERSION??1,game:'tango',status:'solved',difficulty:d,minimumRequiredTier:tier,budgetHit:false,fingerprint:String(fingerprint)}
}
function registerShard(shard){
  const difficulty=normalizeDiff(shard?.difficulty);
  if(!shard||Number(shard.schema)!==SCHEMA||String(shard.version)!==POOL_VERSION||!difficulty||!Array.isArray(shard.entries)||shard.entries.length<120||!shard.entries.every(validateEntry)){
    stats.shardRejects++;throw new Error('Invalid Soleil-Lune runtime pool shard')
  }
  shards.set(difficulty,Object.freeze({schema:SCHEMA,version:POOL_VERSION,difficulty,entries:shard.entries}));bags.delete(`legacy:${difficulty}`);lastPicked.delete(`legacy:${difficulty}`);return {difficulty,count:shard.entries.length}
}
function unregisterShard(diff){const d=normalizeDiff(diff);bags.delete(`legacy:${d}`);lastPicked.delete(`legacy:${d}`);return shards.delete(d)}
function exactPool(diff){const d=normalizeDiff(diff),data=exactData();if(!d||!validateExactData(data))return null;return data.pools[d]}
function hasShard(diff){const d=normalizeDiff(diff),exact=exactPool(d),s=shards.get(d);return !!(exact&&exact.length>0)}
function refillBag(key,size,rng){const a=Array.from({length:size},(_,i)=>i),random=typeof rng==='function'?rng:Math.random;for(let i=a.length-1;i>0;i--){const n=Number(random()),j=Math.max(0,Math.min(i,Math.floor((Number.isFinite(n)?n:0)*(i+1))));[a[i],a[j]]=[a[j],a[i]]}const last=lastPicked.get(key);if(a.length>1&&a[a.length-1]===last)[a[0],a[a.length-1]]=[a[a.length-1],a[0]];bags.set(key,a);return a}
function generationStats(diff,fingerprint,poolSize,id,version){return {generatorVersion:DR.GENERATOR_VERSION??1,targetDifficulty:diff,strategy:'certified-precomputed-pool',attempts:0,randomAttempts:0,templateAttempts:0,rejected:{structure:0,uniqueness:0,ratingMismatch:0,budgetExhausted:0,invalid:0},fallbackUsed:false,fingerprint,poolVersion:version,poolEntryId:id,poolFingerprint:fingerprint,poolSize}}
function puzzleFromEntry(entry,diff,poolSize,index){const [solution,givenList,edges,fingerprint]=entry,sol=decodeSolution(solution),difficultyProfile=profileFromFingerprint(diff,fingerprint);if(!sol||!difficultyProfile)return null;return {sol,givens:new Set(givenList),edges:copy(edges),difficultyProfile,generationStats:generationStats(diff,fingerprint,poolSize,`${diff}-${index}`,POOL_VERSION)}}
function puzzleFromExactEntry(entry,diff,poolSize,index){if(!validateExactEntry(entry))return null;const difficultyProfile=profileFromFingerprint(diff,entry.fingerprint);if(!difficultyProfile)return null;return {sol:copy(entry.solution),givens:new Set(entry.givens),edges:copy(entry.edges),difficultyProfile,generationStats:generationStats(diff,entry.fingerprint,poolSize,entry.id||`${diff}-${index}`,EXACT_DATA_VERSION)}}
function takeFrom(source,key,diff,rng,convert){let bag=bags.get(key);if(!bag||!bag.length||bag.some(i=>i<0||i>=source.length))bag=refillBag(key,source.length,rng);const index=bag.pop(),candidate=convert(source[index],diff,source.length,index);if(!candidate)return null;lastPicked.set(key,index);return candidate}
function takePuzzle(diff,rng=Math.random){
  const d=normalizeDiff(diff);if(!d){stats.puzzleMisses++;return null}
  const data=exactData();if(data&&!validateExactData(data)){stats.dataRejects++;stats.puzzleMisses++;return null}
  const exact=data?.pools?.[d];if(Array.isArray(exact)&&exact.length>0){const candidate=takeFrom(exact,`exact:${d}`,d,rng,puzzleFromExactEntry);if(candidate){stats.puzzleHits++;stats.exactHits++;return candidate}}

  stats.puzzleMisses++;return null
}
function info(){const data=exactData(),exactValid=validateExactData(data);return Object.freeze({version:VERSION,schema:SCHEMA,poolVersion:POOL_VERSION,exactDataVersion:exactValid?data.version:null,exactRegistered:exactValid?Object.fromEntries(['easy','medium','hard','expert'].map(d=>[d,data.pools[d].length])):{},legacyRegistered:Object.fromEntries([...shards].map(([d,s])=>[d,s.entries.length])),stats:{...stats}})}
function resetForTests(){shards.clear();bags.clear();lastPicked.clear();for(const k of Object.keys(stats))stats[k]=0}
return Object.freeze({VERSION,SCHEMA,POOL_VERSION,EXACT_DATA_SCHEMA,EXACT_DATA_VERSION,normalizeDiff,registerShard,unregisterShard,hasShard,takePuzzle,ids,choose,seeded,matches,info,stats,_test:Object.freeze({exactData,validSolutionGrid,decodeSolution,validEdge,validGivenList,validateEntry,validateExactEntry,validateExactData,profileFromFingerprint,refillBag,puzzleFromEntry,puzzleFromExactEntry,resetForTests})});
});
