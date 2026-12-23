// Copyright © 2026 Serge Benoliel. Public board and selected plan only.
'use strict';
importScripts('./tango-generator.js?v=3.1.9-diversity-pilot-v4',
  './tango-pattern-registry.js?v=3.2.1-c1','./tango-pattern-recognizer.js?v=3.2.1-c1',
  './tango-pattern-explainer.js?v=3.2.1-c5');
self.onmessage=({data:{board,plan,turn,key}})=>{
  const api=QuadludTangoPatternExplainer;
  const audit=api.prepare(board,plan,turn) || api.preparePair(board,plan,turn);
  for(const candidate of audit?.candidates||[]){
    if(!['TANGO-P003','TANGO-P006'].includes(candidate.patternId))continue;
    const r=audit.review(board,turn,candidate);
    if(r?.mode==='pattern'&&r.plan===plan&&r.reason==='printed-support'){
      postMessage({key,candidate});return;
    }
  }
  postMessage({key,candidate:null});
};
