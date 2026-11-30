'use strict';
{
/* ================= JUEGO 1: TRES EN RAYA ================= */
RC.make['tres-en-raya']=function(api){
  const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let mode='cpu',diff='dificil',b,turn,over,starter='X',sc={X:0,O:0,E:0},streak=0,timer=0,sel=4;
  const best=()=>Number(api.store.get('rec:tres-en-raya',0))||0;
  api.stage.innerHTML=`<div class="ttt"><div class="opts"><div class="seg" data-g="mode"><button data-v="cpu">1 jugador</button><button data-v="2p">2 jugadores</button></div><div class="seg" data-g="diff"><button data-v="facil">Fácil</button><button data-v="dificil">Difícil</button></div></div><div class="board">${'<button class="cell"></button>'.repeat(9)}</div><p class="msg" aria-live="polite"></p><div class="rslot"></div><button class="btn again" hidden>Otra partida</button></div>`;
  api.stage.querySelector('.ttt').append(api.shareButton());
  const rslot=api.stage.querySelector('.rslot'),cells=[...api.stage.querySelectorAll('.cell')],msg=api.stage.querySelector('.msg'),again=api.stage.querySelector('.again');
  const segs=[...api.stage.querySelectorAll('.seg')],diffSeg=segs[1];
  const winner=bb=>{for(const l of LINES){const [x,y,z]=l;if(bb[x]&&bb[x]===bb[y]&&bb[x]===bb[z])return{p:bb[x],l}}return null};
  function syncOpts(){for(const s of segs){const v=s.dataset.g==='mode'?mode:diff;for(const x of s.children)x.setAttribute('aria-pressed',x.dataset.v===v)}diffSeg.style.visibility=mode==='cpu'?'visible':'hidden'}
  function stats(){const n=mode==='cpu'?['Tú','CPU']:['J1','J2'];api.setStats([[n[0],sc.X],[n[1],sc.O],['Empates',sc.E]].concat(mode==='cpu'?[['Racha',streak],['Récord',best()]]:[]))}
  function draw(w){cells.forEach((c,i)=>{c.textContent=b[i]||'';c.className='cell'+(b[i]==='O'?' o':'')+(w&&w.l.includes(i)?' win':'');c.setAttribute('aria-label',`Casilla ${i+1}: ${b[i]||'vacía'}`)})}
  function say(){if(!over)msg.textContent=mode==='cpu'?(turn==='X'?'Tu turno (X)':'La máquina piensa…'):`Turno de ${turn==='X'?'J1 (X)':'J2 (O)'}`}
  function newGame(){
    clearTimeout(timer);rslot.textContent='';b=Array(9).fill(null);over=false;turn=starter;starter=starter==='X'?'O':'X';
    again.hidden=true;draw();say();
    if(mode==='cpu'&&turn==='O')timer=setTimeout(cpu,500);else cells[sel].focus({preventScroll:true});
  }
  function play(i){
    if(over||b[i])return;
    b[i]=turn;api.sfx(mode==='cpu'&&turn==='O'?'cpu':'place');
    const w=winner(b);
    if(w||b.every(Boolean))return end(w);
    turn=turn==='X'?'O':'X';draw();say();
    if(mode==='cpu'&&turn==='O')timer=setTimeout(cpu,420);
  }
  function end(w){
    over=true;draw(w);api.played();
    if(!w){sc.E++;msg.textContent='Empate.';api.sfx('draw')}
    else{
      sc[w.p]++;
      if(mode==='2p'){msg.textContent=`¡Gana ${w.p==='X'?'J1':'J2'}!`;api.sfx('win')}
      else if(w.p==='X'){streak++;if(streak>best())api.store.set('rec:tres-en-raya',streak);msg.textContent=`¡Has ganado! Racha: ${streak}`;api.sfx('win')}
      else{const lost=streak;streak=0;msg.textContent='Gana la máquina.'+(lost?` Tu racha: ${lost}.`:'');api.sfx('lose');const rb=api.recordBox(lost,diff);if(rb)rslot.append(rb)}
    }
    stats();again.hidden=false;again.focus({preventScroll:true});
  }
  function minimax(bb,p,d){
    const w=winner(bb);if(w)return{s:w.p==='O'?10-d:d-10};
    if(bb.every(Boolean))return{s:0};
    let bestM={s:p==='O'?-1e9:1e9,i:-1};
    for(let k=0;k<9;k++){if(bb[k])continue;bb[k]=p;const r=minimax(bb,p==='O'?'X':'O',d+1);bb[k]=null;if(p==='O'?r.s>bestM.s:r.s<bestM.s)bestM={s:r.s,i:k}}
    return bestM;
  }
  function cpu(){
    if(over)return;
    const free=b.map((v,k)=>v?-1:k).filter(k=>k>=0);
    const i=(diff==='facil'&&Math.random()<.7)?free[Math.floor(Math.random()*free.length)]:minimax(b,'O',0).i;
    play(i);if(!over)cells[sel].focus({preventScroll:true});
  }
  cells.forEach((c,i)=>c.addEventListener('click',()=>{if(mode==='cpu'&&turn==='O')return;sel=i;play(i)}));
  again.addEventListener('click',newGame);
  for(const s of segs)for(const x of s.children)x.addEventListener('click',()=>{
    if(s.dataset.g==='mode'){if(mode===x.dataset.v)return;mode=x.dataset.v;sc={X:0,O:0,E:0}}else{if(diff===x.dataset.v)return;diff=x.dataset.v}
    streak=0;
    api.sfx('select');starter='X';syncOpts();stats();newGame();
  });
  syncOpts();stats();newGame();
  return{
    onKey(k){
      if(k==='a'||k==='start'){if(over)newGame();else if(!(mode==='cpu'&&turn==='O'))play(sel);return}
      const r=Math.floor(sel/3),c=sel%3;
      if(k==='up'&&r>0)sel-=3;if(k==='down'&&r<2)sel+=3;if(k==='left'&&c>0)sel--;if(k==='right'&&c<2)sel++;
      cells[sel].focus({preventScroll:true});api.sfx('move');
    },
    destroy(){clearTimeout(timer)}
  };
};
}
