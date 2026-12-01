'use strict';
/* Motos de luz: dos motos avanzan sin parar dejando una estela que no se borra. Pierde quien choque
   contra un muro o contra cualquier estela. Contra la máquina, cada ronda ganada suma a la racha. */
{
RC.make['motos']=function(api){
  const C=RC.C,text=RC.text;
  const CS=5,GW=64,GH=48,W=GW*CS,H=GH*CS;
  const DIRS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const SKINS=[{name:T('J1'),trail:C.ph2,head:C.white},{name:T('J2'),trail:C.amb,head:C.white}];
  const cv=api.canvas(W,H,600),cx=cv.cx;
  let grid,bikes,acc,stepMs,players=1,lastMode=0,wins=[0,0],streak=0,crashT=0,result=null,ticks;
  const free=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&!grid[y*GW+x];
  function bike(x,y,d,skin,cpu){return{x,y,dir:d,queue:[],skin,cpu,dead:false}}
  function reset(mode){
    if(mode!==lastMode){lastMode=mode;players=mode;wins=[0,0];streak=0}
    grid=new Uint8Array(GW*GH);
    bikes=[bike(12,GH/2,DIRS.right,0,false),bike(GW-13,GH/2-1,DIRS.left,1,players===1)];
    for(const b of bikes)grid[b.y*GW+b.x]=b.skin+1;
    acc=0;ticks=0;stepMs=Math.max(42,70-streak*2);crashT=0;result=null;stats();
  }
  function stats(){
    if(players===1)api.setStats([[T('Racha'),streak],[T('Récord'),api.best()]]);
    else api.setStats([[T('J1'),wins[0]],[T('J2'),wins[1]]]);
  }
  function steer(b,k){
    const d=DIRS[k],last=b.queue.length?b.queue[b.queue.length-1]:b.dir;
    if(!d||d===last||(d.x===-last.x&&d.y===-last.y))return;
    if(b.queue.length<2)b.queue.push(d);
  }
  // Casillas libres alcanzables desde (x,y), con tope para que sea barato.
  function room(x,y,cap){
    if(!free(x,y))return 0;
    const seen=new Uint8Array(GW*GH),st=[y*GW+x];seen[y*GW+x]=1;let n=0;
    while(st.length&&n<cap){
      const i=st.pop(),cx0=i%GW,cy0=(i/GW)|0;n++;
      for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx0+d[0],ny=cy0+d[1],j=ny*GW+nx;if(free(nx,ny)&&!seen[j]){seen[j]=1;st.push(j)}}
    }
    return n;
  }
  // La máquina: sigue recto si hay sitio y, si no (o de vez en cuando), gira hacia donde quede más espacio.
  function think(b){
    const opts=Object.values(DIRS).filter(d=>!(d.x===-b.dir.x&&d.y===-b.dir.y));
    const ahead=free(b.x+b.dir.x,b.y+b.dir.y)&&free(b.x+b.dir.x*2,b.y+b.dir.y*2);
    if(ahead&&Math.random()>.04)return;
    let best=null,bs=-1;
    for(const d of opts){
      const s=room(b.x+d.x,b.y+d.y,400)+(d===b.dir?3:0)+Math.random()*2;
      if(s>bs){bs=s;best=d}
    }
    if(best)b.dir=best;
  }
  function tick(){
    ticks++;
    for(const b of bikes){if(b.queue.length)b.dir=b.queue.shift();if(b.cpu)think(b)}
    const next=bikes.map(b=>({x:b.x+b.dir.x,y:b.y+b.dir.y}));
    bikes.forEach((b,i)=>{b.dead=!free(next[i].x,next[i].y)});
    if(next[0].x===next[1].x&&next[0].y===next[1].y)bikes[0].dead=bikes[1].dead=true;
    if(bikes.some(b=>b.dead))return crash();
    bikes.forEach((b,i)=>{b.x=next[i].x;b.y=next[i].y;grid[b.y*GW+b.x]=b.skin+1});
    if(ticks%60===0)stepMs=Math.max(38,stepMs-2);
  }
  function crash(){
    api.sfx('boom');crashT=.9;
    const d0=bikes[0].dead,d1=bikes[1].dead;
    result=d0&&d1?-1:d0?1:0;
  }
  function finish(){
    const r=result;
    if(players===1){
      if(r===0){streak++;api.submit(streak);api.sfx('win');stats();return f.over(T('¡Ronda ganada!'),[T('Racha: {0}',streak),T('La máquina va un poco más rápido en cada ronda.')])}
      const lost=streak;streak=0;stats();api.sfx('lose');
      if(lost)api.online(lost);
      return f.over(r===-1?T('¡Choque frontal!'):T('Te has estrellado'),[lost?T('Tu racha: {0}',lost):T('La máquina gana esta ronda.'),T('Récord: {0}',api.best())]);
    }
    if(r===-1){api.sfx('draw');return f.over(T('¡Empate!'),[T('Las dos motos se han estrellado a la vez.'),T('Rondas: J1 {0} – {1} J2',wins[0],wins[1])])}
    wins[r]++;stats();api.sfx('win');
    f.over(T('¡Gana {0}!',SKINS[r].name),[T('{0} se ha estrellado.',SKINS[1-r].name),T('Rondas: J1 {0} – {1} J2',wins[0],wins[1])]);
  }
  function step(dt){
    if(crashT>0){crashT-=dt/1000;if(crashT<=0)finish();return}
    acc+=dt;
    while(acc>=stepMs&&result===null){acc-=stepMs;tick();if(crashT>0)break}
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    cx.fillStyle=C.dim;
    for(let x=0;x<=GW;x+=8)cx.fillRect(x*CS,0,1,H);
    for(let y=0;y<=GH;y+=8)cx.fillRect(0,y*CS,W,1);
    for(let i=0;i<grid.length;i++){
      const v=grid[i];if(!v)continue;
      cx.fillStyle=SKINS[v-1].trail;cx.fillRect((i%GW)*CS+.5,((i/GW)|0)*CS+.5,CS-1,CS-1);
    }
    for(const b of bikes){
      const k=SKINS[b.skin],blink=b.dead&&Math.floor(crashT*10)%2;
      cx.shadowBlur=6;cx.shadowColor=k.trail;
      cx.fillStyle=b.dead?(blink?C.white:C.red):k.head;cx.fillRect(b.x*CS-1,b.y*CS-1,CS+2,CS+2);
      cx.shadowBlur=0;
    }
    if(f&&f.state==='play'&&ticks<12)text(cx,T('¡YA!'),W/2,H/2-30,10,C.amb);
  }
  cv.draw=render;
  const f=api.flow({
    title:T('Motos de luz'),
    lines:[T('Tu moto deja una estela que no se borra. No choques con los muros ni con ninguna estela.'),T('A dobles: J1 (verde) con WASD o la cruceta, J2 (ámbar) con las flechas. En el móvil, desliza en tu mitad.')],
    modes:[[T('1 jugador'),1],[T('2 jugadores'),2]],reset,step,render
  });
  // en el móvil: deslizar en la mitad propia del tablero
  let t0=null;
  cv.pit.addEventListener('touchstart',e=>{const t=e.touches[0];t0={x:t.clientX,y:t.clientY}},{passive:true});
  cv.pit.addEventListener('touchend',e=>{
    if(!t0)return;
    const t=e.changedTouches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y,r=cv.pit.getBoundingClientRect();
    const p=t0.x<r.left+r.width/2?1:2;t0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
    onKey(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'),p);
  });
  function onKey(k,p){
    if(f.key(k))return;
    if(!DIRS[k]||crashT>0)return;
    steer(bikes[players===2&&p===2?1:0],k);
  }
  f.intro();
  return{onKey};
};
}
