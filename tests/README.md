# Pruebas de Mi Rutina

Un solo comando, desde la raíz del repo:

```
python tests/run.py
```

Sale con código 0 si todo pasa y 1 si algo falla. La suite entera corre dos veces: tal cual y con `--force-prefers-reduced-motion`, como en un teléfono con «Quitar animaciones» (HU-70). Son unos minutos; con `--partes 4`, bastante menos. No hace falta instalar nada: usa Python 3 y Edge (o Chrome si Edge no responde) en modo sin interfaz.

Otras opciones:

- `python tests/run.py --filtro suggestLoad` corre solo las pruebas cuyo `escenario › nombre` contiene ese texto.
- `python tests/run.py --partes 4` reparte los escenarios entre 4 navegadores a la vez y da un solo resumen. Cada escenario arranca la app de cero, así que no dependen unos de otros; si el reparto perdiera alguna prueba, la corrida sale en rojo.
- `python tests/run.py --solo-reducido` corre solo la pasada con menos movimiento, y `--solo-normal` solo la otra: para iterar, y en la CI, que las lleva a la vez en dos trabajos.
- `python tests/run.py --servir` deja el servidor arriba e imprime la URL del arnés, para abrirlo en un navegador y depurar con las herramientas de desarrollo.
- `python tests/run.py --navegador "C:/ruta/chrome.exe"` fuerza un navegador.
- `python tests/run.py --json salida.json` guarda los resultados crudos; los de la pasada con menos movimiento, en `salida.reducido.json`.

## Perfiles de letra

La app pinta con la letra del sistema, y en Linux esa la decide fontconfig: cada máquina puede
tener una distinta, y el mismo texto mide hasta un 20 % más de una a otra (DISENO §3). Las
pruebas comprueban invariantes que valen con cualquier letra, pero solo lo demuestran si corren
con varias. Antes de dar por buena una historia que toque la maqueta, corre la CI con tres:

- **la que tenga la máquina** (en el contenedor de desarrollo, Inter: estrecha);
- **DejaVu Sans**, ancha: es la de `ubuntu-latest` en GitHub Actions, así que este perfil
  reproduce la CI de GitHub con sus mismas cifras;
- **Roboto**, la de Android.

Se eligen con `FONTCONFIG_FILE`, que Chrome respeta, sin tocar nada del sistema ni del repo:

```
FONTCONFIG_FILE=/ruta/fuera/del/repo/dejavu.conf CI=1 python3 tests/run.py
```

`dejavu.conf` (DejaVu Sans viene en casi cualquier Linux, `fonts-dejavu-core`):

```xml
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <include ignore_missing="yes">/etc/fonts/fonts.conf</include>
  <selectfont><rejectfont><glob>*Inter*</glob></rejectfont></selectfont>
  <alias binding="strong"><family>sans-serif</family><prefer><family>DejaVu Sans</family></prefer></alias>
  <alias binding="strong"><family>system-ui</family><prefer><family>DejaVu Sans</family></prefer></alias>
</fontconfig>
```

Para Roboto, el mismo archivo con `Roboto` en vez de `DejaVu Sans` y dos líneas más tras el
`include`: `<dir>` con la carpeta de sus `.ttf` y `<cachedir>` con una carpeta de caché, las dos
fuera del repo. Chrome no carga por fontconfig los `.woff` (los del paquete `@fontsource/roboto`,
por ejemplo): conviértelos a `.ttf` con fontTools (`TTFont(x)`, `flavor=None`, `save`) y deja las
cuatro (400, 500, 700 y 900) con familia «Roboto» y su estilo (registros 1 y 2 de la tabla
`name`): tal cual, las de 500 y 900 se llaman «Roboto Medium» y «Roboto Black» y no responden a
`Roboto` con esos pesos. Comprueba que Chrome usa de verdad la letra
y no cae a otra: con `fc-match sans-serif` y, en una página, midiendo un texto en `sans-serif`
frente a `'DejaVu Sans'`, o con `CSS.getPlatformFontsForNode` del protocolo de DevTools.

No se meten fuentes ni esos `.conf` en el repo: son de cada máquina.

## Cómo funciona

- `run.py` sirve la raíz del repo con `http.server` en un puerto libre y abre `tests/harness.html` con `--headless=new --dump-dom` y un perfil temporal nuevo en cada corrida, así que no quedan service worker ni localStorage de corridas anteriores. Lee el resultado del DOM volcado (`<script type="application/json" id="results">`).
- Cuando el arnés pide `index.html?__pruebas`, el servidor inyecta `tests/prelude.js` como primer script. El archivo en disco no cambia. El preludio captura los errores de la app (excepciones, promesas rechazadas sin capturar, `console.error` y recursos que no cargan), responde los `confirm`/`prompt` sin bloquear, convierte las descargas en texto legible y desactiva el service worker.
- `run.py` corre el navegador con `--virtual-time-budget`: el reloj de la página es virtual y salta al siguiente temporizador en cuanto no hay nada pendiente. Chrome solo cuenta como pendiente una petición de red; una lectura de `FileReader` no lo es, así que sin ayuda un `hasta(..., 3000)` o el tope de 20 s vencían antes de que la copia terminara de leerse (fallos intermitentes al importar). Por eso el preludio abre, mientras dura cada lectura, una petición a `/__retener` (el servidor no la contesta) y la cancela al terminar: el reloj espera a la lectura. Si una prueba nueva espera otro trabajo asíncrono que no pasa por la red, necesita lo mismo.
- El reloj virtual tiene un presupuesto para todo el arnés (`PRESUPUESTO_VIRTUAL_MS`, 900 s) y el navegador un tope real (`TIEMPO_REAL_S`, 600 s, y `TIEMPO_PINTADO_S`, 120 s, para las `test.pintado`; la CI de GitHub da 15 min). El resumen dice cuánto gastó («reloj virtual X de Y s») y avisa al pasar el 70 %: es el momento de subirlo, antes de que el arnés se quede a medias. Si no termina, lista lo que no llegó a correr (la primera es la que estaba corriendo). Si un navegador agota el tope real, no se prueba otro: ya se gastó el tiempo.
- **El reloj de las pruebas está anclado a las 12:00.** `lib.js` y el preludio (con el mismo desfase, así lo que siembra el arnés y lo que lee la app son de la misma hora) marcan hoy a las 12:00 locales y avanzan desde ahí, sea la hora que sea al correr: ninguna prueba depende de la hora de la corrida. La que necesita otra hora la pone ella: `app.enZona(zona, fn, instante)`, `Pruebas.conReloj` o su propio `Date` en la app (como «Registrar una serie al cruzar la medianoche» en `pruebas_datos.js`).
- `harness.html` carga la app en un iframe del mismo origen. Antes de cada escenario vacía localStorage, lo siembra y recrea el iframe. Las pruebas llaman a las funciones reales de la app (`app.w.suggestLoad(...)`); las `const`/`let` se leen con `app.ev("EX")`.
- Una prueba falla si una aserción falla, si pasa de 20 s o si la app registró cualquier error mientras corría.
- **Con el reloj virtual de `run.py` no se mide en ms.** Como el reloj solo avanza cuando el navegador está ocioso (`--virtual-time-budget`, más arriba), los `setTimeout` pasan al instante pero, dentro de JS síncrono, `performance.now()` y `Date.now()` no se mueven y cualquier medida en ms da 0. Una prueba de rendimiento comprueba algo que no dependa del reloj (lecturas, parseos, KB), que es lo que vale en la CI, y deja la medida en ms para cuando el reloj es real: el arnés servido con `--servir` y abierto en un navegador, o en Playwright. Si el reloj no avanzó, la prueba llama a `test.omitir(motivo)` y sale omitida con su motivo, no en verde ni en rojo.

## Archivos

| Archivo | Qué hay |
|---|---|
| `run.py` | servidor, navegador y resumen |
| `pruebas_run.py` | pruebas de `run.py` sin navegador (`python tests/pruebas_run.py`): el resumen con el reloj virtual, el aviso del 70 %, lo que no llegó a correr que tras el tope real no se pruebe otro navegador, y las dos pasadas |
| `prelude.js` | se inyecta en la app: errores, diálogos, descargas, service worker y el reloj del arnés |
| `lib.js` | mini marco: `escenario`, `test`, `test.skip`, `test.omitir`, `expect`, el objeto `app` (con `app.enZona`), `Pruebas.tiempoReal`, `Pruebas.conReloj`, `Pruebas.reducido`, el reloj anclado a las 12:00 y el ejecutor |
| `fixtures.js` | datos con la forma exacta de las claves `rp_*`: `vacio`, `dueno`, `madre`, `sinCerrar`, `cambioHora` (fechas fijas que cruzan cambios de hora), `aMedias` (Empuje a medias hoy, 3 de 14) y `dosAnos` (104 semanas de gimnasio, para medir con un historial largo; con una sesión cada día 1 para que el resumen del mes salga cualquier día). `conHoy(D, {plan, hecha})` pone en cualquier juego la rutina que toca hoy y, si se da, una ya terminada hoy, sea el día que sea. `inicio(min)` da el inicio de una sesión de hoy que empezó hace `min` minutos, nunca antes de las 00:00 |
| `pruebas_logica.js` | suggestLoad y todayTarget (también con los juegos de datos de v35), salto de cada máquina (`rp_inc`), la lista de mancuernas de casa con el material «Gimnasio» (`availDB`, la propuesta y los −/+), isPR/prKind (y su coherencia con prFeed), dose/SECDOSE, effList, buildSteps, estMinutes, strengthIdx, fechas (`diasEntre` con cambio de hora en Madrid, Santiago de Chile y Nueva York, y el reloj de las pruebas), pendientes al final del guiado, y el récord en la propia serie del guiado (borrar, corregir, aviso); el objetivo salud en la progresión y el radar de estancamiento (HU-16), el parón (HU-15, también con los juegos de v35 movidos un mes atrás), las dos sesiones por debajo del rango (HU-14), la reserva anotada que cambia la propuesta (HU-13, con un barrido sin reserva), los ejercicios sin carga, que progresan en reps hasta tope+2 y luego proponen hacerlo más difícil sin hablar de peso, salvo los calentamientos y lo que su indicación pide no subir, que se quedan en el tope (HU-79, con un barrido de todas las ramas y otro contra la indicación de cada ejercicio), y los objetivos de hoy de todas las rutinas contra los de v36 guardados en `referencia_objetivos_v36.js`, salvo los cambios previstos de cada historia (`CAMBIOS_OBJETIVOS`); el progreso en reps de lo que va sin peso (`perfE` en la sobrecarga y el radar, con la medida mezclada de 0 a 1 kg) y los récords iguales que en v36 (`isPR`, `prLevel` y `prKind` con `dueno` y `madre`, contra `referencia_records_v36.js`); el techo (HU-40): qué escalón toca con una y con dos sesiones llenas, los que no haces, la banda nueva y los datos de v35 |
| `referencia_objetivos_v36.js` | lo que devolvía `todayTarget` en v36 para todas las rutinas con `dueno`, `madre` en masa y `madre` (salud) generados con el reloj parado; no se edita a mano (cómo regenerarla, en `pruebas_logica.js`) |
| `pruebas_datos.js` | copia de seguridad de ida y vuelta, importaciones que no deben tocar nada, sesión sin cerrar, registrar una serie al cruzar la medianoche, datos dañados o con otra forma, esquema `rp_schema` y migraciones, récords con y sin `i`/`kind`, teléfono lleno (`lleno(app,{margen:0})` simula `QuotaExceededError`), `rp_streak`, racha semanal con datos de v35, racha que cruza cambios de hora en cinco zonas, otra rutina con una a medias (hoja de conflicto), mirar el guiado sin registrar, borrar una serie del guiado y deshacerlo, y una copia de v35 importada que mide igual lo que va sin peso |
| `pruebas_pantallas.js` | recorrido de humo por Inicio, rutina, guiado, Calendario, Progreso y Ajustes con cada juego de datos (Calendario también con el reloj en un día 1), los juegos con sesión de hoy a medias generados a las 00:05, el guiado con un descanso de 0 s ajustado y el chip «Salto» del guiado, y una sola racha (semanas cumplidas) en Inicio, pantalla de fin, Progreso y Ajustes, también con zona horaria emulada; aviso de pendientes con las sesiones de v35; zonas de toque de la fila de serie (medidas con `elementFromPoint`) y el aviso de serie borrada (su ancho, y que en el guiado su Deshacer no pise ningún control de 320x568 a 412x915); el botón fijo del guiado (a la vista en cada tamaño, sin tapar nada, con el teclado y con toques dobles de 60 a 450 ms) y − + al mantenerlos; el título de la hoja de conflicto a 320 px; series por músculo de las semanas pasadas, su curva de 12 semanas y los músculos bajo objetivo en el resumen del mes (HU-46) |
| `pruebas_sw.js` | el service worker: `sw.js` tal cual en una caja con red, caché y reloj de mentira (red buena, lenta —también con la petición del navegador que se suelta al recibir la copia—, caída, sin copia, la caché que se vuelve a llenar tras vaciarla y el error de red limpio sin copia ni red) y «Buscar actualización» en la app |
| `pruebas_avisos.js` | volver a la app al tocar un aviso: `sw.js` tal cual con dobles de `self`, `caches`, `clients` y `fetch` (install y `notificationclick`), y el arranque con `#retomar` |
| `pruebas_progreso.js` | Progreso lee `rp_logs` una sola vez por pintado y pinta lo mismo que antes; con `dosAnos`, 1 parseo del historial frente a más de 20 y, con reloj real, menos del 60 % del tiempo; y las cifras de Progreso coinciden con las de v35 guardadas en `referencia_progreso_v35.js` midiendo como v35 (todo en e1RM) y, con las reps de lo que va sin peso (HU-17), fuera de la sobrecarga y el radar (la referencia se lleva al orden y los textos de HU-68 con los cambios escritos uno a uno, `comoHU68`); con los datos de v35, medir en reps no escribe nada ni crea claves; y los arreglos de la revisión del Sprint 2 (paquete B): en reps solo cuenta lo de fuerza (`cuentaEnReps`), el radar se salta lo sin carga en el techo de la app (`enTechoSinCarga`) y lo que trae la marca `mantiene` o `masDificil`, `inicioTramo` corta tras dos fallos sin poder bajar el peso, la sobrecarga no compara a través de un parón y en salud sostener en el tope va aparte, la frase de la sobrecarga con cada objetivo, el veredicto del índice que baja y el consejo del radar según sus filas; y Progreso por objetivo (HU-68): el orden de los bloques en masa y en salud (`PROG_ORDEN`), la semana en sesiones y minutos con el reloj parado, las frases que explican cada término, los récords de nivel 2 en la lista y en el mes, los vacíos con su botón, la coma decimal y los plurales, y el pesaje entre 30 y 250 kg |
| `referencia_progreso_v35.js` | lo que calculaba y mostraba Progreso en v35 con `dueno`, `madre` y `dosAnos` generados con el reloj parado; no se edita a mano (cómo regenerarla, en `pruebas_progreso.js`) |
| `referencia_records_v36.js` | lo que devolvían `isPR`, `prLevel` y `prKind` en v36 con `dueno` y `madre` generados con el reloj parado; no se edita a mano (cómo regenerarla, en `pruebas_logica.js`) |
| `pruebas_letra.js` | zoom y letra del sistema: viewport, escala en `rem`, `touch-action` de los controles, el stepper del guiado con cifras de cada largo y la misma forma con cualquiera (la cifra entre − y + donde «142.5» cabe con su aire, medido con la letra que pinta), el aviso flotante que usa su 86 % antes de partirse, tocar «Registrar serie» o + con el campo de la cifra abierto y dos toques seguidos en el mismo punto de + o − (`toca()` y `tocaEn()` mandan los eventos de un toque de dedo o de ratón en el orden del navegador), y las pantallas principales a 320, 375 y 430 px con la letra de serie y al 130 % sin textos cortados ni pisados, ni el valor, el texto de ayuda o cualquier opción de una lista que no quepan en su campo (una pantalla nueva entra en el humo añadiéndola a `recorrido`; la de primera vez está, tal cual y con las respuestas de casa). Nada de px ni líneas de una letra: ver «Perfiles de letra» |
| `pruebas_primera.js` | la pantalla de primera vez (HU-58): con el almacenamiento vacío tapa Inicio y la barra, mirar no escribe nada, tres toques hasta Inicio, las mancuernas en casa, solo tapa Inicio, el dedo llega a cada opción de 320 a 430 px, a 320×568 se leen las dos respuestas de la primera pregunta, el foco entra y vuelve a Inicio, restaurar una copia desde ella (también tocando «Empezar» antes de la recarga) y borrarlo todo; los pesos de las mancuernas (`leePesos`, `pesosDudosos`, en la pantalla y en Ajustes); los juegos de datos de v35 no la ven y no cambian; el veredicto del índice de fuerza, las metas y la rutina de Inicio con el objetivo y el material elegidos (y cambiados en Ajustes); y lo elegido en la copia de ida y vuelta |
| `pruebas_mapa.js` | mapa y textos (HU-69): el orden de las secciones de Ajustes y «Borrar todos mis datos» como último control; los enlaces a lo que falta desde la tarjeta de hoy y Progreso, con el bloque a la vista, el foco en él y sin animación con `prefers-reduced-motion`; el día del calendario con su día de la semana y el detalle a la vista a 320×568; «Cerrar» en las hojas, siempre abajo y sin cambiar nada; los textos vetados, en el código y en pantalla, y la leyenda de dos colores; y `DISENO.md` comparado con lo que pinta la app (si cambian las secciones de Ajustes o el número de `confirm()`, cambia también allí) |
| `pruebas_asistente.js` | el asistente con Claude (HU-06a, HU-06b, HU-06i) con un cliente falso en `__iaFalsa`: nunca hay red, y el preludio veta `api.anthropic.com` y `vendor/anthropic-sdk-*` (si algo se escapa, la prueba falla). Clave, permiso, modelo, tope y gasto; exportar, importar y borrar sin tocar o tocando `ia_*`; `iaPedir` con cada `stop_reason` y cada error; la lista de ejercicios permitidos y sus validadores; dictar series (voz o texto), confirmar, cancelar y que lo guardado sea igual que lo registrado a mano. La única que carga el SDK de verdad lo hace en el arnés, con un `fetch` de mentira |
| `pruebas_inicio.js` | Inicio y confirmaciones (Sprint 3), con los dos perfiles: «Empezar» en un toque al primer ejercicio y el atrás hasta Inicio, «Otra rutina hoy» sin tocar `rp_plan` (con plan, sin plan, en descanso, tras entrenar, al recargar, mañana con la app abierta y a medianoche con Inicio a la vista), la tarjeta en curso y con la de ayer sin cerrar, los títulos de la hoja del riel y los márgenes de 16 px; el recordatorio con la hora habitual y su permiso, los avisos de la copia, las cifras de la hoja de importar, y el registro en el calendario con su Deshacer y dónde se coloca el aviso |
| `pruebas_ficha.js` | la ficha de cada ejercicio (HU-30): la lista «Tus ejercicios hechos» por fecha, con última marca, mini curva y cambio en 8 semanas, y «Ver los N»; la ficha en masa y en salud, sin peso, solo con visto, en un calentamiento, con un ejercicio propio borrado y con ids que la app no conoce; se abre desde la lista, «Récords recientes» y «Estancado» con el dedo, Enter y Espacio, y se cierra con «Cerrar», la X, Escape y el atrás, con el foco y el desplazamiento de vuelta; el toque doble; una lectura de `rp_logs` y ninguna clave escrita, también con datos de v35 sin `rp_pain` ni `rp_notes`; a 320 px con la letra al 200 % |
| `pruebas_actividad.js` | actividades hechas fuera de la app (HU-26): la hoja, los minutos de 5 a 300, el tope, «Deshacer» y sin espacio; lo dañado no cuenta ni se pierde; copia, restaurar una anterior a v39 y borrado; semana, racha, adherencia, series, récords y propuesta iguales con y sin `rp_act`; los minutos de la semana sumados una vez con la intensa por dos (Madrid y Santiago de Chile); y el calendario y el mapa con su color, su contraste en los dos temas y 44 px a 320 px |
| `pruebas_grupos.js` | ver solo tus rutinas (HU-21): Inicio y la hoja del plan con `rp_prefs.grupos`, «Ver todas las rutinas» sin escribir nada, sin el campo o con uno que no vale todo como antes; lo del plan de hoy, lo de `rp_hoy`, la sesión a medias, el historial y el asistente siguen al alcance; las 15 combinaciones de grupos con cada objetivo y material siempre proponen algo; los interruptores de Ajustes, el último que no se apaga y la copia |
| `pruebas_excluidos.js` | los ejercicios que no haces (HU-18): quién ocupa el sitio de un excluido y cuándo queda oculto (también con dos que comparten alternativa, con cambios de hoy o de siempre y con el original excluido), que nada lo vuelva a ofrecer, los minutos, el total y la semana, las series ya hechas, deshacer, el paso guardado, el teléfono lleno, la rutina que no se queda vacía, Ajustes y su oferta, la copia, `rp_prefs.evitar` como la misma lista y el dictado de uno excluido |
| `pruebas_guiado.js` | el modo guiado del Sprint 4: la misma serie de la última vez y copiarla (HU-24), con otra rutina, sin historial, sin carga y con registros de v35; y cambiar el ejercicio solo hoy o para siempre (HU-19): qué se propone y qué nunca, las series ya hechas en su ejercicio, la flecha, dos cambios seguidos, recargar, la sesión de ayer, la medianoche, un agregado, el asistente, el teléfono lleno, el doble toque, la copia y los datos de v35; y dejar un ejercicio para el final (HU-22), con una rutina de 6 que solo existe durante la prueba: el orden, las series que faltan, dos pospuestos, el repaso, lo cambiado y pospuesto, y volver al orden del programa; y las molestias en cualquier ejercicio de repeticiones (HU-20): la serie menos de la sesión siguiente, el ajuste solo de hoy, la alternativa y sus vetos, y que nunca se proponga subir; y la aproximación por músculo (HU-23) |
| `pruebas_plan.js` | «Siguiente de Gimnasio» y «Siguiente de Casa» en el plan (HU-27): la que sigue con y sin historial, por debajo del 60 % y con dos medias del mismo día, junto a días fijos, con `rp_hoy`, al cambiar la hora y a medianoche; el riel, la tarjeta de hoy, la meta y la adherencia; en curso, terminada, borrada y descartada; la hoja del plan, los grupos ocultos, el asistente y la copia; y los planes de antes, comparados con las funciones de v41. Los recordatorios (HU-28), con un service worker de mentira: qué días suenan y qué dicen, lo que queda programado al entrenar, borrar la sesión, cambiar el plan, apagarlos y salir de la app, un `rp_rem` de v35, el selector de Ajustes y la copia |
| `pruebas_semana.js` | el cierre de la sesión y el de la semana (Sprint 8), con días fijos en Madrid: la duración real (HU-34) por la hoja, el rescate y la que se cierra sola, solo con vistos, con una cuenta y el teléfono bloqueado, con series de v35 sin hora, con el reloj hacia atrás, la medianoche y el cambio de hora, con el teléfono lleno, y lo dictado o anotado en el calendario sin ella; y la tarjeta «Sin cerrar desde»: cuándo sale, que la hoja no se abre sola, el doble toque, seguir, descartar y a 320 px con la letra al 200 %. Y el resumen de la semana pasada (HU-29): cada cifra con masa y con salud, la meta congelada, el músculo de las rutinas que se usan, el peso con pocos pesajes, sin actividad, sin entrenos completos, el lunes a las 00:05, el domingo a las 23:55 y los cambios de hora; la X, el doble toque, la medianoche, la copia y los datos de v35 |
| `pruebas_movimiento.js` | el sistema de movimiento (HU-70, DISENO §7): ninguna duración ni curva a mano fuera de `:root`, los tokens y su tabla, nada por encima de 500 ms (regla a regla y pantalla a pantalla), solo `transform`, `opacity` y el trazo de los anillos; `Mov.quieto`, `Mov.tras` y una vibración por significado; con menos movimiento, el estado final en el acto; y registrar una serie en 300 ms como mucho, con su línea, y el final del descanso, sin duplicar ni retrasar (HU-71); el récord, con su luz, su aviso y su vibración, y nunca la primera vez (HU-74); y «Sonido y vibración», «Solo vibración» o «Nada» con espías de audio y motor, los tres tics y el cambio de lado (HU-31) |
| `pruebas_hojas.js` | las hojas que suben y bajan (HU-75): las cuatro (`#planov`, `#swapov`, `#finov`, `#iaov`) con la misma entrada y la misma salida, por el atrás, la X, «Cerrar» o el velo; la que se cierra no recibe toques ni foco; abrir y cerrar rápido, y reabrir a mitad de la bajada; cuándo no cierra el velo; y el aviso flotante |
| `pruebas_cierre.js` | la pantalla de fin que llega en orden (HU-76), desde el guiado y desde la hoja: cifras, récords y racha en menos de 500 ms, o un solo fundido con menos movimiento; el récord a la vista aunque nada se anime; volver al inicio desde el primer fotograma; la vibración de cierre, una por sesión; sin nada que guardar y con el teléfono lleno; el humo del resumen y del final con cuatro juegos; y la racha que sube en Inicio (HU-77): el gesto, una vez y como mucho una al día, con el recorrido entero desde el guiado y desde la hoja, la que baja, la clave que falta, rota o que no se puede escribir, y que `rp_ui_racha` no va en la copia, ni entra con ella ni cuenta como datos |
| `pruebas_nota.js` | la nota de hoy por ejercicio (HU-33): se guarda al escribir y sobrevive a salir y a recargar, el tope de 120, lo que dice la línea del campo con series, con solo visto, sin nada y con el teléfono lleno; al finalizar va en su registro y sale la próxima vez, escapada; corregirla y borrarla en el calendario; copia y restauración; y con datos de v35, nada nuevo a la vista |
| `pruebas_compartir.js` | compartir como texto (HU-32), en la pantalla de fin y en la tarjeta de la semana: el menú del teléfono recibe el texto y nada más, sin menú se copia y lo dice, sin portapapeles sale seleccionado en una hoja; cancelar no dice ni escribe nada, un toque doble pide un solo menú y ninguna clave `rp_*` cambia. Los textos, con cifras puestas a mano, están en `pruebas_logica.js` (la sesión) y `pruebas_semana.js` (la semana) |
| `pruebas_estancamiento.js` | salir de un estancamiento (Sprint 13), con días fijos en Madrid. La semana de descarga (HU-44): la dosis y el objetivo de esos días, una prueba por cada lector de `rp_logs` (los que miden marcas no la ven, y sin `rp_deload` darían otra cosa; los que cuentan trabajo sí), empezarla, terminarla y deshacer desde el radar y Ajustes, el guiado, el teléfono lleno, la copia y los registros raros. Las salidas de cada fila del radar (HU-45): bajar un 10 % una sola vez, una serie más con fecha de fin, cambiar para siempre sin vetos, lo elegido con su fecha y el aviso a las 4 semanas |
| `pruebas_casa.js` | casa y material ligero (Sprint 12), en la pantalla: los botones del techo (HU-40), con Deshacer, el toque doble, el teléfono lleno, una sesión del mismo día, 320 px con la letra al 200 % y la copia; y los sostenes (HU-41): `rp_holds` con «Paré antes», el tope de 60, repetir y descartar, fuera de las series, el equilibrio que sube y pasa a ojos cerrados, los 12 cronometrados con datos de v35, registros raros y la copia; y el peso por mancuerna y las reps por lado (HU-42), en todo lo que pinta una serie y sin tocar los kg movidos; y el ejercicio propio con otros músculos, video y peso para empezar (HU-43): el formulario, los enlaces que valen y los que no, los registros de v35 comparados con el `mergeCustom` de entonces, una copia con basura y el toque doble |
| `pruebas_lecturas.js` | lecturas que deciden (Sprint 11): por qué está cada ejercicio en su rutina (HU-35), con una frase para todos los de fuerza, comprobada contra el catálogo, y «Sustituye a …» y «Está en: …»; y el punto débil que suma una serie (HU-36): lo que pone el plan, a quién se le suma, el tope de dos, salud con opcionales, deshacer y la copia; y tu material (HU-37): qué se ofrece, que las rutinas no cambian y las casillas de Ajustes; y ver la ficha antes de agregar (HU-38): los aparatos con la búsqueda, que mirar no guarda, agregar y excluir desde ella y los dos cierres; y la fuerza por zonas (HU-39): las tres cifras, cuándo sale «—» y cuándo se dice que una va por detrás |

## Añadir una prueba

Dentro de un `escenario(...)` existente:

```js
test("isPR: una serie igual a la mejor no es récord", app => {
  app.sembrar({rp_logs: {press_banca_db: [{date: Fixtures.fecha(3), sets: [{w: 30, reps: 8}], k: "gym_empuje", t: 1}]}});
  expect(app.w.isPR("press_banca_db", 30, 8)).toBe(false);
});
```

- `app.sembrar(datos)` reemplaza localStorage sin recargar. La app lee el almacenamiento en cada llamada, así que basta para probar lógica. Si una prueba toca la memoria de la app (`curRoutine`, la sesión en curso), al final llama a `app.reiniciarMemoria()`.
- `await app.arrancar(datos, "#retomar")` vuelve a cargar la app de cero con esos datos; el segundo argumento, opcional, se añade a la URL.
- `async` está permitido: `await app.hasta(() => condición, ms)` y `await app.espera(ms)`.
- `Pruebas.conReloj("UTC", "2026-10-01T10:00:00Z", Fixtures.dueno)` genera un juego de datos como si hoy fuera ese día: para probar un día concreto (un día 1, las 00:05) junto con `app.enZona` y el mismo instante.
- **Cada prueba corre también con menos movimiento.** `Pruebas.reducido` dice en qué pasada va. «Registrar serie» se confirma 300 ms en las dos (HU-71), así que el descanso se espera con `app.hasta`. Si la prueba no va de toques repetidos, `app.calma()` antes del siguiente.
- **Una hoja sube al abrirse.** Para medir dónde queda en el mismo turno, `app.quieto()` después de abrirla. `.show` sigue significando «abierta» y se quita en el acto al cerrarla.
- El navegador corre en la zona horaria del equipo (UTC en CI, sin cambios de hora). Para lo que dependa de fechas, `await app.enZona("Europe/Madrid", () => {...}, "2026-11-04T12:30:00Z")` corre la función con la app en esa zona IANA y, si se da el tercer argumento, con el reloj parado en ese instante. Las cuentas locales de `Date` (`getDate`, `setHours`, `new Date(a, m, d)`, `"AAAA-MM-DDTHH:MM"`) se hacen en esa zona con `Intl`; el instante (`getTime`, `toISOString`) es el de siempre. Al terminar vuelve el `Date` normal.
- `run.py` corre con tiempo virtual (`--virtual-time-budget`): en cuanto la página no tiene nada
  que hacer, el reloj salta al siguiente temporizador. Lo que espera al proceso del navegador
  (CacheStorage, los registros del service worker) pierde contra el tope de 20 s de la prueba:
  usa dobles. Si la prueba necesita lo de verdad (la caché del navegador en
  `tests/pruebas_avisos.js`), envuélvelo en `await Pruebas.tiempoReal(async () => {...})`: un
  bucle de mensajes no deja la página ociosa y el reloj avanza sin saltos. Retenerlo con una
  petición pendiente, como `FileReader`, no sirve ahí: Chrome no entrega las respuestas de la
  caché mientras la red retiene el reloj. Y mientras se lee el cuerpo de un `ReadableStream` que
  sigue abierto, Chrome congela temporizadores y mensajes: hasta cerrarlo solo valen microtareas
  (`await null`), o la corrida no termina y la CI no devuelve nada. `tests/pruebas_sw.js` tiene
  los dos casos.
- Aserciones: `toBe`, `toEqual` (estructural), `toBeCloseTo(n, decimales)`, `toBeTruthy`, `toBeFalsy`, `toContain`, `toBeGreaterThan`, `toBeLessThan`, `toMatch`, `toHaveLength`, y `.not` delante.
- Las aserciones fijan el comportamiento actual. Si algo es un bug, no se arregla en la prueba: se escribe lo correcto con `test.skip(nombre, "BUG: motivo", fn)`. Esa prueba se ejecuta igual pero no cuenta para el resultado. El resumen muestra cómo falla hoy, y cuando el bug se arregle avisará con «YA PASA: quita test.skip».
- `test.pintado(nombre, fn)` es para lo que necesita que el navegador **pinte** (desplazamiento suave, `requestAnimationFrame` de verdad). Con el reloj virtual Chrome puede no pintar ni un fotograma (en GitHub, 28 s seguidos), y ni `tiempoReal` ni una espera más larga lo arreglan: `run.py` corre estas aparte, en un navegador con el reloj de verdad, y las suma al mismo resumen. Úsalo solo si no se puede medir de otra forma: esperan tiempo real.
- `test.omitir(motivo)`, dentro de una prueba, es otra cosa: no es un bug, es que este entorno no puede medir lo que la prueba mide (el reloj virtual de `run.py`). La prueba sale omitida con ese motivo.

## Añadir un escenario

1. Si hace falta, crea los datos en `fixtures.js`: una función que devuelve `{clave rp_*: valor}`, con fechas calculadas desde hoy (`fecha(n)`, `momento(n, h, m)`). Para valores que no son JSON usa `{__crudo: {clave: "texto"}}`.
   Ninguna aserción puede depender del día de la semana o del mes en que corra la CI. Si un bloque solo sale con datos en cierta ventana del calendario (el resumen del mes compara el 1-hoy de este mes con el del anterior, y el día 1 este mes aún está vacío), son los datos los que la garantizan, y una prueba lo comprueba con el reloj de la app movido (`dosAnos` y «el resumen del mes sale cualquier dia» en `pruebas_progreso.js`), o la aserción mira donde están los datos (Calendario, que pinta el mes en curso, cuenta los días marcados del mes anterior si este aún no tiene, y «Calendario el día 1 del mes» lo prueba con `Pruebas.conReloj`). Lo mismo con la hora (el reloj de las pruebas marca las 12:00, pero la regla vale igual cuando una prueba pone la suya): una sesión de hoy empieza con `Fixtures.inicio(min)`, no con `Date.now() - min`, que entre las 00:00 y las 00:min cae en ayer. Y con los días: «hace n días» se cuenta con `setDate` (o `Fixtures.momento(n, h, m)`), nunca restando `n × 864e5`, que con un cambio de hora en medio se va una hora y puede caer en otro día; y la medianoche de un día se pone **después** de mover el día (`setDate` y luego `setHours(0, 0, 0, 0)`): al revés, en un día sin medianoche (Santiago de Chile el 6 de septiembre de 2026) la hora queda en la 01:00 y viaja con `setDate` al día de destino. `Fixtures.fecha(n)` pone las 12:00 antes de mover el día a propósito: el mediodía existe siempre y solo devuelve la fecha. Para probarlo, el arnés entero con el reloj de la página adelantado a ese día y con `TZ` en esa zona.
2. Decláralo en el archivo de pruebas que corresponda:

```js
escenario("Pantallas · usuario nuevo con plan", () => ({rp_plan: ["gym_empuje", null, null, null, null, null, "rest"]}), () => {
  test("la semana muestra Empuje el lunes", app => {
    expect(app.texto("#weekCard .day")).toContain("Empuje");
  });
});
```

La app arranca de cero con esos datos antes de su primera prueba. Si arranca con errores, el escenario falla en «(arranque de la app)».

3. Si creas un archivo nuevo de pruebas, añádelo con un `<script>` en `harness.html`, antes de `Pruebas.correr()`.

## Integración continua

Las mismas pruebas corren solas en GitHub (`.github/workflows/pruebas.yml`) en cada
pull request y en cada push a `desarrollo` o `main`, con Chrome sin interfaz en
Linux. `run.py` busca primero Edge y Chrome en las rutas de Windows y después
`google-chrome`, `chromium` o `microsoft-edge` en el PATH; en CI (variable `CI`
en Linux) añade `--no-sandbox`, porque los contenedores no traen el sandbox de
Chrome. Antes corre `tests/pruebas_run.py`. Las dos pasadas van a la vez, cada una en su
trabajo (`pruebas` y `pruebas-menos-movimiento`). Un PR con las pruebas en rojo no se integra.
