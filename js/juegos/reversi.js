'use strict';
/* Reversi: tablero 8×8; cada ficha que encierra una línea de fichas rivales les da la vuelta.
   Si un jugador no puede mover, pasa. A dos jugadores o contra una IA minimax con poda alfa-beta. */
{
RC.make['reversi']=function(api){
  const C=RC.C,N=8,CS=28,M=4,W=N*CS+M*2,DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  // Valor posicional de cada casilla: esquinas muy buenas, sus vecinas peligrosas.
  const WT=[100,-20,10,5,5,10,-20,100,-20,-50,-2,-2,-2,-2,-50,-20,10,-2,1,1,1,1,-2,10,5,-2,1,0,0,1,-2,5,5,-2,1,0,0,1,-2,5,10,-2,1,1,1,1,-2,10,-20,-50,-2,-2,-2,-2,-50,-20,100,-20,10,5,5,10,-20,100];
  let mode='cpu',diff='normal',streak=0,b,turn,over,starter=1,sc={1:0,2:0,E:0},sel=19,timer=0,last=-1,flipped=[],flipT=0,raf=0;
  api.stage.innerHTML=`<div class="ttt"><div class="opts"><div class="seg" data-g="mode"><button data-v="cpu">${T('1 jugador')}</button><button data-v="2p">${T('2 jugadores')}</button></div><div class="seg" data-g="diff"><button data-v="facil">${T('Fácil')}</button><button data-v="normal">${T('Normal')}</button><button data-v="dificil">${T('Difícil')}</button></div></div><p class="msg" aria-live="polite"></p><div class="rslot"></div><button class="btn again" hidden>${T('Otra partida')}</button></div>`;
  api.stage.querySelector('.ttt').append(api.shareButton());
  const ttt=api.stage.querySelector('.ttt'),msg=api.stage.querySelector('.msg'),rslot=api.stage.querySelector('.rslot'),again=api.stage.querySelector('.again'),segs=[...api.stage.querySelectorAll('.seg')];
  const cv=api.canvas(W,W,420),cx=cv.cx;
  ttt.insertBefore(cv.pit,msg);
  const names=()=>mode==='cpu'?{1:T('Tú'),2:'CPU'}:{1:T('J1'),2:T('J2')};
  const cpuTurn=()=>mode==='cpu'&&turn===2;

  function flipsFor(bd,i,p){
    if(bd[i])return[];
    const r0=(i/N)|0,c0=i%N,o=3-p,out=[];
    for(const [dr,dc] of DIRS){
      const line=[];let r=r0+dr,c=c0+dc;
      while(r>=0&&r<N&&c>=0&&c<N&&bd[r*N+c]===o){line.push(r*N+c);r+=dr;c+=dc}
      if(line.length&&r>=0&&r<N&&c>=0&&c<N&&bd[r*N+c]===p)out.push(...line);
    }
    return out;
  }
  function moves(bd,p){const m=[];for(let i=0;i<N*N;i++)if(!bd[i]&&flipsFor(bd,i,p).length)m.push(i);return m}
  const count=(bd,p)=>bd.reduce((n,v)=>n+(v===p),0);
  function evaluate(bd,p){
    const o=3-p;let s=0;
    for(let i=0;i<N*N;i++)if(bd[i]===p)s+=WT[i];else if(bd[i]===o)s-=WT[i];
    return s+(moves(bd,p).length-moves(bd,o).length)*4;
  }
  function negamax(bd,depth,al,be,p,passed){
    const ms=moves(bd,p);
    if(!ms.length){
      if(passed||!moves(bd,3-p).length){const d=count(bd,p)-count(bd,3-p);return{v:d>0?10000+d:d<0?-10000+d:0,i:-1}}
      return{v:-negamax(bd,depth,-be,-al,3-p,true).v,i:-1};
    }
    if(depth===0)return{v:evaluate(bd,p),i:-1};
    ms.sort((a,c)=>WT[c]-WT[a]);
    let best=-Infinity,bi=ms[0];
    for(const i of ms){
      const fl=flipsFor(bd,i,p);bd[i]=p;for(const j of fl)bd[j]=p;
      const v=-negamax(bd,depth-1,-be,-al,3-p,false).v;
      bd[i]=0;for(const j of fl)bd[j]=3-p;
      if(v>best){best=v;bi=i}
      if(v>al)al=v;
      if(al>=be)break;
    }
    return{v:best,i:bi};
  }
  function cpu(){
    if(over||!cpuTurn())return;
    const ms=moves(b,2);let i;
    if(diff==='facil')i=Math.random()<.5?ms[Math.floor(Math.random()*ms.length)]:ms.reduce((a,c)=>flipsFor(b,c,2).length>flipsFor(b,a,2).length?c:a);
    else i=negamax(b.slice(),diff==='normal'?2:4,-Infinity,Infinity,2,false).i;
    play(i);
  }
  function syncOpts(){for(const s of segs){const v=s.dataset.g==='mode'?mode:diff;for(const x of s.children)x.setAttribute('aria-pressed',x.dataset.v===v)}segs[1].style.visibility=mode==='cpu'?'visible':'hidden'}
  function stats(){const n=names();api.setStats([[n[1],count(b,1)],[n[2],count(b,2)]].concat(mode==='cpu'?[[T('Racha'),streak],[T('Récord'),api.best()]]:[[T('Partidas'),`${sc[1]}–${sc[2]}`]]))}
  function say(t){msg.textContent=t||(cpuTurn()?T('La máquina piensa…'):mode==='cpu'?T('Tu turno (verde)'):T('Turno de {0} ({1})',names()[turn],turn===1?T('verde'):T('ámbar')))}
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,W);
    cx.fillStyle=C.dim;
    for(let k=0;k<=N;k++){cx.fillRect(M+k*CS-.5,M,1,N*CS);cx.fillRect(M,M+k*CS-.5,N*CS,1)}
    for(const [r,c] of [[2,2],[2,6],[6,2],[6,6]])cx.fillRect(M+c*CS-2,M+r*CS-2,4,4);
    const hint=!over&&!cpuTurn()?moves(b,turn):[];
    const t=Math.min(1,flipT);
    for(let i=0;i<N*N;i++){
      const x=M+(i%N)*CS+CS/2,y=M+((i/N)|0)*CS+CS/2;
      if(b[i]){
        // las fichas que se dan la vuelta se estrechan y vuelven a abrirse con el nuevo color
        let sx=1,col=b[i];
        if(t<1&&flipped.includes(i)){sx=Math.abs(1-2*t);if(t<.5)col=3-col}
        cx.fillStyle=col===1?C.ph:C.amb;cx.shadowBlur=6;cx.shadowColor=cx.fillStyle;
        cx.beginPath();cx.ellipse(x,y,CS*.38*Math.max(.08,sx),CS*.38,0,0,Math.PI*2);cx.fill();cx.shadowBlur=0;
        if(i===last){cx.fillStyle=C.bg;cx.fillRect(x-1.5,y-1.5,3,3)}
      }else if(hint.includes(i)){cx.fillStyle=turn===1?C.ph2:C.amb;cx.globalAlpha=.5;cx.fillRect(x-2,y-2,4,4);cx.globalAlpha=1}
    }
    if(!over&&!cpuTurn()){
      const x=M+(sel%N)*CS,y=M+((sel/N)|0)*CS;
      cx.strokeStyle=turn===1?C.ph:C.amb;cx.lineWidth=2;cx.strokeRect(x+2,y+2,CS-4,CS-4);
    }
  }
  cv.draw=render;
  function animate(){
    cancelAnimationFrame(raf);flipT=0;const t0=performance.now();
    const fr=now=>{flipT=(now-t0)/260;render();if(flipT<1)raf=requestAnimationFrame(fr)};
    raf=requestAnimationFrame(fr);
  }
  function newGame(){
    clearTimeout(timer);rslot.textContent='';
    b=new Array(N*N).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;
    over=false;last=-1;flipped=[];flipT=1;turn=starter;starter=3-starter;again.hidden=true;
    stats();say();render();
    if(cpuTurn())timer=setTimeout(cpu,500);
  }
  function end(){
    over=true;api.played();const a=count(b,1),z=count(b,2),n=names();
    if(a===z){sc.E++;say(T('Empate a {0}.',a));api.sfx('draw')}
    else{
      const w=a>z?1:2;sc[w]++;
      if(mode==='cpu'&&w===1){streak++;api.submit(streak);say(T('¡Has ganado {0} a {1}! Racha: {2}',a,z,streak));api.sfx('win')}
      else if(mode==='cpu'){const lost=streak;streak=0;say(T('Gana la máquina {0} a {1}.',z,a)+(lost?T(' Tu racha: {0}.',lost):''));api.sfx('lose');const rb=api.recordBox(lost,diff);if(rb)rslot.append(rb)}
      else{say(T('¡Gana {0} {1} a {2}!',n[w],Math.max(a,z),Math.min(a,z)));api.sfx('win')}
    }
    stats();render();again.hidden=false;again.focus({preventScroll:true});
  }
  function play(i){
    if(over||i<0)return;
    const fl=flipsFor(b,i,turn);if(!fl.length){api.sfx('wall');return}
    b[i]=turn;for(const j of fl)b[j]=turn;last=i;flipped=fl;
    api.sfx(cpuTurn()?'cpu':'place');
    turn=3-turn;
    if(!moves(b,turn).length){
      if(!moves(b,3-turn).length){animate();return end()}
      const who=names()[turn];turn=3-turn;
      stats();animate();say(T('{0} no puede mover y pasa. ',who)+(cpuTurn()?T('La máquina vuelve a mover…'):T('Vuelve a mover {0}.',names()[turn])));
    }else{stats();animate();say()}
    if(cpuTurn())timer=setTimeout(cpu,650);
  }
  cv.pit.addEventListener('pointerdown',e=>{
    e.preventDefault();if(over||cpuTurn())return;
    const p=cv.local(e),c=Math.floor((p.x-M)/CS),r=Math.floor((p.y-M)/CS);
    if(c<0||r<0||c>=N||r>=N)return;
    sel=r*N+c;play(sel);render();
  });
  again.addEventListener('click',newGame);
  for(const s of segs)for(const x of s.children)x.addEventListener('click',()=>{
    if(s.dataset.g==='mode'){if(mode===x.dataset.v)return;mode=x.dataset.v;sc={1:0,2:0,E:0}}else{if(diff===x.dataset.v)return;diff=x.dataset.v}
    streak=0;api.sfx('select');starter=1;syncOpts();newGame();
  });
  syncOpts();newGame();
  return{
    onKey(k){
      if(k==='a'||k==='start'){if(over)newGame();else if(!cpuTurn())play(sel);return}
      if(over||cpuTurn())return;
      const r=(sel/N)|0,c=sel%N;
      if(k==='left')sel=r*N+(c+N-1)%N;else if(k==='right')sel=r*N+(c+1)%N;
      else if(k==='up')sel=((r+N-1)%N)*N+c;else if(k==='down')sel=((r+1)%N)*N+c;else return;
      api.sfx('move');render();
    },
    destroy(){clearTimeout(timer);cancelAnimationFrame(raf)}
  };
};
}
