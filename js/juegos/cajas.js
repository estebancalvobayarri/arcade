'use strict';
/* Cajas: empuja cada caja hasta una casilla marcada. Solo se puede empujar (nunca tirar) y de una en una.
   Niveles hechos a mano y comprobados con un resolvedor; el progreso se guarda en el dispositivo. */
{
RC.make['cajas']=function(api){
  const C=RC.C,text=RC.text;
  // # muro · espacio suelo · . destino · $ caja · * caja en destino · @ jugador · + jugador en destino
  const LEVELS=[
    ["#####","#@ .#","# $ #","#   #","#####"],
    ["  ####","###  #","#  $ #","# #. #","#@ $.#","######"],
    ["  ####  ","  #. #  ","###$ ###","#. $@$.#","### $###","  # .#  ","  ####  "],
    [" #####","##   #","#  $ #","# $.##","#. @# ","#####"],
    ["#######","#  .  #","# $$$ #","#. @ .#","#  #  #","#######"],
    ["######","#    #","# $$ #","#@ ..#","######"],
    ["########","#      #","# .$$. #","#@$..$ #","#      #","########"],
    ["########","#  #   #","# $  $ #","#. ## .#","#   @  #","########"],
    ["#######","#.   .#","# $#$ #","#  @  #","#######"],
    ["########","#   #  #","# $ $  #","#  #   #","#. . $ #","#  @ . #","########"],
    ["#########","#   #   #","# $ . $ #","## .@. ##","# $ . $ #","#   #   #","#########"]
  ];
  const W=320,H=240;
  const cv=api.canvas(W,H,560),cx=cv.cx;
  let lv,cols,rows,walls,goals,floor,boxes,px,py,face,hist,moves,pushes,doneT,cs,ox,oy;
  const key=(x,y)=>y*cols+x;
  function load(){
    const L=LEVELS[lv];rows=L.length;cols=Math.max(...L.map(r=>r.length));
    walls=new Set();goals=new Set();boxes=new Set();
    L.forEach((r,y)=>[...r].forEach((c,x)=>{const k=key(x,y);if(c==='#')walls.add(k);if('.*+'.includes(c))goals.add(k);if('$*'.includes(c))boxes.add(k);if('@+'.includes(c)){px=x;py=y}}));
    // el suelo es lo alcanzable desde el jugador (lo de fuera del muro no se pinta)
    floor=new Set();const st=[[px,py]];
    while(st.length){const [x,y]=st.pop(),k=key(x,y);if(x<0||y<0||x>=cols||y>=rows||walls.has(k)||floor.has(k))continue;floor.add(k);st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
    hist=[];moves=0;pushes=0;doneT=0;face=1;
    cs=Math.floor(Math.min((W-20)/cols,(H-36)/rows,30));ox=Math.floor((W-cols*cs)/2);oy=Math.floor((H-14-rows*cs)/2)+14;
    stats();
  }
  function stats(){api.setStats([[T('Nivel'),`${lv+1}/${LEVELS.length}`],[T('Pasos'),moves],[T('Empujes'),pushes],[T('Resueltos'),api.best()]])}
  function reset(){lv=Math.min(LEVELS.length-1,Number(api.store.get('cajas:nivel',0))||0);load()}
  function move(dx,dy){
    if(flow.state!=='play'||doneT>0)return;
    face=dx?dx:face;
    const nx=px+dx,ny=py+dy,k=key(nx,ny);
    if(walls.has(k)){api.sfx('wall');return}
    let pushed=false;
    if(boxes.has(k)){
      const bk=key(nx+dx,ny+dy);
      if(walls.has(bk)||boxes.has(bk)){api.sfx('wall');return}
      boxes.delete(k);boxes.add(bk);pushed=true;pushes++;
    }
    hist.push({px,py,pushed,dx,dy});px=nx;py=ny;moves++;
    api.sfx(pushed?(goals.has(key(nx+dx,ny+dy))?'place':'drop'):'move');
    stats();
    if([...boxes].every(b=>goals.has(b)))solved();
  }
  function undo(){
    if(flow.state!=='play'||doneT>0||!hist.length)return;
    const h=hist.pop();
    if(h.pushed){boxes.delete(key(px+h.dx,py+h.dy));boxes.add(key(px,py));pushes--}
    px=h.px;py=h.py;moves--;api.sfx('rotate');stats();
  }
  function solved(){
    doneT=1.4;api.sfx('win');if(lv+1<LEVELS.length)api.played(); // el último nivel lo cuenta flow.over
    if(lv+1>api.best())api.store.set('rec:cajas',lv+1);
    api.store.set('cajas:nivel',lv+1<LEVELS.length?lv+1:0);stats();
  }
  function step(dt){
    if(doneT>0){
      doneT-=dt/1000;
      if(doneT<=0){
        if(lv+1<LEVELS.length){lv++;load()}
        else{doneT=0;flow.over(T('¡Todos los niveles resueltos!'),[T('Has completado los {0} niveles.',LEVELS.length),T('La próxima partida vuelve a empezar desde el nivel 1.')])}
      }
    }
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    if(!floor)return;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const k=key(x,y),X=ox+x*cs,Y=oy+y*cs;
      if(walls.has(k)){
        cx.fillStyle=C.dim;cx.fillRect(X,Y,cs,cs);
        cx.fillStyle=C.ph2;cx.globalAlpha=.35;cx.fillRect(X,Y,cs,1);cx.fillRect(X,Y+cs/2,cs,1);cx.fillRect(X+cs/2,Y,1,cs/2);cx.fillRect(X+cs/4,Y+cs/2,1,cs/2);cx.globalAlpha=1;
      }else if(floor.has(k)){
        cx.fillStyle=C.dim;cx.fillRect(X+cs/2-.5,Y+cs/2-.5,1,1);
        if(goals.has(k)){cx.strokeStyle=C.amb;cx.lineWidth=1;cx.strokeRect(X+cs*.28,Y+cs*.28,cs*.44,cs*.44)}
      }
      if(boxes.has(k)){
        const on=goals.has(k),c=on?C.amb:C.org;
        cx.fillStyle=c;cx.shadowBlur=on?8:0;cx.shadowColor=c;cx.fillRect(X+cs*.1,Y+cs*.1,cs*.8,cs*.8);cx.shadowBlur=0;
        cx.strokeStyle=C.bg;cx.lineWidth=Math.max(1,cs*.07);cx.strokeRect(X+cs*.22,Y+cs*.22,cs*.56,cs*.56);
        cx.beginPath();cx.moveTo(X+cs*.22,Y+cs*.22);cx.lineTo(X+cs*.78,Y+cs*.78);cx.stroke();
      }
    }
    // jugador: un muñequito de píxeles
    const s=cs/10,X=ox+px*cs,Y=oy+py*cs;
    cx.save();cx.translate(X+cs/2,Y);cx.scale(face,1);cx.translate(-cs/2,0);
    RC.sprite(cx,['...###....','..#####...','..#.#.#...','..#####...','...###....','.#######..','#.#####.#.','..#####...','..#...#...','.##...##..'],0,0,s,C.ph);
    cx.restore();
    text(cx,T('NIVEL {0}',lv+1),W/2,9,7,C.amb);
    if(doneT>0)text(cx,lv+1<LEVELS.length?T('¡RESUELTO!'):T('¡ENHORABUENA!'),W/2,H/2,12,C.white);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Cajas'),lines:[T('Empuja todas las cajas hasta las casillas marcadas. Solo puedes empujar, nunca tirar, y de una en una.'),T('Cruceta, WASD o flechas: moverte · A: deshacer el último paso. Para repetir el nivel, pulsa Pausa y luego Reiniciar. En el móvil, desliza para moverte.')],reset,step,render});
  let t0=null;
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();t0={x:e.clientX,y:e.clientY}});
  cv.pit.addEventListener('pointerup',e=>{
    if(!t0)return;const dx=e.clientX-t0.x,dy=e.clientY-t0.y;t0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
    if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1,0);else move(0,dy>0?1:-1);
  });
  flow.intro();
  return{onKey(k){
    if(flow.key(k))return;
    if(k==='a')undo();else if(k==='left')move(-1,0);else if(k==='right')move(1,0);else if(k==='up')move(0,-1);else if(k==='down')move(0,1);
  }};
};
}
