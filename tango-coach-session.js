// Copyright © 2026 Serge Benoliel. All rights reserved.
(function(root){
  'use strict';
  // Time limit, earlier failure, optional invitation, explicit action.
  const exitWords={
    fr:['Le Coach n’a pas trouvé de conseil à temps.','Préparation interrompue.','Le Tuteur peut te montrer sa propre résolution de la grille, depuis le début.','Ouvrir le Tuteur'],
    en:['The Coach couldn’t find a hint in time.','Hint preparation stopped.','The Tutor can show you its own solution to the puzzle from the beginning.','Open the Tutor'],
    zh:['教练未能及时找到提示。','提示准备已中断。','导师可以从头展示自己的解题过程。','打开导师'],
    hi:['कोच समय पर संकेत नहीं ढूँढ पाया।','संकेत की तैयारी रुक गई।','ट्यूटर शुरू से अपना हल दिखा सकता है।','ट्यूटर खोलें'],
    es:['El entrenador no encontró una pista a tiempo.','Se interrumpió la preparación de la pista.','El Tutor puede mostrarte su propia solución desde el principio.','Abrir el Tutor'],
    ar:['لم يجد المدرب تلميحًا في الوقت المحدد.','توقف إعداد التلميح.','يمكن للمعلّم عرض طريقته الخاصة لحل اللغز من البداية.','افتح المعلّم'],
    bn:['কোচ সময়মতো ইঙ্গিত খুঁজে পায়নি।','ইঙ্গিত তৈরি বন্ধ হয়েছে।','শিক্ষক শুরু থেকে নিজের সমাধান দেখাতে পারে।','শিক্ষক খুলুন'],
    pt:['O treinador não encontrou uma dica a tempo.','A preparação da dica foi interrompida.','O Tutor pode mostrar a sua própria solução desde o início.','Abrir o Tutor'],
    id:['Pelatih tidak menemukan petunjuk tepat waktu.','Penyiapan petunjuk terhenti.','Tutor dapat menunjukkan cara penyelesaiannya sendiri dari awal.','Buka Tutor'],
    ur:['کوچ کو وقت پر اشارہ نہیں ملا۔','اشارے کی تیاری رک گئی۔','ٹیوٹر شروع سے اپنا حل دکھا سکتا ہے۔','ٹیوٹر کھولیں'],
    bg:['Треньорът не намери подсказка навреме.','Подготовката на подсказката прекъсна.','Наставникът може да покаже своето решение отначало.','Отвори наставника'],
    hr:['Trener nije na vrijeme pronašao savjet.','Priprema savjeta je prekinuta.','Tutor može pokazati svoje rješenje od početka.','Otvori Tutor'],
    cs:['Trenér nenašel nápovědu včas.','Příprava nápovědy byla přerušena.','Tutor může ukázat vlastní řešení od začátku.','Otevřít Tutor'],
    da:['Træneren fandt ikke et tip i tide.','Forberedelsen af tippet blev afbrudt.','Vejlederen kan vise sin egen løsning fra starten.','Åbn Vejleder'],
    nl:['De coach vond niet op tijd een hint.','De voorbereiding van de hint is onderbroken.','De Tutor kan zijn eigen oplossing vanaf het begin laten zien.','Tutor openen'],
    et:['Treener ei leidnud õigel ajal vihjet.','Vihje koostamine katkes.','Juhendaja saab näidata oma lahendust algusest peale.','Ava Juhendaja'],
    fi:['Valmentaja ei löytänyt vihjettä ajoissa.','Vihjeen valmistelu keskeytyi.','Ohjaaja voi näyttää oman ratkaisunsa alusta alkaen.','Avaa Ohjaaja'],
    de:['Der Coach hat nicht rechtzeitig einen Hinweis gefunden.','Die Vorbereitung des Hinweises wurde unterbrochen.','Der Tutor kann dir seinen eigenen Lösungsweg von Anfang an zeigen.','Tutor öffnen'],
    el:['Ο προπονητής δεν βρήκε υπόδειξη εγκαίρως.','Η προετοιμασία της υπόδειξης διακόπηκε.','Ο Καθοδηγητής μπορεί να δείξει τη δική του λύση από την αρχή.','Άνοιγμα Καθοδηγητή'],
    hu:['Az edző nem talált időben tippet.','A tipp előkészítése megszakadt.','A Tutor az elejétől megmutathatja a saját megoldását.','Tutor megnyitása'],
    ga:['Níor aimsigh an cóitseálaí leid in am.','Cuireadh isteach ar ullmhú na leide.','Is féidir leis an Teagascóir a réiteach féin a thaispeáint ón tús.','Oscail an Teagascóir'],
    it:['Il coach non ha trovato un suggerimento in tempo.','Preparazione del suggerimento interrotta.','Il Tutor può mostrarti la propria soluzione dall’inizio.','Apri il Tutor'],
    lv:['Treneris laikus neatrada padomu.','Padoma sagatavošana pārtraukta.','Padomdevējs var parādīt savu risinājumu no sākuma.','Atvērt padomdevēju'],
    lt:['Treneris laiku nerado patarimo.','Patarimo ruošimas nutrauktas.','Mokytojas gali parodyti savo sprendimą nuo pradžių.','Atverti mokytoją'],
    mt:['Il-kowċ ma sabx ħjiel fil-ħin.','It-tħejjija tal-ħjiel waqfet.','It-Tutur jista’ jurik is-soluzzjoni tiegħu mill-bidu.','Iftaħ it-Tutur'],
    pl:['Trener nie znalazł wskazówki na czas.','Przygotowanie wskazówki zostało przerwane.','Tutor może pokazać własne rozwiązanie od początku.','Otwórz Tutor'],
    ro:['Antrenorul nu a găsit un indiciu la timp.','Pregătirea indiciului a fost întreruptă.','Tutorul îți poate arăta propria rezolvare de la început.','Deschide Tutor'],
    sk:['Tréner nenašiel radu včas.','Príprava pomôcky bola prerušená.','Tutor môže ukázať vlastné riešenie od začiatku.','Otvoriť Tutor'],
    sl:['Trener ni pravočasno našel namiga.','Priprava namiga je bila prekinjena.','Mentor lahko prikaže svojo rešitev od začetka.','Odpri Mentor'],
    sv:['Tränaren hittade ingen ledtråd i tid.','Förberedelsen av ledtråden avbröts.','Handledaren kan visa sin egen lösning från början.','Öppna Handledare']
  };
  // Only the first explicit request owns a deadline. A cache miss invalidates
  // the prefetch, not the wall clock of the synchronous handler doing the work.
  const limit=20000,now=()=>root.performance?.now()??Date.now();
  let press=null,delivery=null,terminal=null,exitLanguage=null;
  function clearExit(){
    terminal?.remove();
    terminal=null;
  }
  function canUseTutor(){
    const b=document.getElementById('walkthroughBtn');
    if(!b?.isConnected||!b.onclick||b.disabled||b.closest('[hidden],[inert],[aria-disabled="true"]')||
       !current?.moveHistory?.nodes?.h0?.snapshot||current.training||current.completed||paused)return false;
    if(current.game==='sudoku'&&!walkthroughRootSnapshot(true))return false;
    const boundary=root.QuadludMoveTrust?.currentBoundary();
    if(!boundary?.valid||boundary.undoCount!==0||boundary.cursorNodeId!==current.moveHistory.cursor)return false;
    return b.getClientRects().length>0&&getComputedStyle(b).visibility==='visible'&&
      Number(getComputedStyle(b).opacity)>0;
  }
  function showExit(expired,reason='worker'){
    const tutor=canUseTutor(),words=exitWords[lang()]||exitWords.en;
    showHintNotice(words[expired?0:1]+(tutor?' '+words[2]:''));
    exitLanguage=lang();
    const n=terminal=document.getElementById('hintNotice');
    n.dataset.coachExit=expired?'deadline':reason;
    n.dataset.tutorAvailable=String(tutor);
    n.setAttribute('aria-atomic','true');
    n.querySelector?.('.coach-window-actions')?.remove();
    dock(n,'failed');
    if(tutor){
      const session=current,h=session.moveHistory,key=historySnapshotKey(),node=h.nodes[h.cursor],language=lang();
      const turn=root.QuadludCoachSession?.stats().epoch;
      const id=session.game==='tango'?identity(session,h.cursor):null;
      const valid=()=>current===session&&(session.game!=='tango'||(id&&identity(session,h.cursor)===id))&&current.moveHistory===h&&h.nodes[h.cursor]===node&&
        language===lang()&&turn===root.QuadludCoachSession?.stats().epoch&&key===historySnapshotKey()&&canUseTutor();
      const open=document.createElement('button');
      open.type='button';open.className='btn';open.id='coachOpenTutor';open.textContent=words[3];
      open.setAttribute('aria-describedby','coachExitText');
      n.querySelector('.hint-notice-text').id='coachExitText';
      open.onclick=async()=>{
        if(terminal!==n||!n.isConnected||open.disabled)return;
        if(!valid()){clearExit();return;}
        open.disabled=true;
        // The normal trust wrapper still applies. Only this entry ignores a stored Tutor index.
        if(await openWalkthrough({coachStart:valid}))document.getElementById('walkthroughClose')?.focus();
      };
      n.append(open);
    }
  }
  const origin=()=>delivery??(press?.event.eventPhase&&press.session===current?press.at:null);
  // Bind after move-trust has restored the eligible position, before inference.
  let gridTicket=null,revision=0;
  function gridRequest(run){
    const at=origin();
    if(at==null)return run();
    const session=current,h=session.moveHistory,cursor=h?.cursor,node=h?.nodes?.[cursor];
    const previous=gridTicket,turn=++revision,language=lang(),diff=session.diff;
    const key=historySnapshotKey(),empty=JSON.stringify([...session.empty]);
    const request=gridTicket={at,valid:()=>turn===revision&&session===current&&!paused&&!session.completed&&
      session.game==='sudoku'&&session.diff===diff&&h===session.moveHistory&&cursor===h?.cursor&&node===h?.nodes?.[cursor]&&
      language===lang()&&key===historySnapshotKey()&&empty===JSON.stringify([...session.empty])};
    try{return run();}finally{if(gridTicket===request)gridTicket=previous;}
  }
  function stopLate(){
    if(gridTicket&&!gridTicket.valid())return true;
    const at=gridTicket?.at??origin();
    if(at==null||now()-at<limit)return false;
    showExit(true);
    return true;
  }
  function failure(){
    if(!gridTicket&&origin()==null)return false;
    if(!stopLate())showExit(false,'failure');
    return true;
  }
  // Queens yields once to draw its search message. Keep the initial click
  // only for that specific turn and only while the message is still open.
  function deferSearch(fn){
    const at=origin();
    if(at==null)return fn;
    const session=current,h=session.moveHistory,node=h?.nodes?.[h.cursor],language=lang();
    const n=document.getElementById('hintNotice');
    return ()=>{
      if(!n?.isConnected||current!==session||session.moveHistory!==h||
          h?.nodes?.[h.cursor]!==node||lang()!==language||paused)return;
      delivery=at;
      try{if(!stopLate())return fn();}finally{delivery=null;}
    };
  }
  root.QuadludCoachExit=Object.freeze({stopLate,clear:clearExit,failure,deferSearch,gridRequest});
  root.addEventListener('click',event=>{
    if(!event.isTrusted||!event.target.closest?.('#hintBtn')||!current?.game||
       current.training||current.hintFlow||paused||document.getElementById('hintNotice'))return;
    const request=press={session:current,event,at:now()};
    setTimeout(()=>{if(press===request)press=null;},0);
  },true);
  root.addEventListener('storage',()=>{if(terminal&&exitLanguage!==lang())clearExit();});
  const api=root.QuadludTangoCoachWorkerPort;
  if(!api||typeof Worker!=='function'||typeof structuredClone!=='function')return;
  const port=api.create();
  let epoch=0,owner=null,ticket=null,cursor=null,ready=false;
  const counts={starts:0,hits:0,misses:0,cancelled:0,failed:0,success:0};
  // A separate one-use ticket for a native direct sun or verified two-tap cycle. Never roll back here.
  function createRootTicket(api,epoch){
    const port=api.create();
    const counts={rootStarts:0,rootHits:0,rootFailures:0};
    let seed,slot,claim,moon;
    const stats=()=>({...counts,rootReady:!!slot?.ready,rootTicket:slot?.ticket?.epoch,rootEpoch:slot?.turn});
    function discard(){
      if(slot||claim){port.invalidate();}
      slot=claim=seed=moon=null;
    }
    const size=(a,n)=>Array.isArray(a)&&a.length===n;
    function grid(a,b,index=-1,symbol=1){
      if(!size(a,6)||!size(b,6))return false;
      for(let r=0;r<6;r++){
        if(!size(a[r],6)||!size(b[r],6))return false;
        for(let c=0;c<6;c++)if(a[r][c]!==((6*r+c===index)?symbol:b[r][c]))return false;
      }
      return true;
    }
    function empty(x){return x==null||size(x,0);}
    function validSession(c,allowPending=false){
      return c?.game==='tango'&&c.n===6&&!c.training&&!c.completed&&!c.challenge&&!paused&&
        (allowPending||!c.tangoPendingCell)&&empty(c.tangoDerivedRelations);
    }
    // Only the public 6x6 board. No spreading, serializing or walking source objects.
    function board(c){
      if(!validSession(c)||!grid(c.state,c.state)||!(c.givens instanceof Set)||c.givens.size>36||
        !Array.isArray(c.edges)||c.edges.length>60)return;
      const givens=[],state=[],edges=[];
      for(let r=0;r<6;r++){
        const row=[];
        for(let col=0;col<6;col++){
          const i=r*6+col,v=c.state[r][col];
          if(c.givens.has(i)){if(v!==0&&v!==1)return;givens.push(i);}
          else if(v!==-1)return;
          row.push(v);
        }
        state.push(row);
      }
      if(givens.length!==c.givens.size)return;
      for(let i=0;i<c.edges.length;i++){
        const e=c.edges[i];
        if(!size(e,4)||!Number.isInteger(e[0])||!Number.isInteger(e[1])||
           !['r','d'].includes(e[2])||!['=','×'].includes(e[3]))return;
        edges.push([e[0],e[1],e[2],e[3]]);
      }
      return {n:6,state,givens,edges};
    }
    function capture(h){
      const c=current;
      if(!c||h!==c.moveHistory||h?.cursor!=='h0'||h.nextId!==1||c.lastError)return;
      const b=board(c),root=h.nodes.h0;
      if(!b||!size(root.children,0)||!grid(root.snapshot.state,b.state))return;
      const boundary=QuadludMoveTrust.currentBoundary();
      if(!boundary.valid||boundary.undoCount!==0||boundary.cursorNodeId!=='h0')return;
      seed={identity:identity(c,'h0'),session:c,h,root,nodes:h.nodes,stats:h.stats,snap:root.snapshot,b,boundary,diff:c.diff,turn:epoch()};
    }

    // The intermediate moon must be pending on this exact cell. No pending
    // symbol is allowed when arming the ticket or reading its result.
    function cycleMatch(s,after,firstOnly=false){
      const {session:c,h,root,b,index,child:m,sun:u}=s,n=firstOnly?1:2;
      const pending=p=>size(p,2)&&p[0]===Math.floor(index/6)&&p[1]===index%6;
      if(current!==c||!validSession(c,firstOnly)||(firstOnly&&!pending(c.tangoPendingCell))||c.diff!==s.diff||h!==c.moveHistory||h.schema!==1||
         h.nextId!==n+1||h.nodes!==s.nodes||h.stats!==s.stats||h.cursor!==(after?'h0':'h'+n)||
         h.stats.undos!==(after?n:0)||h.stats.redos!==0||h.stats.branches!==0||
         h.nodes.h0!==root||root.id!=='h0'||root.parent!==null||root.snapshot!==s.snap||
         root.action?.type!=='START'||!grid(s.snap.state,b.state)||b.givens.includes(index)||
         !grid(c.state,b.state,after?-1:index,n-1)||!(c.givens instanceof Set)||
         c.givens.size!==b.givens.length||!b.givens.every(i=>c.givens.has(i))||
         !size(c.edges,b.edges.length)||!b.edges.every((e,i)=>size(c.edges[i],4)&&e.every((v,j)=>v===c.edges[i][j])))return false;
      const clean=(x,k)=>x.game==='tango'&&(k===1?pending(x.tangoPendingCell):x.tangoPendingCell==null)&&empty(x.tangoDerivedRelations);
      const only=(p,id)=>p.preferred===id&&size(p.children,1)&&p.children[0]===id;
      const leaf=x=>size(x.children,0)&&x.preferred===null;
      function valid(x,k,a,q,snap,error){
        const d=a?.changes?.[0];
        return x&&h.nodes['h'+k]===x&&x.id==='h'+k&&x.parent==='h'+(k-1)&&
          x.action===a&&a.type==='SET_SYMBOL'&&a.game==='tango'&&size(a.changes,1)&&
          d.row===Math.floor(index/6)&&d.column===index%6&&d.from===k-2&&d.to===k-1&&
          a.target?.row===d.row&&a.target.column===d.column&&x.error===error&&
          x.qualification===q&&q.origin==='player'&&QuadludMoveTrust.isCanonicalQualification(q)&&
          q.status===(k===1?'CONTRADICTORY':'PROVED_LOGICAL')&&
          x.snapshot===snap&&clean(snap,k)&&grid(snap.state,b.state,index,k-1);
      }
      return clean(s.snap)&&only(root,'h1')&&valid(m,1,s.action,s.q,s.end,s.error)&&
        (firstOnly?leaf(m):only(m,'h2')&&valid(u,2,s.a2,s.q2,s.end2,null)&&leaf(u));
    }
    function matches(s,after){
      if(!s.identity||s.identity!==identity(current,'h0'))return false;
      if(s.cycle)return cycleMatch(s,after);
      const c=current,{h,root,b,child,index}=s,k=after?-1:index;
      if(c!==s.session||!validSession(c)||c.diff!==s.diff||h!==c.moveHistory||h.schema!==1||
         h.nextId!==2||h.nodes!==s.nodes||h.stats!==s.stats||h.cursor!==(after?'h0':'h1')||
         h.stats.undos!==Number(after)||h.stats.redos!==0||h.stats.branches!==0||
         h.nodes.h0!==root||h.nodes.h1!==child||root.id!=='h0'||root.parent!==null||
         root.preferred!=='h1'||!size(root.children,1)||root.children[0]!=='h1'||
         child.id!=='h1'||child.parent!=='h0'||!size(child.children,0)||child.preferred!==null||
         root.snapshot!==s.snap||child.snapshot!==s.end||root.action?.type!=='START'||
         child.action!==s.action||child.action.type!=='SET_SYMBOL'||child.error!==s.error||
         child.qualification!==s.q||s.q.status!==s.reason||s.q.origin!=='player'||
         !QuadludMoveTrust.isCanonicalQualification(s.q))return false;
      const a=s.action;
      if(!size(a.changes,1)||a.changes[0].from!==-1||a.changes[0].to!==1||
         a.changes[0].row!==Math.floor(index/6)||a.changes[0].column!==index%6||
         a.target?.row!==a.changes[0].row||a.target.column!==a.changes[0].column)return false;
      for(const x of [s.snap,s.end])if(x.game!=='tango'||x.tangoPendingCell!=null||!empty(x.tangoDerivedRelations))return false;
      if(!grid(s.snap.state,b.state)||!grid(s.end.state,b.state,index)||!grid(c.state,b.state,k)||
         !(c.givens instanceof Set)||c.givens.size!==b.givens.length||!b.givens.every(i=>c.givens.has(i))||
         !size(c.edges,b.edges.length))return false;
      return b.edges.every((e,i)=>size(c.edges[i],4)&&e.every((v,j)=>v===c.edges[i][j]));
    }
    function view(s){
      return {sessionId:'native-root-'+s.turn,puzzleId:identity(s.session,'h0'),runtimeVersion:'3.2.1-446',
        policyVersion:api.policyVersion,diff:s.diff,board:s.b};
    }
    function changed(reason){
      if(reason==='restore'&&claim&&!claim.changed&&epoch()===claim.turn+1){
        claim.changed=true;return;
      }
      // Every transition consumes the previous identity, including failed matches.
      const s=seed,first=moon;
      discard();
      if(first){
        if(reason!=='first'||first.turn+1!==epoch()||current!==first.session||current.lastError)return;
        const u=first.nodes.h2;
        if(!u)return;
        Object.assign(first,{cycle:true,sun:u,a2:u.action,q2:u.qualification,end2:u.snapshot,turn:epoch()});
        if(!matches(first,false))return;
        const boundary=QuadludMoveTrust.currentBoundary();
        if(!boundary.valid||boundary.cursorNodeId!=='h2'||boundary.undoCount!==2||
           boundary.boundaryNodeId!=='h0'||boundary.firstBreakNodeId!=='h1'||
           boundary.firstBreakReason!=='CONTRADICTORY'||boundary.untrustedPlayerCount!==1)return;
        return arm(first);
      }
      if(!s||reason!=='first'||s.turn+1!==epoch()||s.session!==current||s.h!==current.moveHistory||
         s.h.nextId!==2||s.h.cursor!=='h1')return;
      const child=s.nodes.h1,q=child?.qualification,a=child?.action,t=a?.target;
      if(!['CONTRADICTORY','LEGAL_UNPROVED'].includes(q?.status)||!Number.isInteger(t?.row)||
         !Number.isInteger(t.column)||t.row<0||t.row>=6||t.column<0||t.column>=6)return;
      const index=6*t.row+t.column;
      if(s.b.state[t.row][t.column]!==-1)return;
      Object.assign(s,{turn:epoch(),child,q,reason:q.status,index,action:a,error:child.error,end:child.snapshot});
      // Remember identity only. Do not plan until the second qualification.
      if(q.status==='CONTRADICTORY'&&a.changes?.[0]?.to===0&&cycleMatch(s,false,true)){
        const boundary=QuadludMoveTrust.currentBoundary();
        if(boundary.valid&&boundary.undoCount===1&&boundary.boundaryNodeId==='h0'&&
           boundary.firstBreakReason===s.reason)moon=s;
        return;
      }
      if(!matches(s,false))return;
      const before=QuadludMoveTrust.currentBoundary();
      if(!before.valid||before.undoCount!==1||before.boundaryNodeId!=='h0'||before.firstBreakReason!==s.reason)return;
      arm(s);
    }
    function arm(s){
      slot=s;
      s.ticket=port.start(view(s),s.boundary);
      if(!s.ticket){discard();return;}
      counts.rootStarts++;
      s.ticket.done.then(ok=>{
        if(slot!==s||s.turn!==epoch())return;
        s.ready=ok;if(!ok)counts.rootFailures++;
      });
    }
    function begin(){
      const s=slot;
      if(!s)return;
      if(s.ready&&epoch()===s.turn&&matches(s,false)){
        claim=s;slot=null;return;
      }
      discard();
    }
    function restored(result){
      const s=claim;
      if(!s)return;
      if(!result.ok||result.moved!==(s.cycle?2:1)||result.before.cursorNodeId!==(s.cycle?'h2':'h1')||
         result.before.undoCount!==result.moved||result.before.boundaryNodeId!=='h0'||epoch()!==s.turn+1||result.before.firstBreakReason!==s.reason||
        result.after.cursorNodeId!=='h0'||result.after.undoCount!==0||!s.changed||!matches(s,true)){discard();return;}
      s.checked=true;
    }
    function read(){
      const s=claim;
      if(!s?.checked||epoch()!==s.turn+1||current.lastError||!matches(s,true))return;
      const plan=port.read(s.ticket,view(s),QuadludMoveTrust.currentBoundary());
      if(plan)counts.rootHits++;
      return plan;
    }
    function end(){if(claim)discard();}
    // Failure of this optional path must never interrupt an actual undo or save.
    const safe=fn=>(...args)=>{
      try{return fn(...args);}catch{counts.rootFailures++;discard();}
    };
    const hooks=Object.freeze({capture:safe(capture),cancel:discard,
      begin:safe(begin),restored:safe(restored),end:safe(end)});
    return {hooks,stats,changed:safe(changed),read:safe(read)};
  }
  // Never identify two attempts or two catalogue entries by a shared cursor.
  // Consultation only. Never replace the history boundary or grant credit.
  const anchors=new WeakMap();
  function anchorKey(c,h){
    return JSON.stringify([identity(c,'h0'),c.diff,c.generationStats.fingerprint,
      c.generationStats.poolVersion,c.generationStats.poolFingerprint,[...c.givens],c.edges,h.schema,h.nodes.h0.action,h.nodes.h0.snapshot]);
  }
  function rememberRoot(c,h){
    try{
      const old=anchors.get(c);
      if(old&&(old.h===h||h.cursor!=='h0'||h.nextId!==1))return;
      if(!root.validPrintedTangoRoot?.(c,h))return;
      const n=h.nodes.h0;
      if(c!==current||h!==c.moveHistory||h.schema!==1||c.game!=='tango'||c.n!==6||c.training||c.daily||c.challenge||c.learning||
         !identity(c,'h0')||n.id!=='h0'||n.parent!==null||n.action?.type!=='START'||n.action.game!=='tango'||
         n.snapshot.game!=='tango'||n.snapshot.tangoPendingCell!==null||n.snapshot.tangoDerivedRelations?.length!==0)return;
      anchors.set(c,{h,n,key:anchorKey(c,h)});
    }catch{}
  }
  // A trusted prefix is necessary but never sufficient. Recheck public
  // premises on their own parent; no inferred or hypothetical links here.
  function supportedStep(c,h,n){
    const a=n.action,d=a.changes[0],p=h.nodes[n.parent].snapshot.state;
    if(n.error||d.from!==-1||![0,1].includes(d.to))return false;
    const r=a.type==='COACH_APPLY'?a.reasoning:
      (n.placement?root.QuadludTangoPlacement.read(n,c,h):n.justification)?.detail?.deduction;
    const key=x=>Array.isArray(x)&&x.length===2&&x.every(i=>Number.isInteger(i)&&i>=0&&i<6)?6*x[0]+x[1]:-1;
    const target=6*d.row+d.column;
    if(r?.source!=='tango-inference-engine'||r.game!=='tango'||!Array.isArray(r.premises)||
       !r.conclusions.some(x=>x.type==='VALUE'&&key(x.cell)===target&&x.value===d.to))return false;
    const values=[],links=[];
    for(const x of r.premises){
      if(x.hypothesis||x.dependencies?.length)return false;
      if(x.kind==='RELATION'){links.push(x);continue}
      const k=key(x.cell);
      if(x.kind!=='VALUE'||k<0||x.source!==(c.givens.has(k)?'given':'board')||
         ![0,1].includes(x.value)||p[x.cell[0]][x.cell[1]]!==x.value)return false;
      values.push(x);
    }
    if(r.rule==='RELATION_PROPAGATION'&&values.length===1&&links.length===1){
      const l=links[0],start=key(values[0].cell);
      let at=start,parity=0;
      if(!((key(l.a)===start&&key(l.b)===target)||(key(l.b)===start&&key(l.a)===target)))return false;
      // Saves may omit the path. Reconstruct only connectivity/parity of
      // printed edges, rejecting ambiguity, never searching for cell values.
      if(l.path===undefined){
        const reached=new Map([[start,0]]);
        for(const [k,v] of reached){
          for(const [i,j,dir,sign] of c.edges){
            const u=i*6+j,w=u+(dir==='r'?1:6);
            if(k!==u&&k!==w)continue;
            const other=k===u?w:u,next=v^(sign==='='?0:1);
            if(reached.has(other)&&reached.get(other)!==next)return false;
            reached.set(other,next);
          }
        }
        return reached.has(target)&&l.relation===(reached.get(target)?'OPPOSITE':'SAME')&&
          (values[0].value^reached.get(target))===d.to;
      }
      const path=key(l.a)===start?l.path:l.path.slice().reverse();
      for(const edge of path){
        const x=key(edge.a),y=key(edge.b);
        if(x<0||y<0||!edge.explicit||edge.source!=='explicit'||edge.dependencies?.length||
           (at!==x&&at!==y)||!c.edges.some(([i,j,dir,sign])=>{
             const u=i*6+j,v=u+(dir==='r'?1:6);
             return ((u===x&&v===y)||(u===y&&v===x))&&edge.parity===(sign==='='?0:1);
           }))return false;
        parity^=edge.parity;at=at===x?y:x;
      }
      return at===target&&l.relation===(parity?'OPPOSITE':'SAME')&&(values[0].value^parity)===d.to;
    }
    if(links.length||values.some(x=>x.value===d.to))return false;
    const cells=[target,...values.map(x=>key(x.cell))];
    if(new Set(cells).size!==cells.length)return false;
    const row=cells.every(k=>Math.floor(k/6)===d.row),col=cells.every(k=>k%6===d.column);
    return (row||col)&&(r.rule==='BALANCE_QUOTA'&&values.length===3||
      r.rule==='TRIPLE_CONSTRAINT'&&values.length===2&&Math.max(...cells)-Math.min(...cells)===(row?2:12));
  }
  function returnedCheckpoint(b,input){
    try{
      const c=current,s=anchors.get(c),h=c.moveHistory;
      if(!b?.valid||!(b.undoCount>0)||!s||s.h!==h||s.n!==h.nodes.h0||s.key!==anchorKey(c,h)||
         c.game!=='tango'||c.n!==6||c.training||c.completed||c.daily||c.challenge||c.learning||
         c.exploration?.active||c.lastError||c.postVictoryReview?.active||c.tangoPendingCell!=null||c.tangoDerivedRelations?.length||
         h.cursor!==b.cursorNodeId||h.cursor==='h0'||paused)return false;
      const key=historySnapshotKey();
      const fresh=root.QuadludMoveTrust.currentBoundary();
      if(!fresh.valid||fresh.cursorNodeId!==h.cursor||b.boundaryNodeId!==fresh.boundaryNodeId||
         b.undoCount!==fresh.undoCount||h.nodes[h.cursor].error)return false;
      const path=[];
      if(JSON.stringify(h.nodes[h.cursor].snapshot)!==key)return false;
      // Verify the actual branch, even if some prior gestures lack a logical proof.
      let id=h.cursor;
      const seen=new Set();
      while(id!=='h0'){
        const n=h.nodes[id],p=h.nodes[n.parent],a=n.action,d=a.changes?.[0];
        if(seen.has(id)||n.id!==id||p.id!==n.parent||!p.children.includes(id)||
           a.game!=='tango'||!['SET_SYMBOL','COACH_APPLY'].includes(a.type)||a.changes.length!==1||
           n.snapshot.game!=='tango'||!d||![d.row,d.column].every(i=>Number.isInteger(i)&&i>=0&&i<6)||
           c.givens.has(d.row*6+d.column)||![-1,0,1].includes(d.to)||d.from===d.to||
           p.snapshot.state[d.row][d.column]!==d.from)return false;
        if(a.type==='COACH_APPLY'){
          if(a.coachStage!==3||a.coachFlowVersion!==8||!root.QuadludMoveTrust.guidedShape(n))return false;
        }else if(a.target?.row!==d.row||a.target?.column!==d.column)return false;
        const after=p.snapshot.state.map(row=>row.slice());
        after[d.row][d.column]=d.to;
        if(JSON.stringify(after)!==JSON.stringify(n.snapshot.state))return false;
        if(n.snapshot.tangoDerivedRelations?.length!==0)return false;
        path.push(n);seen.add(id);id=n.parent;
      }
      path.push(s.n);
      const boundary=path[fresh.undoCount];
      if(boundary?.id!==fresh.boundaryNodeId)return false;
      // Walk the active branch once, from cursor to trusted prefix. Between
      // proved placements an excursion may touch only cells empty at return.
      // A surviving guided placement reduces the goal to its own parent.
      let goal=path[0].snapshot,goalKey=key,match=-1;
      for(let i=0;i<path.length;i++){
        const n=path[i],snap=n.snapshot,inPrefix=i>=fresh.undoCount;
        const guided=n.action.type==='COACH_APPLY';
        if(inPrefix||guided){
          // Only an older, settled moon can have a transient first-tap marker.
          const same=JSON.stringify({...snap,tangoPendingCell:null})===goalKey;
          if(same){
            if(inPrefix){match=i;break}
            const q=root.QuadludMoveTrust.qualificationForNode(n,undefined,h,c);
            if(q?.status!=='PROVED_LOGICAL'||q.origin!=='guided'||snap.tangoPendingCell!==null||
               !supportedStep(c,h,n))return false;
            const parent=path[i+1];
            if(parent.error||parent.snapshot.tangoPendingCell!==null)return false;
            goal=parent.snapshot;goalKey=JSON.stringify(goal);
            continue;
          }
        }
        if(n===s.n)break;
        const d=n.action.changes[0];
        if(goal.state[d.row][d.column]!==-1)return false;
      }
      if(match<0)return false;
      for(let i=path.length-2;i>=match;i--){
        const n=path[i],d=n.action.changes[0],pending=n.snapshot.tangoPendingCell;
        if(pending!==null&&(d.to!==0||JSON.stringify(pending)!==JSON.stringify([d.row,d.column])))return false;
        if(!supportedStep(c,h,n))return false;
      }
      if(!input)return true;
      return owner===c&&cursor===h.cursor&&binding===identity(c,cursor)&&
        input.sessionId===String(epoch)&&input.puzzleId===binding&&input.diff===c.diff&&
        JSON.stringify([input.board.n,input.board.state,input.board.edges,[...input.board.givens],input.board.derivedRelations])===publicKey();
    }catch{return false}
  }
  function identity(session,node){
    const attempt=session?.attemptId,grid=session?.generationStats?.poolEntryId;
    if(typeof attempt!=='string'||!attempt.trim()||typeof grid!=='string'||!grid.trim()||
       typeof node!=='string'||!node.trim())return null;
    return JSON.stringify([attempt,grid,node]);
  }
  let binding=null,failedTurn=null;
  const roots=createRootTicket(api,()=>epoch);
  // The port owns the 15 s deadline. A pending view never starts a second job.
  let consumed=null,resumedExpert=null,move=null,waiting=null,click=null;
  function ordinaryExpert(){
    return eligible()&&current.diff==='expert'&&!current.challenge&&!current.daily&&
      !current.learning&&!current.exploration?.active&&!current.hintFlow;
  }
  function playerPlacement(node){
    const q=node?.placement?QuadludMoveTrust.qualificationForNode(node,undefined,current.moveHistory,current):node?.qualification,a=node?.action,d=a?.changes?.[0];
    return ordinaryExpert()&&node&&node.id===cursor&&cursor!=='h0'&&
      current.moveHistory?.cursor===cursor&&current.moveHistory.nodes[cursor]===node&&
      !node.error&&a?.game==='tango'&&a.type==='SET_SYMBOL'&&a.changes?.length===1&&
      (d?.to===0||d?.to===1)&&d.from!==d.to&&current.state[d.row]?.[d.column]===d.to&&
      q?.origin==='player'&&q.status==='PROVED_LOGICAL'&&QuadludMoveTrust.isCanonicalQualification(q);
  }
  function publicKey(){
    const b=tangoLogicBoard();
    return JSON.stringify([b.n,b.state,b.edges,[...b.givens],b.derivedRelations]);
  }
  function sameMove(m){
    return m===move&&m.turn===epoch&&m.history===current.moveHistory&&
      playerPlacement(m.node)&&m.key===publicKey();
  }
  root.addEventListener('click',event=>{
    if(current?.game==='tango'&&event.isTrusted&&event.target.closest?.('#hintBtn')){
      const press=click={event,time:performance.now(),move};
      setTimeout(()=>{if(click===press)click=null;},0);
    }
  },true);
  function dismissPreparation(){
    revision++;
    clearExit();
    if(waiting?.timer!=null)clearTimeout(waiting.timer);
    waiting?.notice.remove();
    waiting=null;
  }
  root.addEventListener('storage',()=>{
    if(waiting&&waiting.language!==lang())dismissPreparation();
  });
  function trustedBoundary(){
    const b=QuadludMoveTrust.currentBoundary();
    return b.valid&&b.cursorNodeId===cursor&&((b.undoCount===0&&b.boundaryNodeId===cursor)||returnedCheckpoint(b))?b:null;
  }
  // Only the first trusted click may wait. Do not retry a failed transport.
  function prepareAfterMove(){
    if(!click?.event.eventPhase||origin()==null||owner!==current||!eligible()||
       current.hintFlow||paused||!trustedBoundary())return false;
    if(failedTurn===epoch){showExit(false,'worker');return true}
    if(!ticket||ready||current.diff!=='expert')return false;
    if(move&&(click.move!==move||!sameMove(move)))return false;
    return beginWait(move);
  }
  function untouchedRoot(){
    const h=current.moveHistory,n=h?.nodes?.h0;
    return ordinaryExpert()&&cursor==='h0'&&h?.cursor==='h0'&&h.nextId===1&&
      n?.id==='h0'&&n.parent===null&&n.action?.type==='START'&&n.children?.length===0&&
      !current.tangoPendingCell&&JSON.stringify(n.snapshot?.state)===JSON.stringify(current.state);
  }
  function intactResume(){
    return resumedExpert&&resumedExpert.history===current.moveHistory&&untouchedRoot()&&
      resumedExpert.key===publicKey();
  }
  function prepareExpert(){
    if(!ticket||ready||owner!==current||!eligible()||paused||!intactResume()||!trustedBoundary())return false;
    return beginWait(null);
  }
  // Keep transient status in the controls column, outside the playing surface.
  function dock(notice,state){
    notice.dataset.coachState=state;
    notice.setAttribute('aria-live','polite');
    document.getElementById('hintBtn')?.closest?.('.panel')?.append(notice);
  }
  function beginWait(placement){
    if(!binding||binding!==identity(current,current.moveHistory.cursor))return false;
    if(waiting?.notice.isConnected)return true;
    dismissPreparation();
    const language=lang(),at=origin()??now();
    showHintNotice(language==='fr'?'Préparation du conseil…':'Preparing your hint…');
    const notice=document.getElementById('hintNotice');
    dock(notice,'pending');
    const job=waiting={notice,placement,language,ticket,turn:epoch,painted:false,at,
      history:current.moveHistory,node:current.moveHistory.nodes[cursor],key:publicKey(),id:identity(current,cursor)};
    function checkDeadline(){
      if(job!==waiting)return;
      const remaining=at+limit-now();
      if(remaining>0){job.timer=setTimeout(checkDeadline,remaining);return;}
      job.inFlight=!ready;finishWait(job,false);
    }
    if(root.clearTimeout)checkDeadline();
    // Success may not replace a pending notice before its second frame.
    // Failure and expiry never depend on a future animation frame.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(job!==waiting)return;
      job.painted=true;
      if(job.settled)setTimeout(()=>finishWait(job,true),0);
    }));
    return true;
  }
  function finishWait(job,ok){
    if(job!==waiting)return;
    const expired=now()-job.at>=limit;
    if(ok&&!expired&&!job.painted){job.settled=true;return;}
    const {notice,placement,language}=job;
    const active=notice.isConnected&&notice===document.getElementById('hintNotice');
    dismissPreparation();
    if(!active||job.turn!==epoch||job.ticket!==ticket||owner!==current||!eligible()||
       paused||language!==lang()||job.history!==current.moveHistory||
       job.node!==current.moveHistory.nodes[cursor]||job.key!==publicKey()||
       job.id!==identity(current,cursor)||(placement&&!sameMove(placement)))return;
    const boundary=trustedBoundary();
    if(!boundary)return;
    if(!expired&&ok&&port.read(ticket,view(),boundary)){
      // Re-enter the existing vetoes and exact selection with the original clock.
      delivery=job.at;
      try{pedagogicalHintForGame('tango');}finally{delivery=null;}
      return;
    }
    failedTurn=epoch;
    if(expired){
      if(!ready&&ok===false&&job.inFlight)counts.cancelled++;
      stopProof();port.invalidate();ticket=null;ready=false;
    }
    showExit(expired);
  }
  // Use a detached, cancelable proof job. Only a classical cache hit can
  // authorize its receipt. No fallback, root ticket or restored flow can.
  let proof=null;
  function stopProof(){
    const old=proof;
    proof=null;
    if(old){
      clearTimeout(old.timer);old.worker.terminate();
      globalThis.document?.getElementById?.('coachProofReader')?.close();
    }
  }
  function prepareProof(){
    try{
      const lang=prefs().lang;
      if(owner!==current||!eligible()||!['fr','en'].includes(lang))return;
      const input=view(),plan=port.read(ticket,input,QuadludMoveTrust.currentBoundary());
      if(!plan?.displayProof?.displayDeductions?.[0]?.premises?.some(
        p=>p.kind==='RELATION'&&!p.explicit&&p.dependencies?.length))return;
      const board=input.board;
      board.givens=[...board.givens];
      const key=JSON.stringify([epoch,cursor,ticket.epoch,input.diff,lang,board,plan]);
      const worker=new Worker('./tango-pattern-worker.js?v=3.2.1-c5',{name:'quadlud-pattern'});
      const job=proof={worker,key,lang,plan,ticket,turn:epoch,cursor,owner,selected:false};
      const fail=()=>{if(job===proof)stopProof();};
      job.timer=setTimeout(fail,5000);
      worker.onerror=worker.onmessageerror=fail;
      worker.onmessage=({data})=>{
        if(proof!==job)return;
        clearTimeout(job.timer);worker.terminate();
        if(data?.key!==key||!data.candidate){fail();return;}
        job.candidate=data.candidate;
      };
      worker.postMessage({board,plan,key,turn:epoch});
    }catch{stopProof();}
  }
  function pattern(plan){
    const job=proof;
    if(!job?.selected||!job.candidate||job.owner!==current||job.ticket!==ticket||
       job.turn!==epoch||job.cursor!==cursor||!eligible()||prefs().lang!==job.lang)return;
    if(!trustedBoundary())return;
    const board=tangoLogicBoard();
    board.givens=[...board.givens];
    if(JSON.stringify([epoch,cursor,ticket.epoch,current.diff,job.lang,board,plan])===job.key)
      return structuredClone(job.candidate);
  }
  // A displayed two-cell quota may survive exactly one matching history append.
  // The hand-off is private to the live session, never read from a save.
  let shownQuota=null,quota=null;
  function quotaKey(){
    return JSON.stringify([current.attemptId,current.diff,lang(),publicKey()]);
  }
  function sameQuotaContext(t){
    return t&&current===t.session&&t.grid===current.generationStats?.poolEntryId&&eligible()&&!current.daily&&!current.learning&&!current.challenge&&
      !current.exploration?.active&&current.attemptId===t.attempt&&current.diff===t.diff&&
      lang()===t.language&&current.moveHistory===t.h&&t.h.nodes[t.parent.id]===t.parent&&
      JSON.stringify(t.parent.snapshot.state)===t.before;
  }
  function rememberQuota(plan){
    shownQuota=null;
    try{
      const d=plan.displayDeduction||plan.deduction;
      if(!root.QuadludR4Controls?.get(current.hintFlow)?.valid()||
         JSON.stringify(current.hintFlow.plan)!==JSON.stringify(plan)||
         !current.attemptId||current.n!==6||current.tangoDerivedRelations?.length||
         d?.rule!=='BALANCE_QUOTA'||d.conclusions.length!==2||plan.pendingConclusionContinuation||
         !['fr','en'].includes(lang()))return;
      // A synchronous fallback cancels the Worker cursor. Bind only this
      // observation to the live, independently trusted history edge.
      const h=current.moveHistory,parent=h.nodes[h.cursor],bnd=QuadludMoveTrust.currentBoundary();
      if(!parent||parent.id!==h.cursor||(cursor!==null&&cursor!==h.cursor)||
         !bnd?.valid||bnd.undoCount!==0||bnd.cursorNodeId!==h.cursor||bnd.boundaryNodeId!==h.cursor)return;
      const [a,b]=d.conclusions,x=d.explanationData,v=a.value;
      const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      if(x.reason!=='QUOTA_REACHED'||x.quota!==3||!['row','column'].includes(x.family)||
         !Number.isInteger(x.id)||x.id<0||x.id>=6||d.dependencies.length||d.automatic||
         !same(a.cell,plan.target)||v!==plan.value||a.type!=='VALUE'||b.type!=='VALUE'||
         ![0,1].includes(v)||b.value!==v||x.forcedValue!==v)return;
      const cells=Array.from({length:6},(_,i)=>x.family==='row'?[x.id,i]:[i,x.id]);
      const match=value=>cells.filter(([r,c])=>current.state[r][c]===value);
      if(!same(match(-1),[a.cell,b.cell])||!same(x.remaining,[a.cell,b.cell])||
         match(1-v).length!==3||match(v).length!==1||x.sunCount!==match(1).length||x.moonCount!==match(0).length||
         !same(match(1-v),d.premises.map(p=>p.cell))||d.premises.some(p=>p.kind!=='VALUE'||
           p.value!==1-v||p.hypothesis!==false||p.dependencies.length||!['board','given'].includes(p.source)))return;
      const board=tangoLogicBoard();
      const before=JSON.stringify(board.state);
      board.state[a.cell[0]][a.cell[1]]=v;
      const t={session:current,grid:current.generationStats?.poolEntryId,attempt:current.attemptId,diff:current.diff,language:lang(),turn:epoch,
        h,parent,before,next:h.nextId,after:JSON.stringify(board.state),
        expected:JSON.stringify([board.n,board.state,board.edges,[...board.givens],board.derivedRelations]),
        proof:JSON.stringify(d)};
      if(sameQuotaContext(t))shownQuota=t;
    }catch{}
  }
  function quotaEdge(t){
    if(!sameQuotaContext(t)||t.h.nextId!==t.next+1||t.h.cursor!=='h'+t.next||
       publicKey()!==t.expected)return false;
    const n=t.h.nodes[t.h.cursor],a=n.action,d=JSON.parse(t.proof),first=d.conclusions[0];
    const [row,column]=first.cell;
    return n===t.child&&n.id===t.h.cursor&&n.parent===t.parent.id&&t.parent.children.includes(n.id)&&
      !n.error&&JSON.stringify(n.snapshot.state)===t.after&&a.game==='tango'&&
      a.changes.length===1&&a.changes[0].row===row&&a.changes[0].column===column&&
      a.changes[0].from===-1&&a.changes[0].to===first.value&&
      (a.type==='SET_SYMBOL'||a.type==='COACH_APPLY'&&a.reasoning.signature===d.signature)&&
      JSON.stringify(a)===t.action;
  }
  function quotaPlan(){
    try{
      const t=quota;
      if(!t||t.turn+1!==epoch||!quotaEdge(t)||!trustedBoundary())return null;
      const d=JSON.parse(t.proof),b=d.conclusions[1];
      return {status:'move',target:b.cell.slice(),value:b.value,deduction:d,displayDeduction:d,
        humanSignature:'quota:'+epoch+':'+d.signature,selectionStatus:'pending-quota',
        pendingConclusionContinuation:true};
    }catch{return null}
  }
  function invalidate(reason){
    shownQuota=quota=null;
    root.QuadludMoveTrust?.clearExplanation?.();
    stopProof();
    dismissPreparation();
    consumed=resumedExpert=null;move=click=null;
    epoch++;
    if(ticket&&!ready)counts.cancelled++;
    ticket=owner=cursor=binding=null;
    ready=false;
    port.invalidate();
    roots.changed(reason);
  }
  function eligible(){
    return current?.game==='tango'&&!current.training&&!current.completed&&!current.lastError;
  }
  function view(){
    return {sessionId:String(epoch),puzzleId:identity(current,cursor),runtimeVersion:'3.2.1-446',
      policyVersion:api.policyVersion,diff:current.diff,board:tangoLogicBoard()};
  }
  function observeTicket(active,turn){
    counts.starts++;
    active.done.then(ok=>{
      if(turn!==epoch||active!==ticket)return;
      if(owner!==current||binding!==identity(current,current.moveHistory.cursor)){invalidate();return;}
      if(ok){ready=true;counts.success++;}
      else counts.failed++;
      if(waiting?.ticket===active)finishWait(waiting,ok);
      if(!ok&&ticket===active){ticket=null;failedTurn=turn;}
      if(ok&&epoch===turn)prepareProof();
    });
  }
  function transition(reason,node,placementAt){
    const t=shownQuota;
    invalidate(reason);
    if(current?.game!=='tango')return;
    const turn=epoch,session=current,at=node&&session.diff==='expert'?(placementAt??performance.now()):null;
    // Finish synchronous history, trust and error updates first.
    queueMicrotask(()=>{
      if(turn!==epoch||session!==current||!eligible())return;
      try{
        const boundary=QuadludMoveTrust.currentBoundary();
        cursor=boundary.cursorNodeId;
        binding=identity(session,cursor);
        if(!binding)return;
        owner=session;
        if(t&&t.turn+1===turn&&(reason==='first'||reason===null)){
          try{
            t.child=t.h.nodes[cursor];t.action=JSON.stringify(t.child.action);
            if(quotaEdge(t)&&trustedBoundary()){quota=t;return}
          }catch{}
        }
        ticket=port.start(view(),boundary);
        if(!ticket)return;
        if(reason==='resumeSaved'&&untouchedRoot())resumedExpert={history:session.moveHistory,key:publicKey()};
        if(node&&playerPlacement(node)){
          move={turn,node,at,history:session.moveHistory,key:publicKey()};
        }
        observeTicket(ticket,turn);
      }catch{counts.failed++;invalidate();}
    });
  }
  // Called exclusively at the classical selection site after all vetoes.
  function read(){
    try{
      const next=quotaPlan();
      if(next){consumed=Object.freeze({epoch,cursor,source:'quota'});return next}
      if(eligible()){
        const restored=roots.read();
        if(restored){counts.hits++;invalidate();return restored;}
      }if(ticket&&ready&&owner===current&&eligible()){
        const boundary=QuadludMoveTrust.currentBoundary();
        const plan=cursor===boundary.cursorNodeId&&port.read(ticket,view(),boundary);
        // The cache owns a deeply frozen JSON snapshot. R4 copies it
        // into hintFlow before retaining it. Avoid a second full clone.
        if(plan){if(proof?.plan===plan){if(proof.candidate)proof.selected=true;else stopProof();}counts.hits++;consumed=Object.freeze({epoch,ticket:ticket.epoch,cursor});return plan;}
      }
    }catch{counts.failed++;}
    counts.misses++;
    invalidate(); // terminate any unfinished calculation before synchronous fallback
    return null;
  }
  root.QuadludCoachSession=Object.freeze({rememberRoot,returnedCheckpoint,rememberQuota,quotaPlan,rootTicket:roots.hooks,prepareExpert,prepareAfterMove,dismissPreparation,transition,invalidate,read,pattern,
    consumption:()=>consumed,
    stats:()=>({...counts,epoch,ready,quotaReady:!!quota,...roots.stats()})});
  root.addEventListener('pagehide',invalidate);
  root.addEventListener('pageshow',e=>{if(e.persisted)transition();});
})(globalThis);
