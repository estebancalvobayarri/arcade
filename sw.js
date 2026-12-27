'use strict';
/* Service worker de Retrocade: guarda la web en el dispositivo para que funcione sin conexión.
   Al publicar cambios, sube VERSION (y el ?v= de los scripts en index.html) para que se descarguen. */
const VERSION='39';
const CACHE='retrocade-v'+VERSION;
const JUEGOS=['tres-en-raya','minas','cuatro-en-linea','memoria','serpiente','paletas','rompemuros','pajaro','invasores','enjambre','bloques','rocas','reversi','motos','rana','reparto','belen','alunizaje','flota','cajas','codigo','trazo','parcelas','artilleria','misiles','ciempies','laberinto'];
const PRECACHE=['./','./index.html','./manifest.webmanifest','./iconos/icono-192.png','./iconos/icono-512.png','./iconos/apple-touch-icon.png','./iconos/favicon-32.png','./iconos/credito-pixel.svg',
  './js/idiomas.js?v='+VERSION,'./js/nucleo.js?v='+VERSION,'./js/imagen-records.js?v='+VERSION,'./js/navidad.js?v='+VERSION,...JUEGOS.map(j=>`./js/juegos/${j}.js?v=${VERSION}`)];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('retrocade-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET')return;                                   // récords online (POST a Supabase): siempre a la red
  if(req.mode==='navigate'){                                        // la página: primero la red, si no hay, la guardada
    // las páginas para compartir (p. ej. /reparto/) no son la web: no se guardan como tal; sin conexión, al juego
    const raiz=new URL('./',self.registration.scope).pathname;
    if(url.pathname!==raiz&&url.pathname!==raiz+'index.html'){
      const juego=url.pathname.slice(raiz.length).split('/')[0];
      e.respondWith(fetch(req).catch(()=>Response.redirect(new URL('./#'+juego,self.registration.scope).href,302)));
      return;
    }
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return r}).catch(()=>caches.match('./index.html')));
    return;
  }
  const fonts=url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com';
  if(url.origin!==self.location.origin&&!fonts)return;
  // scripts, iconos y fuentes: lo guardado al instante y se actualiza en segundo plano
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(req);
    const net=fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
