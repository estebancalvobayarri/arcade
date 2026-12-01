'use strict';
/* Minas: tablero aleatorio, la primera casilla nunca es mina, despeje en cadena (flood fill),
   banderas con clic derecho, pulsación larga, tecla F o el modo bandera. */
{
RC.make['minas']=function(api){
  const LV={facil:{w:9,h:9,m:10,n:T('Fácil')},medio:{w:12,h:12,m:24,n:T('Medio')},dificil:{w:16,h:16,m:40,n:T('Difícil')}};
  let lv=api.store.get('minas:nivel','facil');if(!LV[lv])lv='facil';
  let W,H,M,mines,open,flag,cnt,cells,started,over,t0,time,timer=0,left,sel=0,flagMode=false;
  api.stage.innerHTML=`<div class="mine"><div class="opts"><div class="seg">${Object.entries(LV).map(([k,v])=>`<button data-v="${k}">${v.n}</button>`).join('')}</div><button class="btn flg" aria-pressed="false">${T('⚑ Bandera: {0}',T('no'))}</button><button class="btn rst">${T('Nueva partida')}</button></div><div class="mgrid"></div><p class="msg" aria-live="polite"></p><div class="rslot"></div></div>`;
  api.stage.querySelector('.mine').append(api.shareButton());
  const rslot=api.stage.querySelector('.rslot'),grid=api.stage.querySelector('.mgrid'),msg=api.stage.querySelector('.msg'),flg=api.stage.querySelector('.flg'),seg=api.stage.querySelector('.seg');
  const bestKey=()=>'minas:mejor:'+lv;
  const nb=i=>{const x=i%W,y=(i/W)|0,r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H)r.push(ny*W+nx)}return r};
  function setup(){
    const L=LV[lv];W=L.w;H=L.h;M=L.m;
    mines=new Uint8Array(W*H);open=new Uint8Array(W*H);flag=new Uint8Array(W*H);cnt=new Uint8Array(W*H);
    rslot.textContent='';started=false;over=false;time=0;left=W*H-M;clearInterval(timer);
    grid.style.gridTemplateColumns=`repeat(${W},minmax(0,1fr))`;grid.style.width=`min(100%, ${W*34}px)`;
    grid.innerHTML=Array.from({length:W*H},(_,i)=>`<button class="mc" data-i="${i}"></button>`).join('');
    cells=[...grid.children];sel=(H>>1)*W+(W>>1);
    for(const b of seg.children)b.setAttribute('aria-pressed',b.dataset.v===lv);
    msg.textContent=T('Destapa una casilla para empezar: la primera nunca es mina.');
    render();stats();
  }
  function plant(safe){
    const ban=new Set([safe,...nb(safe)]);let n=0;
    while(n<M){const i=Math.floor(Math.random()*W*H);if(mines[i]||ban.has(i))continue;mines[i]=1;n++}
    for(let i=0;i<W*H;i++)cnt[i]=nb(i).reduce((a,j)=>a+mines[j],0);
    started=true;t0=performance.now();msg.textContent=T('Clic derecho, pulsación larga o F para poner bandera.');
    timer=setInterval(()=>{time=Math.floor((performance.now()-t0)/1000);stats()},250);
  }
  // Destapa con despeje en cadena; devuelve true si había mina.
  function reveal(i){
    if(mines[i]){boom(i);return true}
    const q=[i];
    while(q.length){const j=q.pop();if(open[j]||flag[j])continue;open[j]=1;left--;if(!cnt[j])for(const k of nb(j))if(!open[k]&&!mines[k])q.push(k)}
    return false;
  }
  function act(i,asFlag){
    if(over)return;
    if(asFlag){if(open[i])return;flag[i]^=1;api.sfx('move');render();stats();return}
    if(flag[i])return;
    if(!started)plant(i);
    if(open[i]){ // pulsar un número con sus banderas puestas destapa los vecinos
      const ns=nb(i);
      if(!cnt[i]||ns.filter(j=>flag[j]).length!==cnt[i])return;
      for(const j of ns)if(!flag[j]&&!open[j]&&reveal(j))return;
    }else if(reveal(i))return;
    api.sfx('place');render();
    if(left===0)win();
  }
  function boom(i){
    over=true;api.played();clearInterval(timer);api.sfx('die');render(i);
    msg.textContent=T('¡Boom! Has pisado una mina.');stats();
  }
  function win(){
    over=true;api.played();clearInterval(timer);time=Math.floor((performance.now()-t0)/1000);
    for(let i=0;i<W*H;i++)if(mines[i])flag[i]=1;
    render();api.sfx('win');
    const prev=api.store.get(bestKey(),0),nb2=!prev||time<prev;
    if(nb2)api.store.set(bestKey(),time);
    api.submit(api.best()+1);
    msg.textContent=T('¡Campo despejado en {0} s!',time)+(nb2?T(' Nuevo mejor tiempo.'):'');stats();
    const rb=api.recordBox(time,lv);if(rb)rslot.append(rb);
  }
  function render(hit=-1){
    cells.forEach((c,i)=>{
      let cls='mc',t='';
      if(open[i]){cls+=' o';if(cnt[i]){t=cnt[i];cls+=' n'+cnt[i]}}
      else if(over&&mines[i]&&!flag[i]){cls+=' m'+(i===hit?' x':'');t='✹'}
      else if(flag[i]){cls+=' f';t=over&&!mines[i]?'✕':'⚑'}
      c.className=cls;c.textContent=t;
      c.setAttribute('aria-label',open[i]?(cnt[i]?T('{0} minas alrededor',cnt[i]):T('vacía')):flag[i]?T('bandera'):T('tapada'));
    });
  }
  function stats(){
    const f=flag?flag.reduce((a,b)=>a+b,0):0,b=api.store.get(bestKey(),0);
    api.setStats([[T('Minas'),M-f],[T('Tiempo'),time+' s'],[T('Mejor'),b?b+' s':'—']]);
  }
  // Ratón y táctil: clic destapa (o pone bandera en modo bandera), clic derecho o pulsación larga pone bandera.
  let lp=0,lpDone=false;
  grid.addEventListener('click',e=>{const c=e.target.closest('.mc');if(!c)return;if(lpDone){lpDone=false;return}sel=+c.dataset.i;act(sel,flagMode)});
  grid.addEventListener('contextmenu',e=>{const c=e.target.closest('.mc');if(!c)return;e.preventDefault();if(lpDone)return;sel=+c.dataset.i;act(sel,true)});
  grid.addEventListener('pointerdown',e=>{const c=e.target.closest('.mc');if(!c||e.pointerType==='mouse')return;lpDone=false;clearTimeout(lp);lp=setTimeout(()=>{lpDone=true;sel=+c.dataset.i;act(sel,true)},420)});
  for(const ev of['pointerup','pointercancel','pointerleave'])grid.addEventListener(ev,()=>clearTimeout(lp));
  flg.addEventListener('click',()=>{flagMode=!flagMode;flg.setAttribute('aria-pressed',flagMode);flg.textContent=T('⚑ Bandera: {0}',flagMode?T('sí'):T('no'));api.sfx('select')});
  api.stage.querySelector('.rst').addEventListener('click',()=>{api.sfx('select');setup()});
  for(const b of seg.children)b.addEventListener('click',()=>{lv=b.dataset.v;api.store.set('minas:nivel',lv);api.sfx('select');setup()});
  setup();
  cells[sel].focus({preventScroll:true});
  return{
    onKey(k){
      if(k==='f'){act(sel,true);return}
      if(k==='a'||k==='start'){if(over)setup();else act(sel,flagMode);return}
      const x=sel%W,y=(sel/W)|0;
      if(k==='up'&&y>0)sel-=W;if(k==='down'&&y<H-1)sel+=W;if(k==='left'&&x>0)sel--;if(k==='right'&&x<W-1)sel++;
      cells[sel].focus({preventScroll:true});
    },
    destroy(){clearInterval(timer);clearTimeout(lp)}
  };
};
}
