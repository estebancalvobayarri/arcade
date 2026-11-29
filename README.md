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
