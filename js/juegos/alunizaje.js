'use strict';
/* Alunizaje: gravedad constante, giro de la nave y propulsor que gasta combustible. Hay que posarse
   sobre una plataforma llana, despacio y con la nave derecha. Las plataformas estrechas puntúan más. */
{
RC.make['alunizaje']=function(api){
  const C=RC.C,text=RC.text,clamp=RC.clamp;
  const W=320,H=240,SEG=8,FUEL=700,SAFE_VY=22,SAFE_VX=14,SAFE_A=.22;
  const cv=api.canvas(W,H,620),cx=cv.cx;
  let ship,ground,pads,stars,score,lives,level,parts,thrusting,phase,phaseT,msgTxt,gravity;
  const stars0=Array.from({length:40},()=>({x:Math.random()*W,y:Math.random()*H*.7,b:Math.random()<.2}));
  // Terreno: una línea quebrada con 3 plataformas llanas; cuanto más estrecha, más multiplica.
  function makeGround(){
    const n=W/SEG+1,h=[];let y=170+Math.random()*30;
    for(let i=0;i<n;i++){y=clamp(y+(Math.random()-.5)*34,110,H-14);h.push(y)}
    pads=[];
    const widths=level>=4?[2,3,4]:[3,4,5],mults=w=>w<=2?5:w===3?4:w===4?3:2;
    const slots=[[2,12],[15,24],[27,37]].sort(()=>Math.random()-.5);
    widths.forEach((w,k)=>{
      const [a,z]=slots[k],s=a+Math.floor(Math.random()*Math.max(1,z-a-w)),py=clamp(h[s],120,H-20);
      for(let i=s;i<=s+w&&i<n;i++)h[i]=py;
      pads.push({x0:s*SEG,x1:(s+w)*SEG,y:py,m:mults(w)});
    });
    return h;
  }
  const groundY=x=>{const i=clamp(Math.floor(x/SEG),0,ground.length-2),t=(x-i*SEG)/SEG;return ground[i]+(ground[i+1]-ground[i])*t};
  function newShip(){
    ship={x:30+Math.random()*(W-60),y:22,vx:(Math.random()-.5)*30,vy:0,a:0,fuel:FUEL};
    phase='fly';phaseT=0;msgTxt='';
  }
  function stats(){api.setStats([[T('Puntos'),score],[T('Naves'),lives],[T('Nivel'),level],[T('Récord'),api.best()]])}
  function reset(){score=0;lives=3;level=1;parts=[];gravity=24;ground=makeGround();newShip();stats()}
  function burst(x,y,n,col){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=15+Math.random()*55;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:.5+Math.random()*.7,col})}}
  // los pies de la nave, girados con ella
  function feet(){const c=Math.cos(ship.a),s=Math.sin(ship.a),p=(dx,dy)=>({x:ship.x+dx*c-dy*s,y:ship.y+dx*s+dy*c});return[p(-6,6),p(6,6)]}
  function touchdown(){
    const pad=pads.find(p=>ship.x-5>=p.x0&&ship.x+5<=p.x1);
    const soft=Math.abs(ship.vy)<=SAFE_VY&&Math.abs(ship.vx)<=SAFE_VX&&Math.abs(ship.a)<=SAFE_A;
    if(pad&&soft){
      const pts=50*pad.m+Math.floor(ship.fuel/10)*pad.m;
      score+=pts;ship.y=pad.y-6;ship.vx=ship.vy=0;ship.a=0;
      phase='landed';phaseT=1.8;msgTxt=T('¡ALUNIZAJE! +{0}',pts);api.sfx('win');stats();
    }else{
      phase='crash';phaseT=1.6;lives--;
      msgTxt=!pad?T('FUERA DE PLATAFORMA'):Math.abs(ship.a)>SAFE_A?T('NAVE TORCIDA'):T('DEMASIADO RÁPIDO');
      burst(ship.x,ship.y,30,C.org);burst(ship.x,ship.y,12,C.white);api.sfx('boom');stats();
    }
  }
  function step(dt){
    const s=dt/1000;
    for(const p of parts){p.vy+=gravity*s;p.x+=p.vx*s;p.y+=p.vy*s;p.t-=s}
    parts=parts.filter(p=>p.t>0);
    if(phase!=='fly'){
      phaseT-=s;
      if(phaseT<=0){
        if(phase==='landed'){level++;gravity=Math.min(40,24+(level-1)*2.5);ground=makeGround();newShip()}
        else if(lives>0){newShip()}
        else{const r=api.submit(score);api.online(score);return flow.over(T('Sin naves'),[T('Puntos: {0} · nivel {1}',score,level),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])}
      }
      thrusting=false;return;
    }
    const turn=(api.down('right')?1:0)-(api.down('left')?1:0);
    ship.a=clamp(ship.a+turn*2.6*s,-1.6,1.6);
    thrusting=(api.down('up')||api.down('a'))&&ship.fuel>0;
    if(thrusting){
      ship.vx+=Math.sin(ship.a)*62*s;ship.vy-=Math.cos(ship.a)*62*s;ship.fuel=Math.max(0,ship.fuel-70*s);
      if(Math.random()<.5)parts.push({x:ship.x-Math.sin(ship.a)*7,y:ship.y+Math.cos(ship.a)*7,vx:-Math.sin(ship.a)*40+(Math.random()-.5)*20,vy:Math.cos(ship.a)*40,t:.25,col:C.org});
    }
    ship.vy+=gravity*s;
    ship.x+=ship.vx*s;ship.y+=ship.vy*s;
    if(ship.x<6){ship.x=6;ship.vx=Math.abs(ship.vx)*.3}
    if(ship.x>W-6){ship.x=W-6;ship.vx=-Math.abs(ship.vx)*.3}
    if(ship.y<6){ship.y=6;ship.vy=Math.max(0,ship.vy)}
    const body=[...feet(),{x:ship.x,y:ship.y-6},{x:ship.x-5,y:ship.y},{x:ship.x+5,y:ship.y}];
    if(body.some(p=>p.y>=groundY(p.x)))touchdown();
  }
  function drawShip(){
    cx.save();cx.translate(ship.x,ship.y);cx.rotate(ship.a);
    cx.strokeStyle=C.white;cx.lineWidth=1.1;cx.shadowBlur=5;cx.shadowColor=C.ph;
    cx.beginPath();cx.moveTo(-3,-7);cx.lineTo(3,-7);cx.lineTo(5,-4);cx.lineTo(5,0);cx.lineTo(-5,0);cx.lineTo(-5,-4);cx.closePath();cx.stroke();
    cx.beginPath();cx.moveTo(-6,2);cx.lineTo(6,2);cx.moveTo(-4,0);cx.lineTo(-6,6);cx.moveTo(4,0);cx.lineTo(6,6);cx.moveTo(-8,6);cx.lineTo(-4,6);cx.moveTo(4,6);cx.lineTo(8,6);cx.stroke();
    if(thrusting&&Math.random()<.85){cx.strokeStyle=C.org;cx.shadowColor=C.org;cx.beginPath();cx.moveTo(-2,2);cx.lineTo(0,7+Math.random()*5);cx.lineTo(2,2);cx.stroke()}
    cx.restore();cx.shadowBlur=0;
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    for(const st of stars0){cx.fillStyle=st.b?C.ph2:C.dim;cx.fillRect(st.x,st.y,1,1)}
    cx.strokeStyle=C.ph;cx.lineWidth=1.1;cx.shadowBlur=5;cx.shadowColor=C.ph;
    cx.beginPath();ground.forEach((y,i)=>i?cx.lineTo(i*SEG,y):cx.moveTo(0,y));cx.stroke();cx.shadowBlur=0;
    for(const p of pads){
      cx.fillStyle=C.amb;cx.fillRect(p.x0,p.y-1,p.x1-p.x0,2);
      text(cx,'x'+p.m,(p.x0+p.x1)/2,p.y+8,6,C.amb);
    }
    if(lives>0||phase!=='fly'){if(phase!=='crash')drawShip()}
    for(const p of parts){cx.fillStyle=p.col;cx.globalAlpha=Math.min(1,p.t*2);cx.fillRect(p.x,p.y,1.5,1.5)}
    cx.globalAlpha=1;
    // panel de instrumentos: en verde si el valor es seguro para posarse, en rojo si no
    const ok=(v,lim)=>Math.abs(v)<=lim?C.ph:C.red;
    text(cx,T('COMB'),8,10,6,C.ph2,'left');
    cx.strokeStyle=C.ph2;cx.lineWidth=1;cx.strokeRect(38,6,60,7);
    cx.fillStyle=ship.fuel<FUEL*.2?C.red:C.amb;cx.fillRect(39,7,58*ship.fuel/FUEL,5);
    text(cx,T('V.HOR ')+Math.round(ship.vx),W-8,10,6,ok(ship.vx,SAFE_VX),'right');
    text(cx,T('V.VER ')+Math.round(ship.vy),W-8,20,6,ok(ship.vy,SAFE_VY),'right');
    text(cx,T('ÁNGULO ')+Math.round(ship.a*57.3)+'°',W-8,30,6,ok(ship.a,SAFE_A),'right');
    if(msgTxt)text(cx,msgTxt,W/2,H/2-40,8,phase==='landed'?C.amb:C.red);
    else if(flow&&flow.state==='play'&&ship.fuel<=0)text(cx,T('SIN COMBUSTIBLE'),W/2,H/2-40,8,C.red);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Alunizaje'),lines:[T('Pósate en una plataforma ámbar despacio y con la nave derecha. Las más estrechas multiplican más.'),T('←/→ girar · ↑ o A propulsar. Vigila el combustible y los indicadores: en rojo no es seguro.')],reset,step,render});
  flow.intro();
  return{onKey(k){flow.key(k)}};
};
}
