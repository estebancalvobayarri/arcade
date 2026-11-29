# Retrocade

Colección de juegos retro sencillos que se juegan en el navegador, con estética de ordenador doméstico de los 80 (monitor CRT de fósforo verde).

## Juegos

| Nivel | Juego | Jugadores | Estado |
|---|---|---|---|
| 1 · Lógica y cuadrícula | Tres en raya | 1–2 | ✅ |
| 1 · Lógica y cuadrícula | Minas | 1 | 🔜 |
| 1 · Lógica y cuadrícula | Cuatro en línea | 1–2 | 🔜 |
| 1 · Lógica y cuadrícula | Memoria de colores | 1–2 | 🔜 |
| 2 · Acción y reflejos | Serpiente | 1–2 | ✅ |
| 2 · Acción y reflejos | Paletas | 1–2 | 🔜 |
| 2 · Acción y reflejos | Rompemuros | 1 | 🔜 |
| 2 · Acción y reflejos | Pájaro saltarín | 1 | 🔜 |
| 3 · Arcade clásico | Invasores | 1 | 🔜 |
| 3 · Arcade clásico | Bloques | 1 | 🔜 |
| 3 · Arcade clásico | Rocas espaciales | 1 | 🔜 |

## Controles

- **Teclado:** flechas o WASD para moverse, `Espacio` = A, `Esc` = B (volver al menú).
- **A dobles:** J1 usa WASD (o la cruceta en pantalla) y J2 las flechas.
- **Móvil:** cruceta y botones en pantalla, o deslizar sobre el tablero.

## Estructura

Todo está en un único `index.html`, sin dependencias aparte de dos fuentes de Google Fonts (Press Start 2P y VT323).

- `GAMES`: catálogo de juegos. Cada juego es una función `make(api)` que devuelve `{ onKey(tecla, jugador), destroy() }`.
- `api`: `stage` (zona de juego), `setStats`, `overlay` / `hideOverlay`, `sfx`, `store` (localStorage) y `back`.
- `makeLoop`: bucle de juego con `requestAnimationFrame`.
- `sfx`: sonidos chiptune generados con Web Audio.
- Rutas por hash: `#inicio`, `#tres-en-raya`, `#serpiente`…

## Publicación

Se sirve con GitHub Pages desde la rama `main`.
