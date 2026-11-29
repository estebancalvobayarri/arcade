'use strict';
/* Núcleo de Retrocade: sonido, bucle, entrada, catálogo, rutas y la "api" que reciben los juegos.
   Cada juego vive en js/juegos/<id>.js y se registra así:
     RC.make['<id>'] = function(api){ ...; return { onKey(tecla, jugador, repetida){}, destroy(){} } }  */
window.RC={make:{}};
{
const C=RC.C={bg:'#0b1711',ph:'#8ef5a0',ph2:'#4fbf6a',dim:'#1f3a29',amb:'#ffc857',org:'#ff9a3c',red:'#ff5a4a',blu:'#6fb7ff',pink:'#ff8fd0',vio:'#a99bff',white:'#e8ffe9'};
const screen=document.getElementById('screen');
const store={get(k,d){try{const v=localStorage.getItem('rc:'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('rc:'+k,JSON.stringify(v))}catch(e){}}};
const settings={sound:store.get('sound',true),crt:store.get('crt',true)};

/* ---------- Sonido chiptune (Web Audio) ---------- */
const SOUNDS={move:[[440,.04]],select:[[660,.06],[990,.09]],place:[[520,.07]],cpu:[[330,.07]],win:[[523,.09],[659,.09],[784,.09],[1047,.2]],lose:[[392,.14],[330,.14],[262,.3,'sawtooth']],draw:[[440,.1],[0,.05],[440,.1]],eat:[[880,.04],[1320,.06]],die:[[220,.12,'sawtooth'],[150,.3,'sawtooth']],pause:[[600,.05],[400,.05]],
  hit:[[480,.04]],wall:[[240,.03]],point:[[988,.05],[1319,.08]],shoot:[[1200,.03],[700,.05]],boom:[[140,.1,'sawtooth'],[90,.18,'sawtooth']],flap:[[520,.03],[760,.04]],line:[[523,.06],[659,.06],[784,.06],[1047,.1]],rotate:[[740,.025]],drop:[[160,.06]],brick:[[620,.04]],ufo:[[300,.06],[360,.06]]};
let ac=null;
function sfx(name){
  if(!settings.sound)return;
  try{
    if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
    let t=ac.currentTime;
    for(const [f,d,type] of (Array.isArray(name)?name:SOUNDS[name])||[]){
      if(f){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'square';o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
      t+=d;
    }
  }catch(e){}
}

/* ---------- Bucle de juego ---------- */
function makeLoop(step){
  let raf=0,last=0,on=false;
  function frame(t){if(!on)return;const dt=last?Math.min(100,t-last):0;last=t;step(dt);raf=requestAnimationFrame(frame)}
  return{start(){if(on)return;on=true;last=0;raf=requestAnimationFrame(frame)},stop(){on=false;cancelAnimationFrame(raf)}};
}
RC.makeLoop=makeLoop;

/* ---------- Utilidades de dibujo ---------- */
RC.text=(cx,s,x,y,size,color,align='center')=>{cx.font=`${size}px 'Press Start 2P',monospace`;cx.fillStyle=color;cx.textAlign=align;cx.textBaseline='middle';cx.fillText(s,x,y)};
RC.sprite=(cx,rows,x,y,px,color)=>{cx.fillStyle=color;for(let r=0;r<rows.length;r++)for(let c=0;c<rows[r].length;c++)if(rows[r][c]==='#')cx.fillRect(x+c*px,y+r*px,px,px)};
RC.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- Catálogo ---------- */
const LEVELS=['Nivel 1 · Lógica y cuadrícula','Nivel 2 · Acción y reflejos','Nivel 3 · Arcade clásico'];
const GAMES=[
  {lvl:0,id:'tres-en-raya',name:'Tres en raya',desc:'Contra la máquina o a dos jugadores.',duo:1,rec:n=>`mejor racha ${n}`},
  {lvl:0,id:'minas',name:'Minas',desc:'Despeja el campo sin pisar ninguna.',rec:n=>`${n} victorias`},
  {lvl:0,id:'cuatro-en-linea',name:'Cuatro en línea',desc:'Deja caer fichas y alinea cuatro.',duo:1,rec:n=>`${n} victorias`},
  {lvl:0,id:'memoria',name:'Memoria de colores',desc:'Repite la secuencia, cada vez más larga.',duo:1},
  {lvl:1,id:'serpiente',name:'Serpiente',desc:'Come, crece y no te muerdas. Duelo a dos.',duo:1},
  {lvl:1,id:'paletas',name:'Paletas',desc:'El tenis de mesa de toda la vida.',duo:1,rec:n=>`${n} victorias`},
  {lvl:1,id:'rompemuros',name:'Rompemuros',desc:'Pelota, pala y un muro de ladrillos.'},
  {lvl:1,id:'pajaro',name:'Pájaro saltarín',desc:'Aletea entre las tuberías.'},
  {lvl:2,id:'invasores',name:'Invasores',desc:'Oleadas de alienígenas en formación.'},
  {lvl:2,id:'bloques',name:'Bloques',desc:'Encaja piezas y completa líneas.'},
  {lvl:2,id:'rocas',name:'Rocas espaciales',desc:'Gira, dispara y esquiva.'}
];

/* ---------- Pantallas y rutas (#inicio, #<id>) ---------- */
let cur=null,curApi=null,curKey=null;
function go(id){if(location.hash.slice(1)!==id)location.hash=id;route()}
function route(){
  const h=location.hash.slice(1);
  const g=GAMES.find(x=>x.id===h&&RC.make[x.id]);
  const key=g?g.id:'inicio';
  if(key===curKey)return;
  curKey=key;
  if(cur){try{cur.destroy&&cur.destroy()}catch(e){}cur=null}
  if(curApi){curApi._clean.forEach(f=>{try{f()}catch(e){}});curApi=null}
  held.clear();
  if(g)openGame(g);else showMenu();
}
function showMenu(){
  screen.innerHTML=`<div class="menu"><h1>Elige un juego<span class="cur" aria-hidden="true">▮</span></h1><p class="hint">Mueve con la cruceta y pulsa A, o haz clic.</p>${LEVELS.map((l,li)=>`<h2>${l}</h2><ul class="carts">${GAMES.filter(g=>g.lvl===li).map(g=>{const ok=!!RC.make[g.id],n=Number(store.get('rec:'+g.id,0))||0;return `<li><button class="cart" ${ok?`data-id="${g.id}"`:'disabled'}><b>${g.name}</b><small>${g.desc}</small><i>${g.duo?'1–2 jugadores':'1 jugador'} · ${ok?`${n?(g.rec?g.rec(n):`récord ${n}`)+' · ':''}Jugar ▶`:'Próximamente'}</i></button></li>`}).join('')}</ul>`).join('')}</div>`;
  for(const b of screen.querySelectorAll('.cart[data-id]'))b.addEventListener('click',()=>{sfx('select');go(b.dataset.id)});
  const first=screen.querySelector('.cart[data-id]');if(first)first.focus({preventScroll:true});
}
function menuKey(k){
  const list=[...screen.querySelectorAll('.cart[data-id]')];if(!list.length)return;
  let i=list.indexOf(document.activeElement);
  if(k==='a'||k==='start'){(list[i]||list[0]).click();return}
  if(!['up','down','left','right'].includes(k))return;
  const d=(k==='up'||k==='left')?-1:1;
  i=i<0?0:(i+d+list.length)%list.length;
  list[i].focus({preventScroll:true});sfx('move');
}
function openGame(g){
  screen.innerHTML=`<div class="gbar"><button class="back">◀ Menú</button><h1>${g.name}</h1><button class="back pz" hidden>❚❚ Pausa</button><div class="stats" aria-live="polite"></div></div><div class="stage"></div>`;
  const stage=screen.querySelector('.stage'),statsEl=screen.querySelector('.stats');
  screen.querySelector('.back').addEventListener('click',()=>go('inicio'));
  const api={
    stage,sfx,store,C,back:()=>go('inicio'),pauseBtn:screen.querySelector('.pz'),_clean:[],
    onCleanup(f){api._clean.push(f)},
    best(){return Number(store.get('rec:'+g.id,0))||0},
    submit(n){const b=api.best(),isNew=n>b;if(isNew)store.set('rec:'+g.id,n);return{best:Math.max(b,n),prev:b,isNew}},
    setStats(rows){statsEl.textContent='';for(const [l,v] of rows){const s=document.createElement('span'),b=document.createElement('b');s.textContent=l;b.textContent=v;s.append(b);statsEl.append(s)}},
    overlay(title,lines,btns){
      api.hideOverlay();
      const o=document.createElement('div');o.className='ov';
      const h=document.createElement('h3');h.textContent=title;o.append(h);
      for(const t of lines){const p=document.createElement('p');p.textContent=t;o.append(p)}
      const row=document.createElement('div');
      for(const [t,f] of btns){const b=document.createElement('button');b.className='btn';b.textContent=t;b.addEventListener('click',f);row.append(b)}
      o.append(row);stage.append(o);
      const fb=row.querySelector('button');if(fb)fb.focus({preventScroll:true});
    },
    hideOverlay(){const o=stage.querySelector('.ov');if(o)o.remove()},
    // Con un cartel abierto, la cruceta recorre sus botones y A pulsa el elegido.
    navOverlay(k){
      const bs=[...stage.querySelectorAll('.ov button')];if(!bs.length)return false;
      let i=bs.indexOf(document.activeElement);
      if(k==='a'||k==='start'){(bs[i]||bs[0]).click();return true}
      if(!['up','down','left','right'].includes(k))return true;
      i=i<0?0:(i+((k==='up'||k==='left')?-1:1)+bs.length)%bs.length;
      bs[i].focus({preventScroll:true});sfx('move');return true;
    },
    // ¿Está pulsada la tecla? quien: omitido = cualquiera; 1 = J1 (WASD y cruceta); 2 = J2 (flechas).
    down(k,quien){if(quien===1)return held.has(k+':1')||held.has(k+':0');if(quien===2)return held.has(k+':2');return held.has(k+':0')||held.has(k+':1')||held.has(k+':2')},
    // Lienzo con coordenadas lógicas w×h, nítido a cualquier tamaño de pantalla.
    canvas(w,h,maxW=560){
      const pit=document.createElement('div');pit.className='pit';
      pit.style.aspectRatio=`${w}/${h}`;pit.style.width=`min(100%, ${maxW}px, calc(64vh * ${(w/h).toFixed(4)}))`;
      const cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',`Pantalla de ${g.name}`);
      pit.append(cv);stage.prepend(pit);
      const cx=cv.getContext('2d');
      const c={cv,cx,pit,w,h,draw:null,local(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*w,y:(e.clientY-r.top)/r.height*h}}};
      const ro=new ResizeObserver(()=>{const r=pit.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));cx.setTransform(cv.width/w,0,0,cv.height/h,0,0);cx.imageSmoothingEnabled=false;if(c.draw)c.draw()});
      ro.observe(pit);api.onCleanup(()=>ro.disconnect());
      return c;
    },
    // Flujo típico de juego de acción: cartel de inicio (con modos), partida, pausa y fin.
    flow(o){
      let state='ready',mode=o.modes?o.modes[0][1]:1;
      const loop=makeLoop(dt=>{if(state==='play')o.step(dt);if(o.render)o.render()});
      const pz=api.pauseBtn;
      const f={
        get state(){return state},get mode(){return mode},
        intro(){state='ready';loop.stop();pz.hidden=true;o.reset(mode);if(o.render)o.render();api.overlay(o.title,o.lines,(o.modes||[['Empezar',mode]]).map(([t,m])=>[t,()=>{mode=m;f.start()}]))},
        start(){o.reset(mode);state='play';pz.hidden=false;api.hideOverlay();loop.start()},
        pause(){if(state!=='play')return;state='pause';loop.stop();api.sfx('pause');api.overlay('Pausa',['Pulsa A o Espacio para seguir.'],[['Seguir',f.resume],['Reiniciar',f.start],['Menú',api.back]])},
        resume(){if(state!=='pause')return;api.hideOverlay();state='play';loop.start()},
        over(title,lines){state='over';loop.stop();pz.hidden=true;if(o.render)o.render();api.overlay(title,lines,[['Otra vez',f.start]].concat(o.modes?[['Cambiar modo',f.intro]]:[],[['Menú',api.back]]))},
        // Devuelve true si la tecla la ha gestionado el flujo (pausa o carteles).
        key(k){if(state==='play'){if(k==='p'||k==='start'){f.pause();return true}return false}api.navOverlay(k);return true}
      };
      pz.onclick=()=>state==='play'?f.pause():f.resume();
      const onVis=()=>{if(document.hidden)f.pause()};
      document.addEventListener('visibilitychange',onVis);
      api.onCleanup(()=>{loop.stop();document.removeEventListener('visibilitychange',onVis)});
      return f;
    }
  };
  curApi=api;
  cur=RC.make[g.id](api)||{onKey(){}};
}

/* ---------- Entrada: teclado, cruceta y botones ---------- */
// Cada tecla lleva su jugador: 1 = WASD, 2 = flechas, 0 = común (cruceta, Espacio, Esc...).
const KEYMAP={KeyW:['up',1],KeyS:['down',1],KeyA:['left',1],KeyD:['right',1],ArrowUp:['up',2],ArrowDown:['down',2],ArrowLeft:['left',2],ArrowRight:['right',2],Space:['a',0],Enter:['start',0],KeyP:['p',0],KeyF:['f',0],Escape:['b',0]};
const held=new Set();
function press(k,p=0,rep=false){
  if(k==='b'){if(cur){sfx('move');go('inicio')}return}
  if(cur)cur.onKey(k,p,rep);else menuKey(k);
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const m=KEYMAP[e.code];if(!m)return;
  const ae=document.activeElement;
  if((e.code==='Space'||e.code==='Enter')&&ae&&ae.tagName==='BUTTON')return; // el botón enfocado ya hace clic
  e.preventDefault();
  held.add(m[0]+':'+m[1]);
  if(e.repeat&&!['up','down','left','right'].includes(m[0]))return;
  press(m[0],m[1],e.repeat);
});
addEventListener('keyup',e=>{const m=KEYMAP[e.code];if(m)held.delete(m[0]+':'+m[1])});
addEventListener('blur',()=>held.clear());
for(const b of document.querySelectorAll('[data-k]')){
  const k=b.dataset.k,up=()=>held.delete(k+':0');
  b.addEventListener('pointerdown',e=>{e.preventDefault();held.add(k+':0');press(k,0)});
  b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);
  b.addEventListener('click',e=>{if(e.detail===0)press(k,0)});
  b.addEventListener('contextmenu',e=>e.preventDefault());
}
const tSound=document.getElementById('tSound'),tCrt=document.getElementById('tCrt');
function syncToggles(){tSound.setAttribute('aria-pressed',settings.sound);tCrt.setAttribute('aria-pressed',settings.crt);screen.classList.toggle('crt',settings.crt)}
tSound.addEventListener('click',()=>{settings.sound=!settings.sound;store.set('sound',settings.sound);syncToggles();sfx('select')});
tCrt.addEventListener('click',()=>{settings.crt=!settings.crt;store.set('crt',settings.crt);syncToggles()});

syncToggles();
addEventListener('hashchange',route);
document.addEventListener('DOMContentLoaded',route);
}
