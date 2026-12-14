'use strict';
/* Trazo: cada nivel son 5 partidas seguidas, cada una algo más difícil; el récord es el tiempo total.
   En cada partida hay que dibujar un único camino que empiece en el 1, pase por los números en orden y cubra todas las
   casillas sin repetir ninguna ni cruzar las paredes. Cada tablero se genera al momento: primero un
   recorrido aleatorio que pasa por todas las casillas (con el algoritmo «backbite»), luego se colocan
   los números a lo largo de él y, en los niveles altos, algunas paredes que no lo cortan. Así siempre
   tiene solución, aunque se acepta cualquier camino que cumpla las reglas.
   Mecánica clásica de rompecabezas de recorrido, con nombre y aspecto propios. */
{
RC.make['trazo']=function(api){
  const C=RC.C,text=RC.text;
  // Cada nivel son 5 partidas seguidas que se ponen más difíciles: tablero más grande, menos números
  // de guía y más paredes. El récord es el tiempo total en completar las 5.
  const STAGES=5;
  const LV={
    facil:{t:T('Fácil'),n:[5,5,6,6,6],k:[10,9,10,9,8],w:[0,0,0,1,2]},
    normal:{t:T('Normal'),n:[6,6,7,7,7],k:[11,10,11,10,9],w:[1,2,2,3,4]},
    dificil:{t:T('Difícil'),n:[7,7,8,8,8],k:[12,11,12,11,10],w:[3,4,5,6,7]}
  };
  let lv=api.store.get('trazo:nivel','facil');if(!LV[lv])lv='facil';
  const S=300;
  let N,CS,num,walls,path,inPath,K,started,over,t0,time,timer=0,dragging=false,stage=0,acc=0,between=0;
  api.stage.innerHTML=`<div class="ttt"><div class="opts"><div class="seg">${Object.entries(LV).map(([k,v])=>`<button data-v="${k}">${v.t}</button>`).join('')}</div><button class="btn rst">${T('Reiniciar nivel')}</button></div><p class="msg" aria-live="polite"></p><div class="rslot"></div></div>`;
  const box=api.stage.querySelector('.ttt'),msg=box.querySelector('.msg'),rslot=box.querySelector('.rslot'),seg=box.querySelector('.seg');
  const cv=api.canvas(S,S,460),cx=cv.cx;box.insertBefore(cv.pit,msg);box.append(api.shareButton());
  const bestKey=()=>'trazo:mejor:'+lv;
  const adj=(a,b)=>Math.abs(a%N-b%N)+Math.abs(((a/N)|0)-((b/N)|0))===1;
  const wallKey=(a,b)=>a<b?a+','+b:b+','+a;

  // Recorrido aleatorio por todas las casillas: se parte de una «serpiente» y se aplican muchos pasos backbite.
  function hamilton(n){
    let p=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)p.push(y*n+(y%2?n-1-x:x));
    const nb=c=>{const x=c%n,y=(c/n)|0,r=[];if(x>0)r.push(c-1);if(x<n-1)r.push(c+1);if(y>0)r.push(c-n);if(y<n-1)r.push(c+n);return r};
    const pos=new Int16Array(n*n);
    for(let it=0;it<n*n*60;it++){
      if(Math.random()<.5)p.reverse();
      const h=p[0],cand=nb(h).filter(c=>c!==p[1]),m=cand[Math.floor(Math.random()*cand.length)];
      p.forEach((c,i)=>pos[c]=i);
      const i=pos[m];
      // invertir el tramo inicial hasta justo antes de m: el extremo se une a m
      p=p.slice(0,i).reverse().concat(p.slice(i));
    }
    return p;
  }
  // Empieza el nivel desde la partida 1, con el reloj a cero.
  function setup(){stage=0;acc=0;t0=0;time=0;started=false;over=false;clearInterval(timer);clearTimeout(between);rslot.textContent='';board();
    msg.textContent=T('Empieza en el 1 y arrastra: pasa por los números en orden y por todas las casillas.')}
  function board(){
    const L=LV[lv];N=L.n[stage];CS=S/N;K=L.k[stage];const nw=L.w[stage];
    const sol=hamilton(N);
    // números: el 1 al principio, el último al final y el resto repartidos por el camino
    const idx=new Set([0,sol.length-1]);
    while(idx.size<K){const i=1+Math.floor(Math.random()*(sol.length-2));if(![...idx].some(j=>Math.abs(j-i)<2))idx.add(i)}
    num=new Int8Array(N*N);[...idx].sort((a,b)=>a-b).forEach((i,k)=>num[sol[i]]=k+1);
    // paredes entre casillas vecinas que no son consecutivas en la solución
    walls=new Set();const next=new Map();for(let i=0;i+1<sol.length;i++){next.set(wallKey(sol[i],sol[i+1]),1)}
    let tries=0;
    while(walls.size<nw&&tries++<500){
      const a=Math.floor(Math.random()*N*N),b=Math.random()<.5?a+1:a+N;
      if(b>=N*N||!adj(a,b)||next.has(wallKey(a,b)))continue;walls.add(wallKey(a,b));
    }
    path=[num.indexOf(1)];inPath=new Set(path);solving=true;
    for(const b of seg.children)b.setAttribute('aria-pressed',b.dataset.v===lv);
    stats();render();
  }
  const nextNum=()=>{let m=0;for(const c of path)if(num[c])m=num[c];return m+1};
  function canEnter(c){
    const last=path[path.length-1];
    if(c<0||c>=N*N||inPath.has(c)||!adj(last,c)||walls.has(wallKey(last,c)))return false;
    if(num[last]===K)return false;               // el último número cierra el camino
    return !num[c]||num[c]===nextNum();
  }
  // El reloj suma el tiempo de las 5 partidas (no cuenta la pausa entre una y otra).
  let solving=false;
  const elapsed=()=>acc+(t0?(performance.now()-t0)/1000:0);
  function startClock(){if(t0)return;started=true;t0=performance.now();clearInterval(timer);timer=setInterval(()=>{time=Math.floor(elapsed());stats()},250)}
  function stopClock(){if(t0){acc+=(performance.now()-t0)/1000;t0=0}clearInterval(timer);time=Math.floor(acc)}
  function extend(c){if(!solving||!canEnter(c))return false;path.push(c);inPath.add(c);startClock();api.sfx(num[c]?'point':'move');check();return true}
  function retract(){if(!solving||path.length<=1)return false;inPath.delete(path.pop());api.sfx('rotate');return true}
  function truncateTo(c){const i=path.indexOf(c);if(i<0)return;while(path.length>i+1)inPath.delete(path.pop())}
  // Lleva el camino hasta la casilla c: retrocede si es la anterior; si está lejos, avanza paso a paso.
  function reach(c){
    for(let guard=0;guard<N*2;guard++){
      const last=path[path.length-1];if(c===last)return;
      if(path.length>1&&c===path[path.length-2]){retract();return}
      if(inPath.has(c)){truncateTo(c);api.sfx('rotate');return}
      const dx=c%N-last%N,dy=((c/N)|0)-((last/N)|0);
      const step=Math.abs(dx)>=Math.abs(dy)?last+Math.sign(dx):last+Math.sign(dy)*N;
      if(!extend(step)){const alt=Math.abs(dx)>=Math.abs(dy)?(dy?last+Math.sign(dy)*N:-1):(dx?last+Math.sign(dx):-1);if(alt<0||!extend(alt))return}
    }
  }
  function check(){
    if(path.length===N*N&&num[path[path.length-1]]===K)win();
  }
  function win(){
    solving=false;stopClock();
    if(stage<STAGES-1){
      // partida superada: un momento y la siguiente, algo más difícil
      api.sfx('line');msg.textContent=T('¡Partida {0} de {1} superada!',stage+1,STAGES);render();stats();
      between=setTimeout(()=>{stage++;board();msg.textContent=T('Partida {0} de {1}',stage+1,STAGES)},1300);
      return;
    }
    over=true;api.played();time=Math.max(1,Math.floor(acc));
    api.sfx('win');
    const prev=api.store.get(bestKey(),0),isBest=!prev||time<prev;
    if(isBest)api.store.set(bestKey(),time);
    api.submit(api.best()+1);
    msg.textContent=T('¡Nivel completado en {0} s!',time)+(isBest?T(' Nuevo mejor tiempo.'):'');stats();render();
    const rb=api.recordBox(time,lv);if(rb)rslot.append(rb);
  }
  function stats(){const b=api.store.get(bestKey(),0);api.setStats([[T('Partida'),`${stage+1}/${STAGES}`],[T('Casillas'),`${path?path.length:0}/${N*N}`],[T('Tiempo'),time+' s'],[T('Mejor'),b?b+' s':'—']])}
  const ctr=c=>[(c%N+.5)*CS,(((c/N)|0)+.5)*CS];
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,S,S);
    if(!num)return;
    // casillas recorridas
    const done=over||!solving;
    cx.fillStyle=done?C.amb:C.ph;cx.globalAlpha=.13;
    for(const c of path)cx.fillRect((c%N)*CS+1,((c/N)|0)*CS+1,CS-2,CS-2);
    cx.globalAlpha=1;
    cx.fillStyle=C.dim;for(let k=0;k<=N;k++){cx.fillRect(k*CS-.5,0,1,S);cx.fillRect(0,k*CS-.5,S,1)}
    // camino
    cx.strokeStyle=done?C.amb:C.ph;cx.lineWidth=CS*.34;cx.lineCap='round';cx.lineJoin='round';cx.shadowBlur=8;cx.shadowColor=cx.strokeStyle;
    cx.beginPath();path.forEach((c,i)=>{const [x,y]=ctr(c);i?cx.lineTo(x,y):cx.moveTo(x,y)});
    if(path.length===1){const [x,y]=ctr(path[0]);cx.lineTo(x+.01,y)}
    cx.stroke();cx.shadowBlur=0;
    // paredes
    cx.fillStyle=C.amb;
    for(const w of walls){
      const [a,b]=w.split(',').map(Number);
      if(b===a+1)cx.fillRect((b%N)*CS-2.5,((a/N)|0)*CS+2,5,CS-4);
      else cx.fillRect((a%N)*CS+2,((b/N)|0)*CS-2.5,CS-4,5);
    }
    // números
    for(let c=0;c<N*N;c++){
      if(!num[c])continue;const [x,y]=ctr(c),on=inPath.has(c);
      cx.fillStyle=on?C.white:C.bg;cx.strokeStyle=on?C.white:C.amb;cx.lineWidth=2;
      cx.beginPath();cx.arc(x,y,CS*.31,0,Math.PI*2);cx.fill();cx.stroke();
      text(cx,String(num[c]),x+.5,y+1,Math.round(CS*.22),on?C.bg:C.amb);
    }
    // cabeza del camino
    if(!done){const [x,y]=ctr(path[path.length-1]);cx.strokeStyle=C.white;cx.lineWidth=1.5;cx.strokeRect(x-CS/2+3,y-CS/2+3,CS-6,CS-6)}
  }
  cv.draw=render;
  const cellAt=e=>{const p=cv.local(e),x=Math.floor(p.x/CS),y=Math.floor(p.y/CS);return x<0||y<0||x>=N||y>=N?-1:y*N+x};
  cv.pit.addEventListener('pointerdown',e=>{
    e.preventDefault();if(over||!solving)return;const c=cellAt(e);if(c<0)return;
    dragging=true;try{cv.pit.setPointerCapture(e.pointerId)}catch(_){}
    if(inPath.has(c)){if(c!==path[path.length-1]){truncateTo(c);api.sfx('rotate')}}else reach(c);
    render();
  });
  cv.pit.addEventListener('pointermove',e=>{if(!dragging||over)return;const c=cellAt(e);if(c>=0){reach(c);render()}});
  for(const ev of['pointerup','pointercancel'])cv.pit.addEventListener(ev,()=>{dragging=false});
  box.querySelector('.rst').addEventListener('click',()=>{api.sfx('select');setup()});
  for(const b of seg.children)b.addEventListener('click',()=>{lv=b.dataset.v;api.store.set('trazo:nivel',lv);api.sfx('select');setup()});
  setup();
  return{
    onKey(k){
      if(k==='a'||k==='start'){if(over)setup();else{retract();render()}return}
      if(over||!solving)return;
      const last=path[path.length-1],x=last%N,y=(last/N)|0;
      const t=k==='left'&&x>0?last-1:k==='right'&&x<N-1?last+1:k==='up'&&y>0?last-N:k==='down'&&y<N-1?last+N:-1;
      if(t<0)return;
      if(path.length>1&&t===path[path.length-2])retract();else if(!extend(t))api.sfx('wall');
      render();
    },
    canLeave:()=>!started||over,
    destroy(){clearInterval(timer);clearTimeout(between)}
  };
};
}
