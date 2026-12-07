'use strict';
/* Enjambre: los insectos entran en grupos trazando curvas y se colocan en formación; desde ahí se lanzan
   en picado contra la nave. Las reinas (dos impactos) pueden capturar la nave con un rayo: si después
   derribas a la reina mientras vuela, la nave se libera y se une a la tuya (nave doble, dos disparos).
   Cada tres oleadas hay una fase de bonificación en la que los insectos solo pasan y no atacan.
   Mecánica clásica del género con nombre, insectos y nave de diseño propio. */
{
RC.make['enjambre']=function(api){
  const C=RC.C,text=RC.text,sprite=RC.sprite,clamp=RC.clamp;
  const W=240,H=300,PX=1.4,SP=18,PY=H-26,TOP=44;
  // Diseños propios de 9 píxeles de ancho, dos fotogramas (alas arriba / abajo)
  const KIND=[
    {name:'reina',col:C.amb,hurt:C.vio,pts:[150,400],hp:2,f:[["#..###..#","##.###.##",".#######.","..#.#.#..",".#######.","##..#..##","#.......#"],["...###...","#..###..#","#########","#.#.#.#.#",".#######.","..#.#.#..",".#.....#."]]},
    {name:'avispa',col:C.red,pts:[80,160],hp:1,f:[["##.....##","###.#.###",".#######.","...###...","..#####..","...#.#..."],[".........","##..#..##","#########","#..###..#","..#####..","...#.#..."]]},
    {name:'zangano',col:C.blu,pts:[50,100],hp:1,f:[["...#.#...",".#.###.#.","#.#####.#","#.##.##.#","..#####..",".#..#..#."],["...#.#...","...###...","##.###.##",".#######.","..##.##..",".#.....#."]]}
  ];
  const SHIP=["....#....","....#....","...###...",".#.###.#.","#.#####.#","#########","#.##.##.#","#...#...#"];
  // Caminos de entrada y de la fase de bonificación (puntos de control; se suavizan con Catmull-Rom)
  const PA=[[110,-14],[110,40],[70,110],[40,160],[60,200],[100,195],[115,160]];
  const PB=[[-14,250],[40,230],[90,200],[115,155],[95,115],[60,120],[55,150]];
  const BA=[[-14,60],[60,90],[120,150],[160,200],[140,250],[90,240],[80,200],[120,160],[200,120],[260,100]];
  const BB=[[120,-14],[120,80],[70,140],[60,190],[100,220],[160,190],[170,130],[140,90],[180,40],[260,20]];
  const mirror=p=>p.map(([x,y])=>[W-x,y]);
  function sample(ctrl){
    const P=[ctrl[0],...ctrl,ctrl[ctrl.length-1]],out=[];
    for(let i=1;i<P.length-2;i++){
      const [p0,p1,p2,p3]=[P[i-1],P[i],P[i+1],P[i+2]],n=Math.max(4,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/2));
      for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push([0,1].map(j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}
    }
    out.push(ctrl[ctrl.length-1]);return out;
  }
  const PATHS={A:sample(PA),Am:sample(mirror(PA)),B:sample(PB),Bm:sample(mirror(PB)),bA:sample(BA),bB:sample(BB),bAm:sample(mirror(BA)),bBm:sample(mirror(BB))};
  // Grupos de entrada: [segundo, camino, huecos de la formación (fila, columna)]
  const S=(r,cs)=>cs.map(c=>[r,c]);
  const GROUPS=[
    [0,'A',[[0,3],[1,3],[0,4],[1,4]]],[0,'Am',[[0,6],[1,6],[0,5],[1,5]]],
    [2.6,'B',[...S(1,[1,2]),...S(2,[1,2]),...S(1,[7,8]),...S(2,[7,8])]],
    [5.2,'Bm',[...S(2,[3,4,5,6]),...S(3,[0,1,8,9])]],
    [7.8,'A',[...S(3,[2,3,4,5,6,7]),...S(4,[0,1])]],
    [10.4,'Am',S(4,[2,3,4,5,6,7,8,9])]
  ];
  const kindOf=r=>r===0?0:r<3?1:2;
  const cv=api.canvas(W,H,440),cx=cv.cx;
  let ent=false,waveT=0,msgCol,ship,shots,bullets,foes,booms,score,lives,wave,clock,spawnQ,diveT,deadT,msg,msgT,bonus,hits,carried,rescue,nextExtra,stars,ptr=null,ptrDown=false,beamSfxT=0;

  const slotX=(c)=>W/2+(c-4.5)*SP*breath()+sway();
  const slotY=(r)=>TOP+r*15*(1+(breath()-1)*.6);
  const entering=()=>spawnQ.length>0||foes.some(f=>f.state==='enter'||f.state==='toSlot');
  // mientras entran, la formación se balancea; con todos colocados, «respira» (se abre y se cierra)
  function sway(){return ent?Math.sin(clock*1.3)*12:0}
  function breath(){return ent?1:1+.07*Math.sin(clock*2.2)}
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Oleada'),wave],[T('Récord'),api.best()]])}
  function say(t,d=1.8,col=C.amb){msg=t;msgT=d;msgCol=col}
  function newShip(){ship={x:W/2,dual:false,inv:1.5,cap:null}}
  function reset(){
    score=0;lives=3;wave=0;clock=0;shots=[];bullets=[];booms=[];foes=[];spawnQ=[];deadT=0;msg='';msgT=0;waveT=0;carried=null;rescue=null;nextExtra=20000;
    stars=Array.from({length:46},()=>({x:Math.random()*W,y:Math.random()*H,v:20+Math.random()*50,c:[C.dim,C.ph2,C.amb,C.blu,C.pink][Math.floor(Math.random()*5)]}));
    newShip();nextWave();stats();
  }
  function nextWave(){
    wave++;bonus=wave%3===0;hits=0;shots=[];bullets=[];diveT=3;
    const sp=Math.min(1.6,1+(wave-1)*.06);
    if(bonus){
      say(T('FASE DE BONIFICACIÓN'),2.4);
      [['bA',1],['bB',4],['bAm',7]].forEach(([p,t0],g)=>{for(let i=0;i<8;i++)spawnQ.push({t:clock+t0+i*.16,path:p,r:-1,c:-1,kind:g===1?0:1+(i%2),sp:150*sp})});
    }else{
      say(T('OLEADA {0}',wave),2);
      for(const [t0,p,slots] of GROUPS)slots.forEach(([r,c],i)=>spawnQ.push({t:clock+1.2+t0/sp+i*.15,path:p,r,c,kind:kindOf(r),sp:130*sp}));
    }
    stats();
  }
  function spawn(q){
    const k=KIND[q.kind],pt=PATHS[q.path][0];
    foes.push({kind:q.kind,r:q.r,c:q.c,x:pt[0],y:pt[1],state:q.r<0?'bonus':'enter',path:PATHS[q.path],pi:0,sp:q.sp,hp:k.hp,t:0,carry:false});
  }
  function boom(x,y,col,big){booms.push({x,y,t:big?.6:.35,max:big?.6:.35,col})}
  function addScore(n){score+=n;if(score>=nextExtra){lives++;nextExtra+=nextExtra<70000?50000:70000;api.sfx('point')}stats()}
  // Persigue el hueco de la formación (que se mueve con el balanceo)
  function home(f,s,v){
    const tx=slotX(f.c),ty=slotY(f.r),dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy);
    if(d<v*s+1){f.x=tx;f.y=ty;return true}
    f.x+=dx/d*v*s;f.y+=dy/d*v*s;return false;
  }
  function follow(f,s){
    f.pi+=f.sp*s/2;const i=Math.floor(f.pi);
    if(i>=f.path.length-1){const p=f.path[f.path.length-1];f.x=p[0];f.y=p[1];return true}
    const a=f.path[i],b=f.path[i+1],t=f.pi-i;f.x=a[0]+(b[0]-a[0])*t;f.y=a[1]+(b[1]-a[1])*t;return false;
  }
  function startDive(f,beam){
    f.state='dive';f.t=0;f.x0=f.x;f.y0=f.y;f.dir=f.x<W/2?-1:1;f.beam=beam;f.fired=0;f.tx=ship.x;
    api.sfx([[520,.05],[420,.05],[330,.07]]);
  }
  function pickDive(){
    const inForm=foes.filter(f=>f.state==='form');if(!inForm.length)return;
    const f=inForm[Math.floor(Math.random()*inForm.length)];
    const canBeam=f.kind===0&&!f.carry&&!carried&&!ship.dual&&deadT<=0&&!ship.cap&&Math.random()<.4;
    startDive(f,canBeam);
    // la reina sale escoltada por las avispas de debajo
    if(f.kind===0&&!canBeam)for(const e of inForm)if(e.kind===1&&e.r===1&&Math.abs(e.c-f.c)<=1&&e!==f&&Math.random()<.7)startDive(e,false);
  }
  function enemyFire(f){
    if(deadT>0||!ship)return;
    const dx=clamp((ship.x-f.x)/Math.max(40,PY-f.y)*130,-60,60);
    bullets.push({x:f.x,y:f.y+6,vx:dx,vy:130+wave*4});
  }
  function updateDive(f,s){
    f.t+=s;
    if(f.t<.55){
      // media vuelta hacia arriba antes de bajar
      const a=f.t/.55*Math.PI;f.x=f.x0+f.dir*14*(1-Math.cos(a));f.y=f.y0-16*Math.sin(a);return;
    }
    if(f.beam){
      const ty=H-118;
      if(f.y<ty&&!f.beamT){f.y+=120*s;f.x+=clamp(f.tx-f.x,-80*s,80*s);return}
      // rayo de captura
      f.beamT=(f.beamT||0)+s;
      beamSfxT-=s;if(beamSfxT<=0){api.sfx([[260+Math.random()*60,.08]]);beamSfxT=.18}
      const half=beamHalf(f);
      if(deadT<=0&&!ship.cap&&f.beamT>.7&&f.beamT<3&&Math.abs(ship.x-f.x)<half*.6){ship.cap={f,t:0};say(T('¡NAVE CAPTURADA!'),2.2,C.red);api.sfx('lose')}
      if(f.beamT>3.4&&!(ship.cap&&ship.cap.f===f)){f.beam=false;f.beamT=0;f.state='return';f.y0=f.y}
      return;
    }
    const v=105+wave*5;
    f.y+=v*s;
    f.x+=clamp((f.tx-f.x)*1.3,-70,70)*s+Math.sin(f.t*4+f.c)*38*s;
    if(f.t>1.2&&Math.random()<.35*s*Math.min(2,wave*.5))f.tx=ship.x;
    if(f.fired<1+Math.min(2,Math.floor(wave/3))&&f.y>90+f.fired*50&&f.y<PY-60&&Math.random()<2*s){f.fired++;enemyFire(f)}
    if(f.y>H+12){f.y=-14;f.state='return'}
  }
  const beamHalf=f=>Math.min(1,(f.beamT-.2)/.5)*26;
  function killFoe(f,i){
    const k=KIND[f.kind],flying=f.state!=='form';
    f.hp--;
    if(f.hp>0){api.sfx('hit');return}
    foes.splice(i,1);
    let pts=bonus?100:k.pts[flying?1:0];
    if(bonus)hits++;
    addScore(pts);boom(f.x,f.y,k.col,f.kind===0);api.sfx('boom');
    if(flying&&!bonus&&f.kind===0)booms.push({x:f.x,y:f.y,t:1,max:1,txt:String(pts)});
    if(f.carry){
      if(flying){rescue={x:f.x,y:f.y-10};say(T('¡NAVE RESCATADA!'),1.8);api.sfx('win')}
      else say(T('NAVE PERDIDA'),1.6,C.red);
      carried=null;
    }
  }
  function loseShip(){
    // con nave doble, un impacto solo quita una de las dos
    if(ship.dual){ship.dual=false;boom(ship.x+9,PY+4,C.ph,true);api.sfx('boom');ship.inv=1.2;return}
    lives--;stats();boom(ship.x,PY+4,C.ph,true);api.sfx('die');deadT=2;bullets=[];
  }
  function fire(){
    if(flow.state!=='play'||deadT>0||ship.cap)return;
    const max=ship.dual?4:2;if(shots.length+(ship.dual?2:1)>max)return;
    if(ship.dual)shots.push({x:ship.x-5,y:PY},{x:ship.x+13,y:PY});else shots.push({x:ship.x,y:PY});
    api.sfx('shoot');
  }
  function step(dt){
    const s=dt/1000;clock+=s;msgT=Math.max(0,msgT-s);
    for(const st of stars){st.y+=st.v*s;if(st.y>H){st.y=0;st.x=Math.random()*W}}
    for(const b of booms)b.t-=s;booms=booms.filter(b=>b.t>0);
    while(spawnQ.length&&spawnQ[0].t<=clock)spawn(spawnQ.shift());
    ent=entering();
    // jugador
    if(deadT>0){
      deadT-=s;
      if(deadT<=0){
        if(lives<=0){const r=api.submit(score);api.online(score);return flow.over(T('Fin de partida'),[T('Puntos: {0} · oleada {1}',score,wave),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])}
        newShip();
      }
    }else if(ship.cap){
      // la nave sube girando hasta la reina
      const f=ship.cap.f;ship.cap.t+=s;ship.x+=clamp(f.x-ship.x,-60*s,60*s);
      if(!foes.includes(f)){ship.cap=null;ship.inv=1}        // reina derribada a tiempo: la nave se salva
      else if(ship.cap.t>1.6){
        f.carry=true;carried=f;f.beam=false;f.beamT=0;f.state='return';
        ship.cap=null;lives--;stats();deadT=1.6;
      }
    }else{
      ship.inv=Math.max(0,ship.inv-s);
      if(ptr!=null)ship.x+=clamp(ptr-ship.x,-150*s,150*s);
      else ship.x+=((api.down('right')?1:0)-(api.down('left')?1:0))*130*s;
      ship.x=clamp(ship.x,8,W-(ship.dual?26:8));
      if(api.down('a')||api.down('up')||(ptr!=null&&ptrDown))fire();
    }
    // nave rescatada: baja y se acopla a la derecha de la tuya (si acabas de perder la tuya, espera)
    if(rescue){
      if(deadT>0||ship.cap){rescue.y+=clamp(PY-60-rescue.y,-60*s,60*s)}   // espera a que vuelva tu nave
      else{
        const tx=ship.x+18;rescue.x+=clamp(tx-rescue.x,-90*s,90*s);rescue.y+=clamp(PY-rescue.y,-90*s,90*s);
        if(Math.abs(rescue.x-tx)<2&&Math.abs(rescue.y-PY)<2){rescue=null;ship.dual=true;api.sfx('point')}
      }
    }
    // disparos
    for(const sh of shots){
      sh.y-=300*s;if(sh.y<-6){sh.dead=true;continue}
      for(let i=foes.length-1;i>=0;i--){const f=foes[i];if(Math.abs(sh.x-f.x)<7&&Math.abs(sh.y-f.y)<6){sh.dead=true;killFoe(f,i);break}}
      // fuego amigo: la nave capturada también se puede derribar
      if(!sh.dead&&carried&&Math.abs(sh.x-carried.x)<7&&Math.abs(sh.y-(carried.y-11))<6){sh.dead=true;boom(carried.x,carried.y-11,C.ph,true);api.sfx('boom');carried.carry=false;carried=null;say(T('NAVE PERDIDA'),1.6,C.red)}
    }
    shots=shots.filter(x=>!x.dead);
    // enemigos
    for(const f of foes){
      if(f.state==='enter'){if(follow(f,s))f.state='toSlot';else if(!bonus&&wave>1&&f.y>40&&Math.random()<.12*s*Math.min(3,wave*.5))enemyFire(f)}
      else if(f.state==='toSlot'||f.state==='return'){if(home(f,s,f.state==='return'?120:150))f.state='form'}
      else if(f.state==='form'){f.x=slotX(f.c);f.y=slotY(f.r)}
      else if(f.state==='dive')updateDive(f,s);
      else if(f.state==='bonus'&&follow(f,s))f.gone=true;
    }
    foes=foes.filter(f=>!f.gone);
    if(!bonus&&!ent&&deadT<=0&&!ship.cap){
      diveT-=s;
      if(diveT<=0){pickDive();diveT=Math.max(.55,2.2-wave*.14)*(.6+Math.random()*.8)}
    }
    // balas enemigas y choques con la nave
    for(const b of bullets){b.x+=b.vx*s;b.y+=b.vy*s;if(b.y>H)b.dead=true}
    if(deadT<=0&&!ship.cap&&!ship.inv){
      const hitShip=(x,y,r)=>Math.abs(x-ship.x)<r&&y>PY-4&&y<PY+12||ship.dual&&Math.abs(x-(ship.x+18))<r&&y>PY-4&&y<PY+12;
      for(const b of bullets)if(!b.dead&&hitShip(b.x,b.y,6)){b.dead=true;loseShip();break}
      for(let i=foes.length-1;i>=0&&deadT<=0;i--){const f=foes[i];if(f.state!=='form'&&hitShip(f.x,f.y,9)){f.hp=1;killFoe(f,i);loseShip()}}
    }
    bullets=bullets.filter(b=>!b.dead);
    // fin de oleada
    if(waveT>0){waveT-=s;if(waveT<=0)nextWave()}
    else if(!spawnQ.length&&!foes.length&&!rescue){
      if(bonus){const extra=hits*100+(hits===24?5000:0);addScore(extra);say(hits===24?T('¡PERFECTO! +{0}',extra):T('IMPACTOS {0}/24 · +{1}',hits,extra),2.6);api.sfx(hits===24?'win':'line');waveT=2.8}
      else{api.sfx('line');waveT=1.2}
    }
  }
  function drawShip(x,y,col){sprite(cx,SHIP,x-9*PX/2,y,PX,col)}
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    if(!ship)return;
    for(const st of stars)if(Math.floor(clock*3+st.v)%5){cx.fillStyle=st.c;cx.fillRect(st.x,st.y,1,1)}
    const fr=Math.floor(clock*3)%2;
    for(const f of foes){
      if(f.beamT>.2){
        // rayo: franjas que se abren hacia abajo
        const half=beamHalf(f),y0=f.y+7,y1=Math.min(H,PY+14);
        cx.globalAlpha=.55;
        for(let y=y0;y<y1;y+=4){const k=(y-y0)/(y1-y0),w=4+half*k;cx.fillStyle=Math.floor((y+clock*60)/4)%3?C.blu:C.white;cx.fillRect(f.x-w,y,w*2,2)}
        cx.globalAlpha=1;
      }
      const k=KIND[f.kind],col=f.kind===0&&f.hp<k.hp?k.hurt:k.col;
      sprite(cx,k.f[f.state==='form'?fr:Math.floor(clock*8)%2],f.x-9*PX/2,f.y-5,PX,col);
      if(f.carry)drawShip(f.x,f.y-17,C.red);
    }
    cx.fillStyle=C.white;for(const sh of shots)cx.fillRect(sh.x-.5,sh.y-4,1.5,5);
    for(const b of bullets){cx.fillStyle=C.amb;cx.fillRect(b.x-1,b.y-2,2,4)}
    if(rescue)drawShip(rescue.x,rescue.y,C.ph);
    if(deadT<=0||ship.cap){
      const y=ship.cap?PY-(PY-ship.cap.f.y-17)*Math.min(1,ship.cap.t/1.4):PY;
      if(!ship.inv||Math.floor(ship.inv*10)%2){drawShip(ship.x,y,ship.cap?C.red:C.ph);if(ship.dual)drawShip(ship.x+18,PY,C.ph)}
    }
    for(const b of booms){
      if(b.txt){text(cx,b.txt,b.x,b.y,5,C.amb);continue}
      const r=(b.max-b.t)*(b.max>.4?40:30);cx.fillStyle=b.col;
      for(let i=0;i<8;i++){const a=i*Math.PI/4+b.max;cx.fillRect(b.x+Math.cos(a)*r-1,b.y+Math.sin(a)*r-1,2,2)}
    }
    cx.fillStyle=C.ph2;cx.fillRect(0,H-9,W,1);
    for(let i=0;i<Math.min(6,lives-(deadT>0?0:1));i++)sprite(cx,SHIP,6+i*13,H-7,.7,C.ph2);
    if(msgT>0&&flow.state==='play')text(cx,msg,W/2,H/2,7,msgCol);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Enjambre'),
    lines:[T('Derriba el enjambre antes de que te alcance. La reina aguanta dos disparos y puede capturar tu nave con un rayo: derríbala en vuelo para recuperarla y llevar nave doble.'),T('←/→ mover · A o ↑ disparar. En el móvil: mantén el dedo en la pantalla para moverte y disparar.')],
    reset,step,render});
  cv.pit.addEventListener('pointerdown',e=>{ptrDown=true;ptr=cv.local(e).x;try{cv.pit.setPointerCapture(e.pointerId)}catch(_){}});
  cv.pit.addEventListener('pointermove',e=>{if(ptrDown)ptr=cv.local(e).x});
  for(const ev of['pointerup','pointercancel'])cv.pit.addEventListener(ev,()=>{ptrDown=false;ptr=null});
  flow.intro();
  return{onKey(k){if(flow.key(k))return;if(k==='a'||k==='up')fire();if(k==='left'||k==='right')ptr=null}};
};
}
