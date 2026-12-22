# Encargo común · v48–v50 de Mi Rutina

S = /tmp/claude-0/s/413735087507/scratchpad · app: `index.html` (código, CSS y HTML en un solo archivo), `figuras.js`, `sw.js`, `vendor/`. Sin build: se publica tal cual en GitHub Pages. Funciona sin conexión.

## Qué pidió quien la usa (en corto)
La app tiene demasiadas cosas: organizarla, que se vea bien a pantalla completa, y acortar Ajustes y Progreso. El muñeco de los músculos es feo; las animaciones de los ejercicios sí gustan. Agregar un ejercicio debe ser facilísimo: creado entero, con su animación y EN SU SITIO, no al final. Un puesto puede tener varios ejercicios con la misma función y se elige según la máquina libre. El asistente debe poder con todo (crear ejercicios y rutinas, registrar lo hecho si se le cuenta, corregir calendario, ajustes, progreso) y razonar como un experto en entrenamiento. Optimizar a fondo. Trabajo riguroso.

Lo usan dos personas: una en el gimnasio (objetivo «masa») y otra en casa (objetivo «salud»), que necesita letra grande y pocas decisiones.

## Principio que manda: RESTAR
- Cada pantalla contesta UNA pregunta. Lo que no la contesta se quita, se pliega o se va a otra pantalla. No se añade una tarjeta para explicar otra.
- Texto: una línea por idea. Las explicaciones largas, detrás de un toque.
- Quitar algo de la vista NO es quitar la función ni los datos: nada de lo que hoy se puede hacer deja de poderse; puede costar un toque más. Si crees que algo sobra del todo, dilo en tu informe, no lo borres.

## Contratos entre piezas (no cambiar sin avisar)
- **Músculos**: las claves son las de ZNAME/ZONAS (pecho, espalda, delt_anterior, delt_lateral, delt_posterior, biceps, triceps, antebrazo, cuadriceps, isquios, gluteo, gemelo, aductores, core, lumbar, trapecio_cuello, cuello…).
- **HU-82** expone `MAPA.dibuja(vistas,p,s)` con la misma firma de hoy, y además `cuerpoCalor({musculo:0..1})` → SVG de frente y espalda con la intensidad de cada músculo.
- **HU-85** crea `biblioteca.js` → `window.BIB = [{s,n,al,p,s2,eq,pat,t,load,sets,reps,holdSec,rest,pasos,dif}]` (s: slug de la figura; n: nombre en español; al: otros nombres; p/s2: músculos principales/secundarios; eq: equipo con las claves de EQ; pat: patrón de movimiento; t: type de EX; pasos: 2–4 frases). Las figuras, un archivo por ejercicio en `figs/<slug>.js`, bajo demanda; `figuraLista(slug)` → Promise.
- **Patrones (pat)**: empuje_h, empuje_v, traccion_h, traccion_v, rodilla, cadera, zancada, aisla_pecho, aisla_espalda, aisla_hombro, aisla_biceps, aisla_triceps, aisla_cuadriceps, aisla_isquios, aisla_gluteo, aductores, gemelo, core, lumbar, cuello, antebrazo, cardio, movilidad, estiramiento, postura, equilibrio.
- **HU-86** guarda en `rp_rutinas = {v:1, r:{ [clave]: {name, desc, group, list:[ids en orden], warm:[ids], alt:{id:[ids]}, propia:true?, del:true? } }}`. Una rutina de fábrica sin entrada es la del código. Expone `patronDe(id)`, `colocaEn(k,id)` → `{i, antes, despues, porque}` (pura), `ponEnRutina(k,id,{i})`, `mueveEnRutina(k,id,i)`, `quitaDeRutina(k,id)`, `altDe(k,id)`, `ponAlt(k,id,ids)`, `guardaRutina(def)` → clave, `borraRutina(k)`, `creaEjercicio(def)` → id (en `rp_custom`, con `fig` = slug y `pat`).

## Reglas que no se negocian
1. **Datos**: las copias y los datos de cualquier versión anterior se leen igual. Clave nueva = entra en la copia, en el saneado al arrancar (busca `rp_custom:o=>` cerca de la línea 3033) y en el borrado total. Nada escribe datos sin que se pueda deshacer.
2. **Pruebas**: nunca se salta, desactiva ni afloja una prueba para que pase. Si una prueba mira algo que cambia a propósito, se reescribe para comprobar el MISMO comportamiento en el sitio nuevo. Cada función nueva lleva pruebas y cada arreglo, una que falle antes.
3. **Repo público**: nada personal ni de salud de personas concretas en código, commits o pruebas. Nunca claves. Ninguna llamada real a la API de Claude.
4. **DISENO.md manda** en estilo (tokens de color y espacio, tamaños de letra, 44 px, foco, contraste, «reducir movimiento», español llano sin jerga). Si cambias una regla, actualiza su sección en pocas líneas. No crees otros documentos.
5. Código como el de alrededor: compacto, comentarios solo del porqué, en español. Sin dependencias nuevas salvo que tu encargo lo diga; con licencia abierta y su crédito en LICENSE.
6. No toques VERSION, CACHE ni RESUMEN-NOCHE.md: lo hace quien cierra la versión. En `sw.js`, solo si tu encargo lo pide.

## Cómo trabajar
- Tu copia: el worktree que dice tu encargo. No toques los demás ni `/home/user/rutina-postura`. El directorio del shell se reinicia en cada comando: usa rutas completas.
- Pruebas locales, filtradas y por debajo de 2 min cada orden: `CI=1 python3 tests/run.py --solo-normal --filtro "texto"` (también `--solo-reducido`). Un filtro puede dar fallos por depender de la prueba anterior de su grupo: compáralo con el código de partida antes de culparte.
- La suite completa corre en GitHub: `git push -u origin <tu rama>` y luego, en segundo plano, `bash S/suite5.sh <tu worktree> > S/suite_<tu rama>.txt` (necesita todo confirmado y subido). Termina con VERDE o ROJO.
- Mira lo que haces: capturas con Playwright (`NODE_PATH=/opt/node-tools/node_modules node …`; modelo en `S/r47mio/lib.js` y `ver48.js`) a 360×740, 390×844, 768×1024 y 1366×768, en claro y oscuro, y con letra al 130 %. Ábrelas y júzgalas con ojo exigente antes de dar algo por bueno.
- Commits pequeños, uno por unidad, en español. Terminan con estas dos líneas:
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA
- Nunca `--force` ni `--no-verify`. No abras PR ni comentes en GitHub. No cierres programas que no arrancaste tú. Si algo te lo deniega un permiso, no lo rodees: dilo.
- Sube tu rama a menudo: el contenedor puede reiniciarse.
- No lances otros agentes.

## Tu informe final (corto)
Qué cambió para quien la usa, rama y commit, resultado de la suite en GitHub (número de pruebas; si no la viste terminar, dilo), rutas de las capturas clave, qué quedó sin comprobar y qué decidiste que otra persona podría querer cambiar.
