/* QUADLUD — Copyright © 2026 Serge Benoliel. All rights reserved. */
'use strict';
importScripts('./tango-logic.js?v=3.2.1-l1-placement2');
self.onmessage=({data:{version,revision,board,change}})=>{
  const {row,column,from,to}=change;
  if(version!==1||from!==-1||board.state[row][column]!==from||![0,1].includes(to))
    throw Error('Invalid placement origin');
  const proof=TangoLogic.createSession(board).proveAction([row,column],to,true);
  postMessage({version,revision,change,proof});
};
