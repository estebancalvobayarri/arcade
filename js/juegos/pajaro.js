'use strict';
/* Pájaro saltarín: gravedad constante e impulso vertical al pulsar. Las tuberías salen
   con huecos a alturas aleatorias y la puntuación sube al cruzar cada una. */
{
RC.make['pajaro']=function(api){
  const C=RC.C,text=RC.text;
  const W=240,H=320,GROUND=292,BX=62,BR=8,G=950,FLAP=-285,GAP=82,PW=34,SPD=100;
  const cv=api.canvas(W,H,380),cx=cv.cx;
  let bird,pipes,score,spawn,started,t=0,dead=false;
  // Ciudad del fondo, fija para toda la partida
  const city=[];for(let x=0;x<W;){const w=14+Math.floor(Math.random()*22);city.push({x,w,h:30+Math.floor(Math.random()*70)});x+=w+2}
  function stats(){api.setStats([[T('Puntos'),score],[T('Récord'),api.best()]])}
  function reset(){bird={y:H/2-30,v:0};pipes=[];score=0;spawn=.6;started=false;dead=false;stats()}
  function flap(){if(flow.state!=='play'||dead)return;started=true;bird.v=FLAP;api.sfx('flap')}
  function die(){
    if(dead)return;dead=true;api.sfx('die');
    const r=api.submit(score);api.online(score);
    setTimeout(()=>{if(flow.state==='play')flow.over(T('¡Plaf!'),[T('Puntos: {0}',score),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])},500);
  }
  function step(dt){
    const s=dt/1000;t+=s;
    if(!started){bird.y=H/2-30+Math.sin(t*5)*5;return}
    bird.v+=G*s;bird.y+=bird.v*s;
    if(bird.y<BR){bird.y=BR;bird.v=0}
    if(bird.y+BR>=GROUND){bird.y=GROUND-BR;return die()}
    if(dead)return;
    spawn-=s;
    if(spawn<=0){spawn=1.45;pipes.push({x:W+4,gy:40+Math.random()*(GROUND-80-GAP),passed:false})}
    for(const p of pipes){
      p.x-=SPD*s;
      if(!p.passed&&p.x+PW<BX-BR){p.passed=true;score++;api.sfx('point');stats()}
      if(BX+BR-2>p.x&&BX-BR+2<p.x+PW&&(bird.y-BR+2<p.gy||bird.y+BR-2>p.gy+GAP))die();
    }
    pipes=pipes.filter(p=>p.x>-PW-4);
  }
  function drawPipe(x,y,h,lipAtBottom){
    cx.fillStyle=C.ph2;cx.fillRect(x,y,PW,h);
    cx.fillStyle='#ffffff30';cx.fillRect(x+4,y,4,h);
    cx.fillStyle='#00000040';cx.fillRect(x+PW-6,y,6,h);
    const ly=lipAtBottom?y+h-10:y;
    cx.fillStyle=C.ph;cx.fillRect(x-3,ly,PW+6,10);
    cx.fillStyle='#00000040';cx.fillRect(x-3,ly+8,PW+6,2);
  }
  function render(){
    const g=cx.createLinearGradient(0,0,0,GROUND);g.addColorStop(0,'#0a1a2a');g.addColorStop(1,'#163a2a');
    cx.fillStyle=g;cx.fillRect(0,0,W,H);
    cx.fillStyle='#1d3d2b';for(const b of city)cx.fillRect(b.x,GROUND-b.h,b.w,b.h);
    cx.fillStyle='#2c5a3d';for(const b of city)for(let y=GROUND-b.h+6;y<GROUND-6;y+=9)for(let x=b.x+3;x<b.x+b.w-3;x+=6)if((x*7+y*3)%5===0)cx.fillRect(x,y,2,3);
    for(const p of pipes){drawPipe(p.x,0,p.gy,true);drawPipe(p.x,p.gy+GAP,GROUND-p.gy-GAP,false)}
    cx.fillStyle='#5a4a2a';cx.fillRect(0,GROUND,W,H-GROUND);
    cx.fillStyle=C.ph2;cx.fillRect(0,GROUND,W,4);
    const off=dead?0:(t*SPD)%12;
    cx.fillStyle='#4a3c22';for(let x=-off;x<W;x+=12)cx.fillRect(x,GROUND+8,6,3);
    // pájaro: cuerpo, ala, ojo y pico en píxeles, inclinado según la velocidad
    cx.save();cx.translate(BX,bird.y);cx.rotate(Math.max(-.5,Math.min(1.2,bird.v/420)));
    cx.fillStyle=C.amb;cx.fillRect(-9,-7,18,14);cx.fillRect(-7,-9,13,18);
    cx.fillStyle='#e09a2a';cx.fillRect(-9,2,16,5);
    const wing=bird.v<0||(!started&&Math.sin(t*14)>0)?-6:0;
    cx.fillStyle='#fff3c4';cx.fillRect(-10,-2+wing,9,6);
    cx.fillStyle='#ffffff';cx.fillRect(2,-6,6,6);cx.fillStyle='#0b1711';cx.fillRect(5,-4,3,3);
    cx.fillStyle=C.org;cx.fillRect(8,-1,6,4);cx.fillStyle='#c45a1a';cx.fillRect(8,2,5,2);
    cx.restore();
    if(flow.state==='play')text(cx,String(score),W/2,34,20,C.white);
    if(flow.state==='play'&&!started)text(cx,T('¡PULSA PARA VOLAR!'),W/2,H/2+40,8,C.amb);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Pájaro saltarín'),lines:[T('Pasa entre las tuberías sin tocarlas.'),T('A, ↑, un clic o un toque: aletear.')],reset,step,render});
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();flap()});
  flow.intro();
  return{onKey(k){if(flow.key(k))return;if(k==='a'||k==='up')flap()}};
};
}
