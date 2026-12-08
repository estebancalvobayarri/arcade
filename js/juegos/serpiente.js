'use strict';
{
const makeLoop=RC.makeLoop;
/* ================= JUEGO 2: SERPIENTE ================= */
RC.make['serpiente']=function(api){
  const N=20,DIRS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const SKINS=[{name:T('J1'),head:'#8ef5a0',body:'#4fbf6a',core:'#3a9452'},{name:T('J2'),head:'#ffe09a',body:'#e0a53a',core:'#a8761c'}];
  api.stage.innerHTML=`<div class="pit"><canvas role="img" aria-label="${T('Tablero de la serpiente')}"></canvas></div>`;
  const pit=api.stage.querySelector('.pit'),cv=pit.querySelector('canvas'),cx=cv.getContext('2d');
  let snakes=[],food=null,step,acc,lvl,state='ready',players=1,wins=[0,0],dead=null;
  const rec=()=>Number(api.store.get('rec:serpiente',0))||0;
  function mk(x,y,d,skin){return{body:[0,1,2].map(i=>({x:x-d.x*i,y:y-d.y*i})),dir:d,queue:[],score:0,skin}}
  function reset(){
    snakes=players===1?[mk(9,10,DIRS.right,0)]:[mk(5,6,DIRS.right,0),mk(14,13,DIRS.left,1)];
    step=150;acc=0;lvl=1;dead=null;place();stats();
  }
  function place(){
    const free=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!snakes.some(s=>s.body.some(c=>c.x===x&&c.y===y)))free.push({x,y});
    food=free[Math.floor(Math.random()*free.length)]||null;
  }
  function stats(){
    if(players===1)api.setStats([[T('Puntos'),snakes[0].score],[T('Récord'),rec()],[T('Nivel'),lvl]]);
    else api.setStats([[T('J1'),snakes[0].score],[T('J2'),snakes[1].score],[T('Rondas'),`${wins[0]}–${wins[1]}`]]);
  }
  function steer(s,k){
    const d=DIRS[k],last=s.queue.length?s.queue[s.queue.length-1]:s.dir;
    if(!d||(d.x===-last.x&&d.y===-last.y)||d===last)return;
    if(s.queue.length<3)s.queue.push(d);
  }
  function tick(){
    for(const s of snakes){
      if(s.queue.length)s.dir=s.queue.shift();
      s.next={x:s.body[0].x+s.dir.x,y:s.body[0].y+s.dir.y};
      s.eat=!!food&&s.next.x===food.x&&s.next.y===food.y;
    }
    // la cola se mueve a la vez que la cabeza, salvo si la serpiente come
    const bodies=snakes.map(s=>s.eat?s.body:s.body.slice(0,-1));
    const hits=p=>bodies.some(b=>b.some(c=>c.x===p.x&&c.y===p.y));
    const d=snakes.map(s=>{const h=s.next;return h.x<0||h.y<0||h.x>=N||h.y>=N||hits(h)||snakes.some(o=>o!==s&&o.next.x===h.x&&o.next.y===h.y)});
    if(d.some(Boolean))return finish(d);
    let ate=false;
    for(const s of snakes){s.body.unshift(s.next);if(s.eat){s.score++;ate=true}else s.body.pop()}
    if(ate){api.sfx('eat');step=Math.max(65,step-4);lvl=1+Math.floor(Math.max(...snakes.map(s=>s.score))/5);place();stats()}
  }
  const overBtns=()=>[[T('Otra vez'),start],[T('Cambiar modo'),intro],[T('Menú'),api.back]];
  function finish(d){
    state='over';dead=d;api.played();loop.stop();api.sfx('die');draw();
    if(players===1){
      const s=snakes[0].score,r=rec(),nr=s>r;if(nr)api.store.set('rec:serpiente',s);api.online(s);
      stats();api.overlay(T('Fin de partida'),[T('Puntos: {0}',s),nr?T('¡Nuevo récord!'):T('Récord: {0}',r)],overBtns());return;
    }
    let title,line;
    if(d[0]&&d[1]){title=T('¡Empate!');line=T('Las dos serpientes se han estrellado a la vez.')}
    else{const w=d[0]?1:0;wins[w]++;title=T('¡Gana {0}!',SKINS[w].name);line=T('{0} se ha estrellado.',SKINS[1-w].name)}
    stats();
    api.overlay(title,[line,T('Fruta: J1 {0} · J2 {1}',snakes[0].score,snakes[1].score),T('Rondas: J1 {0} – {1} J2',wins[0],wins[1])],overBtns());
  }
  function start(){reset();state='play';api.hideOverlay();loop.start()}
  function choose(n){if(n!==players){players=n;wins=[0,0]}start()}
  function intro(){
    state='ready';reset();draw();
    api.overlay(T('Serpiente'),[T('Come fruta para crecer. No choques con los muros ni con ninguna serpiente.'),T('A dobles: J1 (verde) con WASD o la cruceta, J2 (ámbar) con las flechas. Gana quien sobreviva.')],[[T('1 jugador'),()=>choose(1)],[T('2 jugadores'),()=>choose(2)]]);
  }
  function pause(){state='pause';loop.stop();api.sfx('pause');api.overlay(T('Pausa'),[T('Pulsa A o Espacio para seguir.')],[[T('Seguir'),resume],[T('Menú'),api.back]])}
  function resume(){api.hideOverlay();state='play';acc=0;loop.start()}
  function draw(){
    const W=cv.width,c=W/N;if(!W)return;
    cx.fillStyle='#0b1711';cx.fillRect(0,0,W,W);
    cx.fillStyle='#1f3a29';const dot=Math.max(1,c*.1);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)cx.fillRect((x+.5)*c-dot/2,(y+.5)*c-dot/2,dot,dot);
    if(food){
      cx.fillStyle='#ff9a3c';cx.fillRect(food.x*c+c*.18,food.y*c+c*.3,c*.64,c*.58);cx.fillRect(food.x*c+c*.28,food.y*c+c*.22,c*.44,c*.74);
      cx.fillStyle='#8ef5a0';cx.fillRect(food.x*c+c*.5,food.y*c+c*.06,c*.22,c*.16);
    }
    snakes.forEach((s,si)=>{
      const k=SKINS[s.skin],isDead=dead&&dead[si];
      s.body.forEach((p,i)=>{
        cx.fillStyle=i?k.body:(isDead?'#ff5a4a':k.head);cx.fillRect(p.x*c+c*.06,p.y*c+c*.06,c*.88,c*.88);
        if(i){cx.fillStyle=k.core;cx.fillRect(p.x*c+c*.32,p.y*c+c*.32,c*.36,c*.36)}
      });
      const h=s.body[0],mx=h.x*c+c/2,my=h.y*c+c/2,e=c*.18,f=c*.16,sd=c*.2;
      cx.fillStyle='#0b1711';
      for(const sg of[-1,1])cx.fillRect(mx+s.dir.x*f-s.dir.y*sd*sg-e/2,my+s.dir.y*f+s.dir.x*sd*sg-e/2,e,e);
    });
  }
  function size(){const r=pit.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);draw()}
  const loop=makeLoop(dt=>{acc+=dt;while(acc>=step&&state==='play'){acc-=step;tick()}if(state==='play')draw()});
  const ro=new ResizeObserver(size);ro.observe(pit);
  let t0=null;
  pit.addEventListener('touchstart',e=>{const t=e.touches[0];t0={x:t.clientX,y:t.clientY}},{passive:true});
  pit.addEventListener('touchend',e=>{
    if(!t0)return;
    const t=e.changedTouches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y,r=pit.getBoundingClientRect();
    const p=t0.x<r.left+r.width/2?1:2;t0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24){if(state==='pause')resume();return}
    onKey(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'),p);
  });
  const onVis=()=>{if(document.hidden&&state==='play')pause()};
  document.addEventListener('visibilitychange',onVis);
  function onKey(k,p){
    if(state==='play'){
      if(DIRS[k])steer(snakes[players===2&&p===2?1:0],k);
      else if(k==='a'||k==='start'||k==='p')pause();
      return;
    }
    // fuera de partida, la cruceta recorre los botones del cartel y A pulsa el elegido
    const bs=[...api.stage.querySelectorAll('.ov button')];if(!bs.length)return;
    let i=bs.indexOf(document.activeElement);
    if(k==='a'||k==='start'){(bs[i]||bs[0]).click();return}
    i=i<0?0:(i+((k==='up'||k==='left')?-1:1)+bs.length)%bs.length;
    bs[i].focus({preventScroll:true});api.sfx('move');
  }
  intro();size();
  return{onKey,canLeave:()=>state==='ready'||state==='over',destroy(){loop.stop();ro.disconnect();document.removeEventListener('visibilitychange',onVis)}};
};
}
