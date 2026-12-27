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
const touchDev=matchMedia('(hover:none) and (pointer:coarse)');
const BUZZ={die:70,lose:120};
function sfx(name){
  // vibración corta al morir o perder, en los móviles que la tienen (iPhone no la permite desde la web)
  if(typeof name==='string'&&BUZZ[name]&&touchDev.matches&&navigator.vibrate){try{navigator.vibrate(BUZZ[name])}catch(e){}}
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
RC.makeLoop=makeLoop;RC.sfx=sfx;

/* ---------- Utilidades de dibujo ---------- */
RC.text=(cx,s,x,y,size,color,align='center')=>{cx.font=`${size}px 'Press Start 2P',monospace`;cx.fillStyle=color;cx.textAlign=align;cx.textBaseline='middle';cx.fillText(s,x,y)};
RC.sprite=(cx,rows,x,y,px,color)=>{cx.fillStyle=color;for(let r=0;r<rows.length;r++)for(let c=0;c<rows[r].length;c++)if(rows[r][c]==='#')cx.fillRect(x+c*px,y+r*px,px,px)};
RC.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- Catálogo ---------- */
const LEVELS=[T('Lógica y cuadrícula'),T('Acción y reflejos'),T('Arcade clásico'),T('Juegos navideños')];
// orden de los bloques en el menú: los navideños, primero (el bloque no sale si no hay juegos en temporada)
const LEVEL_ORDER=[3,0,1,2];
const GAMES=[
  {lvl:0,id:'tres-en-raya',name:T('Tres en raya'),desc:T('Contra la máquina o a dos jugadores.'),duo:1,rec:n=>T('mejor racha {0}',n)},
  {lvl:0,id:'minas',name:T('Minas'),desc:T('Despeja el campo sin pisar ninguna.'),rec:n=>T('{0} victorias',n)},
  {lvl:0,id:'cuatro-en-linea',name:T('Cuatro en línea'),desc:T('Deja caer fichas y alinea cuatro.'),duo:1,rec:n=>T('mejor racha {0}',n)},
  {lvl:0,id:'memoria',name:T('Memoria de colores'),desc:T('Repite la secuencia, cada vez más larga.'),duo:1},
  {lvl:0,id:'reversi',name:T('Reversi'),desc:T('Encierra las fichas rivales y dales la vuelta.'),duo:1,rec:n=>T('mejor racha {0}',n)},
  {lvl:0,id:'flota',name:T('Hundir la flota'),desc:T('Agua, tocado y hundido.'),duo:1,rec:n=>T('mejor: {0} disparos',n)},
  {lvl:0,id:'cajas',name:T('Cajas'),desc:T('Empuja cada caja a su sitio.'),rec:n=>T('{0} niveles resueltos',n)},
  {lvl:0,id:'codigo',name:T('Código'),desc:T('Descifra la combinación de colores.')},
  {lvl:0,id:'trazo',name:T('Trazo'),desc:T('Une los números en orden pasando por todas las casillas.'),rec:n=>T('{0} victorias',n)},
  {lvl:0,id:'parcelas',name:T('Parcelas'),desc:T('Divide el terreno en rectángulos según las pistas.'),rec:n=>T('{0} victorias',n)},
  {lvl:1,id:'serpiente',name:T('Serpiente'),desc:T('Come, crece y no te muerdas. Duelo a dos.'),duo:1},
  {lvl:1,id:'paletas',name:T('Paletas'),desc:T('El tenis de mesa de toda la vida.'),duo:1,rec:n=>T('mejor racha {0}',n)},
  {lvl:1,id:'rompemuros',name:T('Rompemuros'),desc:T('Pelota, pala y un muro de ladrillos.')},
  {lvl:1,id:'pajaro',name:T('Pájaro saltarín'),desc:T('Aletea entre las tuberías.')},
  {lvl:1,id:'motos',name:T('Motos de luz'),desc:T('Deja tu estela y encierra al rival.'),duo:1,rec:n=>T('mejor racha {0}',n)},
  {lvl:1,id:'rana',name:T('Rana'),desc:T('Cruza la carretera y el río.')},
  {lvl:3,id:'reparto',name:T('Noche de reparto'),desc:T('Cuela los regalos por las chimeneas desde el trineo.'),especial:true,pagina:'reparto/',temporada:{desde:[12,1,0],hasta:[1,7,1]}},
  {lvl:3,id:'belen',name:T('Camino de Belén'),desc:T('Guía a los Reyes Magos hasta el portal siguiendo la estrella.'),especial:true,pagina:'belen/',temporada:{desde:[12,1,0],hasta:[1,7,1]}},
  {lvl:1,id:'artilleria',name:T('Artillería'),desc:T('Ángulo, potencia y viento: acierta al rival.'),duo:1,rec:n=>T('mejor racha {0}',n)},
  {lvl:2,id:'invasores',name:T('Invasores'),desc:T('Oleadas de alienígenas en formación.')},
  {lvl:2,id:'enjambre',name:T('Enjambre'),desc:T('Insectos en formación que atacan en picado.')},
  {lvl:2,id:'bloques',name:T('Bloques'),desc:T('Encaja piezas y completa líneas.')},
  {lvl:2,id:'rocas',name:T('Rocas espaciales'),desc:T('Gira, dispara y esquiva.')},
  {lvl:2,id:'alunizaje',name:T('Alunizaje'),desc:T('Pósate en la luna sin estrellarte.')},
  {lvl:2,id:'misiles',name:T('Defensa de misiles'),desc:T('Protege las ciudades del bombardeo.')},
  {lvl:2,id:'ciempies',name:T('Ciempiés'),desc:T('Dispara al ciempiés entre las setas.')},
  {lvl:2,id:'laberinto',name:T('Laberinto'),desc:T('Recoge los puntos y esquiva los virus.')}
];
// Juegos de temporada: [mes, día, hora] de inicio (incluida) y de fin (excluida), con la hora del dispositivo.
// Fuera de ese periodo el juego desaparece del menú, del juego de la semana y de los récords (sus récords
// se conservan en la base de datos) y vuelve solo cada año. Noche de reparto: del 1 de diciembre a las 0:00
// al 7 de enero a la 1:00.
function enTemporada(t){
  const n=new Date(),v=(n.getMonth()+1)*1e4+n.getDate()*100+n.getHours();
  const a=t.desde[0]*1e4+t.desde[1]*100+(t.desde[2]||0),b=t.hasta[0]*1e4+t.hasta[1]*100+(t.hasta[2]||0);
  return a<=b?(v>=a&&v<b):(v>=a||v<b);
}
for(let i=GAMES.length-1;i>=0;i--)if(GAMES[i].temporada&&!enTemporada(GAMES[i].temporada))GAMES.splice(i,1);

/* ---------- Récords online (Supabase) ---------- */
// La clave publicable es pública por diseño: la tabla solo se puede leer y escribir a través de
// las funciones arcade_top y arcade_submit, que validan cada envío.
const ONLINE={url:'https://cwgzizzuktuhrskbpfze.supabase.co',key:'sb_publishable_H3BWe3vSkAbQVnTSeELftQ_gdLeIcoq'};
const BOARDS={
  'tres-en-raya':{unit:'Racha',what:T('Victorias seguidas contra la máquina.'),variants:[['facil',T('Fácil')],['dificil',T('Difícil')]]},
  'minas':{unit:'Tiempo',asc:true,fmt:n=>n+' s',what:T('Menos tiempo en despejar el campo.'),variants:[['facil',T('Fácil')],['medio',T('Medio')],['dificil',T('Difícil')]]},
  'cuatro-en-linea':{unit:'Racha',what:T('Victorias seguidas contra la máquina.'),variants:[['facil',T('Fácil')],['normal',T('Normal')],['dificil',T('Difícil')]]},
  'memoria':{unit:'Rondas',what:T('Rondas completadas en modo 1 jugador.')},
  'serpiente':{unit:'Puntos',what:T('Fruta comida en modo 1 jugador.')},
  'paletas':{unit:'Racha',what:T('Partidas ganadas seguidas contra la máquina.')},
  'reversi':{unit:'Racha',what:T('Victorias seguidas contra la máquina.'),variants:[['facil',T('Fácil')],['normal',T('Normal')],['dificil',T('Difícil')]]},
  'motos':{unit:'Racha',what:T('Rondas ganadas seguidas contra la máquina.')},
  'flota':{unit:'Disparos',asc:true,what:T('Menos disparos para hundir la flota de la máquina.')},
  'codigo':{unit:'Puntos',what:T('Más puntos cuantos menos intentos por código.')},
  'trazo':{unit:'Tiempo',asc:true,fmt:n=>n+' s',what:T('Menos tiempo en completar las 5 partidas del nivel.'),variants:[['facil',T('Fácil')],['normal',T('Normal')],['dificil',T('Difícil')]]},
  'parcelas':{unit:'Tiempo',asc:true,fmt:n=>n+' s',what:T('Menos tiempo en repartir el terreno.'),variants:[['facil',T('Fácil')],['normal',T('Normal')],['dificil',T('Difícil')]]},
  'artilleria':{unit:'Racha',what:T('Rondas ganadas seguidas contra la máquina.')},
  'rompemuros':{unit:'Puntos'},'pajaro':{unit:'Puntos'},'invasores':{unit:'Puntos'},'enjambre':{unit:'Puntos'},'bloques':{unit:'Puntos'},'rocas':{unit:'Puntos'},'rana':{unit:'Puntos'},'reparto':{unit:'Puntos'},'belen':{unit:'Puntos'},'alunizaje':{unit:'Puntos'},'misiles':{unit:'Puntos'},'ciempies':{unit:'Puntos'},'laberinto':{unit:'Puntos'}
};
const fmtScore=(gid,n)=>(BOARDS[gid].fmt||String)(n);
async function rpc(fn,body){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),9000);
  try{
    const r=await fetch(`${ONLINE.url}/rest/v1/rpc/${fn}`,{method:'POST',headers:{apikey:ONLINE.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
    const data=await r.json().catch(()=>null);
    if(!r.ok)throw new Error((data&&data.message)||('Error '+r.status));
    return data;
  }finally{clearTimeout(t)}
}
RC.rpc=rpc;

/* ---------- Contador de visitantes y partidas ---------- */
// Cada dispositivo cuenta una vez como visitante. Las partidas terminadas se apuntan en el dispositivo
// y se envían a Supabase; si no hay conexión, se envían la próxima vez.
let flushing=false;
function countGame(gid){const p=store.get('pend',{});p[gid]=(p[gid]||0)+1;store.set('pend',p);flushCounts()}
async function flushCounts(){
  if(flushing)return;flushing=true;
  try{
    let totals=null;
    if(!store.get('visitante',false)){totals=await rpc('arcade_count',{p_visitor:true});store.set('visitante',true)}
    for(const g of Object.keys(store.get('pend',{}))){
      const n=Math.min(20,store.get('pend',{})[g]||0);if(!n)continue;
      totals=await rpc('arcade_count',{p_game:g,p_games:n});
      const p=store.get('pend',{});p[g]=(p[g]||0)-n;if(p[g]<=0)delete p[g];store.set('pend',p);
    }
    if(!totals)totals=await rpc('arcade_counts',{});
    const el=document.getElementById('counts'),f=n=>Number(n||0).toLocaleString(I18N.locale);
    el.textContent=T('{0} visitantes · {1} partidas jugadas',f(totals.visitantes),f(totals.partidas));el.hidden=false;
  }catch(e){}finally{flushing=false}
}
let boardSel={g:'serpiente',v:''};
// Caja que comprueba si la puntuación entra en el top 25 y, si entra, pide el nombre y la guarda.
// ---- Imágenes para compartir los récords (dibujadas por js/imagen-records.js) ----
const gameName=gid=>(GAMES.find(g=>g.id===gid)||{name:gid}).name;
const variantName=(gid,v)=>{const x=(BOARDS[gid].variants||[]).find(a=>a[0]===v);return x?x[1]:''};
function scoreText(gid,n){
  const u=BOARDS[gid].unit,one=n===1;
  if(u==='Racha')return T('racha de {0}',n);
  if(u==='Tiempo')return one?T('{0} segundo',n):T('{0} segundos',n);
  if(u==='Rondas')return one?T('{0} ronda',n):T('{0} rondas',n);
  if(u==='Disparos')return one?T('{0} disparo',n):T('{0} disparos',n);
  return one?T('{0} punto',n):T('{0} puntos',n);
}
// Botón que prepara la imagen en cuanto se crea (así el móvil deja compartirla al pulsar sin esperas).
function shareImgBtn(label,make,fname,text){
  if(!RC.recImg)return null;
  const b=document.createElement('button');b.type='button';b.className='btn shimg';b.textContent=T('Preparando imagen…');b.disabled=true;
  let blob=null;
  Promise.resolve().then(make).then(x=>{blob=x;b.disabled=false;b.textContent=label}).catch(()=>{b.textContent=T('No se ha podido crear la imagen')});
  b.addEventListener('click',async()=>{
    if(!blob)return;sfx('select');
    const r=await RC.recImg.share(blob,fname,text);
    if(r==='download'){b.textContent=T('✓ Imagen descargada');setTimeout(()=>{b.textContent=label},2500)}
  });
  return b;
}
function recordBox(gid,score,variant=''){
  const B=BOARDS[gid];if(!B||score==null||(!B.asc&&score<=0))return null;
  const box=document.createElement('div');box.className='rbox';
  const p=document.createElement('p');p.textContent=T('Comprobando el top 25 online…');box.append(p);
  const topBtn=()=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=T('Ver top 25');b.addEventListener('click',()=>{boardSel={g:gid,v:variant};go('records')});return b};
  const better=(a,b)=>B.asc?a<b:a>b;
  rpc('arcade_top',{p_game:gid,p_variant:variant}).then(rows=>{
    if(!box.isConnected)return;
    const pos=rows.filter(r=>!better(score,r.score)).length+1;
    if(pos>25){p.textContent=T('Para entrar en el top 25 online hace falta {0}.',fmtScore(gid,rows[24].score));box.append(topBtn());return}
    p.textContent=T('¡Entras en el top 25 online, puesto {0}! Escribe tu nombre:',pos);
    const f=document.createElement('form'),inp=document.createElement('input'),ok=document.createElement('button');
    inp.maxLength=12;inp.required=true;inp.autocomplete='nickname';inp.placeholder=T('Tu nombre');inp.setAttribute('aria-label',T('Tu nombre'));inp.value=store.get('nombre','');
    ok.className='btn';ok.textContent=T('Guardar');f.append(inp,ok);box.append(f);
    inp.focus({preventScroll:true});inp.select();
    f.addEventListener('submit',e=>{
      e.preventDefault();const name=inp.value.trim();if(!name)return;
      ok.disabled=inp.disabled=true;store.set('nombre',name);p.textContent=T('Guardando…');
      rpc('arcade_submit',{p_game:gid,p_variant:variant,p_name:name,p_score:score})
        .then(rank=>{
          p.textContent=T('Guardado: {0}, puesto {1} del top 25.',name,rank);f.remove();
          const gn=gameName(gid),sb=shareImgBtn(T('↗ Compartir mi puesto'),()=>RC.recImg.puesto({game:gn,variant:variantName(gid,variant),name,rank,scoreText:scoreText(gid,score)}),`retrocade-${gid}-puesto-${rank}.png`,T('¡He quedado {0}.º en {1} en Retrocade! ¿Me superas?',rank,gn));
          if(sb)box.append(sb);box.append(topBtn());sfx('win');
        })
        .catch(err=>{p.textContent=T('No se ha podido guardar: ')+err.message;ok.disabled=inp.disabled=false});
    });
  }).catch(()=>{if(box.isConnected)p.textContent=T('No se ha podido conectar con los récords online.')});
  return box;
}
function showBoard(){
  const ids=GAMES.filter(g=>BOARDS[g.id]&&RC.make[g.id]);
  if(!ids.some(g=>g.id===boardSel.g))boardSel={g:ids[0].id,v:''};
  screen.innerHTML=`<div class="gbar"><button class="back">${T('◀ Menú')}</button><h1>${T('Récords online · top 25')}</h1></div><div class="boardv"><div class="opts"><select class="bsel" aria-label="${T('Juego')}">${ids.map(g=>`<option value="${g.id}">${g.name}</option>`).join('')}</select><div class="seg bvar"></div></div><p class="bwhat"></p><ol class="tops" aria-live="polite"></ol><div class="bshare"></div></div>`;
  screen.querySelector('.back').addEventListener('click',()=>go('inicio'));
  const sel=screen.querySelector('.bsel'),seg=screen.querySelector('.bvar'),what=screen.querySelector('.bwhat'),list=screen.querySelector('.tops'),shareSlot=screen.querySelector('.bshare');
  let req=0;
  function load(){
    const B=BOARDS[boardSel.g],vs=B.variants||[];
    if(vs.length&&!vs.some(v=>v[0]===boardSel.v))boardSel.v=vs[0][0];
    if(!vs.length)boardSel.v='';
    sel.value=boardSel.g;
    seg.innerHTML=vs.map(([k,l])=>`<button data-v="${k}" aria-pressed="${k===boardSel.v}">${l}</button>`).join('');
    for(const b of seg.children)b.addEventListener('click',()=>{boardSel.v=b.dataset.v;sfx('move');load()});
    what.textContent=B.what||T('Mejores puntuaciones.');
    list.innerHTML=`<li class="empty">${T('Cargando…')}</li>`;shareSlot.textContent='';
    const my=++req;
    rpc('arcade_top',{p_game:boardSel.g,p_variant:boardSel.v}).then(rows=>{
      if(my!==req)return;list.textContent='';
      if(!rows.length){list.innerHTML=`<li class="empty">${T('Todavía no hay récords. ¡Sé el primero!')}</li>`;return}
      rows.forEach((r,i)=>{
        const li=document.createElement('li');if(i<3)li.className='podio';
        const d=new Date(r.created_at);
        for(const [c,t] of [['pos',i+1+'.'],['nom',r.name],['pts',fmtScore(boardSel.g,r.score)],['fec',isNaN(d)?'':d.toLocaleDateString(I18N.locale,{day:'numeric',month:'short'})]]){const s=document.createElement('span');s.className=c;s.textContent=t;li.append(s)}
        list.append(li);
      });
      const gid=boardSel.g,v=boardSel.v,gn=gameName(gid);
      const sb=shareImgBtn(T('↗ Compartir imagen'),()=>RC.recImg.lista({game:gn,variant:variantName(gid,v),unit:T(BOARDS[gid].unit),rows:rows.map(r=>({name:r.name,score:fmtScore(gid,r.score)})),me:store.get('nombre','')}),`retrocade-top25-${gid}${v?'-'+v:''}.png`,T('Top 25 de {0} en Retrocade. ¿Entras en la lista?',gn));
      if(sb)shareSlot.append(sb);
    }).catch(()=>{if(my===req)list.innerHTML=`<li class="empty">${T('No se ha podido conectar con los récords online.')}</li>`});
  }
  sel.addEventListener('change',()=>{boardSel={g:sel.value,v:''};load()});
  RC.boardKey=k=>{
    if(k==='left'||k==='right'){const i=ids.findIndex(g=>g.id===boardSel.g);boardSel={g:ids[(i+(k==='left'?-1:1)+ids.length)%ids.length].id,v:''};sfx('move');load()}
    else if(k==='up'||k==='down'){const vs=BOARDS[boardSel.g].variants;if(!vs)return;const i=vs.findIndex(v=>v[0]===boardSel.v);boardSel.v=vs[(i+(k==='up'?-1:1)+vs.length)%vs.length][0];sfx('move');load()}
  };
  load();
}

/* ---------- Pantallas y rutas (#inicio, #records, #<id>) ---------- */
let cur=null,curApi=null,curKey=null;
function go(id){if(location.hash.slice(1)!==id)location.hash=id;route()}
function route(){
  const h=location.hash.slice(1);
  const g=GAMES.find(x=>x.id===h&&RC.make[x.id]);
  const key=g?g.id:h==='records'?'records':'inicio';
  if(key===curKey)return;
  curKey=key;document.body.dataset.view=key==='inicio'?'inicio':key==='records'?'records':'juego';gameMode(!!g);
  if(cur){try{cur.destroy&&cur.destroy()}catch(e){}cur=null}
  if(curApi){curApi._clean.forEach(f=>{try{f()}catch(e){}});curApi=null}
  releaseAll();RC.boardKey=null;
  if(g)openGame(g);else if(key==='records')showBoard();else showMenu();
}
// El menú agrupa los juegos por nivel en desplegables; solo puede haber uno abierto a la vez.
// Se recuerda el nivel abierto y, al volver de un juego, se enfoca ese juego.
let lastGame=null;
// Juego de la semana: cambia cada lunes (hora local). Los juegos salen en un orden aleatorio pero fijo
// (igual para todos los jugadores): cada vuelta pasa por todos sin repetir y la siguiente se baraja de nuevo.
const WEEK0=Date.UTC(2026,10,30); // lunes 30-11-2026, primera semana
// Semanas con el juego elegido a mano: número de semana (0 = la del 30-11-2026) → id del juego
const WEEK_PICK={1:'invasores',3:'reparto',4:'belen',5:'belen'}; // 7 al 13-12-2026; Navidad: Noche de reparto 21 al 27-12-2026; Camino de Belén del 28-12-2026 a Reyes (desaparece el 7-1-2027 a la 1:00)
function weekGame(){
  // los juegos especiales (de temporada) solo salen si se eligen a mano: no entran en el sorteo ni alteran su orden
  const list=GAMES.filter(g=>RC.make[g.id]&&!g.especial);if(!list.length)return null;
  const now=new Date(),w=Math.max(0,Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-WEEK0)/864e5/7));
  const order=c=>{let s=(c+1)*2654435761>>>0;const r=()=>(s=(s*1664525+1013904223)>>>0)/4294967296,a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const n=list.length,c=Math.floor(w/n),a=order(c);
  // que no se repita el mismo juego dos semanas seguidas al empezar una vuelta nueva
  if(c>0&&a[0]===order(c-1)[n-1])[a[0],a[1]]=[a[1],a[0]];
  const now0=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()),left=7-Math.round((now0-WEEK0)/864e5)%7;
  // juego elegido a mano para una semana concreta; la semana siguiente no lo repite
  const forced=WEEK_PICK[w],prev=WEEK_PICK[w-1];
  let g=forced&&GAMES.find(x=>x.id===forced&&RC.make[x.id])||a[w%n];
  if(!forced&&prev&&g.id===prev)g=a[(w+1)%n];
  return{g,left};
}
function weekBox(){
  const wk=weekGame();if(!wk)return '';const {g,left}=wk;
  return `<button class="cart semana" data-id="${g.id}"><span class="tag">${T('★ Juego de la semana')}</span><b>${g.name}</b><small>${g.desc}</small><i>${g.duo?T('1–2 jugadores'):T('1 jugador')} · ${T('Jugar ▶')}</i><span class="cambio">${left===1?T('Cambia mañana'):T('Cambia en {0} días',left)}</span></button>`;
}
function showMenu(){
  // Al abrir la página (o volver de los récords) todo empieza plegado y sin ninguna caja resaltada;
  // solo al volver de una partida se reabre su nivel y se enfoca ese juego.
  const openLvl=lastGame?Number(store.get('menuNivel',-1)):-1;
  const cart=g=>{const ok=!!RC.make[g.id],n=Number(store.get('rec:'+g.id,0))||0;return `<li><button class="cart" ${ok?`data-id="${g.id}"`:'disabled'}><b>${g.name}</b><small>${g.desc}</small><i>${g.duo?T('1–2 jugadores'):T('1 jugador')} · ${ok?(n?(g.rec?g.rec(n):T('récord {0}',n))+' · ':'')+T('Jugar ▶'):T('Próximamente')}</i></button></li>`};
  screen.innerHTML=`<div class="menu">${weekBox()}<h1>${T('Elige un juego')}<span class="cur" aria-hidden="true">▮</span></h1><p class="hint"><span class="hk">${T('Mueve con la cruceta y pulsa A, o haz clic.')}</span><span class="ht">${T('Toca un juego para jugar.')}</span></p><button class="cart top25" data-id="records"><b>${T('★ Récords online')}</b><small>${T('El top 25 de cada juego, compartido por todos los jugadores.')}</small></button>${LEVEL_ORDER.map(li=>{const l=LEVELS[li],gs=GAMES.filter(g=>g.lvl===li),on=li===openLvl;if(!gs.length)return '';return `<h2><button class="lvl${li===3?' xmas':''}" data-lvl="${li}" aria-expanded="${on}" aria-controls="lvl${li}"><span class="arr" aria-hidden="true">${on?'▼':'▶'}</span><span>${l}</span><small>${T('{0} juegos',gs.length)}</small></button></h2><ul class="carts" id="lvl${li}"${on?'':' hidden'}>${gs.map(cart).join('')}</ul>`}).join('')}</div>`;
  for(const b of screen.querySelectorAll('.cart[data-id]'))b.addEventListener('click',()=>{sfx('select');if(b.dataset.id!=='records')lastGame=b.dataset.id;go(b.dataset.id)});
  for(const b of screen.querySelectorAll('.lvl'))b.addEventListener('click',()=>toggleLevel(Number(b.dataset.lvl)));
  if(RC.navidad)RC.navidad.menu(screen);
  const back=lastGame&&screen.querySelector(`.carts:not([hidden]) .cart[data-id="${lastGame}"]`);
  if(back)back.focus({preventScroll:true});
  else if(document.activeElement&&screen.contains(document.activeElement))document.activeElement.blur();
}
function toggleLevel(li){
  // los bloques se buscan por su número (data-lvl), no por su posición: el orden del menú puede cambiar
  const btns=[...screen.querySelectorAll('.lvl')],me=btns.find(b=>Number(b.dataset.lvl)===li);if(!me)return;
  const opening=me.getAttribute('aria-expanded')!=='true';
  btns.forEach(b=>{const n=Number(b.dataset.lvl),on=opening&&n===li;b.setAttribute('aria-expanded',on);b.querySelector('.arr').textContent=on?'▼':'▶';document.getElementById('lvl'+n).hidden=!on});
  store.set('menuNivel',opening?li:-1);sfx(opening?'select':'move');
  me.focus({preventScroll:true});
  if(opening)me.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function menuKey(k){
  // recorre los récords, las cabeceras de nivel y los juegos del nivel abierto
  const list=[...screen.querySelectorAll('.menu .cart[data-id],.menu .lvl')].filter(b=>!b.closest('[hidden]'));if(!list.length)return;
  let i=list.indexOf(document.activeElement);
  if(k==='a'||k==='start'){(list[i]||list[0]).click();return}
  if(!['up','down','left','right'].includes(k))return;
  const d=(k==='up'||k==='left')?-1:1;
  i=i<0?0:(i+d+list.length)%list.length;
  list[i].focus({preventScroll:true});list[i].scrollIntoView({block:'nearest'});sfx('move');
}
function openGame(g){
  screen.innerHTML=`<div class="gbar"><button class="back">${T('◀ Menú')}</button><h1>${g.name}</h1><button class="back pz" hidden>${T('❚❚ Pausa')}</button><div class="stats" aria-live="polite"></div></div><div class="stage"></div>`;
  const stage=screen.querySelector('.stage'),statsEl=screen.querySelector('.stats');
  let pending=null;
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
      if(pending){const rb=recordBox(g.id,pending.score,pending.variant);pending=null;if(rb)o.append(rb)}
      o.append(row);
      // en la pantalla de explicación del juego (la que lleva su nombre), opción de compartirlo
      if(title===g.name)o.append(api.shareButton());
      stage.append(o);
      const fb=row.querySelector('button');if(fb)fb.focus({preventScroll:true});
    },
    // Botón "Compartir": en el móvil abre el menú de compartir del sistema (WhatsApp, etc.);
    // si no lo hay, copia el enlace y, si tampoco se puede, abre WhatsApp Web con el mensaje.
    shareButton(){
      const b=document.createElement('button');b.type='button';b.className='shr';b.textContent=T('↗ Compartir este juego');
      b.addEventListener('click',async()=>{
        // si el juego tiene página propia para compartir (con su imagen para WhatsApp y redes), se comparte esa
        // en español se comparte la página española; en otro idioma, la versión en inglés (con su imagen en inglés)
        const base=location.origin+location.pathname,en=window.I18N&&I18N.lang!=='es',url=g.pagina?base+g.pagina+(en?'en/':''):base+(en?'en/':'')+'#'+g.id,text=T('¡Juega a {0} en Retrocade!',g.name);
        sfx('select');
        if(navigator.share){try{await navigator.share({title:T('{0} · Retrocade',g.name),text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
        try{await navigator.clipboard.writeText(`${text} ${url}`);b.textContent=T('¡Enlace copiado!');setTimeout(()=>{b.textContent=T('↗ Compartir este juego')},2200)}
        catch(e){open('https://wa.me/?text='+encodeURIComponent(`${text} ${url}`),'_blank','noopener')}
      });
      return b;
    },
    hideOverlay(){const o=stage.querySelector('.ov');if(o)o.remove()},
    // Récords online: online() hace que el próximo cartel (fin de partida) ofrezca guardar la puntuación;
    // recordBox() devuelve la caja para colocarla donde quiera el juego.
    online(score,variant=''){pending={score,variant}},
    // Suma una partida terminada al contador global.
    played(){countGame(g.id)},
    recordBox(score,variant=''){return recordBox(g.id,score,variant)},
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
      pit.style.aspectRatio=`${w}/${h}`;pit.style.width=`min(100%, ${maxW}px, calc(var(--fit-h, 64vh) * ${(w/h).toFixed(4)}))`; // --fit-h: alto disponible (en el móvil, el de la zona de juego)
      const cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',T('Pantalla de {0}',g.name));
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
        intro(){state='ready';loop.stop();pz.hidden=true;o.reset(mode);if(o.render)o.render();api.overlay(o.title,o.lines,(o.modes||[[T('Empezar'),mode]]).map(([t,m])=>[t,()=>{mode=m;f.start()}]))},
        start(){o.reset(mode);state='play';pz.hidden=false;api.hideOverlay();loop.start()},
        pause(){if(state!=='play')return;state='pause';loop.stop();api.sfx('pause');api.overlay(T('Pausa'),[T('Pulsa A o Espacio para seguir.')],[[T('Seguir'),f.resume],[T('Reiniciar'),f.start],[T('Menú'),api.back]])},
        resume(){if(state!=='pause')return;api.hideOverlay();state='play';loop.start()},
        over(title,lines){api.played();state='over';loop.stop();pz.hidden=true;if(o.render)o.render();api.overlay(title,lines,[[T('Otra vez'),f.start]].concat(o.modes?[[T('Cambiar modo'),f.intro]]:[],[[T('Menú'),api.back]]))},
        // Devuelve true si la tecla la ha gestionado el flujo (pausa o carteles).
        key(k){if(state==='play'){if(k==='p'||k==='start'){f.pause();return true}return false}api.navOverlay(k);return true}
      };
      pz.onclick=()=>state==='play'?f.pause():f.resume();
      const onVis=()=>{if(document.hidden)f.pause()};
      document.addEventListener('visibilitychange',onVis);
      api.onCleanup(()=>{loop.stop();document.removeEventListener('visibilitychange',onVis)});
      api._flow=f;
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
// B (o Esc) vuelve al menú solo si no hay una partida en marcha: en el cartel de inicio, en el de fin de
// partida o fuera de los juegos. Para salir en mitad de una partida está el botón «◀ Menú».
function canLeaveWithB(){
  if(!cur)return true;                                   // récords u otra pantalla sin juego
  if(cur.canLeave)return !!cur.canLeave();               // el juego decide (p. ej. Serpiente)
  if(curApi&&curApi._flow)return ['ready','over'].includes(curApi._flow.state);
  return !!document.querySelector('#screen .stage .ov'); // juegos de tablero: solo con un cartel abierto
}
function press(k,p=0,rep=false){
  if(k==='b'){if(curKey!=='inicio'&&canLeaveWithB()){sfx('move');go('inicio')}return}
  if(cur)cur.onKey(k,p,rep);else if(RC.boardKey)RC.boardKey(k);else menuKey(k);
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.target.closest&&e.target.closest('input,textarea,select'))return; // escribiendo un nombre
  const m=KEYMAP[e.code];if(!m)return;
  const ae=document.activeElement;
  if((e.code==='Space'||e.code==='Enter')&&ae&&ae.tagName==='BUTTON')return; // el botón enfocado ya hace clic
  e.preventDefault();
  held.add(m[0]+':'+m[1]);
  if(e.repeat&&!['up','down','left','right'].includes(m[0]))return;
  press(m[0],m[1],e.repeat);
});
addEventListener('keyup',e=>{const m=KEYMAP[e.code];if(m)held.delete(m[0]+':'+m[1])});
addEventListener('blur',()=>releaseAll());
/* Cruceta táctil: responde a dónde está el dedo dentro de la cruceta, no al botón que tocó primero,
   así que se puede deslizar el pulgar entre direcciones sin levantarlo. En diagonal se mantienen
   pulsadas las dos direcciones (para los juegos de movimiento libre), pero solo se envía una pulsación,
   la del eje dominante, para que los juegos por casillas no den dos pasos. Al mantener una dirección
   se repite como un teclado. */
const dpad=document.querySelector('.dpad'),dBtns={};
for(const b of dpad.querySelectorAll('[data-k]'))dBtns[b.dataset.k]=b;
let dPtr=null,dMain=null,dHeld=[],dRep=0;
function dRelease(){for(const k of dHeld){held.delete(k+':0');dBtns[k].classList.remove('on')}dHeld=[];dMain=null;clearTimeout(dRep)}
function dTrack(e){
  const r=dpad.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);
  let keys=[],main=null;
  if(Math.hypot(x,y)>r.width*.12){
    const ax=Math.abs(x),ay=Math.abs(y),h=x<0?'left':'right',v=y<0?'up':'down';
    main=ax>ay?h:v;keys=[main];
    // diagonal solo si los dos ejes están parejos (sectores de 30°)
    if(Math.min(ax,ay)>Math.max(ax,ay)*.58)keys=[h,v];
  }
  for(const k of dHeld)if(!keys.includes(k)){held.delete(k+':0');dBtns[k].classList.remove('on')}
  for(const k of keys)if(!dHeld.includes(k)){held.add(k+':0');dBtns[k].classList.add('on')}
  dHeld=keys;
  if(main!==dMain){
    dMain=main;clearTimeout(dRep);
    if(main){press(main,0);const rep=()=>{if(dMain!==main)return;press(main,0,true);dRep=setTimeout(rep,90)};dRep=setTimeout(rep,320)}
  }
}
// Un toque nuevo siempre toma el control: si el sistema se tragó el «dedo levantado» del anterior, la cruceta no se queda bloqueada.
dpad.addEventListener('pointerdown',e=>{e.preventDefault();if(dPtr!==null&&dPtr!==e.pointerId)dRelease();dPtr=e.pointerId;try{dpad.setPointerCapture(e.pointerId)}catch(_){}dTrack(e)});
dpad.addEventListener('pointermove',e=>{if(e.pointerId===dPtr)dTrack(e)});
const dEnd=e=>{if(e.pointerId!==dPtr)return;dPtr=null;dRelease()};
dpad.addEventListener('pointerup',dEnd);dpad.addEventListener('pointercancel',dEnd);dpad.addEventListener('lostpointercapture',dEnd);
addEventListener('pointerup',dEnd);addEventListener('pointercancel',dEnd);
for(const b of document.querySelectorAll('[data-k]')){
  const k=b.dataset.k;
  b.addEventListener('click',e=>{if(e.detail===0)press(k,0)}); // con teclado (botón enfocado + Intro)
  b.addEventListener('contextmenu',e=>e.preventDefault());
  if(dBtns[k])continue;
  // A y B: se capturan para que no se suelten si el dedo se mueve un poco
  const up=e=>{held.delete(k+':0');b.classList.remove('on')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}held.add(k+':0');b.classList.add('on');press(k,0)});
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
}
// Suelta todo (teclas, cruceta y botones) cuando la página pierde el foco, se oculta o se cambia de pantalla:
// así nada se queda «pulsado» si el sistema no avisa de que se levantó el dedo o la tecla.
function releaseAll(){held.clear();dPtr=null;dRelease();for(const b of document.querySelectorAll('[data-k].on'))b.classList.remove('on')}
RC.releaseAll=releaseAll;
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
addEventListener('pagehide',releaseAll);
// En Mac, si se suelta una tecla mientras se mantiene Cmd, el navegador no avisa: se suelta todo al soltar Cmd/Ctrl/Alt.
addEventListener('keyup',e=>{if(['Meta','Control','Alt'].includes(e.key))releaseAll()});

/* ---------- Modo juego en el móvil ---------- */
// Mientras se juega: sin zoom (tampoco con dos dedos en iPhone), sin desplazar la página y con la
// pantalla siempre encendida. En el menú y en los récords se puede ampliar como siempre.
const vp=document.querySelector('meta[name=viewport]'),VP=vp.content;
let wake=null,playing=false;
async function keepAwake(){try{if(playing&&!wake&&navigator.wakeLock&&!document.hidden){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}catch(e){wake=null}}
function gameMode(on){
  playing=on;
  vp.content=on?VP+',maximum-scale=1,user-scalable=no':VP;
  if(on){keepAwake();scrollTo(0,0)}else if(wake){wake.release().catch(()=>{});wake=null}
  if(!on)dRelease();
}
document.addEventListener('visibilitychange',keepAwake);
for(const ev of ['gesturestart','gesturechange'])document.addEventListener(ev,e=>{if(playing)e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>{if(playing)e.preventDefault()},{passive:false});
const tSound=document.getElementById('tSound'),tCrt=document.getElementById('tCrt');
// En móvil (misma condición que en el CSS, que oculta el botón) el efecto CRT va siempre activado.
const mobileView=matchMedia('(max-width:600px),(hover:none) and (pointer:coarse)');
function syncToggles(){tSound.setAttribute('aria-pressed',settings.sound);tCrt.setAttribute('aria-pressed',settings.crt);screen.classList.toggle('crt',settings.crt||mobileView.matches)}
mobileView.addEventListener('change',syncToggles);
tSound.addEventListener('click',()=>{settings.sound=!settings.sound;store.set('sound',settings.sound);syncToggles();sfx('select')});
tCrt.addEventListener('click',()=>{settings.crt=!settings.crt;store.set('crt',settings.crt);syncToggles()});

/* ---------- Web instalable (PWA) ---------- */
// Funciona sin conexión gracias a sw.js; los récords online necesitan conexión.
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const tInstall=document.getElementById('tInstall');
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(!standalone)tInstall.hidden=false});
// iPhone/iPad no tienen aviso de instalación: el botón "Instalar app" muestra cómo hacerlo a mano
// (y la primera visita lo explica sola). Si la web ya se abre como app instalada, no sale nada.
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const iosHelp=document.getElementById('iosHelp');
tInstall.addEventListener('click',async()=>{
  if(isIOS){iosHelp.hidden=!iosHelp.hidden;sfx('select');return}
  if(!installEvt)return;
  installEvt.prompt();
  try{await installEvt.userChoice}catch(e){}
  installEvt=null;tInstall.hidden=true;
});
addEventListener('appinstalled',()=>{tInstall.hidden=true});
if(isIOS&&!standalone){
  tInstall.hidden=false;
  if(!store.get('iosAyuda',false))iosHelp.hidden=false;
  document.getElementById('iosClose').addEventListener('click',()=>{iosHelp.hidden=true;store.set('iosAyuda',true)});
}

syncToggles();
addEventListener('hashchange',route);
document.addEventListener('DOMContentLoaded',route);
addEventListener('online',flushCounts);
flushCounts();
}
