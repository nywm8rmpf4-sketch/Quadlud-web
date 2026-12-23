/* QUADLUD © 2026 Serge Benoliel. C1, presentation only. */
(function(root){
  'use strict';
  const views=new WeakMap();
  const epoch=()=>root.QuadludCoachSession?.stats().epoch;
  const language=()=>prefs().lang;
  function create(flow){
    const plan=flow.plan,lang=language(),turn=epoch();
    if(!['fr','en'].includes(lang)||flow.stageIndex!==0)return;
    const candidate=root.QuadludCoachSession.pattern(plan);
    if(!candidate)return;
    const valid=()=>current?.hintFlow===flow&&flow.plan===plan&&flow.boardKey===historySnapshotKey()&&
      language()===lang&&epoch()===turn&&!!root.QuadludCoachSession.pattern(plan);
    return {valid,candidate,lang,stage:0};
  }
  function describe(view,plan){
    const fr=view.lang==='fr',cells=[],support=[];
    for(const p of view.candidate.premises){
      if(p.kind==='cell'){cells.push(p.cell);support.push(p.cell);}
      else cells.push(p.a,p.b);
    }
    const vertical=cells.every(c=>c[1]===cells[0][1]),grid=root.QuadludGridCoordinates;
    const line=vertical?grid.columnLabel(cells[0][1]):grid.rowLabel(cells[0][0]);
    const pair=support.length===1,sun=view.candidate.premises.find(p=>p.kind==='cell').value;
    const [r,c]=plan.target,plural=fr?(sun?'soleils':'lunes'):(sun?'suns':'moons');
    const where=fr?(vertical?'la colonne ':'la ligne '):(vertical?'column ':'row ');
    const axis=fr?(vertical?'dans cette colonne':'sur cette ligne'):(vertical?'in this column':'in this row');
    const lines=fr?[
      'Observe '+where+line+(pair?' et le signe =.':'.'),
      pair?'Paire égale repoussée':'Double verrou',
      pair?'Les deux cases reliées par = '+axis+' doivent être identiques. Répéter le symbole voisin donnerait trois '+plural+' de suite.':
        'Les deux '+plural+' se touchent '+axis+'. Il ne peut pas y en avoir trois de suite.',
      'Place '+(plan.value?'un soleil':'une lune')+' en '+grid.coordinateLabel(r,c)+'.'
    ]:[
      'Look at '+where+line+(pair?' and the = sign.':'.'),
      pair?'Repelled Equal Pair':'Double Lock',
      pair?'The two cells linked by = '+axis+' must match. Repeating the nearby symbol would make three '+plural+' in a row.':
        'The two '+plural+' are adjacent '+axis+'. Three in a row are not allowed.',
      'Place a '+(plan.value?'sun':'moon')+' at '+grid.coordinateLabel(r,c)+'.'
    ];
    return {lines,support,labels:fr?['Où regarder','Règle','Pourquoi','Coup proposé']:['Where to look','Rule','Why','Suggested move']};
  }
  // R4's general focus normalizer includes conclusion cells as context.
  // Here the printed edge is evidence, neither endpoint is a filled premise.
  function focus(view,support,target,final){
    const board=document.getElementById('tboard'),cells=board.querySelectorAll('.cell');
    const at=([r,c])=>cells[6*r+c];
    clearHintFocus();
    board.querySelectorAll('.hint-substep-focus,.hint-unit-context,.coach-equal').forEach(el=>
      el.classList.remove('hint-substep-focus','hint-unit-context','coach-equal'));
    for(const cell of support)at(cell).classList.add('hint-context');
    const edge=view.candidate.premises.find(p=>p.kind==='relation');
    if(edge){
      const [a,b]=[edge.a,edge.b].sort(([r,c],[y,x])=>r-y||c-x);
      at(a).querySelector(a[0]===b[0]?'.relation.r':'.relation.d')?.classList.add('coach-equal');
    }
    if(final)at(target).classList.add('hint-focus');
  }
  // Render only facts checked by A3. A relation not directly produced by
  // its dependency can only be the canonical mixed path accepted by C5.
  function proofLines(plan,fr){
    const coord=cell=>root.QuadludGridCoordinates.coordinateLabel(...cell);
    const relation=(a,b,opposite)=>coord(a)+(opposite?' ≠ ':' = ')+coord(b);
    const fact=(p,type)=>type==='VALUE'?coord(p.cell)+' '+(fr?(p.value?'est un soleil':'est une lune'):(p.value?'is a sun':'is a moon')):
      relation(p.a,p.b,p.relation==='OPPOSITE');
    const sameEdge=(p,c)=>c.type==='RELATION'&&p.relation===c.relation&&
      ((coord(p.a)===coord(c.a)&&coord(p.b)===coord(c.b))||(coord(p.a)===coord(c.b)&&coord(p.b)===coord(c.a)));
    const join=fr?' et ':' and ';
    return plan.proofChain.map(step=>{
      const premises=step.premises.map(p=>{
        if(p.kind!=='RELATION'||!p.dependencies.length)return fact(p,p.kind);
        const from=plan.proofChain.find(x=>x.id===p.dependencies[0]);
        if(from.conclusions.some(c=>sameEdge(p,c)))return fact(p,p.kind);
        return fact(p,p.kind)+' ('+p.path.map(x=>relation(x.a,x.b,x.parity)).join(join)+')';
      });
      return premises.join(join)+(fr?', donc ':', so ')+step.conclusions.map(c=>fact(c,c.type)).join(join)+'.';
    });
  }
  function addProof(view,flow,notice,text){
    const fr=view.lang==='fr',open=document.createElement('button');
    open.type='button';open.id='coachProofDetail';open.className='btn';
    open.textContent=fr?'Voir la preuve':'View proof';
    open.setAttribute('aria-haspopup','dialog');
    text.append(' ',open);
    open.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      if(!open.isConnected||!view.valid()){notice.remove();return;}
      const dialog=document.createElement('dialog'),title=document.createElement('strong');
      const list=document.createElement('ol'),close=document.createElement('button');
      dialog.id='coachProofReader';dialog.setAttribute('aria-labelledby','coachProofTitle');
      dialog.style.cssText='max-width:min(25rem,85vw);max-height:80dvh;overflow:auto;box-sizing:border-box;border-radius:1rem;background:var(--paper);color:inherit';
      title.id='coachProofTitle';title.textContent=fr?'Preuve détaillée':'Detailed proof';
      for(const line of proofLines(flow.plan,fr)){
        const item=document.createElement('li');item.textContent=line;list.append(item);
      }
      close.type='button';close.className='btn';close.textContent=fr?'Fermer':'Close';
      close.onclick=()=>dialog.close();
      dialog.onkeydown=event=>event.stopPropagation();
      dialog.onclose=()=>dialog.remove();
      dialog.append(title,list,close);notice.append(dialog);dialog.showModal();
    };
  }
  function present(flow,notice,apply,label,fit){
    if(flow?.kind!=='tango-human-progressive-proof'||flow.stageIndex!==0||notice.dataset.coachState)return false;
    if(!notice.querySelector('.hint-notice-text .coach-progress')||paused||current.lastError)return false;
    if(!views.has(flow))views.set(flow,create(flow));
    const view=views.get(flow);
    if(!view||view.applying||!view.valid())return false;
    const text=notice.querySelector('.hint-notice-text'),{lines,support,labels}=describe(view,flow.plan);
    const actions=document.createElement('div'),button=document.createElement('button');
    notice.querySelector('.coach-window-actions')?.remove();
    actions.className='coach-window-actions';button.type='button';actions.append(button);notice.append(actions);
    function draw(){
      const i=view.stage,final=i===3;
      text.__classicCoachHtml??=text.innerHTML;
      text.dataset.pattern=view.candidate.patternId;
      text.innerHTML='<span class="coach-progress">'+(i+1)+'/4</span><b>'+labels[i]+'</b> '+lines[i];
      button.id=final?'coachWindowApply':'coachPatternNext';
      button.className=final?'btn primary coach-window-apply':'btn coach-window-more';
      button.textContent=final?label:labels[i+1];
      if(final){
        addProof(view,flow,notice,text);
        const consent=button.cloneNode(true);button.replaceWith(consent);apply(consent)
      }
      focus(view,support,flow.plan.target,final);
    }
    button.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      if(!notice.isConnected||!view.valid()){notice.remove();return;}
      if(view.stage<3){view.stage++;draw();fit();if(view.stage===3&&e.isTrusted)root.QuadludR4Controls?.get(flow)?.patternShown();if(view.stage===3)actions.querySelector('#coachWindowApply')?.focus({preventScroll:true});return;}
      return;
    };
    draw();return true;
  }
  root.QuadludPatternCoach=Object.freeze({present});
})(globalThis);
