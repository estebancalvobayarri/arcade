# Retrocade

Colección de juegos retro sencillos que se juegan en el navegador, con estética de ordenador doméstico de los 80 (monitor CRT de fósforo verde).

## Juegos

| Nivel | Juego | Jugadores | Estado |
|---|---|---|---|
| 1 · Lógica y cuadrícula | Tres en raya | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Minas | 1 | ✅ |
| 1 · Lógica y cuadrícula | Cuatro en línea | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Memoria de colores | 1–2 | ✅ |
| 2 · Acción y reflejos | Serpiente | 1–2 | ✅ |
| 2 · Acción y reflejos | Paletas | 1–2 | ✅ |
| 2 · Acción y reflejos | Rompemuros | 1 | ✅ |
| 2 · Acción y reflejos | Pájaro saltarín | 1 | ✅ |
| 3 · Arcade clásico | Invasores | 1 | ✅ |
| 3 · Arcade clásico | Bloques | 1 | ✅ |
| 3 · Arcade clásico | Rocas espaciales | 1 | ✅ |

## Controles

- **Teclado:** flechas o WASD para moverse, `Espacio` = A, `Esc` = B (volver al menú).
- **A dobles:** J1 usa WASD (o la cruceta en pantalla) y J2 las flechas.
- **Móvil:** cruceta y botones en pantalla, o deslizar sobre el tablero.

## Récords online

Cada juego tiene un top 25 compartido por todos los jugadores (menú → **★ Récords online**). Al acabar una partida, si la puntuación entra en el top 25, la web pide un nombre (hasta 12 caracteres) y lo recuerda para la próxima vez.

- En Minas cuenta el menor tiempo, con una tabla por nivel.
- En Tres en raya, Cuatro en línea y Paletas cuenta la mejor racha de victorias seguidas contra la máquina (por nivel de dificultad). La racha se ofrece para guardar cuando se pierde.
- En Memoria de colores y Serpiente cuenta el modo de 1 jugador.

Los récords se guardan en Supabase, en la tabla `arcade_records`. La web no accede a la tabla directamente: solo llama a dos funciones, `arcade_top` (leer el top 25) y `arcade_submit` (guardar). `arcade_submit` valida el juego, el nombre y la puntuación máxima, admite como mucho 30 envíos por minuto en total y conserva los 100 mejores de cada tabla. La clave que aparece en `js/nucleo.js` es la clave *publicable* de Supabase, pensada para ir en el navegador.

Como no hay servidor propio, alguien con conocimientos podría enviar una puntuación inventada dentro de esos límites. Para borrar una entrada, en el editor SQL de Supabase:

```sql
delete from public.arcade_records where name = 'Tramposo';
```

## Estructura

HTML, CSS y JavaScript sin dependencias ni paso de compilación (solo dos fuentes de Google Fonts: Press Start 2P y VT323).

```
index.html            carcasa, estilos y carga de scripts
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

Para añadir un juego: crea `js/juegos/<id>.js`, añade su `<script>` en `index.html` y su entrada en `GAMES` dentro de `js/nucleo.js`.

Rutas por hash: `#inicio`, `#tres-en-raya`, `#serpiente`, `#bloques`…

## Publicación

Se sirve con GitHub Pages desde la rama `main`.
