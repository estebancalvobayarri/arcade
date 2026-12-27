'use strict';
/* Idiomas de Retrocade: español (original), inglés y rumano.
   - Los textos se escriben en español en el código y se pasan por T('texto', valores...).
     {0}, {1}... se sustituyen por los valores. En rumano, {0:de} añade «de» cuando el número lo pide
     (20 de puncte, 101 de puncte, pero 19 puncte).
   - El idioma se elige con el selector de la cabecera; se recuerda en el dispositivo. La primera vez
     se toma el del navegador (catalán, gallego y euskera → español; otros que no estén → inglés).
   - Para añadir un idioma: una entrada en LANGS y una columna más en cada fila de TX.
   - Para añadir un texto: escríbelo con T('...') y añade su fila aquí; si falta, sale en español. */
{
const LANGS={
  es:{name:'Español',locale:'es-ES'},
  en:{name:'English',locale:'en-GB'},
  ro:{name:'Română',locale:'ro-RO'}
};
const COL={en:0,ro:1};
// 'texto en español': ['inglés', 'rumano']
const TX={
// ---- Menú y catálogo ----
'Lógica y cuadrícula':['Logic and grids','Logică și grile'],
'Acción y reflejos':['Action and reflexes','Acțiune și reflexe'],
'Arcade clásico':['Classic arcade','Arcade clasic'],
'Tres en raya':['Tic-tac-toe','X și 0'],
'Contra la máquina o a dos jugadores.':['Against the computer or two players.','Contra calculatorului sau în doi.'],
'mejor racha {0}':['best streak {0}','cea mai bună serie {0}'],
'Minas':['Mines','Mine'],
'Despeja el campo sin pisar ninguna.':['Clear the field without stepping on one.','Curăță terenul fără să calci pe vreuna.'],
'{0} victorias':['{0} wins','{0:de} victorii'],
'Cuatro en línea':['Four in a row','Patru în linie'],
'Deja caer fichas y alinea cuatro.':['Drop counters and line up four.','Lasă jetoanele să cadă și aliniază patru.'],
'Memoria de colores':['Colour memory','Memoria culorilor'],
'Repite la secuencia, cada vez más larga.':['Repeat the sequence as it gets longer.','Repetă secvența, tot mai lungă.'],
'Reversi':['Reversi','Reversi'],
'Encierra las fichas rivales y dales la vuelta.':['Trap your rival’s pieces and flip them.','Încercuiește piesele adversarului și întoarce-le.'],
'Hundir la flota':['Battleships','Bătălia navală'],
'Agua, tocado y hundido.':['Miss, hit and sunk.','Apă, lovit și scufundat.'],
'mejor: {0} disparos':['best: {0} shots','record: {0:de} trageri'],
'Cajas':['Boxes','Cutii'],
'Empuja cada caja a su sitio.':['Push every box into place.','Împinge fiecare cutie la locul ei.'],
'Trazo':['Trace','Traseul'],
'Une los números en orden pasando por todas las casillas.':['Join the numbers in order, passing through every cell.','Unește numerele în ordine trecând prin toate căsuțele.'],
'Parcelas':['Plots','Parcele'],
'Divide el terreno en rectángulos según las pistas.':['Divide the land into rectangles following the clues.','Împarte terenul în dreptunghiuri după indicii.'],
'{0} niveles resueltos':['{0} levels solved','{0:de} niveluri rezolvate'],
'Código':['Code','Cod'],
'Descifra la combinación de colores.':['Crack the colour combination.','Descifrează combinația de culori.'],
'Serpiente':['Snake','Șarpele'],
'Come, crece y no te muerdas. Duelo a dos.':['Eat, grow and don’t bite yourself. Two-player duel.','Mănâncă, crește și nu te mușca. Duel în doi.'],
'Paletas':['Paddles','Palete'],
'El tenis de mesa de toda la vida.':['Good old table tennis.','Tenisul de masă de-o viață.'],
'Rompemuros':['Wall breaker','Sparge zidul'],
'Pelota, pala y un muro de ladrillos.':['Ball, paddle and a brick wall.','Minge, paletă și un zid de cărămizi.'],
'Pájaro saltarín':['Flappy bird','Pasărea săltăreață'],
'Aletea entre las tuberías.':['Flap between the pipes.','Bate din aripi printre țevi.'],
'Motos de luz':['Light bikes','Motoare de lumină'],
'Deja tu estela y encierra al rival.':['Leave your trail and box in your rival.','Lasă-ți urma și încercuiește-ți adversarul.'],
'Rana':['Frog','Broasca'],
'Cruza la carretera y el río.':['Cross the road and the river.','Traversează șoseaua și râul.'],
'Artillería':['Artillery','Artilerie'],
'Ángulo, potencia y viento: acierta al rival.':['Angle, power and wind: hit your rival.','Unghi, putere și vânt: nimerește adversarul.'],
'Invasores':['Invaders','Invadatorii'],
'Oleadas de alienígenas en formación.':['Waves of aliens in formation.','Valuri de extratereștri în formație.'],
'Enjambre':['Swarm','Roiul'],
'Insectos en formación que atacan en picado.':['Insects in formation that dive at you.','Insecte în formație care atacă în picaj.'],
'Bloques':['Blocks','Blocuri'],
'Encaja piezas y completa líneas.':['Fit pieces and complete lines.','Potrivește piese și completează linii.'],
'Rocas espaciales':['Space rocks','Roci spațiale'],
'Gira, dispara y esquiva.':['Turn, shoot and dodge.','Rotește, trage și ferește-te.'],
'Alunizaje':['Moon landing','Aselenizare'],
'Pósate en la luna sin estrellarte.':['Touch down on the moon without crashing.','Aterizează pe lună fără să te prăbușești.'],
'Defensa de misiles':['Missile defence','Apărare antirachetă'],
'Protege las ciudades del bombardeo.':['Protect the cities from the bombing.','Apără orașele de bombardament.'],
'Ciempiés':['Centipede','Miriapodul'],
'Dispara al ciempiés entre las setas.':['Shoot the centipede among the mushrooms.','Trage în miriapod printre ciuperci.'],
'Laberinto':['Maze','Labirintul'],
'Recoge los puntos y esquiva los virus.':['Collect the dots and dodge the viruses.','Adună punctele și ferește-te de viruși.'],
'★ Juego de la semana':['★ Game of the week','★ Jocul săptămânii'],
'1–2 jugadores':['1–2 players','1–2 jucători'],
'1 jugador':['1 player','1 jucător'],
'2 jugadores':['2 players','2 jucători'],
'Jugar ▶':['Play ▶','Joacă ▶'],
'Cambia mañana':['Changes tomorrow','Se schimbă mâine'],
'Cambia en {0} días':['Changes in {0} days','Se schimbă în {0} zile'],
'récord {0}':['best {0}','record {0}'],
'Próximamente':['Coming soon','În curând'],
'Elige un juego':['Pick a game','Alege un joc'],
'Mueve con la cruceta y pulsa A, o haz clic.':['Move with the D-pad and press A, or click.','Mută-te cu crucea și apasă A, sau dă clic.'],
'Toca un juego para jugar.':['Tap a game to play.','Atinge un joc ca să joci.'],
'★ Récords online':['★ Online high scores','★ Recorduri online'],
'El top 25 de cada juego, compartido por todos los jugadores.':['The top 25 for each game, shared by all players.','Topul 25 al fiecărui joc, comun pentru toți jucătorii.'],
'{0} juegos':['{0} games','{0} jocuri'],
'{0} visitantes · {1} partidas jugadas':['{0} visitors · {1} games played','{0:de} vizitatori · {1:de} partide jucate'],

// ---- Récords online ----
'Victorias seguidas contra la máquina.':['Wins in a row against the computer.','Victorii la rând contra calculatorului.'],
'Fácil':['Easy','Ușor'],
'Medio':['Medium','Mediu'],
'Normal':['Normal','Normal'],
'Difícil':['Hard','Greu'],
'Menos tiempo en despejar el campo.':['Fastest time to clear the field.','Cel mai scurt timp pentru a curăța terenul.'],
'Rondas completadas en modo 1 jugador.':['Rounds completed in 1-player mode.','Runde completate în modul 1 jucător.'],
'Fruta comida en modo 1 jugador.':['Fruit eaten in 1-player mode.','Fructe mâncate în modul 1 jucător.'],
'Partidas ganadas seguidas contra la máquina.':['Games won in a row against the computer.','Partide câștigate la rând contra calculatorului.'],
'Rondas ganadas seguidas contra la máquina.':['Rounds won in a row against the computer.','Runde câștigate la rând contra calculatorului.'],
'Menos disparos para hundir la flota de la máquina.':['Fewest shots to sink the computer’s fleet.','Cele mai puține trageri pentru a scufunda flota calculatorului.'],
'Más puntos cuantos menos intentos por código.':['More points the fewer tries per code.','Mai multe puncte cu cât încercările pe cod sunt mai puține.'],
'Mejores puntuaciones.':['Best scores.','Cele mai bune scoruri.'],
'racha de {0}':['streak of {0}','serie de {0}'],
'{0} segundo':['{0} second','{0} secundă'],
'{0} segundos':['{0} seconds','{0:de} secunde'],
'{0} ronda':['{0} round','{0} rundă'],
'{0} rondas':['{0} rounds','{0:de} runde'],
'{0} disparo':['{0} shot','{0} tragere'],
'{0} disparos':['{0} shots','{0:de} trageri'],
'{0} punto':['{0} point','{0} punct'],
'{0} puntos':['{0} points','{0:de} puncte'],
'Preparando imagen…':['Preparing image…','Se pregătește imaginea…'],
'No se ha podido crear la imagen':['The image couldn’t be created','Imaginea nu a putut fi creată'],
'✓ Imagen descargada':['✓ Image downloaded','✓ Imagine descărcată'],
'Comprobando el top 25 online…':['Checking the online top 25…','Se verifică topul 25 online…'],
'Ver top 25':['See top 25','Vezi topul 25'],
'Para entrar en el top 25 online hace falta {0}.':['You need {0} to get into the online top 25.','Ca să intri în topul 25 online îți trebuie {0}.'],
'¡Entras en el top 25 online, puesto {0}! Escribe tu nombre:':['You’re in the online top 25, at #{0}! Enter your name:','Ai intrat în topul 25 online, pe locul {0}! Scrie-ți numele:'],
'Tu nombre':['Your name','Numele tău'],
'Guardar':['Save','Salvează'],
'Guardando…':['Saving…','Se salvează…'],
'Guardado: {0}, puesto {1} del top 25.':['Saved: {0}, #{1} in the top 25.','Salvat: {0}, locul {1} în topul 25.'],
'↗ Compartir mi puesto':['↗ Share my place','↗ Distribuie locul meu'],
'¡He quedado {0}.º en {1} en Retrocade! ¿Me superas?':['I came #{0} in {1} on Retrocade! Can you beat me?','Am ieșit pe locul {0} la {1} pe Retrocade! Mă poți întrece?'],
'No se ha podido guardar: ':['Couldn’t save: ','Nu s-a putut salva: '],
'No se ha podido conectar con los récords online.':['Couldn’t connect to the online high scores.','Nu s-a putut face legătura cu recordurile online.'],
'◀ Menú':['◀ Menu','◀ Meniu'],
'Récords online · top 25':['Online high scores · top 25','Recorduri online · top 25'],
'Juego':['Game','Joc'],
'Cargando…':['Loading…','Se încarcă…'],
'Todavía no hay récords. ¡Sé el primero!':['No high scores yet. Be the first!','Încă nu există recorduri. Fii primul!'],
'↗ Compartir imagen':['↗ Share image','↗ Distribuie imaginea'],
'Top 25 de {0} en Retrocade. ¿Entras en la lista?':['{0} top 25 on Retrocade. Can you make the list?','Topul 25 la {0} pe Retrocade. Intri pe listă?'],
'TOP 25 ONLINE':['ONLINE TOP 25','TOP 25 ONLINE'],
'Nivel {0}':['Level: {0}','Nivel {0}'],
'¡NUEVO RÉCORD!':['NEW HIGH SCORE!','RECORD NOU!'],
'en el top 25 online':['in the online top 25','în topul 25 online'],
'¿Me superas?':['Can you beat me?','Mă poți întrece?'],

// ---- Pantalla de juego y carteles comunes ----
'❚❚ Pausa':['❚❚ Pause','❚❚ Pauză'],
'↗ Compartir este juego':['↗ Share this game','↗ Distribuie acest joc'],
'¡Juega a {0} en Retrocade!':['Play {0} on Retrocade!','Joacă {0} pe Retrocade!'],
'{0} · Retrocade':['{0} · Retrocade','{0} · Retrocade'],
'¡Enlace copiado!':['Link copied!','Link copiat!'],
'Pantalla de {0}':['{0} screen','Ecranul jocului {0}'],
'Empezar':['Start','Începe'],
'Pausa':['Pause','Pauză'],
'Pulsa A o Espacio para seguir.':['Press A or Space to continue.','Apasă A sau Spațiu ca să continui.'],
'Seguir':['Continue','Continuă'],
'Reiniciar':['Restart','Reîncepe'],
'Menú':['Menu','Meniu'],
'Otra vez':['Again','Din nou'],
'Cambiar modo':['Change mode','Schimbă modul'],
'Otra partida':['New game','Altă partidă'],
'Nueva partida':['New game','Partidă nouă'],
'Fin de partida':['Game over','Sfârșitul jocului'],
'¡Nuevo récord!':['New best!','Record nou!'],
'Récord: {0}':['Best: {0}','Record: {0}'],
'Puntos: {0}':['Points: {0}','Puncte: {0}'],
'Puntos: {0} · nivel {1}':['Points: {0} · level {1}','Puncte: {0} · nivelul {1}'],
'Puntos: {0} · Nivel {1}':['Points: {0} · Level {1}','Puncte: {0} · Nivelul {1}'],
'Puntos: {0} · oleada {1}':['Points: {0} · wave {1}','Puncte: {0} · valul {1}'],
'Rondas: J1 {0} – {1} J2':['Rounds: P1 {0} – {1} P2','Runde: J1 {0} – {1} J2'],
'Partidas: J1 {0} – {1} J2':['Games: P1 {0} – {1} P2','Partide: J1 {0} – {1} J2'],
'Victorias: J1 {0} – {1} J2':['Wins: P1 {0} – {1} P2','Victorii: J1 {0} – {1} J2'],
'¡Gana {0}!':['{0} wins!','Câștigă {0}!'],
'¡Empate!':['Draw!','Egalitate!'],
'Empate.':['Draw.','Egalitate.'],
'Racha: {0}':['Streak: {0}','Serie: {0}'],
'Tu racha: {0}':['Your streak: {0}','Seria ta: {0}'],
' Tu racha: {0}.':[' Your streak: {0}.',' Seria ta: {0}.'],
'¡Has ganado! Racha: {0}':['You win! Streak: {0}','Ai câștigat! Serie: {0}'],
'Gana la máquina.':['The computer wins.','Câștigă calculatorul.'],
'La máquina piensa…':['The computer is thinking…','Calculatorul se gândește…'],
'La máquina gana esta ronda.':['The computer wins this round.','Calculatorul câștigă runda.'],
'LA MÁQUINA APUNTA…':['THE COMPUTER IS AIMING…','CALCULATORUL OCHEȘTE…'],
'Turno de {0}':['{0}’s turn','Rândul lui {0}'],
'Turno de {0} ({1})':['{0}’s turn ({1})','Rândul lui {0} ({1})'],
'{0} se ha estrellado.':['{0} crashed.','{0} s-a prăbușit.'],
'verde':['green','verde'],
'ámbar':['amber','chihlimbar'],
'rojo':['red','roșu'],
'amarillo':['yellow','galben'],
'azul':['blue','albastru'],
'J1':['P1','J1'],
'J2':['P2','J2'],
'Tú':['You','Tu'],
'TÚ':['YOU','TU'],
'Puntos':['Points','Puncte'],
'Récord':['Best','Record'],
'Nivel':['Level','Nivel'],
'Vidas':['Lives','Vieți'],
'Oleada':['Wave','Val'],
'Racha':['Streak','Serie'],
'Rondas':['Rounds','Runde'],
'Ronda':['Round','Runda'],
'Turno':['Turn','Rândul'],
'Victorias':['Wins','Victorii'],
'Empates':['Draws','Remize'],
'Partidas':['Games','Partide'],
'Disparos':['Shots','Trageri'],
'Tiempo':['Time','Timp'],
'Mejor':['Best','Record'],
'NIVEL':['LEVEL','NIVEL'],
'NIVEL {0}':['LEVEL {0}','NIVELUL {0}'],
'NIVEL ':['LEVEL ','NIVELUL '],
'OLEADA {0}':['WAVE {0}','VALUL {0}'],
'OLEADA ':['WAVE ','VALUL '],

// ---- Noche de reparto ----
'Noche de reparto':['Delivery night','Noaptea cadourilor'],
'Cuela los regalos por las chimeneas desde el trineo.':['Drop presents down the chimneys from your sleigh.','Aruncă din sanie cadourile pe hornuri.'],
'Suelta los regalos en las chimeneas con flecha, un poco antes de llegar. Más alto, más puntos; los aciertos seguidos multiplican.':['Drop presents into the chimneys with an arrow, just before you reach them. Higher drops score more, and streaks multiply.','Lasă cadourile în hornurile cu săgeată, puțin înainte să ajungi. De mai sus, mai multe puncte; reușitele la rând se înmulțesc.'],
'Cruceta para volar y A para soltar. Esquiva abetos, bolas de nieve y cohetes. En el móvil también puedes arrastrar y tocar.':['D-pad to fly and A to drop. Dodge fir trees, snowballs and rockets. On mobile you can also drag and tap.','Crucea pentru zbor și A pentru a lăsa cadoul. Ferește-te de brazi, bulgări și rachete. Pe mobil poți și să tragi cu degetul și să atingi.'],
'Barrio':['Area','Cartier'],
'BARRIO {0}':['AREA {0}','CARTIER {0}'],
'+1 VIDA':['+1 LIFE','+1 VIAȚĂ'],
'RACHA PERDIDA':['STREAK LOST','SERIE PIERDUTĂ'],
'AQUÍ NO':['NOT HERE','NU AICI'],
'Fin del reparto':['Delivery over','Sfârșitul livrării'],
'Puntos: {0} · {1} regalos entregados':['Points: {0} · {1} presents delivered','Puncte: {0} · {1:de} cadouri livrate'],

// ---- Camino de Belén ----
'Juegos navideños':['Christmas games','Jocuri de Crăciun'],
'Camino de Belén':['Road to Bethlehem','Drumul spre Betleem'],
'Guía a los Reyes Magos hasta el portal siguiendo la estrella.':['Guide the Three Wise Men to the stable by following the star.','Călăuzește-i pe cei trei magi până la iesle, urmând steaua.'],
'Lleva a los Reyes Magos al portal: coge lo que brilla (oro, incienso, mirra y los destellos de la estrella) y esquiva lo demás.':['Lead the Three Wise Men to the stable: grab whatever shines (gold, frankincense, myrrh and the star\'s sparkles) and dodge everything else.','Du-i pe cei trei magi la iesle: ia tot ce strălucește (aur, tămâie, smirnă și sclipirile stelei) și ferește-te de rest.'],
'Salta con A o tocando (mantén para más altura) y agáchate con ↓.':['Jump with A or a tap (hold to go higher) and duck with ↓.','Sari cu A sau atingând (ține apăsat pentru mai sus) și apleacă-te cu ↓.'],
'El desierto':['The desert','Deșertul'],
'El oasis':['The oasis','Oaza'],
'Jerusalén':['Jerusalem','Ierusalim'],
'Belén':['Bethlehem','Betleem'],
'Vuelta':['Lap','Tura'],
'+{0} PUNTOS':['+{0} POINTS','+{0} PUNCTE'],
'¡ORO!':['GOLD!','AUR!'],
'¡INCIENSO!':['FRANKINCENSE!','TĂMÂIE!'],
'¡MIRRA!':['MYRRH!','SMIRNĂ!'],
'¡HABÉIS LLEGADO A BELÉN!':['YOU HAVE REACHED BETHLEHEM!','AȚI AJUNS LA BETLEEM!'],
'Regalos entregados: {0} de 3':['Gifts delivered: {0} of 3','Daruri aduse: {0} din 3'],
'Fin del camino':['End of the road','Sfârșitul drumului'],
'Puntos: {0} · vuelta {1}':['Points: {0} · lap {1}','Puncte: {0} · tura {1}'],

// ---- Navidad ----
'¡Feliz Navidad!':['Merry Christmas!','Crăciun fericit!'],
'¡Felices fiestas!':['Happy holidays!','Sărbători fericite!'],
'¡Feliz {0}!':['Happy {0}!','La mulți ani, {0}!'],
'¡Felices Reyes!':['Happy Epiphany!','Bobotează fericită!'],
'Tocar un villancico':['Play a carol','Cântă un colind'],

// ---- Alunizaje ----
'Naves':['Ships','Nave'],
'¡ALUNIZAJE! +{0}':['TOUCHDOWN! +{0}','ASELENIZARE! +{0}'],
'FUERA DE PLATAFORMA':['OFF THE PAD','ÎN AFARA PLATFORMEI'],
'NAVE TORCIDA':['SHIP TILTED','NAVA ÎNCLINATĂ'],
'DEMASIADO RÁPIDO':['TOO FAST','PREA REPEDE'],
'Sin naves':['Out of ships','Fără nave'],
'COMB':['FUEL','COMB'],
'V.HOR ':['H.SPD ','V.OR '],
'V.VER ':['V.SPD ','V.VER '],
'ÁNGULO ':['ANGLE ','UNGHI '],
'SIN COMBUSTIBLE':['OUT OF FUEL','FĂRĂ COMBUSTIBIL'],
'Pósate en una plataforma ámbar despacio y con la nave derecha. Las más estrechas multiplican más.':['Land on an amber pad slowly and with the ship upright. Narrower pads multiply more.','Aterizează pe o platformă chihlimbar, încet și cu nava dreaptă. Cele mai înguste înmulțesc mai mult.'],
'←/→ girar · ↑ o A propulsar. Vigila el combustible y los indicadores: en rojo no es seguro.':['←/→ rotate · ↑ or A thrust. Watch your fuel and the gauges: red means unsafe.','←/→ rotire · ↑ sau A propulsie. Urmărește combustibilul și indicatoarele: roșu înseamnă nesigur.'],

// ---- Artillería ----
'¡Blanco!':['Direct hit!','Lovit!'],
'La máquina afina la puntería en cada ronda.':['The computer’s aim gets sharper every round.','Calculatorul ochește tot mai bine în fiecare rundă.'],
'¡Los dos por los aires!':['Both blown sky-high!','Amândoi au sărit în aer!'],
'Te han dado':['You’ve been hit','Ai fost lovit'],
'La explosión alcanza a los dos cañones.':['The blast reaches both cannons.','Explozia lovește ambele tunuri.'],
'Blanco sobre {0}.':['Direct hit on {0}.','{0} a fost lovit.'],
'VIENTO':['WIND','VÂNT'],
'ÁNGULO {0}°':['ANGLE {0}°','UNGHI {0}°'],
'POTENCIA {0}':['POWER {0}','PUTERE {0}'],
'Por turnos, ajusta el ángulo y la potencia de tu cañón y acierta al rival. Ojo con el viento.':['Take turns setting your cannon’s angle and power to hit your rival. Mind the wind.','Pe rând, reglează unghiul și puterea tunului și nimerește adversarul. Atenție la vânt.'],
'↑/↓ ángulo · ←/→ potencia · A disparar. A dobles, cada uno en su turno con la cruceta, WASD o las flechas.':['↑/↓ angle · ←/→ power · A fire. In 2-player mode, each on their turn with the D-pad, WASD or the arrows.','↑/↓ unghi · ←/→ putere · A trage. În doi, fiecare la rândul lui, cu crucea, WASD sau săgețile.'],

// ---- Bloques ----
'Líneas':['Lines','Linii'],
'Puntos: {0} · {1} líneas · nivel {2}':['Points: {0} · {1} lines · level {2}','Puncte: {0} · {1:de} linii · nivelul {2}'],
'SIG.':['NEXT','URM.'],
'LÍNEAS':['LINES','LINII'],
'↑ GIRA':['↑ TURN','↑ ROTIRE'],
'A CAE':['A DROP','A CADE'],
'Encaja las piezas y completa líneas para borrarlas.':['Fit the pieces together and complete lines to clear them.','Potrivește piesele și completează linii ca să le ștergi.'],
'←/→ mover · ↑ girar · ↓ bajar · A (Espacio) dejar caer · P pausa. En el móvil: arrastra, toca para girar y desliza hacia abajo para dejar caer.':['←/→ move · ↑ rotate · ↓ down · A (Space) drop · P pause. On mobile: drag, tap to rotate and swipe down to drop.','←/→ mută · ↑ rotește · ↓ coboară · A (Spațiu) aruncă jos · P pauză. Pe mobil: trage, atinge ca să rotești și glisează în jos ca să arunci.'],

// ---- Cajas ----
'Pasos':['Steps','Pași'],
'Empujes':['Pushes','Împingeri'],
'Resueltos':['Solved','Rezolvate'],
'¡Todos los niveles resueltos!':['All levels solved!','Toate nivelurile rezolvate!'],
'Has completado los {0} niveles.':['You’ve completed all {0} levels.','Ai terminat toate cele {0:de} niveluri.'],
'La próxima partida vuelve a empezar desde el nivel 1.':['The next game starts again from level 1.','Următoarea partidă reîncepe de la nivelul 1.'],
'¡RESUELTO!':['SOLVED!','REZOLVAT!'],
'¡ENHORABUENA!':['WELL DONE!','FELICITĂRI!'],
'Empuja todas las cajas hasta las casillas marcadas. Solo puedes empujar, nunca tirar, y de una en una.':['Push every box onto the marked squares. You can only push, never pull, and one at a time.','Împinge toate cutiile pe pătratele marcate. Poți doar să împingi, niciodată să tragi, și câte una.'],
'Cruceta, WASD o flechas: moverte · A: deshacer el último paso. Para repetir el nivel, pulsa Pausa y luego Reiniciar. En el móvil, desliza para moverte.':['D-pad, WASD or arrows: move · A: undo the last step. To replay the level, press Pause and then Restart. On mobile, swipe to move.','Cruce, WASD sau săgeți: mișcare · A: anulează ultimul pas. Ca să reiei nivelul, apasă Pauză și apoi Reîncepe. Pe mobil, glisează ca să te miști.'],

// ---- Ciempiés ----
'Dispara al ciempiés antes de que llegue abajo. Si le das en medio, se parte en dos. Cuidado con la araña.':['Shoot the centipede before it reaches the bottom. Hit it in the middle and it splits in two. Watch out for the spider.','Trage în miriapod înainte să ajungă jos. Dacă îl nimerești la mijloc, se rupe în două. Atenție la păianjen.'],
'Cruceta, WASD o flechas: moverte · A (mantener): disparar. En el móvil, arrastra el dedo por la zona de abajo para moverte y disparar.':['D-pad, WASD or arrows: move · A (hold): shoot. On mobile, drag your finger across the bottom area to move and shoot.','Cruce, WASD sau săgeți: mișcare · A (ține apăsat): trage. Pe mobil, trage degetul prin zona de jos ca să te miști și să tragi.'],

// ---- Código ----
'Código no descubierto':['Code not cracked','Codul nu a fost descifrat'],
'Puntos: {0} · {1} códigos descubiertos':['Points: {0} · {1} codes cracked','Puncte: {0} · {1:de} coduri descifrate'],
'¡BIEN!':['NICE!','BRAVO!'],
'CÓDIGO':['CODE','COD'],
'Adivina la combinación secreta de 4 colores en 10 intentos (puede haber colores repetidos).':['Guess the secret 4-colour combination in 10 tries (colours can repeat).','Ghicește combinația secretă de 4 culori din 10 încercări (culorile se pot repeta).'],
'Pistas: cuadro lleno = color en su sitio; hueco = color que está en otro sitio.':['Clues: filled square = right colour in the right place; hollow = right colour in another place.','Indicii: pătrat plin = culoare la locul ei; gol = culoare care e în alt loc.'],
'←/→ elegir hueco · ↑/↓ cambiar color · A comprobar. En el móvil, toca un hueco para cambiar su color y toca la A de la fila para comprobar.':['←/→ pick a slot · ↑/↓ change colour · A check. On mobile, tap a slot to change its colour and tap the row’s A to check.','←/→ alege locul · ↑/↓ schimbă culoarea · A verifică. Pe mobil, atinge un loc ca să-i schimbi culoarea și atinge A de pe rând ca să verifici.'],

// ---- Cuatro en línea ----
'Columna {0}':['Column {0}','Coloana {0}'],
'Tu turno: elige columna':['Your turn: pick a column','Rândul tău: alege o coloană'],
'Tablero lleno: empate.':['Board full: draw.','Tabla e plină: egalitate.'],

// ---- Enjambre ----
'Derriba el enjambre antes de que te alcance. La reina aguanta dos disparos y puede capturar tu nave con un rayo: derríbala en vuelo para recuperarla y llevar nave doble.':['Shoot down the swarm before it gets you. The queen takes two hits and can capture your ship with a beam: shoot her down in flight to get it back and fly a double ship.','Doboară roiul înainte să te ajungă. Regina rezistă la două lovituri și îți poate captura nava cu o rază: doboar-o în zbor ca s-o recuperezi și să ai navă dublă.'],
'FASE DE BONIFICACIÓN':['BONUS STAGE','ETAPĂ BONUS'],
'¡NAVE CAPTURADA!':['SHIP CAPTURED!','NAVĂ CAPTURATĂ!'],
'¡NAVE RESCATADA!':['SHIP RESCUED!','NAVĂ SALVATĂ!'],
'NAVE PERDIDA':['SHIP LOST','NAVĂ PIERDUTĂ'],
'¡PERFECTO! +{0}':['PERFECT! +{0}','PERFECT! +{0}'],
'IMPACTOS {0}/24 · +{1}':['HITS {0}/24 · +{1}','LOVITURI {0}/24 · +{1}'],
// ---- Hundir la flota ----
' barcos':[' ships',' nave'],
'¡Flota enemiga hundida!':['Enemy fleet sunk!','Flota inamică scufundată!'],
'Lo has conseguido en {0} disparos.':['You did it in {0} shots.','Ai reușit din {0:de} trageri.'],
'Récord: {0} disparos':['Best: {0} shots','Record: {0:de} trageri'],
'La máquina hunde tu flota':['The computer sinks your fleet','Calculatorul îți scufundă flota'],
'Has hecho {0} disparos.':['You fired {0} shots.','Ai tras de {0:de} ori.'],
'Pulsa Otra vez para la revancha.':['Press Again for a rematch.','Apasă Din nou pentru revanșă.'],
'Ha hundido la flota en {0} disparos.':['Sank the fleet in {0} shots.','A scufundat flota din {0:de} trageri.'],
'AGUA':['MISS','APĂ'],
'¡TOCADO!':['HIT!','LOVIT!'],
'¡HUNDIDO!':['SUNK!','SCUFUNDAT!'],
'Que {0} no mire la pantalla.':['{0}, don’t look at the screen.','{0} să nu se uite la ecran.'],
'Listo':['Ready','Gata'],
'TU TURNO':['YOUR TURN','RÂNDUL TĂU'],
'TURNO DE {0}':['{0}’S TURN','RÂNDUL LUI {0}'],
'TU FLOTA':['YOUR FLEET','FLOTA TA'],
'FLOTA DE {0}':['{0}’S FLEET','FLOTA LUI {0}'],
'ENEMIGO':['ENEMY','INAMIC'],
'Hunde los 5 barcos del rival antes de que hunda los tuyos. Si tocas un barco, vuelves a disparar.':['Sink your rival’s 5 ships before they sink yours. If you hit a ship, you fire again.','Scufundă cele 5 nave ale adversarului înainte să ți le scufunde pe ale tale. Dacă lovești o navă, mai tragi o dată.'],
'Cruceta, WASD o flechas: apuntar · A: disparar. También puedes tocar la casilla. A dobles, os pasáis el dispositivo en cada turno.':['D-pad, WASD or arrows: aim · A: fire. You can also tap the square. In 2-player mode, pass the device each turn.','Cruce, WASD sau săgeți: ochește · A: trage. Poți și să atingi pătratul. În doi, vă dați dispozitivul de la unul la altul la fiecare rând.'],

// ---- Invasores ----
'Invasión completada':['Invasion complete','Invazie reușită'],
'Detén la invasión antes de que lleguen al suelo.':['Stop the invasion before they reach the ground.','Oprește invazia înainte să ajungă la sol.'],
'←/→ mover · A o ↑ disparar. En el móvil: mantén el dedo en la pantalla para moverte y disparar.':['←/→ move · A or ↑ shoot. On mobile: keep your finger on the screen to move and shoot.','←/→ mișcare · A sau ↑ trage. Pe mobil: ține degetul pe ecran ca să te miști și să tragi.'],

// ---- Laberinto ----
'Te han pillado':['They got you','Te-au prins'],
'¡PREPARADOS!':['GET READY!','PREGĂTIȚI-VĂ!'],
'¡NIVEL SUPERADO!':['LEVEL CLEARED!','NIVEL TRECUT!'],
'Recoge todos los puntos sin que te pille ningún virus. Las pastillas grandes los vuelven vulnerables: ¡a por ellos!':['Collect every dot without getting caught by a virus. The big pills make them vulnerable: go get them!','Adună toate punctele fără să te prindă vreun virus. Pastilele mari îi fac vulnerabili: la atac!'],
'Cruceta, WASD o flechas para moverte (puedes girar antes de llegar al cruce). En el móvil, desliza.':['D-pad, WASD or arrows to move (you can turn before reaching the junction). On mobile, swipe.','Cruce, WASD sau săgeți ca să te miști (poți vira înainte să ajungi la intersecție). Pe mobil, glisează.'],

// ---- Memoria de colores ----
'Memoria':['Memory','Memorie'],
'Repite la secuencia con clic o con las flechas.':['Repeat the sequence by clicking or with the arrows.','Repetă secvența cu clic sau cu săgețile.'],
'Ronda ':['Round ','Runda '],
'Mira…':['Watch…','Privește…'],
'¡Tu turno!':['Your turn!','Rândul tău!'],
'¡Bien!':['Nice!','Bravo!'],
'Ahora J2':['Now P2','Acum J2'],
'Fallo':['Wrong','Greșit'],
'¡Fallo!':['Wrong!','Greșit!'],
'Has completado {0} {1}.':['You completed {0} {1}.','Ai completat {0} {1}.'],
'ronda':['round','rundă'],
'rondas':['rounds','runde'],
'Gana J{0}':['P{0} wins','Câștigă J{0}'],
'¡Gana J{0}!':['P{0} wins!','Câștigă J{0}!'],
'J{0} ha fallado en la ronda {1}.':['P{0} slipped up in round {1}.','J{0} a greșit în runda {1}.'],
'Mira la secuencia y repítela. Cada ronda añade un color.':['Watch the sequence and repeat it. Each round adds a colour.','Privește secvența și repet-o. Fiecare rundă adaugă o culoare.'],
'A dobles, los dos repetís la misma secuencia por turnos: pierde quien falle primero.':['In 2-player mode, you both repeat the same sequence in turns: the first to slip up loses.','În doi, repetați pe rând aceeași secvență: pierde cine greșește primul.'],

// ---- Minas ----
'⚑ Bandera: {0}':['⚑ Flag: {0}','⚑ Steag: {0}'],
'no':['off','nu'],
'sí':['on','da'],
'Destapa una casilla para empezar: la primera nunca es mina.':['Uncover a square to start: the first one is never a mine.','Descoperă un pătrat ca să începi: primul nu e niciodată mină.'],
'Clic derecho, pulsación larga o F para poner bandera.':['Right-click, long press or F to place a flag.','Clic dreapta, apăsare lungă sau F ca să pui steag.'],
'¡Boom! Has pisado una mina.':['Boom! You stepped on a mine.','Bum! Ai călcat pe o mină.'],
'¡Campo despejado en {0} s!':['Field cleared in {0} s!','Teren curățat în {0} s!'],
' Nuevo mejor tiempo.':[' New best time.',' Timp record nou.'],
'{0} minas alrededor':['{0} mines around','{0} mine în jur'],
'vacía':['empty','gol'],
'bandera':['flag','steag'],
'tapada':['covered','acoperit'],

// ---- Defensa de misiles ----
'Ciudades':['Cities','Orașe'],
'Ciudades destruidas':['Cities destroyed','Orașe distruse'],
'OLEADA {0} SUPERADA · x{1}':['WAVE {0} CLEARED · x{1}','VALUL {0} TRECUT · x{1}'],
'OLEADA {0}  ·  PUNTOS x{1}':['WAVE {0}  ·  POINTS x{1}','VALUL {0}  ·  PUNCTE x{1}'],
'Protege las seis ciudades: lanza antimisiles para que su explosión destruya los misiles que caen.':['Protect the six cities: launch anti-missiles so their blast destroys the falling missiles.','Apără cele șase orașe: lansează antirachete ca explozia lor să distrugă rachetele care cad.'],
'Cruceta, WASD o flechas: mover el punto de mira · A: disparar. Con el ratón o en el móvil, toca donde quieras que explote.':['D-pad, WASD or arrows: move the crosshair · A: fire. With the mouse or on mobile, tap where you want it to explode.','Cruce, WASD sau săgeți: mută ținta · A: trage. Cu mouse-ul sau pe mobil, atinge unde vrei să explodeze.'],

// ---- Motos de luz ----
'¡Ronda ganada!':['Round won!','Rundă câștigată!'],
'La máquina va un poco más rápido en cada ronda.':['The computer gets a little faster every round.','Calculatorul merge puțin mai repede în fiecare rundă.'],
'¡Choque frontal!':['Head-on crash!','Coliziune frontală!'],
'Te has estrellado':['You crashed','Te-ai prăbușit'],
'Las dos motos se han estrellado a la vez.':['Both bikes crashed at the same time.','Ambele motoare s-au prăbușit în același timp.'],
'¡YA!':['GO!','START!'],
'Tu moto deja una estela que no se borra. No choques con los muros ni con ninguna estela.':['Your bike leaves a trail that never fades. Don’t hit the walls or any trail.','Motorul tău lasă o urmă care nu se șterge. Nu te lovi de ziduri sau de vreo urmă.'],
'A dobles: J1 (verde) con WASD o la cruceta, J2 (ámbar) con las flechas. En el móvil, desliza en tu mitad.':['2 players: P1 (green) with WASD or the D-pad, P2 (amber) with the arrows. On mobile, swipe on your half.','În doi: J1 (verde) cu WASD sau crucea, J2 (chihlimbar) cu săgețile. Pe mobil, glisează pe jumătatea ta.'],

// ---- Parcelas ----
'Arrastra para marcar una parcela. Cada una, con una sola pista: su número de casillas y su forma.':['Drag to mark a plot. Each one holds exactly one clue: its number of cells and its shape.','Trage ca să marchezi o parcelă. Fiecare are un singur indiciu: numărul de căsuțe și forma.'],
'Menos tiempo en repartir el terreno.':['Least time to divide up the land.','Cel mai scurt timp pentru a împărți terenul.'],
// ---- Trazo ----
'Empieza en el 1 y arrastra: pasa por los números en orden y por todas las casillas.':['Start at 1 and drag: go through the numbers in order and through every cell.','Începe de la 1 și trage: treci prin numere în ordine și prin toate căsuțele.'],
'Menos tiempo en completar las 5 partidas del nivel.':['Least time to complete the 5 boards of the level.','Cel mai scurt timp pentru a termina cele 5 table ale nivelului.'],
'Reiniciar nivel':['Restart level','Repornește nivelul'],
'Partida':['Board','Tabla'],
'Partida {0} de {1}':['Board {0} of {1}','Tabla {0} din {1}'],
'¡Partida {0} de {1} superada!':['Board {0} of {1} cleared!','Tabla {0} din {1} terminată!'],
'¡Nivel completado en {0} s!':['Level completed in {0} s!','Nivel terminat în {0} s!'],
// ---- Trazo y Parcelas ----
'Nuevo tablero':['New board','Tablă nouă'],
'¡Resuelto en {0} s!':['Solved in {0} s!','Rezolvat în {0} s!'],
'Casillas':['Cells','Căsuțe'],
// ---- Pájaro saltarín ----
'¡Plaf!':['Splat!','Pleosc!'],
'¡PULSA PARA VOLAR!':['PRESS TO FLY!','APASĂ CA SĂ ZBORI!'],
'Pasa entre las tuberías sin tocarlas.':['Fly between the pipes without touching them.','Treci printre țevi fără să le atingi.'],
'A, ↑, un clic o un toque: aletear.':['A, ↑, a click or a tap: flap.','A, ↑, un clic sau o atingere: bate din aripi.'],

// ---- Paletas ----
'Gana quien llegue a':['First to','Câștigă cine ajunge la'],
'Resultado: {0} – {1}':['Score: {0} – {1}','Scor: {0} – {1}'],
'¡Has ganado!':['You win!','Ai câștigat!'],
'Racha: {0} {1}.':['Streak: {0} {1}.','Serie: {0} {1}.'],
'victoria':['win','victorie'],
'victorias seguidas':['wins in a row','victorii la rând'],
'Gana la máquina':['The computer wins','Câștigă calculatorul'],
'Tu racha ha sido de {0}.':['Your streak was {0}.','Seria ta a fost de {0}.'],
'Devuelve la pelota. Gana quien llegue antes a 7.':['Return the ball. First to 7 wins.','Returnează mingea. Câștigă primul care ajunge la 7.'],
'J1: W/S, la cruceta o arrastrando en la mitad izquierda. J2: flechas o la mitad derecha.':['P1: W/S, the D-pad or dragging on the left half. P2: arrows or the right half.','J1: W/S, crucea sau tragând pe jumătatea stângă. J2: săgețile sau jumătatea dreaptă.'],

// ---- Rana ----
'¡A la orilla no!':['Not the riverbank!','Nu pe mal!'],
'¡Se acabó el tiempo!':['Time’s up!','Timpul a expirat!'],
'¡Atropellada!':['Run over!','Călcată de mașină!'],
'¡Al agua!':['Into the water!','În apă!'],
'¡Arrastrada por el río!':['Swept away by the river!','Luată de râu!'],
'Cruza la carretera y el río hasta las cinco casillas de arriba. En el agua, salta sobre troncos y tortugas: las que parpadean se van a sumergir.':['Cross the road and the river to the five slots at the top. In the water, hop onto logs and turtles: the blinking ones are about to dive.','Traversează șoseaua și râul până la cele cinci locuri de sus. În apă, sari pe bușteni și pe broaște țestoase: cele care clipesc se vor scufunda.'],
'Cruceta, WASD o flechas: saltar. En el móvil, toca o desliza.':['D-pad, WASD or arrows: hop. On mobile, tap or swipe.','Cruce, WASD sau săgeți: sari. Pe mobil, atinge sau glisează.'],

// ---- Reversi ----
'Tu turno (verde)':['Your turn (green)','Rândul tău (verde)'],
'Empate a {0}.':['Draw at {0} each.','Egalitate, {0} la {0}.'],
'¡Has ganado {0} a {1}! Racha: {2}':['You won {0} to {1}! Streak: {2}','Ai câștigat cu {0} la {1}! Serie: {2}'],
'Gana la máquina {0} a {1}.':['The computer wins {0} to {1}.','Câștigă calculatorul cu {0} la {1}.'],
'¡Gana {0} {1} a {2}!':['{0} wins {1} to {2}!','Câștigă {0} cu {1} la {2}!'],
'{0} no puede mover y pasa. ':['{0} can’t move and passes. ','{0} nu poate muta și pasează. '],
'La máquina vuelve a mover…':['The computer moves again…','Calculatorul mută din nou…'],
'Vuelve a mover {0}.':['{0} moves again.','{0} mută din nou.'],

// ---- Rocas espaciales ----
'Nave destruida':['Ship destroyed','Navă distrusă'],
'Destruye las rocas: las grandes se parten en trozos más pequeños.':['Destroy the rocks: big ones break into smaller pieces.','Distruge rocile: cele mari se sparg în bucăți mai mici.'],
'←/→ girar · ↑ propulsar · A disparar · ↓ hiperespacio. En el móvil, usa la cruceta y A; tocar la pantalla también dispara.':['←/→ rotate · ↑ thrust · A shoot · ↓ hyperspace. On mobile, use the D-pad and A; tapping the screen also shoots.','←/→ rotire · ↑ propulsie · A trage · ↓ hiperspațiu. Pe mobil, folosește crucea și A; atingerea ecranului trage și ea.'],

// ---- Rompemuros ----
'PULSA A PARA LANZAR':['PRESS A TO LAUNCH','APASĂ A CA SĂ LANSEZI'],
'Rompe todos los ladrillos sin dejar caer la pelota.':['Break all the bricks without dropping the ball.','Sparge toate cărămizile fără să scapi mingea.'],
'Mueve la pala con ←/→, el ratón o el dedo. A o un toque lanza la pelota.':['Move the paddle with ←/→, the mouse or your finger. A or a tap launches the ball.','Mută paleta cu ←/→, mouse-ul sau degetul. A sau o atingere lansează mingea.'],

// ---- Serpiente ----
'Tablero de la serpiente':['Snake board','Tabla șarpelui'],
'Las dos serpientes se han estrellado a la vez.':['Both snakes crashed at the same time.','Ambii șerpi s-au izbit în același timp.'],
'Fruta: J1 {0} · J2 {1}':['Fruit: P1 {0} · P2 {1}','Fructe: J1 {0} · J2 {1}'],
'Come fruta para crecer. No choques con los muros ni con ninguna serpiente.':['Eat fruit to grow. Don’t hit the walls or any snake.','Mănâncă fructe ca să crești. Nu te lovi de ziduri sau de vreun șarpe.'],
'A dobles: J1 (verde) con WASD o la cruceta, J2 (ámbar) con las flechas. Gana quien sobreviva.':['2 players: P1 (green) with WASD or the D-pad, P2 (amber) with the arrows. Last one alive wins.','În doi: J1 (verde) cu WASD sau crucea, J2 (chihlimbar) cu săgețile. Câștigă cine supraviețuiește.'],

// ---- Tres en raya ----
'Casilla {0}: {1}':['Square {0}: {1}','Căsuța {0}: {1}'],
'Tu turno (X)':['Your turn (X)','Rândul tău (X)'],
'J1 (X)':['P1 (X)','J1 (X)'],
'J2 (O)':['P2 (O)','J2 (O)'],

// ---- Página (index.html) ----
'Retrocade · juegos retro':['Retrocade · retro games','Retrocade · jocuri retro'],
'Juegos retro sencillos con estética de ordenador de los 80, a 1 o 2 jugadores y con récords online.':['Simple retro games with an 80s home-computer look, for 1 or 2 players, with online high scores.','Jocuri retro simple, cu aspect de calculator din anii ’80, pentru 1 sau 2 jucători și cu recorduri online.'],
'Idioma':['Language','Limba'],
'Sonido':['Sound','Sunet'],
'Efecto CRT':['CRT effect','Efect CRT'],
'Instalar app':['Install app','Instalează aplicația'],
'Para instalar Retrocade en el iPhone o iPad, ábrela en <b>Safari</b>, pulsa los <b>tres puntitos</b>, luego <b>Compartir</b> (el cuadrado con la flecha hacia arriba) y luego <b>Añadir a pantalla de inicio</b>. Si la has abierto desde WhatsApp u otra app, ábrela antes en Safari.':
  ['To install Retrocade on your iPhone or iPad, open it in <b>Safari</b>, tap the <b>three dots</b>, then <b>Share</b> (the square with the arrow pointing up) and then <b>Add to Home Screen</b>. If you opened it from WhatsApp or another app, open it in Safari first.',
   'Ca să instalezi Retrocade pe iPhone sau iPad, deschide-l în <b>Safari</b>, apasă pe <b>cele trei puncte</b>, apoi pe <b>Partajează</b> (pătratul cu săgeata în sus) și apoi pe <b>Adaugă pe ecranul principal</b>. Dacă l-ai deschis din WhatsApp sau din altă aplicație, deschide-l mai întâi în Safari.'],
'Entendido':['Got it','Am înțeles'],
'Cruceta':['D-pad','Cruce de direcție'],
'Arriba':['Up','Sus'],
'Izquierda':['Left','Stânga'],
'Derecha':['Right','Dreapta'],
'Abajo':['Down','Jos'],
'B: volver al menú':['B: back to menu','B: înapoi la meniu'],
'A: acción':['A: action','A: acțiune'],
'Teclado: <kbd>←↑↓→</kbd> o <kbd>WASD</kbd> para moverte, <kbd>Espacio</kbd> = A, <kbd>Esc</kbd> = B (menú). A dobles, J1 usa <kbd>WASD</kbd> o la cruceta y J2 las <kbd>flechas</kbd>; en el móvil, cada uno desliza en su mitad del tablero.':
  ['Keyboard: <kbd>←↑↓→</kbd> or <kbd>WASD</kbd> to move, <kbd>Space</kbd> = A, <kbd>Esc</kbd> = B (menu). In 2-player mode, P1 uses <kbd>WASD</kbd> or the D-pad and P2 the <kbd>arrows</kbd>; on mobile, each swipes on their half of the board.',
   'Tastatură: <kbd>←↑↓→</kbd> sau <kbd>WASD</kbd> pentru mișcare, <kbd>Spațiu</kbd> = A, <kbd>Esc</kbd> = B (meniu). În doi, J1 folosește <kbd>WASD</kbd> sau crucea, iar J2 <kbd>săgețile</kbd>; pe mobil, fiecare glisează pe jumătatea lui de tablă.'],
'Juegos retro para 1 o 2 jugadores, que también funcionan sin conexión. Tu récord personal se guarda en este dispositivo y el top 25 de cada juego es online, compartido por todos los jugadores.':
  ['Retro games for 1 or 2 players that also work offline. Your personal best is saved on this device, and each game’s top 25 is online, shared by all players.',
   'Jocuri retro pentru 1 sau 2 jucători, care merg și fără conexiune. Recordul tău personal se salvează pe acest dispozitiv, iar topul 25 al fiecărui joc e online, comun pentru toți jucătorii.'],
'Diseño y web: Esteban Calvo':['Design and website: Esteban Calvo','Design și site: Esteban Calvo']
};

const KEY='rc:idioma';
function pick(){
  try{const v=JSON.parse(localStorage.getItem(KEY));if(LANGS[v])return v}catch(e){}
  for(const l of navigator.languages||[navigator.language||'']){
    const p=String(l).toLowerCase().slice(0,2);
    if(LANGS[p])return p;
    if(p==='ca'||p==='gl'||p==='eu')return 'es';
  }
  return 'en';
}
const lang=pick(),col=COL[lang];
// En rumano, a partir de 20 (y en los números terminados en 00) se dice «20 de puncte».
const needsDe=v=>{const n=parseInt(String(v).replace(/\D/g,''),10);if(isNaN(n))return false;const r=n%100;return r>=20||(n>0&&r===0)};
const missing=new Set();
window.T=function(s,...a){
  let r=s;
  if(col!==undefined){const row=TX[s];if(row&&row[col]!=null)r=row[col];else if(!missing.has(s)){missing.add(s);console.warn('[idiomas] falta traducir:',s)}}
  return r.replace(/\{(\d)(:de)?\}/g,(m,i,de)=>{const v=a[i];return de&&needsDe(v)?v+' de':String(v)});
};
window.I18N={lang,locale:LANGS[lang].locale,langs:LANGS,
  set(l){if(!LANGS[l]||l===lang)return;try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}location.reload()}};

// Textos fijos de la página: data-t (contenido), data-t-aria (aria-label) y data-t-alt (alt).
document.documentElement.lang=lang;
if(lang!=='es'){
  for(const el of document.querySelectorAll('[data-t]'))el.innerHTML=T(el.innerHTML.trim());
  for(const el of document.querySelectorAll('[data-t-aria]'))el.setAttribute('aria-label',T(el.getAttribute('aria-label')));
  for(const el of document.querySelectorAll('[data-t-alt]'))el.alt=T(el.alt);
  document.title=T('Retrocade · juegos retro');
  const md=document.querySelector('meta[name=description]');if(md)md.content=T(md.content);
}
// Selector de idioma: al cambiar se recarga la página (los juegos y el menú se vuelven a crear en el nuevo idioma).
const sel=document.getElementById('tLang');
if(sel){
  for(const [k,v] of Object.entries(LANGS)){const o=document.createElement('option');o.value=k;o.textContent=v.name;o.lang=k;sel.append(o)}
  sel.value=lang;
  sel.addEventListener('change',()=>window.I18N.set(sel.value));
}
}
