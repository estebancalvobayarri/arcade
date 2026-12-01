'use strict';
/* Ciempiés: un ciempiés baja serpenteando entre setas. Cada segmento sigue las mismas reglas (avanza,
   y al chocar con el borde o una seta baja una fila y da la vuelta), así que al disparar a uno del medio
   se parte en dos y el trozo de detrás pasa a tener cabeza propia. Los segmentos abatidos dejan una seta. */
{
RC.make['ciempies']=function(api){
  const C=RC.C,text=RC.text,clamp=RC.clamp;
  const CS=8,COLS=30,ROWS=32,W=COLS*CS,H=ROWS*CS,ZONE=ROWS-7,LEN=11;
  const cv=api.canvas(W,H,400),cx=cv.cx;
  let touching=false,shrooms,segs,player,shot,spider,score,lives,wave,tick,tickMs,deadT,booms,extra,spiderT;
  const sk=(c,r)=>r*COLS+c;
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Oleada'),wave],[T('Récord'),api.best()]])}
  function newCentipede(){
    segs=[];const len=Math.max(6,LEN-Math.floor((wave-1)/2)),col=Math.floor(Math.random()*(COLS-len));
    for(let i=0;i<len;i++)segs.push({c:col+len-1-i,r:0,dir:1,vd:1,pc:col+len-1-i,pr:0});
    // a partir de la 2.ª oleada entran además cabezas sueltas por los lados
    for(let k=0;k<Math.min(4,wave-1);k++){const d=Math.random()<.5?1:-1;segs.push({c:d>0?0:COLS-1,r:Math.floor(Math.random()*4),dir:d,vd:1,pc:0,pr:0})}
    for(const s of segs){s.pc=s.c;s.pr=s.r}
    tickMs=Math.max(45,110-wave*7);
  }
  function reset(){
    shrooms=new Map();
    for(let n=0;n<48;n++){const c=Math.floor(Math.random()*COLS),r=1+Math.floor(Math.random()*(ROWS-6));shrooms.set(sk(c,r),4)}
    player={x:W/2,y:(ROWS-2)*CS};shot=null;spider=null;spiderT=6;score=0;lives=3;wave=1;tick=0;deadT=0;booms=[];extra=12000;
    newCentipede();stats();
  }
  const blocked=(c,r)=>c<0||c>=COLS||shrooms.has(sk(c,r));
  function moveSeg(s){
    s.pc=s.c;s.pr=s.r;
    const nc=s.c+s.dir;
    if(blocked(nc,s.r)){
      let nr=s.r+s.vd;
      if(nr>=ROWS){s.vd=-1;nr=s.r-1}
      else if(s.vd<0&&nr<ZONE){s.vd=1;nr=s.r+1}
      s.r=nr;s.dir=-s.dir;
    }else s.c=nc;
  }
  function addScore(n){score+=n;if(score>=extra){extra+=12000;lives++;api.sfx('point')}stats()}
  function hitShroom(k){const h=shrooms.get(k)-1;if(h<=0){shrooms.delete(k);addScore(1)}else shrooms.set(k,h);api.sfx('brick')}
  function die(){
    deadT=1.4;lives--;stats();api.sfx('die');booms.push({x:player.x,y:player.y,t:0,col:C.ph});shot=null;
    // las setas dañadas se reparan (5 puntos cada una) y el ciempiés vuelve a empezar desde arriba
    for(const [k,h] of shrooms)if(h<4){shrooms.set(k,4);score+=5}
    spider=null;spiderT=5;
  }
  function step(dt){
    const s=dt/1000;
    for(const b of booms)b.t+=s;booms=booms.filter(b=>b.t<.4);
    if(deadT>0){
      deadT-=s;
      if(deadT<=0){
        if(lives<=0){const r=api.submit(score);api.online(score);return flow.over(T('Fin de partida'),[T('Puntos: {0} · oleada {1}',score,wave),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])}
        newCentipede();player.x=W/2;player.y=(ROWS-2)*CS;stats();
      }
      return;
    }
    // jugador: libre dentro de la zona de abajo, sin atravesar setas
    const dx=(api.down('right')?1:0)-(api.down('left')?1:0),dy=(api.down('down')?1:0)-(api.down('up')?1:0);
    const sp=110*s,nx=clamp(player.x+dx*sp,CS/2,W-CS/2),ny=clamp(player.y+dy*sp,ZONE*CS+CS/2,H-CS/2);
    const free=(x,y)=>!shrooms.has(sk(Math.floor(x/CS),Math.floor(y/CS)));
    if(free(nx,player.y))player.x=nx;if(free(player.x,ny))player.y=ny;
    // en el móvil: la nave va hacia el dedo y dispara mientras se toca
    if(touching&&player.tx!=null){
      const tx=clamp(player.x+clamp(player.tx-player.x,-140*s,140*s),CS/2,W-CS/2),ty=clamp(player.y+clamp(player.ty-player.y,-140*s,140*s),ZONE*CS+CS/2,H-CS/2);
      if(free(tx,player.y))player.x=tx;if(free(player.x,ty))player.y=ty;
    }
    if(!shot&&(api.down('a')||touching)){shot={x:player.x,y:player.y-5};api.sfx('shoot')}
    if(shot){
      for(let k=0;k<4&&shot;k++){
        shot.y-=420*s/4;
        if(shot.y<0){shot=null;break}
        const c=Math.floor(shot.x/CS),r=Math.floor(shot.y/CS),key=sk(c,r);
        if(shrooms.has(key)){hitShroom(key);shot=null;break}
        const i=segs.findIndex(g=>g.c===c&&g.r===r);
        if(i>=0){
          const g=segs[i],head=isHead(g);segs.splice(i,1);
          addScore(head?100:10);shrooms.set(sk(g.c,g.r),4);booms.push({x:g.c*CS+4,y:g.r*CS+4,t:0,col:C.amb});api.sfx('boom');
          shot=null;break;
        }
        if(spider&&Math.abs(shot.x-spider.x)<7&&Math.abs(shot.y-spider.y)<5){
          const d=Math.abs(player.y-spider.y),pts=d<16?900:d<40?600:300;addScore(pts);
          booms.push({x:spider.x,y:spider.y,t:0,col:C.pink});spider=null;spiderT=4+Math.random()*4;api.sfx('point');shot=null;break;
        }
      }
    }
    // ciempiés: avanza a pasos de casilla
    tick+=dt;
    while(tick>=tickMs){tick-=tickMs;for(const g of segs)moveSeg(g)}
    if(!segs.length){wave++;addScore(0);api.sfx('line');newCentipede();stats()}
    // araña: cruza la zona del jugador en zigzag y se come setas
    if(!spider){spiderT-=s;if(spiderT<=0){const l=Math.random()<.5;spider={x:l?-8:W+8,y:ZONE*CS+10,vx:(l?1:-1)*(45+wave*4),vy:60}}}
    else{
      spider.x+=spider.vx*s;spider.y+=spider.vy*s;
      if(spider.y<ZONE*CS+4||spider.y>H-6){spider.vy=-spider.vy;spider.y=clamp(spider.y,ZONE*CS+4,H-6)}
      if(Math.random()<s*1.5)spider.vy=-spider.vy;
      const key=sk(Math.floor(spider.x/CS),Math.floor(spider.y/CS));if(shrooms.has(key)&&Math.random()<.02)shrooms.delete(key);
      if(spider.x<-12||spider.x>W+12){spider=null;spiderT=3+Math.random()*5}
    }
    const fr=tick/tickMs;
    const px=g=>(g.pc+(g.c-g.pc)*fr)*CS+4,py=g=>(g.pr+(g.r-g.pr)*fr)*CS+4;
    if(segs.some(g=>Math.abs(px(g)-player.x)<6&&Math.abs(py(g)-player.y)<6)||(spider&&Math.abs(spider.x-player.x)<8&&Math.abs(spider.y-player.y)<6))die();
  }
  function isHead(g){return!segs.some(o=>o!==g&&o.r===g.r&&o.c===g.c+g.dir&&o.dir===g.dir)}
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    if(!shrooms)return;
    cx.fillStyle=C.dim;cx.fillRect(0,ZONE*CS,W,1);
    for(const [k,h] of shrooms){
      const x=(k%COLS)*CS,y=((k/COLS)|0)*CS;
      cx.fillStyle=h>2?C.ph2:C.dim;cx.fillRect(x+1,y+1,6,3);cx.fillRect(x,y+2,8,2);
      cx.fillStyle=C.ph;cx.fillRect(x+3,y+4,2,3);
      if(h<4){cx.fillStyle=C.bg;cx.fillRect(x,y,8,4-h)}
    }
    const fr=deadT>0?1:tick/tickMs;
    for(const g of segs){
      const x=(g.pc+(g.c-g.pc)*fr)*CS,y=(g.pr+(g.r-g.pr)*fr)*CS,head=isHead(g);
      cx.fillStyle=head?C.amb:C.pink;cx.fillRect(x+1,y+1,6,6);
      cx.fillStyle=C.bg;
      if(head){cx.fillRect(x+(g.dir>0?5:1),y+2,1,1);cx.fillRect(x+(g.dir>0?5:1),y+5,1,1)}
      else cx.fillRect(x+3,y+3,2,2);
      cx.fillStyle=head?C.amb:C.pink;cx.fillRect(x+2,y,1,1);cx.fillRect(x+5,y,1,1);cx.fillRect(x+2,y+7,1,1);cx.fillRect(x+5,y+7,1,1);
    }
    if(spider){
      const x=spider.x,y=spider.y,leg=Math.floor(performance.now()/120)%2;
      cx.fillStyle=C.vio;cx.fillRect(x-3,y-2,6,4);
      for(const d of [-1,1]){cx.fillRect(x+d*4,y-3+leg,2,1);cx.fillRect(x+d*6,y-4+leg,1,2);cx.fillRect(x+d*4,y+2-leg,2,1);cx.fillRect(x+d*6,y+2-leg,1,2)}
      cx.fillStyle=C.bg;cx.fillRect(x-2,y-1,1,1);cx.fillRect(x+1,y-1,1,1);
    }
    if(deadT<=0){
      const x=Math.round(player.x),y=Math.round(player.y);
      cx.fillStyle=C.white;cx.fillRect(x-1,y-4,2,3);cx.fillStyle=C.ph;cx.fillRect(x-3,y-1,6,4);cx.fillRect(x-1,y-3,2,2);
    }
    if(shot){cx.fillStyle=C.white;cx.fillRect(shot.x-.5,shot.y-3,1,4)}
    for(const b of booms){cx.fillStyle=b.col;const r=2+b.t*16;cx.globalAlpha=1-b.t/.4;for(let k=0;k<8;k++){const a=k*Math.PI/4;cx.fillRect(b.x+Math.cos(a)*r-1,b.y+Math.sin(a)*r-1,2,2)}cx.globalAlpha=1}
    if(flow.state==='play'&&wave>1&&tick<300&&segs.every(g=>g.r<2))text(cx,T('OLEADA {0}',wave),W/2,H/2,8,C.amb);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Ciempiés'),lines:[T('Dispara al ciempiés antes de que llegue abajo. Si le das en medio, se parte en dos. Cuidado con la araña.'),T('Cruceta, WASD o flechas: moverte · A (mantener): disparar. En el móvil, arrastra el dedo por la zona de abajo para moverte y disparar.')],reset,step,render});
  // en el móvil: arrastrar mueve la nave hacia el dedo y dispara mientras se toca
  const follow=e=>{const p=cv.local(e);player.tx=p.x;player.ty=p.y};
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();touching=true;follow(e)});
  cv.pit.addEventListener('pointermove',e=>{if(touching)follow(e)});
  const stop=()=>{touching=false;if(player)player.tx=null};
  cv.pit.addEventListener('pointerup',stop);cv.pit.addEventListener('pointercancel',stop);cv.pit.addEventListener('pointerleave',stop);
  flow.intro();
  return{onKey(k){flow.key(k)}};
};
}
