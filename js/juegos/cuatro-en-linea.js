'use strict';
/* Cuatro en línea: gravedad por columnas en una cuadrícula 7×6, a dos jugadores o contra una IA
   negamax con poda alfa-beta. */
{
RC.make['cuatro-en-linea']=function(api){
  const C=7,R=6,ORDER=[3,2,4,1,5,0,6],DIRS=[[0,1],[1,0],[1,1],[1,-1]];
  let streak=0,mode='cpu',diff='normal',b,hs,turn,over,starter=1,sc={1:0,2:0,E:0},sel=3,timer=0,last=-1,winCells=[],moves=0;
  api.stage.innerHTML=`<div class="ttt"><div class="opts"><div class="seg" data-g="mode"><button data-v="cpu">${T('1 jugador')}</button><button data-v="2p">${T('2 jugadores')}</button></div><div class="seg" data-g="diff"><button data-v="facil">${T('Fácil')}</button><button data-v="normal">${T('Normal')}</button><button data-v="dificil">${T('Difícil')}</button></div></div><div class="c4"><div class="c4cols">${Array.from({length:C},(_,c)=>`<button data-c="${c}" aria-label="${T('Columna {0}',c+1)}">▼</button>`).join('')}</div><div class="c4b">${'<div class="c4c"></div>'.repeat(C*R)}</div></div><p class="msg" aria-live="polite"></p><div class="rslot"></div><button class="btn again" hidden>${T('Otra partida')}</button></div>`;
  api.stage.querySelector('.ttt').append(api.shareButton());
  const colBtns=[...api.stage.querySelectorAll('.c4cols button')],cells=[...api.stage.querySelectorAll('.c4c')];
  const rslot=api.stage.querySelector('.rslot'),msg=api.stage.querySelector('.msg'),again=api.stage.querySelector('.again'),segs=[...api.stage.querySelectorAll('.seg')];
  const names=()=>mode==='cpu'?{1:T('Tú'),2:'CPU'}:{1:T('J1'),2:T('J2')};

  function lineAt(bd,r,c,p){
    for(const [dr,dc] of DIRS){
      const line=[r*C+c];
      for(const s of[1,-1]){let rr=r+dr*s,cc=c+dc*s;while(rr>=0&&rr<R&&cc>=0&&cc<C&&bd[rr*C+cc]===p){line.push(rr*C+cc);rr+=dr*s;cc+=dc*s}}
      if(line.length>=4)return line;
    }
    return null;
  }
  // Valoración heurística desde el punto de vista de p: ventanas de 4 casillas y control del centro.
  function evaluate(bd,p){
    const o=3-p;let s=0;
    for(let r=0;r<R;r++)s+=(bd[r*C+3]===p?3:bd[r*C+3]===o?-3:0);
    for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const [dr,dc] of DIRS){
      const er=r+dr*3,ec=c+dc*3;if(er<0||er>=R||ec<0||ec>=C)continue;
      let a=0,z=0;for(let k=0;k<4;k++){const v=bd[(r+dr*k)*C+c+dc*k];if(v===p)a++;else if(v===o)z++}
      if(!z)s+=a===3?5:a===2?2:0;else if(!a)s-=z===3?5:z===2?2:0;
    }
    return s;
  }
  function negamax(bd,h,n,depth,al,be,p){
    let best=-Infinity,bc=-1;
    for(const c of ORDER){
      if(h[c]>=R)continue;
      const r=R-1-h[c];bd[r*C+c]=p;h[c]++;
      let v;
      if(lineAt(bd,r,c,p))v=1000+depth;
      else if(n+1===C*R)v=0;
      else if(depth===0)v=evaluate(bd,p);
      else v=-negamax(bd,h,n+1,depth-1,-be,-al,3-p).v;
      bd[r*C+c]=0;h[c]--;
      if(v>best){best=v;bc=c}
      if(v>al)al=v;
      if(al>=be)break;
    }
    return{v:best,c:bc};
  }
  function cpu(){
    if(over)return;
    const free=ORDER.filter(c=>hs[c]<R);
    let c;
    if(diff==='facil'&&Math.random()<.4)c=free[Math.floor(Math.random()*free.length)];
    else c=negamax(b.slice(),hs.slice(),moves,{facil:1,normal:3,dificil:6}[diff],-Infinity,Infinity,2).c;
    play(c);
  }
  function syncOpts(){for(const s of segs){const v=s.dataset.g==='mode'?mode:diff;for(const x of s.children)x.setAttribute('aria-pressed',x.dataset.v===v)}segs[1].style.visibility=mode==='cpu'?'visible':'hidden'}
  function stats(){const n=names();api.setStats([[n[1],sc[1]],[n[2],sc[2]],[T('Empates'),sc.E]].concat(mode==='cpu'?[[T('Racha'),streak],[T('Récord'),api.best()]]:[]))}
  function render(){
    cells.forEach((el,i)=>{el.className='c4c'+(b[i]?' p'+b[i]:'')+(winCells.includes(i)?' w':'');el.style.removeProperty('--d')});
    if(last>=0&&!winCells.length){const el=cells[last];el.style.setProperty('--d',((last/C)|0)+1);void el.offsetWidth;el.classList.add('drop')}
    colBtns.forEach((x,c)=>{x.style.color=over?'':turn===1?'var(--ph)':'var(--amb)';x.disabled=over||hs[c]>=R});
  }
  function say(){
    if(over)return;const n=names();
    msg.textContent=mode==='cpu'?(turn===1?T('Tu turno: elige columna'):T('La máquina piensa…')):T('Turno de {0} ({1})',n[turn],turn===1?T('verde'):T('ámbar'));
  }
  function newGame(){
    clearTimeout(timer);rslot.textContent='';b=new Array(C*R).fill(0);hs=new Array(C).fill(0);moves=0;over=false;last=-1;winCells=[];
    turn=starter;starter=3-starter;again.hidden=true;render();say();
    if(mode==='cpu'&&turn===2)timer=setTimeout(cpu,450);else colBtns[sel].focus({preventScroll:true});
  }
  function play(c){
    if(over||c<0||hs[c]>=R)return;
    const r=R-1-hs[c];b[r*C+c]=turn;hs[c]++;moves++;last=r*C+c;
    api.sfx(mode==='cpu'&&turn===2?'cpu':'place');
    const line=lineAt(b,r,c,turn);
    if(line||moves===C*R){
      over=true;api.played();
      if(line){
        winCells=line;sc[turn]++;
        if(mode==='cpu'&&turn===1){streak++;api.submit(streak);msg.textContent=T('¡Has ganado! Racha: {0}',streak);api.sfx('win')}
        else if(mode==='cpu'){const lost=streak;streak=0;msg.textContent=T('Gana la máquina.')+(lost?T(' Tu racha: {0}.',lost):'');api.sfx('lose');const rb=api.recordBox(lost,diff);if(rb)rslot.append(rb)}
        else{msg.textContent=T('¡Gana {0}!',names()[turn]);api.sfx('win')}
      }else{sc.E++;msg.textContent=T('Tablero lleno: empate.');api.sfx('draw')}
      render();stats();again.hidden=false;again.focus({preventScroll:true});return;
    }
    turn=3-turn;render();say();
    if(mode==='cpu'&&turn===2)timer=setTimeout(cpu,380);
  }
  colBtns.forEach((x,c)=>x.addEventListener('click',()=>{if(mode==='cpu'&&turn===2)return;sel=c;play(c);if(!over)colBtns[sel].focus({preventScroll:true})}));
  api.stage.querySelector('.c4b').addEventListener('click',e=>{const i=cells.indexOf(e.target.closest('.c4c'));if(i<0||(mode==='cpu'&&turn===2))return;sel=i%C;play(sel)});
  again.addEventListener('click',newGame);
  for(const s of segs)for(const x of s.children)x.addEventListener('click',()=>{
    if(s.dataset.g==='mode'){if(mode===x.dataset.v)return;mode=x.dataset.v;sc={1:0,2:0,E:0}}else{if(diff===x.dataset.v)return;diff=x.dataset.v}
    streak=0;
    api.sfx('select');starter=1;syncOpts();stats();newGame();
  });
  syncOpts();stats();newGame();
  return{
    onKey(k){
      if(k==='a'||k==='start'||k==='down'){if(over){if(k!=='down')newGame()}else if(!(mode==='cpu'&&turn===2))play(sel);return}
      if(k==='left')sel=(sel+C-1)%C;else if(k==='right')sel=(sel+1)%C;else return;
      colBtns[sel].focus({preventScroll:true});api.sfx('move');
    },
    destroy(){clearTimeout(timer)}
  };
};
}
