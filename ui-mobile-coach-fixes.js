/*
 * QUADLUD — mobile immersive game + persistent Logic Coach window
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 */
(function(root,factory){
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.QuadludMobileCoachUi=api;
  if(typeof document!=='undefined')api.install();
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
  'use strict';

  const STORAGE_KEY='quadlud.ui.coach-position.v1';
  const APPLY_LABELS=Object.freeze({
    en:'Apply',zh:'应用',hi:'लागू करें',es:'Aplicar',ar:'تطبيق',fr:'Appliquer',bn:'প্রয়োগ করুন',pt:'Aplicar',id:'Terapkan',ur:'لاگو کریں',
    bg:'Приложи',hr:'Primijeni',cs:'Použít',da:'Anvend',nl:'Toepassen',et:'Rakenda',fi:'Käytä',de:'Anwenden',el:'Εφαρμογή',hu:'Alkalmaz',
    ga:'Cuir i bhfeidhm',it:'Applica',lv:'Lietot',lt:'Taikyti',mt:'Applika',pl:'Zastosuj',ro:'Aplică',sk:'Použiť',sl:'Uporabi',sv:'Tillämpa'
  });
  let cachedR4=null;const uiStageByFlow=new WeakMap();
  const creditedByFlow=new WeakMap();
  let cachedHtml=null,cachedFlowKey=null,installed=false,originalShow=null,originalHintStage=null,originalCoachUsage=null;

  function doc(){return root?.document||null}
  function currentFlow(){try{return typeof current!=='undefined'&&current?current.hintFlow:null}catch(_){return null}}
  function currentGame(){try{return typeof current!=='undefined'&&current?String(current.game||''):''}catch(_){return ''}}
  function trSafe(key,fallback){try{return typeof tr==='function'?tr(key):fallback}catch(_){return fallback}}
  function orientationKey(){return (Number(root?.innerWidth)||0)>=(Number(root?.innerHeight)||0)?'landscape':'portrait'}
  function flowKey(flow=currentFlow()){
    if(!flow)return null;
    return [currentGame(),flow.kind||'',flow.boardKey||'',flow.signature||'',flow.key||''].join('|')
  }
  function readPositions(){try{const raw=root?.localStorage?.getItem(STORAGE_KEY);const parsed=raw?JSON.parse(raw):{};return parsed&&typeof parsed==='object'?parsed:{}}catch(_){return {}}}
  function writePositions(value){try{root?.localStorage?.setItem(STORAGE_KEY,JSON.stringify(value));return true}catch(_){return false}}
  function clampGeometry(notice,left,top){
    const pad=8,W=Math.max(1,Number(root?.innerWidth)||390),H=Math.max(1,Number(root?.innerHeight)||844),w=notice?.offsetWidth||Math.min(W*.92,520),h=notice?.offsetHeight||130;
    return {pad,W,H,w,h,left:Math.max(pad,Math.min(Number(left)||pad,W-w-pad)),top:Math.max(pad,Math.min(Number(top)||pad,H-h-pad))}
  }
  function savePosition(notice){
    if(!notice)return false;
    const rect=notice.getBoundingClientRect?.();if(!rect)return false;
    const g=clampGeometry(notice,rect.left,rect.top),spanX=Math.max(1,g.W-g.w-g.pad*2),spanY=Math.max(1,g.H-g.h-g.pad*2),all=readPositions();
    all[orientationKey()]={x:Math.max(0,Math.min(1,(g.left-g.pad)/spanX)),y:Math.max(0,Math.min(1,(g.top-g.pad)/spanY))};
    return writePositions(all)
  }
  function restorePosition(notice){
    if(!notice)return false;
    const slot=readPositions()[orientationKey()];if(!slot)return false;
    const g=clampGeometry(notice,0,0),spanX=Math.max(1,g.W-g.w-g.pad*2),spanY=Math.max(1,g.H-g.h-g.pad*2),left=g.pad+Math.max(0,Math.min(1,Number(slot.x)||0))*spanX,top=g.pad+Math.max(0,Math.min(1,Number(slot.y)||0))*spanY,clamped=clampGeometry(notice,left,top);
    notice.style.left=clamped.left+'px';notice.style.top=clamped.top+'px';notice.style.bottom='auto';notice.style.transform='none';return true
  }
  function rememberNotice(notice){
    const text=notice?.querySelector?.('.hint-notice-text');if(!text)return false;
    cachedR4=currentFlow()?.kind==='tango-human-progressive-proof'?currentFlow():null;
    cachedHtml=text.__classicCoachHtml??text.innerHTML;cachedFlowKey=flowKey();return true
  }
 let active=null;
 function withdraw(){
  withdrawPlacement();
  const t=active;if(!t)return;
  active=null;t.stop?.();
  if(t.game.hintFlow===t.flow)t.game.hintFlow=null;
  t.notice?.remove();
 }
 function valid(t){
  return active===t&&current===t.game&&current?.hintFlow===t.flow&&t.notice?.isConnected&&
   t.board?.isConnected&&document.querySelector('.board')===t.board&&!document.querySelector('#modal,dialog[open],[aria-modal=true]');
 }
 // Build the expected scrollable content independently of the live panel.
 function expectedBody(flow,stage,{persona,base}){
  const body=document.createElement('div');
  body.className='hint-notice-text';body.tabIndex=0;
  body.innerHTML=persona+'<span class="coach-progress">'+stage+'/3</span>'+base;
  const supplement=document.createElement('div');
  supplement.className='coach-window-progressive';
  if(stage>=2&&flow.stage===1)supplement.innerHTML=ruleMarkup(sectionMap(flow));
  body.append(supplement);
  return body;
 }
 function readable(body,block){
  const frame=body.getBoundingClientRect();
  if(document.hidden||!body.clientHeight||!body.clientWidth||frame.bottom<=0||frame.top>=innerHeight||
     frame.right<=0||frame.left>=innerWidth)return false;
  // Offscreen lines are valid if the reader can reach them by scrolling.
  const top=frame.top+body.clientTop-body.scrollTop;
  const bottom=top+body.scrollHeight;
  if(body.scrollHeight>body.clientHeight&&!['auto','scroll'].includes(getComputedStyle(body).overflowY))return false;
  function shown(el){
   const s=getComputedStyle(el);
   return !el.hidden&&!el.inert&&el.getAttribute('aria-hidden')!=='true'&&s.visibility==='visible'&&
    s.display!=='none'&&s.contentVisibility!=='hidden'&&+s.opacity>0&&s.clipPath==='none';
  }
  for(let p=block;p;p=p.parentElement)if(!shown(p))return false;
  for(const el of block.querySelectorAll('*')){
   const r=el.getBoundingClientRect();
   if(!shown(el)||!r.height||!r.width||r.top<top-1||r.bottom>bottom+1||
      r.left<frame.left-1||r.right>frame.right+1)return false;
  }
  return true;
 }
 function verified(t,activation=false){
  try{
   if(!valid(t)||!t.matches())return false;
   const n=t.notice,stage=stageFor(t.flow),body=t.body;
   if(n.parentNode!==document.body||document.querySelectorAll('#hintNotice').length!==1||
      body!==n.childNodes[1]||document.querySelectorAll('.hint-notice-text').length!==1||
      !t.expected[stage].isEqualNode(body))return false;
   const blocks=document.querySelectorAll(t.selector);
   if(stage<2?blocks.length:blocks.length!==1||!body.contains(blocks[0])||!t.proof.isEqualNode(blocks[0]))return false;
   if(!activation)return true;
   const children=Array.from(n.childNodes);
   if(stage===3){
    if(children[2]!==n.querySelector('#coach-consent'))return false;
    children.splice(2,1);
   }
   const [handle,,close,actions]=children;
   if(children.length!==4||!handle.matches('.hint-drag-handle')||!close.matches('#hintClose')||
      !actions.matches('.coach-window-actions')||actions.childNodes.length!==1||
      !actions.firstChild.matches(stage===3?'#coachWindowApply':'.coach-window-more')||
      handle.textContent!=='⋮⋮ '+trSafe('dragHint','Move')||close.textContent!==trSafe('closeHint','Close'))return false;
   const label=stage===3?(APPLY_LABELS[lang()]||applyLabel()):stage===2?
    trSafe('lessonShowMove',trSafe('hintMove','Suggested move')):trSafe('hintWhy','Why');
   if(actions.firstChild.textContent!==label||actions.firstChild.childElementCount)return false;
   return stage<2||readable(body,blocks[0]);
  }catch{return false}
 }
 function offer(flow,move,layout,matches,commit){
  withdraw();
  const t=active={game:current,move,commit,board:document.querySelector('.board'),flow,notice:document.querySelector('#hintNotice')};
  const template=document.createElement('template');
  template.innerHTML=layout.why;
  t.body=t.notice?.querySelector('.hint-notice-text');
  t.expected={};
  for(let i=flow.stage;i<=3;i++)t.expected[i]=expectedBody(flow,i,layout);
  const proof=template.content.firstElementChild;
  if(!valid(t)||!proof||template.content.childNodes.length!==1||!proof.classList.length){withdraw();return}
  t.proof=proof;t.selector='.'+CSS.escape(proof.classList[0]);t.matches=matches;
  const controller=new AbortController();
  const opts={signal:controller.signal,capture:true,passive:true};
  let raf=0;
  function schedule(){
   if(active!==t)return;
   if(!valid(t)){withdraw();return}
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(active===t)t.sync?.()});
  }
  const mo=new MutationObserver(records=>{if(records.some(m=>m.target.id!=='timer'||!m.target.hidden))schedule()}),ro=new ResizeObserver(schedule);
  mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','hidden','open','aria-hidden','inert']});
  ro.observe(t.notice);
  for(const e of ['resize','scroll','focusin','transitionend','animationend'])window.addEventListener(e,schedule,opts);
  window.addEventListener('pagehide',withdraw,opts);
  t.stop=()=>{
   if(raf)cancelAnimationFrame(raf);
   mo.disconnect();ro.disconnect();controller.abort();
   if(t.button){t.button.disabled=true;t.button.setAttribute('aria-disabled','true')}
  };
  enhanceNotice(t.notice);
 }
 function clear(t,node){
  if(!valid(t)||document.hidden||!node||!t.notice.contains(node)||t.notice.parentNode!==document.body)return false;
  const box=node.getBoundingClientRect(),vv=window.visualViewport;
  if(!box.width||!box.height||box.left<0||box.top<0||box.right>innerWidth||box.bottom>innerHeight||
     vv&&(box.left<vv.offsetLeft||box.top<vv.offsetTop||box.right>vv.offsetLeft+vv.width||box.bottom>vv.offsetTop+vv.height))return false;
  for(let p=node;p;p=p.parentElement){
   const s=getComputedStyle(p),q=p.getBoundingClientRect();
   if(s.visibility!=='visible'||s.opacity!=='1'||s.clipPath!=='none'||p.hidden||p.inert||p.getAttribute('aria-hidden')==='true')return false;
   if(p===t.notice||s.overflowX!=='visible'||s.overflowY!=='visible'){
    if(q.left>box.left||q.top>box.top||q.right<box.right||q.bottom<box.bottom)return false;
   }
  }
  for(const el of document.body.children){
   if(el===t.notice||el.contains(t.board)||!el.getClientRects().length)continue;
   const q=el.getBoundingClientRect(),s=getComputedStyle(el);
   if(q.width&&q.height&&s.visibility==='visible'&&+s.opacity>0&&q.left<box.right&&q.right>box.left&&q.top<box.bottom&&q.bottom>box.top)return false;
  }
  const range=document.createRange();range.selectNodeContents(node);
  const fragments=range.getClientRects();
  if(!fragments.length)return false;
  for(const a of fragments){
   if(a.left<box.left||a.right>box.right||a.top<box.top||a.bottom>box.bottom)return false;
   for(const x of [.1,.5,.9]){
    if(!node.contains(document.elementFromPoint(a.left+a.width*x,a.top+a.height/2)))return false;
   }
  }
  return true;
 }
 function bindConsent(button,flow,notice){
  const t=active;
  if(!t||t.flow!==flow||t.notice!==notice){button.disabled=true;return}
  const sample=document.createElement('p');
  sample.innerHTML='<b>'+trSafe('hintMove','Suggested move')+' :</b> '+t.move;
  button.setAttribute('aria-describedby','coach-consent');
  t.button=button;
  const sync=t.sync=()=>{
   let ok=false;
   try{ok=t.button===button&&clear(t,notice.querySelector('#coach-consent'))&&clear(t,button)}catch{}
   button.setAttribute('aria-disabled',String(!ok));return ok;
  };
  sync();
  button.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();
   if(active!==t||!sync())return;
   const node=notice.querySelector('#coach-consent');
   if(!verified(t,true)||!node||notice.querySelectorAll('.coach-window-action').length!==1||
      node.innerHTML!==sample.innerHTML||node.innerText.trim()!==sample.textContent.trim()){
     withdraw();return
   }
   // Consume before invoking the game. Nothing else can reuse this command.
   active=null;t.stop();
   let committed=false;
   try{committed=t.commit()}finally{
    if(!committed){if(currentFlow()===flow)current.hintFlow=null;notice.remove()}
   }
  });
 }
  function hideNotice(){
    if(active){withdraw();doc().getElementById('hintBtn')?.focus({preventScroll:true});return true}
    const notice=doc()?.getElementById?.('hintNotice');if(!notice)return false;
    if(notice.dataset?.coachState){
      root.QuadludCoachSession?.dismissPreparation?.();
      root.QuadludCoachExit?.clear();
      notice.remove();
      doc().getElementById('hintBtn')?.focus({preventScroll:true});
      return true
    }
    savePosition(notice);rememberNotice(notice);withdrawPlacement();notice.remove();return true
  }
  function techniqueFor(flow){if(active&&active.flow===flow)return flow.plan?.technique||null;return flow?.pedagogyView?.technique||flow?.deduction?.technique||flow?.deduction?.rule||null}
  function markCredited(flow,stage){let set=creditedByFlow.get(flow);if(!set){set=new Set();creditedByFlow.set(flow,set)}set.add(stage)}
  function isCredited(flow,stage){return !!creditedByFlow.get(flow)?.has(stage)}
  function creditStage(flow,stage){
    if(!flow||isCredited(flow,stage)||typeof originalCoachUsage!=='function')return false;
    originalCoachUsage(stage,techniqueFor(flow));markCredited(flow,stage);return true
  }
  function sectionMap(flow){return Object.fromEntries((flow?.coachSections||[]).filter(Boolean).map(section=>[section.id,section]))}
  function stageFor(flow){if(!flow)return 0;return uiStageByFlow.get(flow)||Math.max(1,Math.min(3,Number(flow.stage)||1))}
  function setStage(flow,stage){if(flow)uiStageByFlow.set(flow,Math.max(1,Math.min(3,Number(stage)||1)))}
  function applyLabel(){const lang=(doc()?.documentElement?.lang||'en').toLowerCase().split('-')[0];return APPLY_LABELS[lang]||APPLY_LABELS.en}
  function ruleMarkup(by){
    const parts=[];
      if(by.rule?.text)parts.push(`<p><b>${trSafe('rulesTitle','Rule')} :</b> ${by.rule.text}</p>`);
      if(by.why?.text)parts.push(`<p><b>${trSafe('hintWhy','Why')} :</b> ${by.why.text}</p>`)
    return parts.join('');
  }
  function ensureProgressiveSections(notice){
    const flow=currentFlow(),text=notice?.querySelector?.('.hint-notice-text');if(!flow||!text||!Array.isArray(flow.coachSections)||!flow.coachSections.length)return;
    let box=text.querySelector('.coach-window-progressive');
    if(!box){box=doc().createElement('div');box.className='coach-window-progressive';text.appendChild(box)}
    const by=sectionMap(flow),stage=stageFor(flow),parts=[];
    const consent=active&&active.flow===flow;
    if(consent){
      notice.classList.add('coach-confirm');text.tabIndex=0;
      notice.querySelector('#coach-consent')?.remove();
      const badge=notice.querySelector('.coach-progress');
      if(badge)badge.textContent=stage+'/3';
    }
    if(stage>=2&&!(consent&&flow.stage===2)){
      parts.push(ruleMarkup(by));
    }
    if(stage>=3&&by.action?.text)parts.push(`<p class="coach-window-action"><b>${trSafe('hintMove','Suggested move')} :</b> ${by.action.text}</p>`);
    box.innerHTML=parts.join('');
    const action=box.querySelector('.coach-window-action');
    if(consent&&action){action.id='coach-consent';action.setAttribute('aria-live','polite');text.after(action)}
  }
  function nativeHintHandler(){const button=doc()?.getElementById?.('hintBtn');return button&&typeof button.onclick==='function'?()=>button.onclick.call(button):null}
  function snapshotKey(){try{return typeof historySnapshotKey==='function'?historySnapshotKey():null}catch(_){return null}}
  // Only the live Rectangles proposal may enter the existing native handler.
  let placement=null;
  function withdrawPlacement(){
    const t=placement;placement=null;
    if(t){t.button.disabled=true;t.notice.remove()}
  }
  function bindPlacement(button,notice,flow){
    const h=current.moveHistory,move=notice.querySelector('.coach-window-action');
    if(!h||!move||flow.kind!=='patches-proof'||stageFor(flow)!==3||!flow.signature||
       !flow.action||paused||!flow.boardKey){button.disabled=true;return}
    const t=placement={button,notice,session:current,deduction:flow.deduction,chain:flow.proofChain,cursor:h.cursor,node:h.nodes[h.cursor],
      language:doc().documentElement.lang,key:flowKey(flow),action:JSON.stringify(flow.action),move,text:move.innerHTML};
    button.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();
      if(!event.isTrusted||event.currentTarget!==button||placement!==t)return;
      placement=null;button.disabled=true;
      if(current!==t.session||currentFlow()!==flow||paused||current.completed||
         flow.deduction!==t.deduction||flow.proofChain!==t.chain||
         current.moveHistory!==h||h.cursor!==t.cursor||!t.node||h.nodes[t.cursor]!==t.node||
         doc().documentElement.lang!==t.language||flowKey(flow)!==t.key||
         flow.boardKey!==snapshotKey()||JSON.stringify(flow.action)!==t.action||
         stageFor(flow)!==3||!notice.isConnected||doc().getElementById('hintNotice')!==notice||
         notice.querySelector('#coachWindowApply')!==button||!button.isConnected||
         notice.querySelector('.coach-window-action')!==move||move.innerHTML!==t.text||
         doc().querySelector('#modal,dialog[open],[aria-modal=true]')){
        notice.remove();return
      }
      runApplication(flow)
    });
  }
  function applyCurrentMove(){
    if(currentGame()==='patches')return false;
    return runApplication(null)
  }
  function runApplication(expected){
    if(active||currentFlow()?.kind==='tango-human-progressive-proof')return false;
    const handler=nativeHintHandler();if(!handler)return false;
    let guard=0,flow=currentFlow();if(!flow)return false;
    while(currentFlow()&&(!expected||currentFlow()===expected)&&guard++<6){
      const before=snapshotKey();handler();const after=snapshotKey();
      if(before!=null&&after!=null&&before!==after)break
    }
    const notice=doc()?.getElementById?.('hintNotice');if(notice)enhanceNotice(notice);return true
  }
  function advanceUiStage(){
    const flow=currentFlow();if(!flow)return false;
    if(active&&!verified(active,true)){withdraw();return false}
    if(active&&stageFor(flow)>=3)return false;
    const next=Math.min(3,stageFor(flow)+1);setStage(flow,next);if(next===2)creditStage(flow,2);if(next===3)creditStage(flow,3);
    const notice=doc()?.getElementById?.('hintNotice');if(notice)enhanceNotice(notice);return true
  }
  function ensureControls(notice){
    if(!notice)return;
    const flow=currentFlow(),existingProof=notice.querySelector('.coach-proof-apply,#queenCoachProofApply');
    let actions=notice.querySelector('.coach-window-actions');
    if(!flow||existingProof){actions?.remove();return}
    if(!actions){actions=doc().createElement('div');actions.className='coach-window-actions';notice.appendChild(actions)}
    if(flow.kind==='tango-human-progressive-proof'){
      const controls=root.QuadludR4Controls?.get(flow);
      if(!controls||!notice.querySelector('.coach-progress')){actions.remove();return}
      const button=doc().createElement('button');button.type='button';actions.replaceChildren(button);
      controls.bind(notice,button,false,applyLabel());return
    }
    const stage=stageFor(flow),by=sectionMap(flow),buttons=[];
    if(stage<2&&(by.rule?.text||by.why?.text))buttons.push(`<button type="button" class="btn coach-window-more" data-coach-window-next="2">${trSafe('hintWhy','Why')}</button>`);
    else if(stage<3&&by.action?.text)buttons.push(`<button type="button" class="btn coach-window-more" data-coach-window-next="3">${trSafe('lessonShowMove',trSafe('hintMove','Suggested move'))}</button>`);
    else buttons.push(`<button type="button" class="btn primary coach-window-apply" id="coachWindowApply">${applyLabel()}</button>`);
    actions.innerHTML=buttons.join('');
    actions.querySelector('[data-coach-window-next]')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();advanceUiStage();
      if(active)notice.querySelector('.coach-window-actions button')?.focus({preventScroll:true})});
    const button=actions.querySelector('#coachWindowApply');
    if(button&&active){button.textContent=APPLY_LABELS[lang()]||applyLabel();bindConsent(button,flow,notice);return}
    if(button&&currentGame()==='patches'){bindPlacement(button,notice,flow);return}
    actions.querySelector('#coachWindowApply')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();applyCurrentMove()})
  }
  function attachPositionPersistence(notice){
    if(!notice||notice.__quadludPositionBound)return;
    const handle=notice.querySelector('.hint-drag-handle');if(handle){const persist=()=>root.setTimeout?.(()=>savePosition(notice),0);handle.addEventListener('pointerup',persist);handle.addEventListener('pointercancel',persist)}
    notice.__quadludPositionBound=true
  }
  function enhanceNotice(notice){
    if(!notice)return false;
    attachPositionPersistence(notice);let pattern=false;
    if(currentGame()==='tango'){
      try{pattern=root.QuadludPatternCoach?.present(currentFlow(),notice,(button)=>root.QuadludR4Controls?.get(currentFlow())?.bind(notice,button,true,applyLabel()),applyLabel(),onResize)}catch(_){}
    }
    if(!pattern){
      ensureProgressiveSections(notice);
      if(active&&!verified(active)){withdraw();return false}
      ensureControls(notice);
    }
    const close=notice.querySelector('#hintClose');
    if(close&&!close.__quadludHideBound){
      close.onclick=e=>{
        e?.preventDefault?.();
        const explanation=currentGame()==='tango'&&notice.querySelector('.error-explanation');
        if(!hideNotice()||!explanation)return;
        for(const id of ['explainErrorBtn','hintBtn','undoBtn']){
          const button=doc().getElementById(id);
          if(!button||button.disabled||!button.getClientRects().length)continue;
          button.focus();
          if(doc().activeElement===button)break;
        }
      };
      close.__quadludHideBound=true
    }
    restorePosition(notice);rememberNotice(notice);return true
  }
  function restoreCachedNotice(){
    const flow=currentFlow();if(!flow||!cachedHtml||cachedFlowKey!==flowKey(flow)||typeof showHintNotice!=='function')return false;
    showHintNotice(cachedHtml);return true
  }
  function onToolbarCoachClick(event){
    const button=event.target?.closest?.('#hintBtn');if(!button)return;
    const notice=doc()?.getElementById?.('hintNotice');
    if(notice){event.preventDefault();event.stopImmediatePropagation();hideNotice();return}
    if(currentFlow()?.kind==='tango-human-progressive-proof'&&
       (currentFlow()!==cachedR4||!root.QuadludR4Controls?.get(currentFlow())?.valid()))return;
    if(currentFlow()&&cachedHtml&&cachedFlowKey===flowKey()){
      event.preventDefault();event.stopImmediatePropagation();restoreCachedNotice()
    }
  }
  function installShowWrapper(){
    if(typeof showHintNotice!=='function'||showHintNotice.__quadludCoachWindowUi)return false;
    originalShow=showHintNotice;
    const wrapped=function(text){const result=originalShow(text);enhanceNotice(doc()?.getElementById?.('hintNotice'));return result};
    wrapped.__quadludCoachWindowUi=true;showHintNotice=wrapped;return true
  }
  function installHintStageWrapper(){
    if(typeof hintStage!=='function'||hintStage.__quadludCoachWindowUi)return false;
    originalHintStage=hintStage;
    const wrapped=function(kind,target,message,apply){
      const result=originalHintStage(kind,target,message,apply),flow=currentFlow();
      if(flow&&Array.isArray(message?.coachSections)&&message.coachSections.length)flow.coachSections=message.coachSections;
      if(!message?.explicitConsent)enhanceNotice(doc()?.getElementById?.('hintNotice'));return result
    };
    wrapped.__quadludCoachWindowUi=true;hintStage=wrapped;return true
  }
  function installCoachUsageWrapper(){
    if(typeof coachUsage!=='function'||coachUsage.__quadludCoachWindowUi)return false;
    originalCoachUsage=coachUsage;
    const wrapped=function(stage,technique=null){const flow=currentFlow();if(flow&&isCredited(flow,stage))return;const result=originalCoachUsage(stage,technique);if(flow)markCredited(flow,stage);return result};
    wrapped.__quadludCoachWindowUi=true;coachUsage=wrapped;return true
  }
  function onResize(){const notice=doc()?.getElementById?.('hintNotice');if(!notice||notice.dataset?.coachState)return;const r=notice.getBoundingClientRect(),g=clampGeometry(notice,r.left,r.top);notice.style.left=g.left+'px';notice.style.top=g.top+'px';notice.style.bottom='auto';notice.style.transform='none'}
  function install(){
    if(installed||!doc())return false;installed=true;
    installCoachUsageWrapper();installShowWrapper();installHintStageWrapper();
    doc().addEventListener('click',onToolbarCoachClick,true);root.addEventListener?.('resize',onResize,{passive:true});
    root.addEventListener?.('pagehide',withdrawPlacement);
    enhanceNotice(doc().getElementById('hintNotice'));return true
  }
  return Object.freeze({install,offer,withdraw,withdrawPlacement,savePosition,restorePosition,hideNotice,restoreCachedNotice,advanceUiStage,applyCurrentMove,applyLabel,_test:Object.freeze({clampGeometry,flowKey,orientationKey})})
});
