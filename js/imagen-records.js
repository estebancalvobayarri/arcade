'use strict';
/* Imágenes verticales (1080×1920) para compartir los récords online, dibujadas en el propio navegador:
   - lista(): el top 25 de un juego (y nivel), con tu fila resaltada si tu nombre aparece.
   - puesto(): tarjeta centrada en un jugador: su puesto, su nombre y su puntuación.
   - share(): abre el menú de compartir del sistema con la imagen; si no se puede, la descarga. */
{
const W=1080,H=1920;
const C={ph:'#8ef5a0',ph2:'#4fbf6a',amb:'#ffc857',white:'#e8ffe9',dim:'#2c5236',scr:'#0b1711',ink:'#2a2620'};
const PIX="'Press Start 2P',monospace",VT="'VT323',monospace";
const SCR={x:104,y:104,w:872,h:1452};
// en otro idioma que no sea el español se enlaza la página en inglés (vista previa en inglés)
const URL_WEB=(window.I18N&&I18N.lang!=='es')?'https://retrocade.app/en/':'https://retrocade.app/';

// Espera a que las fuentes de píxeles estén listas (como mucho 2,5 s; si no, se usa la de reserva).
let fontsReady=null;
function fonts(){
  if(!fontsReady)fontsReady=Promise.race([
    Promise.all([document.fonts.load(`40px ${PIX}`,'RETROCADE ¡º'),document.fonts.load(`40px ${VT}`,'Récords 0123')]).catch(()=>{}),
    new Promise(r=>setTimeout(r,2500))
  ]);
  return fontsReady;
}
const rr=(cx,x,y,w,h,r)=>{cx.beginPath();cx.roundRect(x,y,w,h,r)};
function txt(cx,s,x,y,font,size,color,align='center'){cx.font=`${size}px ${font}`;cx.fillStyle=color;cx.textAlign=align;cx.textBaseline='middle';cx.fillText(s,x,y)}
// Texto que se encoge hasta caber en el ancho indicado.
function fit(cx,s,x,y,font,size,color,maxW,align='center'){
  cx.font=`${size}px ${font}`;while(size>12&&cx.measureText(s).width>maxW){size-=2;cx.font=`${size}px ${font}`}
  txt(cx,s,x,y,font,size,color,align);return size;
}
// Recorta con "…" lo que no quepa.
function clip(cx,s,maxW){if(cx.measureText(s).width<=maxW)return s;while(s.length>1&&cx.measureText(s+'…').width>maxW)s=s.slice(0,-1);return s+'…'}
const fecha=()=>new Date().toLocaleDateString(I18N.locale,{day:'numeric',month:'long',year:'numeric'});

// Carcasa beige, monitor y panel inferior (franjas, dirección, cruceta y botones). Devuelve el contexto.
function base(){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d');
  const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#d3c7a8');g.addColorStop(1,'#c1b394');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.save();cx.shadowColor='rgba(58,47,26,.45)';cx.shadowBlur=40;cx.shadowOffsetY=14;
  cx.fillStyle='#ded5bc';rr(cx,40,40,W-80,H-80,64);cx.fill();cx.restore();
  cx.fillStyle='#ebe3ce';rr(cx,40,40,W-80,H-96,64);cx.fill();
  cx.fillStyle='#3a352d';rr(cx,80,80,W-160,1500,40);cx.fill();
  const s=cx.createRadialGradient(W/2,560,60,W/2,700,900);s.addColorStop(0,'#1a3424');s.addColorStop(1,C.scr);
  cx.fillStyle=s;rr(cx,SCR.x,SCR.y,SCR.w,SCR.h,30);cx.fill();
  ['#d6452f','#ef8a2a','#f2c230'].forEach((c,i)=>{cx.fillStyle=c;rr(cx,110,1640+i*26,210,16,8);cx.fill()});
  cx.font='bold 64px system-ui,-apple-system,"Segoe UI",sans-serif';cx.fillStyle=C.ink;cx.textAlign='left';cx.textBaseline='middle';cx.fillText('retrocade.app',110,1790);
  const dx=800,dy=1720;
  for(const [x,y,w,h] of [[dx-22,dy-64,44,128],[dx-64,dy-22,128,44]]){cx.fillStyle='#1d1a15';rr(cx,x,y+6,w,h,9);cx.fill();cx.fillStyle='#3a352d';rr(cx,x,y,w,h,9);cx.fill()}
  for(const [x,y,r,c1,c2] of [[928,1742,30,'#9a5414','#ef8a2a'],[1000,1690,36,'#8e2a1b','#d6452f']]){cx.fillStyle=c1;cx.beginPath();cx.arc(x,y+7,r,0,7);cx.fill();cx.fillStyle=c2;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}
  cx.save();rr(cx,SCR.x,SCR.y,SCR.w,SCR.h,30);cx.clip();
  return {cv,cx};
}
// Líneas de barrido y viñeta del CRT, y cierre del recorte de la pantalla.
function finish({cv,cx}){
  cx.fillStyle='rgba(0,0,0,.16)';for(let y=SCR.y;y<SCR.y+SCR.h;y+=4)cx.fillRect(SCR.x,y,SCR.w,1.5);
  const v=cx.createRadialGradient(W/2,SCR.y+SCR.h/2,SCR.h*.35,W/2,SCR.y+SCR.h/2,SCR.h*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');
  cx.fillStyle=v;cx.fillRect(SCR.x,SCR.y,SCR.w,SCR.h);cx.restore();
  return new Promise((ok,ko)=>cv.toBlob(b=>b?ok(b):ko(new Error(T('No se ha podido crear la imagen'))),'image/png'));
}
function title(cx,y){
  cx.save();txt(cx,'RETROCADE',W/2+6,y+6,PIX,68,'#7a5214');cx.restore();
  txt(cx,'RETROCADE',W/2,y,PIX,68,C.amb);
}
const TROPHY=["#.#######.#","##.#####.##","##.#####.##",".#.#####.#.","..#######..","...#####...","....###....",".....#.....","....###....","...#####..."];
function sprite(cx,rows,x,y,px,col){cx.fillStyle=col;rows.forEach((r,i)=>[...r].forEach((c,j)=>{if(c==='#')cx.fillRect(x+j*px,y+i*px,px,px)}))}

/* Top 25: o = {game, variant, unit, rows:[{name, score}], me} (score ya formateada) */
async function lista(o){
  await fonts();const b=base(),cx=b.cx;
  title(cx,190);
  txt(cx,T('TOP 25 ONLINE'),W/2,282,PIX,30,C.ph);
  fit(cx,o.game.toUpperCase(),W/2,372,PIX,46,C.white,800);
  txt(cx,[o.variant&&T('Nivel {0}',o.variant.toLowerCase()),o.unit].filter(Boolean).join(' · '),W/2,432,VT,44,C.ph2);
  cx.fillStyle=C.dim;cx.fillRect(SCR.x+60,466,SCR.w-120,3);
  const top=506,rowH=39.5,me=(o.me||'').trim().toLowerCase();
  if(!o.rows.length)txt(cx,T('Todavía no hay récords. ¡Sé el primero!'),W/2,800,VT,48,C.ph2);
  o.rows.slice(0,25).forEach((r,i)=>{
    const y=top+i*rowH+rowH/2,mine=me&&r.name.trim().toLowerCase()===me;
    let col=i<3?C.amb:C.ph;
    if(mine){cx.fillStyle=C.ph;cx.fillRect(SCR.x+40,y-rowH/2+2,SCR.w-80,rowH-4);col=C.scr}
    txt(cx,`${i+1}.`,250,y+2,PIX,24,mine?C.scr:i<3?C.amb:C.ph2,'right');
    cx.font=`46px ${VT}`;txt(cx,clip(cx,r.name,450),280,y,VT,46,col,'left');
    txt(cx,String(r.score),930,y,VT,46,col,'right');
  });
  txt(cx,fecha(),W/2,1518,VT,36,C.ph2);
  return finish(b);
}
/* Mi puesto: o = {game, variant, name, rank, scoreText} */
async function puesto(o){
  await fonts();const b=base(),cx=b.cx;
  title(cx,190);
  sprite(cx,TROPHY,W/2-11*13/2,282,13,C.amb);
  txt(cx,T('¡NUEVO RÉCORD!'),W/2,486,PIX,40,C.ph);
  fit(cx,`${o.rank}.º`,W/2,676,PIX,210,C.amb,760);
  txt(cx,T('en el top 25 online'),W/2,836,VT,56,C.ph2);
  fit(cx,o.name,W/2,958,PIX,66,C.white,780);
  cx.fillStyle=C.dim;cx.fillRect(SCR.x+120,1040,SCR.w-240,3);
  fit(cx,o.game.toUpperCase(),W/2,1112,PIX,42,C.ph,780);
  if(o.variant)txt(cx,T('Nivel {0}',o.variant.toLowerCase()),W/2,1172,VT,48,C.ph2);
  fit(cx,o.scoreText,W/2,1296,VT,124,C.amb,780);
  txt(cx,T('¿Me superas?'),W/2,1436,PIX,40,C.white);
  txt(cx,fecha(),W/2,1518,VT,36,C.ph2);
  return finish(b);
}
/* Comparte la imagen; si el navegador no deja, la descarga. Devuelve 'shared', 'cancel' o 'download'. */
async function share(blob,fname,text){
  const file=new File([blob],fname,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],text:`${text} ${URL_WEB}`});return 'shared'}
    catch(e){if(e&&e.name==='AbortError')return 'cancel'}
  }
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download=fname;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
  return 'download';
}
RC.recImg={lista,puesto,share};
}
