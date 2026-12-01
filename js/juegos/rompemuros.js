'use strict';
/* Rompemuros: la mecánica de Paletas más colisiones contra muchos bloques destructibles.
   Cada nivel trae un muro distinto y una pelota más rápida. */
{
RC.make['rompemuros']=function(api){
  const C=RC.C,text=RC.text,clamp=RC.clamp;
  const W=320,H=240,COLS=10,ROWS=6,BW=29,BH=10,GAP=2,TOP=34,PY=H-18,R=3;
  const X0=(W-(COLS*BW+(COLS-1)*GAP))/2,ROWC=[C.red,C.org,C.amb,C.ph,C.ph2,C.blu];
  const PATTERNS=[
    ()=>true,
    (r,c)=>(r+c)%2===0||r===0,
    (r,c)=>Math.abs(c-4.5)<=r+0.5,
    (r,c)=>c!==2&&c!==7||r===0||r===ROWS-1,
    (r,c)=>r%2===0||c===0||c===COLS-1
  ];
  const cv=api.canvas(W,H,600),cx=cv.cx;
  let pad,ball,bricks,lives,score,level,stuck,ptrX=null,speed;
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Nivel'),level],[T('Récord'),api.best()]])}
  function build(){
    bricks=[];const pat=PATTERNS[(level-1)%PATTERNS.length];
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(pat(r,c))bricks.push({x:X0+c*(BW+GAP),y:TOP+r*(BH+GAP),w:BW,h:BH,hp:level>=3&&r===0?2:1,col:ROWC[r],pts:(ROWS-r)*10});
    speed=Math.min(300,165+level*15);
  }
  function newBall(){ball={x:pad.x,y:PY-R-1,vx:0,vy:0};stuck=true}
  function reset(){lives=3;score=0;level=1;pad={x:W/2,w:46};build();newBall();stats()}
  function launch(){if(!stuck)return;stuck=false;const a=(Math.random()-.5)*.8;ball.vx=Math.sin(a)*speed;ball.vy=-Math.cos(a)*speed;api.sfx('hit')}
  function loseLife(){
    lives--;stats();api.sfx('die');
    if(lives>0){pad.w=46;return newBall()}
    const r=api.submit(score);api.online(score);
    flow.over(T('Fin de partida'),[T('Puntos: {0} · Nivel {1}',score,level),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)]);
  }
  function step(dt){
    const s=dt/1000;
    if(ptrX!=null)pad.x+=clamp(ptrX-pad.x,-420*s,420*s);
    else pad.x+=((api.down('right')?1:0)-(api.down('left')?1:0))*250*s;
    pad.x=clamp(pad.x,pad.w/2,W-pad.w/2);
    if(stuck){ball.x=pad.x;ball.y=PY-R-1;return}
    const n=Math.ceil(speed*s/2);
    for(let k=0;k<n;k++){
      ball.x+=ball.vx*s/n;ball.y+=ball.vy*s/n;
      if(ball.x<R){ball.x=R;ball.vx=Math.abs(ball.vx);api.sfx('wall')}
      if(ball.x>W-R){ball.x=W-R;ball.vx=-Math.abs(ball.vx);api.sfx('wall')}
      if(ball.y<R){ball.y=R;ball.vy=Math.abs(ball.vy);api.sfx('wall')}
      if(ball.y>H+R*4)return loseLife();
      // pala: el punto de impacto decide el ángulo
      if(ball.vy>0&&ball.y+R>=PY&&ball.y+R<=PY+6&&Math.abs(ball.x-pad.x)<=pad.w/2+R){
        const off=clamp((ball.x-pad.x)/(pad.w/2),-1,1),a=off*1.05;
        ball.vx=Math.sin(a)*speed;ball.vy=-Math.cos(a)*speed;ball.y=PY-R;api.sfx('hit');
      }
      // ladrillos: rebote por el eje de menor solapamiento
      for(let i=0;i<bricks.length;i++){
        const b=bricks[i];
        if(ball.x+R<b.x||ball.x-R>b.x+b.w||ball.y+R<b.y||ball.y-R>b.y+b.h)continue;
        const ox=Math.min(ball.x+R-b.x,b.x+b.w-(ball.x-R)),oy=Math.min(ball.y+R-b.y,b.y+b.h-(ball.y-R));
        if(ox<oy)ball.vx=ball.x<b.x+b.w/2?-Math.abs(ball.vx):Math.abs(ball.vx);
        else ball.vy=ball.y<b.y+b.h/2?-Math.abs(ball.vy):Math.abs(ball.vy);
        b.hp--;
        if(b.hp<=0){bricks.splice(i,1);score+=b.pts;stats()}
        api.sfx('brick');
        break;
      }
    }
    if(!bricks.length){level++;api.sfx('line');build();newBall();stats()}
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    for(const b of bricks){
      cx.fillStyle=b.col;cx.fillRect(b.x,b.y,b.w,b.h);
      cx.fillStyle='#ffffff55';cx.fillRect(b.x,b.y,b.w,2);
      cx.fillStyle='#00000055';cx.fillRect(b.x,b.y+b.h-2,b.w,2);
      if(b.hp>1){cx.fillStyle='#0b171199';cx.fillRect(b.x+b.w/2-3,b.y+3,6,4)}
    }
    cx.fillStyle=C.ph;cx.fillRect(pad.x-pad.w/2,PY,pad.w,5);
    cx.fillStyle=C.white;cx.fillRect(pad.x-pad.w/2+3,PY,pad.w-6,1);
    cx.fillStyle=C.white;cx.fillRect(ball.x-R,ball.y-R,R*2,R*2);
    for(let i=0;i<lives-1;i++){cx.fillStyle=C.ph2;cx.fillRect(6+i*16,8,12,3)}
    text(cx,T('NIVEL ')+level,W-6,10,7,C.ph2,'right');
    if(stuck&&flow.state==='play')text(cx,T('PULSA A PARA LANZAR'),W/2,H/2+30,7,C.amb);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Rompemuros'),lines:[T('Rompe todos los ladrillos sin dejar caer la pelota.'),T('Mueve la pala con ←/→, el ratón o el dedo. A o un toque lanza la pelota.')],reset,step,render});
  cv.pit.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)ptrX=cv.local(e).x});
  cv.pit.addEventListener('pointerdown',e=>{ptrX=cv.local(e).x;if(flow.state==='play')launch()});
  cv.pit.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')ptrX=null});
  flow.intro();
  return{onKey(k){if(flow.key(k))return;if(k==='left'||k==='right')ptrX=null;if(k==='a'||k==='up')launch()}};
};
}
