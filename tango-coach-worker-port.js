/* QUADLUD — isolated B2 worker transport.
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 */
(function(root){
  'use strict';
  const policyVersion='coach-r4-b3-v2';
  const url=new URL('./tango-coach-worker.js?v='+policyVersion+'-quota1',document.currentScript.src);
  function compute(request,signal){
    return new Promise((resolve,reject)=>{
      if(signal.aborted||request.payload.policyVersion!==policyVersion)
        return reject(Error('Inactive Coach request'));
      const worker=new Worker(url,{name:'quadlud-coach'});
      let stopped=false;
      const stop=()=>{
        if(stopped)return false;
        stopped=true;
        clearTimeout(timer);
        signal.removeEventListener('abort',fail);
        worker.terminate();
        return true;
      };
      const fail=()=>{if(stop())reject(Error('Coach calculation unavailable'));};
      const timer=setTimeout(fail,15000);
      signal.addEventListener('abort',fail,{once:true});
      worker.onerror=event=>{event.preventDefault();fail();};
      worker.onmessageerror=fail;
      worker.onmessage=({data})=>{if(stop())resolve(data);};
      try{worker.postMessage(request);}catch{fail();}
    });
  }
  // A click can first roll history back to the last trusted node. A plan
  // for the speculative position must never cross that boundary.
  function create(){
    const cache=root.QuadludTangoCoachPlanCache.create(compute,{preserveEdgeOrder:true});
    function eligible(boundary,view){
      if(boundary?.valid===true&&boundary.undoCount===0&&boundary.cursorNodeId&&
         boundary.cursorNodeId===boundary.boundaryNodeId)return true;
      if(boundary?.undoCount>0&&view&&root.QuadludCoachSession?.returnedCheckpoint?.(boundary,view))return true;
      cache.invalidate();
      return false;
    }
    return Object.freeze({
      start(view,boundary){return eligible(boundary,view)?cache.start(view):null;},
      read(ticket,view,boundary){return eligible(boundary,view)?cache.read(ticket,view):null;},
      invalidate:cache.invalidate
    });
  }
  root.QuadludTangoCoachWorkerPort=Object.freeze({policyVersion,create});
})(globalThis);
