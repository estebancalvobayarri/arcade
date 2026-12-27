'use strict';
/* Camino de Belén: los tres Reyes Magos cruzan de noche el desierto en sus camellos siguiendo la estrella.
   La caravana avanza sola; tú haces saltar (más alto si mantienes) y agacharse al camello que va delante,
   y los otros dos repiten su camino. Hay cuatro tramos (desierto, oasis, Jerusalén y Belén) y al final de
   cada vuelta la estrella se detiene sobre el portal y los Reyes entregan oro, incienso y mirra.
   Si te alejas de los destellos de la estrella, su luz se apaga y la noche no deja ver lo que viene. */
{
// Camello (24×16), mirando a la derecha. m = manta del color del rey
const CAM_PAL={c:'#c8954f',d:'#9a6a35',K:'#1a120c',t:'#ffc857'};
const CAMELLO=[
'...................dd...',
'..................dccc..',
'..................ccKc..',
'..................cccc..',
'...................ccd..',
'.......mmmm.......cc....',
'......mmmmmm......cc....',
'.....dcccccct....ccd....',
'....dcccccccccccccc.....',
'...dccccccccccccccc.....',
'..ddcccccccccccccd......',
'....dccccccccccdd.......'];
const PATAS=[
['....cc..cc....cc..cc....','....cc..cc....cc..cc....','....c...c.....c...c.....','...dd..dd....dd..dd.....'],
['.....cc.cc....cc.cc.....','.....cc.c.....c..cc.....','....c....c...c....c.....','...dd....dd.dd....dd....']];
// Rey (11×13): G corona, S piel, B barba, P manto, p sombra, W ribete, O regalo en las manos
const REY=[
'...G.G.G...',
'...GGGGG...',
'...SSSSS...',
'...SSSKS...',
'...BSSSS...',
'...BBBBB...',
'....BBB....',
'..PPPPPPP..',
'.PPPWPPPPO.',
'.PPPWPPPOO.',
'.pPPWPPPP..',
'.ppPPPPPP..',
'..ppppppp..'];
// Melchor (oro), Gaspar (incienso) y Baltasar (mirra)
const REYES=[
  {G:'#ffc857',S:'#ffd0a0',K:'#1a120c',B:'#f4f4f4',P:'#7a4bc2',p:'#553192',W:'#ffc857',O:'#ffc857',m:'#7a4bc2'},
  {G:'#ffc857',S:'#ffd0a0',K:'#1a120c',B:'#8a4a24',P:'#2f8f4e',p:'#1f6337',W:'#ffe9a8',O:'#c9c9c9',m:'#2f8f4e'},
  {G:'#ffc857',S:'#7a4a2a',K:'#1a120c',B:'#2a1a10',P:'#c0392b',p:'#8e2a1f',W:'#ffc857',O:'#b27bd6',m:'#c0392b'}];
// Regalos y objetos (8×7)
const OBJ={
  oro:{pal:{G:'#ffc857',g:'#b5832a',W:'#fff6d0'},rows:['.GGGGGG.','GggGGggG','GGGWWGGG','GggGGggG','GggggggG','.GGGGGG.','........']},
  incienso:{pal:{W:'#e6e6e6',s:'#9aa0a6',S:'#6b7178',h:'#ffffff'},rows:['...W.h..','....W.h.','...ss...','..ssss..','.SssssS.','..SSSS..','...SS...']},
  mirra:{pal:{v:'#b27bd6',V:'#e2c4f5',d:'#7a4b99'},rows:['..dddd..','...vv...','..vvvv..','.vvVvvv.','.vvVvvv.','.vvvvvd.','..dddd..']},
  datiles:{pal:{b:'#8a4a24',B:'#b06a34',g:'#4fbf6a'},rows:['...g....','..g.g...','.bB.bB..','bBbbBb..','.bBbBb..','..bb....','........']},
  odre:{pal:{u:'#6fb7ff',U:'#3f7fc4',w:'#d8ecff',k:'#5c3a22'},rows:['...kk...','..uuuu..','.uwuuuu.','uuwuuuuU','uuuuuuuU','.uuuuuU.','..UUUU..']}};
function pinta(cx,rows,x,y,pal){for(let r=0;r<rows.length;r++){const row=rows[r];for(let c=0;c<row.length;c++){const k=pal[row[c]];if(k){cx.fillStyle=k;cx.fillRect(x+c,y+r,1,1)}}}}

// Caravana completa (3 camellos con sus reyes, unos 76×23), también la usa el recuadro del juego de la semana
RC.caravana=(cx,x,y,t=0)=>{
  const f=Math.floor(t*6)%2;
  for(let i=2;i>=0;i--){
    const px=x+(2-i)*26,py=y+(Math.floor(t*6+i)%2);
    const pal=Object.assign({},CAM_PAL,{m:REYES[i].m});
    pinta(cx,CAMELLO,px,py+7,pal);pinta(cx,PATAS[(f+i)%2],px,py+19,pal);pinta(cx,REY,px+5,py,REYES[i]);
  }
};

RC.make['belen']=function(api){
  const C=RC.C,text=RC.text,clamp=RC.clamp;
  const W=256,H=152,SUELO=132,LX=70,GAP_REY=30,GRAV=900,SALTO=255,ALTO=25,ALTO_AG=18,VIDAS_MAX=5;
  const TRAMOS=[{id:'desierto',n:T('El desierto'),len:1500},{id:'oasis',n:T('El oasis'),len:1300},{id:'jerusalen',n:T('Jerusalén'),len:1300},{id:'belen',n:T('Belén'),len:1100}];
  const VUELTA=TRAMOS.reduce((a,b)=>a+b.len,0);
  const cv=api.canvas(W,H,660),cx=cv.cx;
  const estrellas=Array.from({length:60},()=>({x:Math.random()*W,y:Math.random()*84,b:Math.random()<.2,f:Math.random()*6}));
  let score,lives,vuelta,dist,vel,h,vy,suelo,agacha,holdT,buffer,hist,obs,items,parts,avisos,proxObs,proxItem,regalosTramo,regalos,luz,inv,fin,t,llegada,estrellaX,portal,banner,tramoAct,portalEn;

  const tramoDe=d=>{let x=d%VUELTA;for(let i=0;i<TRAMOS.length;i++){if(x<TRAMOS[i].len)return i;x-=TRAMOS[i].len}return TRAMOS.length-1};
  const inicioTramo=i=>TRAMOS.slice(0,i).reduce((a,b)=>a+b.len,0);
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Vuelta'),vuelta],[T('Récord'),api.best()]])}
  function reset(){
    score=0;lives=3;vuelta=1;dist=0;vel=74;h=0;vy=0;suelo=true;agacha=false;holdT=0;buffer=0;hist=[];obs=[];items=[];parts=[];avisos=[];
    proxObs=260;proxItem=140;regalos={oro:false,incienso:false,mirra:false};regalosTramo=[0,0,0,0].map((_,i)=>inicioTramo(i)+TRAMOS[i].len*(.3+Math.random()*.3));
    luz=1;inv=0;fin=0;t=0;llegada=0;estrellaX=205;portal=null;tramoAct=-1;banner=null;portalEn=VUELTA-300;stats();
  }
  const aviso=(s,x,y,c)=>avisos.push({s,x:clamp(x,30,W-30),y,c,t:1});
  function chispas(x,y,n,cols,f=1){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(14+Math.random()*50)*f;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:.35+Math.random()*.5,c:cols[i%cols.length]})}}
  // Salto: más alto mientras se mantiene pulsado. Si se pulsa justo antes de aterrizar, salta al tocar el suelo.
  function salta(){if(flow.state!=='play'||fin||llegada)return;if(suelo){vy=-SALTO;suelo=false;holdT=0;api.sfx([[392,.05],[523,.06]])}else buffer=.13}
  let dedo=null;
  const sostiene=()=>api.down('a')||api.down('up')||(dedo&&!dedo.abajo);

  function nuevoObstaculo(){
    const ti=tramoDe(dist+W),tr=TRAMOS[ti].id,r=Math.random();
    let o;
    if(tr==='desierto')o=r<.42?{k:'roca',w:12,hh:9}:r<.64?{k:'rocaG',w:18,hh:17}:r<.84?{k:'escorpion',w:12,hh:6,mv:14}:{k:'halcon',w:13,hh:7,alt:21+Math.random()*4,mv:36};
    else if(tr==='oasis')o=r<.36?{k:'tronco',w:22,hh:8}:r<.62?{k:'halcon',w:13,hh:7,alt:21+Math.random()*4,mv:40}:r<.82?{k:'roca',w:12,hh:9}:{k:'zarza',w:12,hh:9};
    else if(tr==='jerusalen')o=r<.5?{k:'soldado',w:10,hh:22,mv:22}:r<.72?{k:'zarza',w:12,hh:9}:r<.88?{k:'halcon',w:13,hh:7,alt:21+Math.random()*4,mv:42}:{k:'rocaG',w:18,hh:17};
    else o=r<.45?{k:'oveja',w:14,hh:10,mv:8}:r<.7?{k:'zarza',w:12,hh:9}:r<.86?{k:'roca',w:12,hh:9}:{k:'halcon',w:13,hh:7,alt:21+Math.random()*4,mv:40};
    o.x=W+8;o.alt=o.alt||0;o.f=Math.random()*6;obs.push(o);
  }
  function nuevoObjeto(){
    // destellos de la estrella (dan luz) y, a veces, dátiles; a distintas alturas para tener que saltar
    const r=Math.random(),alt=4+Math.random()*48;
    items.push(r<.72?{k:'destello',x:W+6,alt}:{k:'datiles',x:W+6,alt:Math.min(alt,34)});
  }
  function golpe(){
    if(inv>0||fin)return;
    lives--;inv=1.7;chispas(LX+12,SUELO-h-14,24,[C.red,C.white,C.amb],1.3);api.sfx(lives>0?'boom':'die');stats();
    if(lives<=0){fin=1.4}
  }
  // caja de choque del camello de delante (algo más pequeña que el dibujo)
  function choca(o){
    const top=SUELO-h-(agacha?ALTO_AG:ALTO),bot=SUELO-h,l=LX+3,r=LX+21;
    const ob=SUELO-o.alt,ot=ob-o.hh,oxl=o.x+1,oxr=o.x+o.w-1;
    return oxr>l&&oxl<r&&ot<bot-1&&ob>top+1;
  }
  function empiezaLlegada(){llegada={t:0,fase:0};api.sfx([[392,.42,'triangle'],[440,.14,'triangle'],[392,.28,'triangle'],[330,.8,'triangle'],[392,.42,'triangle'],[440,.14,'triangle'],[392,.28,'triangle'],[330,.8,'triangle'],[587,.56,'triangle'],[587,.28,'triangle'],[494,.8,'triangle'],[523,.56,'triangle'],[523,.28,'triangle'],[392,.9,'triangle']])}
  function terminaLlegada(){
    const n=Object.values(regalos).filter(Boolean).length,bono=300+150*n+(n===3?300:0);
    score+=bono;aviso(T('+{0} PUNTOS',bono),W/2,58,C.amb);
    vuelta++;regalos={oro:false,incienso:false,mirra:false};luz=1;llegada=0;portal=null;
    regalosTramo=TRAMOS.map((_,i)=>(vuelta-1)*VUELTA+inicioTramo(i)+TRAMOS[i].len*(.3+Math.random()*.3));
    portalEn=vuelta*VUELTA-300;
    proxObs=dist+200;proxItem=dist+120;stats();
  }

  function step(dt){
    const s=dt/1000;t+=s;inv=Math.max(0,inv-s);buffer=Math.max(0,buffer-s);
    for(const p of parts){p.vy+=90*s;p.x+=p.vx*s;p.y+=p.vy*s;p.t-=s}parts=parts.filter(p=>p.t>0);
    for(const a of avisos){a.y-=14*s;a.t-=s*.7}avisos=avisos.filter(a=>a.t>0);
    if(banner){banner.t-=s;if(banner.t<=0)banner=null}
    if(fin){fin-=s;vel=Math.max(0,vel-90*s);if(fin<=0){const r=api.submit(score);api.online(score);flow.over(T('Fin del camino'),[T('Puntos: {0} · vuelta {1}',score,vuelta),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])}}
    // velocidad: sube con cada tramo y cada vuelta; en la llegada al portal la caravana se para
    const ti=tramoDe(dist),objetivo=Math.min(138,74+(vuelta-1)*11+ti*5);
    if(llegada){
      llegada.t+=s;
      if(llegada.fase===0){vel=Math.max(0,vel-objetivo*.9*s);if(vel===0){llegada.fase=1;llegada.t=0}}
      else if(llegada.t>4.2){terminaLlegada()}
    }else if(!fin)vel+=(objetivo-vel)*Math.min(1,s*1.5);
    const avance=vel*s;dist+=avance;
    if(!fin&&!llegada&&ti!==tramoAct){tramoAct=ti;banner={s:TRAMOS[ti].n,t:2.2}}
    // la estrella: siempre por delante; en la llegada se coloca encima del portal
    const ex=portal?clamp(portal.x+30,100,225):205;estrellaX+=(ex-estrellaX)*Math.min(1,s*1.2);
    // luz de la estrella: se gasta poco a poco y se recarga con los destellos
    if(!llegada&&!fin)luz=Math.max(0,luz-s/30);
    // salto, agacharse y gravedad del camello de delante
    agacha=!fin&&!llegada&&(api.down('down')||(dedo&&dedo.abajo));
    if(!suelo){
      let g=GRAV;
      if(vy<0&&sostiene()&&holdT<.22){g=GRAV*.42;holdT+=s}
      if(agacha)g=GRAV*2;
      vy+=g*s;h-=vy*s;
      if(h<=0){h=0;vy=0;suelo=true;if(buffer>0){buffer=0;salta()}}
    }
    // los otros dos camellos repiten el camino del primero
    hist.push({d:dist,h,a:agacha});while(hist.length>2&&hist[1].d<dist-GAP_REY*2-10)hist.shift();
    // obstáculos y objetos
    const finVuelta=dist>portalEn-80&&dist<portalEn+400;
    if(!llegada&&!fin&&!finVuelta&&dist>=proxObs){nuevoObstaculo();proxObs=dist+vel*.95+40+Math.random()*(150-Math.min(60,vuelta*8))}
    if(!llegada&&!fin&&dist>=proxItem){nuevoObjeto();proxItem=dist+90+Math.random()*170}
    // regalo del tramo (oro, incienso y mirra en los tres primeros; un odre de agua en Belén)
    for(let i=0;i<4;i++){const d=regalosTramo[i];if(d!==null&&dist>=d&&!llegada&&!fin){regalosTramo[i]=null;items.push({k:i<3?['oro','incienso','mirra'][i]:'odre',x:W+6,alt:14+Math.random()*30,grande:true})}}
    for(const o of obs){
      // los que se mueven solo lo hacen hasta pasar al primer camello
      o.x-=avance+(o.mv&&o.x>LX-6?o.mv*s:0);o.f+=s;
      if(!o.hecho&&choca(o)){o.hecho=true;golpe()}
      if(!o.pasado&&o.x+o.w<LX){o.pasado=true;if(!o.hecho){score+=10;stats()}}
    }
    obs=obs.filter(o=>o.x>-30);
    for(const it of items){
      it.x-=avance;
      const iy=SUELO-it.alt-4,top=SUELO-h-(agacha?ALTO_AG:ALTO)-4;
      if(!it.fuera&&it.x+6>LX&&it.x<LX+24&&iy>top&&iy<SUELO-h+2){
        it.fuera=true;
        if(it.k==='destello'){luz=Math.min(1,luz+.22);score+=5;chispas(it.x+3,iy,8,[C.white,C.amb]);api.sfx([[1319,.04],[1568,.05]])}
        else if(it.k==='datiles'){score+=25;aviso('+25',it.x,iy-6,C.org);api.sfx('eat')}
        else if(it.k==='odre'){if(lives<VIDAS_MAX){lives++;aviso(T('+1 VIDA'),it.x,iy-6,C.blu)}else{score+=100;aviso('+100',it.x,iy-6,C.blu)}api.sfx('point')}
        else{regalos[it.k]=true;score+=100;aviso({oro:T('¡ORO!'),incienso:T('¡INCIENSO!'),mirra:T('¡MIRRA!')}[it.k],it.x,iy-8,C.amb);chispas(it.x+3,iy,16,[C.amb,C.white,C.pink]);api.sfx([[784,.06],[988,.06],[1175,.12]])}
        stats();
      }
    }
    items=items.filter(i=>!i.fuera&&i.x>-12);
    // puntos por avanzar
    if(!llegada&&!fin){const n=Math.floor(dist/12)-Math.floor((dist-avance)/12);if(n>0){score+=n;stats()}}
    // final de la vuelta: aparece el portal
    if(!portal&&!llegada&&!fin&&dist>=portalEn){portal={x:W+20}}
    if(portal){portal.x-=avance;if(!llegada&&portal.x<LX+90)empiezaLlegada()}
  }

  // ---------- dibujo ----------
  function cielo(){
    const g=cx.createLinearGradient(0,0,0,SUELO);g.addColorStop(0,'#070b24');g.addColorStop(.6,'#1d1840');g.addColorStop(1,'#3a2550');cx.fillStyle=g;cx.fillRect(0,0,W,SUELO);
    for(const e of estrellas){const b=e.b?.6+.4*Math.sin(t*3+e.f):.55;cx.globalAlpha=b;cx.fillStyle=e.b?'#ffffff':'#9fa8d8';cx.fillRect(e.x,e.y,1,1);if(e.b&&b>.9){cx.fillRect(e.x-1,e.y,3,1);cx.fillRect(e.x,e.y-1,1,3)}}
    cx.globalAlpha=1;
  }
  function estrella(){
    const x=estrellaX,y=22+Math.sin(t*1.6)*2,k=.45+luz*.55;
    // cola hacia arriba a la izquierda
    for(let i=0;i<34;i++){cx.globalAlpha=(1-i/34)*.55*k;cx.fillStyle=i<10?'#fff6d0':'#ffc857';cx.fillRect(x-4-i*1.6,y-3-i*.55,2,2)}
    const gl=cx.createRadialGradient(x,y,1,x,y,26*k+6);gl.addColorStop(0,`rgba(255,240,190,${.75*k})`);gl.addColorStop(1,'rgba(255,240,190,0)');
    cx.globalAlpha=1;cx.fillStyle=gl;cx.fillRect(x-40,y-40,80,80);
    cx.fillStyle='#ffffff';cx.fillRect(x-1,y-9,3,19);cx.fillRect(x-9,y-1,19,3);cx.fillRect(x-3,y-3,7,7);
    cx.fillStyle='#fff6d0';cx.fillRect(x-5,y-5,2,2);cx.fillRect(x+4,y-5,2,2);cx.fillRect(x-5,y+4,2,2);cx.fillRect(x+4,y+4,2,2);
  }
  // fondo con paralaje según el tramo
  function fondo(ti){
    const id=TRAMOS[ti].id,o1=(dist*.15)%W,o2=(dist*.4)%W;
    // lejos
    cx.fillStyle='#2b2347';
    for(let x=-W;x<W*2;x+=4){const xx=x-o1;if(xx<-4||xx>W)continue;const y=92+Math.sin(x/38)*8+Math.sin(x/17)*3;cx.fillRect(xx,y,4,SUELO-y)}
    if(id==='jerusalen'){ // murallas, torres y cúpulas
      cx.fillStyle='#3b2f52';
      for(let k=-1;k<3;k++){const bx=k*220-o1;cx.fillRect(bx,78,220,SUELO-78);for(let m=0;m<220;m+=10)cx.fillRect(bx+m,74,6,4);
        cx.fillRect(bx+30,58,18,30);cx.fillRect(bx+140,52,22,36);cx.beginPath();cx.arc(bx+100,70,16,Math.PI,0);cx.fill();cx.fillRect(bx+84,70,32,10);
        cx.fillStyle='#ffd98a';for(const [wx,wy] of [[36,66],[148,62],[60,84],[180,86],[120,84]])cx.fillRect(bx+wx,wy,3,4);cx.fillStyle='#3b2f52'}
    }else if(id==='belen'){ // colinas con casitas de tejado plano
      cx.fillStyle='#3a2d4f';
      for(let k=-1;k<3;k++){const bx=k*200-o1;cx.beginPath();cx.ellipse(bx+100,106,120,30,0,Math.PI,0);cx.fill();
        for(const [hx,hy,hw,hh] of [[50,78,20,16],[78,72,24,22],[110,80,18,14],[140,74,22,20]]){cx.fillStyle='#4a3a60';cx.fillRect(bx+hx,hy,hw,hh);cx.fillStyle='#ffd98a';cx.fillRect(bx+hx+hw/2-2,hy+6,3,4);cx.fillStyle='#3a2d4f'}}
    }
    // cerca
    cx.fillStyle=id==='oasis'?'#2f4a46':'#4a3657';
    for(let x=-W;x<W*2;x+=3){const xx=x-o2;if(xx<-3||xx>W)continue;const y=110+Math.sin(x/26+1)*6;cx.fillRect(xx,y,3,SUELO-y)}
    if(id==='oasis'){ // palmeras y agua
      for(let k=-1;k<4;k++){const px=k*120-o2+40;
        cx.fillStyle='#5c3a22';for(let i=0;i<30;i++)cx.fillRect(px+Math.sin(i/9)*3,SUELO-6-i,3,1);
        cx.fillStyle='#2f8f4e';for(const a of [-2.6,-2,-1.2,-.5,.2]){for(let i=0;i<14;i++)cx.fillRect(px+Math.cos(a)*i+1,SUELO-37+Math.sin(a)*i*.6+i*i*.02,2,2)}
        cx.fillStyle='#3f6fa0';cx.fillRect(px+30,SUELO-5,46,3);cx.fillStyle='#9fd0ff';cx.fillRect(px+40+((t*10)|0)%20,SUELO-5,4,1)}
    }
  }
  function dibSuelo(){
    cx.fillStyle='#c9a160';cx.fillRect(0,SUELO,W,H-SUELO);cx.fillStyle='#e0bd7a';cx.fillRect(0,SUELO,W,2);
    cx.fillStyle='#a8834a';for(let x=-(dist%17);x<W;x+=17){cx.fillRect(x,SUELO+6,5,1);cx.fillRect(x+9,SUELO+13,3,1)}
  }
  function dibObs(cx,o,x,b){
    switch(o.k){
      case 'roca':cx.fillStyle='#8b7a68';cx.fillRect(x+1,b-7,10,7);cx.fillRect(x+3,b-9,6,2);cx.fillStyle='#b09a82';cx.fillRect(x+3,b-8,4,2);break;
      case 'rocaG':cx.fillStyle='#7a6a58';cx.fillRect(x,b-12,18,12);cx.fillRect(x+3,b-17,11,5);cx.fillStyle='#a08a72';cx.fillRect(x+4,b-15,6,3);cx.fillRect(x+2,b-10,4,3);break;
      case 'escorpion':{const p=Math.floor(o.f*8)%2;cx.fillStyle='#9a4a2a';cx.fillRect(x+2,b-3,8,3);cx.fillRect(x+9,b-6,2,4);cx.fillRect(x+7,b-7,3,2);cx.fillRect(x,b-4,2,1);cx.fillStyle='#ff5a4a';cx.fillRect(x+7,b-8,1,1);for(let i=0;i<3;i++)cx.fillRect(x+3+i*2,b-(p?1:0),1,1);break}
      case 'halcon':{const p=Math.floor(o.f*9)%2;cx.fillStyle='#b08860';cx.fillRect(x+3,b-4,8,3);cx.fillRect(x+1,b-3,2,1);cx.fillStyle='#ffc857';cx.fillRect(x+11,b-3,2,1);cx.fillStyle='#d6b084';if(p){cx.fillRect(x+4,b-7,6,3)}else{cx.fillRect(x+4,b-1,6,2)}break}
      case 'tronco':cx.fillStyle='#6b4423';cx.fillRect(x,b-7,22,7);cx.fillStyle='#8a5a2c';cx.fillRect(x+2,b-6,18,1);cx.fillStyle='#c79a5a';cx.fillRect(x+18,b-6,3,5);cx.fillStyle='#2f8f4e';cx.fillRect(x+4,b-9,3,2);break;
      case 'zarza':cx.fillStyle='#4b5a32';cx.fillRect(x+1,b-6,10,6);cx.fillRect(x+3,b-8,6,2);cx.fillStyle='#64783f';cx.fillRect(x+3,b-5,3,2);cx.fillRect(x+7,b-6,2,2);
        cx.fillStyle='#f0e2b8';for(const [sx,sy] of [[0,-5],[11,-4],[2,-8],[9,-8],[5,-9],[0,-2],[11,-1]])cx.fillRect(x+sx,b+sy,1,1);break;
      case 'soldado':{const p=Math.floor(o.f*6)%2;cx.fillStyle='#9a9a9a';cx.fillRect(x+1,b-22,1,22);cx.fillStyle='#d8d8d8';cx.fillRect(x,b-24,3,3);
        cx.fillStyle='#8e2a1f';cx.fillRect(x+3,b-15,6,8);cx.fillStyle='#c0c0c0';cx.fillRect(x+3,b-21,6,3);cx.fillRect(x+5,b-23,2,2);cx.fillStyle='#ffd0a0';cx.fillRect(x+4,b-18,4,3);
        cx.fillStyle='#5c3a22';cx.fillRect(x+3+(p?0:1),b-7,2,7);cx.fillRect(x+7-(p?0:1),b-7,2,7);cx.fillStyle='#ffc857';cx.fillRect(x+8,b-14,3,6);break}
      case 'oveja':{const p=Math.floor(o.f*5)%2;cx.fillStyle='#f2f2f2';cx.fillRect(x+2,b-9,11,6);cx.fillRect(x+3,b-10,9,1);cx.fillStyle='#2a2420';cx.fillRect(x,b-9,3,4);cx.fillRect(x+3+(p?0:1),b-3,1,3);cx.fillRect(x+10-(p?0:1),b-3,1,3);cx.fillStyle='#ffffff';cx.fillRect(x+5,b-10,4,1);break}
    }
  }
  // Cada obstáculo se pinta en un lienzo pequeño y se le añade un contorno de 1 píxel: oscuro en los del suelo
  // (resaltan sobre la arena) y claro en los que vuelan (resaltan sobre el cielo de noche).
  const oc=document.createElement('canvas'),sc=document.createElement('canvas');oc.width=sc.width=40;oc.height=sc.height=40;
  const ox=oc.getContext('2d'),sx=sc.getContext('2d');
  function obstaculo(o){
    const x=Math.round(o.x),b=Math.round(SUELO-o.alt);
    if(!o.alt){cx.fillStyle='rgba(70,45,20,.4)';cx.fillRect(x-1,SUELO,o.w+2,2)}
    ox.clearRect(0,0,40,40);dibObs(ox,o,4,34);
    sx.globalCompositeOperation='copy';sx.drawImage(oc,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle=o.alt?'#f4ead0':'#1a0f08';sx.fillRect(0,0,40,40);sx.globalCompositeOperation='source-over';
    const dx=x-4,dy=b-34;
    for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1]])cx.drawImage(sc,dx+i,dy+j);
    cx.drawImage(oc,dx,dy);
  }
  function objeto(it){
    const x=Math.round(it.x),y=Math.round(SUELO-it.alt-7+Math.sin(t*4+it.x*.1)*1.5);
    const pul=.5+.5*Math.sin(t*5+it.x*.2);
    if(it.k==='destello'){
      const gl=cx.createRadialGradient(x+3,y+3,0,x+3,y+3,8);gl.addColorStop(0,`rgba(255,246,208,${.45+.3*pul})`);gl.addColorStop(1,'rgba(255,246,208,0)');cx.fillStyle=gl;cx.fillRect(x-6,y-6,18,18);
      cx.fillStyle='#fff6d0';cx.fillRect(x+3,y-1,1,9);cx.fillRect(x-1,y+3,9,1);cx.fillStyle='#ffffff';cx.fillRect(x+2,y+2,3,3);return}
    const o=OBJ[it.k],cxm=x+4,cym=y+3,r=it.grande?13:10;
    const gl=cx.createRadialGradient(cxm,cym,1,cxm,cym,r+pul*3);gl.addColorStop(0,`rgba(255,220,140,${.45+.25*pul})`);gl.addColorStop(1,'rgba(255,220,140,0)');cx.fillStyle=gl;cx.fillRect(cxm-r-4,cym-r-4,(r+4)*2,(r+4)*2);
    cx.fillStyle='#ffffff';for(let k=0;k<2;k++){const a=t*3+k*Math.PI,px=Math.round(cxm+Math.cos(a)*(r-2)),py=Math.round(cym+Math.sin(a)*(r-3));cx.fillRect(px,py-1,1,3);cx.fillRect(px-1,py,3,1)}
    pinta(cx,o.rows,x,y,o.pal);
  }
  function camello(x,hh,ag,ki,f){
    const y=Math.round(SUELO-hh-16),pal=Object.assign({},CAM_PAL,{m:REYES[ki].m});
    pinta(cx,CAMELLO,x,y,pal);pinta(cx,hh>0?PATAS[0]:PATAS[f],x,y+12,pal);
    // el rey, agachado si hace falta
    const rows=ag?REY.slice(0,7).concat(REY.slice(9)):REY,ry=y+6-rows.length+(ag?3:0);
    pinta(cx,rows,x+5+(ag?2:0),ry,REYES[ki]);
  }
  const altSeg=[0,0,0];
  function caravana(){
    const f=Math.floor(dist/9)%2,parada=llegada||fin;
    for(let i=2;i>=0;i--){
      let hh=h,ag=agacha;
      if(i>0){const d=dist-GAP_REY*i;let p=hist[0];for(const q of hist){if(q.d<=d)p=q;else break}hh=p?p.h:0;ag=p?p.a:false;
        if(parada){altSeg[i]=Math.max(0,altSeg[i]-2.2);hh=Math.min(hh,altSeg[i])}else altSeg[i]=hh}
      if(i===0&&inv>0&&Math.floor(inv*10)%2&&!fin)continue;
      cx.save();if(fin&&i===0){cx.globalAlpha=.85}
      // en la llegada al portal, los Reyes se arrodillan (agachados) ante el Niño
      camello(LX-GAP_REY*i,hh,ag||(llegada&&llegada.fase===1),i,(f+i)%2);cx.restore();
    }
  }
  function dibPortal(){
    if(!portal)return;const x=Math.round(portal.x),b=SUELO;
    // halo de luz desde la estrella
    const gl=cx.createLinearGradient(0,26,0,b);gl.addColorStop(0,'rgba(255,240,190,.0)');gl.addColorStop(1,'rgba(255,240,190,.22)');
    cx.fillStyle=gl;cx.beginPath();cx.moveTo(estrellaX-3,28);cx.lineTo(x+4,b);cx.lineTo(x+66,b);cx.lineTo(estrellaX+3,28);cx.fill();
    // establo: postes, tejado de madera y paja
    cx.fillStyle='#5c3a22';cx.fillRect(x+4,b-34,4,34);cx.fillRect(x+62,b-34,4,34);
    cx.fillStyle='#7a4f2c';for(let i=0;i<10;i++)cx.fillRect(x-2+i*1,b-38-i,74-i*2,2);
    cx.fillStyle='#8a5a2c';cx.fillRect(x-4,b-38,78,3);cx.fillStyle='#d9b26f';cx.fillRect(x+8,b-4,54,4);
    cx.fillStyle='#e8c98a';for(let i=0;i<14;i++)cx.fillRect(x+9+i*4,b-5-(i%2),2,1);
    // José con su cayado, María con manto azul y el Niño en el pesebre, con su halo
    cx.fillStyle='#8a5a2c';cx.fillRect(x+14,b-24,1,20);
    cx.fillStyle='#7a5a3a';cx.fillRect(x+16,b-18,7,14);cx.fillStyle='#ffd0a0';cx.fillRect(x+17,b-22,5,4);cx.fillStyle='#5c4a3a';cx.fillRect(x+17,b-23,5,2);
    cx.fillStyle='#3f6fc4';cx.fillRect(x+46,b-17,8,13);cx.fillRect(x+47,b-21,6,4);cx.fillStyle='#ffd0a0';cx.fillRect(x+48,b-20,4,3);cx.fillStyle='#f2f2f2';cx.fillRect(x+46,b-12,2,4);
    const ha=.6+.4*Math.sin(t*3);cx.fillStyle=`rgba(255,230,150,${ha})`;cx.fillRect(x+31,b-16,8,2);cx.fillRect(x+30,b-15,1,3);cx.fillRect(x+39,b-15,1,3);
    cx.fillStyle='#8a5a2c';cx.fillRect(x+28,b-9,14,5);cx.fillStyle='#d9b26f';cx.fillRect(x+29,b-10,12,2);
    cx.fillStyle='#ffffff';cx.fillRect(x+32,b-12,6,3);cx.fillStyle='#ffd0a0';cx.fillRect(x+33,b-13,3,2);
  }
  function oscuridad(){
    // la noche se cierra alrededor de la caravana cuando se apaga la luz de la estrella
    if(luz>.6)return;const a=.86*(1-luz/.6);
    const g=cx.createRadialGradient(LX+12,SUELO-14,20+luz*120,LX+12,SUELO-14,70+luz*200);
    g.addColorStop(0,'rgba(4,6,18,0)');g.addColorStop(1,`rgba(4,6,18,${a})`);cx.fillStyle=g;cx.fillRect(0,0,W,H);
  }
  function hud(){
    // luz de la estrella
    cx.fillStyle='#fff6d0';cx.fillRect(9,6,1,7);cx.fillRect(6,9,7,1);
    cx.fillStyle='#ffffff25';cx.fillRect(16,7,52,5);cx.fillStyle=luz<.25&&Math.floor(t*4)%2?C.red:'#ffc857';cx.fillRect(16,7,52*luz,5);
    // los tres regalos de la vuelta
    let x=W-44;for(const k of ['oro','incienso','mirra']){cx.globalAlpha=regalos[k]?1:.25;pinta(cx,OBJ[k].rows,x,5,OBJ[k].pal);x+=13}
    cx.globalAlpha=1;
  }
  function render(){
    const ti=tramoDe(dist);
    cielo();fondo(ti);estrella();dibPortal();dibSuelo();
    for(const it of items)objeto(it);
    for(const o of obs)obstaculo(o);
    caravana();
    for(const p of parts){cx.fillStyle=p.c;cx.globalAlpha=Math.min(1,p.t*3);cx.fillRect(p.x,p.y,2,2)}cx.globalAlpha=1;
    oscuridad();
    for(const a of avisos){cx.globalAlpha=Math.min(1,a.t*2);text(cx,a.s,a.x+1,a.y+1,8,'#07131f');text(cx,a.s,a.x,a.y,8,a.c)}cx.globalAlpha=1;
    if(flow&&flow.state!=='ready'){
      hud();
      if(banner){cx.globalAlpha=Math.min(1,banner.t);text(cx,banner.s.toUpperCase(),W/2+1,47,11,'#07131f');text(cx,banner.s.toUpperCase(),W/2,46,11,C.amb);cx.globalAlpha=1}
      if(llegada&&llegada.fase===1){text(cx,T('¡HABÉIS LLEGADO A BELÉN!'),W/2+1,41,8,'#07131f');text(cx,T('¡HABÉIS LLEGADO A BELÉN!'),W/2,40,8,C.amb);
        const n=Object.values(regalos).filter(Boolean).length;text(cx,T('Regalos entregados: {0} de 3',n),W/2,54,7,C.white)}
    }
  }
  cv.draw=render;
  const flow=api.flow({title:T('Camino de Belén'),lines:[T('Lleva a los Reyes Magos al portal: coge lo que brilla (oro, incienso, mirra y los destellos de la estrella) y esquiva lo demás.'),T('Salta con A o tocando (mantén para más altura) y agáchate con ↓.')],reset,step,render});
  // táctil y ratón: tocar salta (mantener, más alto); deslizar hacia abajo agacha
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();const p=cv.local(e);dedo={id:e.pointerId,y:p.y,abajo:false};try{cv.pit.setPointerCapture(e.pointerId)}catch(_){}salta()});
  cv.pit.addEventListener('pointermove',e=>{if(!dedo||e.pointerId!==dedo.id)return;const p=cv.local(e);dedo.abajo=p.y-dedo.y>14});
  const suelta=e=>{if(dedo&&e.pointerId===dedo.id)dedo=null};
  cv.pit.addEventListener('pointerup',suelta);cv.pit.addEventListener('pointercancel',suelta);
  flow.intro();
  return{onKey(k,p,rep){if(flow.key(k))return;if((k==='a'||k==='up')&&!rep)salta()}};
};
}
