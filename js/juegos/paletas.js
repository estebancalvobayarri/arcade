'use strict';
/* Paletas: bucle de juego, movimiento y rebotes. El ángulo de salida depende de dónde golpea la pelota
   en la pala, y la pelota acelera con cada golpe. Contra la máquina o a dobles (J1 W/S, J2 flechas). */
{
RC.make['paletas']=function(api){
  const {C,text,clamp}={C:RC.C,text:RC.text,clamp:RC.clamp};
  const W=320,H=200,PL=34,PW=5,X1=12,X2=W-12-PW,WIN=7,SPEED=175;
  const cv=api.canvas(W,H,640),cx=cv.cx;
  let L,R,ball,sc,serveT,mode=1,aiErr=0,flash=0,streak=0;
  const touch=new Map(); // pointerId -> {side, y}
  function stats(){api.setStats([[mode===1?T('Tú'):T('J1'),sc[0]],[mode===1?'CPU':T('J2'),sc[1]],[T('Gana quien llegue a'),WIN]])}
  function serve(dir){ball={x:W/2,y:H/2,vx:0,vy:0,dir};serveT=.9}
  function reset(m){if(m!==mode)streak=0;mode=m;L={y:H/2};R={y:H/2};sc=[0,0];serve(Math.random()<.5?1:-1);stats()}
  function hit(p,dir){
    const off=clamp((ball.y-p.y)/(PL/2),-1,1),sp=Math.min(340,Math.hypot(ball.vx,ball.vy)*1.07),a=off*1.05;
    ball.vx=Math.cos(a)*sp*dir;ball.vy=Math.sin(a)*sp;ball.x=dir>0?X1+PW+3:X2-3;
    aiErr=(Math.random()-.5)*30;api.sfx('hit');
  }
  function point(who){
    sc[who]++;stats();flash=.25;
    api.sfx(mode===1&&who===1?'lose':'point');
    if(sc[who]>=WIN){
      let title;
      const lines=[T('Resultado: {0} – {1}',sc[0],sc[1])];
      if(mode===1){
        if(who===0){streak++;api.submit(streak);title=T('¡Has ganado!');lines.push(T('Racha: {0} {1}.',streak,streak===1?T('victoria'):T('victorias seguidas')))}
        else{title=T('Gana la máquina');if(streak)lines.push(T('Tu racha ha sido de {0}.',streak));api.online(streak);streak=0}
      }else title=T('¡Gana {0}!',who===0?T('J1'):T('J2'));
      return flow.over(title,lines);
    }
    serve(who===0?1:-1);
  }
  function movePad(p,up,down,target,s){
    if(target!=null)p.y+=clamp(target-p.y,-300*s,300*s);
    else p.y+=((down?1:0)-(up?1:0))*SPEED*s;
    p.y=clamp(p.y,PL/2,H-PL/2);
  }
  function touchY(side){for(const t of touch.values())if(t.side===side)return t.y;return null}
  function step(dt){
    const s=dt/1000;flash=Math.max(0,flash-s);
    if(mode===1){
      movePad(L,api.down('up'),api.down('down'),touchY(0),s);
      const target=ball.vx>0?ball.y+aiErr:H/2;
      R.y+=clamp(target-R.y,-128*s,128*s);R.y=clamp(R.y,PL/2,H-PL/2);
    }else{
      movePad(L,api.down('up',1),api.down('down',1),touchY(0),s);
      movePad(R,api.down('up',2),api.down('down',2),touchY(1),s);
    }
    if(serveT>0){
      serveT-=s;
      if(serveT<=0){const a=Math.random()*.8-.4;ball.vx=Math.cos(a)*150*ball.dir;ball.vy=Math.sin(a)*150}
      return;
    }
    // dos subpasos para que la pelota rápida no atraviese las palas
    for(let k=0;k<2;k++){
      ball.x+=ball.vx*s/2;ball.y+=ball.vy*s/2;
      if(ball.y<3){ball.y=3;ball.vy=Math.abs(ball.vy);api.sfx('wall')}
      if(ball.y>H-3){ball.y=H-3;ball.vy=-Math.abs(ball.vy);api.sfx('wall')}
      if(ball.vx<0&&ball.x-3<=X1+PW&&ball.x+3>=X1&&Math.abs(ball.y-L.y)<=PL/2+3)hit(L,1);
      if(ball.vx>0&&ball.x+3>=X2&&ball.x-3<=X2+PW&&Math.abs(ball.y-R.y)<=PL/2+3)hit(R,-1);
    }
    if(ball.x<-8)point(1);else if(ball.x>W+8)point(0);
  }
  function render(){
    cx.fillStyle=flash>0?'#13291c':C.bg;cx.fillRect(0,0,W,H);
    cx.fillStyle=C.dim;for(let y=4;y<H;y+=12)cx.fillRect(W/2-1,y,2,6);
    text(cx,String(sc[0]),W/2-40,22,16,C.ph2);text(cx,String(sc[1]),W/2+40,22,16,mode===1?C.ph2:'#c9a24a');
    cx.fillStyle=C.ph;cx.fillRect(X1,L.y-PL/2,PW,PL);
    cx.fillStyle=mode===1?C.ph:C.amb;cx.fillRect(X2,R.y-PL/2,PW,PL);
    if(serveT<=0||Math.floor(serveT*6)%2){cx.fillStyle=C.white;cx.fillRect(ball.x-3,ball.y-3,6,6)}
  }
  cv.draw=render;
  const flow=api.flow({title:T('Paletas'),lines:[T('Devuelve la pelota. Gana quien llegue antes a 7.'),T('J1: W/S, la cruceta o arrastrando en la mitad izquierda. J2: flechas o la mitad derecha.')],modes:[[T('1 jugador'),1],[T('2 jugadores'),2]],reset,step,render});
  const side=e=>(mode===2&&cv.local(e).x>W/2)?1:0;
  cv.pit.addEventListener('pointerdown',e=>{touch.set(e.pointerId,{side:side(e),y:cv.local(e).y});cv.pit.setPointerCapture(e.pointerId)});
  cv.pit.addEventListener('pointermove',e=>{const t=touch.get(e.pointerId);if(t)t.y=cv.local(e).y});
  for(const ev of['pointerup','pointercancel'])cv.pit.addEventListener(ev,e=>touch.delete(e.pointerId));
  flow.intro();
  return{onKey(k){flow.key(k)}};
};
}
