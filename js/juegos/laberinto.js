'use strict';
/* Laberinto: recoge todos los puntos sin que te pillen los cuatro virus. Cada virus persigue de una forma
   distinta (directo, por delante, en pinza o a ratos) y alternan con ratos de retirada a su esquina.
   Las pastillas grandes los vuelven vulnerables unos segundos. Laberinto y personajes son diseños propios. */
{
RC.make['laberinto']=function(api){
  const C=RC.C,text=RC.text;
  const MAP=[
    "###################",
    "#o...#.......#...o#",
    "#.##.#.#####.#.##.#",
    "#.................#",
    "#.#.###.###.###.#.#",
    "#.#...#.....#...#.#",
    "#.###.#.###.#.###.#",
    "#.....#.....#.....#",
    "###.#...#-#...#.###",
    "   .#..#   #..#.   ",
    "###.#.#######.#.###",
    "#.................#",
    "#.##.####.####.##.#",
    "#o.#...........#.o#",
    "##.#.#.#####.#.#.##",
    "#....#...#...#....#",
    "#.######.#.######.#",
    "#.................#",
    "###################"
  ];
  const TS=8,MW=19,MH=19,W=MW*TS,H=MH*TS+10,OY=10,DOOR={x:9,y:8},OUT={x:9,y:7};
  const DIRS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}},DL=Object.values(DIRS);
  const VIRUS=[{col:C.red,corner:{x:18,y:-2},home:{x:9,y:7},wait:0},{col:C.pink,corner:{x:0,y:-2},home:{x:9,y:9},wait:2},{col:C.blu,corner:{x:18,y:20},home:{x:8,y:9},wait:5},{col:C.org,corner:{x:0,y:20},home:{x:10,y:9},wait:8}];
  const cv=api.canvas(W,H,460),cx=cv.cx;
  let dots,left,player,vir,score,lives,level,fright,chain,readyT,deadT,clearT,modeT,scatter,pops,extra,t=0;
  const wall=(x,y)=>{if(y<0||y>=MH)return true;x=(x+MW)%MW;return MAP[y][x]==='#'||MAP[y][x]==='-'};
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Nivel'),level],[T('Récord'),api.best()]])}
  function fillDots(){dots=new Map();MAP.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='.')dots.set(y*MW+x,1);if(c==='o')dots.set(y*MW+x,2)}));left=dots.size}
  function place(){
    player={x:9,y:13,dir:DIRS.left,want:DIRS.left,p:0};
    vir=VIRUS.map(v=>({...v,x:v.home.x,y:v.home.y,dir:DIRS.left,p:0,state:v.wait?'house':'out',waitT:v.wait,fr:false}));
    fright=0;chain=0;readyT=1.6;deadT=0;modeT=7;scatter=true;pops=[];
  }
  function reset(){score=0;lives=3;level=1;extra=10000;clearT=0;fillDots();place();stats()}
  const spd=k=>({player:5.2,virus:4.4,fright:2.6}[k])*(1+Math.min(.35,(level-1)*.06));
  function addScore(n){score+=n;if(score>=extra){extra+=10000;lives++;api.sfx('point')}stats()}
  // avanza una entidad; en cada centro de casilla llama a decide()
  function advance(e,speed,s,decide){
    e.p+=speed*s;
    while(e.p>=1){
      e.p-=1;e.x=(e.x+e.dir.x+MW)%MW;e.y+=e.dir.y;
      decide(e);
      if(wall(e.x+e.dir.x,e.y+e.dir.y)){e.p=0;break}
    }
  }
  function steerPlayer(e){if(!wall(e.x+e.want.x,e.y+e.want.y))e.dir=e.want}
  function targetOf(v,i){
    if(scatter)return v.corner;
    const P=player,a=(n)=>({x:P.x+P.dir.x*n,y:P.y+P.dir.y*n});
    if(i===0)return{x:P.x,y:P.y};
    if(i===1)return a(4);
    if(i===2){const q=a(2),r=vir[0];return{x:q.x*2-r.x,y:q.y*2-r.y}}
    return Math.hypot(v.x-P.x,v.y-P.y)>7?{x:P.x,y:P.y}:v.corner;
  }
  function steerVirus(v,i){
    const opts=DL.filter(d=>!(d.x===-v.dir.x&&d.y===-v.dir.y)&&!wall(v.x+d.x,v.y+d.y));
    if(!opts.length){v.dir={x:-v.dir.x,y:-v.dir.y};return}
    if(v.fr){v.dir=opts[Math.floor(Math.random()*opts.length)];return}
    const tg=targetOf(v,i);let best=opts[0],bd=Infinity;
    for(const d of opts){const dd=Math.hypot(v.x+d.x-tg.x,v.y+d.y-tg.y);if(dd<bd){bd=dd;best=d}}
    v.dir=best;
  }
  const pos=e=>({x:e.x+e.dir.x*e.p,y:e.y+e.dir.y*e.p});
  function eat(){
    const k=player.y*MW+player.x,d=dots.get(k);
    if(!d)return;
    dots.delete(k);left--;
    if(d===1){addScore(10);if(left%2)api.sfx([[700,.025]])}
    else{
      addScore(50);api.sfx('eat');chain=0;fright=Math.max(2,7-(level-1)*.7);
      for(const v of vir)if(v.state==='out'){v.fr=true;v.dir={x:-v.dir.x,y:-v.dir.y};v.p=v.p?1-v.p:0;if(v.p){v.x-=v.dir.x;v.y-=v.dir.y;v.x=(v.x+MW)%MW}}
    }
    if(!left){clearT=2;api.sfx('win');api.played()}
  }
  function die(){deadT=1.6;lives--;stats();api.sfx('die')}
  function step(dt){
    const s=dt/1000;t+=s;
    for(const p of pops)p.t-=s;pops=pops.filter(p=>p.t>0);
    if(clearT>0){clearT-=s;if(clearT<=0){level++;fillDots();place();stats()}return}
    if(deadT>0){
      deadT-=s;
      if(deadT<=0){
        if(lives<=0){const r=api.submit(score);api.online(score);return flow.over(T('Te han pillado'),[T('Puntos: {0} · nivel {1}',score,level),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])}
        place();
      }
      return;
    }
    if(readyT>0){readyT-=s;return}
    // el jugador puede dar media vuelta en cualquier momento
    const P=player;
    if(P.want.x===-P.dir.x&&P.want.y===-P.dir.y&&P.p>0){P.x=(P.x+P.dir.x+MW)%MW;P.y+=P.dir.y;P.p=1-P.p;P.dir=P.want}
    if(P.p===0){steerPlayer(P);if(wall(P.x+P.dir.x,P.y+P.dir.y)){eat()}}
    if(!wall(P.x+P.dir.x,P.y+P.dir.y)||P.p>0)advance(P,spd('player'),s,e=>{eat();steerPlayer(e)});
    if(!left)return;
    if(fright>0){fright-=s;if(fright<=0)for(const v of vir)v.fr=false}
    else{modeT-=s;if(modeT<=0){scatter=!scatter;modeT=scatter?5:20;for(const v of vir)if(v.state==='out'){v.dir={x:-v.dir.x,y:-v.dir.y};if(v.p){v.x=(v.x-v.dir.x+MW)%MW;v.y-=v.dir.y;v.p=1-v.p}}}}
    vir.forEach((v,i)=>{
      if(v.state==='house'){v.waitT-=s;if(v.waitT<=0){v.state='out';v.x=OUT.x;v.y=OUT.y;v.p=0;v.dir=Math.random()<.5?DIRS.left:DIRS.right}return}
      if(v.p===0&&wall(v.x+v.dir.x,v.y+v.dir.y))steerVirus(v,i);
      advance(v,v.fr?spd('fright'):spd('virus'),s,e=>steerVirus(e,i));
    });
    // choques
    const pp=pos(P);
    for(const v of vir){
      if(v.state!=='out')continue;
      const vp=pos(v),dx=Math.min(Math.abs(vp.x-pp.x),MW-Math.abs(vp.x-pp.x));
      if(dx<.6&&Math.abs(vp.y-pp.y)<.6){
        if(v.fr){
          const pts=200<<chain;chain=Math.min(chain+1,3);addScore(pts);api.sfx('ufo');
          pops.push({x:vp.x,y:vp.y,t:1,txt:String(pts)});
          v.fr=false;v.state='house';v.x=v.home.x===9&&v.home.y===7?9:v.home.x;v.y=9;v.waitT=3;
        }else return die();
      }
    }
  }
  function drawMaze(){
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
      const c=MAP[y][x],X=x*TS,Y=y*TS+OY;
      if(c==='#'){
        cx.fillStyle=C.dim;cx.fillRect(X,Y,TS,TS);
        cx.fillStyle=C.ph2;
        const open=(a,b)=>b>=0&&b<MH&&a>=0&&a<MW&&MAP[b][a]!=='#';
        if(open(x,y-1))cx.fillRect(X,Y,TS,1);if(open(x,y+1))cx.fillRect(X,Y+TS-1,TS,1);
        if(open(x-1,y))cx.fillRect(X,Y,1,TS);if(open(x+1,y))cx.fillRect(X+TS-1,Y,1,TS);
      }else if(c==='-'){cx.fillStyle=C.amb;cx.fillRect(X,Y+3,TS,2)}
    }
    for(const [k,d] of dots){
      const X=(k%MW)*TS+TS/2,Y=((k/MW)|0)*TS+OY+TS/2;
      if(d===1){cx.fillStyle=C.ph;cx.fillRect(X-1,Y-1,2,2)}
      else if(Math.floor(t*4)%2){cx.fillStyle=C.amb;cx.fillRect(X-3,Y-2,6,4);cx.fillRect(X-2,Y-3,4,6)}
    }
  }
  const BIT=['..###..','.#####.','##.#.##','#######','#.###.#','.#####.'],FEET=[['.#...#.'],['#.....#']];
  const VSPR=[['#.#.#.#','.#####.','#######','#######','.#####.'],['.#.#.#.','#######','#######','#######','.#####.']];
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    if(!dots)return;
    drawMaze();
    const blink=clearT>0&&Math.floor(clearT*6)%2;
    if(blink){cx.fillStyle=C.white;cx.globalAlpha=.15;cx.fillRect(0,OY,W,MH*TS);cx.globalAlpha=1}
    const f=Math.floor(t*8)%2;
    if(deadT<=0||Math.floor(deadT*10)%2){
      const p=pos(player),X=p.x*TS,Y=p.y*TS+OY;
      RC.sprite(cx,BIT,X,Y,8/7,deadT>0?C.red:C.ph);RC.sprite(cx,FEET[readyT>0?0:f],X,Y+6*8/7,8/7,deadT>0?C.red:C.ph);
      // los ojos miran hacia donde va
      cx.fillStyle=C.bg;const ex=player.dir.x*.6,ey=player.dir.y*.6;cx.fillRect(X+2.3+ex,Y+2.3+ey,1.1,1.1);cx.fillRect(X+4.6+ex,Y+2.3+ey,1.1,1.1);
    }
    if(deadT<=0)vir.forEach(v=>{
      const p=pos(v),X=p.x*TS,Y=p.y*TS+OY+.5;
      const col=v.fr?(fright<2&&Math.floor(t*6)%2?C.white:C.vio):v.col;
      RC.sprite(cx,VSPR[f],X,Y,8/7,col);
      cx.fillStyle=v.fr?C.bg:C.white;cx.fillRect(X+1.5,Y+2,2,2);cx.fillRect(X+4.5,Y+2,2,2);
      if(!v.fr){cx.fillStyle=C.bg;cx.fillRect(X+2+v.dir.x*.6,Y+2.5+v.dir.y*.6,1,1);cx.fillRect(X+5+v.dir.x*.6,Y+2.5+v.dir.y*.6,1,1)}
    });
    for(const p of pops)text(cx,p.txt,p.x*TS+4,p.y*TS+OY+4,5,C.white);
    text(cx,T('NIVEL {0}',level),W/2,5,5,C.ph2);
    if(readyT>0&&flow.state==='play')text(cx,T('¡PREPARADOS!'),W/2,13*TS+OY+4-16,6,C.amb);
    if(clearT>0)text(cx,T('¡NIVEL SUPERADO!'),W/2,9*TS+OY+4,6,C.amb);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Laberinto'),lines:[T('Recoge todos los puntos sin que te pille ningún virus. Las pastillas grandes los vuelven vulnerables: ¡a por ellos!'),T('Cruceta, WASD o flechas para moverte (puedes girar antes de llegar al cruce). En el móvil, desliza.')],reset,step,render});
  let t0=null;
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();t0={x:e.clientX,y:e.clientY}});
  cv.pit.addEventListener('pointermove',e=>{
    if(!t0)return;const dx=e.clientX-t0.x,dy=e.clientY-t0.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;
    onKey(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));t0={x:e.clientX,y:e.clientY};
  });
  cv.pit.addEventListener('pointerup',()=>{t0=null});
  function onKey(k){if(flow.key(k))return;if(DIRS[k]&&player)player.want=DIRS[k]}
  flow.intro();
  return{onKey};
};
}
