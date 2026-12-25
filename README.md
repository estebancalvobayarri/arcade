# Retrocade

Colección de juegos retro sencillos que se juegan en el navegador, en https://retrocade.app, con estética de ordenador doméstico de los 80 (monitor CRT de fósforo verde).

## Juegos

| Nivel | Juego | Jugadores | Estado |
|---|---|---|---|
| 1 · Lógica y cuadrícula | Tres en raya | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Minas | 1 | ✅ |
| 1 · Lógica y cuadrícula | Cuatro en línea | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Memoria de colores | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Reversi | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Hundir la flota | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Cajas | 1 | ✅ |
| 1 · Lógica y cuadrícula | Código | 1 | ✅ |
| 1 · Lógica y cuadrícula | Trazo | 1 | ✅ |
| 1 · Lógica y cuadrícula | Parcelas | 1 | ✅ |
| 2 · Acción y reflejos | Serpiente | 1–2 | ✅ |
| 2 · Acción y reflejos | Paletas | 1–2 | ✅ |
| 2 · Acción y reflejos | Rompemuros | 1 | ✅ |
| 2 · Acción y reflejos | Pájaro saltarín | 1 | ✅ |
| 2 · Acción y reflejos | Motos de luz | 1–2 | ✅ |
| 2 · Acción y reflejos | Rana | 1 | ✅ |
| 2 · Acción y reflejos | Noche de reparto (Navidad) | 1 | ✅ |
| 2 · Acción y reflejos | Artillería | 1–2 | ✅ |
| 3 · Arcade clásico | Invasores | 1 | ✅ |
| 3 · Arcade clásico | Enjambre | 1 | ✅ |
| 3 · Arcade clásico | Bloques | 1 | ✅ |
| 3 · Arcade clásico | Rocas espaciales | 1 | ✅ |
| 3 · Arcade clásico | Alunizaje | 1 | ✅ |
| 3 · Arcade clásico | Defensa de misiles | 1 | ✅ |
| 3 · Arcade clásico | Ciempiés | 1 | ✅ |
| 3 · Arcade clásico | Laberinto | 1 | ✅ |

## Juego de la semana

El menú empieza con un recuadro con el **juego de la semana**, que cambia cada lunes (hora local del dispositivo). Los juegos salen en un orden aleatorio pero fijo, el mismo para todos los jugadores: cada vuelta pasa por todos sin repetir y la siguiente se baraja de nuevo. La primera semana es la del lunes 30-11-2026 (`WEEK0` en `js/nucleo.js`). Si se añade un juego nuevo, el orden se vuelve a barajar. Para fijar a mano el juego de una semana, añade su número de semana y el id del juego en `WEEK_PICK` (por ejemplo `{1:'invasores'}` para la del 7-12-2026); la semana siguiente no lo repite.

## Decoración de Navidad

Está toda en `js/navidad.js` y se pone y se quita sola según la fecha del dispositivo: del 1 de diciembre al 6 de enero, los dos incluidos (`DESDE` y `HASTA`). Para apagarla antes, pon `ENCENDIDA` en `false` y sube la versión. El juego «Noche de reparto» es independiente: está marcado como `especial`, así que solo sale como juego de la semana si se elige a mano en `WEEK_PICK`.

## Compartir

La pantalla de explicación de cada juego (y, en Tres en raya, Minas, Cuatro en línea y Reversi, el pie del tablero) tiene un enlace **Compartir este juego**. En el móvil abre el menú de compartir del sistema; en el ordenador copia el enlace (o, si no se puede, abre WhatsApp Web). El enlace lleva directamente al juego (`retrocade.app/#rocas`); la vista previa es la imagen general de Retrocade.

## Controles

- **Teclado:** flechas o WASD para moverse, `Espacio` = A, `Esc` = B (volver al menú).
- **A dobles:** J1 usa WASD (o la cruceta en pantalla) y J2 las flechas.
- **Móvil:** en la pantalla de inicio no hay cruceta ni botones (se toca el juego directamente). Al jugar, cruceta y botones en pantalla, o deslizar sobre el tablero. La cruceta sigue al dedo (se puede deslizar el pulgar entre direcciones sin levantarlo) y repite al mantenerla. Mientras se juega no hay zoom ni desplazamiento de la página, el juego ocupa toda la pantalla (también en horizontal), la pantalla no se apaga y, en Android, el móvil vibra al morir o perder.

## Idiomas

La web está en **español, inglés y rumano**. El idioma se elige con el selector de la cabecera (en el móvil, en la pantalla de inicio) y se recuerda en el dispositivo; al cambiarlo, la página se recarga en el nuevo idioma. La primera visita usa el idioma del navegador (catalán, gallego y euskera van a español; cualquier otro que no esté, a inglés).

Todo está en `js/idiomas.js`:

- En el código, los textos se escriben en español dentro de `T('...')`. Los valores van con `{0}`, `{1}`…: `T('Puntos: {0} · nivel {1}', score, level)`.
- `TX` es la tabla de traducciones: cada texto en español con su versión en inglés y en rumano. Si un texto no está en la tabla, sale en español y la consola avisa con `[idiomas] falta traducir`.
- En rumano, `{0:de}` añade «de» cuando el número lo pide (`20 de puncte`, pero `19 puncte`).
- Los textos fijos de `index.html` llevan `data-t` (contenido), `data-t-aria` (`aria-label`) o `data-t-alt` (`alt`).
- Para añadir un idioma: una entrada en `LANGS` y una columna más en cada fila de `TX`.

Los nombres de los récords online y los identificadores de los juegos (`#rocas`…) no cambian con el idioma. La imagen del crédito del pie («Diseño y web») es un dibujo en píxeles y sigue en español.

## Instalar como app

Retrocade es una web instalable (PWA): se puede añadir a la pantalla de inicio y funciona sin conexión, salvo los récords online.

- **Android (Chrome, Edge, Samsung Internet):** botón **Instalar app** arriba, o menú del navegador → *Instalar aplicación*.
- **iPhone / iPad (Safari):** *Compartir* → *Añadir a pantalla de inicio*. El botón **Instalar app** muestra estas instrucciones (la primera visita las enseña solas); no aparece si la web ya se abre como app instalada.
- **Ordenador (Chrome / Edge):** botón **Instalar app** o el icono de instalar de la barra de direcciones.

Archivos: `manifest.webmanifest`, `sw.js` (service worker) e `iconos/`.

**Al publicar cambios** hay que subir el número de versión en dos sitios para que móviles y navegadores descarguen lo nuevo: `VERSION` en `sw.js` y el `?v=` de los `<script>` en `index.html` (los dos con el mismo número). Si añades un archivo `.js`, inclúyelo también en `PRECACHE` de `sw.js`.

## Récords online

Cada juego (salvo Cajas, que guarda los niveles resueltos en el dispositivo) tiene un top 25 compartido por todos los jugadores (menú → **★ Récords online**). Al acabar una partida, si la puntuación entra en el top 25, la web pide un nombre (hasta 12 caracteres) y lo recuerda para la próxima vez.

- En Minas y Parcelas cuenta el menor tiempo, con una tabla por nivel. En Trazo, cada nivel son 5 partidas seguidas cada vez más difíciles y cuenta el tiempo total. En Hundir la flota, los menos disparos para ganar a la máquina.
- En Tres en raya, Cuatro en línea, Reversi, Paletas, Motos de luz y Artillería cuenta la mejor racha de victorias seguidas contra la máquina (por nivel de dificultad donde lo hay). La racha se ofrece para guardar cuando se pierde.
- En Memoria de colores y Serpiente cuenta el modo de 1 jugador.

Los récords se guardan en Supabase, en la tabla `arcade_records`. La web no accede a la tabla directamente: solo llama a dos funciones, `arcade_top` (leer el top 25) y `arcade_submit` (guardar). `arcade_submit` valida el juego, el nombre y la puntuación máxima, admite como mucho 30 envíos por minuto en total y conserva los 100 mejores de cada tabla. La clave que aparece en `js/nucleo.js` es la clave *publicable* de Supabase, pensada para ir en el navegador.

Como no hay servidor propio, alguien con conocimientos podría enviar una puntuación inventada dentro de esos límites. Para borrar una entrada, en el editor SQL de Supabase:

```sql
delete from public.arcade_records where name = 'Tramposo';
```

## Compartir los récords como imagen

Se generan en el propio navegador, sin servidor (`js/imagen-records.js`), en formato vertical 1080×1920 con el estilo del monitor retro:

- **Top 25:** en ★ Récords online, botón **Compartir imagen** con la tabla del juego y nivel elegidos. Si tu nombre guardado aparece, tu fila sale resaltada.
- **Mi puesto:** al guardar un récord, botón **Compartir mi puesto** con una tarjeta centrada en el jugador (puesto, nombre, juego y puntuación).

En el móvil se abre el menú de compartir del sistema con la imagen adjunta (WhatsApp, Instagram…). En el ordenador, o si el navegador no permite compartir archivos, la imagen se descarga.

## Contador de visitantes y partidas

Al final de la página aparece el total de visitantes y de partidas jugadas, sumando a todos los jugadores. Cada dispositivo cuenta una sola vez como visitante. Cada partida terminada suma una partida, tanto al total como a su juego. Sin conexión, las partidas se apuntan en el dispositivo y se envían más tarde.

Se guardan en Supabase, en la tabla `arcade_counters`, a través de las funciones `arcade_count` (sumar) y `arcade_counts` (leer). Los juegos que usan `api.flow` cuentan solos al terminar; el resto llama a `api.played()` al acabar cada partida.

## Estructura

HTML, CSS y JavaScript sin librerías ni paso de compilación. Solo usa dos servicios externos: Google Fonts (fuentes Press Start 2P y VT323) y Supabase (récords online).

```
index.html            carcasa, estilos y carga de scripts
manifest.webmanifest  datos de la app instalable
sw.js                 service worker (funcionamiento sin conexión)
iconos/               iconos de la app
js/idiomas.js         idiomas y traducciones (T)
js/nucleo.js          núcleo común: catálogo, rutas, entrada, sonido, bucle y api
js/juegos/<id>.js     un archivo por juego
```

Cada juego se registra así:

```js
RC.make['mi-juego'] = function (api) {
  // ...
  return { onKey(tecla, jugador, repetida) {}, destroy() {} };
};
```

La `api` que recibe cada juego incluye:

- `stage`: la zona de juego; `canvas(w, h)`: lienzo con coordenadas lógicas que se adapta a la pantalla.
- `flow({...})`: cartel de inicio con modos (1 o 2 jugadores), pausa, fin de partida y pausa automática al cambiar de pestaña.
- `down(tecla, jugador)`: si una tecla está pulsada (J1 = WASD o cruceta, J2 = flechas).
- `setStats`, `overlay`, `navOverlay`, `sfx`, `store`, `best` / `submit` (récords) y `back`.

Para añadir un juego: crea `js/juegos/<id>.js`, añade su `<script>` en `index.html`, su entrada en `GAMES` dentro de `js/nucleo.js` y sus textos en `js/idiomas.js`.

Rutas por hash: `#inicio`, `#tres-en-raya`, `#serpiente`, `#bloques`…

## Publicación

Se sirve con GitHub Pages desde la rama `main`.
