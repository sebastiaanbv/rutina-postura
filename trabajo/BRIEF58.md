# Reglas comunes de la v58 (HU-116 a HU-119)

**App:** «Mi Rutina», PWA de entrenamiento en español. Dos personas: una en gimnasio que gana músculo (`goal:"masa"`) y una mayor en casa por salud (`goal:"salud"`), con letra grande. El repositorio es PÚBLICO: nada personal ni de salud de nadie en código, commits ni comentarios; solo datos inventados.

**Dónde:** tu carpeta de trabajo es solo tuya (te la dicen en tu encargo) y ya está en tu rama. No toques las demás de `wt/` ni `/home/user/rutina-postura`. El código está en `app-v56.js` (no en index.html), estilos en `index.html`, entrenador en `entrenador.js`, biblioteca en `biblioteca.js`, decisiones en `DISENO.md` (léelo por partes con grep: explica por qué cada cosa es como es; si cambias una decisión, cambia su texto).

**NO cambies** el nombre `app-v56.js`, `VERSION`, `CACHE` ni `RESUMEN-NOCHE.md`: eso lo hago yo al armar la versión.

**Forma de trabajar**
- Prueba en rojo ANTES del arreglo, siempre. Nada de omitir, aflojar o borrar pruebas para que pase; si una existente espera lo viejo, cámbiala por la expectativa nueva igual de exigente y dilo en el informe.
- Cambios pequeños y con el estilo del código que hay (denso, comentarios en español sin tildes raras, que dicen el porqué). Lo más simple que cumpla. Sin dependencias.
- Sintaxis: `app-v56.js` ES2020, `entrenador.js` y `sw.js` ES2019, sin lookbehind (iOS 13.4).
- Accesible: 44 px al tocar, teclado, lector de pantalla, sin desbordes de 320 px al 200 % hasta 1440 px, claro y oscuro.
- El texto fijo del entrenador está a unas 500 letras de su tope (60.000; lo mide una prueba). No lo subas: si necesitas sitio, recorta.
- Español de Colombia, tuteo, corto y claro.

**Pruebas**
- Filtradas en local: `CI=1 python3 tests/run.py --solo-normal --filtro "texto"` (distingue mayúsculas y tildes). NO corras la suite entera en local.
- Fallo conocido que solo sale al filtrar: «Inicio, «Listo por hoy», Progreso y Ajustes dicen la misma cifra que la pantalla de fin». Con «guiado» fallan unas 10 por el filtro.
- La suite completa corre en GitHub al subir la rama: con todo confirmado y subido, `sleep 45; bash /tmp/claude-0/s/413735087507/scratchpad/suite5.sh <tu carpeta, ruta completa> > /tmp/claude-0/s/413735087507/scratchpad/suiteHNN.txt 2>&1` (3 a 10 min; acaba en VERDE o ROJO; no hagas commits mientras). La letra de GitHub es más ancha que la de aquí: lo que cabe justo aquí, allí no.
- Una prueba que espera un fotograma o un scroll usa `test.pintado`. Lo que pises en `app.w` (fetch, setTimeout) se devuelve. Al terminar, `app.reiniciarMemoria()` o `app.sembrar({})`.

**Mirar de verdad:** Playwright con `NODE_PATH=/opt/node-tools/node_modules` y el ayudante `/tmp/claude-0/s/413735087507/scratchpad/veh50/lib.js` (`APP=<tu carpeta>`; ejemplos en `ver52/*.js`, `crit53/*.js` y `h101/` de la misma carpeta de trabajo, con los que se encontraron estos fallos). Abre las capturas con Read y júzgalas: antes y después, a 360x740 con la letra al 130 %, 390x844, 820x1180 y 1440x900.

**Git:** un commit por unidad, en español. Cada mensaje acaba con estas dos líneas exactas:
```
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA
```
Sube solo tu rama (`git push -u origin <tu rama>`). Nunca `--force` ni `--no-verify`. Sin PR ni comentarios en GitHub. No hagas llamadas reales a la API de Claude ni busques claves. Para solo los programas que tú arranques.

**Informe final** (máximo 40 líneas, en español): qué cambió para la persona, qué decisiones tomaste y por qué, resultado de la suite (con el commit), pruebas existentes que tocaste, y qué quedó sin comprobar. Si algo del encargo no conviene, no lo hagas: di por qué y qué propones.

**Añadido para la v58**
- Base: `sprint/v57` en 8ccadb2 (v56 corregida más HU-111 a HU-115; el código sigue llamándose `app-v56.js` y se renombra al cerrar). Trabajan a la vez HU-116 a HU-119: cambios pequeños y en su sitio. Si necesitas tocar algo de otra HU, dilo en el informe en vez de hacerlo.
- Una prueba que falla con el modo guiado abierto ya no cuelga Chrome. El simulador de descargas de las pruebas da el click de verdad. La máquina va cargada: `timeout 150` en las filtradas y repite antes de llamar fallo a una lentitud.
- Una decisión escrita en `DISENO.md` se puede cambiar si demuestras que se queda corta; actualiza allí el porqué. Lo que dijo el dueño (superseries no, dibujar ejercicios a mano no) no se toca.
- Datos ya guardados: no se migran ni cambian de significado sin decirlo. Un campo o clave nueva lleva su limpieza (`LIMPIA`), su copia y su línea en `DISENO.md`.
- La prueba roja va ANTES del arreglo, y un commit por punto.
- En comandos de terminal largos, guarda el guion en un archivo y ejecútalo: el control de seguridad rechaza los que no puede leer.
- Tiempo: acaba en unas 3 horas. Si no llegas a todo, entrega lo terminado en verde y di qué falta.
