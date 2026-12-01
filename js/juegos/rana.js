'use strict';
/* Rana: cruza la carretera esquivando coches y el río saltando sobre troncos y tortugas
   (que de vez en cuando se sumergen) hasta llenar las cinco casillas de la orilla. */
{
RC.make['rana']=function(api){
  const C=RC.C,text=RC.text;
  const CS=16,COLS=14,ROWS=13,W=COLS*CS,H=ROWS*CS,HOMES=[1,4,7,10,13],TIME=30;
  const cv=api.canvas(W,H,430),cx=cv.cx;
  // fila, dirección, velocidad (casillas/s), largo de cada pieza, hueco entre piezas, tipo
  const LANES=[
    {row:1,dir:-1,v:1.2,len:3,gap:3,kind:'tort',dive:true},
    {row:2,dir:1,v:1.6,len:4,gap:3,kind:'log'},
    {row:3,dir:1,v:2.4,len:6,gap:4,kind:'log'},
    {row:4,dir:-1,v:1.5,len:2,gap:3,kind:'tort',dive:true},
    {row:5,dir:1,v:1.1,len:3,gap:3,kind:'log'},
    {row:7,dir:-1,v:1.4,len:2,gap:5,kind:'car',col:C.pink},
    {row:8,dir:1,v:2.2,len:1,gap:5,kind:'car',col:C.blu},
    {row:9,dir:-1,v:1.2,len:1,gap:3,kind:'car',col:C.amb},
    {row:10,dir:1,v:1.0,len:1,gap:4,kind:'car',col:C.vio},
    {row:11,dir:-1,v:1.6,len:1,gap:3,kind:'car',col:C.red}
  ];
  let frog,lanes,homes,score,lives,level,timeLeft,bestRow,deadT,clock,hopT;
  function buildLanes(){
    const k=1+(level-1)*.15;
    lanes=LANES.map(L=>{
      const items=[],period=L.len+L.gap,n=Math.ceil(COLS/period)+1,off=Math.random()*period;
      for(let i=0;i<n;i++)items.push({x:i*period+off-period,phase:Math.random()*6});
      return{...L,v:L.v*k,period,span:n*period,items};
    });
  }
  function newFrog(){frog={x:7*CS,row:12,face:'up'};timeLeft=TIME;bestRow=12;deadT=0;hopT=0}
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Nivel'),level],[T('Récord'),api.best()]])}
  function reset(){score=0;lives=3;level=1;homes=[0,0,0,0,0];clock=0;buildLanes();newFrog();stats()}
  const laneAt=row=>lanes.find(l=>l.row===row);
  // tortugas que se sumergen: un rato a la vista y un rato bajo el agua
  const sunk=(L,it)=>L.dive&&((clock+it.phase)%6)>4.6;
  function under(L){
    const fx=frog.x+CS/2;
    for(const it of L.items){
      const x0=it.x*CS,x1=x0+L.len*CS;
      if(fx>x0+3&&fx<x1-3)return it;
    }
    return null;
  }
  function die(why){
    if(deadT>0)return;
    deadT=1.2;frog.why=why;lives--;api.sfx('die');stats();
  }
  function hop(k){
    if(flow.state!=='play'||deadT>0||hopT>0)return;
    const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[k];if(!d)return;
    const nx=frog.x+d[0]*CS,nr=frog.row+d[1];
    if(nr>12||nx<-2||nx>W-CS+2)return;
    frog.face=k;frog.row=nr;frog.x=nx;hopT=.09;api.sfx('move');
    if(nr===6||nr===12)frog.x=Math.round(frog.x/CS)*CS;
    if(nr<bestRow){bestRow=nr;score+=10;stats()}
    if(nr===0){
      const col=Math.round(frog.x/CS),h=HOMES.indexOf(col);
      if(h<0||homes[h])return die(T('¡A la orilla no!'));
      homes[h]=1;score+=50+Math.floor(timeLeft)*10;api.sfx('point');
      if(homes.every(Boolean)){score+=1000;level++;homes=[0,0,0,0,0];buildLanes();api.sfx('win')}
      stats();newFrog();
    }
  }
  function step(dt){
    const s=dt/1000;clock+=s;hopT=Math.max(0,hopT-s);
    for(const L of lanes)for(const it of L.items){
      it.x+=L.dir*L.v*s;
      if(L.dir>0&&it.x>COLS)it.x-=L.span;
      if(L.dir<0&&it.x+L.len<0)it.x+=L.span;
    }
    if(deadT>0){
      deadT-=s;
      if(deadT<=0){
        if(lives>0)newFrog();
        else{const r=api.submit(score);api.online(score);flow.over(T('Fin de partida'),[T('Puntos: {0} · nivel {1}',score,level),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])}
      }
      return;
    }
    timeLeft-=s;if(timeLeft<=0)return die(T('¡Se acabó el tiempo!'));
    const L=laneAt(frog.row);
    if(!L)return;
    if(L.kind==='car'){
      const fx0=frog.x+3,fx1=frog.x+CS-3;
      if(L.items.some(it=>fx1>it.x*CS+1&&fx0<(it.x+L.len)*CS-1))die(T('¡Atropellada!'));
    }else{
      const it=under(L);
      if(!it||sunk(L,it))return die(T('¡Al agua!'));
      frog.x+=L.dir*L.v*CS*s;
      if(frog.x<-CS/2||frog.x>W-CS/2)die(T('¡Arrastrada por el río!'));
    }
  }
  function drawFrog(x,y,face,col){
    cx.save();cx.translate(x+CS/2,y+CS/2);
    cx.rotate({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2}[face]);
    const legs=hopT>0?2:0;
    RC.sprite(cx,['.##..##.','.######.','#.####.#','#.####.#','..####..','.#.##.#.','#......#'],-8,-7-legs,2,col);
    cx.fillStyle=C.bg;cx.fillRect(-5,-7-legs,1,1);cx.fillRect(4,-7-legs,1,1);
    cx.restore();
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    // río
    cx.fillStyle=C.blu;cx.globalAlpha=.16;cx.fillRect(0,CS,W,CS*5);cx.globalAlpha=1;
    cx.fillStyle=C.blu;cx.globalAlpha=.35;
    for(let r=1;r<=5;r++)for(let x=((clock*12*(r%2?1:-1))%16+16)%16-16;x<W;x+=16)cx.fillRect(x,r*CS+8,6,1);
    cx.globalAlpha=1;
    // orilla de arriba con las cinco casillas
    cx.fillStyle=C.dim;cx.fillRect(0,0,W,CS);
    HOMES.forEach((c,i)=>{
      cx.fillStyle=C.bg;cx.fillRect(c*CS-2,2,CS+4,CS-2);
      if(homes[i])drawFrog(c*CS,0,'down',C.ph2);
    });
    // mediana y salida
    for(const r of [6,12]){cx.fillStyle=C.dim;cx.fillRect(0,r*CS,W,CS);cx.fillStyle=C.ph2;for(let x=2;x<W;x+=8)cx.fillRect(x,r*CS+((x/8)%2?4:11),1,1)}
    // carretera: líneas discontinuas entre carriles
    cx.fillStyle=C.dim;for(let r=8;r<=11;r++)for(let x=0;x<W;x+=16)cx.fillRect(x+4,r*CS,8,1);
    for(const L of lanes)for(const it of L.items){
      const x=it.x*CS,y=L.row*CS,w=L.len*CS;
      if(x>W||x+w<0)continue;
      if(L.kind==='log'){
        cx.fillStyle=C.org;cx.fillRect(x+1,y+2,w-2,CS-4);
        cx.fillStyle=C.bg;cx.globalAlpha=.35;for(let k=x+6;k<x+w-4;k+=9)cx.fillRect(k,y+5,4,1),cx.fillRect(k+3,y+10,4,1);cx.globalAlpha=1;
      }else if(L.kind==='tort'){
        const sk=sunk(L,it),warn=L.dive&&((clock+it.phase)%6)>4.1;
        cx.globalAlpha=sk?.18:warn&&Math.floor(clock*8)%2?.55:1;
        for(let k=0;k<L.len;k++){const tx=x+k*CS;cx.fillStyle=C.ph2;cx.fillRect(tx+2,y+3,CS-4,CS-6);cx.fillStyle=C.ph;cx.fillRect(tx+4,y+5,CS-8,CS-10);cx.fillStyle=C.ph2;cx.fillRect(L.dir<0?tx:tx+CS-3,y+6,3,4)}
        cx.globalAlpha=1;
      }else{
        cx.fillStyle=L.col;cx.fillRect(x+1,y+3,w-2,CS-6);
        cx.fillStyle=C.bg;cx.fillRect(L.dir>0?x+w-6:x+3,y+5,3,CS-10);
        cx.fillStyle=C.white;cx.fillRect(L.dir>0?x+w-2:x+1,y+4,1,2);cx.fillRect(L.dir>0?x+w-2:x+1,y+CS-6,1,2);
      }
    }
    if(lives>0||deadT>0){
      if(deadT>0){if(Math.floor(deadT*10)%2)drawFrog(frog.x,frog.row*CS,frog.face,C.red)}
      else drawFrog(frog.x,frog.row*CS,frog.face,C.ph);
    }
    // barra de tiempo
    const tw=(W-8)*Math.max(0,timeLeft)/TIME;
    cx.fillStyle=timeLeft<8?C.red:C.amb;cx.fillRect(4,H-3,tw,2);
    if(deadT>0&&frog.why)text(cx,frog.why,W/2,6.5*CS,7,C.amb);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Rana'),lines:[T('Cruza la carretera y el río hasta las cinco casillas de arriba. En el agua, salta sobre troncos y tortugas: las que parpadean se van a sumergir.'),T('Cruceta, WASD o flechas: saltar. En el móvil, toca o desliza.')],reset,step,render});
  let t0=null;
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();t0={x:e.clientX,y:e.clientY}});
  cv.pit.addEventListener('pointerup',e=>{
    if(!t0)return;const dx=e.clientX-t0.x,dy=e.clientY-t0.y;t0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<20)return hop('up');
    hop(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
  });
  flow.intro();
  return{onKey(k,p,rep){if(flow.key(k))return;if(!rep)hop(k)}};
};
}
