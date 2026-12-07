'use strict';
/* Rocas espaciales: física con inercia, rotación de la nave, disparos que caducan y objetos que
   salen por un borde y aparecen por el contrario. Las rocas grandes se parten en dos medianas, y estas en pequeñas. */
{
RC.make['rocas']=function(api){
  const C=RC.C,text=RC.text;
  const W=320,H=240,SIZES={3:{r:20,pts:20},2:{r:11,pts:50},1:{r:6,pts:100}};
  const cv=api.canvas(W,H,620),cx=cv.cx;
  let ship,bullets,rocks,parts,score,lives,wave,cool,inv,deadT,waveT,thrusting,extra,hypT=0;
  const wrap=o=>{if(o.x<0)o.x+=W;if(o.x>W)o.x-=W;if(o.y<0)o.y+=H;if(o.y>H)o.y-=H};
  // distancia teniendo en cuenta que la pantalla "da la vuelta"
  const dist=(a,b)=>{let dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);dx=Math.min(dx,W-dx);dy=Math.min(dy,H-dy);return Math.hypot(dx,dy)};
  function rock(x,y,size,sp){
    const a=Math.random()*Math.PI*2,v=(sp||18+Math.random()*22)*(1+(3-size)*.35),n=9+size;
    return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,size,r:SIZES[size].r,rot:0,va:(Math.random()-.5)*1.4,shape:Array.from({length:n},()=>.72+Math.random()*.34)};
  }
  function spawnWave(){
    rocks=[];
    for(let i=0;i<Math.min(3+wave,10);i++){
      let p;do{p={x:Math.random()*W,y:Math.random()*H}}while(dist(p,ship)<80);
      rocks.push(rock(p.x,p.y,3,16+wave*3+Math.random()*16));
    }
  }
  function newShip(p){p=p||{x:W/2,y:H/2};ship={x:p.x,y:p.y,a:-Math.PI/2,vx:0,vy:0};inv=2}
  // Sitio para reaparecer: el centro si está despejado; si no, el punto más alejado de las rocas.
  function safeSpot(){
    const room=p=>Math.min(999,...rocks.map(r=>dist(r,p)-r.r));
    let best={x:W/2,y:H/2},bd=room(best);if(bd>30)return best;
    for(let i=0;i<40;i++){const p={x:24+Math.random()*(W-48),y:24+Math.random()*(H-48)},d=room(p);if(d>bd){bd=d;best=p}}
    return best;
  }
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Oleada'),wave],[T('Récord'),api.best()]])}
  function reset(){score=0;lives=3;wave=1;bullets=[];parts=[];cool=0;deadT=0;waveT=0;hypT=0;extra=10000;newShip();spawnWave();stats()}
  function burst(x,y,n,col){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=20+Math.random()*60;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.4+Math.random()*.5,col})}}
  function fire(){
    if(deadT>0||cool>0||bullets.length>=5||flow.state!=='play')return;
    cool=.2;
    bullets.push({x:ship.x+Math.cos(ship.a)*8,y:ship.y+Math.sin(ship.a)*8,vx:ship.vx+Math.cos(ship.a)*240,vy:ship.vy+Math.sin(ship.a)*240,t:.9});
    api.sfx('shoot');
  }
  function hyperspace(){if(deadT>0||hypT>0||flow.state!=='play')return;hypT=.8;burst(ship.x,ship.y,8,C.blu);ship.x=Math.random()*W;ship.y=Math.random()*H;ship.vx=ship.vy=0;api.sfx('rotate')}
  function split(i){
    const r=rocks[i];rocks.splice(i,1);
    score+=SIZES[r.size].pts;burst(r.x,r.y,6+r.size*3,C.ph2);api.sfx('boom');
    if(score>=extra){lives++;extra+=10000;api.sfx('point')}
    if(r.size>1)for(let k=0;k<2;k++)rocks.push(rock(r.x,r.y,r.size-1));
    stats();
  }
  function crash(){
    lives--;stats();burst(ship.x,ship.y,24,C.ph);api.sfx('die');deadT=1.6;
    if(lives<=0){const r=api.submit(score);api.online(score);setTimeout(()=>{if(flow.state==='play')flow.over(T('Nave destruida'),[T('Puntos: {0} · oleada {1}',score,wave),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])},900)}
  }
  function step(dt){
    const s=dt/1000;
    for(const p of parts){p.x+=p.vx*s;p.y+=p.vy*s;p.t-=s}
    parts=parts.filter(p=>p.t>0);
    for(const r of rocks){r.x+=r.vx*s;r.y+=r.vy*s;r.rot+=r.va*s;wrap(r)}
    for(const b of bullets){b.x+=b.vx*s;b.y+=b.vy*s;b.t-=s;wrap(b)}
    bullets=bullets.filter(b=>b.t>0);
    for(let i=bullets.length-1;i>=0;i--){
      const b=bullets[i],j=rocks.findIndex(r=>dist(b,r)<r.r);
      if(j>=0){bullets.splice(i,1);split(j)}
    }
    if(!rocks.length){waveT+=s;if(waveT>1.5){waveT=0;wave++;spawnWave();stats()}}
    if(lives<=0)return;
    if(deadT>0){
      deadT-=s;
      if(deadT<=0)newShip(safeSpot());
      return;
    }
    cool=Math.max(0,cool-s);inv=Math.max(0,inv-s);hypT=Math.max(0,hypT-s);
    const turn=(api.down('right')?1:0)-(api.down('left')?1:0);
    ship.a+=turn*4.2*s;
    thrusting=api.down('up');
    if(thrusting){ship.vx+=Math.cos(ship.a)*170*s;ship.vy+=Math.sin(ship.a)*170*s}
    const sp=Math.hypot(ship.vx,ship.vy);if(sp>190){ship.vx*=190/sp;ship.vy*=190/sp}
    const fr=Math.pow(.55,s);ship.vx*=fr;ship.vy*=fr;
    ship.x+=ship.vx*s;ship.y+=ship.vy*s;wrap(ship);
    if(api.down('a'))fire();
    if(!inv&&rocks.some(r=>dist(r,ship)<r.r+5))crash();
  }
  function shipPath(x,y,a,k=1){
    const pt=(ang,len)=>[x+Math.cos(a+ang)*len*k,y+Math.sin(a+ang)*len*k];
    const p=[pt(0,9),pt(2.5,8),pt(Math.PI,4),pt(-2.5,8)];
    cx.beginPath();cx.moveTo(...p[0]);for(const q of p.slice(1))cx.lineTo(...q);cx.closePath();cx.stroke();
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    cx.lineWidth=1.1;cx.lineJoin='round';cx.shadowBlur=5;
    cx.strokeStyle=C.ph;cx.shadowColor=C.ph;
    for(const r of rocks){
      cx.beginPath();
      r.shape.forEach((m,i)=>{const a=r.rot+i/r.shape.length*Math.PI*2,x=r.x+Math.cos(a)*r.r*m,y=r.y+Math.sin(a)*r.r*m;i?cx.lineTo(x,y):cx.moveTo(x,y)});
      cx.closePath();cx.stroke();
    }
    if(lives>0&&deadT<=0&&(!inv||Math.floor(inv*10)%2)){
      cx.strokeStyle=C.white;cx.shadowColor=C.ph;shipPath(ship.x,ship.y,ship.a);
      if(thrusting&&Math.random()<.8){cx.strokeStyle=C.org;cx.shadowColor=C.org;const b=ship.a+Math.PI;cx.beginPath();cx.moveTo(ship.x+Math.cos(b+.5)*5,ship.y+Math.sin(b+.5)*5);cx.lineTo(ship.x+Math.cos(b)*(9+Math.random()*4),ship.y+Math.sin(b)*(9+Math.random()*4));cx.lineTo(ship.x+Math.cos(b-.5)*5,ship.y+Math.sin(b-.5)*5);cx.stroke()}
    }
    cx.shadowBlur=0;
    cx.fillStyle=C.white;for(const b of bullets)cx.fillRect(b.x-1,b.y-1,2,2);
    for(const p of parts){cx.fillStyle=p.col;cx.globalAlpha=Math.min(1,p.t*2);cx.fillRect(p.x,p.y,1.5,1.5)}
    cx.globalAlpha=1;
    cx.strokeStyle=C.ph2;for(let i=0;i<lives-(deadT>0||lives<=0?0:1);i++)shipPath(10+i*12,12,-Math.PI/2,.7);
    if(!rocks.length&&flow.state==='play')text(cx,T('OLEADA ')+(wave+1),W/2,H/2-30,8,C.amb);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Rocas espaciales'),lines:[T('Destruye las rocas: las grandes se parten en trozos más pequeños.'),T('←/→ girar · ↑ propulsar · A disparar · ↓ hiperespacio. En el móvil, usa la cruceta y A; tocar la pantalla también dispara.')],reset,step,render});
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();fire()});
  flow.intro();
  // El hiperespacio solo con una pulsación nueva: mantener ↓ (o la repetición de la cruceta) no lo encadena.
  return{onKey(k,p,rep){if(flow.key(k))return;if(k==='a')fire();if(k==='down'&&!rep)hyperspace()}};
};
}
