'use strict';
/* Artillería: dos cañones sobre un terreno de colinas, por turnos. Cada uno ajusta ángulo y potencia
   y dispara teniendo en cuenta el viento; las explosiones excavan el terreno. Gana la ronda quien acierta.
   Contra la máquina, cada ronda ganada suma a la racha y la máquina afina un poco más la puntería. */
{
RC.make['artilleria']=function(api){
  const C=RC.C,text=RC.text,clamp=RC.clamp;
  const W=320,H=200,G=60,BLAST=13,SKINS=[{name:T('J1'),col:C.ph},{name:T('J2'),col:C.amb}];
  const cv=api.canvas(W,H,620),cx=cv.cx;
  let ground,tanks,turn,shell,trail,wind,phase,phaseT,players=1,lastMode=0,wins=[0,0],streak=0,booms,result,starter=0;
  function makeGround(){
    const g=new Float32Array(W),a=[Math.random()*6,Math.random()*6,Math.random()*6],base=120+Math.random()*20;
    for(let x=0;x<W;x++)g[x]=clamp(base+Math.sin(x/53+a[0])*28+Math.sin(x/23+a[1])*12+Math.sin(x/11+a[2])*4,60,H-20);
    // una colina en medio para que no haya tiro recto
    for(let x=0;x<W;x++){const d=(x-W/2)/48;g[x]-=Math.max(0,1-d*d)*(30+Math.random()*.5)}
    return g;
  }
  function flatten(x){const x0=Math.round(x);const y=Math.min(...Array.from({length:13},(_,i)=>ground[clamp(x0-6+i,0,W-1)]));for(let i=-6;i<=6;i++)ground[clamp(x0+i,0,W-1)]=y}
  function newWind(){wind=Math.round((Math.random()*2-1)*Math.min(30,8+streak*2))}
  function stats(){
    if(players===1)api.setStats([[T('Racha'),streak],[T('Récord'),api.best()]]);
    else api.setStats([[T('J1'),wins[0]],[T('J2'),wins[1]]]);
  }
  function reset(mode){
    if(mode!==lastMode){lastMode=mode;players=mode;wins=[0,0];streak=0;starter=0}
    ground=makeGround();
    const xs=[28+Math.random()*36,W-28-Math.random()*36];
    tanks=xs.map((x,i)=>{flatten(x);return{x,y:ground[Math.round(x)],ang:i?135:45,pow:62,cpu:players===1&&i===1}});
    turn=starter;starter=1-starter;shell=null;trail=[];booms=[];phase='aim';phaseT=0;result=null;newWind();stats();
    if(tanks[turn].cpu)cpuAim();
  }
  const muzzle=t=>{const a=t.ang*Math.PI/180;return{x:t.x+Math.cos(a)*9,y:t.y-5-Math.sin(a)*9}};
  // Simula un disparo (sin efectos) y devuelve dónde cae; lo usa la máquina para apuntar.
  function simulate(t,ang,pow){
    const a=ang*Math.PI/180,m={x:t.x+Math.cos(a)*9,y:t.y-5-Math.sin(a)*9};
    let x=m.x,y=m.y,vx=Math.cos(a)*pow*2.2,vy=-Math.sin(a)*pow*2.2;const dt=1/60;
    for(let i=0;i<900;i++){
      vx+=wind*dt*1.6;vy+=G*dt*1.6;x+=vx*dt;y+=vy*dt;
      if(x<-40||x>W+40)return{x,y,out:true};
      if(x>=0&&x<W&&y>=ground[Math.floor(x)])return{x,y};
    }
    return{x,y,out:true};
  }
  function cpuAim(){
    phase='cpu';phaseT=1.1;
    const t=tanks[turn],foe=tanks[1-turn];let best=null,bd=Infinity;
    for(let ang=100;ang<=170;ang+=2)for(let pow=30;pow<=100;pow+=2){
      const r=simulate(t,ang,pow);if(r.out)continue;
      const d=Math.abs(r.x-foe.x)+Math.abs(r.y-foe.y)*.3;if(d<bd){bd=d;best={ang,pow}}
    }
    if(!best)best={ang:135,pow:60};
    // error que se reduce con la racha del jugador
    const err=Math.max(1.5,9-streak*.8);
    t.target={ang:clamp(best.ang+(Math.random()-.5)*err,95,175),pow:clamp(best.pow+(Math.random()-.5)*err*1.4,20,100)};
  }
  function fire(){
    if(flow.state!=='play'||phase!=='aim')return;
    const t=tanks[turn],a=t.ang*Math.PI/180,m=muzzle(t);
    shell={x:m.x,y:m.y,vx:Math.cos(a)*t.pow*2.2,vy:-Math.sin(a)*t.pow*2.2};trail=[];phase='fly';api.sfx('shoot');
  }
  function explode(x,y){
    api.sfx('boom');booms.push({x,y,t:0});
    for(let i=Math.floor(x-BLAST);i<=x+BLAST;i++){
      if(i<0||i>=W)continue;const dy=Math.sqrt(Math.max(0,BLAST*BLAST-(i-x)*(i-x)));
      if(ground[i]<y+dy)ground[i]=Math.min(H,Math.max(ground[i],y+dy));
    }
    const hit=tanks.map(t=>Math.hypot(t.x-x,t.y-3-y)<BLAST+3);
    if(hit[0]||hit[1])result=hit[0]&&hit[1]?-1:hit[1-turn]?turn:1-turn;
    phase='boom';phaseT=1;
  }
  function endRound(){
    const r=result,n=SKINS.map(s=>s.name);
    if(players===1){
      if(r===0){streak++;api.submit(streak);api.sfx('win');stats();return flow.over(T('¡Blanco!'),[T('Racha: {0}',streak),T('La máquina afina la puntería en cada ronda.')])}
      const lost=streak;streak=0;stats();api.sfx('lose');if(lost)api.online(lost);
      return flow.over(r===-1?T('¡Los dos por los aires!'):T('Te han dado'),[lost?T('Tu racha: {0}',lost):T('La máquina gana esta ronda.'),T('Récord: {0}',api.best())]);
    }
    if(r===-1){api.sfx('draw');return flow.over(T('¡Empate!'),[T('La explosión alcanza a los dos cañones.'),T('Rondas: J1 {0} – {1} J2',wins[0],wins[1])])}
    wins[r]++;stats();api.sfx('win');
    flow.over(T('¡Gana {0}!',n[r]),[T('Blanco sobre {0}.',n[1-r]),T('Rondas: J1 {0} – {1} J2',wins[0],wins[1])]);
  }
  function step(dt){
    const s=dt/1000;
    for(const b of booms)b.t+=s;booms=booms.filter(b=>b.t<.6);
    const t=tanks[turn];
    if(phase==='aim'){
      const da=(api.down('up')?1:0)-(api.down('down')?1:0),dp=(api.down('right')?1:0)-(api.down('left')?1:0);
      // en el cañón de la derecha, "arriba" también sube el cañón (ángulo hacia 90°)
      if(da)t.ang=clamp(t.ang+da*(turn===0?1:-1)*40*s,turn===0?5:90,turn===0?90:175);
      if(dp)t.pow=clamp(t.pow+dp*30*s,15,100);
    }else if(phase==='cpu'){
      phaseT-=s;const g=t.target;
      t.ang+=clamp(g.ang-t.ang,-60*s,60*s);t.pow+=clamp(g.pow-t.pow,-40*s,40*s);
      if(phaseT<=0&&Math.abs(g.ang-t.ang)<.5&&Math.abs(g.pow-t.pow)<.5){phase='aim';fire()}
    }else if(phase==='fly'){
      for(let k=0;k<3;k++){
        const d=s/3;shell.vx+=wind*d*1.6;shell.vy+=G*d*1.6;shell.x+=shell.vx*d;shell.y+=shell.vy*d;
        if(shell.x<-40||shell.x>W+40||shell.y>H+10){phase='boom';phaseT=.5;shell=null;api.sfx('wall');return}
        const hitTank=tanks.some(tk=>Math.abs(shell.x-tk.x)<7&&shell.y>tk.y-8&&shell.y<tk.y+2);
        if(hitTank||(shell.x>=0&&shell.x<W&&shell.y>=ground[Math.floor(shell.x)])){const x=shell.x,y=shell.y;shell=null;explode(x,y);return}
      }
      trail.push({x:shell.x,y:shell.y});
    }else if(phase==='boom'){
      // los cañones caen si se les ha quitado el suelo
      for(const tk of tanks)tk.y=ground[clamp(Math.round(tk.x),0,W-1)];
      phaseT-=s;
      if(phaseT<=0){
        if(result!==null)return endRound();
        turn=1-turn;newWind();phase='aim';trail=[];api.sfx('select');
        if(tanks[turn].cpu)cpuAim();
      }
    }
  }
  function drawTank(t,i){
    const col=SKINS[i].col,a=t.ang*Math.PI/180;
    cx.fillStyle=col;cx.shadowBlur=4;cx.shadowColor=col;
    cx.fillRect(t.x-7,t.y-4,14,4);cx.fillRect(t.x-4,t.y-7,8,3);
    cx.strokeStyle=col;cx.lineWidth=2;cx.beginPath();cx.moveTo(t.x,t.y-5);cx.lineTo(t.x+Math.cos(a)*9,t.y-5-Math.sin(a)*9);cx.stroke();
    cx.shadowBlur=0;cx.fillStyle=C.bg;cx.fillRect(t.x-6,t.y-2,12,1);
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    if(!ground)return;
    cx.fillStyle=C.dim;for(let x=0;x<W;x++)cx.fillRect(x,ground[x],1,H-ground[x]);
    cx.fillStyle=C.ph2;for(let x=0;x<W;x++)cx.fillRect(x,ground[x],1,1);
    tanks.forEach(drawTank);
    cx.fillStyle=C.white;for(let i=0;i<trail.length;i+=2)cx.fillRect(trail[i].x,trail[i].y,1,1);
    if(shell){cx.fillStyle=C.white;cx.fillRect(shell.x-1,shell.y-1,2,2)}
    for(const b of booms){const r=BLAST*Math.min(1,b.t*5);cx.fillStyle=b.t<.15?C.white:b.t<.3?C.amb:C.org;cx.globalAlpha=1-b.t/.6;cx.beginPath();cx.arc(b.x,b.y,r,0,Math.PI*2);cx.fill();cx.globalAlpha=1}
    // viento
    const wl=Math.abs(wind)*1.4;
    text(cx,T('VIENTO'),W/2,9,6,C.ph2);
    if(wind){cx.strokeStyle=C.blu;cx.lineWidth=1.5;const d=Math.sign(wind);cx.beginPath();cx.moveTo(W/2-d*wl/2,19);cx.lineTo(W/2+d*wl/2,19);cx.lineTo(W/2+d*wl/2-d*4,16);cx.moveTo(W/2+d*wl/2,19);cx.lineTo(W/2+d*wl/2-d*4,22);cx.stroke()}
    else text(cx,'0',W/2,19,6,C.blu);
    // datos del que apunta
    const t=tanks[turn],col=SKINS[turn].col,left=turn===0;
    const lab=players===1?(turn===0?T('TÚ'):'CPU'):SKINS[turn].name;
    const ang=Math.round(left?t.ang:180-t.ang);
    if(flow.state==='play'||flow.state==='pause'){
      text(cx,lab,left?6:W-6,9,7,col,left?'left':'right');
      text(cx,T('ÁNGULO {0}°',ang),left?6:W-6,20,6,col,left?'left':'right');
      text(cx,T('POTENCIA {0}',Math.round(t.pow)),left?6:W-6,30,6,col,left?'left':'right');
      if(phase==='cpu')text(cx,T('LA MÁQUINA APUNTA…'),W/2,34,6,C.ph2);
    }
  }
  cv.draw=render;
  const flow=api.flow({title:T('Artillería'),
    lines:[T('Por turnos, ajusta el ángulo y la potencia de tu cañón y acierta al rival. Ojo con el viento.'),T('↑/↓ ángulo · ←/→ potencia · A disparar. A dobles, cada uno en su turno con la cruceta, WASD o las flechas.')],
    modes:[[T('1 jugador'),1],[T('2 jugadores'),2]],reset,step,render});
  flow.intro();
  return{onKey(k){if(flow.key(k))return;if(k==='a'&&!tanks[turn].cpu)fire()}};
};
}
