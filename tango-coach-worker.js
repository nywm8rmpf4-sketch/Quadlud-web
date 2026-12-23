/* QUADLUD — dedicated classic Coach planner, B2.
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 */
'use strict';
// Keep the same versioned URLs and relative order as the public shell.
// The two ranking bridges normally install only in a document.
importScripts(
  './game-contract.js?v=3.1.8',
  './game-manifest.js?v=3.1.8-u14r2-manifest',
  './game-registry.js?v=3.1.8',
  './difficulty-rating.js?v=3.1.8',
  './tango-logic.js?v=3.2.1-b3-prop1',
  './tango-difficulty.js?v=3.1.8',
  './tutor-move-selector.js?v=3.1.9-a11',
  './pedagogy-next-move-policy.js?v=3.1.9-hf3.8-r1',
  './tango-played-move-planner.js?v=3.1.9-a13r3-advanced-frontier-v1',
  './tango-attention-continuity-bridge.js?v=3.1.9-hf3.8-r1',
  './tango-tutor-frontier-pruner-r5.js?v=3.1.9-hf3.9-r5.1b-v12',
  './tango-played-move-runtime.js?v=3.1.9-a13r6-single-proof-7d',
  './tango-human-cost-bridge.js?v=3.1.9-r3ui-human-cost-7d-v5',
  './cognitive-cost.js?v=3.1.9-cognitive-v1',
  './tango-cognitive-patterns.js?v=3.1.9-cognitive-patterns-v1',
  './tango-cognitive-pedagogy-bridge.js?v=3.1.9-cognitive-ranking-r2'
);
if(!self.QuadludTangoHumanCostBridge.install()||
   !self.QuadludTangoCognitivePedagogyBridge.install())throw Error('Coach ranking unavailable');
// Capture the function used lexically by installCoach, before the separate
// direct-visible bridge can replace the browser export.
importScripts('./tango-human-pedagogy-r4.js?v=3.2.1-l2-coachquota1');
const choose=self.QuadludTangoHumanPedagogyR4.chooseGloballySimplestPlan;
self.onmessage=({data})=>{
  const {payload,key,epoch}=data;
  if(payload.schema!==1||payload.policyVersion!=='coach-r4-b3-v2'||
     JSON.stringify(payload)!==key||!Number.isSafeInteger(epoch))throw Error('Invalid Coach request');
  const {n,state,edges,givens}=payload.board;
  // Mirror hintT's classical preflight, then the fresh session in installCoach.
  const board={n,state,edges,givens};
  const initial=self.TangoLogic.createSession(board).nextDeduction();
  const plan=initial.deduction&&!initial.contradiction?
    choose(self.TangoLogic.createSession(board),payload.diff):null;
  // hintFlow retains the JSON copy of the selected plan, not live objects.
  self.postMessage({key,epoch,plan:plan&&JSON.parse(JSON.stringify(plan))});
};
