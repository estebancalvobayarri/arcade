'use strict';
/* Invasores: una formación de alienígenas que se mueve a pasos sincronizados (más rápido cuantos
   menos quedan), disparos del jugador y de los enemigos, escudos que se desgastan y oleadas. */
{
RC.make['invasores']=function(api){
  const C=RC.C,text=RC.text,sprite=RC.sprite,clamp=RC.clamp;
  const W=320,H=240,PX=1.5,COLS=9,ROWS=5,DX=24,DY=17,PY=H-22;
  // Diseños propios de 9×6 píxeles, dos fotogramas cada uno
  const ALIENS=[
    {pts:30,col:C.pink,f:[["...###...",".#######.","##.#.#.##","#########",".#.#.#.#.","#.......#"],["...###...",".#######.","##.#.#.##","#########","#.#.#.#.#",".#.....#."]]},
    {pts:20,col:C.amb,f:[["#.......#",".#.###.#.",".#######.","##.###.##",".#######.","#.#...#.#"],[".#.....#.","#..###..#",".#######.","##.###.##",".#######.",".#.#.#.#."]]},
    {pts:10,col:C.ph,f:[["..#####..",".#######.","##..#..##","#########","#.#...#.#","#.......#"],["..#####..",".#######.","##..#..##","#########",".#.#.#.#.","..#...#.."]]}
  ];
  const ROWTYPE=[0,1,1,2,2];
  const SHIP=["....#....","...###...",".#######.","#########","#########"];
  const SAUCER=["...####...",".########.","##.##.##.#","##########","..#....#.."];
  const BUNKER=["..#####..",".#######.","#########","#########","###...###","##.....##"];
  const cv=api.canvas(W,H,620),cx=cv.cx;
  let ship,shots,bombs,aliens,fx,fy,dir,stepT,frame,bombT,wave,score,lives,blocks,booms,saucer,saucerT,inv,beat,ptr=null,deadT;
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Oleada'),wave],[T('Récord'),api.best()]])}
  function buildWave(){
    aliens=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)aliens.push({r,c,t:ROWTYPE[r],alive:true});
    fx=(W-COLS*DX)/2;fy=28+Math.min(4,wave-1)*8;dir=1;stepT=0;frame=0;bombT=1.5;shots=[];bombs=[];saucer=null;saucerT=12+Math.random()*10;
  }
  function buildBunkers(){
    blocks=[];const bp=3;
    for(let b=0;b<4;b++){const bx=W*(b+1)/5-13;BUNKER.forEach((row,r)=>[...row].forEach((v,c)=>{if(v==='#')blocks.push({x:bx+c*bp,y:H-58+r*bp,s:bp})}))}
  }
  function reset(){ship={x:W/2};wave=1;score=0;lives=3;inv=1;booms=[];beat=0;deadT=0;buildWave();buildBunkers();stats()}
  const alive=()=>aliens.filter(a=>a.alive);
  const apos=a=>({x:fx+a.c*DX,y:fy+a.r*DY,w:9*PX,h:6*PX});
  const hitRect=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
  function fire(){if(flow.state!=='play'||deadT>0||shots.length)return;shots.push({x:ship.x,y:PY-2});api.sfx('shoot')}
  function boom(x,y,col){booms.push({x,y,t:.35,col})}
  function hitBunker(p){const i=blocks.findIndex(b=>p.x>=b.x-1&&p.x<=b.x+b.s+1&&p.y>=b.y&&p.y<=b.y+b.s);if(i<0)return false;blocks.splice(i,1);return true}
  function playerHit(){
    lives--;stats();api.sfx('boom');boom(ship.x,PY,C.ph);deadT=1.2;bombs=[];
    if(lives<=0){const r=api.submit(score);api.online(score);setTimeout(()=>{if(flow.state==='play')flow.over(T('Invasión completada'),[T('Puntos: {0} · oleada {1}',score,wave),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])},700)}
  }
  function step(dt){
    const s=dt/1000;
    booms.forEach(b=>b.t-=s);booms=booms.filter(b=>b.t>0);
    if(lives<=0)return;
    if(deadT>0){deadT-=s;if(deadT<=0){ship.x=W/2;inv=1.5}return}
    inv=Math.max(0,inv-s);
    // jugador
    if(ptr!=null)ship.x+=clamp(ptr-ship.x,-160*s,160*s);
    else ship.x+=((api.down('right')?1:0)-(api.down('left')?1:0))*140*s;
    ship.x=clamp(ship.x,10,W-10);
    if(api.down('a')||api.down('up')||(ptr!=null&&ptrDown))fire();
    // formación: paso a paso, más rápida cuantos menos quedan
    const live=alive(),n=live.length;
    stepT-=s;
    if(stepT<=0){
      stepT=Math.max(.04,.04+.6*n/(ROWS*COLS))*Math.pow(.92,wave-1);
      const minC=Math.min(...live.map(a=>a.c)),maxC=Math.max(...live.map(a=>a.c));
      const nx=fx+dir*4;
      if(nx+minC*DX<4||nx+maxC*DX+9*PX>W-4){fy+=8;dir*=-1}else fx=nx;
      frame^=1;beat=(beat+1)%4;api.sfx([[[98,87,78,73][beat],.06]]);
      for(const a of live){const p=apos(a);for(let i=blocks.length-1;i>=0;i--){const b=blocks[i];if(b.x+b.s>p.x&&b.x<p.x+p.w&&b.y+b.s>p.y&&b.y<p.y+p.h)blocks.splice(i,1)}}
      if(live.some(a=>apos(a).y+6*PX>=PY-4)){lives=1;playerHit();return}
    }
    // bombas enemigas desde el alien más bajo de una columna al azar
    bombT-=s;
    if(bombT<=0&&n){
      bombT=Math.max(.35,1.3-wave*.12)*(0.6+Math.random()*.8);
      const cols=[...new Set(live.map(a=>a.c))],c=cols[Math.floor(Math.random()*cols.length)];
      const low=live.filter(a=>a.c===c).sort((a,b)=>b.r-a.r)[0],p=apos(low);
      bombs.push({x:p.x+p.w/2,y:p.y+p.h,v:85+wave*8,z:0});
    }
    // platillo misterioso
    saucerT-=s;
    if(!saucer&&saucerT<=0){const d=Math.random()<.5?1:-1;saucer={x:d>0?-20:W+20,d};api.sfx('ufo')}
    if(saucer){saucer.x+=saucer.d*55*s;if(saucer.x<-30||saucer.x>W+30){saucer=null;saucerT=15+Math.random()*12}}
    // disparos del jugador
    for(const sh of shots){
      sh.y-=280*s;
      if(sh.y<0){sh.dead=true;continue}
      if(hitBunker(sh)){sh.dead=true;continue}
      const t=live.find(a=>!sh.dead&&hitRect(sh,apos(a)));
      if(t){t.alive=false;sh.dead=true;score+=ALIENS[t.t].pts;const p=apos(t);boom(p.x+p.w/2,p.y+p.h/2,ALIENS[t.t].col);api.sfx('boom');stats();continue}
      if(saucer&&Math.abs(sh.x-saucer.x)<8&&sh.y<20&&sh.y>8){const pts=[50,100,150,300][Math.floor(Math.random()*4)];score+=pts;boom(saucer.x,14,C.red);booms.push({x:saucer.x,y:14,t:1,txt:String(pts)});saucer=null;saucerT=15+Math.random()*12;sh.dead=true;api.sfx('point');stats();continue}
      const bi=bombs.findIndex(b=>Math.abs(b.x-sh.x)<3&&Math.abs(b.y-sh.y)<5);
      if(bi>=0){bombs.splice(bi,1);sh.dead=true}
    }
    shots=shots.filter(x=>!x.dead);
    for(const b of bombs){
      b.y+=b.v*s;b.z+=s;
      if(b.y>H){b.dead=true;continue}
      if(hitBunker(b)){b.dead=true;continue}
      if(!inv&&Math.abs(b.x-ship.x)<7&&b.y>PY&&b.y<PY+8){b.dead=true;playerHit();break}
    }
    bombs=bombs.filter(x=>!x.dead);
    if(!alive().length){wave++;api.sfx('line');buildWave();stats()}
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    for(let i=0;i<40;i++){cx.fillStyle=i%3?'#1f3a29':'#2c5236';cx.fillRect((i*73)%W,(i*41)%(H-60),1,1)}
    for(const a of aliens)if(a.alive){const p=apos(a),k=ALIENS[a.t];sprite(cx,k.f[frame],p.x,p.y,PX,k.col)}
    if(saucer)sprite(cx,SAUCER,saucer.x-10,8,2,C.red);
    cx.fillStyle=C.ph2;for(const b of blocks)cx.fillRect(b.x,b.y,b.s,b.s);
    cx.fillStyle=C.white;for(const sh of shots)cx.fillRect(sh.x-.5,sh.y-4,1.5,5);
    cx.fillStyle=C.amb;for(const b of bombs){const w=Math.floor(b.z*12)%2;cx.fillRect(b.x-1+w,b.y-3,1.5,2);cx.fillRect(b.x-w,b.y-1,1.5,2)}
    if(deadT<=0&&lives>0&&(!inv||Math.floor(inv*10)%2))sprite(cx,SHIP,ship.x-9*PX/2,PY,PX,C.ph);
    for(const b of booms){
      if(b.txt){text(cx,b.txt,b.x,b.y,6,C.red);continue}
      cx.fillStyle=b.col;const r=(0.35-b.t)*30;
      for(let i=0;i<8;i++){const a=i*Math.PI/4;cx.fillRect(b.x+Math.cos(a)*r-1,b.y+Math.sin(a)*r-1,2,2)}
    }
    cx.fillStyle=C.ph2;cx.fillRect(0,H-8,W,1);
    for(let i=0;i<lives-1;i++)sprite(cx,SHIP,8+i*18,H-6,1,C.ph2);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Invasores'),lines:[T('Detén la invasión antes de que lleguen al suelo.'),T('←/→ mover · A o ↑ disparar. En el móvil: mantén el dedo en la pantalla para moverte y disparar.')],reset,step,render});
  let ptrDown=false;
  cv.pit.addEventListener('pointerdown',e=>{ptrDown=true;ptr=cv.local(e).x;cv.pit.setPointerCapture(e.pointerId)});
  cv.pit.addEventListener('pointermove',e=>{if(ptrDown)ptr=cv.local(e).x});
  for(const ev of['pointerup','pointercancel'])cv.pit.addEventListener(ev,()=>{ptrDown=false;ptr=null});
  flow.intro();
  return{onKey(k){if(flow.key(k))return;if(k==='a'||k==='up')fire();if(k==='left'||k==='right')ptr=null}};
};
}
