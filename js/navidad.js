'use strict';
/* Decoración navideña: gorro en el logo, nieve, guirnalda de luces y adornos del menú. Todo está en este archivo.

   PARA QUITARLA: no hay que hacer nada, desaparece sola al acabar el día HASTA (fecha del dispositivo),
   y vuelve cada año el día DESDE. Para apagarla antes, pon ENCENDIDA en false y sube la versión.
   El juego «Noche de reparto» es aparte y no se ve afectado. */
{
const ENCENDIDA=true;
const DESDE=[12,1],HASTA=[1,6]; // [mes, día], los dos incluidos
const hoy=new Date(),mes=hoy.getMonth()+1,dia=hoy.getDate(),md=mes*100+dia;
if(ENCENDIDA&&(md>=DESDE[0]*100+DESDE[1]||md<=HASTA[0]*100+HASTA[1])){
const calma=matchMedia('(prefers-reduced-motion:reduce)');
const css=document.createElement('style');
css.textContent=`
.machine{position:relative}
.nieve-pared{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.nieve-caja{position:absolute;left:10px;right:10px;top:-9px;height:20px;width:calc(100% - 20px);pointer-events:none;filter:drop-shadow(0 2px 0 #9fb4bd66)}
.brand{position:relative}
.plate{padding-top:20px}
/* medidas en em: el gorro crece con las letras y su borde blanco apoya justo sobre la R */
.gorro{position:absolute;left:-.16em;top:-1.25em;width:1.6em;height:1.28em;padding:0;border:0;background:none;font-size:1em;cursor:pointer;transform:rotate(-7deg);transform-origin:40% 100%;filter:drop-shadow(0 1px 0 #6d5f4a88)}
.gorro::before{content:'';position:absolute;inset:-8px -10px -12px} /* zona de pulsación más amplia */
.gorro svg{display:block;width:100%;height:100%}
.gorro:hover{transform:rotate(-13deg)}.gorro:focus-visible{outline:3px solid var(--red);outline-offset:1px;border-radius:4px}
.stripes{margin-right:6px}
.bezel{position:relative}
.luces{position:absolute;left:0;top:0;width:100%;height:30px;pointer-events:none;z-index:10;overflow:visible}
.luces .l{animation:luz 1.6s steps(1) infinite}.luces .l.b{animation-delay:-.8s}
@keyframes luz{50%{opacity:.38}}
.screen .menu{position:relative;z-index:1}
.nieve-menu{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0}
.fiestas{margin:2px 0 14px;text-align:center;font:11px/1.6 'Press Start 2P',monospace;color:#ff8a7a;text-shadow:0 0 8px #d6452f88}
.fiestas i{font-style:normal;color:var(--ph)}
.semana{position:relative;overflow:hidden}
.semana .escena{position:absolute;right:14px;top:50%;transform:translateY(-50%);width:210px;height:100px;pointer-events:none;image-rendering:pixelated}
.semana:has(.escena)>span,.semana:has(.escena)>b,.semana:has(.escena)>small,.semana:has(.escena)>i{max-width:calc(100% - 220px)}
.menu>h1{position:relative}
.arbolito{position:absolute;right:4px;top:-8px;width:44px;height:56px;image-rendering:pixelated;pointer-events:none}
@media(max-width:600px){
  .menu>.hint{padding-right:54px}
  .semana .escena{position:static;transform:none;width:100%;max-width:252px;height:auto;aspect-ratio:21/10;justify-self:center;order:-1}
  .semana:has(.escena)>span,.semana:has(.escena)>b,.semana:has(.escena)>small,.semana:has(.escena)>i{max-width:none}
  .nieve-caja{top:-7px}
  body[data-view=juego] :is(.nieve-caja,.luces){display:none}
}
@media(hover:none) and (pointer:coarse){body[data-view=juego] :is(.nieve-caja,.luces){display:none}}
@media(prefers-reduced-motion:reduce){.luces .l{animation:none}}`;
document.head.append(css);

/* ---------- Gorro en la R del logo: al pulsarlo suena un villancico y nieva más fuerte ---------- */
const GORRO=['.......RRRR....','.....RRRRRRRR..','....RRRRRRRRRR.','...RRRRRRRrrRRR','..RRRRRRRr..rRR','..RRRRRRRr..WWW','.RRRRRRRRR.WWWW','.RRRRRRRRRrWWWW','.rRRRRRRRRr.WW.','WWWWWWWWWWWW...','WWWWWWWWWWWW...','wwwwwwwwwwww...'];
const COL={R:'#d6452f',r:'#9c2d1c',W:'#ffffff',w:'#d5dde0'};
const svgPix=(rows,col)=>`<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${rows.map((r,y)=>[...r].map((c,x)=>col[c]?`<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${col[c]}"/>`:'').join('')).join('')}</svg>`;
const marca=document.querySelector('.brand'),gorro=document.createElement('button');
gorro.type='button';gorro.className='gorro';gorro.setAttribute('aria-label',T('Tocar un villancico'));gorro.innerHTML=svgPix(GORRO,COL);marca.append(gorro);
// «Jingle Bells» (J. Pierpont, 1857)
const E5=659,G5=784,C5=523,D5=587,F5=698,q=.19;
const VILLANCICO=[[E5,q],[E5,q],[E5,q*2],[E5,q],[E5,q],[E5,q*2],[E5,q],[G5,q],[C5,q*1.5],[D5,q*.5],[E5,q*4],[F5,q],[F5,q],[F5,q*1.5],[F5,q*.5],[F5,q],[E5,q],[E5,q],[E5,q*.5],[E5,q*.5],[G5,q],[G5,q],[F5,q],[D5,q],[C5,q*4]];
let ventisca=0,suena=0;
gorro.addEventListener('click',()=>{const n=performance.now();ventisca=n+6500;if(n<suena)return;suena=n+6500;RC.sfx(VILLANCICO)});

/* ---------- Nieve acumulada sobre la carcasa y guirnalda del monitor ---------- */
const NS='http://www.w3.org/2000/svg',maq=document.querySelector('.machine'),bisel=document.querySelector('.bezel');
const caja=document.createElementNS(NS,'svg'),luces=document.createElementNS(NS,'svg');
caja.setAttribute('class','nieve-caja');luces.setAttribute('class','luces');
for(const s of [caja,luces]){s.setAttribute('aria-hidden','true')}
maq.prepend(caja);bisel.append(luces);
const LUZ=['#ff5a4a','#ffc857','#6fd884','#6fb7ff','#ff8fd0'];
function adornos(){
  const w=Math.round(caja.getBoundingClientRect().width);
  if(w){let d='',s=7;for(let x=0;x<w;x+=6){const e=Math.min(1,x/40,(w-x)/40),a=Math.round((4+3*Math.sin(x*.021)+2*Math.sin(x*.057+1))*e),b=Math.round((5+4*Math.abs(Math.sin(x*.045))+((s=s*16807%2147483647)%3))*e);d+=`M${x} ${9-a}h6v${a+b}h-6z`}
    caja.setAttribute('viewBox',`0 0 ${w} 20`);caja.innerHTML=`<path d="${d}" fill="#fff" shape-rendering="crispEdges"/>`}
  const W=Math.round(bisel.getBoundingClientRect().width);
  if(W){
    const peq=W<560,n=Math.max(4,Math.round(W/(peq?62:96))),paso=(W-24)/n,cae=peq?5:9;let cable='',b='',k=0;
    for(let i=0;i<n;i++){
      const x0=12+i*paso;cable+=`M${x0} 2Q${x0+paso/2} ${2+cae*2} ${x0+paso} 2`;
      for(const f of [.2,.5,.8]){const x=Math.round(x0+paso*f),y=Math.round(2+cae*4*f*(1-f)),c=LUZ[k%5],z=peq?4:6;
        b+=`<rect x="${x-1.5}" y="${y}" width="3" height="3" fill="#1d1a15"/><g class="l${k%2?' b':''}"><rect x="${x-z/2-2}" y="${y+1}" width="${z+4}" height="${z+6}" rx="4" fill="${c}" opacity=".22"/><rect x="${x-z/2}" y="${y+3}" width="${z}" height="${z}" fill="${c}"/><rect x="${x-z/2+1}" y="${y+3+z}" width="${z-2}" height="2" fill="${c}"/><rect x="${x-z/2+1}" y="${y+4}" width="1.5" height="2" fill="#fff" opacity=".8"/></g>`;k++}
    }
    luces.setAttribute('viewBox',`0 0 ${W} 30`);luces.innerHTML=`<path d="${cable}" fill="none" stroke="#1f5a35" stroke-width="2"/>${b}`;
  }
}
new ResizeObserver(adornos).observe(maq);

/* ---------- Nieve que cae: en la pared y, muy suave, dentro de la pantalla del menú ---------- */
const pared=document.createElement('canvas');pared.className='nieve-pared';pared.setAttribute('aria-hidden','true');document.body.append(pared);
const capas=[];
function capa(cv,n,color,alfa){const c={cv,cx:cv.getContext('2d'),n,color,alfa,w:0,h:0,f:[]};
  c.mide=()=>{const r=cv.getBoundingClientRect();c.w=cv.width=Math.max(1,Math.round(r.width));c.h=cv.height=Math.max(1,Math.round(r.height))};
  c.mide();for(let i=0;i<n*4;i++)c.f.push({x:Math.random(),y:Math.random()*c.h,v:16+Math.random()*34,p:Math.random()*6,z:2+Math.floor(Math.random()*3)});capas.push(c);return c}
capa(pared,46,'#fff',.95);
let menuCapa=null,escena=null,escenaTipo='reparto',arbol=null,ult=0,t=0;
function pintaNieve(c,dt){
  const {cx,w,h}=c,fuerte=performance.now()<ventisca,n=fuerte?c.n*4:c.n,m=fuerte?2.4:1;
  cx.clearRect(0,0,w,h);cx.fillStyle=c.color;cx.globalAlpha=c.alfa;
  for(let i=0;i<n;i++){const f=c.f[i];f.y+=f.v*m*dt;if(f.y>h){f.y=-4;f.x=Math.random()}
    cx.fillRect(Math.round((f.x*w+Math.sin(t*.7+f.p)*14)/2)*2,Math.round(f.y/2)*2,f.z,f.z)}
}
const ARBOL=['.....Y.....','....YYY....','.....Y.....','.....g.....','....gGg....','...gG1Gg...','....gGg....','...gGGGg...','..g2GGG3g..','...gGGGg...','..gGG1GGg..','.gGGGGGG4g.','..gGG3GGg..','.g2GGGGGGg.','gGGGG4GGG1g','.....T.....','.....T.....'];
function pintaArbol(){
  const cx=arbol.getContext('2d'),f=Math.floor(t*2),C={Y:'#ffc857',g:'#8ef5a0',G:'#2f7a45',T:'#a9743c'};cx.clearRect(0,0,11,17);
  ARBOL.forEach((r,y)=>[...r].forEach((c,x)=>{const n=Number(c),k=n?LUZ[(n+f)%5]:C[c];if(k){cx.fillStyle=k;cx.fillRect(x,y,1,1)}}));
}
function pintaEscena(){
  const cx=escena.getContext('2d');cx.clearRect(0,0,105,50);
  if(escenaTipo==='belen'){
    // la estrella con su cola, unas dunas y la caravana de los Reyes
    const sx=90,sy=8+Math.round(Math.sin(t*1.6));
    for(let i=0;i<16;i++){cx.globalAlpha=(1-i/16)*.6;cx.fillStyle='#ffc857';cx.fillRect(sx-3-i*1.5,sy-2-i*.5,1,1)}
    cx.globalAlpha=1;cx.fillStyle='#fff';cx.fillRect(sx,sy-4,1,9);cx.fillRect(sx-4,sy,9,1);cx.fillRect(sx-1,sy-1,3,3);
    cx.fillStyle='#4a3657';for(let x=0;x<105;x++){const y=40+Math.round(Math.sin(x/14)*2);cx.fillRect(x,y,1,50-y)}
    cx.fillStyle='#c9a160';cx.fillRect(0,46,105,4);
    RC.caravana(cx,10+Math.round(Math.sin(t*.7)*4),23,t);
    return;
  }
  cx.fillStyle='#fdf3cf';cx.fillRect(74,3,14,22);cx.fillRect(70,7,22,14);cx.fillRect(72,5,18,18);cx.fillStyle='#e2d3a0';cx.fillRect(76,9,3,3);cx.fillRect(83,15,4,3);
  // tejados con nieve y chimeneas
  for(const [x,w,h,l] of [[2,24,9,1],[32,28,12,0],[66,22,8,1],[92,24,12,1]]){
    cx.fillStyle='#a4513f';cx.fillRect(x+w-8,50-h-11,5,8);cx.fillStyle='#fff';cx.fillRect(x+w-9,50-h-12,7,2);
    for(let i=0;i<7;i++){cx.fillStyle=i<4?'#fff':'#bcd6dc';const m=(i+1)/7*(w/2+1);cx.fillRect(Math.round(x+w/2-m),50-h-7+i,Math.round(m*2),1)}
    cx.fillStyle='#244a50';cx.fillRect(x,50-h,w,h);cx.fillStyle=l?'#ffc857':'#122a2c';for(let k=x+4;k<x+w-5;k+=7)cx.fillRect(k,50-h+3,4,4);
  }
  RC.trineo(cx,8+Math.round(Math.sin(t*.8)*5),6+Math.round(Math.sin(t*1.9)*1.5),t);
}
function cuadro(ms){
  requestAnimationFrame(cuadro);
  if(ms-ult<33||document.hidden||document.body.dataset.view==='juego')return; // jugando, la decoración se para
  const dt=Math.min(.1,(ms-ult)/1000);ult=ms;t+=dt;
  for(const c of capas)if(c.cv.isConnected)pintaNieve(c,dt);
  if(arbol&&arbol.isConnected)pintaArbol();
  if(escena&&escena.isConnected)pintaEscena();
}
addEventListener('resize',()=>{for(const c of capas)if(c.cv.isConnected)c.mide()});
// Al empezar una partida se borra la nieve de la pared para que no se quede congelada
new MutationObserver(()=>{if(document.body.dataset.view==='juego')capas[0].cx.clearRect(0,0,capas[0].w,capas[0].h)}).observe(document.body,{attributes:true,attributeFilter:['data-view']});

/* ---------- Adornos del menú (lo llama showMenu cada vez que lo dibuja) ---------- */
RC.navidad={menu(pantalla){
  const menu=pantalla.querySelector('.menu');if(!menu)return;
  const lienzo=(c,w,h)=>{const e=document.createElement('canvas');e.className=c;e.width=w;e.height=h;e.setAttribute('aria-hidden','true');return e};
  const f=document.createElement('p');f.className='fiestas';
  f.innerHTML=`<i aria-hidden="true">*</i> ${mes===12?(dia<=25?T('¡Feliz Navidad!'):T('¡Felices fiestas!')):dia<6?T('¡Feliz {0}!',hoy.getFullYear()):T('¡Felices Reyes!')} <i aria-hidden="true">*</i>`;
  menu.prepend(f);
  // escena animada en el recuadro del juego de la semana si toca un juego navideño
  escena=null;const sem=menu.querySelector('.semana[data-id=reparto],.semana[data-id=belen]');
  if(sem&&(sem.dataset.id==='belen'?RC.caravana:RC.trineo)){escenaTipo=sem.dataset.id;escena=lienzo('escena',105,50);sem.append(escena);pintaEscena()}
  arbol=lienzo('arbolito',11,17);menu.querySelector('h1').append(arbol);pintaArbol();
  if(menuCapa)capas.splice(capas.indexOf(menuCapa),1);
  const nm=lienzo('nieve-menu',1,1);pantalla.prepend(nm);menuCapa=capa(nm,30,'#8ef5a0',.3);
  if(calma.matches)for(const c of capas)pintaNieve(c,0);
}};
if(!calma.matches)requestAnimationFrame(cuadro);
}
}
