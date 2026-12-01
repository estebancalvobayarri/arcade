'use strict';
/* Código: la máquina esconde una combinación de 4 colores (se pueden repetir) y hay 10 intentos.
   Cada intento recibe pistas: cuadro lleno = color en su sitio, cuadro hueco = color en otro sitio.
   Cada código descubierto suma más puntos cuantos menos intentos se gasten; al fallar uno se acaba. */
{
RC.make['codigo']=function(api){
  const C=RC.C,text=RC.text;
  const W=200,H=260,SLOTS=4,TRIES=10,COLS=[C.ph,C.amb,C.red,C.blu,C.pink,C.vio];
  const RH=21,Y0=34,PX=40,PS=24,FX=148;
  const cv=api.canvas(W,H,330),cx=cv.cx;
  let secret,rows,cur,sel,score,round,revealT,t=0;
  function stats(){api.setStats([[T('Puntos'),score],[T('Código'),round],[T('Récord'),api.best()]])}
  function newCode(){secret=Array.from({length:SLOTS},()=>Math.floor(Math.random()*COLS.length));rows=[];cur=[-1,-1,-1,-1];sel=0;revealT=0}
  function reset(){score=0;round=1;newCode();stats()}
  function grade(g){
    let ex=0,co=0;const a=[],b=[];
    for(let i=0;i<SLOTS;i++){if(g[i]===secret[i])ex++;else{a.push(g[i]);b.push(secret[i])}}
    for(const v of a){const j=b.indexOf(v);if(j>=0){co++;b.splice(j,1)}}
    return{ex,co};
  }
  function check(){
    if(flow.state!=='play'||revealT>0)return;
    if(cur.includes(-1)){api.sfx('wall');sel=cur.indexOf(-1);return}
    const r=grade(cur);rows.push({g:cur.slice(),...r});
    if(r.ex===SLOTS){
      const pts=(TRIES+1-rows.length)*10;score+=pts;api.sfx('win');stats();
      revealT=1.6;return;
    }
    if(rows.length>=TRIES){
      api.sfx('lose');revealT=-1;
      const res=api.submit(score);api.online(score);
      return setTimeout(()=>{if(flow.state==='play')flow.over(T('Código no descubierto'),[T('Puntos: {0} · {1} códigos descubiertos',score,round-1),res.isNew?T('¡Nuevo récord!'):T('Récord: {0}',res.best)])},1400);
    }
    api.sfx('place');cur=cur.slice();sel=0;
  }
  function step(dt){
    t+=dt/1000;
    if(revealT>0){revealT-=dt/1000;if(revealT<=0){round++;newCode();stats();api.sfx('select')}}
  }
  function peg(x,y,ci,r){
    if(ci<0){cx.fillStyle=C.dim;cx.fillRect(x-1.5,y-1.5,3,3);return}
    cx.fillStyle=COLS[ci];cx.shadowBlur=5;cx.shadowColor=COLS[ci];
    cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.fill();cx.shadowBlur=0;
  }
  function render(){
    cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
    // código secreto: oculto hasta acertar o agotar los intentos
    const show=revealT!==0;
    cx.strokeStyle=C.ph2;cx.lineWidth=1;cx.strokeRect(PX-14,6,PS*SLOTS+4,20);
    for(let i=0;i<SLOTS;i++){const x=PX+i*PS,y=16;if(show)peg(x,y,secret[i],7);else text(cx,'?',x,y+1,8,C.ph2)}
    text(cx,show&&revealT>0?T('¡BIEN!'):T('CÓDIGO'),FX+20,16,6,show&&revealT>0?C.amb:C.ph2);
    for(let r=0;r<TRIES;r++){
      const y=H-14-r*RH,row=rows[r],active=r===rows.length&&revealT===0&&flow.state==='play';
      if(active){cx.fillStyle=C.dim;cx.globalAlpha=.45;cx.fillRect(4,y-RH/2+1,W-8,RH-2);cx.globalAlpha=1}
      text(cx,String(r+1),12,y+1,6,active?C.amb:C.dim,'center');
      const g=row?row.g:active?cur:null;
      for(let i=0;i<SLOTS;i++){
        const x=PX+i*PS;peg(x,y,g?g[i]:-1,7);
        if(active&&i===sel&&Math.floor(t*3)%2===0){cx.strokeStyle=C.white;cx.lineWidth=1;cx.strokeRect(x-10,y-10,20,20)}
      }
      if(row){
        // pistas en un cuadro de 2×2
        let k=0;
        for(let n=0;n<row.ex;n++,k++){cx.fillStyle=C.white;cx.fillRect(FX+(k%2)*9,y-7+((k/2)|0)*9,6,6)}
        for(let n=0;n<row.co;n++,k++){cx.strokeStyle=C.white;cx.lineWidth=1;cx.strokeRect(FX+(k%2)*9+.5,y-6.5+((k/2)|0)*9,5,5)}
        for(;k<4;k++){cx.fillStyle=C.dim;cx.fillRect(FX+(k%2)*9+2,y-5+((k/2)|0)*9,2,2)}
      }else if(active){text(cx,'A',FX+8,y+1,7,cur.includes(-1)?C.dim:C.amb)}
    }
  }
  cv.draw=render;
  const flow=api.flow({title:T('Código'),lines:[T('Adivina la combinación secreta de 4 colores en 10 intentos (puede haber colores repetidos).'),T('Pistas: cuadro lleno = color en su sitio; hueco = color que está en otro sitio.'),T('←/→ elegir hueco · ↑/↓ cambiar color · A comprobar. En el móvil, toca un hueco para cambiar su color y toca la A de la fila para comprobar.')],reset,step,render});
  function setColor(d){if(cur[sel]<0)cur[sel]=d>0?0:COLS.length-1;else cur[sel]=(cur[sel]+d+COLS.length)%COLS.length;api.sfx('move')}
  cv.pit.addEventListener('pointerdown',e=>{
    e.preventDefault();if(flow.state!=='play'||revealT!==0)return;
    const p=cv.local(e),y=H-14-rows.length*RH;
    if(Math.abs(p.y-y)>RH/2)return;
    if(p.x>=FX-6){check();return}
    const i=Math.round((p.x-PX)/PS);if(i<0||i>=SLOTS)return;
    sel=i;setColor(1);
  });
  flow.intro();
  return{onKey(k){
    if(flow.key(k))return;
    if(revealT!==0)return;
    if(k==='a')check();
    else if(k==='left'){sel=(sel+SLOTS-1)%SLOTS;api.sfx('move')}
    else if(k==='right'){sel=(sel+1)%SLOTS;api.sfx('move')}
    else if(k==='up')setColor(1);else if(k==='down')setColor(-1);
  }};
};
}
