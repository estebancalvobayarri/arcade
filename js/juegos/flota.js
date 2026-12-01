'use strict';
/* Hundir la flota: dos tableros de 10×10 con 5 barcos colocados al azar (5, 4, 3, 3 y 2 casillas).
   Quien toca un barco vuelve a disparar. Contra la máquina (que busca alrededor de cada tocado)
   el récord es ganar con menos disparos; a dos jugadores se pasan el dispositivo entre turnos. */
{
RC.make['flota']=function(api){
  const C=RC.C,text=RC.text;
  const N=10,CS=13,W=320,H=186,GY=40,GX=[17,173],FLEET=[5,4,3,3,2];
  const cv=api.canvas(W,H,620),cx=cv.cx;
  let players=1,boards,turn,sel,shots,wait,handoff,lastShot,msgTxt,msgT,wins=[0,0];
  // tablero: ship[i] = número de barco + 1 (0 = agua); hit[i] = 1 si ya han disparado ahí
  function place(){
    const ship=new Uint8Array(N*N),ships=[];
    FLEET.forEach((len,k)=>{
      for(;;){
        const hz=Math.random()<.5,x=Math.floor(Math.random()*(hz?N-len+1:N)),y=Math.floor(Math.random()*(hz?N:N-len+1));
        const cells=Array.from({length:len},(_,j)=>(y+(hz?0:j))*N+x+(hz?j:0));
        // sin barcos pegados, ni siquiera en diagonal
        const ok=cells.every(i=>{const cx0=i%N,cy0=(i/N)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=cx0+dx,ny=cy0+dy;if(nx>=0&&ny>=0&&nx<N&&ny<N&&ship[ny*N+nx])return false}return true});
        if(!ok)continue;
        for(const i of cells)ship[i]=k+1;ships.push({cells,sunk:false});break;
      }
    });
    return{ship,hit:new Uint8Array(N*N),ships,targets:[]};
  }
  const sunk=(bd,k)=>bd.ships[k].cells.every(i=>bd.hit[i]);
  const allSunk=bd=>bd.ships.every(s=>s.sunk);
  const names=()=>players===1?[T('Tú'),'CPU']:[T('J1'),T('J2')];
  function stats(){
    const n=names(),left=b=>b.ships.filter(s=>!s.sunk).length;
    api.setStats([[n[0]+T(' barcos'),left(boards[0])],[n[1]+T(' barcos'),left(boards[1])],[T('Disparos'),players===1?shots[0]:shots[turn]]].concat(players===1?[[T('Récord'),api.best()||'–']]:[[T('Partidas'),`${wins[0]}–${wins[1]}`]]));
  }
  function reset(mode){
    if(mode!==players){players=mode;wins=[0,0]}
    boards=[place(),place()];turn=0;sel=44;shots=[0,0];wait=0;handoff=false;lastShot=-1;msgTxt='';msgT=0;stats();
  }
  function say(t){msgTxt=t;msgT=1.6}
  // dispara el jugador `turn` sobre el tablero del rival; devuelve 'agua', 'tocado' o 'hundido'
  function shoot(i){
    const bd=boards[1-turn];if(bd.hit[i])return null;
    bd.hit[i]=1;shots[turn]++;lastShot=i;
    const k=bd.ship[i]-1;
    if(k<0){api.sfx('drop');return'agua'}
    if(sunk(bd,k)){bd.ships[k].sunk=true;api.sfx('boom');return'hundido'}
    api.sfx('hit');return'tocado';
  }
  function after(res){
    stats();
    const n=names();
    if(allSunk(boards[1-turn])){
      const w=turn;
      if(players===1){
        if(w===0){
          const prev=api.best(),isNew=!prev||shots[0]<prev;if(isNew)api.store.set('rec:flota',shots[0]);
          api.online(shots[0]);api.sfx('win');
          return flow.over(T('¡Flota enemiga hundida!'),[T('Lo has conseguido en {0} disparos.',shots[0]),isNew?T('¡Nuevo récord!'):T('Récord: {0} disparos',prev)]);
        }
        api.sfx('lose');return flow.over(T('La máquina hunde tu flota'),[T('Has hecho {0} disparos.',shots[0]),T('Pulsa Otra vez para la revancha.')]);
      }
      wins[w]++;stats();api.sfx('win');
      return flow.over(T('¡Gana {0}!',n[w]),[T('Ha hundido la flota en {0} disparos.',shots[w]),T('Partidas: J1 {0} – {1} J2',wins[0],wins[1])]);
    }
    say(res==='agua'?T('AGUA'):res==='tocado'?T('¡TOCADO!'):T('¡HUNDIDO!'));
    if(res==='agua'){
      // cambio de turno
      if(players===1){turn=1-turn;wait=turn===1?.9:0}
      else{wait=.8;handoff=true}
    }else if(players===1&&turn===1)wait=.7;
  }
  // la máquina: si tiene barcos tocados sin hundir, prueba al lado; si no, dispara en damero
  function cpuShot(){
    const bd=boards[0],open=i=>!bd.hit[i];
    const hits=[];for(let i=0;i<N*N;i++)if(bd.hit[i]&&bd.ship[i]&&!bd.ships[bd.ship[i]-1].sunk)hits.push(i);
    let cand=[];
    if(hits.length){
      const nb=i=>[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>{const x=i%N+dx,y=((i/N)|0)+dy;return x>=0&&y>=0&&x<N&&y<N?y*N+x:-1}).filter(j=>j>=0&&open(j));
      if(hits.length>1){
        const hz=hits.every(i=>((i/N)|0)===((hits[0]/N)|0));
        cand=hits.flatMap(nb).filter(j=>hz?((j/N)|0)===((hits[0]/N)|0):j%N===hits[0]%N);
      }
      if(!cand.length)cand=hits.flatMap(nb);
    }
    if(!cand.length){for(let i=0;i<N*N;i++)if(open(i)&&((i%N)+((i/N)|0))%2===0)cand.push(i)}
    if(!cand.length){for(let i=0;i<N*N;i++)if(open(i))cand.push(i)}
    return cand[Math.floor(Math.random()*cand.length)];
  }
  // a dos jugadores: cartel entre turnos para que el rival no vea los barcos
  function showHandoff(){const n=names();stats();api.overlay(T('Turno de {0}',n[turn]),[T('Que {0} no mire la pantalla.',n[1-turn])],[[T('Listo'),()=>{api.hideOverlay();handoff=false;api.sfx('select')}]])}
  function fire(){
    if(flow.state!=='play'||wait>0||handoff||(players===1&&turn===1))return;
    const r=shoot(sel);if(!r){api.sfx('wall');return}
    after(r);
  }
  function step(dt){
    const s=dt/1000;msgT=Math.max(0,msgT-s);
    if(handoff&&wait<=0){if(!api.stage.querySelector('.ov'))showHandoff();return}
    if(wait>0){
      wait-=s;if(wait>0)return;wait=0;
      if(handoff){turn=1-turn;sel=44;showHandoff();return}
      if(players===1&&turn===1){after(shoot(cpuShot()));if(flow.state==='play'&&turn===0&&!wait)say(T('TU TURNO'))}
    }
  }
  function grid(gx,bd,showShips,active){
    cx.strokeStyle=active?C.ph2:C.dim;cx.lineWidth=1;cx.strokeRect(gx-.5,GY-.5,N*CS+1,N*CS+1);
    cx.fillStyle=C.dim;
    for(let k=1;k<N;k++){cx.fillRect(gx+k*CS,GY,1,N*CS);cx.fillRect(gx,GY+k*CS,N*CS,1)}
    for(let i=0;i<N*N;i++){
      const x=gx+(i%N)*CS,y=GY+((i/N)|0)*CS,k=bd.ship[i]-1,hit=bd.hit[i];
      if(k>=0&&bd.ships[k].sunk){cx.fillStyle=C.red;cx.fillRect(x+2,y+2,CS-3,CS-3)}
      else if(k>=0&&showShips){cx.fillStyle=C.ph2;cx.fillRect(x+2,y+2,CS-3,CS-3)}
      if(hit&&k>=0&&!bd.ships[k].sunk){cx.strokeStyle=C.amb;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(x+3,y+3);cx.lineTo(x+CS-2,y+CS-2);cx.moveTo(x+CS-2,y+3);cx.lineTo(x+3,y+CS-2);cx.stroke()}
      else if(hit&&k<0){cx.fillStyle=C.blu;cx.fillRect(x+CS/2-.5,y+CS/2-.5,2,2)}
      if(hit&&i===lastShot&&bd===boards[1-turn]&&msgT>0&&Math.floor(msgT*8)%2){cx.strokeStyle=C.white;cx.lineWidth=1;cx.strokeRect(x+1,y+1,CS-1,CS-1)}
    }
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    if(!boards)return;
    const n=names(),me=players===1?0:turn,hide=handoff&&wait<=0;
    if(hide){text(cx,T('TURNO DE {0}',n[turn]),W/2,H/2,9,C.amb);return}
    // izquierda: la flota propia; derecha: los disparos al rival
    text(cx,players===1?T('TU FLOTA'):T('FLOTA DE {0}',n[me]),GX[0]+N*CS/2,GY-18,6,C.ph2);
    text(cx,players===1?T('ENEMIGO'):T('FLOTA DE {0}',n[1-me]),GX[1]+N*CS/2,GY-18,6,C.amb);
    for(let k=0;k<N;k++){text(cx,String.fromCharCode(65+k),GX[0]+k*CS+CS/2,GY-6,5,C.dim);text(cx,String.fromCharCode(65+k),GX[1]+k*CS+CS/2,GY-6,5,C.dim);text(cx,String(k+1),GX[0]-8,GY+k*CS+CS/2,5,C.dim);text(cx,String(k+1),GX[1]-8,GY+k*CS+CS/2,5,C.dim)}
    const over=flow.state==='over';
    grid(GX[0],boards[me],true,players===1&&turn===1);
    grid(GX[1],boards[1-me],over,!(players===1&&turn===1));
    if(flow.state==='play'&&!(players===1&&turn===1)&&!handoff){
      const x=GX[1]+(sel%N)*CS,y=GY+((sel/N)|0)*CS;cx.strokeStyle=players===2&&turn===1?C.amb:C.ph;cx.lineWidth=1.5;cx.strokeRect(x+.5,y+.5,CS,CS);
    }
    if(msgT>0)text(cx,msgTxt,W/2,GY-30,8,msgTxt==='AGUA'?C.blu:msgTxt==='TU TURNO'?C.ph:C.amb);
    else if(players===1&&turn===1&&flow.state==='play')text(cx,T('LA MÁQUINA APUNTA…'),W/2,GY-30,6,C.ph2);
  }
  cv.draw=render;
  const flow=api.flow({title:T('Hundir la flota'),
    lines:[T('Hunde los 5 barcos del rival antes de que hunda los tuyos. Si tocas un barco, vuelves a disparar.'),T('Cruceta, WASD o flechas: apuntar · A: disparar. También puedes tocar la casilla. A dobles, os pasáis el dispositivo en cada turno.')],
    modes:[[T('1 jugador'),1],[T('2 jugadores'),2]],reset,step,render});
  cv.pit.addEventListener('pointerdown',e=>{
    e.preventDefault();const p=cv.local(e),c=Math.floor((p.x-GX[1])/CS),r=Math.floor((p.y-GY)/CS);
    if(c<0||r<0||c>=N||r>=N)return;sel=r*N+c;fire();
  });
  flow.intro();
  return{onKey(k){
    if(handoff&&wait<=0&&flow.state==='play'){api.navOverlay(k);return}
    if(flow.key(k))return;
    if(k==='a'){fire();return}
    const r=(sel/N)|0,c=sel%N;
    if(k==='left')sel=r*N+(c+N-1)%N;else if(k==='right')sel=r*N+(c+1)%N;
    else if(k==='up')sel=((r+N-1)%N)*N+c;else if(k==='down')sel=((r+1)%N)*N+c;else return;
    api.sfx('move');
  }};
};
}
