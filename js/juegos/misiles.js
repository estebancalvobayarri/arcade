'use strict';
/* Defensa de misiles: los misiles enemigos caen sobre seis ciudades. Con el punto de mira se lanzan
   antimisiles desde la base más cercana con munición; su explosión destruye lo que alcance y puede
   encadenar otras. Al final de cada oleada puntúan las ciudades y los antimisiles que queden. */
{
RC.make['misiles']=function(api){
  const C=RC.C,text=RC.text,clamp=RC.clamp;
  const W=320,H=240,GY=222,AMMO=10,BOOM=20;
  const BASES=[24,160,296],CITIES=[62,94,126,194,226,258];
  const cv=api.canvas(W,H,620),cx=cv.cx;
  let aim,bases,cities,enemy,mine,booms,score,wave,toLaunch,launchT,phase,phaseT,bonusCity,tally;
  function stats(){api.setStats([[T('Puntos'),score],[T('Ciudades'),cities.filter(Boolean).length],[T('Oleada'),wave],[T('Récord'),api.best()]])}
  function reset(){
    aim={x:W/2,y:H/2};cities=CITIES.map(()=>true);score=0;wave=1;bonusCity=10000;booms=[];
    startWave();stats();
  }
  function startWave(){
    bases=BASES.map(()=>({ammo:AMMO,alive:true}));enemy=[];mine=[];booms=[];
    toLaunch=8+wave*2;launchT=1;phase='play';phaseT=0;
  }
  const speed=()=>24+wave*4;
  function targets(){
    const t=[];CITIES.forEach((x,i)=>{if(cities[i])t.push(x)});BASES.forEach((x,i)=>{if(bases[i].alive)t.push(x)});
    return t.length?t:CITIES;
  }
  function launch(x0,y0){
    const ts=targets(),tx=ts[Math.floor(Math.random()*ts.length)]+(Math.random()-.5)*6;
    const d=Math.hypot(tx-x0,GY-y0),v=speed()*(.85+Math.random()*.3);
    enemy.push({x0,y0,x:x0,y:y0,vx:(tx-x0)/d*v,vy:(GY-y0)/d*v,split:wave>=3&&Math.random()<.25?40+Math.random()*80:0});
  }
  function fire(){
    if(flow.state!=='play'||phase!=='play')return;
    // base viva con munición más cercana al punto de mira
    let bi=-1,bd=Infinity;
    BASES.forEach((x,i)=>{const b=bases[i];if(b.alive&&b.ammo>0&&Math.abs(x-aim.x)<bd){bd=Math.abs(x-aim.x);bi=i}});
    if(bi<0||aim.y>GY-14){api.sfx('wall');return}
    bases[bi].ammo--;
    const x0=BASES[bi],y0=GY-10,d=Math.hypot(aim.x-x0,aim.y-y0),v=bi===1?260:200;
    mine.push({x0,y0,x:x0,y:y0,tx:aim.x,ty:aim.y,vx:(aim.x-x0)/d*v,vy:(aim.y-y0)/d*v});
    api.sfx('shoot');
  }
  function blast(x,y,big){booms.push({x,y,t:0,r:0,max:big?BOOM*1.3:BOOM})}
  function step(dt){
    const s=dt/1000;
    // punto de mira con la cruceta
    const mx=(api.down('right')?1:0)-(api.down('left')?1:0),my=(api.down('down')?1:0)-(api.down('up')?1:0);
    aim.x=clamp(aim.x+mx*170*s,4,W-4);aim.y=clamp(aim.y+my*170*s,10,GY-16);
    for(const b of booms){b.t+=s;b.r=b.max*(b.t<.5?b.t/.5:b.t<1.1?1:Math.max(0,1-(b.t-1.1)/.5))}
    booms=booms.filter(b=>b.t<1.6);
    if(phase==='tally'){
      phaseT-=s;
      if(phaseT<=0){
        // cuenta los antimisiles y ciudades sobrantes, de uno en uno
        if(tally.ammo>0){tally.ammo--;score+=5*mult();api.sfx('move');phaseT=.05}
        else if(tally.city<CITIES.length){const i=tally.city++;if(cities[i]){score+=100*mult();api.sfx('point');phaseT=.25}else phaseT=0}
        else{
          if(score>=bonusCity){bonusCity+=10000;const i=cities.indexOf(false);if(i>=0){cities[i]=true;api.sfx('win')}}
          wave++;startWave();
        }
        stats();
      }
      return;
    }
    for(const m of mine){
      m.x+=m.vx*s;m.y+=m.vy*s;
      if((m.vy<0&&m.y<=m.ty)||(m.vy>=0&&m.y>=m.ty)){m.done=true;blast(m.tx,m.ty)}
    }
    mine=mine.filter(m=>!m.done);
    if(toLaunch>0){
      launchT-=s;
      if(launchT<=0){const n=Math.min(toLaunch,1+Math.floor(Math.random()*Math.min(4,1+wave/2)));for(let i=0;i<n;i++)launch(Math.random()*W,0);toLaunch-=n;launchT=Math.max(.7,2.3-wave*.15)+Math.random()*.8}
    }
    for(const e of enemy){
      e.x+=e.vx*s;e.y+=e.vy*s;
      if(e.split&&e.y>e.split){e.split=0;for(let k=0;k<2;k++)launch(e.x,e.y);toLaunch=Math.max(0,toLaunch)}
      if(booms.some(b=>Math.hypot(b.x-e.x,b.y-e.y)<b.r)){e.dead=true;score+=25*mult();blast(e.x,e.y);api.sfx('boom');stats();continue}
      if(e.y>=GY-2){
        e.dead=true;blast(e.x,GY-4,true);api.sfx('boom');
        CITIES.forEach((x,i)=>{if(cities[i]&&Math.abs(x-e.x)<12)cities[i]=false});
        BASES.forEach((x,i)=>{if(bases[i].alive&&Math.abs(x-e.x)<12){bases[i].alive=false;bases[i].ammo=0}});
        stats();
      }
    }
    enemy=enemy.filter(e=>!e.dead);
    if(score>=bonusCity){bonusCity+=10000;const i=cities.indexOf(false);if(i>=0){cities[i]=true;api.sfx('win');stats()}}
    if(!cities.some(Boolean)&&!booms.length){
      const r=api.submit(score);api.online(score);
      return flow.over(T('Ciudades destruidas'),[T('Puntos: {0} · oleada {1}',score,wave),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)]);
    }
    if(toLaunch<=0&&!enemy.length&&!mine.length&&!booms.length){
      phase='tally';phaseT=.8;tally={ammo:bases.reduce((a,b)=>a+b.ammo,0),city:0};api.sfx('line');
    }
  }
  const mult=()=>Math.min(6,1+Math.floor((wave-1)/2));
  function drawCity(x){
    cx.fillStyle=C.ph;
    cx.fillRect(x-9,GY-6,18,6);cx.fillRect(x-7,GY-11,4,5);cx.fillRect(x-1,GY-14,4,8);cx.fillRect(x+5,GY-9,3,3);
    cx.fillStyle=C.bg;cx.fillRect(x,GY-12,1,1);cx.fillRect(x+2,GY-10,1,1);cx.fillRect(x-6,GY-9,1,1);
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    if(!cities)return;
    cx.fillStyle=C.amb;cx.globalAlpha=.25;cx.fillRect(0,GY,W,H-GY);cx.globalAlpha=1;
    cx.fillStyle=C.amb;cx.fillRect(0,GY,W,1);
    BASES.forEach((x,i)=>{
      const b=bases[i];cx.fillStyle=C.amb;
      cx.beginPath();cx.moveTo(x-14,GY);cx.lineTo(x-8,GY-9);cx.lineTo(x+8,GY-9);cx.lineTo(x+14,GY);cx.fill();
      if(!b.alive){text(cx,'X',x,GY-4,6,C.red);return}
      cx.fillStyle=C.white;for(let k=0;k<b.ammo;k++)cx.fillRect(x-9+(k%5)*4,GY-8+((k/5)|0)*4,2,2);
      if(!b.ammo)text(cx,'0',x,GY+9,5,C.red);
    });
    CITIES.forEach((x,i)=>{if(cities[i])drawCity(x);else{cx.fillStyle=C.dim;cx.fillRect(x-8,GY-3,16,3)}});
    cx.lineWidth=1;
    for(const e of enemy){cx.strokeStyle=C.red;cx.beginPath();cx.moveTo(e.x0,e.y0);cx.lineTo(e.x,e.y);cx.stroke();cx.fillStyle=C.white;cx.fillRect(e.x-1,e.y-1,2,2)}
    for(const m of mine){
      cx.strokeStyle=C.blu;cx.beginPath();cx.moveTo(m.x0,m.y0);cx.lineTo(m.x,m.y);cx.stroke();
      cx.fillStyle=C.white;cx.fillRect(m.x-1,m.y-1,2,2);
      cx.strokeStyle=C.blu;cx.beginPath();cx.moveTo(m.tx-3,m.ty-3);cx.lineTo(m.tx+3,m.ty+3);cx.moveTo(m.tx+3,m.ty-3);cx.lineTo(m.tx-3,m.ty+3);cx.stroke();
    }
    const flash=[C.white,C.amb,C.org,C.pink];
    for(const b of booms){if(b.r<=0)continue;cx.fillStyle=flash[Math.floor(b.t*14)%flash.length];cx.beginPath();cx.arc(b.x,b.y,b.r,0,Math.PI*2);cx.fill()}
    if(flow.state==='play'&&phase==='play'){
      cx.strokeStyle=C.ph;cx.lineWidth=1;
      cx.beginPath();cx.moveTo(aim.x-6,aim.y);cx.lineTo(aim.x-2,aim.y);cx.moveTo(aim.x+2,aim.y);cx.lineTo(aim.x+6,aim.y);cx.moveTo(aim.x,aim.y-6);cx.lineTo(aim.x,aim.y-2);cx.moveTo(aim.x,aim.y+2);cx.lineTo(aim.x,aim.y+6);cx.stroke();
    }
    if(phase==='tally')text(cx,T('OLEADA {0} SUPERADA · x{1}',wave,mult()),W/2,H/2-40,7,C.amb);
    else if(flow.state==='play'&&toLaunch===8+wave*2&&!enemy.length)text(cx,T('OLEADA {0}  ·  PUNTOS x{1}',wave,mult()),W/2,H/2-40,7,C.amb);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Defensa de misiles'),lines:[T('Protege las seis ciudades: lanza antimisiles para que su explosión destruya los misiles que caen.'),T('Cruceta, WASD o flechas: mover el punto de mira · A: disparar. Con el ratón o en el móvil, toca donde quieras que explote.')],reset,step,render});
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();const p=cv.local(e);aim.x=clamp(p.x,4,W-4);aim.y=clamp(p.y,10,GY-16);fire()});
  flow.intro();
  return{onKey(k){if(flow.key(k))return;if(k==='a')fire()}};
};
}
