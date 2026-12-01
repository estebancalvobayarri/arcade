'use strict';
/* Memoria de colores: la máquina enseña una secuencia de luces y sonidos cada vez más larga.
   A dobles, los dos jugadores repiten por turnos la misma secuencia; pierde el primero que falla. */
{
RC.make['memoria']=function(api){
  // Orden en la cuadrícula: arriba-izq, arriba-dcha, abajo-izq, abajo-dcha. Cada uno con su flecha.
  const PADS=[{n:T('verde'),c:'#8ef5a0',f:329.63,k:'up',a:'▲'},{n:T('rojo'),c:'#ff5a4a',f:261.63,k:'right',a:'▶'},{n:T('amarillo'),c:'#ffc857',f:220,k:'left',a:'◀'},{n:T('azul'),c:'#6fb7ff',f:164.81,k:'down',a:'▼'}];
  api.stage.innerHTML=`<div class="simon">${PADS.map((p,i)=>`<button class="pad" data-i="${i}" style="--c:${p.c}" aria-label="${p.n} (${p.a})">${p.a}</button>`).join('')}<div class="core"><b class="t1">${T('Memoria')}</b><span class="t2"></span></div></div><p class="ctl">${T('Repite la secuencia con clic o con las flechas.')}</p>`;
  const pads=[...api.stage.querySelectorAll('.pad')],t1=api.stage.querySelector('.t1'),t2=api.stage.querySelector('.t2');
  let seq=[],pos=0,phase='idle',players=1,turn=1,wins=[0,0],timers=[];
  const later=(f,ms)=>timers.push(setTimeout(f,ms));
  const clearAll=()=>{timers.forEach(clearTimeout);timers=[]};
  const round=()=>seq.length;
  function stats(){
    if(players===1)api.setStats([[T('Ronda'),round()],[T('Récord'),api.best()]]);
    else api.setStats([[T('Ronda'),round()],[T('Turno'),phase==='idle'?'—':'J'+turn],[T('Victorias'),`${wins[0]}–${wins[1]}`]]);
  }
  function core(a,b){t1.textContent=a;t2.textContent=b}
  function light(i,ms){
    const p=pads[i];p.classList.add('lit');
    api.sfx([[PADS[i].f,ms/1000,'triangle']]);
    later(()=>p.classList.remove('lit'),ms);
  }
  function show(){
    phase='show';stats();
    core(players===2?'J'+turn:T('Ronda ')+round(),T('Mira…'));
    const on=Math.max(170,430-round()*14),gap=Math.max(70,140-round()*4);
    seq.forEach((v,k)=>later(()=>light(v,on),600+k*(on+gap)));
    later(()=>{phase='input';pos=0;core(players===2?'J'+turn:T('Ronda ')+round(),T('¡Tu turno!'))},600+seq.length*(on+gap));
  }
  function grow(){seq.push(Math.floor(Math.random()*4));turn=1;show()}
  function input(i){
    if(phase!=='input')return;
    light(i,220);
    if(i!==seq[pos])return fail();
    pos++;
    if(pos<seq.length)return;
    phase='wait';
    if(players===2&&turn===1){turn=2;core(T('¡Bien!'),T('Ahora J2'));later(show,700);return}
    core(T('¡Bien!'),'');later(grow,800);
  }
  function fail(){
    phase='over';api.played();clearAll();api.sfx('lose');
    pads.forEach(p=>p.classList.add('lit'));later(()=>pads.forEach(p=>p.classList.remove('lit')),400);
    const reached=round()-1;
    if(players===1){
      const r=api.submit(reached);api.online(reached);
      core(T('Fallo'),'');stats();
      api.overlay(T('¡Fallo!'),[T('Has completado {0} {1}.',reached,reached===1?T('ronda'):T('rondas')),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)],[[T('Otra vez'),start],[T('Cambiar modo'),intro],[T('Menú'),api.back]]);
    }else{
      const w=turn===1?2:1;wins[w-1]++;
      core(T('Gana J{0}',w),'');stats();
      api.overlay(T('¡Gana J{0}!',w),[T('J{0} ha fallado en la ronda {1}.',turn,round()),T('Victorias: J1 {0} – {1} J2',wins[0],wins[1])],[[T('Otra vez'),start],[T('Cambiar modo'),intro],[T('Menú'),api.back]]);
    }
  }
  function start(){api.hideOverlay();clearAll();seq=[];grow()}
  function choose(n){if(n!==players){players=n;wins=[0,0]}start()}
  function intro(){
    clearAll();phase='idle';seq=[];core(T('Memoria'),'');stats();
    api.overlay(T('Memoria de colores'),[T('Mira la secuencia y repítela. Cada ronda añade un color.'),T('A dobles, los dos repetís la misma secuencia por turnos: pierde quien falle primero.')],[[T('1 jugador'),()=>choose(1)],[T('2 jugadores'),()=>choose(2)]]);
  }
  pads.forEach((p,i)=>p.addEventListener('pointerdown',e=>{e.preventDefault();input(i)}));
  pads.forEach((p,i)=>p.addEventListener('click',e=>{if(e.detail===0)input(i)}));
  intro();
  return{
    onKey(k){
      if(phase==='idle'||phase==='over'){api.navOverlay(k);return}
      const i=PADS.findIndex(p=>p.k===k);if(i>=0)input(i);
    },
    destroy:clearAll
  };
};
}
