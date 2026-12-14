'use strict';
/* Parcelas: divide el terreno en rectángulos. Cada parcela debe contener exactamente una pista: el número
   dice cuántas casillas ocupa y, si lleva dibujo, qué forma tiene (cuadrada, apaisada o alargada hacia
   arriba). Hay que cubrir todas las casillas sin solapar. El tablero se genera partiendo el terreno al azar
   en rectángulos y poniendo una pista dentro de cada uno, así que siempre tiene solución; se acepta
   cualquier reparto que cumpla las reglas. Mecánica clásica (tipo shikaku) con nombre y aspecto propios. */
{
RC.make['parcelas']=function(api){
  const C=RC.C,text=RC.text;
  const LV={facil:{n:5,max:6,hint:1,t:T('Fácil')},normal:{n:6,max:8,hint:.5,t:T('Normal')},dificil:{n:7,max:9,hint:.25,t:T('Difícil')}};
  const COLS=[C.ph,C.amb,C.blu,C.pink,C.vio,C.org];
  let lv=api.store.get('parcelas:nivel','facil');if(!LV[lv])lv='facil';
  const S=300;
  let N,CS,clues,rects,owner,anchor,cur,sel,started,over,t0,time,timer=0,dragging=false;
  api.stage.innerHTML=`<div class="ttt"><div class="opts"><div class="seg">${Object.entries(LV).map(([k,v])=>`<button data-v="${k}">${v.t}</button>`).join('')}</div><button class="btn rst">${T('Nuevo tablero')}</button></div><p class="msg" aria-live="polite"></p><div class="rslot"></div></div>`;
  const box=api.stage.querySelector('.ttt'),msg=box.querySelector('.msg'),rslot=box.querySelector('.rslot'),seg=box.querySelector('.seg');
  const cv=api.canvas(S,S,460),cx=cv.cx;box.insertBefore(cv.pit,msg);box.append(api.shareButton());
  const bestKey=()=>'parcelas:mejor:'+lv;
  const shapeOf=(w,h)=>w===h?'sq':w>h?'wide':'tall';

  // Reparto aleatorio del terreno en rectángulos: se rellena la primera casilla libre (de arriba abajo)
  // con un rectángulo al azar que quepa, evitando las parcelas de 1 casilla salvo que no haya otra opción.
  function partition(n,max){
    const own=new Int16Array(n*n).fill(-1),out=[];
    for(let i=0;i<n*n;i++){
      if(own[i]>=0)continue;
      const x0=i%n,y0=(i/n)|0,opts=[];
      for(let h=1;y0+h<=n;h++)for(let w=1;x0+w<=n;w++){
        if(w*h>max)break;
        let ok=true;for(let y=y0;y<y0+h&&ok;y++)for(let x=x0;x<x0+w;x++)if(own[y*n+x]>=0){ok=false;break}
        if(!ok)break;
        if(w*h>=2)opts.push([w,h]);
      }
      const [w,h]=opts.length?opts[Math.floor(Math.random()*opts.length)]:[1,1];
      for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)own[y*n+x]=out.length;
      out.push({x:x0,y:y0,w,h});
    }
    return out;
  }
  function setup(){
    const L=LV[lv];N=L.n;CS=S/N;
    const part=partition(N,L.max);
    clues=part.map(r=>{const x=r.x+Math.floor(Math.random()*r.w),y=r.y+Math.floor(Math.random()*r.h);return{c:y*N+x,n:r.w*r.h,shape:Math.random()<L.hint&&r.w*r.h>1?shapeOf(r.w,r.h):null}});
    rects=[];anchor=-1;cur=-1;sel=0;started=false;over=false;time=0;clearInterval(timer);rslot.textContent='';
    for(const b of seg.children)b.setAttribute('aria-pressed',b.dataset.v===lv);
    msg.textContent=T('Arrastra para marcar una parcela. Cada una, con una sola pista: su número de casillas y su forma.');
    refresh();
  }
  const rectOf=(a,b)=>({x:Math.min(a%N,b%N),y:Math.min((a/N)|0,(b/N)|0),w:Math.abs(a%N-b%N)+1,h:Math.abs(((a/N)|0)-((b/N)|0))+1});
  const inside=(r,c)=>c%N>=r.x&&c%N<r.x+r.w&&((c/N)|0)>=r.y&&((c/N)|0)<r.y+r.h;
  const overlap=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
  function valid(r){
    const cs=clues.filter(q=>inside(r,q.c));
    return cs.length===1&&cs[0].n===r.w*r.h&&(!cs[0].shape||cs[0].shape===shapeOf(r.w,r.h));
  }
  function refresh(){
    owner=new Int16Array(N*N).fill(-1);
    rects.forEach((r,k)=>{r.ok=valid(r);for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)owner[y*N+x]=k});
    stats();render();
  }
  function startClock(){if(started)return;started=true;t0=performance.now();timer=setInterval(()=>{time=Math.floor((performance.now()-t0)/1000);stats()},250)}
  // Coloca la parcela de a a b (quita las que pise). Un toque sobre una parcela ya hecha la borra.
  function commit(a,b){
    if(a===b&&owner[a]>=0){rects.splice(owner[a],1);api.sfx('rotate');refresh();return}
    const r=rectOf(a,b);
    rects=rects.filter(o=>!overlap(o,r));
    // color estable: el primero libre entre los vecinos
    const used=new Set(rects.filter(o=>o.x<=r.x+r.w&&r.x<=o.x+o.w&&o.y<=r.y+r.h&&r.y<=o.y+o.h).map(o=>o.col));
    r.col=[0,1,2,3,4,5].find(i=>!used.has(i))??rects.length%COLS.length;
    rects.push(r);startClock();refresh();
    api.sfx(r.ok?'place':'drop');
    if(owner.every(o=>o>=0)&&rects.every(o=>o.ok))win();
  }
  function win(){
    over=true;api.played();clearInterval(timer);time=Math.max(1,Math.floor((performance.now()-t0)/1000));
    api.sfx('win');
    const prev=api.store.get(bestKey(),0),isBest=!prev||time<prev;
    if(isBest)api.store.set(bestKey(),time);
    api.submit(api.best()+1);
    msg.textContent=T('¡Resuelto en {0} s!',time)+(isBest?T(' Nuevo mejor tiempo.'):'');stats();render();
    const rb=api.recordBox(time,lv);if(rb)rslot.append(rb);
  }
  function stats(){
    const b=api.store.get(bestKey(),0),done=owner?owner.reduce((a,o)=>a+(o>=0&&rects[o].ok),0):0;
    api.setStats([[T('Casillas'),`${done}/${N*N}`],[T('Tiempo'),time+' s'],[T('Mejor'),b?b+' s':'—']]);
  }
  function drawShape(x,y,s,shape,col){
    const w=shape==='wide'?s:shape==='tall'?s*.55:s*.75,h=shape==='tall'?s:shape==='wide'?s*.55:s*.75;
    cx.strokeStyle=col;cx.lineWidth=1.5;cx.strokeRect(x-w/2,y-h/2,w,h);
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,S,S);
    if(!clues)return;
    cx.fillStyle=C.dim;for(let k=0;k<=N;k++){cx.fillRect(k*CS-.5,0,1,S);cx.fillRect(0,k*CS-.5,S,1)}
    for(const r of rects){
      const col=over?C.amb:r.ok?COLS[r.col]:C.red,X=r.x*CS+3,Y=r.y*CS+3,Wd=r.w*CS-6,Hd=r.h*CS-6;
      cx.fillStyle=col;cx.globalAlpha=r.ok?.22:.12;cx.fillRect(X,Y,Wd,Hd);cx.globalAlpha=1;
      cx.strokeStyle=col;cx.lineWidth=2.5;
      if(!r.ok)cx.setLineDash([5,4]);cx.strokeRect(X,Y,Wd,Hd);cx.setLineDash([]);
    }
    // vista previa mientras se arrastra (o con el ancla del teclado)
    if(anchor>=0&&cur>=0){
      const r=rectOf(anchor,cur);cx.strokeStyle=C.white;cx.lineWidth=2;cx.setLineDash([4,3]);
      cx.strokeRect(r.x*CS+2,r.y*CS+2,r.w*CS-4,r.h*CS-4);cx.setLineDash([]);
      text(cx,String(r.w*r.h),(r.x+r.w/2)*CS,r.y*CS+r.h*CS/2,Math.round(CS*.3),C.white);
    }
    for(const q of clues){
      const x=(q.c%N+.5)*CS,y=(((q.c/N)|0)+.5)*CS,o=owner[q.c],col=o>=0?(rects[o].ok?(over?C.amb:COLS[rects[o].col]):C.red):C.white;
      cx.fillStyle=C.bg;cx.fillRect(x-CS*.3,y-CS*.3,CS*.6,CS*.6);
      cx.strokeStyle=col;cx.lineWidth=1.5;cx.strokeRect(x-CS*.3,y-CS*.3,CS*.6,CS*.6);
      if(q.shape){text(cx,String(q.n),x,y-CS*.1,Math.round(CS*.19),col);drawShape(x,y+CS*.15,CS*.21,q.shape,col)}
      else text(cx,String(q.n),x,y+1,Math.round(CS*.24),col);
    }
    // cursor del teclado
    if(!over&&kbd){const X=(sel%N)*CS,Y=((sel/N)|0)*CS;cx.strokeStyle=C.white;cx.lineWidth=1.5;cx.strokeRect(X+1.5,Y+1.5,CS-3,CS-3)}
  }
  let kbd=false;
  cv.draw=render;
  const cellAt=e=>{const p=cv.local(e),x=Math.floor(p.x/CS),y=Math.floor(p.y/CS);return x<0||y<0||x>=N||y>=N?-1:y*N+x};
  cv.pit.addEventListener('pointerdown',e=>{
    e.preventDefault();if(over)return;const c=cellAt(e);if(c<0)return;kbd=false;
    dragging=true;anchor=c;cur=c;try{cv.pit.setPointerCapture(e.pointerId)}catch(_){}render();
  });
  cv.pit.addEventListener('pointermove',e=>{if(!dragging)return;const c=cellAt(e);if(c>=0&&c!==cur){cur=c;api.sfx('move');render()}});
  cv.pit.addEventListener('pointerup',()=>{if(!dragging)return;dragging=false;const a=anchor,b=cur;anchor=cur=-1;commit(a,b)});
  cv.pit.addEventListener('pointercancel',()=>{dragging=false;anchor=cur=-1;render()});
  box.querySelector('.rst').addEventListener('click',()=>{api.sfx('select');setup()});
  for(const b of seg.children)b.addEventListener('click',()=>{lv=b.dataset.v;api.store.set('parcelas:nivel',lv);api.sfx('select');setup()});
  setup();
  return{
    onKey(k){
      if(k==='a'||k==='start'){
        if(over){setup();return}
        kbd=true;
        // A: fija una esquina; A otra vez: cierra la parcela. Sobre una parcela hecha (sin esquina), la borra.
        if(anchor<0){if(owner[sel]>=0)commit(sel,sel);else{anchor=sel;cur=sel;api.sfx('select');render()}}
        else{const a=anchor;anchor=cur=-1;commit(a,sel)}
        return;
      }
      if(over)return;
      const x=sel%N,y=(sel/N)|0;
      if(k==='up'&&y>0)sel-=N;else if(k==='down'&&y<N-1)sel+=N;else if(k==='left'&&x>0)sel--;else if(k==='right'&&x<N-1)sel++;else return;
      kbd=true;if(anchor>=0)cur=sel;api.sfx('move');render();
    },
    canLeave:()=>!started||over,
    destroy(){clearInterval(timer)}
  };
};
}
