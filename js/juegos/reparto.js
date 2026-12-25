'use strict';
/* Noche de reparto: el trineo sobrevuela los tejados y suelta regalos por las chimeneas que esperan.
   El regalo cae en vertical en la pantalla mientras el pueblo avanza, así que hay que soltarlo un poco
   antes. Cuanto más alto se suelta, más puntos; los aciertos seguidos multiplican. Hay que esquivar
   abetos altos, bolas de nieve y cohetes. */
{
const PAL={R:'#e0442f',r:'#a92c1d',W:'#ffffff',S:'#ffd0a0',K:'#1a120c',G:'#ffc857',B:'#b5763c',b:'#8a5a2c',s:'#7d5530',g:'#4fbf6a'};
const TRINEO=[
'..............RRR.......',
'....sss......RRRRR......',
'...sssss....WWWWWWW.....',
'...sgsssss...SSKS.......',
'..ssgsssss...WWSS.......',
'..gggggsss..RWWWWR......',
'..ssgsssss.RRRWWRRR.....',
'G.ssgsssss.RRRRRRSSS....',
'GG.RRRRRRRRRRRRRRRR..GG.',
'.GRRRRRRRRRRRRRRRRRR.G..',
'..RRRRRRRRRRRRRRRRRRRG..',
'..rGGGGGGGGGGGGGGGGrr...',
'...rrrrrrrrrrrrrrrrr....',
'....G....G....G...G...G.',
'..GGGGGGGGGGGGGGGGGGGG..'];
const RENO_C=[
'.........b..b..',
'........b.bb.b.',
'.........bb....',
'..........BBB..',
'.........BBKBB.',
'.........BBBBBR',
'.W......BBB....',
'.BBBBBBBBBB....',
'.BBBBBBBBBB....',
'.BBBBBBBBB.....',
'..BBBBBBB......'];
const RENOS=[RENO_C.concat(['.B..B..B.BB....','B...B...B..b...']),RENO_C.concat(['..BB....BB.....','...bB....Bb....'])];
function pinta(cx,rows,x,y,px=1){for(let r=0;r<rows.length;r++)for(let c=0;c<rows[r].length;c++){const k=PAL[rows[r][c]];if(k){cx.fillStyle=k;cx.fillRect(x+c*px,y+r*px,px,px)}}}
// Trineo completo (63×20), también lo usa el recuadro del menú
RC.trineo=(cx,x,y,t=0,px=1)=>{
  const f=Math.floor(t*7)%2;
  cx.fillStyle='#ffc857';for(let i=0;i<26;i++)cx.fillRect(x+(19+i)*px,y+(12+(i>9&&i<17?1:0))*px,px,px);
  pinta(cx,TRINEO,x,y+4*px,px);pinta(cx,RENOS[f],x+29*px,y+(3-f)*px,px);pinta(cx,RENOS[1-f],x+46*px,y+(1+f)*px,px);
};

RC.make['reparto']=function(api){
  const C=RC.C,text=RC.text,clamp=RC.clamp;
  const W=300,H=240,SUELO=H-10,GRAV=250,SW=61,SH=18,POR_BARRIO=8,VIDAS_MAX=5;
  const cv=api.canvas(W,H,600),cx=cv.cx;
  let sl,casas,regalos,bolas,cohetes,galletas,parts,avisos,copos,score,lives,level,racha,entregas,cool,inmune,t,vel,proxObj,proxGal,fin;
  const estrellas=Array.from({length:46},()=>({x:Math.random()*W,y:Math.random()*130,b:Math.random()<.25,f:Math.random()*6}));
  const mult=()=>Math.min(5,1+Math.floor(racha/3));
  function stats(){api.setStats([[T('Puntos'),score],[T('Vidas'),lives],[T('Barrio'),level],[T('Récord'),api.best()]])}
  function nuevaCasa(x){
    // abeto alto de vez en cuando: obliga a volar alto
    if(casas.length>4&&!casas[casas.length-1].abeto&&Math.random()<Math.min(.24,.1+level*.02))return{abeto:true,x,w:34,h:66+Math.random()*Math.min(50,18+level*6)};
    const w=42+Math.floor(Math.random()*20),h=26+Math.floor(Math.random()*36),th=Math.floor(w*.3);
    const cw=15,cxr=Math.random()<.5?6:w-cw-6,boca=SUELO-h-th-3;
    return{x,w,h,th,cw,cxr,boca,espera:Math.random()<.62,hecho:false,tono:Math.floor(Math.random()*3)};
  }
  function rellena(){let ult=casas[casas.length-1],x=ult?ult.x+ult.w+6+Math.random()*16:120;while(x<W+80){const c=nuevaCasa(x);casas.push(c);x=c.x+c.w+6+Math.random()*16}}
  function reset(){
    sl={x:34,y:52};casas=[];regalos=[];bolas=[];cohetes=[];galletas=[];parts=[];avisos=[];
    copos=Array.from({length:38},()=>({x:Math.random()*W,y:Math.random()*H,v:14+Math.random()*22}));
    score=0;lives=3;level=1;racha=0;entregas=0;cool=0;inmune=0;t=0;vel=58;proxObj=5;proxGal=7;fin=0;rellena();stats();
  }
  function chispas(x,y,n,cols,f=1){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(15+Math.random()*55)*f;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-15,t:.35+Math.random()*.5,c:cols[i%cols.length]})}}
  const aviso=(s,x,y,c)=>avisos.push({s,x:clamp(x,34,W-34),y,c,t:1});
  function suelta(){
    if(flow.state!=='play'||cool>0||fin)return;
    cool=.3;regalos.push({x:sl.x+12,y:sl.y+SH+2,y0:sl.y+SH+2,v:20,c:[C.red,C.blu,C.pink,C.ph2][Math.floor(Math.random()*4)]});api.sfx('drop');
  }
  function entrega(c,g){
    c.hecho=true;racha++;entregas++;
    const pts=(10+Math.floor(Math.max(0,c.boca-g.y0)/20)*5)*mult();
    score+=pts;aviso('+'+pts,c.x+c.cxr+c.cw/2,c.boca-10,C.amb);chispas(c.x+c.cxr+c.cw/2,c.boca,12,[C.amb,C.white,C.ph]);api.sfx('point');
    if(entregas%POR_BARRIO===0){
      const extra=100*level;score+=extra;level++;vel=Math.min(118,58+(level-1)*7);
      if(level%3===0&&lives<VIDAS_MAX){lives++;aviso(T('+1 VIDA'),W/2,96,C.pink)}
      aviso(T('BARRIO {0}',level)+'  +'+extra,W/2,80,C.white);
      api.sfx([[659,.1],[659,.1],[659,.2],[659,.1],[659,.1],[659,.2],[659,.1],[784,.1],[523,.13],[587,.05],[659,.3]]);
    }
    stats();
  }
  function fallo(x,y,s){if(racha>=3)aviso(T('RACHA PERDIDA'),x,y-8,C.red);else if(s)aviso(s,x,y-8,C.red);racha=0}
  function golpe(){
    if(inmune>0||fin)return;
    lives--;racha=0;inmune=2;chispas(sl.x+30,sl.y+9,26,[C.red,C.white,C.amb],1.4);api.sfx(lives>0?'boom':'die');stats();
    if(lives<=0)fin=1.3;
  }
  // zona de choque del trineo, algo más pequeña que el dibujo
  const toca=(x,y,r=0)=>x+r>sl.x+5&&x-r<sl.x+SW-4&&y+r>sl.y+5&&y-r<sl.y+SH-2;
  // perfil del abeto: triángulo con la punta en el centro
  function chocaAbeto(c){for(let k=8;k<c.h;k+=5){const y=SUELO-c.h+k,m=(k/c.h)*c.w/2;for(const s of [-m,0,m])if(toca(c.x+c.w/2+s,y))return true}return false}
  function lanza(){
    const r=Math.random();
    if(level>=3&&r<.45){cohetes.push({x:150+Math.random()*130,y:SUELO,v:95+Math.random()*30+level*3,top:34+Math.random()*80})}
    else if(level>=2||r<.5){bolas.push({x:W+4,y:SUELO-34-Math.random()*20,vx:-(42+Math.random()*34+level*3),vy:-(110+Math.random()*62)})}
    proxObj=Math.max(1.1,3.9-level*.3)*(.7+Math.random()*.6);
  }
  function step(dt){
    const s=dt/1000;t+=s;cool=Math.max(0,cool-s);inmune=Math.max(0,inmune-s);
    for(const f of copos){f.y+=f.v*s;f.x-=(vel*.25+f.v*.3)*s;if(f.y>H){f.y=-2;f.x=Math.random()*W*1.3}if(f.x<-2)f.x+=W+4}
    for(const p of parts){p.vy+=90*s;p.x+=p.vx*s;p.y+=p.vy*s;p.t-=s}parts=parts.filter(p=>p.t>0);
    for(const a of avisos){a.y-=14*s;a.t-=s*.8}avisos=avisos.filter(a=>a.t>0);
    if(fin){
      fin-=s;sl.y=Math.min(SUELO-30,sl.y+70*s);
      if(fin<=0){const r=api.submit(score);api.online(score);flow.over(T('Fin del reparto'),[T('Puntos: {0} · {1} regalos entregados',score,entregas),r.isNew?T('¡Nuevo récord!'):T('Récord: {0}',r.best)])}
      return;
    }
    const dx=(api.down('right')?1:0)-(api.down('left')?1:0),dy=(api.down('down')?1:0)-(api.down('up')?1:0);
    sl.x=clamp(sl.x+dx*95*s,6,W-SW-50);sl.y=clamp(sl.y+dy*105*s,16,134);
    for(const c of casas){
      c.x-=vel*s;
      if(c.abeto){if(chocaAbeto(c))golpe();continue}
      if(c.espera&&!c.hecho&&!c.pasada&&c.x+c.cxr+c.cw<0){c.pasada=true;fallo(40,140)}
    }
    casas=casas.filter(c=>c.x+c.w>-4);rellena();
    for(const g of regalos){
      const ya=g.y;g.v+=GRAV*s;g.y+=g.v*s;
      for(const c of casas){
        if(g.fuera||g.x<c.x-2||g.x>c.x+c.w+2)continue;
        if(c.abeto){const k=g.y-(SUELO-c.h);if(k>6&&Math.abs(g.x-c.x-c.w/2)<(k/c.h)*c.w/2){g.fuera=true;chispas(g.x,g.y,8,[g.c,C.white]);fallo(g.x,g.y)}continue}
        const m=c.x+c.cxr+c.cw/2;
        if(ya+4<=c.boca+1&&g.y+4>=c.boca&&Math.abs(g.x-m)<=c.cw/2+1){
          g.fuera=true;
          if(c.espera&&!c.hecho)entrega(c,g);else{chispas(g.x,c.boca,6,[g.c]);fallo(g.x,c.boca,T('AQUÍ NO'));api.sfx('wall')}
          continue;
        }
        const u=Math.abs(g.x-(c.x+c.w/2))/(c.w/2),tejado=SUELO-c.h-c.th*(1-Math.min(1,u));
        if(g.y+3>=tejado){g.fuera=true;chispas(g.x,tejado,9,[g.c,C.white]);fallo(g.x,tejado);api.sfx('hit')}
      }
      if(!g.fuera&&g.y>SUELO-3){g.fuera=true;chispas(g.x,SUELO,9,[g.c,C.white]);fallo(g.x,SUELO-20);api.sfx('hit')}
    }
    regalos=regalos.filter(g=>!g.fuera);
    proxObj-=s;if(proxObj<=0)lanza();
    for(const b of bolas){b.vy+=88*s;b.x+=b.vx*s;b.y+=b.vy*s;if(toca(b.x,b.y,3)){b.fuera=true;chispas(b.x,b.y,10,[C.white]);golpe()}}
    bolas=bolas.filter(b=>!b.fuera&&b.y<SUELO&&b.x>-6);
    for(const k of cohetes){
      k.x-=vel*.5*s;
      if(k.exp){k.exp-=s;continue}
      k.y-=k.v*s;if(Math.random()<.6)parts.push({x:k.x,y:k.y+6,vx:0,vy:20,t:.25,c:C.org});
      if(toca(k.x,k.y,2)){golpe();k.y=k.top}
      if(k.y<=k.top){k.exp=.01;chispas(k.x,k.y,30,[C.pink,C.amb,C.blu,C.white],1.5);api.sfx('boom')}
    }
    cohetes=cohetes.filter(k=>!(k.exp!==undefined&&k.exp<=0)&&k.x>-6);
    proxGal-=s;if(proxGal<=0){proxGal=8+Math.random()*7;galletas.push({x:W+8,y:30+Math.random()*95})}
    for(const g of galletas){g.x-=vel*1.15*s;if(toca(g.x,g.y,6)){g.fuera=true;score+=50;aviso('+50',g.x,g.y-8,C.org);api.sfx('eat');stats()}}
    galletas=galletas.filter(g=>!g.fuera&&g.x>-10);
  }
  const TONOS=[['#1d3b46','#284f5c'],['#3b2a3e','#503a54'],['#2a3f2c','#38553b']];
  function dibCasa(c){
    const x=Math.round(c.x),top=SUELO-c.h,[p1,p2]=TONOS[c.tono],luz=c.hecho?C.ph:c.espera?C.amb:'#101c1c';
    // chimenea
    const chx=x+c.cxr;
    cx.fillStyle='#8a3b2c';cx.fillRect(chx+1,c.boca+3,c.cw-2,SUELO-c.h-c.boca);
    cx.fillStyle='#5f261b';for(let y=c.boca+6;y<top;y+=4)cx.fillRect(chx+1+((y>>2)%2?3:7),y,4,1);
    cx.fillStyle=c.espera&&!c.hecho?C.amb:c.hecho?C.ph:'#e8f4f0';cx.fillRect(chx-1,c.boca,c.cw+2,4);
    cx.fillStyle='#0a0f0d';cx.fillRect(chx+3,c.boca,c.cw-6,2);
    // tejado a dos aguas con nieve
    for(let i=0;i<c.th;i++){const m=Math.floor((i+1)/c.th*(c.w/2+3)),y=top-c.th+i;cx.fillStyle=i<c.th*.45?'#f2fbff':'#c9dde6';cx.fillRect(x+c.w/2-m,y,m*2,1)}
    cx.fillStyle='#f2fbff';for(let k=-3;k<c.w+2;k+=7)cx.fillRect(x+k,top,4,2+((k+c.tono)&1));
    // vuelve a asomar la chimenea por delante del tejado
    cx.fillStyle='#8a3b2c';cx.fillRect(chx+1,c.boca+4,c.cw-2,Math.max(4,c.th*.45));
    cx.fillStyle=p1;cx.fillRect(x,top+2,c.w,c.h-2);cx.fillStyle=p2;cx.fillRect(x,top+2,2,c.h-2);
    // ventanas y puerta
    for(let wy=top+8;wy<SUELO-20;wy+=15)for(let wx=x+7;wx<x+c.w-11;wx+=13){cx.fillStyle=luz;cx.fillRect(wx,wy,8,8);cx.fillStyle=p1;cx.fillRect(wx+3.5,wy,1,8);cx.fillRect(wx,wy+3.5,8,1)}
    cx.fillStyle='#5c3a22';cx.fillRect(x+c.w/2-4,SUELO-12,8,12);cx.fillStyle=C.red;cx.fillRect(x+c.w/2-2,SUELO-10,4,1);cx.fillStyle=C.ph2;cx.fillRect(x+c.w/2-2,SUELO-9,4,3);
    if(c.espera&&!c.hecho){
      // flecha; en los dos primeros barrios parpadea en blanco cuando es el momento justo de soltar
      const m=chx+c.cw/2,y=c.boca-12+Math.round(Math.sin(t*6)*1.5);
      const h=c.boca-4-(sl.y+SH+2),tt=(-20+Math.sqrt(400+2*GRAV*Math.max(0,h)))/GRAV,ya=level<=2&&Math.abs(m-vel*tt-(sl.x+12))<9;
      cx.fillStyle=ya?C.white:C.amb;const e=ya?2:0;
      for(let i=0;i<5+e;i++)cx.fillRect(m-(5+e)+i,y+i-e,(5+e-i)*2,1);
    }
  }
  function dibAbeto(c){
    const m=Math.round(c.x+c.w/2),y0=SUELO-c.h;
    cx.fillStyle='#5c3a22';cx.fillRect(m-3,SUELO-8,6,8);
    const capas=5,hc=(c.h-8)/capas;
    for(let k=0;k<capas;k++)for(let i=0;i<hc+3;i++){const q=(k*hc*.92+i)/c.h,mm=Math.max(1,Math.round(q*c.w/2*(.62+.42*i/hc)));cx.fillStyle=i<2?'#e8f4f0':i%5===4?'#1f5a35':'#2c7a47';cx.fillRect(m-mm,y0+k*hc+i,mm*2,1)}
    for(let k=1;k<9;k++){const q=k/9.5;cx.fillStyle=[C.red,C.amb,C.blu,C.pink][(k+Math.floor(t*3))%4];cx.fillRect(m+Math.sin(k*2.4)*q*c.w*.32,y0+q*(c.h-8),2,2)}
    cx.fillStyle=C.amb;cx.fillRect(m-1,y0-5,2,7);cx.fillRect(m-4,y0-3,8,2);
  }
  function render(){
    const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#07131f');g.addColorStop(.7,'#12303a');g.addColorStop(1,'#1d4a48');cx.fillStyle=g;cx.fillRect(0,0,W,H);
    for(const e of estrellas){cx.fillStyle=e.b?C.white:'#6f9a9a';if(Math.sin(t*2+e.f)>-.7)cx.fillRect(e.x,e.y,1,1)}
    // luna
    cx.fillStyle='#fdf3cf';for(const [a,b,c,d] of [[238,26,16,30],[231,33,30,16],[234,29,24,24]])cx.fillRect(a,b,c,d);
    cx.fillStyle='#e2d3a0';cx.fillRect(240,34,4,4);cx.fillRect(249,43,5,4);cx.fillRect(238,46,3,3);
    // montes nevados al fondo
    const o=(t*vel*.18)%120;
    for(let k=-1;k<4;k++){const mx=k*120-o;for(let i=0;i<46;i++){cx.fillStyle=i<9?'#9fc0c4':'#1a3d44';cx.fillRect(mx+60-i*1.35,150+i,i*2.7,1)}for(let i=0;i<30;i++){cx.fillStyle=i<6?'#9fc0c4':'#20484d';cx.fillRect(mx+118-i*1.5,166+i,i*3,1)}}
    cx.fillStyle='#1a3d44';cx.fillRect(0,195,W,H-195);
    for(const c of casas)c.abeto?dibAbeto(c):dibCasa(c);
    cx.fillStyle='#f2fbff';cx.fillRect(0,SUELO,W,H-SUELO);cx.fillStyle='#c9dde6';for(let x=-((t*vel)%22);x<W;x+=22)cx.fillRect(x,SUELO+4,9,1);
    for(const r of regalos){const x=Math.round(r.x)-4,y=Math.round(r.y)-4;cx.fillStyle=r.c;cx.fillRect(x,y,8,8);cx.fillStyle=C.white;cx.fillRect(x+3,y,2,8);cx.fillRect(x,y+3,8,2);cx.fillStyle=C.amb;cx.fillRect(x+1,y-2,2,2);cx.fillRect(x+5,y-2,2,2)}
    for(const k of galletas){const x=k.x-6,y=k.y-6;cx.fillStyle='#d9964a';cx.fillRect(x+2,y,8,12);cx.fillRect(x,y+2,12,8);cx.fillStyle='#5c3a22';cx.fillRect(x+3,y+3,2,2);cx.fillRect(x+7,y+5,2,2);cx.fillRect(x+4,y+8,2,2)}
    for(const b of bolas){cx.fillStyle='#fff';cx.fillRect(b.x-2,b.y-4,5,8);cx.fillRect(b.x-4,b.y-2,9,4);cx.fillStyle='#b8d0da';cx.fillRect(b.x-2,b.y+2,5,2)}
    for(const k of cohetes)if(!k.exp){cx.fillStyle=C.red;cx.fillRect(k.x-2,k.y-4,4,8);cx.fillStyle=C.white;cx.fillRect(k.x-1,k.y-6,2,2);cx.fillRect(k.x-2,k.y,4,1)}
    if(inmune<=0||Math.floor(inmune*10)%2){cx.save();cx.translate(Math.round(sl.x),Math.round(sl.y+Math.sin(t*4)));if(fin){cx.translate(30,9);cx.rotate(.35);cx.translate(-30,-9)}RC.trineo(cx,0,0,t);cx.restore()}
    for(const p of parts){cx.fillStyle=p.c;cx.globalAlpha=Math.min(1,p.t*3);cx.fillRect(p.x,p.y,2,2)}
    cx.fillStyle='#fff';cx.globalAlpha=.65;for(const f of copos)cx.fillRect(f.x,f.y,f.v>26?2:1,f.v>26?2:1);cx.globalAlpha=1;
    for(const a of avisos){cx.globalAlpha=Math.min(1,a.t*2);text(cx,a.s,a.x+1,a.y+1,8,'#07131f');text(cx,a.s,a.x,a.y,8,a.c)}cx.globalAlpha=1;
    if(flow&&flow.state!=='ready'){
      const q=entregas%POR_BARRIO;for(let i=0;i<POR_BARRIO;i++){cx.fillStyle=i<q?C.amb:'#ffffff30';cx.fillRect(7+i*8,6,6,5)}
      if(mult()>1)text(cx,'x'+mult(),W-8,10,10,C.amb,'right');
    }
  }
  cv.draw=render;
  const flow=api.flow({title:T('Noche de reparto'),lines:[T('Suelta los regalos en las chimeneas con flecha, un poco antes de llegar. Más alto, más puntos; los aciertos seguidos multiplican.'),T('Cruceta para volar y A para soltar. Esquiva abetos, bolas de nieve y cohetes. En el móvil también puedes arrastrar y tocar.')],reset,step,render});
  // táctil y ratón: arrastrar mueve el trineo, un toque corto suelta el regalo
  let dedo=null;
  cv.pit.addEventListener('pointerdown',e=>{e.preventDefault();const p=cv.local(e);dedo={id:e.pointerId,x:p.x,y:p.y,m:0};try{cv.pit.setPointerCapture(e.pointerId)}catch(_){}});
  cv.pit.addEventListener('pointermove',e=>{if(!dedo||e.pointerId!==dedo.id||flow.state!=='play'||fin)return;const p=cv.local(e),dx=p.x-dedo.x,dy=p.y-dedo.y;dedo.m+=Math.abs(dx)+Math.abs(dy);dedo.x=p.x;dedo.y=p.y;if(dedo.m>6){sl.x=clamp(sl.x+dx,6,W-SW-50);sl.y=clamp(sl.y+dy,16,134)}});
  cv.pit.addEventListener('pointerup',e=>{if(!dedo||e.pointerId!==dedo.id)return;if(dedo.m<=6)suelta();dedo=null});
  cv.pit.addEventListener('pointercancel',()=>{dedo=null});
  flow.intro();
  return{onKey(k,p,rep){if(flow.key(k))return;if(k==='a'&&!rep)suelta()}};
};
}
