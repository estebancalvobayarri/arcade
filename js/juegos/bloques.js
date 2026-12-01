'use strict';
/* Bloques: rotación de matrices con pequeños "empujones" contra las paredes, bolsa de 7 piezas,
   pieza fantasma, detección de líneas completas y velocidad que sube con el nivel. */
{
RC.make['bloques']=function(api){
  const C=RC.C,text=RC.text;
  const COLS=10,ROWS=20,CS=10,BW=COLS*CS,W=BW+66,H=ROWS*CS;
  const SHAPES={I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1],[0,0,0]],S:[[0,1,1],[1,1,0],[0,0,0]],Z:[[1,1,0],[0,1,1],[0,0,0]],J:[[1,0,0],[1,1,1],[0,0,0]],L:[[0,0,1],[1,1,1],[0,0,0]]};
  const COL={I:C.blu,O:C.amb,T:C.pink,S:C.ph,Z:C.red,J:C.vio,L:C.org};
  const SCORE=[0,100,300,500,800];
  const cv=api.canvas(W,H,420),cx=cv.cx;
  let board,piece,next,bag,score,lines,level,acc,clearing,das={k:null,t:0};
  const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  function draw7(){if(!bag.length){bag=Object.keys(SHAPES);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()}
  function collide(m,x,y){
    for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++){
      if(!m[r][c])continue;const nx=x+c,ny=y+r;
      if(nx<0||nx>=COLS||ny>=ROWS)return true;
      if(ny>=0&&board[ny][nx])return true;
    }
    return false;
  }
  function spawn(){
    const k=next;next=draw7();
    const m=SHAPES[k];piece={k,m,x:Math.floor((COLS-m.length)/2),y:k==='I'?-1:0};
    if(collide(piece.m,piece.x,piece.y))gameOver();
  }
  const interval=()=>Math.max(60,800*Math.pow(.84,level-1));
  function stats(){api.setStats([[T('Puntos'),score],[T('Líneas'),lines],[T('Nivel'),level],[T('Récord'),api.best()]])}
  function reset(){board=Array.from({length:ROWS},()=>Array(COLS).fill(null));bag=[];next=draw7();score=0;lines=0;level=1;acc=0;clearing=null;spawn();stats()}
  function move(dx){if(!piece||clearing)return;if(!collide(piece.m,piece.x+dx,piece.y)){piece.x+=dx;api.sfx([[300,.02]])}}
  function rotate(){
    if(!piece||clearing||piece.k==='O')return;
    const m=rot(piece.m);
    for(const kick of[0,-1,1,-2,2])if(!collide(m,piece.x+kick,piece.y)){piece.m=m;piece.x+=kick;api.sfx('rotate');return}
  }
  function soft(){if(!piece||clearing)return;if(!collide(piece.m,piece.x,piece.y+1)){piece.y++;score+=1;acc=0}else lock()}
  function hard(){if(!piece||clearing)return;let n=0;while(!collide(piece.m,piece.x,piece.y+1)){piece.y++;n++}score+=n*2;lock()}
  function lock(){
    let top=false;
    piece.m.forEach((row,r)=>row.forEach((v,c)=>{if(!v)return;const y=piece.y+r;if(y<0)top=true;else board[y][piece.x+c]=piece.k}));
    piece=null;
    if(top)return gameOver();
    const full=[];board.forEach((row,y)=>{if(row.every(Boolean))full.push(y)});
    if(full.length){clearing={rows:full,t:.22};api.sfx('line')}
    else{api.sfx('drop');spawn()}
    stats();
  }
  function finishClear(){
    const n=clearing.rows.length;
    board=board.filter((_,y)=>!clearing.rows.includes(y));
    while(board.length<ROWS)board.unshift(Array(COLS).fill(null));
    lines+=n;score+=SCORE[n]*level;level=1+Math.floor(lines/10);
    clearing=null;stats();spawn();
  }
  function gameOver(){
    piece=null;api.sfx('die');
    const r=api.submit(score);api.online(score);
    flow.over(T('Fin de partida'),[T('Puntos: {0} · {1} líneas · nivel {2}',score,lines,level),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)]);
  }
  function step(dt){
    if(clearing){clearing.t-=dt/1000;if(clearing.t<=0)finishClear();return}
    if(!piece)return;
    // auto-repetición al mantener ←/→/↓ (teclado o cruceta)
    const k=api.down('left')?'left':api.down('right')?'right':api.down('down')?'down':null;
    if(k!==das.k){das={k,t:0}}else if(k){das.t+=dt;while(das.t>(k==='down'?110:170)){das.t-=k==='down'?45:55;k==='down'?soft():move(k==='left'?-1:1)}}
    if(!piece)return;
    acc+=dt;
    if(acc>=interval()){acc=0;if(!collide(piece.m,piece.x,piece.y+1))piece.y++;else lock()}
  }
  function cell(x,y,k,ghost){
    const px=x*CS,py=y*CS;
    if(ghost){cx.strokeStyle=COL[k];cx.globalAlpha=.45;cx.lineWidth=1;cx.strokeRect(px+1.5,py+1.5,CS-3,CS-3);cx.globalAlpha=1;return}
    cx.fillStyle=COL[k];cx.fillRect(px,py,CS,CS);
    cx.fillStyle='#ffffff55';cx.fillRect(px,py,CS,1.5);cx.fillRect(px,py,1.5,CS);
    cx.fillStyle='#00000066';cx.fillRect(px,py+CS-1.5,CS,1.5);cx.fillRect(px+CS-1.5,py,1.5,CS);
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    cx.fillStyle='#0f2117';cx.fillRect(0,0,BW,H);
    cx.fillStyle=C.dim;for(let x=1;x<COLS;x++)cx.fillRect(x*CS-.25,0,.5,H);for(let y=1;y<ROWS;y++)cx.fillRect(0,y*CS-.25,BW,.5);
    board.forEach((row,y)=>row.forEach((k,x)=>{if(k)cell(x,y,k)}));
    if(clearing&&Math.floor(clearing.t*20)%2){cx.fillStyle=C.white;for(const y of clearing.rows)cx.fillRect(0,y*CS,BW,CS)}
    if(piece){
      let gy=piece.y;while(!collide(piece.m,piece.x,gy+1))gy++;
      piece.m.forEach((row,r)=>row.forEach((v,c)=>{if(v&&gy+r>=0)cell(piece.x+c,gy+r,piece.k,true)}));
      piece.m.forEach((row,r)=>row.forEach((v,c)=>{if(v&&piece.y+r>=0)cell(piece.x+c,piece.y+r,piece.k)}));
    }
    cx.fillStyle=C.ph2;cx.fillRect(BW,0,1,H);
    const sx=BW+33;
    text(cx,T('SIG.'),sx,14,6,C.amb);
    if(next){const m=SHAPES[next],o=(4-m.length)/2;cx.save();cx.translate(sx-20+o*CS,26+(next==='I'?-5:0));m.forEach((row,r)=>row.forEach((v,c)=>{if(v)cell(c,r,next)}));cx.restore()}
    text(cx,T('NIVEL'),sx,92,6,C.amb);text(cx,String(level),sx,106,9,C.ph);
    text(cx,T('LÍNEAS'),sx,132,6,C.amb);text(cx,String(lines),sx,146,9,C.ph);
    text(cx,T('↑ GIRA'),sx,176,5,C.ph2);text(cx,T('A CAE'),sx,188,5,C.ph2);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Bloques'),lines:[T('Encaja las piezas y completa líneas para borrarlas.'),T('←/→ mover · ↑ girar · ↓ bajar · A (Espacio) dejar caer · P pausa. En el móvil: arrastra, toca para girar y desliza hacia abajo para dejar caer.')],reset,step,render});
  // táctil: arrastrar mueve columna a columna, un toque gira, un deslizamiento rápido hacia abajo deja caer
  let tp=null;
  cv.pit.addEventListener('pointerdown',e=>{tp={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,acc:0};cv.pit.setPointerCapture(e.pointerId)});
  cv.pit.addEventListener('pointermove',e=>{
    if(!tp||flow.state!=='play')return;
    const cellPx=cv.pit.getBoundingClientRect().width/W*CS*1.3,dx=e.clientX-tp.x;
    if(Math.abs(dx)>=cellPx){move(dx>0?1:-1);tp.x=e.clientX;tp.moved=true}
  });
  cv.pit.addEventListener('pointerup',e=>{
    if(!tp||flow.state!=='play'){tp=null;return}
    const dy=e.clientY-tp.y,dt=performance.now()-tp.t;
    if(!tp.moved&&Math.abs(dy)<10)rotate();
    else if(dy>40&&dt<250)hard();
    tp=null;
  });
  flow.intro();
  return{onKey(k,p,rep){
    if(flow.key(k))return;
    if(rep)return; // la repetición la gestiona el propio juego
    if(k==='left')move(-1);else if(k==='right')move(1);else if(k==='down')soft();else if(k==='up')rotate();else if(k==='a')hard();
  }};
};
}
