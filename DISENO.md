# Mi Rutina — sistema de diseño

Este documento es la fuente de verdad del diseño de la app. Sirve para dos cosas: decidir sin discutir cada vez, y que cualquier pantalla nueva salga pareciéndose a las que ya existen.

Todo lo que dice está implementado. Lo que falta va al final, separado y con su motivo.

---

## 1. Principios

Cinco decisiones que resuelven la mayoría de las dudas futuras.

**1 · Una superficie por bloque, no una por elemento.**
Antes cada rutina, cada ejercicio y cada estadística era su propia tarjeta con su propia sombra. Doce seguidas y ninguna destaca. Ahora una tarjeta agrupa un bloque entero y sus elementos son filas separadas por línea fina. La tarjeta es un contenedor, no una decoración.

**2 · Una sola cosa manda en cada pantalla.**
En Inicio manda la tarjeta de hoy. En una rutina, el siguiente ejercicio sin hacer. Durante la serie, los controles de peso y reps. Todo lo demás baja de tono deliberadamente. Si dos cosas destacan, ninguna destaca.

**3 · El color significa algo o no se usa.**
Cobalto es acción, progreso confirmado e información. Ámbar es logro (racha y récord) y descanso, y nada más. Morado es carga. Rojo es solo borrar o descartar. Un aviso, un consejo, una bajada o lo que aún no llega a su objetivo van en neutro (`--sunk` o `--line` con `--tx2`): ni son un logro ni borran nada (HU-61). Un color que aparece "porque queda bien" rompe el sistema entero: en cuanto el ámbar sale en cinco sitios, deja de querer decir "récord".

**4 · La densidad es una función, no un defecto.**
En el gimnasio hace falta ver muchos ejercicios sin desplazar. La respuesta a "está muy cargado" es agrupar y jerarquizar, no añadir aire. Lo que sí se puede hacer es que lo terminado ocupe menos.

**5 · El avance se ve sin leer.**
Un anillo que se rellena, una fila que encoge, un carril que se pone cobalto. Si para saber cómo vas hay que leer un número, el diseño no está haciendo su trabajo.

---

## 2. Color

### Regla de los dos tonos

Cada color con significado tiene **dos tonos que no son intercambiables**:

- `--x` es el **relleno**: lleva texto claro encima.
- `--x-ink` es el **texto**: va sobre fondo claro o sobre `--x-tint`.

Con un solo tono siempre falla uno de los dos lados. El cobalto de los botones pasa sobre blanco (5,2:1) pero no sobre su propio tinte (4,2:1), y el ámbar no pasa ni sobre blanco (3,0:1); oscurecerlos hasta que el texto pase deja el botón demasiado apagado. Por eso son dos.

| Rol | Relleno | Texto | Tinte | Significado |
|---|---|---|---|---|
| Primario | `--primary` #2563eb | `--primary-ink` #1e40af | `--primary-tint` | Acción, hecho, progreso, información |
| Energía | `--energy` #e07b1a | `--energy-ink` #8a4b06 | `--energy-tint` | Racha, récord y descanso |
| Carga | `--load` #6d5bc9 | `--load-ink` #3a2f6b | `--load-tint` | Gimnasio, peso |
| Destructivo | `--danger` #c4443f | `--danger-ink` #a3322e | `--danger-tint` | Borrar |
| Actividad | `--move` #0d9488 | `--move-ink` #115e59 | `--move-tint` | Lo hecho fuera de la app |

**Cuatro familias, no seis.** En v25 se fusionaron dos pares que estaban declarados
por separado pero no se distinguían. `--rest` y `--energy` eran el mismo naranja: 1,13:1
de diferencia en claro y 1,29:1 en oscuro, así que ni «descanso» ni «logro» se podían
aprender como código. Y el azul de «información» hacía el mismo papel que el primario en
otro tono; ahora es la misma familia con los dos roles que la regla de arriba ya define
—relleno para botones, tinte+tinta para notas—. Los tokens `--accent*` y `--rest*` siguen
existiendo como alias para no tocar cincuenta consumidores, pero apuntan a su familia.

**La quinta, el turquesa de `--move`, entró en v39 y tiene un solo sitio**: el punto, la leyenda, el
azulejo y la casilla del mapa de 12 semanas de una actividad anotada (HU-26). Necesita color propio
porque un paseo no es una sesión, y en cobalto o morado el calendario diría que se entrenó. No se usa
en botones ni en avisos.

### Dos casos que la regla de los dos tonos no cubría

`--x` relleno y `--x-ink` texto no bastan siempre, y v25 añadió el tercer caso de cada uno:

- **`--energy-strong` / `--energy-on`.** Un relleno cálido **no puede llevar texto blanco**:
  el naranja daba 3,4:1 y el ámbar del tema oscuro 2,2:1, y ese es el botón de saltar
  descanso, que sale en cada descanso de cada serie. El relleno usa el tono oscuro de la
  familia y el texto sale del token, que en claro es blanco y en oscuro es tinta.
- **`--ctl-line`.** El borde de un control es la **única** señal de que ahí hay algo pulsable
  —el círculo hueco del ejercicio pendiente— y necesita 3:1, no el 1,5:1 que daba `--line2`.
  Va aparte porque un separador no necesita ese contraste y engrosarlo ensuciaría la lista.
  Es también el relleno de la barra de un músculo que no llega a su objetivo (§8 Progreso).
  Desde v47 también es el borde de **todo campo de escribir** y el carril del interruptor apagado.

**El foco es `--foco`**: un contorno de 2 px, entero de color (`--primary-ink`, y `--hero-accent` sobre las
tarjetas oscuras). Solo sale con teclado, y por dentro donde la caja recorta. En el mapa de 12 semanas cada
clase de día tiene **forma** además de tono: fuerza, lleno; postura, hueco con borde; las dos, mitad y mitad.

Y `--hairline`, el filo de 1 px de las tarjetas, **en los dos temas**: en claro el fondo contra la
tarjeta solo da 1,13:1 y en exterior con sol la sombra se lava, así que el filo es lo que de verdad
sostiene la estructura de bloques; en oscuro es `--line`, porque ahí la sombra no se ve.

### Superficies

`--bg` página · `--card` tarjeta · `--card2` tarjeta destacada · `--sunk` caja hundida (dentro de una tarjeta) · `--line` separador · `--line2` separador fuerte.

`--hero` es la superficie oscura invertida, la misma en los dos temas. Se usa **una vez por pantalla como máximo**: la tarjeta de hoy en Inicio y, en Progreso, el primer bloque de Resumen (el índice de fuerza en masa, la semana en salud). Su acento es `--hero-accent`, un celeste que solo existe para ir sobre ella. El aviso flotante usa la misma superficie, y su icono el mismo celeste; en ámbar (`--energy-hero`) solo va el del récord. El rojo destructivo tiene su propio tono para ir encima, `--danger-hero` (v36): `--danger` da 3,3:1 contra el hero y este 8,6:1 (5,5:1 en oscuro). Hoy solo lo usa la X del aviso «Serie borrada».

### Familias de rutina

Cada rutina tiene `cls` (`p` postura · `n` cuello · `g` fuerza) y de ahí sale su color: `p` y `n` son el mismo cobalto y `g` es el morado `--load`. **Son tres clases y dos colores**, así que la leyenda del calendario tiene dos entradas, «Postura y cuello · Fuerza» (y una tercera, «Actividad», solo si hay alguna anotada), y un día con postura y cuello lleva un solo punto (HU-69). El color sale en el azulejo del icono de Inicio, el calendario y la hoja del plan. **El color de familia nunca tiñe la pantalla entera**: es una marca de identidad, no un tema.

Hay **cuatro grupos en `GROUPS` pero dos colores**, y es a propósito. En v26 entró un cuarto grupo —«Casa (3 días · 30 min)», tres sesiones de treinta minutos con mancuernas, banda y tapete— y reutiliza `cls:"g"`: lo que marca el morado `--load` es **que la sesión lleva carga**, no el edificio donde se hace. Por eso el mismo v26 renombró las siete cadenas que decían «gimnasio» en el calendario, el resumen del mes, el mapa de calor y Ajustes: ahora dicen «fuerza». Inventar otro color habría costado tres tokens por dos temas, seis reglas CSS, otro ítem en una leyenda que ya va a 11 px, y volver a verificar contraste (§10) sobre el único hueco libre del palette, que es `--energy` y está reservado a racha y récord.

**La excepción es «Casa — Equilibrio»**: lleva `cls:"g"` y sale en morado aunque casi todo en ella va sin carga. Es la tercera sesión del programa de fuerza de casa y cuenta para la meta de la semana (`GYMKEYS`), y ahí el color tiene que decir lo mismo que la cuenta: en cobalto, una semana de casa completa parecería tener dos sesiones de fuerza y no tres.

### Tema oscuro

Un solo bloque `[data-theme="dark"]`. Cero media queries: el script de la cabecera resuelve "auto" antes de pintar y siempre escribe `data-theme`. Si tocas un color, lo tocas en dos sitios: claro y oscuro. No hay un tercero.

---

## 3. Tipografía

Once pasos, todos tokens. Ningún tamaño escrito a mano.

**La escala va en `rem`, y los px de la tabla son los de la letra de serie.** `1rem` es la letra
que pide el teléfono —16 px si nadie la toca—, así que cuando la persona sube la letra del sistema
al 130 % la escala entera crece un 30 % y sigue siendo la misma escala: los once pasos guardan sus
proporciones. Por eso `<html>` **no lleva tamaño propio** —si lo llevara, `1rem` dejaría de ser la
letra del teléfono y nada crecería— y el texto base se pone en `body`. Cada token es
`calc(N rem × --fk)`; `--fk` vale 1 salvo en iOS.

| Token | px de serie | rem | Uso |
|---|---|---|---|
| `--t-mega` | 50 | 3,125 | Temporizador, racha final, índice de fuerza |
| `--t-display` | 30 | 1,875 | Título de pantalla, título de la tarjeta de hoy |
| `--t-xl` | 26 | 1,625 | Nombre de la app, cifra del stepper y su campo al escribirla, título de la pantalla de fin |
| `--t-title` | 22 | 1,375 | Nombre del ejercicio en el guiado, cifras destacadas, título de la pantalla de primera vez (bajo el nombre de la app) |
| `--t-lg` | 20 | 1,25 | Iconos grandes, cifras de estadística |
| `--t-md` | 16 | 1 | Botones, campos de texto |
| `--t-lead` | 15 | 0,9375 | Nombre de rutina y de ejercicio en listas |
| `--t-base` | 14 | 0,875 | Texto normal |
| `--t-sm` | 12,5 | 0,78125 | Metadatos, descripciones |
| `--t-xs` | 11 | 0,6875 | Etiquetas |
| `--t-2xs` | 10 | 0,625 | Etiquetas en mayúsculas |

**Cómo llega la letra del sistema.**
- **Android:** `<meta name="text-scale" content="scale">` declara que la página está hecha para
  crecer con la letra del sistema, y el navegador que la entiende la pasa a `1rem` en vez de
  aplicarla por su cuenta (ampliando la página o inflando el texto sin que la maqueta se entere).
- **iOS** no pasa su tamaño de letra (Dynamic Type) a la web salvo por la fuente
  `-apple-system-body`, que va en `<html>` dentro de un `@supports`. Con la letra de serie mide
  17 px y no 16: `--fk` (16/17 = 0,9412) lo compensa, y de serie la escala mide lo mismo que en
  Android. La condición lleva `-webkit-touch-callout` para dejar fuera a Safari de escritorio,
  donde esa fuente mide 13 px y encogería la app.
- **Escritorio:** el ajuste de letra del navegador, que también cambia `1rem`.

**`--t-campo`** es `--t-md` con suelo de 16 px, y es el tamaño de todo campo de texto. Por debajo
de 16, iOS amplía la pantalla al enfocar el campo; antes lo impedía `maximum-scale=1`, que ya no
está (§10). El campo de corregir una serie iba a 12,5 px.

**`--t-barra`** es `--t-2xs` con tope: el 4,7 % del ancho de la barra de abajo (HU-119). Es la única letra
que deja de crecer, y solo donde los cuatro nombres ya no caben junto al entrenador: a 320 px se para en 14,5 px
(el 145 %) y a 360, en 16,4. Antes la palabra se partía («Inici/o», «Calendar/io»). Dejar solo los iconos daba más
aire, pero una gráfica y un engranaje no los reconoce todo el mundo y la palabra sí; los iconos crecen de 23 a 28 px.
El 4,7 sale de DejaVu Sans, la letra más ancha con la que se prueba. Sigue tocándose en 44 px, y la de ahora lleva
su fondo y su color.

**El diseño no depende de una letra concreta.** La app pinta con la letra del sistema
(`-apple-system, …, Roboto, system-ui, sans-serif`): SF en iOS, Roboto en Android, Segoe en
Windows, y en Linux la que diga fontconfig —Inter en el contenedor donde se escribe, DejaVu Sans
en la CI de GitHub—. De una a otra, el mismo texto mide hasta un 20 % más: «142.5» en la cifra
del stepper son 62 px en Roboto, 69 en Inter y 77 en DejaVu Sans. Así que nada se calibra con los
px de una letra:
- **Lo que tiene que caber se mide con la letra que pinta**, no se escribe en em como si todas
  midieran lo mismo. La reserva de la cifra del stepper la mide `reservaCifra()` (§10).
- **Si algo no cabe con una letra ancha, la pieza se reparte o el texto se acorta** (§10, §11):
  nunca se recorta un texto que da información ni se encoge la letra. La barra de abajo es la excepción (`--t-barra`).
- **Las pruebas comprueban invariantes**, no px ni líneas de una letra: nada se solapa ni se
  sale, la cifra va entre − y + donde «142.5» cabe con su aire, el aviso usa su 86 % antes de
  partirse y, si su texto cabe en el sitio que le deja, va en una línea. Y la CI se corre con
  tres perfiles de letra: Inter (estrecha), DejaVu Sans (ancha, la de la CI de GitHub) y Roboto
  (Android). Cómo, en `tests/README.md`.

**Lo que no es CSS también crece.** Las etiquetas de las curvas son `<text>` de SVG y no heredan
los `rem`: `chart()` las escala con `letraK()` —texto base entre 14— y agranda en la misma medida
el margen que las aloja, para que las del pie no pisen las de la derecha.

**Pesos:** `400` texto normal · `600` etiquetas · `700` nombres · `800` cifras y títulos. El error a evitar es el de antes: todo en 700-800, que deja la pantalla sin jerarquía y gritando.

**Cifras:** todo número que cambie lleva `font-variant-numeric:tabular-nums`. Un contador que baila mientras cuenta se lee mal y se ve barato.

**Tracking:** negativo y creciente con el tamaño. `--t-display` va a `-1px`; el texto normal a `-0.01em`.

---

## 4. Espacio y forma

**Espaciado:** `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 22 · `--s6` 30. Es la distancia **entre bloques**, y ahí no hay nada fuera de la escala. Dentro de una pieza (el relleno de un botón, de una fila, de una pastilla) valen pasos intermedios, 2, 6, 10 y 14, para que la línea quede centrada en su alto: son parte de la pieza, no del ritmo de la página.

**Margen lateral:** `--gut` 16 px, **uno solo para toda la app**. Cualquier bloque de primer nivel mide 343 px en un móvil de 375. Si una pantalla mide distinto, es un error, no una variante. El título de sección empieza donde empieza su tarjeta: dentro de `.sect`, que ya trae el margen, no lo suma otra vez.

**Ancho** (HU-84). En el teléfono, una columna y la barra abajo. Desde 640 px la barra pasa a la izquierda, a todo el alto; Inicio, la rutina y el guiado (este, solo en apaisado) usan hasta 1040 px en dos columnas (más desde 1000 px de pantalla, abajo), y lo que se lee de corrido se queda en una de 600. La rutina reparte sus bloques en dos columnas desde 800 px, sin partir ninguno. Calendario (el mes, y el día elegido a su lado) y Progreso (sus tres vistas) pasan a dos columnas y hasta 1040 px desde 860, que es donde las dos caben junto a la barra; por debajo, una de 600. Ajustes, siempre en una. Estas reglas van juntas al final del CSS.

**Desde 1000 px el ancho trae algo, no estira** (HU-130). Con 1040 px de tope la app era una isla: a 1440 quedaba vacía media pantalla en Inicio, en el Calendario y en la guía. El tope común (`--ancho`) sube a 1320 px desde 1200 de pantalla y a 1480 desde 1800, y lo ganado se llena con lo que en el teléfono está a un toque, nunca con letra ni botones más anchos (los dos de la rutina se quedan en 760):

- **Inicio**: «Lo de hoy», los músculos que pide la rutina (tono por series: «Más color, más series.») y sus ejercicios con dibujo y dosis, en su orden, con visto en los hechos; tocar uno abre la rutina en él. Con el día hecho o de descanso es «Lo próximo», con su fecha; sin nada puesto no sale y quedan dos columnas (`renderLado`). Entre 1000 y 1199 px van dos columnas y la lista debajo, a lo ancho.
- **Calendario**: cada día dice **el nombre** de lo hecho y, de hoy a cuatro semanas, el de lo que toca, a trazos; el descanso no se escribe, que sería medio mes. Al lado, el día elegido y **su semana**, de lunes a domingo, para moverse por ella. El lector oye también lo que toca.
- **La guía** (apaisada y con 680 px de alto o más): la figura llena su columna, y entre el nombre y los controles, donde había un hueco de unos 400 px, van los músculos por los dos lados y los pasos, con la letra más grande que quepa. Sin dibujo, el cuerpo grande va a la izquierda y los pasos a la derecha. Lo pone y lo quita `ponLado` sin repintar la serie; si no cabe, se quedan los pasos solos, y si ni así, nada: siguen en «Cómo se hace». La cuenta del descanso crece, que se mira de lejos.
- **La rutina** reparte sus bloques en tres columnas desde 1300 px.

Lo decide `ancha()` en el JS, no solo el CSS: por debajo de 1000 px nada de esto se pinta, así que ni cuesta ni se oye dos veces, y ahí no cambia nada. Se descartó estirar la figura o las tarjetas a todo el ancho (más lejos y no más claro), y repetir Progreso dentro de Inicio: ya tiene su pestaña.

**Radios:** `--r-sm` 12 · `--r-md` 16 · `--r-lg` 20 · `--r-xl` 24 · `--r-pill` 999. Las tarjetas van a `--r-lg`, las cajas internas y los azulejos a `--r-sm`, las superficies protagonistas a `--r-xl`. Ningún radio se escribe en px, salvo los cuadritos del mapa de 12 semanas y su leyenda (2 y 3 px); una prueba lo mira.

**Elevación:** una sola sombra, `--sh-card`. Los botones primarios llevan `--sh-raised`, que es cobalto y solo ellos. El filo de 1 px (`--hairline`, §2) lo llevan todas las tarjetas en los dos temas; en oscuro es lo único que las dibuja, porque una sombra sobre fondo oscuro no se ve.

---

## 5. Iconografía

47 iconos propios. **Cero emojis en la interfaz.**

- Rejilla `viewBox="0 0 24 24"`, sin relleno, `stroke:currentColor`, grosor 2, remates redondos.
- Tamaños: `.ic` 20 · `.ic.xs` 15 · `.ic.sm` 17 · `.ic.lg` 26 · `.ic.hero` 34. `.ic.solid` rellena en vez de perfilar, para el triángulo de reproducir, que a tamaño pequeño se lee mejor macizo.
- Heredan el color del texto, así que se tiñen solos en cada contexto y en los dos temas.
- Se declaran en `ICON` y se pintan con `ic(nombre, clases)`. Uno nuevo se añade al mapa, no se escribe suelto en una plantilla.
- El icono de cada rutina sale de `RICON`, no de los datos de `ROUTINES`.
- Ocho de los 38 son **glifos de equipamiento** (`dumbbell barbell machine cable band
  pullbar bench wall`): los usa el mapa corporal de §15 para decir con qué se hace el
  ejercicio. Son iconos normales del mapa `ICON`, no un set aparte.

**Por qué importa:** los emojis se dibujan distinto en cada teléfono, no comparten grosor ni rejilla y no se pueden colorear. Era lo que más delataba que la app estaba hecha en casa.

---

## 6. Componentes

**Tarjeta** (`.rcard .stat .hitem .field .cal .chartcard .ex .day .stepper .daydet .ovcard .semcard .rlist .exgroup .dayblock`) — fondo `--card`, radio `--r-lg` (`--r-md` en las bajas: `.stat .hitem .stepper .dayblock`), sombra `--sh-card`, filo `--hairline`. Es un contenedor de bloque: sus filas (`.rlist .rcard`, `.semcard` con `.streak .week .recap`, `.exgroup .ex`, `.dayblock .hitem`) pierden el fondo, la sombra y el filo, y solo guardan la línea que las separa.

**Caja hundida** (`.exprog .finempty .finsum .fs .setline .planopt .timepill`) — fondo `--sunk` con borde. Va **dentro** de una tarjeta. Nunca al revés.

**Nota de color** (`.last .qwhy .coachtip .optbox .caveatbox .callout`) — mismo formato, distinto significado según el color. Todas comparten radio, padding y tamaño de texto: lo único que cambia es el par tinte/tinta. La propuesta y su porqué (`.qwhy`) y el consejo (`.coachtip`) van en cobalto, porque informan; subir de peso (`.optbox`), en morado, que es carga; la última vez, los avisos y las advertencias (`.last .optbox.warm .caveatbox .callout`), en neutro. Ninguna va en ámbar ni en rojo. `.coachtip` estuvo documentado aquí durante seis versiones **sin existir en el CSS**: no se notó porque el campo que debía llenarla, `EX[id].coach`, tampoco se mostraba. Las dos cosas se cerraron en v32.

**Botones.** Como máximo **uno primario por pantalla**. El resto son secundarios (`.sec`, fondo de tarjeta con borde) o apagados (`.gbtn.fin`, `.skip`). Todas las clases de botón comparten base; las variantes solo cambian color y altura.

**Barra de la acción** (`.gpie`, HU-25). En el modo guiado la acción del paso —«Registrar serie», «Serie completada», «Iniciar» o «Saltar descanso»— va en una barra pegada abajo (`position:sticky`, fondo `--bg` opaco), la última de la página: siempre en el mismo sitio y al alcance del pulgar, y todo lo demás se puede subir por encima. Un botón por barra; lo único que lo acompaña es la nota «Corrigiendo la serie», porque cambia lo que hace. En «Te faltan N ejercicios» son dos, en `.donepie`, y no se esconden bajo la lista.

**Listas.** Filas dentro de una tarjeta, separadas por `border-top:1px solid var(--line)`, sin separador en la primera. Nunca N tarjetas seguidas.

**Hojas** (`#planov`, `#swapov`, `#finov`, `#iaov`, `#masov`) — suben desde abajo (con 640 px de ancho y 600 de alto, se quedan en medio) y se cierran con la × de arriba, con atrás y con **«Cerrar»** al final (HU-69): un botón secundario de 54 px pegado al borde de abajo (`.ovpie`), a alcance del pulgar aunque la lista sea larga. Está en la hoja, no en cada lista, así que lo lleva todo lo que se abre en ellas; la que ya trae un botón secundario de salida («Volver», «Listo») no lleva otro; la de conflicto sí, porque su secundario guarda (`.hace`). No hay gestos ocultos: ninguna se cierra deslizando sin que un botón lo diga.

**Si la hoja pide una acción, ese sitio es de la acción** (HU-128, `.ordpie`). En «Que la app la arme», «Más corta», «Añadir series», corregir unas series, anotar una actividad, crear un ejercicio, elegir los días o finalizar, lo fijo era «Cerrar» y «Aplicar» o «Guardar» quedaban hasta dos pantallas más abajo: se cerraba creyendo que ya estaba. Ahora el botón fijo es el que hace algo, con su texto entero, y lo que falta para poder tocarlo se dice pegado a él. Un aviso no va encima de lo que pide: al crear un ejercicio sin decir el músculo, «Toca uno y queda creado» sale dentro de la pregunta, que un aviso tapaba. Se cierra con la ×, que en esas hojas se queda arriba al desplazar, con atrás o tocando fuera. Después de aplicar, en el sitio de «Aplicar» queda «Hecho», que no se toca, y al lado «Deshacer»: con «Cerrar» ahí, el segundo de dos toques seguidos se llevaba la hoja sin que se viera ninguno de los dos. Y donde se tocó el botón fijo de una hoja no se oye otro toque durante 1,2 s (`PIE_MS`): «Armar» deja debajo del dedo «Aplicar», y «Guardar», lo que tapaba la hoja. «Lo que queda» no lo lleva: antes de «Terminar y guardar» hay que haber pasado por lo que falta y por el aviso de si cuenta en la semana.

**Anillo de avance** (`ringSVG`) — el motivo geométrico de la app. Se usa en el temporizador, en la cabecera de la rutina y podrá usarse en Progreso. Transición de `--dur-ring` (§7) sobre `stroke-dashoffset`.

**Pastillas** (`.badge .chip .mchip .delta`) — `--r-pill`, texto de 10 px en 800 (11 en `.delta`), tinte + tinta de su familia. `.delta` va en cobalto si sube o cumple y en neutro si baja o no llega: bajar no es borrar. «Calentamiento» y «Opcional» también son neutras.

---

## 7. Movimiento

El movimiento explica un cambio: qué acaba de entrar, qué se va, cuánto se ha avanzado. El que no
explica nada, sobra.

**Toda animación es declarativa** —CSS—, nunca un contador en JS. El navegador lleva el tiempo, y
apagarlas sigue siendo una decisión en un sitio. Y ninguna escribe su duración ni su curva: salen de
estos tokens de `:root` (HU-70), y una prueba falla si aparece una a mano. La única excepción es la
figura, que va al ritmo del ejercicio (`--fdur`, §15).

| Token | Dura | Para qué |
|---|---|---|
| `--dur-step` | 60 ms | Lo que espera cada pieza a la anterior cuando entran una tras otra |
| `--dur-tap` | 150 ms | La respuesta a un toque: pulsar una tarjeta, el visto, el interruptor, la flecha de «Cómo se hace»; y la entrada de cada paso del guiado |
| `--dur-sheet-out` | 180 ms | Una hoja que se cierra, con su velo, y el aviso flotante que se va |
| `--dur-screen` | 220 ms | Cambio de pantalla, y la lista que se recoloca |
| `--dur-pop` | 240 ms | Lo que aparece: la serie registrada, el rebote del visto, el aviso flotante |
| `--dur-sheet-in` | 240 ms | Una hoja que se abre |
| `--dur-tick` | 250 ms | El paso de una cuenta atrás: lo que tarda en llegar el siguiente, para que el anillo no se pare entre uno y otro; y su destello antes de llegar a cero. En marcha, a saltos de medio punto (`saltosAnillo`, HU-118) y no en curva lineal: se ve igual, y el navegador deja de pintarlo 60 veces por segundo |
| `--dur-bar` | 350 ms | Barra de progreso |
| `--dur-ring` | 450 ms | Anillo de avance, destello de la fila hecha, realce del filo de la siguiente y cada latido del final del descanso |

| Curva | Para qué |
|---|---|
| `--ease-std` | Lo que cambia sin entrar ni salir |
| `--ease-enter` | Lo que entra: llega rápido y frena |
| `--ease-exit` | Lo que sale: arranca despacio y se va |
| `--ease-spring` | Rebote, solo en `scale` y `translate`: en opacidad o color se ve como un parpadeo |

`linear` queda para lo que mide tiempo (la cuenta atrás) y para lo que solo se apaga (el destello, el filo, el pulso).

- **Nada dura más de medio segundo.** Una celebración que se disfruta la primera vez estorba la
  trigésima. Y ninguna retrasa la respuesta a un toque: lo que se tocó ya vale mientras se anima.
- **Lo que se repite anima solo `transform` u `opacity`**, con la lista escrita y nunca `all`: es lo
  que el teléfono mueve sin recalcular la página. Por eso las barras se llenan con `scaleX` y el
  interruptor desliza su círculo con `translateX`, y por eso los cambios de color son de golpe. Los
  anillos, y solo ellos, animan además su trazo.
- **Salir es más corto que entrar.** Lo que entra hay que leerlo; lo que sale ya se decidió.
- **Con menos movimiento, el estado final en el acto** o, si acaso, un fundido de hasta `--dur-tap`. La
  regla de `prefers-reduced-motion` cubre `*`, `::before` y `::after`, y deja a cero transiciones **y**
  animaciones. Así que `transitionend` no llega nunca: lo que haya que hacer al acabar no puede
  esperarlo. En JS se pregunta con `Mov.quieto`.
- **Una vibración por significado** (`Mov.vibra`, tabla `VIB`): la serie, un toque de 15 ms; el récord
  que lleva aviso (§12), 30-40-30; el fin de un descanso o de un sostén, 120-60-120; el cambio de lado,
  un toque largo de 200; y la pantalla de fin, 40-60-80. No se apaga con menos movimiento,
  porque es justo lo que lo sustituye, y nunca es el único aviso: en iOS no hace nada. Solo la calla
  «Nada» en Ajustes (HU-31).
- **Un sonido por significado** (HU-31): el final sube (880 y 1175 Hz), el cambio de lado es una nota
  grave y larga (523 Hz) y los tres últimos segundos, un tic corto cada uno (660 Hz). El tic no vibra, y
  si el teléfono durmió la página el que llega tarde se pierde: uno a destiempo engaña más que uno que falta.
- **Lo recién pintado no se anima solo.** Si se escribe ya con su valor final no hay de dónde partir: se
  pinta con el de antes y se cambia dentro de `Mov.tras`, que espera a que esté en pantalla.

**Una confirmación no abre una ventana.** «Registrar serie» se queda 300 ms como visto antes del
descanso; mientras tanto el botón está deshabilitado y sin `pointer-events`, y `logSet` no admite
otra serie del mismo paso ni dos a menos de 300 ms (`SERIE_MS`). Un segundo toque ni duplica ni
adelanta: ganaría como mucho dos décimas y pondría la pantalla siguiente debajo de un dedo que todavía
toca. Con `prefers-reduced-motion` se confirma igual y durante lo mismo, con el botón quieto: lo que
molesta es el movimiento, no saber que quedó guardada. La guardia no depende de la animación, y por eso
sus tiempos no son tokens. Desde HU-25 el botón de la acción no cambia de sitio, así que el segundo toque de uno doble cae siempre en el de la pantalla siguiente: ese
botón no oye nada hasta 700 ms después de tocarlo (`DOBLE_MS`) ni en los 530 ms siguientes a pintarse
solo (`QUIETO_MS`).

---

## 8. Pantallas

### Inicio
Manda la **tarjeta de hoy**: superficie oscura, título a 30 px, icono de la familia y una sola acción a ancho completo, con lo demás en enlaces de texto. Debajo, **«Tu semana» en una sola tarjeta** (`.semcard`, HU-84): la racha en una línea con la llama en ámbar y el anillo de la semana, el **riel continuo** con hoy resaltado (cada día cumplido lleva un visto, y con la letra grande en un teléfono estrecho, su rutina va en siglas; §10) y la semana pasada. Después el aviso de copia, si toca, en una línea con su botón, y las **rutinas en una lista**: una fila por grupo, plegada, que dice cuáles tiene; un grupo de una sola rutina es esa rutina. Lo que la persona no usa va junto en la última, «Otras rutinas» (HU-127). Lo que se abre sigue abierto mientras la app lo esté. En pantallas anchas la semana va al lado de la tarjeta de hoy.

**La semana pasada, en una línea que se abre** (HU-29, `weekRecap`; plegada desde HU-84). Es la última fila de «Tu semana» y dice lo principal, «Semana pasada: 3 de 3 entrenos». Al abrirla, el resto, «Compartir» y «Quitar»: «3 de 3 entrenos · 42 series (+6), 17,4 t en total · 2 récords · Isquios se quedó corto · peso medio +0,2 kg», y debajo una frase que acaba en qué hacer esta semana. Cinco datos como mucho, y el que no existe no sale. Con salud van los minutos en vez de los kg (los de Progreso: rutinas más actividades, con lo intenso por dos), y ningún músculo. Está hasta que se toca «Quitar» y vuelve el lunes siguiente; sin actividad la semana anterior no aparece, tampoco a quien empieza.

Con objetivo salud la racha lleva una segunda línea: «Postura: N de 7 días esta semana», los días desde el lunes con alguna rutina que no está en `GYMKEYS`. La postura no cuenta para la meta de fuerza, y en ella lo que importa es la frecuencia, no la carga.

Estados de la tarjeta de hoy: hoy toca («Hoy · unos 69 min», los mismos minutos que en la lista, en la línea que ya había; HU-125) · en curso (manda sobre todo) · sin cerrar desde (la misma sesión, tras 3 h sin hacer nada: §9) · ya entrenaste · día de descanso. Un día sin plan, «hoy toca» es la siguiente rutina del grupo del material elegido que aún no se hizo esta semana y, hechas todas o sin material, la movilidad; en un día de descanso, «Entrenar igual» empieza la movilidad.

**«Empezar» empieza** (HU-64): un toque de la tarjeta al primer ejercicio, y el atrás del teléfono va del guiado a la lista y de la lista a Inicio. «Continuar» y «Entrenar igual», lo mismo; con todo marcado y sin cerrar, «Continuar» va a la lista, donde se finaliza. «Ver ejercicios» abre la lista sin empezar.

**El visto dice cuáles son los «N de M»** (HU-103, `cumplidos`). Ponía «1 de 3» y no se sabía cuál. Un día de fuerza lo lleva si lo que se hizo cuenta en la semana, con la misma regla (`histRows`), tocara ese día o no; uno de postura, solo si era lo que tocaba, y en su color: hacerla cada mañana no llena la semana de vistos ni infla la cifra de al lado. Con las dos el mismo día manda la de fuerza, que es la que suma: si no, «1 de 3» se quedaba sin su visto (HU-110). Ese día dice lo que se hizo, no lo que tocaba, y también en su `aria-label` («Lunes: Empuje, hecho»): «Empuje» con un visto cuando se hizo Pierna sería mentira. Es solo para los ya hechos: hoy sin entrenar y los días que vienen dicen siempre lo que toca, la rueda de «Siguiente de…» no cambia y el plan guardado tampoco. Lo que faltó, o quedó a medias, se queda como estaba: ni rojo ni marca. Su hoja sigue diciendo lo que toca todas las semanas.

**Inicio no da por completo lo que quedó a medias** (HU-106, `tarjetaAMedias`). Con 10 de 17 ejercicios y tres récords decía «Listo por hoy · Completaste Tirón», y la semana seguía en «1 de 3» sin decir por qué. Ahora la tarjeta se titula con la rutina, «Guardado a medias» encima, y dice lo hecho, que no suma y cuánto falta: «Hiciste 10 de 17 ejercicios: no suma en la semana. Para que cuente, registra al menos 3 más» (o «2 series más», si es lo más corto: HU-121). Su botón, «Seguir entrenando», abre lo pendiente: los dos ratos cuentan juntos. Va en tono secundario, como el de «Listo por hoy», porque quien guardó ya decidió parar: se puede seguir, no se empuja. La regla y las palabras son las de siempre (`aMedias`, `histRows`, `faltaSemana`, que también usa el aviso de antes de guardar). Con dos rutinas en el día manda la última, salvo que sea de postura y la de fuerza no haya sumado: la postura de la tarde no tapa el porqué. Una de postura a medias tampoco se da por completa, pero de la semana no se habla, que cuenta la fuerza.

**Cambiar hoy no es cambiar la semana.** «Otra rutina hoy» abre una hoja con tus rutinas y la elegida ocupa la tarjeta hasta medianoche, sin tocar el plan; tras entrenar, «Hacer otra rutina» abre la misma hoja, sin las que ya se hicieron. En un día de descanso con otra elegida, la hoja empieza por «Volver a mi plan». Tocar un día del riel sí cambia el plan de todas las semanas, y su hoja lo dice: «Todos los jueves», con la línea «Para cambiar solo hoy, usa «Otra rutina hoy»». **Menos el que ya pasó y quedó vacío** (HU-133, `verDia`): ese lleva a su día en el Calendario, que es lo que se busca al tocarlo, y allí «Cambiar los jueves» abre la misma hoja. El que ya pasó sin nada puesto sigue siendo un «+», para ponerlo.

**La rotación la lleva la app** (HU-27, `resolveNext`). La hoja de un día empieza por la «Siguiente de…» de su sitio, «Descanso» y las rutinas de ese sitio; luego la postura y, al final, «Siguiente de…» y las rutinas del otro (HU-108: a quien entrena en casa la primera opción le decía «Siguiente de Gimnasio»). Su sitio sale del material y, sin elegirlo, del objetivo (`sitioMio`, `ruedaMia`). Con «Siguiente de…», ese día toca la que sigue a la última que se hizo, así que faltar uno lo aplaza y no lo pierde. El riel enseña la que tocará en cada uno de los días que faltan, y la tarjeta ofrece la de hoy por su nombre. Un día ya entrenado dice lo que se hizo; uno que pasó sin entrenar, «Siguiente». En la hoja, lo que hay puesto sale marcado.

**La semana entera se pone de una vez** (HU-108, `pideSemana`). «Poner tu semana» llevaba al riel, que en un teléfono normal ya se veía: no pasaba nada, y quedaban siete días por tocar con trece opciones cada uno. Ahora abre «¿Qué días entrenas?»: siete letras con tres ya marcadas, no seguidas y con hoy entre ellas (si no, el primer día se abriría con «Día de descanso»), y debajo, en palabras, lo que quedará: «Lunes, miércoles y viernes: la siguiente de Casa». Hasta «Listo» no se guarda nada, y se deshace.
- Guarda en `rp_plan` lo mismo que la hoja de cada día, con `ponPlan`: ninguna clave nueva, así que el riel, el Calendario, los recordatorios y el entrenador no se enteran. Lo cambiado solo para una fecha (HU-96) se suelta en los días que cambian y sigue en los demás.
- Con una semana ya puesta parte de ella, desde «Cambiar mis días de entreno» en la hoja de cualquier día. Un día marcado conserva lo de fuerza que tuviera, fijo o «Siguiente de…»; uno sin marcar conserva la postura; y lo que sale se dice antes («Se quita: Empuje (lunes)»). Los que son «Siguiente de…» del otro sitio se quedan, y un botón los pasa todos al suyo: cambiar de gimnasio a casa era ir día por día.
- La meta no se pregunta: es el número de días de fuerza del plan (`weekGoal`), y si cambia la hoja lo dice con la frase del entrenador. Con uno, dos o siete días funciona igual; con siete dice que se deje uno libre y deja aceptar. Con ninguno, «Listo» espera.
- **Un día nuevo que ya pasó no se debe esta semana** (v58, `yaNoSeDeben`). Con lunes, miércoles y viernes hechos, sumar el jueves un domingo dejaba «3 de 4» sin poder hacer el cuarto, y el lunes la racha en cero; «Que la app la arme» llevaba derecho a eso. `ponPlan` lo apunta con `null` solo para esa fecha y la tarjeta lo dice; el riel enseña lo que se puso. Un día que se deja en «nada» solo esa vez se guarda `""` (HU-121, `ponSemana`): antes también era `null`, y al pasar, el riel enseñaba la rutina que se había quitado y el entrenador leía «nuevo, esta semana no se debe». Lo que se falló se sigue debiendo: si a la vez se quita otro día pasado, uno ocupa su sitio. Y si el plan se vació esta misma semana ya no se sabe cuál era: se deben todos. **Volver a poner uno que se quitó esta misma semana no es poner uno nuevo** (HU-120): un jueves, quitar el lunes ya hecho y reponerlo dejaba la semana en dos, y al acabar «3 de 2». `ponPlan` apunta esas fechas en `rp_prefs.planQuita` (solo las de la semana en curso; se limpian al leer una copia, y sin el campo todo sigue como antes). El que ya se hizo sin estar en el plan no cuenta como quitado: con martes, miércoles y viernes hechos en vez de lunes, miércoles y viernes, poner el martes dejaría «3 de 4».
- **Lo de antes de poner el plan no se debe** (HU-110, `metaViva`). Quien ponía lunes, miércoles y viernes un miércoles veía «0 de 3», hacía los dos que quedaban y el lunes leía «2 de 3»: un fallo que no era suyo. `ponPlan` apunta el día en que pasa de no haber días de fuerza a haberlos (`rp_prefs.planDesde`; no había ninguna fecha guardada que lo dijera), y esa semana la meta son los que quedaban más lo que ya se hubiera hecho, sin pasar de la de siempre. **Si no quedaba ninguno** (HU-119: lunes, miércoles y viernes puestos un domingo) la meta es cero, como en una semana de descanso, pero no se le llama así, porque nadie la marcó: se lee «Empiezas el lunes» (`porEmpezar`, `empiezas`) donde antes ponía «0 de 1», que no se podía cumplir y cortaba la racha. Si aun así entrena, ese día o cualquiera de los que queden, es «1 de 1» y suma (HU-121: puesto el sábado y entrenado el domingo seguía «Empiezas el lunes», y al otro día la semana pasada era «descanso, con 1 entreno»); lo que quedó a medias no cuenta, y sin entrenar no se debe nada. Lo apuntado cuando esa semana ya pasó, y lo que la v58 guardó con meta 0, se lee igual (`metaSem`) sin tocar la foto de `rp_weekgoal`: si se borra, vuelve a no deberse. En una semana de descanso, entrenar sigue sin sumar (HU-115). Constancia y el entrenador, igual. El riel no cambia: enseña el plan, y un día que pasó nunca llevó marca. Lo hecho ese mismo día cuenta aunque el plan no lo ponga. Cambiar un plan ya puesto no mueve la fecha, o tocar un día borraría lo que faltó; vaciarlo y volver a ponerlo la misma semana tampoco (`planHasta`, el día en que se vació): el domingo, con 1 de 3, bastaba con quitarlo y reponerlo para leer «1 de 1»; y sin ella (los datos de antes) todo sigue como estaba.
- Los siete van en una fila de 44 px o más, y por debajo de 350 px, en dos.

**Unas vacaciones no cortan la racha** (HU-115, `noSeDeben`). Con dos semanas puestas en descanso, siete cumplidas pasaban a 0. Lo de fuerza puesto en descanso **solo para su fecha** (`rp_semana`) ya no se debe: la meta de esa semana baja en esos días. Si no queda ninguno es una **semana de descanso**: ni suma ni corta, y se lee así, nunca «0 de 0», en Inicio, la semana pasada, la pantalla de fin, Progreso, el Calendario y lo que recibe el entrenador. Con dos de tres en descanso se pide el que queda, y si no se hace, se corta. **Cambiar la semana de siempre no las deshace** (`ponPlan`): los descansos de otras semanas se quedan, y la que era toda de descanso lo sigue siendo con los días nuevos. La de ahora también, incluidos los días que ya pasaron: el martes que un miércoles pasa a ser de fuerza se debería sin poder hacerlo. Solo se suelta el día que se toca en el riel, si aún está por venir, que es lo que se está viendo. En una tarjeta con semana nueva y fechas sueltas, las fechas se comprueban y se aplican encima de la semana nueva (`entTrasPlan`), y si por eso dejan de ser una semana de descanso, vuelve al modelo con los días que faltan. La tarjeta que espera se vuelve a mirar al quitarle una parte y al aplicarla (`entRemira`): si ya no quedaría lo que dice, cambia el texto y pide otro toque. Deshacer unas vacaciones que ya siguieron a otro plan se niega, porque las dejaría a medias.
- **No sirve para tapar un fallo**: un día que ya pasó no se puede cambiar, ni a mano ni con el entrenador, así que lo que faltó antes de marcarla se sigue debiendo. Tampoco para inflarla: entrenar en una semana de descanso se guarda y cuenta en el mes, pero no la hace cumplida.
- Pasar un entreno a otro día de la misma semana no baja la meta. Pasarlo a la otra, sí: esta pide uno menos y la otra lo de siempre, sin sumarle el de más.
- **A mano** eran tres toques por cada día. Ahora hay una fila, «Descansar toda la semana», al final de «Pasar a otro día» (se llega desde el riel y desde «Otra rutina hoy»), y un botón igual en el día del Calendario, que sirve también para las que vienen. Dice qué días son y qué pasa con la racha antes de tocarla; empezada la semana es «Descansar el resto de la semana» y dice en cuánto queda. Se deshace, y «Volver a mi semana de siempre» la quita. Sin pantalla nueva ni pregunta de fechas: para dos semanas, una vez en cada una, o decírselo al entrenador.
- Con el plan vacío la meta son tres: solo baja si los descansos de esa semana no dejan sitio.

**Lo que falta se dice en la tarjeta de hoy, con un enlace** (HU-69, `faltaHoy`). Como mucho uno, el último de los de debajo de la acción: «Elegir casa o gimnasio» si hoy no tiene nada puesto ni elegido y no hay material, porque entonces la propuesta sale a ciegas; si no, «Poner tu semana» cuando no hay ningún día puesto. Ninguno repite a otro: «Otra rutina hoy» cambia solo la de hoy y «Poner tu semana» lleva al riel y pregunta los días. Con una rutina en curso no sale: esa manda.

**Un enlace lleva hasta el bloque, no solo hasta la pestaña.** Todos usan `irA(pestaña, id)`: abre la pestaña, deja el bloque a la vista (`aLaVista`, con el margen de la barra de abajo en `scroll-margin`) y le pasa el foco. Entre pestañas el salto es seco; dentro de la misma se ve el recorrido, salvo con `prefers-reduced-motion`. El atrás vuelve a donde estabas. «Poner tu semana» de Progreso es el mismo enlace. Un ajuste se abre con `irAjuste(tema)`, que muestra ese tema y no la lista (§8).

**Recargar deja donde se estaba, también con una hoja abierta** (HU-115). La entrada de una hoja en el historial no decía qué pantalla tenía debajo, y al recargar (o si el teléfono cierra la app y la vuelve a abrir) se caía en Inicio. Ahora la lleva (`pushHist`, `bajo`), y vuelve esa pantalla **sin la hoja**: lo que estuviera a medio escribir en ella ya no está, y abrirla vacía lo escondería. Su entrada se gasta al cargar, así que el primer atrás va a donde iba.

**Solo las rutinas que usas** (HU-21). Con algún grupo apagado en Ajustes, la lista de Inicio, la hoja del plan y «Otra rutina hoy» enseñan el resto y terminan en «Ver todas las rutinas», que las muestra sin cambiar el ajuste. La tarjeta de hoy no se recorta: lo del plan, lo empezado y lo elegido para hoy salen aunque su grupo esté apagado, y lo que se propone un día sin plan sale de los grupos que se ven.

**Delante, las suyas; el resto, en «Otras rutinas»** (HU-127, `repartoInicio`). Quien entrena en casa veía siempre el gimnasio, y al revés; apagarlo en Ajustes lo arregla, pero hay que saber que se puede. Sin nada apagado, van delante el grupo de su sitio, la postura con objetivo salud, y todo grupo con alguna rutina en su semana, creada o cambiada por ella, o hecha en los 90 días antes de su último entreno. Se cuenta desde ese entreno y no desde hoy: parar un mes no mueve nada, y la lista solo cambia por algo que la persona hace. En un grupo de más de cuatro, las de la app que no usa también se recogen; las suyas, nunca. Se abre con un toque y todas siguen ahí. Si solo sobra una, va suelta, que plegarla no ahorra nada. Quien eligió grupos en Ajustes ve los que eligió, como antes. Las hojas del plan y de «Otra rutina hoy» no cambian: ya ponen delante lo de su sitio.

**La primera vez, Inicio pregunta antes.** Con el teléfono sin nada de la app, una pantalla tapa Inicio y la barra con dos preguntas, objetivo (ganar músculo o salud y mantenimiento) y material (gimnasio o en casa, con los pesos de las mancuernas), y un solo primario, «Empezar»: tres toques. Lo elegido va a `rp_prefs` y se cambia en Ajustes. Un teléfono con cualquier dato no la ve y se queda como estaba. Su título va por debajo del nombre de la app (`--t-title`), para que en el teléfono más estrecho con la letra grande se lean las dos respuestas de la primera pregunta sin desplazar. Los pesos se leen como en Ajustes (abajo). Si se restauró una copia desde ella, «Empezar» ya no escribe nada: la copia manda.

### Detalle de rutina
Cabecera con título a 30 px y **anillo de avance**. Los ejercicios en **una tarjeta por bloque** (calentamiento · entrenamiento · bloque secundario · opcionales), cada uno una fila. El nombre se lee **entero**, sin recorte a dos líneas; con la letra grande en un teléfono estrecho las figuras de la lista se van para dejarle sitio (§10).

La fila **no despliega nada**: tocarla entra al ejercicio. Hasta v26 abría un panel acordeón con los pasos, la figura, el vídeo, la curva y los ajustes — una vista previa que obligaba a mirar el ejercicio antes de hacerlo y partía cada dato en dos sitios. Ahora todo eso vive dentro, y la lista vuelve a ser lo que dice ser: una lista.

**Lo que agregas entra en su sitio, no al final** (HU-86). `colocaEn(k,id)` lo decide como un entrenador: calentar primero; lo que pide más fuerza, antes; lo pequeño, tras lo grande del mismo músculo y nunca delante de algo que lo necesita; pantorrilla, antebrazo y abdomen después; estirar al cierre. Debajo de la fila nueva, una sola vez, el porqué en una frase, con «Mover» y, si otro de la rutina hace lo mismo, «Turnarlo con …». Con el `+` de los opcionales la página no se mueve; desde la hoja, va hasta él. Los que se agregaron antes al final no se mueven solos: una línea ofrece «Ordenar», con vista previa y «Deshacer». Entre los grandes va primero **el que más pide** (HU-100, `ordenRecomendado`), con la pierna por delante a igual descanso; las series que suma su músculo solo desempatan. Antes mandaban ellas, y dos remos se ponían antes que el hack squat. Las de la app conservan su orden. Si la rutina nace de un motivo («me cuesta levantarme de la silla»), el entrenador lo da en `primero` y ese abre la sesión, tras el calentamiento. Para que el orden que se ve y el que se ejecuta no puedan divergir, los dos salen de `routineBuckets(k)`.

Estados de la fila: pendiente · **siguiente** (filo de color, la figura grande y animada) · hecha (encoge: se ocultan objetivo y etiquetas, el mapa se atenúa, a 71 px). **En el detalle hay un solo primario sólido, el botón fijo de abajo** (§6), que nombra la rutina en corto: «Empezar Fuerza A».

**La fila se lee de un vistazo** (HU-62): el nombre entero, el objetivo de hoy y como mucho una etiqueta (Cambiar, o Quitar y Editar en lo agregado). La familia sale una vez en la cabecera de su bloque, no en cada fila: «Se puede a diario», y solo si lo es todo el bloque y la rutina no es de fuerza (HU-108; hoy, Postura — Movilidad). Decía «Diario» con que hubiera un estiramiento, y en Casa se leía «haz fuerza todos los días». Una duración se lee en minutos desde 90 segundos («1:30 min», «10 min», `enMin`), sin «1 ×» si es una sola serie; por debajo, en segundos. Lo guardado, lo que se edita y lo que lee el entrenador siguen en segundos (HU-108). La de fuerza decía «Carga 3–4×/sem» y se quitó (HU-95): no se entendía, y cuántos días van lo dice «Tu semana». «ajustado» es distinto de lo que trae la app, así que no sale en las rutinas propias. El músculo no se escribe: lo dicen el dibujo y el bloque, y está en «Cómo se hace» (HU-83). La etiqueta va en la línea del objetivo si cabe y, si no, debajo. La fila entera es el botón, con una flecha al final (con letra grande se va la flecha y se queda el dibujo, HU-98). Los opcionales sin agregar se distinguen por su `+` y un gris de 4,5:1, no por `opacity`.

**Editar rutina** (HU-86, `#editor`). Contesta «qué lleva y en qué orden»: los ejercicios en una columna, también en pantalla ancha. Se arrastran por el asa; al tocar uno salen sus series, repeticiones y descanso (HU-125), y Subir, Bajar, Alternativas y Quitar, así que nada depende de arrastrar. Un paso que no se puede dar lleva `aria-disabled`, y cada cambio se anuncia. Al pie, «Orden recomendado» si la lista no lo sigue, «Volver a la original» en las de la app y «Borrar esta rutina» en las tuyas; lo hecho con ella sigue en el historial con su nombre. «Nueva rutina» va al final de Inicio: vacía o copia de otra. Vacía no se guarda hasta tener un ejercicio. Todo vive en `rp_rutinas`; sin entrada, la rutina es la del código.

**Cambiar un ejercicio, solo hoy o para siempre** (HU-19, HU-87). El chip «Cambiar» de la fila y el botón «Cambiar ejercicio» de la serie abren la misma hoja: arriba, hasta cuándo («Solo hoy», puesto, o «Siempre en esta rutina»); debajo, con cuál, y elegirlo es un toque. En la lista, el que se hace en lugar de otro lleva «solo hoy» si es un cambio de hoy, y el que se dejó con series ya hechas sigue encima, con «cambiado hoy» y sin chips. El resto de la regla está en «Modo guiado».

**Los ejercicios que no haces** (HU-18). La fila de quien ocupa el sitio de uno excluido lo dice encima del nombre: «Excluido: Remo sentado en máquina · ahora:». Los que no tienen alternativa no dejan hueco: debajo de la lista, «Oculto en esta rutina: 1 · ver» los abre con «Volver a incluir» y «Elegir otro», y una línea dice qué series por semana se van («Isquios: −2 series/semana con este cambio»). Lo que ya se hizo hoy de un excluido sigue en su sitio, hecho y con la etiqueta «excluido».

**«¿Menos tiempo?»** (HU-47). El chip de la cabecera ofrece 60, 45, 30 y 20 min, solo por debajo de lo que dura la rutina y solo si caben. El de 60 llegó con la HU-128: las rutinas de gimnasio duraban entre 69 y 83 minutos, y para salir un cuarto de hora antes había que quitarse casi la mitad. Al elegir, la cabecera dice los minutos que salen («~30 min · Recortado hoy»), el anillo cuenta sobre la lista corta y al pie se lee qué queda fuera hoy, con lo del calentamiento aparte: recortar no es perderlo. El recorte sigue siempre el mismo orden y para en cuanto cabe (HU-114): el bloque secundario; el calentamiento, con la caminadora a 3 min y sin lo que no prepara los dos primeros, nunca por debajo de 5 min; una serie menos, mínimo 2, desde el tercer ejercicio y empezando por el final; lo que repite músculo, primero lo aislado; las demás series, hasta 2, los dos primeros al final; y solo entonces un músculo, el que más trabajan los otros de rebote. Lo que sobra se devuelve: primero un músculo, luego series. Los dos primeros no se van nunca, ni en Casa el equilibrio a una pierna y la caminata del granjero, ni nada que hoy ya tenga algo hecho. **Si dos o más músculos principales se quedan sin su ejercicio, se dice**: «No caben los ejercicios de isquios y gemelo», en la opción, antes de elegir, y arriba de la rutina; con uno basta el pie. Vive en `rp_session.recorte`: el programa no cambia, − y + valen solo hoy, «Volver a la completa» lo trae todo sin perder series, y mañana la rutina sale entera.

**«Continuar» va a lo que falta.** «Hecho», donde se lee, es lo que la lista enseña con visto (`vistosHoy`, HU-95): con dos vistos y el tercero por la serie 2, son dos. El anillo, el botón («Continuar · 2 de 14 hechos», 2/14), Inicio, «Lo que queda», la hoja de otra rutina a medias, la de importar y el aviso del día dicen la misma cifra; sin ninguno hecho, el botón va sin ella. Lo que se guarda y la regla del 60 % de los ejercicios siguen contando lo que tiene alguna serie (`exDone`), y con eso habla también la hoja de fin («3/14 ejercicios»). La fila que destaca es la que abre el botón (`pasoContinuar`), que es **donde ibas**: a mitad de un ejercicio sin visto, en su serie; entre dos, en el que tocaba (HU-132, `dondeIbas`), y si a ese ya se le puso el visto, en el de detrás. Antes de HU-132, entre dos iba al primero sin hacer: quien empezó por la sentadilla sin apuntar el calentamiento y salía ya en la prensa volvía a la caminadora. Lo que quedó atrás no se pierde: lo dice el aviso del final, «Te faltan N ejercicios». La primera sin hacer en el orden que se ve (`firstPending`) queda para cuando no se iba por ninguno: solo hay vistos puestos en la lista, que no mueven el paso guardado (HU-62), o solo se hizo algo de calentar y falta más por delante, que se empieza por calentar. Uno que quedó atrás con series de menos va antes que empezar otro, y lo saltado no se vuelve a pedir.

**Otra rutina a medias no se cierra sola.** Con una sesión de hoy a medias en otra rutina, tocar una fila, su figura, su play, su visto o «Empezar» no cambia nada: sale la hoja «Tienes Empuje a medias», con lo hecho («Empuje · 3 de 14 hechos · 3 series»), y dos botones con nombre. «Volver a Empuje» es el primario, porque lo normal es que solo se quería mirar, y abre su detalle tal cual. «Guardar Empuje y empezar Tirón» la guarda y repite el toque que abrió la hoja: dos toques en total. Ninguno borra; descartar sigue en la hoja de finalizar de esa rutina. Cerrar la hoja con ×, con atrás o recargando tampoco cambia nada.

**La hoja «Agregar ejercicio»** abre con lo que puedes hacer con tu material (HU-37), y «Ver todos» enseña el resto esa vez, sin guardar nada. Buscar uno que pide otro aparato dice dónde está, en vez de «Nada con …», que invitaba a crearlo otra vez. Uno que ya está en la rutina sale en su sitio de la búsqueda, con «Ya está en esta rutina», y tocarlo cierra la hoja y baja hasta su fila (`veFila`, HU-95); si lo escrito es ya casi su nombre, no se ofrece crear uno propio, que sería repetirlo. El aparato elegido también manda sobre él: si lo deja fuera, no sale y cuenta en «Hay uno más con otro aparato», igual que los de la biblioteca (HU-99). Sin material puesto, los dos botones no salen. **Abre por los músculos de esa rutina** (HU-125, `musculosRut`), en su orden y cada uno con su título, y lo demás va en «Otros músculos»: en orden alfabético, a un día de tirón le salía primero «Abducción de cadera con banda». Lo que carga una zona con molestia y, en un día de fuerza, lo que es de calentar van con lo demás. Y **la hoja mide siempre lo mismo**: encogía con los resultados y el buscador bajaba media pantalla mientras se escribía.

Debajo, un botón por aparato y «Sin material» (HU-38): uno a la vez, se suma a la búsqueda, y tocar el mismo otra vez lo quita. Con «Solo mi material» solo salen los que tienes. Si lo que buscas queda fuera por el aparato elegido, la hoja dice cuál quitar. Tocar la fila agrega, como siempre; **«Ver» enseña antes la ficha** (la de Progreso, encima de la lista): figura y mapa, consejo, pasos, vídeo y en qué rutinas está; luego «Agregar a esta rutina» y «No volver a proponer», y, si ya lo has hecho, lo que llevas. Cerrarla deja la lista como estaba: búsqueda, aparato, posición y foco en su «Ver».

Abajo, barra fija con dos acciones: continuar y finalizar.

### Agregar un ejercicio (HU-88)

Dos toques: abrir la hoja y tocar el ejercicio. Entra completo (series, músculos, pasos y dibujo) y en su
sitio, que se explica bajo su fila.

- **Sin buscar, tres listas, en este orden:** tus ejercicios, los de la app y los de la biblioteca. La biblioteca no se vuelca: sin
  buscar ni filtrar solo dice cuántos hay más; buscando enseña 30 y un «Ver los N». Lo que la app ya trae y lo que ya
  creaste no se repite en ella. Con «Solo mi material», tampoco sale lo que pide otro aparato u otro material (`mat`).
- **Buscando, una sola lista** (HU-99): los de la app, los tuyos y los de la biblioteca, con lo que más casa delante. Con
  tres listas, lo buscado podía quedar detrás de quince de la app que solo compartían una palabra.
- **Con una molestia anotada, se avisa y no se esconde** (HU-110). Lo que carga esa zona (`sinDolor`, la regla de siempre: 28
  días) lleva «Molestia anotada en esa zona» en su fila, sea de la app, tuyo o de la biblioteca (`dueleBib`), y sin buscar va
  detrás de los demás de su lista. Buscándolo por su nombre no se mueve: lo que se pidió es eso. Lo mismo en «Cambiar
  ejercicio» y «Alternativas», donde también avisan los de la app: si solo avisaran los de la biblioteca, los otros
  parecerían buenos. «Completar» sigue sin ofrecerlos, que ahí se trata de sumar.
- **Se busca palabra por palabra** (`buscaTodo`), sin tildes, sin las que no dicen nada (con, de, a, una…), con los otros
  nombres de cada uno y corrigiendo una letra solo en palabras que no existen: «prensa» no es «press». La primera palabra
  pesa el doble; el aparato, menos de la mitad. Los sinónimos son pocos y salen de lo que la gente escribe: hay sesenta
  búsquedas de verdad en la prueba, y ahí se añade la que falle. Lo mismo en «Alternativas».
- **Si ninguno lo tiene todo, «¿Es este?»** con los seis más parecidos, en vez de un vacío. «Nada con…» queda para cuando de
  verdad no hay nada: coincidir solo en el aparato no es parecerse.
- **Sin un resultado claro, «Pedírselo al entrenador»**, con la frase puesta y sin enviar (`entFrase`, la misma de «Añadir
  las series»: no pisa lo que estuviera a medias). Solo si el asistente puede responder (`iaDisponible`).
- **Crear uno que ya existe parte el historial en dos.** Si el nombre es claramente el de uno que ya tienes, dicho de otra
  forma (`mismoEj`), el formulario lo pone delante, bajo «¿Es este?», y tocarlo agrega ese. Un nombre que puede ser
  cualquiera («remo») no pregunta. No impide crear el propio.
- **Buscando manda lo encontrado:** los aparatos van en una fila que se desliza y «Crear ejercicio propio» baja al final.
- **Cada fila enseña su dibujo**, que se pide al acercarse. Mientras llega se ve el icono del aparato, no el mapa: cien
  mapas pesan más que la lista entera.
- **El formulario propio cabe en una pantalla.** Al escribir el nombre busca su dibujo (`figuraPara`) y, con él, viene
  puesto lo demás. Lo que la persona ya tocó no se le cambia. Todo se lee en **una línea** («Cuádriceps · también glúteo ·
  Máquina · 3 × 10 · descanso 2:30 min») que es el título de lo plegado: «Cambiar» la abre. Se abre sola si hay un error dentro.
- **Los propios de antes, sin músculo, se completan al editarlos**: si el nombre lo dice, «Ponerlo» pone el músculo y el
  aparato que falten, y no toca las series ni el descanso (`cxSabe`).
- **Los datos no dependen del dibujo** (HU-102). Casi ningún nombre de gimnasio tiene uno que sea de verdad el suyo, y sin él
  quedaba sin músculo: no sumaba a la semana ni tenía relevos. Sin dibujo, `deduceEj` saca de las palabras el músculo, el
  aparato y el patrón, y del patrón, las series, el descanso y los otros músculos (los que comparte la mayoría de los suyos en la
  biblioteca). **Manda lo que dice el nombre, no el más parecido del buscador**: a «Curl en máquina» le sale el curl femoral.
  Un dibujo de otro gesto no se pone nunca: se ve el mapa, con «Elegir animación» y «Poner un video».
- **Si no hay el suyo, el de otro del mismo gesto, y se dice** (HU-124): «Parecida a: Press inclinado con barra». Hasta aquí era
  «un dibujo ajeno no se pone nunca», y no alcanzó: las variantes corrientes (en Smith, en Hammer, a una mano, con pausa) salían
  sin ninguna teniendo la biblioteca más de 300. Los datos salen del nombre y no de la prestada; los pasos quedan vacíos, porque los
  de otro aparato enseñarían otra cosa. Elegida a mano, es la suya si el ejercicio es ese, y si no, también dice «Parecida a».
  Cambiar el aparato vuelve a buscarla. «Quitar» se recuerda (`sinFig`); no encontrarla no se apunta.
- **La dosis no cambia según la puerta** (HU-123, `dosisDe`). «Remo Kroc» a mano salía con 3 × 10 y 2 min, y pedido al
  entrenador, con 2 × 12 y 40 s: copiaba la del ejercicio más parecido, que era de Casa. Ahora las dos puertas usan la misma función
  cuando nadie dice series, repeticiones ni descanso. Parte del patrón (un remo, 3 × 10 y 2 min) y cambia con el sitio y el objetivo,
  como en las rutinas de la app: en Casa, 12 repeticiones en vez de 10 y minuto y medio como mucho; con objetivo de salud, dos
  series y hasta 75 s, o 45 s en Casa. El sitio es el de la rutina en la que entra. Lo que se dice manda, los de la biblioteca traen
  la suya y los ya creados no cambian. La tarjeta guarda la dosis que enseñó: si se aplica más tarde, entra esa.
- **Si el nombre no dice el músculo, no se adivina: se pregunta solo eso**, con un toque, entre los que pueden ser («Press
  hammer»: pecho u hombro) o entre los más corrientes, con «Otro» y «No lo sé». Sale al dejar de escribir; al tocar «Crear» sin
  contestar se crea en cuanto se contesta. Cardio, movilidad, estirar y equilibrio no preguntan: no suman series.
- **Las palabras viven en `BIB_DICE`**, de lo concreto a lo general, y gana la primera. Hay 62 nombres de verdad en la prueba, con
  los que no se deben deducir, y toda la biblioteca de control: si se añade una regla, no puede dar a ninguno un músculo ajeno.
- **«Que lo complete el entrenador»** va al pie del formulario, solo si puede responder, con la misma frase que en el buscador.
- **«¿Es este?» se anuncia una vez**, casi un segundo después de dejar de escribir, en una región aparte (`#cx_voz`): a media
  palabra aparece y se va, y la fila entera con sus botones es larga de oír.
- **La animación se puede elegir a mano, cambiar o quitar.** Elegida a mano, el nombre ya no la cambia. A un ejercicio que
  ya existía no le toca sus series ni sus pasos.

### Las tres del gimnasio, en una hora

**Empuje 58 min, Pierna 60 y Tirón 60 (HU-144)**, con calentamiento, descansos y el paso de un aparato a otro; sin colas. Medían 71, 77 y 75, y se
hacen tres veces por semana, cuatro como mucho. Salió lo que repetía estímulo --segundo tríceps, segundo curl femoral, segundo curl de bíceps,
hombro lateral y posterior de Pierna, gemelo de Empuje--, que sigue en `extras`, y bajaron unas series en `SECDOSE`. Las series por semana quedan
en pecho 12, espalda 14,5, cuádriceps 10, bíceps 10,5, tríceps 9,5, hombro lateral 8,5 y posterior 6,5, glúteo 6,5, isquios 6 y gemelo 6: unas 70, de 91.
Varios no llegan a su meta con tres días, y Progreso lo dice; el cuarto día repite la rutina que toque. `pruebas_logica.js` mira que ninguna
pase de la hora. Las pruebas que necesitan una larga la siembran (`Fixtures.largo`).

### Dejarla en 60 min (HU-120)
Las rutinas de la app duraban entre 71 y 77 minutos con todo (desde HU-144, 58 a 60), y había que recortarlas cada día con «¿Menos tiempo?». Sirve para una propia o ampliada. «Editar rutina» ofrece
**El día lo pone el entreno, no el reloj (HU-136).** Con uno abierto que empezó ayer y menos de tres horas desde lo último (`QUIETA_MS`), `today()` sigue
dando ayer, solo entre las 0:00 y las 6:00, y también en su pantalla de fin (`finDe`, que `show` quita al salir). Antes el día cambiaba a las 00:00 en
mitad de una serie: el entreno quedaba en dos mitades «a medias», ninguna contaba y la racha volvía a cero. Lo que cuente días va con `today()` o
`diaHoy()`, nunca con `new Date()`. Dejado más de tres horas, se cierra con su fecha, como siempre.
Volver a abrir lo que ese día ya se guardó, sin nada nuevo, no sujeta el día (`soloRepaso`, HU-138).
Un sostén a medias ya es algo nuevo, y el entreno que sujetó el día lo sigue sujetando aunque se quite lo que tenía (HU-141). `deshacerSerie` compara la
sesión (`cualSes`) y no solo la rutina: una serie de anoche no vuelve al entreno de hoy.

**El orden en que se hizo (HU-139).** `dayRows` pone los ejercicios con series por la hora de la primera, no por el puesto de la rutina: así se leen en
el Calendario, al compartir y para el entrenador, que lo sabe («en el orden en que se apuntó»: lo añadido días después va detrás, HU-141). Los de solo visto no guardan hora y siguen donde los pone
la rutina. Y uno grande nuevo (`sitioDe`) va antes del que cansa a los que lo ayudan aunque la rutina tenga otro parecido agregado al final.

**Borrar del calendario tiene vuelta (HU-135).** «Borrar entreno» y «Quitar» preguntan igual que antes y después dejan «Deshacer»: `calBorra`
guarda `rp_logs`, `rp_history` y `rp_streak`, y si algo no cabe lo deja todo como estaba. Un entreno borrado, aquí o por el
entrenador, queda sin hacer: sus vistos y su marca de volcado se van con él (`quitaVistos`, HU-137), menos lo de otro rato de la misma rutina.

**El entrenador cambia las repeticiones (HU-134).** `dosis` lleva también `reps` y `segundos`, con los topes de `crRango` y lo mismo que
escribe el editor a mano (`crDosis`). Donde hay una molestia no baja las repeticiones de lo que lleva peso (son más kilos) ni sube las de lo que no.

**«Dejarla en 60 min»** cuando una de fuerza pasa de 62 (por uno o dos minutos no se ofrece: las que se acortaron antes de contar el descanso entre ejercicios, HU-132, se leen en 61 o 62), con 45 en la misma hoja. Va ahí, al pie, junto a «Orden recomendado», porque es un
cambio para siempre; lo de solo hoy sigue en la rutina.
- **Piensa en la semana, no en el día** (`arRecorta`; antes usaba la regla de «¿Menos tiempo?»). El recorte de hoy salva los gestos de hoy y está
  bien que quite el bloque del final: mañana vuelve. Para siempre, eso quitaba las laterales y la contractora, que no llegaban a su meta, y
  dejaba cuatro curls con el bíceps en 17 series de 12. Ahora mira todas las formas de que quepa (series de menos, ejercicios fuera) y elige la que
  menos le cuesta a la semana: lo que pasa de la meta sale gratis; entre lo que no llega, cada serie duele más cuanto más lejos está; y bajar de una
  meta que se cumplía es lo último. Si ni así cabe (pasa al dejarla en 45), que nada se quede en menos de la mitad de su meta si se puede.
- **Lo que no se negocia**: los dos primeros no salen; un básico baja a 3 series, y uno suelto a 2; un básico no pierde nada mientras a un suelto de
  su músculo le quede que perder; el calentamiento solo se toca si evita perder algo que hace falta, sin bajar de 5 minutos ni quitar lo que prepara
  los dos primeros; y en casa ningún movimiento de calentar sale.
- **Acortar varias**: cada una se calcula sobre la semana que dejaron las otras, así que el orden importa un poco. Las tres de fábrica en 60 no pierden
  ninguna meta cumplida; en 45 sí: son 135 minutos en vez de 219, y no caben.
- **La misma tarjeta que las propuestas** (`rehacer_rutina`): cuánto duraba y cuánto queda, qué sale, cómo queda y lo que pierde cada
  músculo que no llega a su meta, aunque sea media serie; aparte, los que sí llegaban y dejan de llegar. Si solo sale lo que sobra, también
  lo dice. Sin clave ni red. Aplicar y deshacer, los de siempre, también desde Entrenador, «Cambios».
- **Las de fábrica no cambian solas**: quien ya las usa las sigue viendo iguales. A medias no se acorta: se perdería lo hecho.

### Que la app la arme (HU-117)
Sin clave, «Nueva rutina» solo daba una vacía o una copia: quien no usa el entrenador armaba a mano. Ahora la app sola,
sin clave, sin permiso y sin conexión, arma una rutina o la semana entera. Va primero en «Nueva rutina» y como botón
pequeño en «¿Qué días entrenas?», que ya trae los días marcados. No hay pantalla nueva: las preguntas y la tarjeta salen
en la misma hoja.
- **Cuatro preguntas, todas con algo elegido**: semana o una rutina, cuántos días (o de qué), cuántos minutos y «más
  de». Parte de sus días y de lo que dura lo que ya hace. El objetivo, el lugar, los aparatos, lo que no hace y lo que le molesta se
  saben y no se preguntan: se dicen en una línea.
- **Lo único nuevo es elegir.** Medir, ordenar, alternativas, la tarjeta con lo que recorta, aplicar y deshacer son los de
  `crear_rutina` y `crear_semana`, y pasa por la misma puerta que lo que propone el modelo. El que elige está al final de
  `entrenador.js`, en tablas que se leen (`AR_EJ`: con qué se hace cada gesto; `AR_DIA`: qué no falta cada día). Es fijo: lo
  mismo que se pide da lo mismo, y así se puede probar.
- **El reparto.** Uno a tres días, cuerpo entero: cada músculo se toca más de una vez. Con tres de una hora o más en gimnasio,
  Empuje, Tirón y Pierna, que es el de fábrica. Cuatro, torso y pierna dos veces. Cinco, torso, pierna, empuje, tirón y
  pierna. Seis, el de tres dos veces. En casa, cuerpo entero hasta tres y luego torso y pierna: con lo que hay en casa, un
  día de tirón son dos ejercicios. Si un día se queda sin con qué, van tres de cuerpo entero y se dice.
- **Lo que queda libre es descanso** (HU-131). Los días sin nada puesto quedaban así al armar, e Inicio los llenaba con una rutina
  de antes: quien le hacía caso entrenaba también los días libres. Ahora van a descanso, como en «Poner tu semana»; los de
  postura siguen. Las semanas armadas antes se leen igual (`semArmada`): con todas sus rutinas armadas por la app, un día sin nada descansa.
- **Los días marcados mandan** (HU-120). Desde «¿Qué días entrenas?», quien marcaba lunes y martes recibía miércoles y sábado sin que se
  dijera. Ahora se cambia el orden de las rutinas y, si no basta, el reparto (viernes, sábado y domingo: torso y pierna), y la tarjeta dice
  por qué. En salud, con solo dos días seguidos, uno pasa a ser de equilibrio: son los días que tiene, y la fuerza pide uno en
  medio. Si luego pide menos días salen de los marcados; con los siete, uno queda libre y se dice cuál. Lo que no se hace nunca es juntar dos
  días con el mismo músculo. Sin marcar nada, como antes.
- **Dentro del día**, primero los gestos que no pueden faltar, con lo grande delante. El tiempo que queda va, serie a serie, a lo
  que más lejos está de su meta por minuto que cuesta, sin pasar de la meta ni de diez series de un músculo en un día. Un
  músculo se repite en un día que no es suyo solo con ejercicios sueltos y si no le toca ni la víspera ni al día siguiente. Nunca
  dos casi iguales el mismo día: el otro queda de alternativa. Lo que ya hace va delante, porque su peso se conoce.
- **Usa los minutos mientras a algo le falten series** (HU-126). Pidiendo cuatro días de una hora, «Pierna 2» salía de 34 minutos con hombro,
  brazo y espalda sin llegar: a la pierna ya le bastaba, y lo demás tocaba la víspera. Con lo de antes puesto y quieto, el rato que queda
  se llena en dos vueltas más. En la primera, algo suelto de hombro, brazo o gemelo aunque toquen el día de al lado: son pocas series y se
  recuperan. En la segunda, solo en casa, también un ejercicio de lo grande, con tres series como mucho si toca la víspera o al otro día:
  allí el peso es poco, y solo hay una forma de remar o de empujar por día. En gimnasio lo grande sigue sin ir dos días seguidos, y la
  tarjeta lo dice («lo que falta (pecho) toca la víspera o al otro día»). Los topes no cambian: los minutos, diez series de un músculo en
  un día, cuatro por ejercicio y los ejercicios que caben. **Al llegar a las metas se para**: no rellena por rellenar.
  Como solo suma a lo que ya salía, ningún músculo queda con menos que antes. Por eso qué reparto conviene (`arCojo`, `arCubre`) se mira
  antes de esas vueltas (`sano`, `va0`): un día de pierna no deja de estar hueco por llevar brazo.
- **«Más de» trae un ejercicio de cada músculo que pide** (HU-120). «Brazos» en 45 minutos de cuerpo entero daba tríceps y nada de
  bíceps: los gestos del día se llevaban el rato. Si en una primera vuelta falta alguno, se arma otra vez con los suyos dentro, a dos
  series, bajando a dos las de los demás y, si aun así no cabe, sin el último gesto; quedan siempre dos. Si no cabe (en 20 minutos) o no
  hay con qué, la tarjeta lo dice.
- **En salud**, dos días de fuerza que no van seguidos y el resto de equilibrio. Equilibrio al empezar, con la cabeza
  fresca, y sentarse y levantarse todos los días. No propone lo que pide mucha fuerza o deja el peso encima (`AR_DURO`), salvo que
  ya lo haga. **Lo que sobra** (HU-126, `arSobra`) va a marcha, a una serie más de equilibrio y a movilidad, y no a más fuerza: pedir
  45 daba días de 20. La marcha va delante, así que no pasa de un tercio del rato ni de 10 minutos en el sitio (20 en la caminadora): después va el
  equilibrio, que pide llegar fresco. Con la pierna o la cadera mal se queda en lo de calentar (`arCojea`) y no hay caminata del granjero, y la tarjeta lo dice.
  Si aun así dura menos de lo pedido, se dice que ya trae todo eso.
- **Lo suave tampoco va donde duele** (HU-126). Con objetivo salud, la movilidad y lo de soltar (`AR_MOVIL`, `AR_SUELTA`) cuentan al mirar las molestias: se pregunta si sigue y la tarjeta lo dice. El cuello es una sola articulación, aunque cada ejercicio lleve otro músculo: con uno anotado, ninguno de cuello.
- **Dice a qué no llega.** Con 45 minutos dos días no se cumplen las metas, y la tarjeta lo pone («No llegan a su meta de la
  semana: gemelo (0 de 6)…»). También si algo se quedó sin series por una molestia o por falta de aparato, y si una dura menos
  de lo pedido, con la razón comprobada: la semana ya llega a sus metas, lo de ese día ya tiene sus series, ya lleva los ejercicios que rinden
  en un día, lo que queda carga de más otro músculo que ya está en su máximo, no cabe en el rato, o no queda otro distinto que sume (HU-126).
  Cada razón sale solo si le pasa a algún día: la prueba lo cuenta aparte. Decía siempre
  «más series ese día ya no suman», también con el tríceps en 2 de 12 (HU-120).
- **Con una molestia anotada, lo pregunta ahí mismo** (HU-120): «Press de hombro, hace 2 días: ¿sigue molestando?», ya contestado
  «Sigue», que es lo prudente. Solo las de los últimos 28 días que cambian lo que se arma. La molestia pasa y la rutina se queda:
  antes una de hace tres semanas dejaba el tirón sin espalda para siempre. «Ya no» la deja fuera de esta cuenta **y no borra lo
  anotado**: quitarla (el botón del ejercicio, o pedírselo al entrenador) es para corregir un error, y esto es que ya pasó. Por eso
  la tarjeta lo dice y la próxima vez ese ejercicio sigue pidiendo una serie menos (HU-20).
- **«Sigue» quita lo que carga esa articulación, no el músculo entero** (`AR_DUELE`, a mano, por gesto). La regla general
  (`sinDolor`) quita todo lo que comparte músculo: con el press de hombro, también la polea de tríceps; con el jalón, todos los
  remos y el bíceps. Aquí se parte de ella y se escribe qué se salva porque le pide otra cosa a la articulación, y qué cae aunque el
  músculo sea otro: con el hombro mal, los fondos, estirarlo con peso y todo lo que lleva los brazos arriba, también si lo que duele
  es una elevación lateral; con la espalda baja, la barra encima y el remo sin apoyo. La pregunta para cada fila es qué otro
  ejercicio carga igual esa articulación, no qué otro trabaja ese músculo. Ante la duda, fuera. Lo que trabaja cerca se nombra en
  la tarjeta: «Si te molesta, para».
- **Si la semana ya estaba cumplida y el plan nuevo la deja pendiente, lo dice** (HU-120): «Esta semana queda en 3 de 4: falta el
  sábado». Se puede cumplir, y por eso se debe; pero la racha queda en el aire y nadie lo había pedido.
- **Lo que falla se dice en palabras de persona** (HU-126). Si la puerta de siempre la rechaza, el motivo está escrito para el modelo («1
  (crear_semana)…») y llegaba a la pantalla: en salud, con 20 minutos y lo que duele quitando el equilibrio y la fuerza de un día, ese día
  se quedaba solo con el calentamiento. Ahora ese día lleva marcha y movilidad y se llama **Movilidad**, y si de verdad no hay con qué, se
  dice qué revisar (`AR_NADA`). Con el hombro o el pecho mal, la movilidad tampoco lleva ángeles en la pared ni el estiramiento en la puerta.
- **Si un día se queda hueco, se reparte de otra forma**: hueco es sin su gesto (un empuje sin empujes), con menos de cuatro
  ejercicios o con menos de la mitad del rato. Se prueban los otros repartos de esos días, también con un solo
  día de pierna, y queda el que más cubre de la semana. Un día algo corto con todo lo suyo vale más que un día menos; si aun así queda uno
  hueco, un día menos, hasta tres de cuerpo entero. La tarjeta dice por qué, y dice lo que se ve: «un día de empuje se queda
  sin empujes» solo si ya no hay ninguno de empuje; si queda uno, «lo que queda de pierna no da para dos días» (`arPorque`). Antes se rellenaba: un «Empuje» con
  extensión de cuádriceps y flexiones en la pared en un gimnasio. Lo de casa (`AR_CASERO`) ya no sale en el gimnasio para ganar
  músculo, salvo que ya lo haga.
- **«Otra propuesta»** gira los ejercicios de cada gesto y, donde hay dos repartos buenos, los alterna. Al acabarse las
  distintas vuelve a la primera y lo dice. **«Cámbialo hablando»** sale solo con el entrenador activo: la misma tarjeta pasa a la
  conversación y el modelo recibe lo que lleva cada rutina.
- **Armar otra vez no las acumula** (HU-120). Dos semanas seguidas dejaban diez rutinas en Gimnasio. Las que armó la app para la
  semana, siguen en ella y nadie hizo ni cambió se van al aplicar, la tarjeta dice cuáles y «Deshacer» las devuelve. Cada una
  nace con `arma` en su entrada de `rp_rutinas`: la huella de cómo quedó (`arComo`). Si le cambias el nombre, una serie o un
  ejercicio ya no coincide y es tuya. Tampoco sale con una serie, un visto, el entreno abierto o puesta en una fecha suelta, ni la que se
  pidió suelta. Se borran del todo, no en suave: no tienen historial que nombrar. Las armadas con la v58 no llevan la marca y se quedan;
  quien las tenga las borra a mano. La copia lleva el campo y al leerla se quita si no es texto.
- **Una propuesta de antes no pisa lo de ahora** (`arFoto`). Pasada a la charla con «Cámbialo hablando», o abierta en otra pestaña, puede
  aplicarse cuando la semana ya es otra: borraba las rutinas que se acababan de armar y dejaba días sin rutina. La orden guarda la
  huella de la semana y de las que nombra; si ya no coincide, lo dice y no toca nada. Igual con «Dejarla en 60 min».
- **Lo demás no se borra.** Las otras rutinas de antes quedan guardadas; el plan cambia al aplicar y «Deshacer» lo deja como estaba, ahí
  mismo o más tarde en Entrenador, «Cambios», que también sale sin clave. Si ocultaste ese botón, la misma lista está en Ajustes,
  «Últimos cambios», mientras haya algo que deshacer (HU-128): sin eso, al cerrar la hoja se perdía la salida. Si esta semana es de descanso (HU-115), lo sigue siendo y la
  tarjeta lo dice.
- **Las alternativas que pone la app respetan las molestias**, también en lo que crea el entrenador: se colaba como
  segunda opción lo que cargaba lo anotado.
- **En el riel, con letra grande, «Empuje 2» se abrevia «Em2»**: se leía solo «2».

### Modo guiado
Manda **la serie, y cabe en una pantalla** (HU-83). A 390×844 no hay que desplazar: pastilla con "Serie 2 de 4", nombre, la **figura en movimiento**, peso y reps, **una** línea de ayuda, «¿Cuántas más podías hacer?», «Cambiar ejercicio» y «Más», y la acción bajo el pulgar. La figura se queda con el alto que sobre (`.gver`), y de una serie a otra **ni ella ni los − y + cambian de sitio** (HU-125, `fijaSerie`): hasta entonces cedía el de cada serie hecha, y a 390×844 bajaba de 310 a 216 px, con los botones 94 px más arriba al final que al empezar. El sitio de las series que faltan se guarda desde la primera, con su número y el borde a trazos (`.porhacer`, no se anuncia ni se toca), salvo las que la dejarían en menos de 150 px o a los pasos escritos sin lugar: esas, al llegar, empujan «Cambiar ejercicio» y «Más», que quedan a un desliz, y no lo de arriba. **Hay tantas casillas como series** (HU-128): la última se quitaba porque no se llega a ver llena, y «Serie 1 de 4» con tres parecía un fallo. Cuesta una fila cuando son tres (a 390×844, la figura pasa de 283 a 237 px); donde no cabe, la última que se ve dice las que faltan: «3 y 4», «2 a 5». Con el teléfono tumbado, donde la figura va al lado, solo se quitan las que harían desplazar la página. Tocar la figura abre «Cómo se hace». **Sin dibujo, ahí van los pasos** (HU-95), junto al mapa: con la letra más grande en que quepan todos, y el mapa con lo que sobre (§15); si no caben, sin el mapa; y si ni así, los primeros enteros y «Ver todo» (`cabenPasos`). Si el nombre es largo, cede esta caja y, en último caso, el anillo: la cuenta no queda bajo el botón (`cedenPasos`). En el teléfono **el anillo no sale hasta «Iniciar»** (HU-98): antes solo repite los segundos del botón, y su alto es de los pasos. Debajo de ellos, si caben enteros y el ejercicio lo tiene, «Ver video». Y «Cómo se hace», sin dibujo, empieza por los pasos y el video; el músculo y el porqué, después. **Con letra grande se compactan los controles, no la figura** (HU-98): cada cifra en su fila, entre su − y su + y con su nombre a la izquierda; la reserva, al lado de su pregunta; y «Más», si va solo, un icono arriba a la derecha. A 360×740 y al 130 % la figura pasa de 75 px de alto a unos 170, y todo sigue a la vista. En el descanso se ve lo que viene, con su figura. Tumbado y en pantallas anchas, la figura va a la izquierda y lo que se toca a la derecha; desde 1000 px, con los músculos y los pasos entre el nombre y los controles (HU-130, §4). Con menos de 390 px de alto, «Cambiar ejercicio» y «Más» van bajo el nombre, que sobre la acción no caben.

**Una sola línea de ayuda, la más importante** (`ayudaHTML`): lo que cambia el plan de hoy (molestia, vuelta de un parón, descarga, dos fallos, otras repeticiones, una menos por llegar al límite, el techo); si no, «Calienta antes: …»; si no, el porqué de lo propuesto; y la primera vez, que lo es, o lo que mueves en el ejercicio al que releva (HU-101). Con una serie ya hecha, la misma de la última vez, para copiarla. Corrigiendo, ninguna: lo dice la barra.

**Lo demás, en «Más»** (`#masov`, `masHTML`), siempre en este orden: el ejercicio de hoy (dejar para después, saltar, anotar una molestia, cuántas series, de cuánto sube), el porqué y la última vez, notas, y cómo se hace. **Anotar una molestia se ve al abrirla** (HU-133), a 390×844, a 360×740 con la letra al 130 % y a 320×568: estaba con las notas, al fondo, y a quien le duele algo no se le pide que busque. Va bajo «Saltar ejercicio», sola en su fila y con el borde a trazos, que no la confunda con lo que se toca por otra cosa; sigue sin oír los primeros 700 ms (`dolorT`), y «Cambiar por…» sale debajo, como siempre. Lo que se usa en una serie de cada veinte no ocupa sitio en las otras. Con la hoja abierta el reloj sigue; se cierra sola si cambia el ejercicio o llega el descanso, salvo mientras se escribe la nota. Cuando las reglas de abajo dicen «bajo el ajuste de series» o «bajo el peso», es ahí.

Si entre − y + no cabe la cifra más larga posible («142,5»), la cifra sube encima de ellos sea cual sea el peso (§10). El **único ajuste de la sesión que se edita a mano** es cuántas series. Arranca en la del programa, con "Sugeridas: N" debajo, y si la cambias ese texto se convierte en el botón para volver. La ficha de cómo se hace —mapa corporal, consejo, avisos, pasos y vídeo— va **después**, plegada, y viene cerrada si ya has hecho ese ejercicio tres veces o más.

En «Más», el chip **Salto**: de cuánto en cuánto sube esa máquina (1 · 2 · 2,5 · 4,5 · 5 · 7 · 10 kg). No es un ajuste de la sesión sino un dato de la máquina: se dice una vez por ejercicio, queda en `rp_inc`, y desde entonces la propuesta, los −/+ y la aproximación solo dan múltiplos de ese salto. Dicho, se lee «Sube de a 5 kg» («Cambia de a…» en una asistida): «Salto 5 kg» no lo entendía quien no lo hubiera puesto (HU-125). Sin decirlo, el chip invita («¿De a cuánto sube?», con borde discontinuo) y todo sigue como antes; las opciones se despliegan debajo de los dos controles y tocar la marcada la quita. Cambiarlo rehace la propuesta que nadie tocó, no lo movido con −/+ ni lo tecleado. No sale en ejercicios sin carga ni en mancuernas con lista en Ajustes: ahí la lista ya dice qué pesos existen. Tampoco en casa con esa lista en lo que allí se hace con mancuernas (los gemelos, que en el gimnasio son de máquina): el salto guardado en el gimnasio no cuenta en casa. **Lo que se teclea en el peso no se redondea nunca**: si la máquina lleva una placa suelta de 2,5, se escribe a mano.

El peso del control es **solo el número**, con coma decimal, y es el mismo al entrar en la serie, al tocar − o +, al escribirlo a mano y al cambiar las series: los cuatro caminos pintan con `fmtC(curW)` (`pintaW()` los que no rehacen la serie). Con la unidad, «102,5 kg» parte la fila en dos líneas en un móvil de 390 px: la unidad va en el rótulo, «Peso (kg)», que no cambia con − y + ni mientras se escribe, y en la línea de cada serie registrada.

**Sin historial, el peso se elige; la app no lo inventa** (HU-101). El hueco dice «Elige», en azul, y el botón fijo «Elige el peso»: tocar cualquiera de los dos abre el campo vacío, y sin peso no se registra ninguna serie. Con el campo abierto y vacío, el botón no le quita el foco: el segundo toque de uno doble lo cerraba nada más abrirse (HU-110). − y + empiezan los dos en lo más ligero que hay (la primera mancuerna, una placa o 2,5) y desde ahí − lo deja en 0, que es válido: una barra o una máquina sin discos. Las repeticiones, las series y el calentamiento de la rutina siguen igual; la aproximación aparece al elegir.

**La misma serie de la última vez, a un toque** (HU-24). Desde la segunda serie, la línea de ayuda dice lo de esta serie (antes de la primera está en «Más», y también cuando en su sitio se ofrece más peso, HU-112) en la última sesión con series **de esta rutina** y toda ella es el botón: «Serie 3 la última vez: 37,5 kg × 8 · usar» copia el peso y las reps a los controles, sin registrar (sin carga, solo las reps). Si en esta rutina no hay registros (o son de v35, sin rutina), vale el último de cualquiera y se dice de cuál: «(en Tirón)». En las series de más que la última vez no sale. «La última vez», con todas las series y la curva, va **después** de las series de hoy, con la serie en curso en negrita y de esa misma sesión. La primera vez no la hay. La propuesta de los controles no cambia: sigue siendo la de `suggestLoad`.

**Las series se escriben igual en todas partes** (HU-66): «22,5 kg × 8», o «12 reps» sin carga ni peso (`fmtSet`; con mancuernas y a un lado, §11), en las series del guiado, «La última vez», la hoja «Finalizar rutina», los récords de la pantalla de fin y el detalle del día en el calendario. Lo que se guarda o se calcula con punto (el porqué de la propuesta, el tipo de récord de `rp_session.pr`) se queda así y solo se pinta con coma (`conComa`). Los campos numéricos siguen con punto: es lo que lee un `input type=number`.

**Corregida la última serie, la siguiente parte de lo corregido** (HU-131). Con 90 kg escritos en vez de 60, la serie quedaba bien y el campo seguía en 90: la siguiente se registraba otra vez con la errata. Al pintar el paso, `renderStep` compara la última serie con como estaba (`puesta`) y cambia solo lo que siga igual que la errata; lo que ya se movió a mano se respeta. Vale también si la corrige el entrenador.

**La flecha corrige, no añade** (HU-66). Con la serie recién registrada (en la confirmación o en el descanso), la flecha vuelve a **esa** serie con sus valores (peso, reps y reserva) y un aviso, «Corrigiendo la serie 2: «Registrar serie» la sustituye», en la barra y junto al botón (HU-25); registrar la sustituye en su sitio y el ejercicio sigue con las mismas series. Ya corrigiendo, o en un paso sin peso ni reps (un sostén, un paso de «hecho»), la flecha va al paso anterior, como siempre. La X dice «Salir», con la palabra a la vista, y al salir con algo guardado sale «Guardado. Sigue cuando quieras» (2,6 s); mirar y salir no deja sesión ni dice nada. La primera sesión guiada (sin ninguna sesión guardada) lleva una línea bajo la barra, «Tu entreno se guarda solo · la flecha vuelve un paso», que se va con el primer registro y no vuelve (`rp_prefs.pistaGuiado`); no hay tutorial de tarjetas. En un sostén de un lado el derecho arranca solo al acabar el izquierdo. La reserva se pregunta sin jerga, «¿Cuántas más podías hacer? 0 = ninguna más», con los cuatro botones a la derecha, debajo si no caben al lado. La nota fija se escribe en una hoja con su campo («Guardar nota», «Borrar la nota», «Cancelar»), no en un `prompt()`.

**Las repeticiones que pone la rutina mandan al entrenar** (HU-112). La lista decía «4 × 12» y la app pedía 31 kg × 10: la propuesta leía el rango del ejercicio, no las repeticiones puestas en la rutina (`rp_doses`, que las cambia el entrenador). Ahora **el número que se lee es el mínimo que se pide**, y el rango nace de él: `repRange(id,n)` da n a n+4 con 8, 10 o 12, n a n+5 con 15 o 20: lo justo para que, con el rango lleno, un 10 % más de peso vuelva a caer en n (30+n, por 1,1). Todo lo que habla de mínimo y de tope sale de ahí: la primera vez, «vuelve a 12», dos veces por debajo, el parón, la descarga, el estirado, la asistida, la banda nueva, el guardarraíl de los récords, el radar, la sobrecarga y lo que lee el entrenador. Son «puestas» solo si están en `rp_doses`: con las del programa el rango es el de siempre (6 a 10, 8 a 12 o 12 a 20) y **quien no las ha cambiado no nota nada** (3.000 historiales al azar, 56.000 propuestas y todo Progreso, iguales byte a byte a los de antes). En un ejercicio que entra a la rutina con sus repeticiones dichas, se guardan aunque sean las que trae: «laterales 4 × 12» pedía 8. Volver a las del programa quita el ajuste.

**El mismo ejercicio con otras repeticiones es otro trabajo, y cada uno sube por su lado** (HU-112). Cada sesión guarda las que tenía puestas la rutina (`reps` en su registro de `rp_logs`; sin él, el rango del ejercicio: lo de antes no cambia de significado). El historial es uno, pero lo de hoy sale solo de las sesiones hechas **con el mismo rango** (`partida`), sean de la rutina que sean: con press 4 × 8 el lunes y 4 × 12 el jueves, mezcladas, el lunes salía de los 30 kg del jueves, y dos jueves flojos bajaban el lunes. El radar, la sobrecarga y la revisión comparan igual (`delRango`, con el rango de la última). Dos rutinas con las mismas repeticiones comparten todo, salvo el día ligero (HU-122, abajo). **Si con ese rango no hay ninguna**, o la última es `paronDias` más vieja que la última de cualquiera, se parte de la última: tal cual si sus repeticiones ya caben y, si no, con el peso del mismo 1RM estimado bajado a uno que exista: «Aquí son 12 repeticiones y venías de 40 kg × 8: hoy 35 kg». Hacia arriba (de 20 a 8), como mucho un 20 %: la fórmula exagera con muchas repeticiones. En salud, o con molestia, no sube nada; y con molestia, si el peso no puede bajar, tampoco pide más repeticiones que las que salieron. El parón y la molestia cuentan con todas las sesiones: el cuerpo es uno. **Si dolió después de la última de aquí** (o duele hoy) y aquí se iba con más que en la última de cualquiera, se parte de esa y no se sube (`masDura`): con 30 kg × 9 en Empuje y molestia al día siguiente con 24 × 12 en Tirón, Empuje pedía 30 y decía «mismo peso»; ahora «24 kg × 12 y sin forzar». **Los récords también son una sola cuenta** (40 kg × 8 sigue siendo más que 35 × 8, sea en la rutina que sea); lo único que cambia es el mínimo por debajo del cual no se celebra un 1RM: el de la rutina de esa serie. «Bajar 10 %» del radar vale para las repeticiones con las que se eligió.

**Un día ligero no le baja la carga al pesado** (HU-122). Remo 60 kg × 9 en Tirón y 55 × 10 en Empuje, con las mismas repeticiones: Tirón pedía 55 × 11, y como Empuje partía de eso, el ejercicio bajaba solo (con un día un 20 % más ligero, simulado, a los siete meses acababa en el 21 % de lo que esa persona podía). Una sesión es **floja** al lado de otra (`floja`) si es de otra rutina, con el mismo rango y a no más de un parón, y va con menos kilos (en masa, también si no llega al mínimo) cuando la otra sí llegó. Dos reglas (`carril`): **1)** las flojas de otra rutina no cuentan para la propuesta de esta (si ya se parte de lo de la otra, su última cuenta aunque saliera corta: no se escoge la buena y se calla la mala); **2)** si aquí se va flojo `ligeraVeces` veces seguidas (3 en masa, 2 en salud, donde se deja antes de pedir lo pesado), aquí toca así y lo de aquí sale solo de lo de aquí. Se acaba la primera vez que aquí se iguala a la otra: desde ese día vuelven a ir juntas y lo que suba en una llega a la otra. Una sola sesión floja no crea un día ligero, y la que va por encima cuenta siempre en las dos. **En salud, quedarse corto en una manda en todas**, como estaba, también con menos kilos (12,5 kg aquí y 8 × 5 allí: hoy, 8 × 6), y desde ahí lo que se haga allí hasta que aquí se vuelva a hacer; solo no manda si allí iba con más kilos que en el día ligero de aquí, que sería subirlo. **Sigue como estaba** lo que cuida: si dolió desde la última de aquí o duele hoy manda lo último de cualquiera (HU-112); si hoy hace más de un parón de lo de aquí, también (contado hasta hoy, no hasta lo último de la otra: si no, se encadenan dos parones y se vuelve con más que lo último hecho); no es flojo el día que dolía, el que va después de «Bajar 10 %» o de cambiar de banda, ni el que no dice de qué rutina fue; y un fallo en cada rutina son dos fallos. Con el ejercicio en una sola rutina no cambia nada (6.000 historiales al azar, propuestas y Progreso iguales letra por letra).

Medido con personas simuladas, 30 semanas y 6 semillas, antes → ahora (lo que pide de media en la pesada, sobre el peso de trabajo que esa persona puede con reserva): día ligero un 10 % por debajo, 0,78 → 1,00 (en salud, 0,59 → 0,82, lo mismo que con esa carga en las dos); un 20 %, 0,31 → 1,00; la misma carga en las dos, 1,02 → 1,01, con menos series cortas (7,9 → 6,5 %); a otra altura de la rutina, donde sale un 12 % menos, las cortas de la segunda bajan del 26 al 14 %; la que mejora en las dos y la que hace 4 × 12 en una, igual; en salud, sin un día ligero no cambia nada, tampoco con molestia o parón. **Lo que cuesta:** tras tres semanas flojas seguidas en una rutina, volver a pedir lo de la otra ahí tarda unas cuatro (antes, una); se corta poniendo una vez el peso de la otra. **Descartado:** que cada rutina siga siempre lo suyo (se pierde lo que se sube en la otra) y hacerlo a la primera floja (un mal día dejaba casi cinco semanas ligeras).

**El porqué dice de dónde sale el número** (HU-122). «La vez pasada 10: hoy 11» al lado de «La última vez: 55 kg × 10» se leía como lo mismo y eran dos sesiones. Si lo de hoy sale de otra rutina, el porqué la nombra con su cifra, «En Tirón, 60 kg × 10: hoy 11 con el mismo peso» (`vezDe`; es lo que lee también el entrenador), y la línea de esta es «La última vez aquí: …». Cuando el porqué no lleva la cifra («Llenaste el rango entero: sube a…»), va detrás: «Lo último fue en Tirón: 60 kg × 12.». Y en un día ligero se dice cuánto va en la otra, «En Tirón vas con 60 kg × 9.»: lo que suba allí se ve aquí, y con poner ese peso una vez vuelven a ir juntas. Eso último no sale si hoy se va suave (molestia, parón, descarga, dos fallos, al límite): no es día de animar a más. Tampoco si lo de la otra es más viejo que un parón.

**La propuesta sigue el objetivo** (Ajustes, «Ganar músculo» o «Salud y mantenimiento»). Con el rango lleno, en masa se sale de él a la primera, estirando o subiendo como siempre; en salud hacen falta **dos sesiones seguidas con el rango lleno al mismo peso**, y la primera se mantiene y se dice como un logro: «Rango completo con 2 kg × 12: mantenerlo es un logro, repítelo» (sin carga o a 0 kg, «con 12 repeticiones», sin hablar de peso). No promete lo que viene después. Lo que no es el rango lleno —primera vez, molestia, series de menos, una rep más dentro del rango— es igual en los dos objetivos, salvo lo que cambia la reserva anotada (abajo). Todos los umbrales que cambian con el objetivo (sesiones para salir del rango, freno por reserva, días de parón, qué cuenta el radar de estancamiento) viven en un solo bloque, `REGLAS`, y `reglaObjetivo()` los lee en cada llamada: cambiar el objetivo en Ajustes cambia la propuesta en el acto. Sin objetivo guardado (datos de v35) es masa. El tope+2 y el 10 % de HU-07 no dependen del objetivo.

**Tras un parón se vuelve más suave.** Si el ejercicio lleva más de `paronDias` sin hacerse (21 días en masa, 14 en salud, desde la última sesión con series o un «visto» del mismo estímulo: sin carga, cualquiera; con carga, solo de la misma rutina), la propuesta es el peso × 0,9 (× 0,8 pasado `paronLargo`, 42 o 28 días) bajado al peso real de abajo —la lista de mancuernas, los múltiplos del salto de la máquina o, sin nada declarado, la escala inversa de `progStep` (`pasoAbajo`: 40 → 37,5 → 35, 20 → 18, 10 → 9), desde la que el + de siempre vuelve al peso de partida—, el **mínimo del rango** y nunca una subida: «Llevas 3 semanas sin hacerlo: vuelve con 35 kg y 6 reps, sin forzar». El aviso de empezar suave va en el porqué, sin otro elemento en el paso. Si el redondeo quitaría más de un 20 % al objetivo (1-2-3 kg: 2 × 0,9 = 1,8 → 1), se mantiene el peso y solo bajan las reps: «sigue con 2 kg, solo 8 reps y sin forzar». Sin carga (o a 0 kg), solo el mínimo del rango, sin hablar de peso. Con la molestia anotada la última vez y además un parón, el peso de la vuelta y las reps más bajas de las dos, con `dolor` y la molestia en el porqué («Molestia la última vez y 6 semanas sin hacerlo: vuelve con 30 kg y 6 reps»); sin parón, la molestia sigue como siempre. Lo que pasó antes del parón (rango lleno, reps de más) no se aplica ese día.

**Dos veces por debajo del mínimo, se baja un poco.** Si las dos últimas sesiones (`fallosSesiones`) tienen la primera serie por debajo del mínimo del rango **al mismo peso**, repetir no lo arregla: la propuesta es un peso real menos —la mancuerna anterior de la lista, el − del salto de la máquina (40 → 35 con 5) o, sin nada declarado, `pasoAbajo` (40 → 37,5, 20 → 18)— y el mínimo + 1, con `fallos`: «Dos veces por debajo de 6: baja a 37.5 kg y busca 7». Si bajar quitaría más de un 25 % (`fallosBajadaMax`: 1-2-3 kg a 2 kg) se mantiene el peso y se pide el mínimo, «bajar es demasiado, sigue con 2 kg y busca 8»; si no hay nada más ligero, «ya es lo más ligero». Es igual en masa y en salud. Con una sola sesión corta, o con el peso cambiado entre ellas, la regla de siempre. Si alguna de las dos tiene molestia anotada no se baja: manda la molestia, y si es la penúltima, mismo peso y mismas reps con «Hace dos entrenos anotaste molestia: mismo peso y sin forzar». Sin carga (o a 0 kg), «prueba una variante algo más fácil y busca 8», sin hablar de peso. Un parón va antes: tras semanas sin hacerlo, la vuelta.

**«¿Cuántas más podías?» cambia la propuesta.** No se pregunta en los de calentar (HU-125, `esCalor`): ahí no se busca el límite. La reserva de cada serie (`s.rir`: 0, 1, 2 o 3+) sale con carga y sin carga, y la lee la propuesta de la sesión siguiente. Una serie sin reserva anotada no cuenta ni como 0 ni como 3+: sin reserva en ninguna serie, la propuesta es la de siempre. (a) **En masa**, con el rango lleno y reserva 0 en **todas** las series, donde se iba a estirar a tope+2 se sube ya al siguiente peso real (la mancuerna siguiente de la lista, el salto de la máquina o el teórico), aunque pase del 10 %: «Llenaste el rango con reserva 0: sube a 9 kg y vuelve a 12». Llenar el rango al fallo ya es el estímulo, y estirar dos reps más al fallo no es realista; con la mancuerna más pesada, solo estira. (b) **Reserva 3+ en la primera serie**, con el rango sin llenar y pasados los primeros entrenos (abajo): +2 reps en vez de +1, sin pasar del tope («La vez pasada 8 con reserva 3+: hoy 10 con el mismo peso»; sin carga, sin «con el mismo peso»). También veta la bajada por dos fallos: quien dice que le sobraban 3 no necesita menos peso (la molestia en la penúltima sí manda). (c) **En salud**, alguna serie con reserva 0 o 1 pide mismo peso y mismas reps, en cada sesión que llegue así, también con el rango lleno: «Llegaste al fallo: mismo peso y 8 reps, busca dejar 1 en reserva» o «Te quedó solo 1: repite 8 reps con el mismo peso, busca dejar 1 en reserva». Se sale al anotar 2 o más, o al dejar de anotarla; no es estancarse (el radar de salud no marca lo que se mantiene). (d) **En masa, al límite no se suma otra** (HU-116, abajo). Los umbrales viven en `REGLAS` (`rirAlFalloSube`, `rirSobra`/`repsSobra`, `frenoRir`, `frenoSerie`, y `sobraSube`/`saltoMax` para los primeros entrenos). Molestia, parón y dos fallos van antes.

**Un primer peso corto se corrige en días, no en meses** (HU-112). La primera vez el peso lo elige la persona y casi siempre se queda corta. Con «3+ más», la serie 2 volvía a pedir lo mismo sin decir nada, y la vez siguiente pedía dos repeticiones más; siguiendo a la app y marcando siempre 3+, un press de 12 a 24 kg tardaba 24 entrenos y una prensa de 60 a 82,5, 27. Para ganar músculo se trabaja con 1 a 3 en reserva, así que esos meses rendían poco. Ahora, **mientras todas sus sesiones de ese ejercicio hayan empezado en 3+ y con el mínimo hecho** (`calibra`), el peso aún se está buscando:
- **En la serie siguiente se ofrece más peso**: «Te sobraron 3 o más: prueba con 14 kg c/u × 6 · usar» (`oferta`), en el descanso, que es cuando se cambian las mancuernas, y otra vez en la serie, en el hueco de la línea de ayuda. No se impone: sin tocarlo sigue la serie de siempre; lo puesto a mano no se mueve, y si ya es ese peso o más, no sale. Solo tras la serie más pesada del día y con el mínimo de repeticiones hecho.
- **La vez siguiente se sube ya**, sin llenar antes el rango: «Te sobraron 3 o más con 12 kg: sube a 14 kg y busca 6». Si ese día fue subiendo, se parte de lo más pesado que salió, no de la primera serie: «Llegaste a 16 kg × 6: hoy 7 con ese peso» (`trasSobra`). No sube si a ese peso alguna serie acabó con menos de 2 o por debajo del mínimo, ni hasta un peso que ese día no salió.
- **El salto es uno real y tiene dos topes** (`saltoSobra`): lo más pesado que exista hasta un 10 % más (60 → 65 en la prensa) o, si no hay nada tan cerca, el siguiente. Nunca más de un **20 %** (`saltoMax`), y siempre que con ese peso **aún salga el mínimo suponiendo que «3+» fueran 4** (`sobraSon`, por el 1RM estimado): 12 × 8 → 14 × 6 cabe; 14 × 6 → 16 × 6 no, y antes van dos repeticiones más. Se suponen 4 porque «3 o más» no dice cuántas: con 3 no cabría ni 12 → 14, y sin este tope las series que se quedan por debajo del mínimo al llegar al peso propio eran el doble. Si no cabe (4 → 5 kg es un 25 %), dos repeticiones más, como siempre. En la asistida, un paso menos de ayuda. Varios saltos en un día caben, porque cada uno pide otro «3+» con el anterior.
- **Se acaba sola**: el día que la primera serie no es 3+, no lo dice o no llega al mínimo, manda la regla (b) de arriba y no vuelve. No lleva cuenta de entrenos: quien de verdad va sobrado sigue subiendo. A quien marca 3+ sin mirar lo para el mínimo; si se queda corto dos veces en un peso al que lo subió la app, se baja aunque diga que le sobraban (`subidoDeMas`), que si no se quedaría ahí. Quien ya tenía historial sin 3+ no nota nada.
- **No se empuja** con molestia de los últimos 28 días en lo que carga (`sinDolor`), en la vuelta de un parón, en descarga ni en los calentamientos. **En salud, nada, ni un paso** (`sobraSube`): con 3 o más en reserva el ejercicio ya hace lo que se le pide, con 1-2-3 kg cualquier salto es de la mitad o el doble, y su ritmo (dos repeticiones más, y dos sesiones llenas antes de subir) es el que se decidió.

Entrenos hasta el peso, marcando 3+ hasta llegar (antes → siguiendo la propuesta → aceptando además lo que se ofrece): press con mancuernas 12 → 24 kg, 24 → 10 → 4; prensa 60 → 82,5, 27 → 5 → 2; prensa 60 → 140, más de 80 → 12 → 4; jalón 30 → 55, 30 → 10 → 3; elevaciones laterales 4 → 8, 24 → 15 → 12.

**Lo que cuesta.** Con 150 personas simuladas (cansancio de serie a serie y una reserva dicha con error), antes 60 no llegaban al 90 % de su peso en 20 entrenos y ahora 6, o ninguna si aceptan lo que se ofrece. A cambio, se llega con menos margen: en los cinco entrenos siguientes a llegar acaban al fallo el 30 % de las series (antes el 14 %) y se quedan por debajo del mínimo el 8 % (antes ninguna); el 18 % si además creen siempre que les sobra una más. Es una simulación, no gente: sirve para comparar una regla con otra.

**En músculo, al límite no se pide una más** (HU-116, `sinApretar` y `alLimite`). La doble progresión sumaba una repetición cada vez sin mirar la reserva, y en su peso casi todas las series acababan al fallo, cuando la app misma dice de 1 a 3 de sobra. Con volumen igual, el músculo crece parecido parando un poco antes, y el fallo cansa más, sobre todo en los básicos. Así que, si la app iba a pedir más repeticiones con el mismo peso:

- **Frena un 0 o un 1 en cualquier serie que no sea la última.** La última llega cansada: en un básico solo frena un 0, y en un aislamiento (`esAislado`) nada, que es donde el fallo cansa menos y algún consejo lo pide.
- **La reserva se mide en las repeticiones de la primera serie, que es la que se repite** (`sobraEn`). Con 9, 9, 9 y 14 al máximo, a 9 le sobraban cinco: leer solo el 0 de la última dejaba clavado para siempre a quien la hace así. Con dos o más de diferencia en cualquier serie no se frena.
- **Se repite lo mismo**; y si fue ya la primera serie y con 0, una menos, sin bajar del mínimo: repetir lo que salió al fallo es volver al fallo. «Llegaste al límite: repite 30 kg × 8 y deja una o dos sin hacer», «Llegaste al límite con 9: hoy 30 kg × 8 y deja una o dos sin hacer» o «Solo te quedaba una más: repite 30 kg × 8 hasta que te sobren dos».
- **Subir de peso no se frena.** Con el rango lleno se sube igual, también al fallo (HU-13 a): se vuelve al mínimo y ahí ya hay reserva. Frenarlo no quitaba fallos.
- **La misma reserva 1 dos veces en lo mismo suelta el freno**, como en salud: sin eso, quien siempre toca 1 no llegaba nunca a su peso (168 de 210).
- Molestia (también la de otra rutina), parón, descarga, lo hecho por debajo del mínimo, primeros entrenos y las repeticiones de la rutina van antes y no cambian: el freno solo quita, nunca pide otro peso ni una más. Sin reserva anotada, y en salud, todo sale igual: 3 000 historiales al azar de cada uno, idénticos a la versión de antes en propuestas, Progreso y lo que lee el entrenador.

| 210 personas simuladas, 60 entrenos | Antes | Ahora |
|---|---|---|
| Series al fallo | 73–78 % | 33–38 % |
| Series con 1 a 3 de sobra | 8–13 % | 48–53 % |
| Al fallo desde el entreno 21 en su peso | 83–95 % | 36–49 % |
| Entrenos hasta llegar a su peso | 7,3 | 7,3 |
| Subidas de peso | 7,1–8,1 | 7,0–7,9 |
| Peso al final, contra el suyo | 1,12–1,16 | 1,12–1,15 |
| Repeticiones en total | | 5 % menos |

(Según si la fuerza sigue creciendo o se para a los 20 entrenos.) Quien cree siempre que le sobra una más de las que le sobran sigue acabando muchas al fallo (67 a 79 %, antes 92 a 99 %): la app solo sabe lo que se le dice.

**Sin carga se progresa en repeticiones, y nunca se habla de peso.** En un ejercicio sin carga (`load:false`: flexiones en la pared, remo con banda, sentadilla al aire…) la propuesta va por las reps de la primera serie: por debajo del mínimo, el mínimo («La vez pasada 3: hoy 8»); dentro del rango, una más («La vez pasada 10: hoy 11»; con reserva 3+ en la primera, dos, sin pasar del tope); con el rango lleno, una más hasta tope+2, como la doble progresión con carga; y en tope+2 o más **se mantienen esas reps** (`masDificil`) y el porqué propone hacerlo más difícil: «Ya haces 14: hazlo más difícil, más lento o con la variante más exigente» (en salud, «mantenerlo es un logro. Para más, hazlo más lento o más exigente»). La variante más exigente es la de la indicación del ejercicio; el porqué solo la nombra con dos sesiones llenas y si la rutina la declara (el techo, HU-40, abajo). Con la primera serie en el tope pero series de menos, primero completarlas: «Ya haces 14: hoy completa las 3 series antes de ir a más». Las reps solo bajan por un motivo con su propia regla, y esos van antes: el parón vuelve al mínimo del rango; la molestia («mismas repeticiones y sin forzar»), la reserva 0-1 en salud y la regla del objetivo repiten las de la última vez, y dos sesiones por debajo del mínimo piden el mínimo. En salud, la primera sesión con el rango lleno se mantiene con el logro de la regla del objetivo y a la segunda manda el techo (HU-40), que no pide ni una rep más; si llega de golpe en tope+2 o por encima (2×10 y luego 2×14, o 2×15 el primer día de un ejercicio nuevo), ya es el techo: esas reps y «mantenerlo es un logro. Para más…». **Los calentamientos y lo que pide no subir repeticiones se quedan en el tope.** La indicación del ejercicio se ve en la misma pantalla que el porqué y no se pueden contradecir: los calentamientos sin carga (los de las listas de calentamiento de las rutinas, como en el radar: flexiones inclinadas «No busques fallar», sentadilla al aire «Busca rango, no cansancio», colgado escapular) y lo marcado `sinPasarTope` en `EX` porque su indicación pide no subir repeticiones (la extensión de cuello: «Sube la presión de las manos, no las repeticiones») suben una hasta el tope, como en v36, y ahí se mantienen sin «más difícil»: «Ya haces 12: es calentamiento, mantenlas sin buscar cansancio» o «Ya haces 12: mantén esas repeticiones y sigue la indicación»; con series de menos, «hoy completa las 2 series», sin «antes de ir a más». Si hicieron más del tope por su cuenta, se mantiene lo hecho: tampoco bajan sin motivo. La marca es explícita, no se deduce del texto de la indicación; una prueba vigila que una indicación nueva que pida no subir repeticiones o no cansarse lleve su marca. Lo que lleva carga, también a 0 kg (sentarse sin mancuerna todavía), sigue la progresión con carga y sus textos de siempre.

**Cuando ya no se puede subir más, la app dice qué sigue** (HU-40). Es el techo si no hay nada más pesado que coger (sin carga, o con la mancuerna más pesada de la lista) y **todas** las series llegaron al tope en las **dos** últimas sesiones; con una, no. Los calentamientos y lo `sinPasarTope` no entran. Los escalones, en orden: con banda, «Usa una banda más dura» y el botón «Cambié de banda»; la variante que la rutina declara en `harder` (siempre una de sus `swaps`), «Ya dominas este: prueba Flexiones de pecho» y el botón «Cambiar a…», que la deja en esa rutina con `setSwap`; y si no hay más, en salud «Estás en tu techo con este material: mantenerlo ya es el objetivo» y en masa «Una serie más, si quieres», opcional y una sola vez; con la serie temporal del radar (HU-45) en marcha no se ofrece, que ya es esa, ni cuando hoy se hacen menos a propósito (versión corta, adaptada, molestia). Una variante en la lista de los que no haces, que `sePropone` no deja pasar o que pide un aparato desmarcado en «Tu material», no sale ni en el porqué ni en el botón. En una rutina de casa, la variante lleva su propio consejo (`coachCasa`) si el de siempre habla del gimnasio. **En salud nada empuja**: se repiten las repeticiones y el paso es una opción («…, o repítelo: mantenerlo es un logro»); en masa se sigue estirando hasta tope+2 mientras tanto («…, o hoy 13»). Los botones solo están antes de la primera serie de hoy, y los dos cambios se deshacen en su aviso. «Cambié de banda» guarda el día en `rp_prefs.banda[id]`: la propuesta vuelve al mínimo del rango y ni ella, ni la sobrecarga, ni el radar comparan con lo que se hizo con la banda de antes.

**Por qué en tu rutina** (HU-35). En la ficha, bajo el consejo del entrenador, una línea sin caja: «Por qué en tu Empuje: llega a la parte alta del pecho, que el press plano trabaja menos». Sale en todo lo de fuerza que no es calentamiento; lo demás no deja hueco. Si el ejercicio ocupa el sitio de otro, hoy o siempre, dice «Sustituye a …»: la frase es del original y ya no sería cierta. La ficha de Progreso dice además «Está en: Empuje, Tirón», con las rutinas donde está de siempre.

**Aproximación donde entra un músculo nuevo** (HU-23). Antes de la primera serie, y solo con 8 kg o más: en el primer ejercicio con carga, dos (50 % × 10 y 70 % × 5); en el primero de un músculo que hoy no ha trabajado, ni como principal ni como secundario, una (60 % × 6); en los demás, nada. Cuenta lo hecho de verdad, así que lo saltado o pospuesto no calienta a nadie. Se redondea a pesos que existen y se calla la que repite la anterior o queda a un salto o menos del peso de hoy. No se registra nunca. Un ejercicio propio sin zona solo la lleva si es el primero.

**Una molestia se anota en cualquier ejercicio de repeticiones, y sirve de algo** (HU-20). Sale con carga y sin ella, no en los de tiempo. La sesión siguiente de ese ejercicio pide **una serie menos** (nunca menos de una) y no sube ni peso ni repeticiones; la otra, si no se vuelve a anotar, es la de siempre. La dosis no se toca: debajo del ajuste de series dice «Hoy, una serie menos por la molestia de la última vez», y con − y + se cambia solo por hoy. La lista de la rutina dice las mismas series. Al anotarla, y también con dos en 28 días, debajo aparece «Cambiar por …» con un ejercicio que trabaja algo de lo mismo sin cargar igual esa articulación, y abre la hoja de cambio ya en él (HU-127); por sentarse y levantarse, el puente de glúteo con banda. Si no lo hay, no se inventa: con dos molestias queda la alternativa que la rutina declara, y en casa solo si no exige más, que de la pared al suelo es el mismo hombro con más peso. Sin ninguna de las dos, no sale. El texto dice lo que hará la app, nunca qué le pasa a nadie.

**Y manda desde ese momento** (HU-107). Antes la pantalla seguía en «La vez pasada 10: hoy 11» con la molestia recién anotada. Ahora ese ejercicio, y los de hoy que cargan la misma zona (la misma regla de «Con molestia: no sumes aún», `sinDolor`), no piden más que la última vez: ni peso, ni repeticiones, ni una variante más difícil, ni los segundos de más del equilibrio. Lo que ya pedía menos se queda, sin subir por eso las repeticiones (bajar de 40 a 37,5 kg y pedir 7 donde salieron 4 también es pedir más), y lo que se había puesto a mano también. En el sitio de la línea de ayuda se lee **«Si te duele, para aquí»** con **«Saltar por hoy»**, también con series hechas y en los de tiempo; corrigiendo una serie, no. Al quitar la molestia vuelve lo de antes. **Parar no es fallar**: ese día no cuenta como estancado, ni como serie que no llegó al mínimo, ni baja la sobrecarga de Progreso; si aun así se superó la marca, esa sí cuenta.

**La nota de hoy** (HU-33). Bajo el ajuste de series, un campo de texto de hasta 120 caracteres para lo de ese día: «molestaba el hombro», «asiento en 4». No es la nota fija de la máquina, que sigue más arriba con su «Editar». Se guarda mientras se escribe, en `rp_session.notes`, y una línea dice en cada momento qué pasará con ella: «Guardada: la verás la próxima vez»; «Aún sin series ni visto: si finalizas así, esta nota no se guarda»; o que no cupo en el teléfono. Al finalizar va en el registro (`rp_logs[id][n].note`) y la próxima vez sale, entre comillas, junto a «La última vez»; la de un ejercicio que solo se marcó como hecho, en su propia línea y con su fecha. No viaja a la IA ni cambia ninguna propuesta: es para quien la escribió.

**Series, repeticiones (o tiempo) y descanso, a mano, en «Editar rutina»** (HU-125, `edDosis`). La regla era «el tiempo no se edita»: el criterio para ponerlo ya estaba tomado. Dejó de sostenerse sola: el entrenador lo cambia, los ejercicios propios lo piden al crearlos, y quien no tiene clave se quedaba sin forma de pasar un press de 4 × 8 a 3 × 12 o de alargar un descanso. Están en la fila abierta, con − y + de 48 px que se pueden mantener pulsados, y se guarda en `rp_doses` lo mismo que guarda el entrenador, con sus mismos topes (1 a 6 series, 1 a 60 repeticiones, 5 a 300 s, descanso de 0 a 300 s; una prueba los compara con `crRango`): solo lo que se aparta de lo que trae la rutina, así que volver con − a lo de antes no deja nada escrito. Las repeticiones mandan en la propuesta (HU-112). **El paso cae en redondo** (15 s de descanso, 5 s de sostén, 1 min de cardio): desde 25 s se va a 30 o a 15. Lo que ya pasaba del tope (ocho series puestas en «Más») no se recorta solo. Debajo, los minutos de la rutina con eso puesto, «Deshacer» (como estaba al abrir la fila) y «Como venía: 4 × 8, descanso 2 min». Van en la fila y no en un aviso: con un aviso por toque se tapaban las filas de al lado. Se cambia lo de siempre: en semana de descarga la fila dice las series enteras y avisa de que hoy se hace la mitad. **A mitad del entreno, en «Más», siguen solo las series**: es lo que responde a cómo te sientes hoy; lo demás se decide con calma. **La excepción la mueve la app, no un control** (HU-41): el equilibrio a una pierna, el único con `progTime` en `EX`, sube solo cuando ya se domina. Los estiramientos, la respiración, las piernas en la pared, el cuello y el cardio no se alargan: más tiempo ahí no es más progreso.

**Un sostén guarda lo que aguantaste** (HU-41). Mientras corre la cuenta, donde estaba «Iniciar» queda «Paré antes»: guarda los segundos de verdad y sigue. Si no se toca, cuenta como aguantado, y el descanso lo dice («Aguanté todo · 30 s»). Bajo el anillo salen lo de hoy y «La última vez: 30 s · 30 s · 22 s», nada si no la hay. Van en `rp_holds` (`{exId:[{date,sec,ok,side?}]}`, 60 por ejercicio), **aparte de `rp_logs`**: sin repeticiones ni peso, ahí contarían como serie, volumen o récord. La pantalla de fin los dice en su propia línea: «Aguantaste 3 veces, 2 hasta el final», o «todas hasta el final»; si ninguna llegó, el tiempo («Aguantaste 3 veces, 37 segundos en total»), que «0 completos» suena a fracaso y parar antes también cuenta. Si se cierra sin ningún ejercicio marcado, los segundos ya están guardados y el final lo dice, en vez de «Nada nuevo que guardar»: «Aguantaste 2 veces, 21 segundos en total, y queda guardado», y por qué no se anota como entreno (HU-103). «Sostén» y «sostenes» son palabras de este documento y del código: en Colombia son ropa interior y **no salen en la app** (HU-98). Repetir uno con la flecha lo sustituye, y descartar la sesión se los lleva. El cardio (la caminadora y la marcha en el sitio) tiene el mismo «Paré antes»: lo da por hecho y sigue, sin anotar los segundos (HU-95). **El equilibrio a una pierna se alarga**: al cerrar la segunda sesión seguida con todas las series y lados aguantados al tiempo de ahora, +5 s, hasta 45 s; de ahí, «ojos cerrados» otra vez con 20 s (`rp_doses[k][id].holdSec` y `nivel`). El paso siguiente se avisa en la pantalla de fin, y con los ojos cerrados el temporizador recuerda tener la mano cerca de la pared. No sale como «ajustado»: no lo cambió la persona. **Y se vuelve atrás con un toque**: con los ojos cerrados, bajo el anillo está «Volver a ojos abiertos», también con la cuenta en marcha. Deja 45 s con los ojos abiertos desde esa misma serie, se deshace en su aviso, y la app no los vuelve a cerrar sola: desde el día siguiente hay un «Probar con ojos cerrados» para quien lo quiera.

**El descanso se alarga con «+30 s»** (HU-128, `masDescanso`), bajo el anillo o, si no hay alto, en su esquina o a su lado: la figura y los pasos de lo que viene no ceden su sitio. Con la máquina ocupada o una serie muy dura solo se podía saltar, y al entrar la serie había que contar de cabeza. Suma a lo que queda y no repinta: la cifra, el anillo, los pitidos, la voz y el aviso de fuera van con la hora nueva; la figura y el foco no se mueven. Va fuera de la barra, que es de una sola acción, para que alargar y saltar no se confundan con el dedo. Es solo esa vez (el de siempre se cambia en «Editar rutina») y llega hasta diez minutos.

**Entre un ejercicio de fuerza y el siguiente también se descansa** (HU-132, `descansoEntre`). Tras la última serie se pasaba en el acto al otro ejercicio, con el reloj parado, y la cuenta de minutos ya suponía ese tiempo. Ahora sale la pantalla de descanso de siempre, con «+30 s» y «Saltar descanso», y dice qué viene y con cuánto se empieza: «Después: Prensa inclinada, **140 kg × 10**», con su dibujo, para ir a cargarlo. Son 90 s si los dos cargan el mismo músculo principal y 45 si no, y nunca más que el descanso propio del que viene. Nada al entrar en el calentamiento, la movilidad o los estiramientos, ni al salir de ellos, ni al acabar la rutina. El que se acaba queda con visto al empezar ese descanso: salir o recargar ahí sigue en el que venía. La flecha corrige su última serie, y si en ese rato se le pide una serie más, pierde el visto y se anuncia esa. El aviso del final dice «Sigue con Prensa inclinada.» en vez de «Vuelve a la serie.». Los 90 y los 45 s son un criterio, no un dato medido.

**Un descanso de 0 s es 0 s.** Vale también para el de antes de empezar un ejercicio, si el suyo es de 0. Lo traen los calentamientos encadenados y lo puede elegir la persona al crear un ejercicio propio: la serie siguiente entra directa, sin pantalla de descanso, y la duración estimada de la rutina no le suma nada. `dose()` ya pone el descanso por defecto cuando nadie lo declara, así que `buildSteps` y `estMinutes` lo usan tal cual, nunca con `||`.

**Los minutos cuentan lo que pasa entre series** (HU-97). Una sola cuenta, `minutosDe`, para todas las pantallas, las versiones cortas y el entrenador. Pasar al ejercicio siguiente es el descanso que hace la guía (`descansoEntre`, la misma función para las dos: HU-132); donde no lo hay, 15 s o, en el gimnasio y con peso, 45. Allí se suman las series de aproximación que la guía enseña (`cuantasAprox`, también la misma regla), sin mirar los kilos; en casa, no. Es un supuesto (`TIEMPO`), no un dato medido. Con HU-97 Empuje pasó de 62 a 70 min, Pierna de 68 a 76 y Tirón de 64 a 73; con HU-132, a 71, 77 y 75, Fuerza A y B de casa de 26 a 28 y Equilibrio de 25 a 26. Una rutina que se dejó en 60 antes puede leerse ahora en 61 o 62: no se toca sola, y «Dejarla en 60 min» la vuelve a ajustar. Las filas siguen fuera, y por eso el entrenador deja libre un 5 % (antes, un 15 %).

**Un ejercicio propio puede decir tres cosas más, todas opcionales** (HU-43). **Otros músculos**: cada uno cuenta media serie en la semana y sale en el mapa como secundario; van plegados, que son diecisiete, y el que pasa a principal sale de la lista. **Video de YouTube**: se pega el enlace que da «Compartir» y solo se guarda el identificador (once caracteres, y `|v` si es un Short); lo que no es de YouTube avisa y no se guarda. Al pintar se vuelve a comprobar, porque el dato también llega de una copia: el enlace pegado no se guarda ni se pinta nunca. **Peso para empezar**, solo si lleva peso. Sin decirlo, la primera vez propone la mancuerna más ligera de «las mancuernas que tienes»; sin lista y creado desde una rutina de casa, el arranque más bajo de esa rutina (o de las de casa, si esa no declara ninguno); y en el gimnasio, por elegir (HU-101). Uno del catálogo que llega a una rutina de casa por un cambio o agregado, o a cualquiera que no sea del gimnasio con objetivo salud, arranca también en ese mínimo; y la variante más difícil (HU-40), no menos de lo que ya se movía en el ejercicio que deja.

Subir o bajar series rehace la lista de pasos entera, así que `reanclar()` te devuelve a la misma serie del mismo ejercicio (o a la última que quede, si la recortaste) y conserva el peso y las reps que ya tenías marcados. No se puede bajar por debajo de lo ya registrado hoy ni por debajo de la serie en curso.

Cada serie anotada queda en una línea bajo los controles: tocar la cifra la corrige en el sitio y la X la borra. **Borrar se deshace, no se confirma** (v36): sale «Serie borrada · Deshacer» siete segundos, y Deshacer la devuelve a su sitio. Es un toque que se repite en cada sesión, a veces con prisa: un `confirm()` en cada uno sería ruido, y sin vuelta atrás un toque fallido se llevaba récords, 1RM e índice de fuerza.

El descanso es pantalla propia: contador y saltar. No hereda la ficha del ejercicio, y ya no lleva ±30 s: para adelantarlo está saltar, y el que se quiere siempre se pone en «Editar rutina» (HU-125).

**Nada de lo que cambia la rutina para el reloj** (HU-107). Con 1:52 de descanso por delante, aplicar «cámbiala por la Smith» saltaba a la serie siguiente y se llevaba el aviso del final. Ahora el descanso sigue con lo que le quedaba, su anillo, su sonido y su notificación, y solo cambia la línea de lo que viene: «Después: Sentadilla en barra guiada, 60 kg × 8». Vale para lo que aplica el entrenador, para «Cambiar ejercicio», «No volver a proponer», series, salto y molestia desde «Más», y para cada «Deshacer». El ejercicio que se dejó a medias no queda marcado como hecho; el que se quedó con las series que ya llevaba, sí. En la serie, lo que se había puesto y «Corrigiendo la serie» se quedan como estaban, y la cuenta de un sostén sigue.

**Entrar no crea la sesión.** `rp_session` nace con lo primero que se registra —una serie, un visto o un temporizador—, así que abrir un ejercicio para mirarlo y salir no deja rastro ni pone la tarjeta de hoy «En curso».

**La duración acaba en lo último que se hizo, no en «Finalizar»** (HU-34, `durReal`): la última serie, o el visto o la cuenta terminada que vinieron después (`lastAt`; mirar, moverse por el guiado, corregir o quitar un visto no cuentan). Se suman 2 minutos para recoger; si se cierra a los 30 minutos o menos, acaba ahora. Un visto a más de hora y media de la última serie es marcar por la noche lo que faltaba: manda la serie. Hecha en dos ratos, el parón de más de hora y media no cuenta (`rp_session.pausas`, opcional: se apunta al hacer lo siguiente). Nunca es negativa ni pasa de 240 minutos, vaya como vaya el reloj del teléfono. La misma cifra sale en la hoja de finalizar, en la pantalla de fin, en el historial y en los minutos de la semana, y una sesión de otro día guarda la suya. Lo dictado al asistente todo de una vez y lo anotado en el calendario no dicen cuánto se entrenó: siguen sin duración.

**El final avisa de lo que falta.** Si al acabar el último paso queda algún ejercicio **sin series ni visto** —por haber empezado a mitad de la lista, por ejemplo—, el guiado no cierra: sale «Te faltan N ejercicios», la lista de cuáles con su dosis y dos botones. **Hacerlos ahora** (el primario) va al primer paso del primero que falta y, al acabar cada uno, salta al siguiente que falte sin volver a pasar por lo hecho. **Terminar así** guarda igual que siempre y la pantalla final dice «Guardada · X de Y ejercicios», con el anillo parado en lo hecho. «Completada» queda para cuando no falta nada; sin pendientes, el final es el de siempre. Salir del aviso sin elegir (con su «Salir» o con el atrás del sistema) deja la sesión abierta, y «Continuar» lleva a lo que falta, no al último paso, que ya está hecho.

**Terminar desde el guiado, y un solo final** (HU-65). El contador de arriba («4/14») es un botón: abre «Lo que queda», con los pendientes (tocar uno lleva a su primera serie) y «Terminar y guardar». Terminar cuesta dos toques desde cualquier paso, también en el descanso o en un sostén. El guiado, «Lo que queda» y la hoja «Finalizar rutina» del detalle acaban en la misma pantalla de fin (`doneScreen`), con el anillo, tres cifras y los récords; su «Volver al inicio» va fijo abajo y lleva a Inicio de verdad: vuelve en la pila hasta Inicio, para que el atrás del teléfono no reabra la rutina ni el guiado. La tercera cifra son los kg movidos («—» si hoy no hubo carga) o, en una rutina sin nada con carga, los minutos; nunca «sin carga». «Descartar sin guardar» va en rojo y pregunta en la misma hoja con botones que dicen lo que pasa: «Descartar entreno» o «Conservar». Por debajo del 60 % de los ejercicios principales, la hoja avisa: «Para que cuente en tu semana, registra al menos N ejercicios más». Al día siguiente, al abrir la app con uno sin cerrar, ya no se puede registrar más: solo guardarlo, dejarlo para luego o descartarlo. Ahí dice lo que pasa: «Se guarda como un entreno a medias: lo hecho queda en tu historial y en tu progreso, aunque no suma en la semana» (HU-103), y si con lo de aquel día ya cuenta, no dice nada. Guardado así, la pantalla de fin lo repite debajo de la cifra que no subió, «A medias: no suma en la semana» (HU-106). El que quedó abierto y se cierra ya en otra semana dice cómo quedó aquella, «Semana pasada: 3 de 3», y que cuenta ahí (HU-137): «Esta semana: 0 de 3» parecía que no había contado.

**Al terminar, con qué se vuelve** (HU-129, `loQueSigue`). Donde decía «25 entrenos en total» dice «La próxima vez: Jalón al pecho 57,5 kg × 8 · Remo sentado en máquina 60 kg × 12». Es `todayTarget` con lo de hoy ya guardado, la misma propuesta que se verá al abrir la rutina: aquí no se calcula nada aparte, y una prueba con historias al azar compara las dos.
- **Qué sale:** lo hecho hoy en esa rutina que cambia, tres como mucho: primero lo que sube de peso o quita ayuda, luego lo que pide más reps, después lo que baja, y el calentamiento al final. En salud, dos, y en palabras: «Sentarse y levantarse, 1 kg y 8 repeticiones», «en cada mano».
- **Cuándo calla:** lo que hoy molesta y la semana de descarga (al volver ya no será eso), y si solo hubo vistos o postura. Ahí queda «Mejor racha: N semanas» o, sin ninguna, ninguna línea. La mejor racha sigue en Inicio, y el total de entrenos, en «Tu historial».
- **Un límite:** si ese ejercicio se hace en otra rutina antes de volver a esta, la propuesta puede cambiar con lo que salga allí (HU-122).
- **No crece:** el texto ocupa de una a tres líneas más, y las ceden la ilustración (10 % del alto, 104 px como mucho) y los márgenes. A 360 px con la letra al 130 %, 940 px donde había 941.

**Compartir la sesión** (HU-32). En la pantalla de fin, bajo las cifras, un botón secundario: el grande sigue siendo «Volver al inicio». Pasa al menú del teléfono un texto plano, sin archivo ni enlace: «Casa — Fuerza A · 28 min · 6 ejercicios · 14 series» y una línea por ejercicio con sus series («hecho» si solo se marcó, «· récord» si lo hubo). Lo que no se sabe no sale, tampoco los minutos de una sesión que no los tiene. Sin menú, el texto se copia y se avisa («Copiado: pégalo donde quieras»); sin portapapeles, sale seleccionado en una hoja. Cerrar el menú sin elegir no dice nada. Compartir solo lee: no guarda ni cambia ningún dato. **Lo lee otra gente: nunca lleva notas ni peso corporal.**

**Cambiar ejercicio, sin salir de la serie** (HU-19). Debajo de lo que se anota en la serie, junto a «Más»; solo sale si la hoja va a tener algo que ofrecer, en casa y en el gimnasio (HU-127). La hoja da los de ese puesto (el original, las alternativas que elegiste y las que trae la rutina), cada uno con su figura, su aparato y «Última vez 45 kg × 10» o «Nuevo para ti». En «Otros parecidos», plegado, hasta cinco con el mismo músculo principal, el mismo conteo y la misma carga (`candidatosCambio`), delante los que hacen lo mismo en otra estación. Si en el gimnasio a la vista no queda ninguno así, la biblioteca va delante (HU-95 y HU-99, «Relevos de la biblioteca»). No propone nada que ya esté en la rutina, ni con dos molestias en 28 días, ni excluido, ni con un aparato que ahí no hay; en gimnasio, tampoco espalda con mancuernas. Vale **solo hoy** si no se dice otra cosa: es una máquina ocupada. A la tercera vez seguida con el mismo, el aviso ofrece «Dejarlo fijo». Cada uno conserva su historial y su peso, y turnarse no cuenta como parón (`seTurna`).

Lo ya registrado no se mueve: las series del original se quedan en el original, la hoja lo dice antes de elegir, y el guiado sigue en la serie 1 del nuevo. La flecha vuelve a esas series solo para corregirlas. «Solo hoy» vive en la sesión y caduca con ella o al cambiar de día. «Siempre» con el ejercicio ya terminado vale desde la próxima vez: hoy no se pide otra vez. Todo o nada: si no cabe en el teléfono, no cambia nada y se avisa.

**Dejar para después: la máquina está ocupada** (HU-22, HU-107). En «Más», junto a «Saltar ejercicio», y no es lo mismo: el ejercicio vuelve solo, **justo después del siguiente que tenga algo por hacer**. Hasta la v54 se iba al último lugar, y aplazar la prensa cinco minutos la dejaba detrás de gemelos y elevaciones, cansado y sin ganas de lo que más importaba ese día. Bajo los botones se lee tras quién vuelve («Si lo dejas, vuelve después de Prensa inclinada») y el aviso lo repite («Vuelve después de Prensa inclinada»); otro toque, cuando vuelve a tocar, lo aplaza uno más. Con dos máquinas ocupadas seguidas no se rebota entre las dos: mientras no se registre nada, el siguiente toque busca uno que no se acabe de dejar, y los dejados esperan juntos detrás de él. En el último que queda no hay botón, y dice por qué: «Es el último que queda: no hay otro para hacer antes». Si ya tenía series, se quedan, y al volver se abre en la primera que falta; en uno de tiempo, que no guarda series, se empieza otra vez. En la lista sale en su sitio de hoy con «aplazado hoy»; si le toca el último, en su propio bloque, «Para el final». Así lo que se ve y lo que se ejecuta siguen siendo el mismo orden, que es lo que protegía mandarlo al final. Irse a otro de más adelante desde «Lo que queda» es lo mismo dicho de otra forma: el elegido pasa delante y el que se deja vuelve en cuanto se acaba. Lo de calentar es la excepción: saltar a la carga no lo pone detrás de ella, porque ahí ya no calienta. Vale solo para esta sesión: la siguiente empieza con el orden del programa.

**Saltar ejercicio es «hoy no lo hago».** El saltado no sale como pendiente en el aviso, pero tampoco cuenta como hecho en el «X de Y». Si ya tenía series, esas series se guardan y sí cuenta. El final lo dice sin reproche: «Completada en 25 min · 2 ejercicios saltados». Saltarlos todos no guarda nada, y el final lo dice («Nada nuevo que guardar»), no «Completada».

### Calendario
Resumen del mes arriba, calendario, y las sesiones del día seleccionado con icono y color de familia. El detalle se despliega **dentro** de la tarjeta de su sesión. La leyenda tiene dos entradas para dos colores, «Postura y cuello · Fuerza» (§2), y «Actividad» cuando hay alguna anotada. Los meses empiezan en mayúscula.
**Tocar un día lleva a su detalle** (HU-69): el título dice el día de la semana («Martes 28 de octubre»; de otro año, también el año) y la página baja sola hasta él, porque a 320×568 queda bajo el mes, tapado por la barra. Solo se mueve al tocar un día, no al abrir ni al cambiar de mes.
**Hoy y los días que vienen dicen qué toca** (HU-96), hasta dentro de 27 días (`SUELTOS`; eran 13, y unas vacaciones de dos semanas que empiezan a la otra no cabían: HU-115), con «Pasar a otro día» y «Descansar toda la semana» si es un entreno y «Volver a mi semana de siempre» si ese día se cambió o la semana es de descanso. Pasarlo es un toque más: el día que lo recibe. Si ese día ya tenía uno, se cambian y la fila lo dice antes («Toca Pierna: se cambian»); si no, el de salida queda en descanso. Es solo esa vez: Inicio, el Calendario y el recordatorio dicen lo mismo, y el plan no se toca. También está en «Otra rutina hoy» («Hoy no puedo: pasarlo a otro día») y en la hoja de un día del riel. No sale si hoy ya se hizo o está a medias. La postura de la mañana no cuenta como haber hecho la de fuerza: ese día aún se puede pasar o recibir un entreno, y la tarjeta de hoy lo sigue ofreciendo. Con «Siguiente de…», mover uno corre los demás: el aviso y la tarjeta del entrenador dicen qué sale de verdad y cuándo.
**La sesión sin cerrar sale en su día** (HU-121, `cursoCal`), con lo mismo que dice Inicio: «En curso · 2 de 13 hechos» y «Continuar», que lleva al mismo sitio. Antes ese día decía «Sin actividad» mientras Inicio decía «En curso». Todavía no es un entreno: el mes no la suma ni pone punto hasta guardarla. Si la olvidaste, dice desde cuándo (HU-34). La que quedó abierta otro día sale en ese día como «Sin cerrar», con «Guardar», que abre su hoja: ahí se guarda o se descarta. Abierta y sin nada hecho no sale, como en Inicio.
**El día que quedó vacío dice qué tocaba** (HU-133, `tocaba`): «Tocaba Empuje», «Si lo hiciste, anótalo aquí.» y **«Lo hice»**, que abre directo la hoja de esa rutina con sus series (`manoAbre`). Hasta «Guardar» no hay nada escrito, y lo guardado queda igual que con «Registrar rutina» y «Añadir series». Si ese día era de descarga, propone lo que pedía entonces y lo dice (`pediaEl`, HU-137): la mitad de series y un 10 % menos. La de postura no lleva series: se registra de un toque, con su «Deshacer». No se dice que faltó, ni se cuenta: puede que se hiciera. «Registrar rutina» sigue encima para anotar otra, y su hoja empieza por la que tocaba.

**Solo se afirma lo que se sabe.** `rp_plan` es el de ahora y no decía desde cuándo, así que se apunta cada cambio en `rp_planes`; de los días de antes de tenerlo no se dice nada y queda «Sin actividad este día.». Tampoco se dice de hoy, de lo que viene, de un descanso (también el de unas vacaciones o el de esa fecha sola), de antes del primer entreno, de un día con una sesión sin cerrar, ni de hace más de cuatro semanas, que es lo que guarda `rp_semana`. Con «Siguiente de Gimnasio» se dice la que iba ese día, con lo hecho hasta entonces (`rotaCtx`).

La cabecera del día lleva **Registrar rutina**: elige el día y añade a mano una sesión que hiciste y nunca quedó anotada. Solo aparece en días pasados o en hoy. Debajo, un día vacío en el que no consta que tocara nada dice «Sin actividad este día.» y nada más (HU-115): el párrafo que seguía explicaba los dos botones que tiene encima; y si hoy ya lleva la tarjeta de lo que toca, ni eso. Lo añadido a mano se marca como tal y se puede quitar; la racha se recuenta desde el historial, que es la única fuente de qué días hubo. Al añadirla sale «Registrada · Deshacer» cinco segundos (HU-67). **Si es de fuerza y no tiene series, su tarjeta lleva «Añadir series»** (HU-121, `manoAbre`), con clave o sin ella.

**Y si ya tiene series, el mismo botón la completa** (HU-128, `manoSuma`): faltaba la 4.ª, o un ejercicio que se olvidó apuntar, y solo se podía corregir lo que había. Es la misma hoja: lo que ya estaba sale escrito, sin campos, y no se toca (para eso está «Corregir»); lo demás de la rutina sale sin apuntar y nada se da por hecho. Va a **esa** sesión, con su hora, no a otra encima, y queda igual que si se hubiera apuntado entera: ejercicios, series, kilos, récords, si cuenta en la semana y lo que se propone después (se compara con historiales al azar). Por eso se guarda de un ejercicio en uno: `entRehaz` mueve la cuenta con lo que cambió de cada uno, y con todos ya en el registro contaría de más. Hoy no sale: se sigue desde la rutina y cuenta junto. Tampoco en las de antes de los sellos, donde no se sabe qué series son suyas.
Abre los ejercicios de esa rutina con **lo de la última vez ya puesto** (la última antes de ese día, mejor en esa rutina), cada uno plegado con sus series en una línea: si fue igual, es un toque en «Guardar 9 ejercicios». Al abrir uno se corrige con las mismas filas que «Corregir», se le añade una serie o se dice «No lo hice». Un sostén no lleva cifras y se marca.
- **De lo que nunca se anotó no se da nada por hecho**: sale en gris, «Toca para poner sus series», y no se guarda si no se toca. Si falta un peso, se dice en cuál y se abre ahí; ninguno se inventa.
- **El calentamiento no sale**: no cuenta y nadie recuerda cuánto fue. Tampoco se pregunta «cuántas más podías», que días después es adivinar.
- **Se guarda por el camino de `registrar_sesion`** (`entGuarda`): la sesión queda con su fecha y sin hora, las series en su sitio y no al final, los récords contra lo de antes. Las propuestas salen idénticas a las de contárselo al entrenador. Como ya contaba en la semana, sigue contando aunque se ponga un solo ejercicio; si era «solo una parte», lo sigue siendo. Se deshace en el aviso.
- Con el entrenador disponible, la hoja termina en «Mejor se lo cuento al entrenador» (HU-95): abre la charla con la frase empezada («Registra las series de Pierna del jueves 17 de diciembre: ») y el cursor al final, sin pisar lo que estuviera a medio escribir. Antes era el único botón de la tarjeta y sin clave no había salida; dos botones casi iguales en una fila se confundían.
- No sale si esa misma rutina está en curso ese día: ahí se sigue.

La nota de cada ejercicio (HU-33) sale bajo sus series, y «Corregir» la cambia o la borra. Borrar todas las series borra el registro entero con su nota: la hoja lo dice antes. Un ejercicio solo marcado como hecho no tiene «Corregir», salvo que lleve nota.
A su lado, **Registrar actividad** (HU-26) anota lo hecho fuera de la app: caminar, bici, natación, baile, yoga u otra, sus minutos (de 5 a 300) y si costaba hablar, que es lo que la hace intensa. Lleva su propio punto y su tarjeta, «Fuera de la app», con «Quitar», que pregunta. **Una actividad no es un entreno**: el mes la cuenta aparte y no suma a la meta de la semana, la racha, la adherencia, las series ni los récords. Sin ninguna anotada, el Calendario es el de siempre.

### Progreso
**Tres vistas, cada una con una pregunta** (HU-81): **Resumen**, si vas bien y qué hacer ahora; **Ejercicios**, cómo va cada uno; **Cuerpo**, peso, medidas y fotos, con registrar lo primero. El selector (`#progVistas`, pestañas con flechas del teclado) recuerda la última en `rp_prefs.progVista`. Solo se pinta la que se ve, y ninguna pasa de dos pantallas a 390 × 844. Lo que explica o se mira poco va en un plegado (`plega`, `filaPlega`): su fila ya da la cifra, y al repintar sigue como estaba. `irA("progress", id)` abre la vista y el plegado de ese bloque sin cambiar la recordada: un bloque nuevo fuera de Resumen se apunta en `PROG_DONDE`.

**Qué hacer ahora enseña dos cosas como mucho**, la más importante primero, y el resto en «Ver más (N)»: la propuesta del entrenador que espera respuesta, un ejercicio estancado, el punto débil si hay algo que sumar, y la revisión si solo se ofrece. Al tocar una, nada cambia de sitio bajo el dedo; lo resuelto baja la próxima vez que se entra. Delante de todo, las rutinas que casi siempre quedan a medias (HU-129).

**Lo primero es terminar** (HU-129, `casiAMedias`). A quien dejaba Tirón y Pierna a medias todas las semanas, Progreso le hablaba de la contractora de pecho; y a quien no terminaba ninguna de casa, de nada. Ahora eso va primero: «Casi siempre quedan a medias · Tirón y Pierna. ¿Las dejamos en 60 min?», con un botón por rutina (tres como mucho: las que menos se terminan) que abre «Más corta» (`openCorta`, HU-120: dice qué sale antes de cambiar nada) y «Ahora no».
- **Cuándo sale.** Por rutina, 4 de sus últimas 5 veces; o, si entre todas son 5 de las 6 últimas, las que más quedan así y se han hecho más de una vez (de una recién puesta decía «1 de las últimas 1 veces»). «A medias» es lo que dice la semana (`media`), no otra cuenta. Simulado medio año a tres por semana: quien se queda a medias una de cada diez veces lo vería en el 3 % de los casos, quien no termina nunca, a los cinco entrenos, y quien solo falla en una rutina, a las cuatro semanas. Con 3 de 4 le salía al 16 % de los primeros.
- **Qué no cuenta:** los días con molestia, la semana de descarga, lo de hace más de ocho semanas, una rutina que ya no está en el plan, y lo hecho cuando tenía más ejercicios o más series que ahora. Por eso, recién acortada, empieza de cero y no se le insiste.
- **La que ya dura menos de 60 min** (las de casa, unos 25) no se deja en 60: «Quita lo que casi nunca haces: con lo demás, tu semana cuenta», y el botón abre «Editar rutina».
- **Un no es un no.** «Ahora no», o «Dejarla así» en la propuesta, la calla ocho semanas; se deshace en el aviso. Cerrar la hoja sin más no: solo se miró, y mirar no guarda nada (HU-109). Va por rutina en `rp_prefs.mediasNo`, `{rutina: fecha}`, con su limpieza y en la copia de siempre.
- **Lo que ocupa.** Va con el formato de «Estancado» (rótulo, nombre, porqué y salidas), y «Ahora no», sin caja, cabe en la fila de los otros dos: a 390 × 844 Progreso pasa de 1425 a 1557 px, y con la letra ancha de la prueba sigue bajo las dos pantallas.

**Con cuatro estancados o más, una sola cosa que hacer** (HU-113, `EST_VARIOS`). Doce filas con tres botones cada una mandan a lo que menos ayuda: cuando se frenan tantos a la vez no suele ser cosa de cada ejercicio. Van juntos («13 ejercicios a la vez»), con lo más útil en una frase, por este orden: la descarga si ya está en marcha; completar el plan si hace menos del 80 % (la misma cuenta que la revisión semanal, `planCorto`); una semana de descarga con su botón, en masa y si no acabó otra en 28 días; y, si no, dormir, comer y probar una salida en uno o dos (en salud, descansar y seguir sin forzar). La lista queda plegada en «Ver los N», con sus salidas de siempre. El que ya prueba una salida no suma para llegar a cuatro. El entrenador recibe la misma frase (`variosFrenados`).

**Empieza por lo que importa a cada objetivo** (HU-68). El orden sale de una tabla, `PROG_ORDEN`, por objetivo, vista y columna, y cada bloque es una función de `PROG_BLOQUES` que recibe lo leído una vez y devuelve su HTML (o nada). En **masa**, Resumen abre con el índice de fuerza y Ejercicios con la sobrecarga y los récords. En **salud** manda la constancia: Resumen abre con la semana, y el índice de fuerza es la última fila, plegada; Ejercicios empieza por la lista. El hero oscuro es siempre el primer bloque de Resumen y solo hay uno (§2).

**Un entreno también cuenta por el trabajo hecho** (HU-121, `trabajo`). Tirón con 7 de 12 ejercicios, 24 series y 55 minutos decía «A medias: no suma en la semana»: el 60 % contaba ejercicios, y siete en 24 series es justo lo que la guía del entrenador pide para una hora (7–8 ejercicios, 22–25 series). «A medias» sigue existiendo por lo mismo de siempre: que abrir la rutina y hacer dos ejercicios no cumpla la semana, y que «Siguiente de…» repita lo que se dejó. Ahora un entreno suma con una de dos:
- **el 60 % de los ejercicios principales**, como antes, o **el 60 % de las series que tocaban ese día** en ellos. Es la misma regla con otra medida, y se dice así: «desde el 60 % de sus ejercicios o de sus series».
- **y nunca hacen falta más de 22** (`SERIES_ENTRENO`), las de una hora. En las rutinas que trae la app el 60 % son 14 o 15 y el tope no se nota; en la que creció a 37 series pedía 23, y cuantos más ejercicios se agregan más costaba sumar lo mismo.
- **En casa** casi todo va a dos series, así que las dos medidas dan casi igual: en Fuerza A y B cuentan ya los cinco primeros de nueve (10 de 16 series), y los cuatro que quedan llevan 6 entre todos. Los sostenes no se anotan como series: lo marcado vale las que le tocaban.
- **Con «¿Menos tiempo?» o adaptada, la medida es la versión de ese día**: 4 de los 7 ejercicios de Tirón a 45 min son 13 de 19 series, más que la versión de 30 min entera, y no sumaba. «Dejar para después» no cambia la cuenta: lo pospuesto sigue siendo de la rutina. **El calentamiento no suma** en ninguna de las dos (HU-65).
- **Nada que ya contaba deja de contar**: es otra puerta, no otra vara. «Solo una parte», si lo dijo la persona, se respeta tenga las series que tenga. Dos ratos del mismo día suman sus series igual que sus ejercicios, y son un entreno.
- **Lo que falta se dice por el camino más corto** (`faltaCorta`), antes de guardar y en Inicio: «registra al menos 3 ejercicios más» o, si son menos, «2 series más». Los ejercicios son los justos: con esos, aunque sean los que menos series llevan, ya cuenta.
- **Los entrenos de antes se leen con la regla nueva**, sin reescribir nada. No guardaron cuántas series tocaban, así que para ellos cuentan las 22, y ahí van también las de calentar (tres como mucho). Se decidió así porque el fallo está en el historial de quien lo sufrió, y porque solo puede sumar: una semana o una racha pueden subir, nunca bajar. Si el último de fuerza era uno de esos, «Siguiente de…» pasa a la que sigue en vez de repetirlo.
- Los nuevos guardan `serBase` y `serBaseDone` en `rp_history`, junto a `exBase` y `exBaseDone`: las que tocaban ese día y las hechas. Van en la copia, `LIMPIA` los quita si no son números y, sin ellos, valen las 22. Corregir las series con el entrenador rehace las hechas, no las que tocaban.

**Lo que quedó a medias se puede contar como completo** (HU-110, `calCuenta`). Quien terminó y no apuntó todo no tenía cómo decirlo sin el entrenador. En el Calendario, el entreno de fuerza que no suma lo dice («A medias: no suma en la semana») y lleva «Contarlo como completo»; no pide confirmar, porque se deshace en el aviso y, después, con «Volver a medias» en el mismo sitio. Escribe `completa` (HU-106), que ya mandaba sobre la regla, y `eraParte`: si antes se había dicho que fue solo una parte, para volver justo a eso. Sin él, lo anotado con el entrenador sin detalle, o con casi todo hecho, se quedaba contado y sin botón: la semana, la racha, Constancia, la rotación y el entrenador lo leen de ahí, y las series y los ejercicios hechos no cambian. No sale en la postura, que no es de la semana, ni en dos ratos que juntos ya suman.

**Cuántos, de fuerza y a medias, en una frase** (HU-125, `cuentaEntrenos`, en el Calendario y en «Tu historial»): «13 entrenos, 9 de fuerza · 6 quedaron a medias», y «9 entrenos de fuerza» si lo son todos. «13 entrenos · 9 de fuerza, 6 a medias» se leía como una suma que no daba.

**Constancia cuenta como Inicio**: un entreno de fuerza a medias no suma en «N de 12 entrenos», igual que no suma para la meta de la semana (dos mitades del mismo día sí). El mapa lo pinta, porque ese día se entrenó. **Cada cuenta dice al lado cuántos quedaron a medias** (HU-103, `mediasDe`): «0 de 12 entrenos» arriba y «9 sesiones» abajo parecían un error de la app. Va sin abrir nada en Constancia («Últimos 28 días · 9 a medias»), en la semana de salud y en el mes («3 a medias · +3 que en septiembre»), y detrás de los de fuerza en «Tu historial» y en Calendario («9 entrenos · 9 de fuerza, 4 a medias»). Si en el mes hubo también postura, la fila dice cuántos fueron de fuerza, que son los que cuenta Constancia. El porqué va al abrir, una vez y sin regañar: primero que lo hecho queda, después la regla («Para la semana cuenta un entreno desde el 60 % de sus ejercicios o de sus series»). Sin ninguno a medias no se nombra. Lo que se compara con el mes anterior va bajo el total, «9 entrenos» y debajo «−1 que en noviembre»: pegado a los de fuerza se leía que bajó la fuerza (HU-137).

**La semana, en salud**: «Esta semana: 2 de 3 entrenos · 95 de 150 minutos». Los entrenos y la meta son las de Inicio (`weekStats`); los minutos, los de todos los entrenos desde el lunes (`dur`), también los de postura, más los de las actividades anotadas, contra los 150 de actividad moderada que recomienda la OMS. Un minuto de actividad intensa cuenta por dos, y si hay actividades la tarjeta dice cuántos minutos son suyos; si no hay, dónde se anotan. La suma se hace en un solo sitio, `minutosSemana`. En **masa** esa misma cifra sale en Constancia («Actividad: 135 de 150 min esta semana»), y solo si hay actividades anotadas; en salud no se repite abajo. En el mapa de 12 semanas, un día con solo actividad va en turquesa; si también hubo rutina, manda la rutina. Lo que a simple vista no cuadraría se dice: cuántos quedaron a medias, que los minutos suman siempre (solo si alguno de esos tiene duración), que los de postura y cuello suman minutos y la meta cuenta los de fuerza, y cuántos no tienen duración (anotados a mano, dictados de una vez u olvidados abiertos antes de la v42).

**Fotos de progreso, para quien las quiera** (HU-52). Sin ninguna, bajo Medidas solo hay un botón, «Añadir foto»: ni título, ni explicación, ni aviso en otra pantalla. La hoja pide la pose —Frente, Perfil o Espalda— y el teléfono ofrece cámara o galería. Con fotos, la tarjeta dice cuántas hay de cada pose y la fecha de la última, **nunca las enseña**: Progreso se abre en el gimnasio, con gente al lado. «Ver y comparar» pone una fecha sobre otra, la más antigua a la izquierda, y se desliza con el dedo o con la barra; solo ofrece fechas de la misma pose.

**Cada término técnico lleva una frase** de 12 palabras o menos bajo su título (`PROG_EXPLICA`): índice de fuerza, «Subidas de la semana» (por dentro, la sobrecarga) y estancado. En pantalla nunca se dice «radar», ni desde HU-125 «sobrecarga» ni «1RM»: el 1RM estimado es «Fuerza estimada», con su frase («lo que podrías levantar una sola vez»), y el veredicto no manda a mirar algo que no se ve.

**El índice de fuerza, por zonas** (HU-39). Bajo el número grande, tres cifras pequeñas, «Empuje 172 · Tirón 142 · Pierna 165», cada una con su cambio en 4 semanas. Es el mismo cálculo (`strengthIdx` con una zona de `FUERZA_ZONAS`) solo con los ejercicios cuyo **músculo principal** es de esa zona; el hombro lateral cuenta en empuje, y una línea lo dice. Una zona con menos de dos ejercicios (`FUERZA_MIN_EJ`) sale «—», y si ninguna llega no sale ninguna: es lo normal en Casa. El veredicto nombra la zona rezagada («La pierna va por detrás de la media, hoy y hace 4 semanas») solo si está 8 puntos o más por debajo (`FUERZA_DETRAS`) **las dos veces**: una mala semana no la señala. Los 8 puntos son una decisión de diseño, no el dato de un estudio.

**El índice toma la mejor de las tres últimas sesiones de cada ejercicio, y no alarma por un mal día** (HU-113, `fuerzaDe`). Con solo la última caía cada vez que la app mandaba subir de peso y volver al mínimo del rango, y decía «Tu fuerza baja» a quien le estaba haciendo caso. Ahora «En varios ejercicios haces algo menos que hace un mes: cuida el sueño, la comida y el descanso» solo sale si, además de bajar el índice, pasa en dos ejercicios o más y en uno de cada tres de los que se comparan, en sus tres últimas sesiones, sin haber subido de peso y sin volver de un parón (`bajaEnVarios`), y si la semana no es de las muy buenas de Sobrecarga. Si baja el índice pero no se cumple: «Algo menos que hace un mes, pero aún no es una tendencia: sigue con tu plan». En una simulación con días mejores y peores, a quien mejora se lo dice como mucho el 2 % de las semanas (antes, hasta el 10 %) y a quien pierde un 1 % por semana, a las 5 a 7 semanas (antes, a las 3 o 4). Levantar un poco menos dejando más en reserva es lo que se pide al límite (HU-116): si las series que se comparan la traen, cuenta también lo que sobraba.

**Los récords son los de verdad**: la lista y la cifra del mes cuentan solo los de nivel 2 (`prReales`, §12), **y uno por ejercicio** (`porEjercicio`, HU-103). «32 récords en 30 días» no decía nada: quien sube cada semana supera su marca varias veces en cada ejercicio, y a veces dos en un día. Ahora dice «11 de 14 ejercicios con récord en 30 días», cuántos mejoraron de los que se hicieron, y cada fila es el récord de ahora de ese ejercicio. El mes y la semana pasada cuentan igual. Los anteriores están en su ficha, en la curva. **Un vacío va en su tarjeta** (`tarjetaVacia`), con una frase y, solo el primero de la vista, un botón que lleva a llenarlo (HU-103: dos «Empezar la de hoy» iban al mismo sitio): la rutina de fuerza que toca («Empezar la de hoy», o «Empezar Pierna» si hoy es descanso, toca postura o ya se hizo) o «Poner tu semana». «Tu historial» y «Postura y cuello» no salen en cero. Las cifras para leer van con `fmtC` (coma decimal); los campos siguen con `fmtW`, porque un `input` numérico solo entiende el punto. El pesaje se acepta entre 30 y 250 kg.

**Cada ejercicio hecho tiene su ficha** (HU-30). «Tus ejercicios hechos» los lista del más reciente al más antiguo: su última marca (la mejor serie de la última sesión), la mini curva (`spark`), el cambio en 8 semanas y cuándo fue. Salen 6 y «Ver los N» enseña el resto ahí mismo; con más de 6 se buscan por nombre o por zona, y buscando salen todos. De «Récords recientes», tres y el resto plegado. Tocar una fila, también en «Récords recientes» y en «Estancado», abre la ficha en la hoja `#planov`: las cifras, la curva de siempre (`exChart`), el mejor peso por cada número de repeticiones **registrado** (nada estimado), hasta 10 sesiones, la nota fija y las molestias de 28 días. En **masa** van primero el peso máximo y el 1RM, siempre llamado «estimado», en ámbar porque son récords (§2); en **salud**, primero las veces, y el 1RM al final, sin destacar. Lo que solo se marca con el visto dice «N veces», sin curva; un calentamiento (`warmIds`) no lleva récords ni tabla. **Solo lee**: no cambia ni excluye nada, y el consejo de «Estancado» dice dónde se cambia un ejercicio.

**Las curvas tienen periodo** (HU-48): «3 m», «1 año» o «Todo», el mismo para la ficha, el guiado y el peso corporal, en `rp_prefs.chartRange`; sin elegir, 3 m. Una fecha de otro año lleva el año («22/12/25»). El cambio que acompaña a la curva es el de lo que se ve; el récord, el de siempre. Lo de fuera del periodo no se borra: si no hay nada dentro, la tarjeta lo dice y remite a uno más largo. Con más de 60 puntos sale uno por semana, el más alto, y lo dice al pie. La del peso es la media de 7 días de cada pesaje.

**El punto débil dice de quién es la falta y qué hacer** (HU-36). Bajo «Tu punto débil: Hombro lateral, 4,5 de 12 series/semana» se mira lo que pone el plan (`plannedSets`, con el mismo reparto por músculo que `muscleSets`). Si llega al objetivo, no hay nada que sumar y se dice qué falta: cuatro semanas completas (se empezó hace menos), que acabe esta (las cuatro de antes sí llegaban), sesiones, si de verdad faltan, o que se hicieron cortas o adaptadas. Si no llega, un botón: «Sumar 1 serie a Elevaciones laterales en Empuje», como mucho dos sobre las del programa. En salud no se suben series: se agrega un opcional de la rutina. Se deshace en el aviso, o con «Volver a las sugeridas». Con botón va en «Qué hacer ahora»; sin él, al pie de Series por músculo. **Primero se completa, después se suma** (HU-103, `sinCompletar`): a quien hace menos del 80 % de lo que su plan ya pone para ese músculo no se le ofrece más, ni aquí ni en las filas de abajo («Con tu plan completo haces 9,5»), y se le dice que completarlo es lo que más le acerca. Es el corte con el que el entrenador deja de proponer más días (`PLAN_HECHO`), sobre la media de las semanas enteras de las cuatro anteriores, desde que empezó y sin las de descarga; con menos de dos no se juzga, porque una semana floja no es una costumbre. De paso frena al que acaba de sumar: hasta que lo haga, no se le pide otra. **Si a un músculo le toca sumar lo decide un solo sitio, `planMus`** (HU-105): lo leen las filas, el punto débil, la revisión de la semana y el entrenador, que antes podían pedir lo contrario en la misma pantalla. La molestia manda sobre todo esto. En salud el pie no sale (HU-100): lo dice su fila, una vez, y en ninguna parte se lee «no llega al objetivo».

El radar de estancamiento respeta el objetivo: en salud mantener es un logro, así que no marca lo que se mantiene en el tope del rango o por encima, y solo marca si las tres últimas sesiones **bajan** del mejor (más de un 0,5 %), no si se quedan igual. En masa marca tres sesiones sin superarlo **y sin avanzar de otra manera** (HU-113, abajo). Los dos criterios salen de `REGLAS` (§8, Modo guiado). En los dos objetivos la ventana del mejor empieza **tras la última vuelta de un parón** (un hueco de más de `paronDias` entre dos sesiones) **o de la bajada tras dos sesiones por debajo del mínimo** (o de un cambio de banda, HU-40): el peso de antes no es el que batir cuando la app acaba de proponer bajarlo, y con menos de cuatro sesiones desde la vuelta no marca. Una bajada por cuenta propia, que no viene de un parón ni de dos fallos, no corta. Las sesiones de una **semana de descarga** (HU-44) no entran en la cuenta, ni para marcar ni para cortar. Si tras los dos fallos la app no pudo bajar el peso (la más ligera, una bajada de más del 25 % o sin carga) y se siguió con el mismo, también corta. Y no marca lo que sigue a la app cuando ella misma propone mantener: lo sin carga en su techo (tope+2, o lo marcado `sinPasarTope`) y aquello para lo que `todayTarget` dice hoy mantener, hacerlo más difícil, no forzar por molestia o volver suave de un parón (`appMantiene`). Su consejo habla de peso solo a las filas de peso; a las de reps, de una variante más fácil.

**Seguir a la app no es estancarse** (HU-113). La progresión doble pide llenar el rango, subir de peso y volver al mínimo: 24 kg × 12 y luego 26,5 × 6. Justo ahí el 1RM estimado baja, y mientras se llenan las demás series la mejor pasa semanas igual, así que mirar solo la mejor serie marcaba a quien progresaba. Las tres últimas sesiones avanzan (`avanzaE`) si alguna subió de peso con las reps del mínimo, o si de media mueven más que las de antes contando todas las series; en salud basta con que la media no baje. Un día entero por debajo del mínimo no sube la media, y una serie de más o de menos no cuenta. Medido con gente simulada que hace exactamente lo que pide `todayTarget`, con un 2 % de variación de un día a otro (semanas marcado, a una y a dos sesiones por semana):

| Lo que le pasa de verdad | Antes | Ahora |
|---|---|---|
| Mejora un 1 % por semana | 24 % · 43 % | 1 % · 1 % |
| Mejora un 0,5 % por semana | 47 % · 67 % | 8 % · 9 % |
| Mejora un 0,25 % por semana | 67 % · 84 % | 25 % · 26 % |
| Se frena | lo marca a las 2 semanas | a las 7 · 6 semanas (9 de cada 10, a las 13 · 9) |
| Pierde un 0,5 % por semana | a las 3 · 2 semanas | a las 5 · 4 semanas |

Tarda más en avisar y es a propósito: antes de seis semanas, un freno de verdad y una mala racha no se distinguen con estos datos, y el aviso de las dos semanas acertaba porque marcaba a casi todos. **Tras «Bajar 10 %»**, pasadas las cuatro semanas de prueba, se compara con lo hecho desde la bajada si hay cuatro sesiones: quien vuelve a subir no «sigue estancado» por no llegar aún a lo de antes.

**Ni lo es repetir porque la app lo pide** (HU-116, `ganaReserva`). Al límite se repite, o se hace una menos, y la mejor serie se queda quieta o baja un punto: sin más, quien mejoraba un 0,5 % por semana y apuraba cada serie salía estancado cinco veces más a menudo, y «En varios ejercicios haces algo menos» le salía un 6 % de las semanas (antes, ninguna). Lo que avanza ahí es lo que sobra: 30 kg × 9 al fallo y luego 30 × 8 dejando dos es ir a más. Las tres últimas sesiones se comparan con las de antes contando lo hecho más la reserva, en las series que la traen en todas. Medido otra vez, sale como antes de HU-116, y a quien se frena lo sigue cazando igual. Solo en masa, que es donde se frena así.

**Ni lo es un día ligero** (HU-122, `sinFlojas`). Lo que mira cuánta fuerza hay (la sobrecarga, el radar, el índice, la revisión del entrenador, el cambio en 8 semanas y la cifra de la curva) se salta la sesión de otra rutina que fue floja al lado de la última que no lo fue: menos kilos, o por debajo del mínimo, con el mismo rango y a no más de un parón. Con 60 kg en Tirón y 55 en Empuje, Progreso decía «↓ −8,3 %» y «estancado» sin que nada fuera mal; con un día un 10 a 20 % más ligero salía estancado del 25 al 72 % de las veces, y ahora del 16 al 17 %, lo mismo que haciéndolo en una sola rutina. **Lo de verdad se sigue viendo**: quien baja en las dos sale estancado más que antes (56 % frente a 45 %), y si la rutina pesada se deja, a las tres semanas (dos en salud) cuenta la otra. En la lista, la última marca es la que fue y lo explica: «55 kg × 10 · día ligero · +2,5 kg en 8 semanas»; y ese cambio tampoco compara lo hecho con otras repeticiones en otra rutina. La curva de la ficha pinta todas las sesiones y avisa, «El cambio no cuenta los días ligeros.»; la mini curva, que no lleva cifras, se salta esos días. «Bajar 10 %» se calcula sobre la sesión estancada, no sobre el día ligero de después; y a la rutina que ya va con menos que eso no la sube: sigue con lo suyo.

**Cada fila de «Estancado» aplica su salida con un toque** (HU-45): «Bajar 10 %» (solo con peso, y si hay uno que no quite más de un cuarto), «Una serie más» (tres semanas) y «Cambiar», que abre la hoja de siempre con una sola pregunta, «Siempre en Empuje», y sin ninguno de los que las rutinas de Gimnasio no llevan. Todas se deshacen. Elegida una, la fila la dice con su fecha («Bajaste el 14/10: la próxima vez, 45 kg») y no ofrece otra hasta las 4 semanas: si entonces sigue en el radar, avisa y vuelve a ofrecer.

**Series por músculo dice cuántos cumplen y enseña los tres más cortos** (HU-81), junto al cuerpo coloreado (`cuerpoCalor`); los demás, en «Ver los N músculos, por semanas». **Ahí se mira también hacia atrás** (HU-46): las flechas llevan hasta 11 semanas atrás («semana del 6 oct»); en los extremos se quedan apagadas, sin moverse de sitio. Las filas y su orden son los de esta semana en todas, para comparar sin buscar. El color de cada barra es la media de esa semana y las tres de antes: cobalto si llega al objetivo y neutro (`--ctl-line`) si no; lo largo que es ya dice cuánto falta, y un rojo por no llegar regañaría; «Tu punto débil» habla siempre de hoy. Tocar un músculo abre sus 12 semanas ahí mismo, con la línea del objetivo y «Media 6,8 · objetivo 16 · 3 de 12 semanas cumplidas». La semana en curso y las que no tienen series cuentan: es la media de lo que se ve dibujado. La semana y las curvas abiertas viven en memoria y no se guardan. En el resumen del mes, «Bajo objetivo este mes: Isquios (6/sem)» lista los que no llegan, el más corto primero, desde el día 7 y si hubo alguna serie de fuerza; en salud no sale, ni al abrir un músculo la cuenta de semanas cumplidas.

**Que falten sesiones no es lo mismo que un plan que no llega** (HU-97). Bajo cada una de esas barras, una línea: «Con tu plan completo llegas» o, si ni haciéndolo entero (`plannedSets`) se alcanza la meta, «+ Tu plan da 4 · Completar», y la fila entera es el botón. Con una molestia anotada en ese músculo, aunque fuera con otro ejercicio, la fila dice «Con molestia: no sumes aún» y nada propone sumarle, tampoco «Tu punto débil». Y al revés: lo que carga de paso una zona con molestia (`sinDolor`) no se ofrece para sumar series por ningún camino, ni al completar otro músculo, ni en un estancado, ni en el guiado, ni en la revisión de la semana, ni por el entrenador (`dosis`): a mano, sí. Los demás a los que el plan no llega, también los que ni toca, salen en una línea al pie del plegado. El toque abre la hoja de «Agregar ejercicio», sin salir de Progreso, con solo lo que trabaja ese músculo de lleno y su material (`paraMus`, `bibMus`), y ya con rutina: la de su plan que más lo trabaja si ese día aún le caben series, si no la de su zona (`rutinaPara`). Ganando músculo, lo primero es «Sumar 1 serie a…». La persona elige, y el aviso trae «Deshacer». **No se ofrece** en la semana de descarga ni si hay una molestia anotada en ese músculo; lo que no hace y lo que carga una zona con molestia no salen. Nada cambia solo: ni las rutinas de fábrica ni las guardadas.

**Solo suma lo que es de fuerza** (v52). Un ejercicio agregado de estirar, movilidad, equilibrio o cardio (`SIN_SERIES`, por su `pat`) enseña su músculo en el mapa pero no reparte series: diez estiramientos de isquios no son diez series de isquios. Los de la app ya eran así.

**La meta orienta, no examina.** Al pie de las barras, donde se explica la marca: «La meta busca el máximo: desde unas 4 series ya se nota» o, en salud, «No hace falta llegar a todas, y pasarte también suma». No se habla de déficit ni de mínimos.

**En salud, quien cumple su plan cumple las metas** (HU-100, `MUSCGOAL_SALUD`). El plan de Casa hecho entero llegaba a 3 de 13: la app suspendía lo que ella misma puso. Ahora la meta es desde donde ya rinde: 4 series por semana en pecho, espalda, cuádriceps y glúteo, 3 en isquios y 2 en hombros, bíceps y tríceps, que es lo que esas mismas series les dejan. Gemelo, aductores y trapecio no tienen meta (`0`): lo que se haga se ve, sin marca ni cifra que alcanzar. Una prueba comprueba que el plan de fábrica las cumple todas. La semana de hoy, a medias, no resta: si las cuatro anteriores dan más, valen esas. **Quien quiera más** lo tiene en el plegado, «Si quieres más, toca uno para agregarlo a tu plan», y al abrir cualquier músculo, «Agregar otro ejercicio»; nunca donde hay una molestia ni en descarga. En masa no cambia nada.
Fuentes: con 4 series semanales por grupo ya se gana fuerza y músculo (Iversen 2021, *Sports Med*), y pocas series dan casi la misma fuerza que muchas (Ralston 2017, *Sports Med* 47:2585); en mayores el volumen bajo ya mejora función y masa, y para más fuerza ayuda subirlo (*Sports Med* 2025;55:167-192), por eso se puede pedir más.

Se pinta con **una sola lectura de `rp_logs`**: `renderProgress` lo lee y se lo pasa a cada análisis (`strengthIdx`, `strengthSpark`, `overloadIndex`, `stalled`, `prFeed`, `muscleSets`, `monthSummary`), que solo lo leen, nunca lo modifican. Un bloque nuevo recibe ese `logs`; no llama a `loadLogs()`. Sin el argumento, cada análisis lo lee él mismo, igual que `exChart`.

**Sobrecarga y Estancado miden cada sesión en lo que progresa** (`perfE`): en 1RM estimado si alguna serie lleva peso, en repeticiones si ninguna lo lleva, con el mismo guardarrail en las dos (una serie por debajo del mínimo del rango no cuenta). **Mejorar es lo mismo en todas partes** (HU-113, `mejoraA`): superar la mejor serie, subir de peso dentro del rango o mover más entre todas las series. Con esa regla leen «Progresaste en X de Y», la revisión semanal («sube», «baja», «igual») y el radar, y el entrenador recibe la misma lista. Lo que está estancado no cuenta como progreso aunque hoy supere un mal día, y su fila lo dice («estancado: sin pasar tu mejor marca»; en «Tus ejercicios hechos», «+2,5 kg en 8 semanas · estancado»); el que prueba una salida del radar sí cuenta, porque parte de menos a propósito. Una prueba recorre 252 historiales y falla si alguno sale en las dos listas. Una medida nunca se compara con la otra: si una sesión lleva peso y la otra no, esa comparación no cuenta, ni como progreso ni como estancamiento. En reps solo cuenta lo de fuerza (`cuentaEnReps`): la postura y el cuello se miden por frecuencia, en su propio bloque. La sobrecarga no compara a través de un parón y, en salud, lo que se sostiene en el tope va aparte («Mantienes N ejercicios en el tope del rango»), no como sesión sin progreso; por debajo del 40 % dice «Mantener también cuenta…», y remite a «Estancado» solo si tiene filas. En masa, si es porque la app pidió repetir al límite y se hizo, no riñe: «En 2 tocaba repetir, porque ibas al límite: también cuenta», y la fila lo dice (HU-116). La cifra no cambia: contarlo como progreso la inflaba hasta el 60 % en quien no mejoraba. La fila del radar de un ejercicio sin peso dice su marca en reps («12 reps · 5 entrenos»). Los récords no siguen esta regla: se miden en peso y reps a la vez (§12).

**Donde trabaja el cuerpo, la fuerza cuenta el cuerpo** (HU-51). En los fondos, y en un ejercicio propio con «Cuenta mi peso corporal» (`bw:true`), la carga que mide fuerza es el lastre más el último pesaje hasta ese día (`cargaEf`, `pesoEn`): el índice, la curva de peso y de 1RM, los récords, Estancado y la sobrecarga. **Los kg levantados, la propuesta de peso y lo que se lee de cada serie siguen siendo el lastre** («5 kg × 8»); la curva dice «con tu peso corporal». Las sesiones de antes de pesarse usan el primer pesaje, y sin ninguno todo queda como sin esta regla. La sobrecarga compara sus dos sesiones con el mismo peso corporal, y en salud Estancado también: ni engordar es progresar ni adelgazar es perder fuerza.

### Ajustes
**Una lista de temas, no una página** (HU-80). Cabe en pantalla y media de teléfono, y contesta una sola pregunta: cómo está puesto cada ajuste. Cuatro grupos: **tu entrenamiento** (objetivo, material y pesos, rutinas que usas, ejercicios que no haces y, en masa, semana de descarga) · **durante el entreno** (pantalla encendida, aviso del descanso, sonido y vibración) · **entrenador y recordatorios** · **esta app** (tema, copia y datos, acerca de).

- **La fila** (`.ajfila`, 52 px): icono, nombre y, a la derecha, el valor de ahora; el que no cabe baja bajo el nombre. Tocarla abre su tema. Lo que es un solo interruptor, y el tema claro u oscuro, se cambian en la propia fila.
- **Lo que pide atención se ve sin abrir nada**: el valor pasa a tinta plena con el icono de alerta, en neutro (§2). Son la copia vieja o que falta (la misma regla que Inicio, `backupNag`), el historial casi lleno, los avisos encendidos sin permiso, los recordatorios sin hora o sin días, y el entrenador sin tu permiso o con el tope gastado.
- **El tema** ocupa la pantalla con su título y «Volver». Va en el historial (`{v:"settings",t:tema}`): el atrás vuelve a la lista por donde iba, con el foco en su fila, o a la pantalla que lo abrió. Tocar la pestaña vuelve a la lista. Las opciones son las tarjetas de la primera vez (`ajOpciones`), con una línea de qué hace cada una.
- **Añadir un ajuste** es una entrada en `TEMAS`, su fila en `listaHTML` y su función en `PON`, que comprueba, guarda y dice si quedó sin mirar la pantalla. `renderSettings` no hace nada con otra pestaña delante.
- La **zona de borrado** cierra «Copia y datos»: «Borrar todos mis datos» es el último control de ese tema y no está en ningún otro sitio.

**Los textos se entienden sin saber de informática**: «este teléfono», no «dispositivo»; «Hacer copia» y «Restaurar una copia», no «exportar» e «importar»; nunca dónde se guarda por dentro ni de qué servidor viene la app. La única excepción es el entrenador, que nombra la Consola de Anthropic porque hay que ir allí a por la clave.

El objetivo y el material son los de la primera vez. La ayuda del objetivo dice todo lo que cambia: el ritmo al que propone subir, las series por músculo y cómo lee Progreso la fuerza y el peso.

**Material y pesos** (HU-37) dice dos cosas. «Gimnasio» o «En casa» decide qué rutina propone Inicio y es el atajo de las casillas: todos los aparatos, o mancuerna, banda, silla y pared. Las casillas, una por aparato de `EQ`, deciden qué se ofrece para agregar o cambiar. Sin nada guardado están todas marcadas y no se filtra nada.

**Rutinas que usas** (HU-21) lleva un interruptor por grupo: Postura, Cuello y rostro, Gimnasio y Casa. Apagar uno lo quita de Inicio y de las hojas de elegir rutina, y el texto dice que no se borra nada. El último encendido no se apaga: avisa y se queda.

**Ejercicios que no haces** (HU-18) es la lista de lo excluido, cada uno con «Volver a incluir». Vacía, dice cómo se excluye. En un teléfono con entrenos de Gimnasio y sin lista todavía, ofrece una vez quitar también de las demás rutinas los que las de Gimnasio no llevan: «Quitarlos» o «Dejarlos», y no vuelve a preguntar; mientras tanto, la fila dice «¿Quitamos 4?», la pregunta que espera dentro. El texto no da motivos: la app es pública.

**Sonido y vibración** (HU-31): «Sonido y vibración», «Solo vibración» o «Nada». Sin haber elegido, lo de siempre. Al tocar una se oye o se siente la muestra, y si el teléfono no sabe vibrar lo dice. «Nada» calla también el aviso de fin de descanso con otra app delante; el aviso sale igual, porque para eso tiene su propio interruptor.

**Los recordatorios solo prometen lo que hacen.** Sin servidor, el aviso solo es seguro con la app abierta, y el tema lo dice siempre: con ella cerrada puede no llegar, y funciona mejor si está instalada y se abrió hace poco. Dos opciones eligen los días, «Todos los días» o «Solo días de entreno» (HU-28); con lo segundo y una semana sin entrenos, la frase dice que no sonará y dónde ponerlos. Al activarlos y dar permiso queda puesta la hora en que más se entrena (19:00 sin historial); las que ya había se respetan. El interruptor enseña lo guardado **y** el permiso (`remPermitido`): sin permiso sale apagado. El del aviso del descanso, igual (HU-80).

**«Restaurar una copia» pregunta con las dos salidas escritas**: «Reemplazar con la copia», que deja exactamente lo de la copia, y «Conservar lo de este teléfono». Antes de elegir, las cifras: los entrenos que hay aquí, los que trae la copia y su fecha si la dice. Si trae menos, la diferencia va en negrita con el icono de alerta y en tinta plena, no en rojo (§2). Con el teléfono sin datos no hay nada que conservar y no pregunta.

**La copia sale aunque algo falle** (HU-60). Si el menú de compartir falla, el archivo se descarga y el aviso lo dice; cancelar sigue siendo cancelar. La copia lleva su propia fecha (HU-137), y en el teléfono no se apunta como hecha hasta que el archivo sale. Lo que la app no pudo leer va dentro, apartado, y no impide restaurarla. Con el historial casi lleno (desde el 95 % de 2.000 sesiones, o de 1.000 veces de un ejercicio), Ajustes y el recordatorio de Inicio dicen que lo más antiguo se irá borrando y que esa copia hay que guardarla aparte.

**«Buscar actualización» comprueba antes si hay red** (HU-60). Sin ella no toca nada y lo dice: la app sigue abriendo sin conexión.

**«Pasar a hoja de cálculo»** (HU-50), bajo la copia, saca dos archivos CSV que abre Excel en español (con `;`, coma decimal y marca BOM): todas las series, una por fila, y el peso con las medidas, un día por fila. Salen por el mismo menú de compartir que la copia (`saca`). Lo que no se anotó va vacío, y la reserva 3 es «3 o más». El texto dice que no sirven para restaurar: no cuentan como copia ni cambian la fecha de la última. Un nombre que empiece por `=`, `+`, `-` o `@` lleva delante un apóstrofo, para que la hoja lo lea y no lo ejecute.

**La copia es completa, también con fotos** (HU-52): «Hacer copia» las lleva dentro y restaurarla las devuelve. Con fotos, Ajustes dice cuántas van y el aviso final, cuánto pesa el archivo. Si no se pueden incluir, la copia sale igual y lo dice: «Copia lista, pero sin tus fotos». Al restaurar, la hoja cuenta las de aquí, las de la copia y las que no se pudieron leer; «Borrar todos mis datos» se las lleva también. Sin fotos, nada de esto se menciona.

**Las mancuernas que tienes** son las de casa. Con el material en «Gimnasio» solo cuentan en las rutinas de casa: el gimnasio tiene todas. Sin material (datos de v36 o anteriores), mandan donde mandaban. Los pesos se leen con la coma decimal española cuando no hay duda («2,5» son 2,5 kg; «1,2,3», tres pesos; con espacios, «1,5 2 3»), y lo que no se entiende (letras, «1-2-3», 0 kg, «1,5,2,5») no se adivina: no se guarda y se avisa, en Ajustes sin tocar la lista ni el campo, y en la primera vez al llegar a Inicio.

### Entrenador
**Un solo nombre, «Entrenador», en todo lo que se lee** (HU-100), también en `aria-label` y en los avisos: la
charla, lo que se dicta, los comentarios y las revisiones son del mismo. «Asistente» queda solo por dentro: la clave
del tema en Ajustes, los comentarios del código y las historias de abajo. Opcional y apagado de fábrica (HU-06a): sin él, cada pantalla es la de siempre, sin botones grises
ni huecos. Se activa en su tema de Ajustes, «Entrenador con Claude»: el estado y dónde
está cada ayuda, en pocas líneas, la clave de la API (tras guardarla solo se ven sus 4 últimos caracteres, con «Probar clave»,
que no gasta, y «Quitar clave»), qué se envía con «Acepto», el modelo con lo que cuesta y el tope del
mes con lo gastado. Sin clave, activarlo son **tres pasos numerados** (HU-102): crearla, poner saldo y un límite de gasto, y
pegarla, con los enlaces a esas dos páginas de Anthropic (se abren fuera, `rel="noopener"`). **El costo se dice en centavos por
conversación** de tres mensajes, no por millón: sale de `IA_CHARLA` con los precios de cada modelo, redondeado de cinco en
cinco, y una prueba ata `IA_CHARLA` a lo que de verdad se manda. Los precios de Anthropic quedan plegados en «De dónde sale esta cuenta». «Qué se envía» es un resumen (HU-80: cuándo, qué, qué nunca, quién lo recibe) y,
plegado en la misma tarjeta y encima de «Acepto», el detalle entero función por función (`IA_ENVIA`).
Si cambia uno, se repasa el otro.

- **Cuándo se ve.** Sus botones solo salen con clave, permiso de la versión vigente, tope sin gastar
  y conexión, y aparecen o desaparecen solos al irse y volver la red.
- **Color.** Lo que dice el entrenador va en el azul de información (la nota `.qwhy`: `--primary-tint`
  con `--primary-ink`, §2) y con su rótulo. No hay color nuevo.
- **Voz (§11).** Cada error dice qué pasó y qué hacer, nunca con el contenido del error: sin red,
  tiempo agotado, clave que no funciona, sin saldo, límite de gasto de la cuenta, demasiadas
  peticiones, modelo que la clave no ve, petición no aceptada (con Opus 5.6 y si el error lo dice, la
  retención de datos y el cambio de modelo a mano), servicio caído, rechazo, respuesta no válida o cortada, tope del mes y
  cancelado. Lo que la persona escribió no se pierde nunca.
- **Estados.** Apagado (falta la clave o el permiso), en pausa (tope del mes), sin conexión y listo.
  Durante una llamada, «Pensando…» con «Cancelar». Lo que propone se confirma siempre: nada se
  guarda sin un toque.
- **Confianza.** Ningún texto del modelo se pinta sin `esc()`, nada sale sin el permiso y la copia
  de seguridad no lleva nada de esto.
- **La charla (HU-89, HU-91, HU-92).** Una sola conversación para todo: preguntar, contar lo que se
  hizo y cambiar rutina, semana, calendario, progreso o ajustes. Vive en `entrenador.js`, que se baja al
  usarlo; el porqué, en `docs/ia-claude.md` §9.5.
  - **El botón** es el único círculo de la barra, en cobalto y en el centro, sin rótulo a la vista
    (`aria-label`): no es una sección, abre una hoja encima de donde se está. En la rutina y en el guiado,
    que no tienen barra, va arriba, junto a «Salir». Sin clave también sale y dice en dos líneas cómo
    activarlo; quien no lo quiera lo oculta ahí mismo.
  - **La hoja** ocupa casi toda la pantalla: la conversación se desplaza y el campo, el micrófono y enviar
    se quedan abajo. Vacía, tres sugerencias según la pantalla de la que se viene. Lo que dice la persona va
    en globo a la derecha; lo que responde, en texto suelto, sin globo ni avatar.
  - **La tarjeta de cambios** es lo único con borde: por cada cambio, qué es y «antes › después», con × para
    quitar uno. Un botón principal, «Aplicar», y «Ahora no». Aplicada, queda «Hecho» con «Deshacer». Lo que
    borra lo dice su título («Borrar …»), con lo que se pierde debajo. Las que no se decidieron se cierran al llegar otra.
  - **Si suma en la semana, se dice antes** (HU-106). Lo que cuenta algo hecho lleva encima de «Aplicar» en
    cuánto queda la semana: «Tu semana quedará en 2 de 3», «Tu semana sigue en 1 de 3» o, si fue antes, «La
    semana pasada…»; y si no suma, por qué: «Tirón, a medias: no suma en la semana». Aplicada, «Tu semana
    quedó en…». Contar seis ejercicios de «hoy hice tirón» no lo deja a medias: manda lo que dijo la persona,
    no cuánto detalló. Se ve en dos opciones, «Cuenta como entreno completo» y «Solo una parte», y se cambia
    con un toque; salen solo si elegir cambia algo. Corregir, borrar o mover lo dicen solo si la cifra cambia.
  - **Lo que recorta, también** (HU-111). Encima de «Aplicar», los músculos que pierden una serie o más por semana
    y quedan bajo su meta: «Bajan sus series de la semana y no llegan a su meta: gemelo de 8 a 2 (meta 6)…». Hasta
    cuatro, todos; si son más, los tres que más pierden, «y 5 más», y el resto en un pliegue. Vale para todo lo que toca
    las series de siempre: semana o rutina nueva, rehacer, quitar, cambiar, bajar, repartir los días, borrar una rutina o dejar de hacer
    un ejercicio. Lo de hoy no: no cambia la semana. Si pidió más de un músculo y no sube, «Pediste más y no sube:
    espalda de 20,5 a 18». Un cambio a tres días recortaba ocho músculos y la tarjeta solo decía que las rutinas viejas se
    guardaban.
  - **El mensaje no contradice la tarjeta** (HU-111). Se escribe antes de que la app calcule el sitio y las series, así que
    lo que diga de eso («va antes de los fondos», «pecho y brazos se mantienen» si bajan) se quita, acierte o no: ya lo
    dice la tarjeta. Si el sitio lo pidió la persona, se queda.
  - **Contesta lo que se le pregunta** (HU-123). Cuánto pesa una barra, cómo calentar o cuánto músculo se gana se
    leen enteros. Unos kilos que no son los que la app pide hoy en ese ejercicio solo se leen si cuentan lo que ya hizo en
    él («hace un mes hacías 50 kg»): lo que levantó en otro no vale. Si no, en el sitio de esa frase va el dato de la app:
    «Hoy la app te propone 55 kg × 12 en Jalón al pecho.» Nunca media respuesta ni «los kilos los decide la app» a
    secas, salvo que no se sepa de qué ejercicio habla. Las series por semana siguen la misma idea: se calla la cifra
    que no queda, no el consejo («dos días con 10 series»).
  - **Lo que la app no pone sola en gimnasio, si lo pide por su nombre, va** (HU-111), con una línea: «Peso muerto rumano:
    en gimnasio la app no lo propone, porque hay máquinas y poleas para ese músculo. Va porque lo pediste.» El veto
    (`VETO_GYM`) es de lo que la app propone; a mano ya se podía agregar. El modelo no se lo salta por su cuenta.
    Para solo hoy vale igual (HU-119): entraba para siempre y no por un día, que es donde menos cuesta.
  - **Lo que crea** (HU-90) va en la misma tarjeta: los ejercicios de una rutina, en filas con sus series a
    la derecha y el calentamiento en una; lo demás (pasos, descansos, alternativas, cada rutina de una
    semana), plegado. Un ejercicio enseña su dibujo, el de otro del mismo gesto («Parecida a: …») o el mapa, y ahí mismo
    se elige otra animación o ninguna antes de aplicar, como creándolo a mano (HU-124): se abre la misma lista encima de
    la charla, y la tarjeta se vuelve a comprobar con ella sin guardar nada (`entFig`, `c.dib`). El modelo no elige la
    prestada ni la ve: la pone la app con la misma regla, que no gasta y no se equivoca de clave. En una rutina o una
    semana con ejercicios nuevos, cada uno sale con la suya; se cambia después, en «Editar». Lo dudoso que la persona quiso
    así empieza por «Ojo:», y también sumar a un músculo del que no hace lo que su plan ya pone (HU-105): avisa, no
    lo impide, porque lo pide la persona. Hecho, «Ver la rutina» junto a «Deshacer»; si fue un ejercicio, baja hasta su
    fila y la resalta con el destello de la recién marcada (`veFila`, HU-95).
  - **Pasarse un minuto no es fallar** (HU-119, `crTope`): hasta dos minutos o el 5 % de más sobre lo que pidió, la
    tarjeta sale y lo dice («Dura 31 min, no los 30 que pediste»). Devolverla costaba otra llamada, y con una semana
    volvían todas las rutinas por una.
  - **Lo que se hace a mano, también aquí** (HU-96): pasar un entreno a otro día solo esa vez, el nombre, el
    orden, el original y el borrado de una rutina, con quién se turna un puesto, el nombre, los pasos y el
    dibujo de un ejercicio propio o borrarlo, y descartar la sesión a medias. Lo que no puede está en
    `docs/ia-claude.md` §9.5.
  - **«La hack está ocupada, déjala para después»** (HU-107) es lo mismo que «Dejar para después» del guiado, y
    solo con el entreno de hoy abierto: la tarjeta dice detrás de cuál vuelve. Aplicar o deshacer en pleno
    descanso no para el reloj (§9).
  - **«Lo que sé de ti»** (HU-123). Cada charla empezaba de cero: había que repetirle que solo se puede antes de las
    seis. Si la persona cuenta algo que vale para otras veces, el entrenador propone recordarlo con su tarjeta, y
    solo entra al tocar «Aplicar», con Deshacer. Está en «Cambios» y al abrir una charla nueva: la lista entera,
    «Corregir» en su sitio, «Borrar» (con Deshacer) y «Escribir una»; también con el entrenador apagado. Caben 10
    notas de 120 letras: es una lista corta que se lee de un vistazo, no un expediente. Como puede haber algo de
    salud, la tarjeta y la lista dicen dónde se guarda y a quién se le envía: solo en el teléfono, fuera de la
    copia (como la conversación, que es de donde sale) y a Claude en cada charla, con el permiso ya dado.
    Cambiar de teléfono las pierde: se vuelven a escribir en un minuto, y una copia se manda por correo.
  - **«Cambios»** guarda también los últimos aplicados, cada uno con su «Deshacer» mientras nada posterior lo haya
    tocado, y borrar la conversación.
  - Con dolor, la línea de consulta va antes que la respuesta. Una señal de alarma la contesta la app sola.
- **Dictar series (HU-06i).** «Dictar series» va bajo el título de cada rutina, donde se ven las
  series del día. La hoja tiene tres pasos: el texto (un campo siempre editable y «Hablar», el botón principal, si el
  navegador reconoce voz; si no, o si falla, el micrófono del teclado), «Pensando…» con «Cancelar» y
  la revisión. Revisando, cada serie es una fila con su número, el ejercicio (se cambia con
  «Cambiar», que abre la lista de lo permitido en la misma hoja: un `<select>` no cabe a 320 px con
  la letra grande), sus cifras en campos y una × para quitarla. Lo que se marca solo como hecho (por
  tiempo, o sin carga declarada) lo dice en la fila. Debajo, «No entendí» con lo que no pasó los
  validadores y su motivo. Encima de todo, la nota azul con su rótulo «Sugerencia del entrenador» y,
  si el texto habla de dolor, antes que nada, la línea fija de consulta en la caja de aviso.
  «Guardar N series», «Corregir el texto» y «Cancelar».
- **Comentario al terminar (HU-06c).** «Comentario del entrenador» va en la pantalla de fin, debajo de
  todo lo de la sesión y pequeño: «Volver al inicio» sigue siendo el botón principal. El comentario
  se pinta en ese mismo sitio, sin hoja: la nota azul con su rótulo y como mucho tres puntos con su icono
  (trofeo, alerta, bombilla). La línea fija de consulta, si toca, va antes que la nota.
- **Revisión de la semana (HU-06d).** Va en «Qué hacer ahora», en el Resumen de Progreso (§8), solo la semana
  que toca. Cada propuesta es una fila: el ejercicio, la
  rutina con las series de antes y de después, el motivo, la duración calculada por la app y dos botones
  del mismo tamaño, «Aplicar» y «Ahora no». Aplicada, dice «Hecho» y deja «Volver a las sugeridas».
  Sin propuestas (HU-105), una línea de la app, sin el rótulo de la sugerencia si el entrenador no dijo nada:
  «En las últimas semanas hiciste el 50 % de las series de tu plan: complétalo antes de sumar» («series», porque
  Constancia dice «33 % de tu plan» y son entrenos), «Tu plan ya trae series de pecho que aún no haces: complétalo
  antes de sumar» o, si no hay nada que completar, «Tus series se quedan como están».


---

## 9. Estados

| Estado | Cómo se ve |
|---|---|
| Pendiente | Círculo hueco con borde `--ctl-line` |
| Siguiente | Filo cobalto en la fila + botón de empezar en tinte (el sólido es el de abajo) |
| Hecho | Círculo relleno cobalto con visto encima (`--on-primary`); la fila encoge |
| Sesión en curso | Manda en la tarjeta de hoy; el CTA de la rutina dice "Continuar" |
| Sesión de hoy sin cerrar | Tras 3 h sin hacer nada, la misma tarjeta dice «Sin cerrar desde las HH:MM» y el primario pasa a «Guardar», que abre la hoja de finalizar; «Seguir entrenando» queda debajo, en secundario. La hoja nunca se abre sola |
| Otra rutina a medias | Registrar en otra rutina abre la hoja «Tienes X a medias»: volver a ella o guardarla y empezar. Nada se cierra solo |
| Récord | La serie se tiñe de ámbar con el trofeo en la esquina (qué se superó lo oye el lector); aviso flotante, que lo dice, solo si es nuevo máximo de 1RM estimado; listado con su tipo en la pantalla de fin |
| Un dato que no se lee, entero o en parte | La app abre como si no estuviera, lo aparta tal cual y lo dice una vez. Lo que se puede arreglar se arregla, sin aviso. Va en la copia de seguridad (HU-60) |
| Una sesión que no se pudo guardar | Se aparta entera y se dice; la nueva empieza. Si no cabe apartarla, sigue abierta (HU-60) |
| Vacío | Explica qué hacer para llenarlo, nunca "sin datos" a secas |
| Primera vez | Con el teléfono sin nada de la app, Inicio sale tapado por la pantalla de objetivo y material hasta pulsar «Empezar» |

**Tocar un aviso devuelve a la app donde estaba.** Si ya hay una ventana abierta se enfoca tal
cual —la serie y el descanso siguen donde iban—; si no, se abre. El aviso de fin de descanso
abre el guiado en el paso guardado cuando hay una sesión viva de hoy, con la pila Inicio › rutina
› guiado, así que salir lleva a la rutina como al entrar a mano; sin esa sesión, Inicio. Cualquier
otro aviso —el recordatorio— abre Inicio.

**El descanso se ve desde fuera de la app** (HU-49). Con el aviso de descanso activado y la app fuera de
la vista —otra app, la pantalla apagada—, una notificación callada dice «Descanso hasta 18:42» y, debajo,
«Sigue: Serie 3 de 4 · Prensa 80 kg × 10». Dice la hora y no una cuenta atrás porque el teléfono congela la
app y la cuenta mentiría. Se va al volver o al acabar el descanso, y entonces llega la de fin. Su botón
«Saltar descanso» (solo Android: iOS no los pinta) pasa a la serie que sigue sin abrir la app y **nunca
apunta una serie**: lo que se registra, se registra mirando.

---

## 10. Accesibilidad

- **Contraste mínimo 4,5:1** para texto normal y 3:1 para texto grande, y 3:1 para el borde de un campo, un interruptor o el foco. Lo comprueba `tests/pruebas_accesibilidad.js` en los dos temas, en cada subida: los colores por parejas de token y fondo, y los campos y el foco pantalla a pantalla. El par más justo es `--mut` sobre `--primary-tint` (4,51:1): tocar `--mut` lo rompe.
- **Áreas táctiles de 44 px.** Los controles pequeños conservan su tamaño visual y amplían la zona
  pulsable con un pseudo-elemento. Cubre **25 familias de control**: hasta v32 cubría cinco, y la
  mitad de los botones se quedaba fuera —los `+`/`−` del guiado medían 42 px (48 desde HU-25), los interruptores 28
  y el de confirmar una serie 30—. Solo se amplían controles **hoja**: el pseudo-elemento se pinta
  por encima y se tragaría el clic de un hijo pulsable. Los de ancho completo que van uno bajo otro (las
  notas, «Cómo se hace», la última vez, los pesajes) miden 44 de verdad. Un enlace dentro de una
  frase se queda como está: su zona taparía el del renglón de al lado.
  **Lo que va junto a algo destructivo no puede pisarse con ello.** El pseudo-elemento crece hacia
  los dos lados y puede quedar encima del vecino: la X de borrar una serie, de 23 px, se metía 10 px
  a la izquierda, y a 320 px de ancho se comía el borde del visto de guardar. Desde v36 esa X mide
  44 px **de caja**, con márgenes negativos para no mover el dibujo ni alargar la fila, y el flex
  garantiza el hueco con lo de al lado. En la misma fila, la cifra que abre la edición se amplía
  (medía 61×18) y los campos para corregirla miden 44 de alto. Se comprueba como lo ve el dedo, con
  `elementFromPoint`, a 400 y a 320 px de ancho útil, también en una serie récord: la marca de
  récord va en su propia línea bajo la cifra, la X baja 10 px por ella, y la marca no recibe
  toques (`pointer-events:none`), así que no se queda ese trozo.
- **Teclado**: todo lo que se comporta como botón es enfocable y responde a Enter y Espacio. Las
  pestañas son botones reales con `aria-current`. En v32 había **22 controles que eran `<div>` con
  `onclick` y ni `role` ni `tabindex`** —entre ellos la lista entera de rutinas de Inicio, el
  planificador semanal y todas las celdas del calendario—, y el manejador global solo atendía a lo
  que llevara `role`. Se cerró: hoy solo queda fuera la figura de la fila de ejercicio, **a
  propósito**, porque sería un segundo tabulador para la misma acción que ya hace el nombre de la
  fila. Tocar cualquier parte de la fila la empieza, pero el **botón es el nombre**: con la fila
  entera de botón, el lector no llegaba a «Cambiar» ni a «Quitar», que van dentro. Las filas de Progreso que abren la ficha de un ejercicio (HU-30) siguen la misma regla, y la
  ficha se cierra también con Escape; al cambiar la medida de su curva el foco sigue en el chip.
- **El foco nunca se pierde** (HU-59). Una hoja abierta se lo queda: entra en su título, lo de debajo
  es `inert`, Escape cierra la de encima y al cerrarla vuelve a donde estaba. Al cambiar de pantalla va
  al encabezado. Todo lo que se repinta con `innerHTML` llama antes a `cuidaFoco()`: el foco vuelve al
  mismo control o, si ya no está, al que queda en su sitio, sin mover la página. A un campo de escribir
  no vuelve solo, porque abriría el teclado. Una hoja abierta desde algo que no coge el foco (los pasos
  del guiado) también lo deja en el encabezado al cerrarse con el atrás, y el botón de enviar al
  entrenador se apaga con `aria-disabled`, no con `disabled`, que lo soltaba (HU-109).
- **Lo que escribe la persona se parte si no cabe** (HU-109). `overflow-wrap:break-word` va en la raíz:
  un enlace pegado en «Nota fija» o un nombre de una sola palabra ensanchaba la página entera. Donde el
  texto comparte fila (`.planopt`, el botón «Empezar …») hace falta `anywhere`, o un `min-width:0` en su
  caja. La cifra de los pesos no se parte (`.stepper .row b`): se desplaza dentro de su campo.
- **Encabezados y título**: cada pantalla y cada hoja tiene su `h1` o `h2`, las secciones también, y
  `document.title` dice la pantalla. Cómo se ven lo dice la clase, no la etiqueta.
- **Lector de pantalla**: el visto es `role="checkbox"` con `aria-checked`; los tres interruptores
  son `role="switch"` con `aria-checked`; el selector de métrica y las opciones del salto llevan
  `aria-pressed`, y el chip que las abre, `aria-expanded`; las tres
  hojas superpuestas son `role="dialog"` con `aria-modal` y `aria-labelledby`, y también la
  pantalla de primera vez, que además deja `inert` lo que tapa (sus opciones llevan
  `aria-pressed`), se lleva el foco a su título al abrirse y, tras «Empezar», lo devuelve a la
  acción de la tarjeta de hoy. La ficha de un ejercicio (HU-30) hace lo mismo: `inert` debajo, foco en
  el título y, al cerrar, de vuelta a su fila; su tabla lleva `caption` y encabezados con `scope`, y
  la fila que la abre, `aria-haspopup="dialog"`; los iconos decorativos van con `aria-hidden`.
  - **Una etiqueta no tapa el dato.** `aria-label` sustituye a lo que se ve, así que si hay una cifra la
    lleva: «Peso: 22,5 kg. Escribir otro», «Lunes: Empuje. Cambiar», «Martes 6 de octubre, 2
    entrenos», «3 de 14 ejercicios hechos». Una curva dice de cuánto a cuánto, lo más alto y las fechas.
  - **Lo que cambia solo se dice en `#dice`, y una vez** (`dice()`): el descanso al empezar, a los 10 s y
    al acabar, con lo que sigue; el sostén igual; y el peso, las reps o las series al tocar − y +. El
    reloj no es `aria-live`: se leía segundo a segundo.
- **Avisos**: los mensajes no destructivos salen por el `toast()` propio, no por `alert()`. Los
  **10** `confirm()` que quedan son todos de quitar algo que no vuelve —borrar
  una sesión del calendario, quitar una rutina o una actividad anotadas a mano, borrar todas las series de un
  ejercicio en un día, un ejercicio propio, un pesaje, una foto (HU-52), la clave del entrenador y los dos de borrarlo
  todo— y ahí el diálogo del sistema es una ventaja: cuesta más pulsarlo por accidente
  (`tests/pruebas_mapa.js` compara este número con el código). Restaurar una copia no usa
  `confirm()`: su hoja dice qué hace cada salida (HU-67); descartar la sesión tampoco, se pregunta
  en la hoja de finalizar con «Descartar entreno» y «Conservar» (HU-65).
  Borrar una serie (v36) y registrar en el calendario (HU-67) no piden confirmación: **se
  deshacen**. Son los únicos avisos con botón, con el de compartir una copia con fotos (HU-52), y el aviso sigue siendo la región viva
  (`role="status"`) que ya existía, así que «Serie borrada» se lee sin mover el foco; si se borró
  con teclado, el foco pasa a «Deshacer», y al caducar vuelve a la acción del guiado (en Calendario,
  al botón que registró). A la vista, el aviso entero recibe los toques: ninguno lo atraviesa hasta
  un control que tape. Tocar el de Deshacer fuera del botón no hace nada; el aviso sin botón se
  cierra. El que sale justo cuando el dedo ya iba a un control (600 ms, `AVISO_MS`) no se queda ese toque:
  es del control (HU-125). Escondido no se enfoca ni se pulsa. Dura lo que cuesta leerlo: 1 s y 50 ms por
  letra, 3 s como poco (hasta HU-125, 60 ms y 4 s); con Deshacer, 7 s.
- **Movimiento**: `prefers-reduced-motion` respetado, también en los pseudo-elementos (§7). Las pruebas corren enteras dos veces, la segunda con él activado.
- **Zoom y letra del sistema.** El viewport deja **ampliar con pellizco**: sin `maximum-scale` ni
  `user-scalable=no`, que lo bloqueaban en Android. Y la letra del sistema entra por `1rem` (§3).
  Las pantallas principales —Inicio, la primera vez, rutina, guiado con su descanso, fin,
  Calendario, Progreso, Ajustes y las hojas— se comprueban a **320, 375 y 430 px, con la letra
  de serie y al 130 %**: ningún texto cortado, que se salga de su caja o que pise otro texto o un
  botón (`tests/pruebas_letra.js`). Reglas para que aguante:
  - **Alto mínimo, no alto fijo**, en todo lo que lleva texto: un botón con una etiqueta larga
    pasa a dos líneas dentro de sí mismo en vez de salirse por abajo.
  - **Lo que acompaña al texto se mide en `em`**: el anillo de la cabecera, la columna de nombres
    de las series por músculo, el campo de una serie. Con la letra de serie miden los mismos px.
  - **El anillo del descanso y de los sostenes crece con la letra**, hasta el ancho de la pantalla o la
    mitad de su alto menos la cabecera. En una pantalla baja y sin dibujo no crece: ese alto es de los pasos (HU-95). Si aun así la cifra no cabe dentro del trazo, baja un paso de la escala.
  - **El nombre de un ejercicio no se recorta nunca**: se parte con guion (`hyphens:auto`) si una
    palabra no cabe, y también el de la rutina en el riel de la semana. «…» solo donde el diseño
    lo decide: el título de una hoja.
  - **Cuando el texto no cabe, la pieza cambia de forma, no encoge la letra.** Son consultas de
    contenedor en `em` del propio bloque, que miden a la vez el ancho y el tamaño de letra:
    - **Riel de la semana** (por debajo de 19 em): cada día muestra la sigla de su rutina en vez
      de «Em…»: «A», «B», «Equ», o las iniciales si son varias palabras (`planSigla`). Hasta la v53 era
      un icono, y no decía cuál de las tres era (HU-103). Por debajo de 15 em, dos letras; de 13, el visto
      del día cumplido baja al pie, porque no cabe junto a la letra. Con la letra de serie no salta.
      Con menos de 315 px, que son siete días de 44 y sus líneas (un teléfono de 320 px, o la media pantalla con la
      letra al doble), va en dos filas de cuatro y tres (HU-110), como «¿Qué días entrenas?»: medía
      40 px por día. La columna es allí casi el doble, y el nombre aguanta hasta 13,5 em.
    - **Lista de ejercicios**: la figura grande de la fila «siguiente» vuelve a 46 px cuando no
      deja los 7 em de «Calentamiento» (a 320 px ya pasaba de su columna). Por debajo de 20 em
      (320 a 390 px al 130 %) el sitio sale de la flecha y los márgenes, **no del dibujo**
      (HU-98): es lo que dice cuál es el ejercicio a quien más lo necesita. Solo se va donde
      junto a él no quedan 7 em para el nombre: 320 px al 200 %.
    - **Ninguna palabra se parte a la vista** (HU-119), de 320 a 360 px y del 130 al 200 %. Primero se le hace
      sitio y solo después va el guion, y solo en la que no cabe ni sola en su línea (doce letras o más,
      `hyphenate-limit-chars`): «re-tracción» se partía cabiendo en la línea de abajo. Lo que cambia de forma: el
      nombre de la rutina baja a su propia fila bajo «Volver», el entrenador y el anillo (por debajo de 17 em: a
      320 px desde el 130 %; se leía «E / m / puje»); en el Calendario, «Corregir» va debajo de las series; al agregar,
      el nombre va bajo el dibujo y sus botones; en Progreso, el valor va bajo su nombre; en Ajustes se van los dibujos
      (dicen lo mismo que el nombre) y en el editor, la flecha (la fila entera abre); y el botón de un aviso baja a su
      fila si a su lado no cabe la palabra más larga. Al 100 % no se mueve nada. Lo mira una prueba en cada pantalla, con la letra de la CI también.
    - **Los nombres, enteros, y «60 kg × 10» de una pieza** (HU-125). `shortName` corta a 22 letras, y en el resumen, en el
      Calendario y en los botones con sitio («Cambiar por…») salía «Remo sentado en máqui…»: ahí va el nombre
      sin el paréntesis (`sinParentesis`), en dos líneas si hace falta. El corto queda para los avisos y la notificación.
      Lo que se lee en pantalla pasa por `junta`, que une la cifra, su unidad y las reps; `fmtSet` no cambia,
      que es lo que se comparte y lo que lee el entrenador. En «Cómo se hace», el rótulo ya no se monta en el
      primer paso con la letra grande, y si los dos no caben en una línea queda «Ver todo» con su bombillo. El campo
      del peso dice «Último 72,5» o «Hoy 72,5», que caben a 320 px con cualquier letra.
    - **Stepper del guiado**: la cifra va entre − y + si cabe con 4 px de aire a cada lado
      **la más larga que puede tener**, «142.5» (las reps de tres cifras ocupan menos); si no,
      sube a su propia línea y los botones quedan debajo, en los extremos. Lo que mide «142.5»
      depende de la letra del teléfono: 4,94 em del stepper en Inter, 5,5 en DejaVu Sans, 4,4 en
      Roboto. Con los 4,94 em de Inter escritos a mano, en la CI de GitHub (DejaVu Sans) la cifra
      quedaba pegada a los botones a 412 px. Así que la consulta no lleva un número fijo:
      `reservaCifra()` mide «142.5» en `#cifraRef` —una cifra invisible con la letra, el peso y
      el espaciado de la del stepper— y escribe la consulta en `<style id="cifraReserva">`, en
      em del stepper y con 1 px de holgura; un `ResizeObserver` la vuelve a medir si la cifra de
      referencia cambia de ancho (otra letra u otro tamaño). Antes de medir rige una reserva
      holgada, 5,6 em. Los botones **no encogen nunca** (48 px desde HU-25), y la cifra ocupa todo el hueco
      entre ellos. **La forma de la fila la deciden solo el ancho del stepper y su letra, nunca
      la cifra**: ni la de cada momento ni la de su orden. Si dependiera de la cifra, al pasar
      de 97.5 a 100 con + (o de 9 a 10 reps) la fila se apilaría entre un toque y el siguiente, y
      el segundo toque, en el mismo sitio, abriría el campo o caería en la fila de la reserva.
      Así −, cifra, + y «Registrar serie» tienen la misma posición y tamaño de «0» a «142.5» y
      de 1 a 100 reps, al tocar + y − y al escribir. Los dos steppers de la fila miden lo mismo y
      cambian juntos. Con la letra de serie la cifra va entre − y + desde unos 409 px con
      Inter, 425 con DejaVu Sans y 395 con Roboto (a 320 no cabe con ninguna, a 430 con todas);
      con la letra grande, desde más ancho, hasta que el ancho útil baja de `31em − 165px` (al
      130 %, un teléfono de 430 px o menos): ahí cada stepper tiene su fila y la cifra vuelve a
      ir entre − y +, con la fila de botones tan ancha como pide «142.5» (`--cifra`, HU-98). Apilar a 375-393 px también
      con «20» cuesta una línea, pero es lo que garantiza que nada se mueva bajo el dedo. La
      cifra va **sin unidad**, como ya la pintaba el paso al abrirse: «Peso» lo dice encima.
    - **Al escribir la cifra nada se mueve bajo el dedo.** El campo (peso o reps) ocupa el sitio
      de la cifra a la que sustituye —entre − y + o encima, como ella— con su letra y su alto, y
      su borde va pintado por dentro para que «142.5» quepa entero; una cifra más larga se
      desplaza dentro del campo. El motivo: el campo se cierra al perder el foco, y con un toque
      en «Registrar serie» o en + lo pierde al **empezar** el toque. Si la fila cambiara de alto
      en ese momento, lo de debajo se movería antes de levantar el dedo, el toque acabaría en
      otro sitio y la serie no se registraría, sin aviso. Por eso abrir y cerrar el campo no
      cambian la fila, y como la forma no depende de la cifra, un peso escrito de otro largo (de
      97.5 a 100) tampoco.
  - **Filas que se reparten**: la marca de un récord y su fecha, el botón junto a un campo o en
    el aviso de copia, la tercera caja de la pantalla de fin, la tercera columna del ejercicio
    propio, el selector de tema de Ajustes (su texto pide 8 em; con una letra ancha a 320 px y al
    130 % el selector baja a su línea) y, pasado el 130 %, el visto de corregir una serie bajan
    de línea antes que recortar o pisar.
  - **Corregir una serie cabe en una línea con la letra de serie, con cualquier letra.** Los dos
    campos, la × y el visto van en un flex con 2 px entre ellos, no como texto con espacios cuyo
    ancho depende de la letra: con DejaVu Sans la fila pasaba 0,2 px de su sitio a 320 px, el
    visto bajaba y la fila crecía 30 px bajo el dedo. Sobran 6 px con DejaVu y 10 con Inter.
    **Y con la letra grande, hasta el 130 %**: los campos crecen con la letra (3,3 em de
    `--t-campo`) y a 320 px, al 115 y al 130 %, con las tres letras, el visto bajaba bajo el
    peso y la fila pasaba de 46 a 80 px justo al tocar la cifra (también a 360 px al 130 %).
    Corrigiendo, la columna del número dice solo «1» en vez de «Serie 1» (su sitio en la lista
    ya dice qué serie es): con DejaVu a 320 px y al 130 % sobran 13 px. Y «Serie 1» no se parte
    nunca: la columna mide al menos sus 52 px de la letra de serie y crece con una letra más
    ancha (con DejaVu, a 320 px desde el 115 %, iba en dos líneas). Prueba en
    `tests/pruebas_pantallas.js` («corregir una serie con la letra grande…», a 320, 360 y 375 px,
    al 100, 115 y 130 %, sin barras de scroll): la fila no pasa de 46 px, todo sigue en 44 y
    nadie pisa la zona de nadie; con lo anterior fallaba con las tres letras (80 px, y la zona
    del peso pisada por el visto).
  - **Las opciones de una lista caben todas**, no solo la elegida: la persona puede elegir
    cualquiera. «Ninguno / peso corporal» pasa a «Sin aparato» y «Repeticiones por lado» a «Reps
    por lado», como el stepper (§11).
  - **El doble toque no amplía sobre un control.** Botones, `role="button"`, el visto y los
    interruptores llevan `touch-action:manipulation`: dos toques rápidos en − o + son dos toques,
    no un zoom. El pellizco sigue en toda la página, y el doble toque sobre el texto también.
- **Zonas seguras**: `env(safe-area-inset-top)` en las tres cabeceras, `inset-bottom` en la barra, el pie y las hojas, y las laterales con el teléfono tumbado. El fondo va en `html`, para que al estirar la página no asome otra franja, y bajo la barra de estado hay una franja oscura en los dos temas: sus letras son blancas.

---

## 11. Voz y texto

- **Mayúscula solo al principio.** "Finalizar rutina", no "Finalizar Rutina".
- **Sin signos de exclamación** en texto de sistema. Se reservan para el momento de terminar una rutina.
- **Plurales siempre correctos**: "1 semana cumplida", no "1 semanas cumplidas". Hay un helper `plural()`; usarlo.
- **Una sola palabra para lo que se hace: «entreno»** (HU-103). Había tres («sesión», «entreno», «entrenamiento») y parecían cosas distintas. Vale para todo lo que se lee o se oye, también los avisos y las tarjetas del entrenador; por dentro (`rp_session`, los textos para el modelo) sigue «sesión». «Adaptar el entreno de hoy» y lo que se acepta al activar el asistente la dicen desde la HU-105: es otra palabra para lo mismo, no se envía nada distinto, y por eso no se vuelve a pedir el permiso. «Entrenamiento» es solo el bloque central de una rutina.
- **El número primero, la unidad después**: "22,5 kg × 8", "3 de 10".
- **El peso es el de cada mancuerna; las reps, las de cada lado** (HU-42). Con mancuernas, "Peso · por mancuerna" y "9 kg c/u × 10" (con una sola, como la sentadilla copa, "9 kg × 10": `UNA_MANCUERNA` en los de la app; en los de la biblioteca y los propios lo dicen sus pasos o su nombre, `porMancuerna`); en lo que se hace a un lado, "Reps por lado" y "10 por lado". También en un ejercicio propio, por su aparato. Todo lo escribe `fmtSet(serie, id)`: una serie no se escribe a mano. Es solo el texto: los kg movidos siguen siendo lo anotado por las repeticiones, sin doblar nada, para que se puedan comparar con los meses de antes.
- **"1 rep"**, como cualquier otro plural.
- **El % va separado de su cifra**: "10 %", "67 %". Donde la línea puede partirse justo ahí, con espacio duro.
- **Un cambio lleva su signo, y el cero no**: "+0,2 kg/sem", "−0,3 kg/sem" (con «−», no con guion), "0 kg/sem". El signo sale de la cifra ya redondeada: nunca "−0" ni "+0".
- **Dos periodos se comparan por días que existen**: "Comparado con los días 1 al 28 de febrero", también si hoy es 31.
- **Los estados vacíos invitan**, no se disculpan: "Registra tus series y aquí verás cómo evolucionas".
- **Explicar el porqué cuando se propone algo**: "Completaste las 4 series: toca subir a 12 kg" en vez de solo el número.
- **El porqué de un ejercicio, en una frase que se pueda comprobar** (HU-35): qué músculo trabaja y qué le falta sin él, o, en Casa, para qué sirve en el día a día («para levantarte de la silla sin ayuda»). Nunca un motivo de salud ni de quien la usa.
- **Los ejercicios se llaman en español** (HU-95), con el inglés entre paréntesis solo si ayuda a buscarlo: «Ángeles en la pared (wall angels)». Se quedan los que aquí ya se dicen así (press, curl, pullover). Al cambiar un nombre, el de antes va a `NOMBRE_ANTES` (en la biblioteca, `antes` y un alias): por él se sigue encontrando y no se crea dos veces.

---

## 12. Momentos

Lo que se celebra, y cuánto dura. Nada pasa de medio segundo.

| Cuándo | Qué se ve |
|---|---|
| Registras una serie | El botón dice «Serie registrada» y, a la vez, la línea entra en su sitio con un gesto de 240 ms. Después avanza el contador |
| Se acaba el descanso | El anillo late cinco veces en los últimos segundos y para; al llegar a cero destella una vez, y la serie entra sin esperarlo |
| Quedan 3, 2 y 1 segundos de un descanso o un sostén | Un tic por segundo, para no tener que mirar |
| Acaba el lado izquierdo | Suena distinto del final y el derecho arranca solo: durante 5 s el anillo dice «Cambia de lado» en vez de la unidad, y la cifra le hace sitio |
| Completas un ejercicio | El visto rebota, la fila destella casi medio segundo y encoge, las de abajo se deslizan a su sitio y el anillo avanza. La siguiente queda a la vista, con su filo más ancho un momento |
| Bates un récord | La propia serie se pinta en ámbar con el trofeo en la esquina, y se ilumina un instante al registrarla. Si además es nuevo máximo de 1RM estimado, aviso flotante con qué se superó y la marca («Récord de peso: 40 kg × 10»; fuera del guiado, también el ejercicio). **Con palabras se dice ahí y no otra vez en la fila** (HU-125), que además crecía una línea y movía lo de encima; la pantalla de fin lo reúne, con el trofeo dando un salto, y su propia vibración |
| Terminas la rutina | Una vibración propia y la ilustración, que se dibuja sola; y mientras, una tras otra y todo en menos de medio segundo, tres cifras, los récords conseguidos con su tipo y la semana: el anillo de Inicio con «Esta semana: N de M» y, si esa sesión la cumple, «Semana cumplida · R seguidas» en ámbar. Solo esa: las que vienen después la misma semana ya no lo repiten |
| Empieza una semana | Inicio cierra la anterior con una línea de cifras y una frase, en texto normal: ni ámbar, que ya salió al cumplirla, ni rojo si no se llegó. Si no se llegó dice cuánto se hizo, y «0 de 3» no se escribe nunca. «Compartir» manda como texto los entrenos de la meta, los minutos, las series y los récords, sin el peso corporal que la tarjeta sí enseña (HU-32) |
| Terminas una rutina recortada | Lo mismo, con «Versión de 30 min» debajo de «Completada». Hecha entera, cuenta como sesión completa: la medida es la lista de hoy, no la del programa |
| Terminas con ejercicios sin hacer | Antes, el aviso con lo que falta. Si terminas así, el anillo se dibuja solo hasta lo hecho y dice «Guardada · X de Y ejercicios»: nunca «Completada» |

Un récord es una serie que **ninguna anterior domina en peso y repeticiones a la vez**. Es la misma regla del panel de progreso (`prFeed`), con sus mismas excepciones —el calentamiento no cuenta, y la primera vez que se registra un ejercicio solo marca el punto de partida—. **Progreso enseña solo los de nivel 2** (HU-68): un nuevo máximo de 1RM estimado frente a todas las series anteriores o, si el ejercicio nunca llevó peso, más reps que nunca llegando al mínimo del rango. Una repetición más con ese peso se sigue viendo en su serie y en la pantalla de fin, pero no infla la cifra del mes. Y cuenta ejercicios, no veces (HU-103): dos récords en el mismo son uno, el de ahora.

Qué se superó, en este orden: **Peso máximo** (más kilos que nunca en ese ejercicio), **Mejor 1RM est.** (el 1RM estimado sube más de un 0,5 %, sin bajar del mínimo de reps del rango; se lee «Más fuerza», HU-125, y con el objetivo de salud «Tu mejor marca», HU-98; lo guardado es lo mismo) o **Más reps con X kg**; sin carga, **Más reps**. En los fondos y donde cuenta el peso corporal (§8 Progreso), el 1RM es con el cuerpo y «Peso máximo» es del lastre; repetir la misma serie pesando más no es un récord. Va en la serie y en la pantalla de fin, con el mismo rótulo. El aviso flotante sigue reservado al nivel 2 (nuevo máximo de 1RM estimado frente al historial y a las series anteriores de hoy): celebrar igual cada récord devalúa la señal. **En un día ligero, «Más reps con 55 kg» no se celebra** (HU-122): con 60 en la otra rutina, y el mismo rango, no es ir a más. Un peso máximo o un 1RM mejor, sí, se hagan donde se hagan.

**Una sola racha: semanas cumplidas.** Toda la app —Inicio, pantalla de fin, «Listo por hoy», Progreso y Ajustes— cuenta la misma cifra, la de `weekStats()`: semanas seguidas con la meta de sesiones de fuerza cumplida. Una racha de días castigaba justo los descansos que pide un programa de tres días. La semana en curso nunca resta y **suma en cuanto se cumple**: si solo contaran las cerradas, la pantalla de fin diría «Semana cumplida · 6 seguidas» e Inicio seguiría en 5 hasta el lunes. El avance de la semana va en primario, como todo progreso; solo «Semana cumplida» va en ámbar, porque eso sí es un logro, y sale una vez por semana: celebrarlo en cada sesión que sobra lo gastaría (§7). Una **semana de descanso** (§8 Inicio, HU-115) se salta: ni suma ni corta, tampoco en la mejor. La mejor racha cuenta las semanas seguidas **por fecha**, como la racha: restar milisegundos entre dos lunes da 7 días ± 1 h si entre ellos hay cambio de hora, y la partía en dos. «Mejor M» solo sale cuando hay alguna semana cumplida: en la primera sesión, «mejor 0» al lado de «0 semanas cumplidas» no dice nada, y la pantalla de fin se queda con «1 entreno en total» (§11: los estados vacíos invitan). Debajo de «Listo por hoy», con cero semanas cumplidas no se dice nada (HU-106): el primer día desanima, y la cifra ya está en «Tu semana» y en Progreso. `rp_streak` se sigue guardando igual, pero de él solo se muestra el total de sesiones.

## 13. Qué falta

- **Tipografía incrustada.** El motivo ya no es estético: `--w-bold` es 800 y buena parte de
  los Roboto instalados en Android no tienen ese peso, así que el navegador lo aproxima a 700
  y la pareja 700/800 que sostiene toda la jerarquía de §3 puede desaparecer en ese teléfono.
  Los dos argumentos que lo dejaban fuera ya no se sostienen: el modo sin conexión está resuelto
  porque el service worker precachea en install, y el peso dejó de ser excusa en v32 — retirar
  three.js liberó 226 KB comprimidos, y un `.woff2` con los dos pesos cabe en unos 30. Queda
  pendiente por falta del archivo, no de criterio.
  **Trampa al implementarlo:** `caches.addAll` es atómico, así que el `.woff2` tiene que ir en
  un `cache.add()` aparte con `catch`. Si entra en `ASSETS` y su descarga falla, el service
  worker no se instala y la app pierde el offline por completo.

**De la comparación con apps líderes (2026-09-23)** — Strong, Hevy, Alpha Progression, RP
Hypertrophy, Boostcamp, JEFIT. Ya no queda nada pendiente de esa lista. Cerrado: la descarga de una
semana (Sprint 13, HU-44), pesos disponibles (v35 para mancuernas; v36 para máquinas, con el salto de placa de cada una y el chip «Salto» del guiado), aviso de molestia articular, series de
aproximación, medidas corporales (con curva de la medida principal desde 3 medidas: cintura en
salud, brazo en masa) y resumen mensual, todo en v35; su desglose por
músculo, en el Sprint 13 (HU-46); y fotos de progreso (HU-52).

Descartado tras la comparación: calculadora de discos (no usan barra), mapa de recuperación de
Fitbod (aporta poco con PPL 3×), insignias y logros.

### Cerrado en v48 · Ajustes en una pantalla

**De 7 pantallas de teléfono a 1,2** (HU-80): 5.971 px y 1.265 palabras pasan a 1.001 px y 76 en la lista (§8), a
390 × 844. Cada tema cabe en una pantalla, menos el asistente, que pide pantalla y media. Ninguna clave guardada cambia y
no se quita ningún ajuste. **Descartado** abrir los temas en una hoja: tapa la lista, choca con las hojas que
ya salen desde ellos y no deja recargar en el sitio.

### Relevos de la biblioteca (v49)

Al unir HU-85 y HU-87 se vio que casi todos los puestos del gimnasio tenían cero o un relevo, y en el press de hombro o el
curl femoral ni salía «Cambiar ejercicio». `parecidosBib(k,id)` completa las dos hojas («Cambiar ejercicio» y
«Alternativas») con hasta seis de la biblioteca: mismo patrón y un músculo principal en común, delante los de otra estación,
dos por aparato como mucho y los difíciles al final. No propone saltos ni balanceos, nada por un calentamiento, y en
movilidad y abdomen calla, porque ahí el patrón no basta. En Casa, solo `dif:1` y sin material raro. Tocar uno lo crea
entero (`creaEjercicio`); la siguiente vez ya sale entre los propios, con su historial.

**En el gimnasio, lo que lleva aparato va antes que lo del suelo** (HU-95). Con el banco ocupado, «Cambiar ejercicio» en el
press con mancuernas enseñaba solo flexiones, y el press en máquina quedaba dos pliegues más abajo; en los fondos, solo los
del banco. Quien busca relevo ahí busca otra máquina. Cuando ninguno de los que quedan a la vista usa máquina, polea, barra
o mancuernas, y la biblioteca sí tiene alguno, ella sale abierta y delante; por encima solo quedan el principal, el de ahora
y los que eligió la persona. En `parecidosBib`, los del suelo van detrás de los demás.

**«Máquina» no es una máquina: es un tipo** (HU-99). `eq` lo comparten la prensa y la hack, o el jalón y la dominada
asistida, y por eso el entrenador decía que turnarlas «no resuelve». `ESTACION` dice qué ejercicios se hacen en el mismo
sitio; el que no sale tiene el suyo. Van juntas las poleas (es la misma torre, menos la del remo sentado), el banco con
mancuernas, la barra fija, las paralelas, el rack, la Smith y las demás de la tabla.

- **Solo se afirma lo que se sabe.** «Pide el mismo aparato» sale si los dos son de la misma estación. De uno propio sin
  dibujo, o con uno que no cuadra con su aparato, no se sabe: no avisa, y al ordenar va detrás de los de otra.
- **Con el jalón ocupado, primero la dominada asistida**, y luego las negativas; el remo, que es otro ejercicio, al final. La
  biblioteca pasa delante cuando a la vista no queda ninguno que haga lo mismo en otra estación, aunque haya otra máquina.
- **Uno propio que hace lo mismo sale aunque uno lleve peso y el otro no.** La asistida salía para el jalón solo hasta usarla
  una vez. En Casa sigue sin ofrecerse uno con peso por otro que no lo lleva.
- **Descartado** contar cuántas máquinas hay de cada una: pedirlo cuesta más de lo que resuelve.

**El relevo ocupa el puesto, no lo encoge** (HU-101). Con la prensa ocupada, tres series de 140 kg pasaban a dos de copa con
10 kg. Pasa cada vez que una máquina está ocupada, así que importa más que ninguna otra cifra de la app.

- **Las series son las del puesto**, también las ajustadas a mano y las de la descarga. Se calcula al leer (`seriesPuesto`), no
  se guarda: volver al principal deja todo como estaba, y vale para «Solo hoy», «Siempre», los turnos y el que entra por uno
  excluido. Las repeticiones, el tiempo y el descanso son los suyos.
- **De repeticiones a tiempo no se heredan**: tres series de 12 no son tres planchas. «Por lado» y a dos manos, sí.
- **Una molestia manda más.** Si al relevo le toca la zona que duele, nunca lleva más series que las suyas.
- **Un ajuste hecho en el propio relevo gana**: quien le puso 2, tiene 2.
- **El peso no se convierte.** 140 kg en una prensa no dicen cuántos son en una copa: dar una cifra sería inventarla. Si el
  relevo tiene historial, es el suyo; si no, se elige, y la línea de ayuda dice «En Prensa inclinada mueves 140 kg».
- **En un puesto pesado de pierna, primero lo que carga parecido** (`limitaAgarre`). Una sentadilla con la mancuerna en las
  manos la acaba el agarre antes que la pierna: en la prensa y el hack squat va detrás de la Smith y de la sentadilla con
  cinturón, que quedaba plegada. Solo con el gesto de rodilla: el hip thrust con mancuerna la lleva en la cadera, y arriba del
  cuerpo las mancuernas pesan. Lo que eligió la persona sigue delante.

**La ayuda de las dominadas asistidas se anota en su propio campo** (HU-104; hasta la v54 no se guardaba, a propósito). En ellas
menos es mejor, y todo lo que lee un peso supone lo contrario: como peso normal, pasar de 20 a 40 kg de ayuda sería un récord;
en negativo, restaría kilos movidos. La serie lleva `a`, los kilos de ayuda, con `w` en 0. Son las dos asistidas de la
biblioteca (`CON_AYUDA`), también las que ya se habían creado: se reconocen por su dibujo, sin tocar sus datos ni sus claves.

- **Elegirla es opcional.** Sin nada antes sale «—» y se registra igual. **0 es «sin ayuda»; sin `a`, «ayuda sin anotar».** No
  es lo mismo, y no se supone: lo de antes se lee «8 reps», como siempre.
- **Lo que trae la ayuda y lo que no son dos historias que no se comparan**, ni en récords, ni en estancado, ni en la gráfica, ni
  en el cambio de ocho semanas. La primera serie anotada es el punto de partida, no un récord. Lo decide la serie, no el
  ejercicio. La gráfica enseña la de la ayuda desde que tiene dos entrenos, y dice cuántos quedan fuera.
- **Un solo punto lo lee al revés: `cargaEf` con la serie entera.** Con ayuda devuelve `4000 / (40 + a)`, una medida que solo
  sirve para ordenar: más alta cuanta menos ayuda. No son kilos y no se enseña. De ahí salen el récord, la sobrecarga y el
  estancado sin tocarlos uno a uno. No usa el peso corporal: no hace falta haberse pesado, y engordar no cambia un récord.
- **Lo que toca hoy va aparte** (`pideAyuda`), con las reglas de `todayTarget` y en su orden: repeticiones hasta llenar el rango
  y entonces un salto menos de ayuda. Dos veces por debajo, tras un parón, en descarga y con «Más ayuda» en Progreso, un salto
  más. El salto es el de la máquina o, sin declararlo, 5 kg. De 5 se pasa a 0, y con el rango lleno sin ayuda la app dice que
  ya se puede pasar a las dominadas normales, que son otro ejercicio con su propio historial.
- **La curva sube al quitar ayuda**, y lo dice encima: que bajara al mejorar sería la única de la app que va al revés.
- **No suma ni resta kilos movidos**, y no da 1RM ni cuenta en el índice de fuerza: no se sabe cuánto levantó.
- **Los fondos asistidos, no**: no salen de relevo solos y nadie los ha pedido. Es añadir su dibujo a `CON_AYUDA`. A quien
  marcó «Lleva peso» en una asistida se le respeta: sigue siendo un peso.
- **Copia**: ninguna clave nueva. Una de antes entra igual, y una con `a` abierta en la v53 se ve como «8 reps» y conserva el
  campo. En la hoja de cálculo, columna «Ayuda (kg)» al final, y solo si hay alguna. `rp_reset` guarda `a` en vez de `w`.
- **Dictado y entrenador** la reciben en `peso_kg`: el esquema no cambia, y lo que es se dice en la fila de ese ejercicio.

**En la prensa y el hack squat también valen la búlgara y la zancada** (HU-108, `releva`, `resuelve`). Son los relevos de
siempre y no salían por dos motivos: cuentan por lado, y su gesto tiene otro nombre en la tabla de patrones.

- **El orden**: la Smith (otra estación, el mismo gesto), la búlgara, la zancada con mancuernas y la sentadilla con cinturón
  de la biblioteca; la copa, detrás, también la de talones elevados, que salía por delante de la sentadilla con barra y de las
  de a una pierna. A una pierna el agarre no manda: con la mitad del peso la pierna ya trabaja lo suyo. En el
  hack squat, que trae la Smith de fábrica, la zancada queda en «Otros parecidos».
- **Lo que ya es de la rutina va antes que lo ajeno.** Un opcional que vale por el puesto sale con los suyos y lo dice
  («Opcional de esta rutina»): la búlgara aquí, el curl concentrado en los curls y el press francés en los tríceps. Mientras
  ocupa un puesto no está en los opcionales ni se ofrece en otro; si ya se agregó, tiene su sitio y no se ofrece.
- **Las molestias siguen mandando.** Con una anotada en lo que cargan (`sinDolor`), ni búlgara ni zancada: doblan más la
  rodilla y de una en una.
- **Contar por lado ya no deja fuera a uno propio ni, en los ejercicios grandes, a uno de la app.** Un remo a una mano de la
  biblioteca salía para el remo en máquina solo la primera vez. En lo pequeño el patrón no basta: la rotación externa y las
  aperturas inversas comparten músculo y no son lo mismo. En casa, desde HU-127, también sale: ver abajo.

**En casa, la misma ayuda** (HU-127). «Cambiar ejercicio» callaba en el remo con mancuerna, la abducción con banda, los
pájaros o las aperturas con banda, y «Alternativas» sí ofrecía para ellos. HU-108 lo dejó así porque en casa no hay máquina
que se ocupe, el remo a una mano va apoyado y el inclinado no, y el botón le quita alto a la figura. Pero en casa se cambia
por otra cosa: falta la banda, algo molesta o cansa. Lo del apoyo se dice, no se esconde. Y la figura solo cede con la letra
grande en un teléfono estrecho, sin bajar de 120 px: ahí, junto a «cada lado», se quita el músculo, que ocupaba una línea.

- **Una sola regla.** Fuera del gimnasio, `candidatosCambio` admite todo lo que `releva`, y `pintaAlt` sale de ella. A un
  calentamiento solo lo releva otro, y por uno sin peso no se pide peso, salvo calentando. Girar el hombro y abrirlo dejan de
  relevarse también en «Alternativas» del gimnasio (`gira`).
- **«Más exigente» se dice y va detrás** (`EXIGE`, `masExige`). De la pared al suelo no es un relevo igual, y `harder` lo
  ofrecía sin decirlo. Tres niveles: con apoyo, sentado o acostado; normal; y con el cuerpo encima o la espalda inclinada con peso. Uno propio lleva la dificultad del suyo de la biblioteca. El remo en el marco de la puerta, que es dejarse caer hacia atrás, no se ofrece en casa con objetivo salud. La biblioteca pasa delante si
  trae uno más llevadero que los de la app: de la pared se va a las rodillas antes que al suelo. En el gimnasio no se dice:
  allí se cambia de máquina, y el peso ya lo gradúa.
- **El botón sale si la hoja tendrá algo** (`hayCambio`), también en el gimnasio: en la hiperextensión abría una hoja vacía.
  Lo de la biblioteca se mira una vez, al llegar al ejercicio (`conBib`): si entra tarde, el botón no aparece bajo el dedo.
  Se pide al empezar a entrenar. Mientras no está, en el gimnasio el botón sale igual, como siempre.
- **El calentamiento que ocupa un puesto de trabajo se queda en él** (`deCalor`): las aperturas con banda por los pájaros se
  iban al principio de la lista.
- **Sin relevo**: press de hombro, elevaciones laterales, perro de caza, Pallof, caminata del granjero, equilibrio a una
  pierna y marcha en el sitio. La biblioteca no trae otro fácil y sin material raro que haga lo mismo; sin él, no hay botón.

### Que siga rápida con los años (HU-118)

La v51 se midió con dos años de datos; las reglas que entraron después recorrían el historial otra vez. Medido con el
perfilador y la CPU frenada 4 veces, lo peor era siempre lo mismo: **leer dentro de un bucle lo que se puede leer una vez**.

- **El peso corporal se pide una vez por ejercicio** (`pesosDe`) y se pasa a `cargaEf`. Saber si `rp_bw` cambió es leerlo
  entero, y se hacía en cada serie de fondos o dominadas: registrar una con dos años de datos lo leía 938 veces.
- **Igual con el plan** (`weekStats`), **los cambios de la rutina** (`routineBuckets`) y **lo que duele** (la hoja de agregar).
- **El buscador se prepara con la primera letra.** `BIB_IGUAL.hay` mira de una vez si un nombre trae alguna de las 18 frases
  que se juntan («peso muerto», «a una mano»); casi ninguno, y ahí se acaba. Si se añade una frase, entra sola.
- **Sin guardar nada nuevo en memoria.** Todo se lee otra vez en cada pantalla, así que otra pestaña, un Deshacer o una copia
  restaurada no pueden enseñar un dato viejo.
- **La prueba cuenta, no cronometra** (`pruebas_rapida.js`): una pantalla no puede leer más veces con dos años que con dos
  meses. Los milisegundos dependen de la máquina; las lecturas, no.
- **La batería:** con la app quieta solo gastaba el anillo del descanso (`--dur-tick`, §7). Las figuras las mueve la tarjeta
  gráfica sin despertar a la página. **La pantalla se queda encendida hasta el resumen, no con él** (`quiereLuz`): ese
  también es `#guided`, y con el teléfono en el banco no se apagaba nunca. El ajuste dice «Solo mientras haces una rutina».
- **Lo que no se tocó porque ya estaba bien:** registrar una serie, el calendario, Ajustes, la memoria en una sesión de dos
  horas y la descarga (al volver a abrir, dos archivos).

### Publicar v65

`VERSION` pasa a «v65 · todo se mueve, y en una hora», el código a `app-v65.js` y **`CACHE` sube a `mi-rutina-v53`**. Son 83 archivos nuevos en
`figs/`; los de antes no cambian y su caja tampoco: el que se rehizo, `cable-standing-hip-adduction-2.js`, va aparte (`FIGNUEVA`). Sin claves nuevas.

### Publicar v64

`VERSION` pasa a «v64 · cada serie en su día», el código a `app-v64.js` y **`CACHE` sube a `mi-rutina-v52`**. Sin claves nuevas.

### Publicar v63

`VERSION` pasa a «v63 · en su sitio», el código a `app-v63.js` y **`CACHE` sube a `mi-rutina-v51`**. Sin claves nuevas.

### Publicar v62

`VERSION` pasa a «v62 · nada se pierde», el código a `app-v62.js` y **`CACHE` sube a `mi-rutina-v50`**. Sin claves nuevas: las copias de
antes y las de ahora entran en las dos versiones.

### Publicar v61

`VERSION` pasa a «v61 · de corrido», el código a `app-v61.js` y **`CACHE` sube a `mi-rutina-v49`**. Clave nueva, opcional:
`rp_planes` (HU-133), qué plan había cada día en las últimas cuatro semanas; va en la copia. Una copia de ahora abierta en la v60
entra, y esa clave se queda fuera sin más.

### Publicar v60

`VERSION` pasa a «v60 · a la vista», el código a `app-v60.js` y **`CACHE` sube a `mi-rutina-v48`**. Campo nuevo, opcional:
`rp_prefs.mediasNo` (HU-129), que va en la copia. Una copia de ahora abierta en la v59 entra entera.

### Publicar v59

`VERSION` pasa a «v59 · sin trabas», el código a `app-v59.js` y **`CACHE` sube a `mi-rutina-v47`**. Una clave nueva, `ia_notas`
(«Lo que sé de ti»), que no va en la copia. Campos nuevos, todos opcionales: `arma` en las rutinas que armó la app,
`rp_prefs.planQuita`, `serBase` y `serBaseDone` en el historial, y `par` y `sinFig` en los ejercicios propios. En `rp_semana`, `""` es
«nada, solo esa vez» y `null` un día nuevo que ya había pasado. Una copia de ahora abierta en la v58 entra entera.

### Publicar v58

`VERSION` pasa a «v58 · a tu medida», el código a `app-v58.js` y **`CACHE` sube a `mi-rutina-v46`**. Ninguna clave nueva de
guardado y ningún campo nuevo: lo que arma la app (HU-117) se guarda como cualquier rutina, y la reserva que frena (HU-116) ya
se anotaba. Una copia de ahora abierta en la v57 entra entera.

### Publicar v57

`VERSION` pasa a «v57 · con cabeza», el código a `app-v57.js` y **`CACHE` sube a `mi-rutina-v45`**. Ninguna clave nueva, y un
campo: `reps`, las repeticiones que tenía puestas la rutina, en los registros de `rp_logs` (HU-112; un entero de 1 a 100, y lo
que no lo sea lo quita `LIMPIA`). Sin él, el rango del ejercicio, como antes. Cambia de significado un 0 en `rp_weekgoal`: es
una semana de descanso (HU-115); antes no se guardaba ninguno. `rp_semana` conserva cuatro semanas en vez de una. Una copia de
ahora abierta en la v56 no da error, pero allí una semana de descanso suma en la racha en vez de no contar.

### Publicar v56

`VERSION` pasa a «v56 · a prueba de todo», el código a `app-v56.js` y **`CACHE` sube a `mi-rutina-v44`**. Ninguna clave nueva, y
tres campos: `planDesde` y `planHasta`, el día en que se puso y se vació el plan, en `rp_prefs`, y `eraParte` en lo contado a
mano de `rp_history` (HU-110). Sin ellos, como antes. Una copia de ahora abierta en la
v55 no da error y lo conserva.

### Publicar v55

`VERSION` pasa a «v55 · pulido», el código a `app-v55.js` y **`CACHE` sube a `mi-rutina-v43`**. Ninguna clave nueva, y dos
campos: `a`, los kilos de ayuda, en las series de `rp_logs` y en `rp_reset` (HU-104), y `completa`, en las entradas de
`rp_history` (HU-106). Una copia de antes entra igual; una de ahora abierta en la v54 no da error y conserva los dos.

### Publicar v54

`VERSION` pasa a «v54 · con criterio», el código a `app-v54.js` y **`CACHE` sube a `mi-rutina-v42`**. Ninguna clave nueva:
las copias de antes y las de ahora son iguales.

### Publicar v53

`VERSION` pasa a «v53 · se ve y se encuentra», el código a `app-v53.js` y **`CACHE` sube a `mi-rutina-v41`**. Ninguna clave nueva:
las copias de antes y las de ahora son iguales.

### Publicar v52

`VERSION` pasa a «v52 · a tu ritmo», el código a `app-v52.js` y **`CACHE` sube a `mi-rutina-v40`**. Entra `rp_semana`
(HU-96): en la copia, en la validación al importar y en «Deshacer». Una copia anterior entra igual.

- **`tests/publicado.py`** corre en cada PR y falla si cambia algo que los teléfonos ya guardaron sin cambiar de nombre o de caja.
- **Si el código tarda más de 15 s** la página lo dice (`faltaCodigo(true)`), y si al final llega, el aviso se va
  (`hayCodigo`). «Reintentar» pide antes el archivo sin la caché del navegador: con un error guardado, recargar lo repetía.
- **Lo que gasta el texto fijo del entrenador** está a unas 500 letras de su tope (60.000, `pruebas_entrenador.js`). Otro
  tipo de cambio pide antes recortar.

### Publicar v51

`VERSION` pasa a «v51 · más rápida» y **`CACHE` sube a `mi-rutina-v39`**. El código sale de `index.html` a
`app-<versión>.js` (HU-94) sin cambiar una línea: el navegador guarda compilado un archivo aparte, y el de dentro de la
página lo vuelve a leer en cada apertura. Con dos años de datos y en un computador frenado a propósito, abrir pasa de 0,86 a 0,60 segundos (un tercio menos), y entrar en Progreso, de 0,29 a 0,23.

- **El nombre lleva la versión** y la página pide el suyo: nunca se mezclan una página y un código de versiones distintas.
  `sw.js` guarda los dos juntos o ninguno (v49). Al publicar otra versión se renombra y se cambia en la página y en `ASSETS`.
- **Lo ya publicado no cambia con el mismo nombre.** El código sale siempre de la copia del teléfono: un arreglo en
  `app-v51.js` no llegaría nunca a quien ya tiene la v51. Cualquier cambio, por pequeño que sea, lleva versión nueva
  («v51.1 · …», `app-v51.1.js`) y otra `CACHE`. Lo comprueba `tests/publicado.py` en cada PR, contra `main`.
- **Si el código no llega,** `faltaCodigo()`, que sí va dentro de la página, lo dice y deja reintentar.
- **Lo que se queda dentro:** el estilo, el tema antes de pintar y ese aviso.
- **Descartado:** un solo comparador de nombres en vez de `localeCompare` en cada orden. En Progreso, con dos años de datos,
  la mejora no se distinguió del ruido.

### Publicar v50

`VERSION` pasa a «v50 · tu entrenador» y **`CACHE` sube a `mi-rutina-v38`**: entra `entrenador.js`, que se guarda al
instalar y va por la red primero, como `index.html`. Los datos no cambian de forma. El permiso del asistente pasa a la
versión 3 y se pide otra vez, porque el entrenador envía más que las funciones de antes.

- **En la rutina, arriba queda un solo acceso a la IA.** «Dictar series» y «Adaptar el entreno de hoy» bajan al pie, junto
  a «Editar rutina». No se quitan: gastan unas cinco veces menos que una charla y tienen su propia rejilla para corregir.
- **«Tirón» es una lesión y también una rutina.** El aviso de dolor lo contaba siempre como lesión, y no se podía pedir
  nada para ese día. `detectarDolor` quita lo que de seguro es la rutina («el día de tirón») y lo que queda es dolor si se
  lee como tal («un tirón», «tirón en la espalda»). Lo dudoso, dolor.
- **El cuidado se quita con un toque, no con una frase.** Mientras cuida algo, encima del campo dice «Cuidando: hombro ✕»
  (`entCuidaHTML`, `entLibera`). Leer «ya no me duele» falló de todas las formas: hablaba de la otra rodilla, de la zona de
  al lado o de solo un rato, y levantaba lo que no era. Ahora esa frase enseña dónde se quita. Una hernia, una cirugía o un
  mareo se quitan con «Ya me vio un médico». Y como una falsa alarma cuesta un toque, ante la duda se cuida.
- **Lo de hace años no es lo de ayer (v59).** «Me operaron la rodilla izquierda en 2019, tenlo en cuenta» cuidaba todo el
  cuerpo y rechazaba hasta un curl. `entHaceAnos` la trata como una molestia: cuida esa zona, y se quita con la ✕. Es una
  lista cerrada, como `ENT_NOTIENE`: la frase entera dice qué fue, en qué brazo o pierna y cuándo (dos años atrás o más, o
  «de niño»), y el resto del mensaje es un saludo o un pedido. La primera versión buscaba una fecha vieja y descartaba con
  una lista de señales («todavía», «ahora»): de 59 frases que eran de médico se colaban 50 («hace 3 años que no entreno»,
  «y se me traba»). Lo que no encaja cuida todo, como antes; cuesta un toque.
- **Mandar al médico pasa siempre**; decir que no hace falta, nunca (`ENT_MANDA`, `ENT_NOMANDA`). Con dolor tampoco salen
  remedios, con qué cambiarlo ni «se te pasa».
- **Dos pestañas:** cada cambio de rutinas lee antes lo guardado (`conLista`), porque la memoria puede ser de antes y
  escribirla borraba lo de la otra.
- **«Deshacer» repone solo lo que ese cambio tocó,** y un ejercicio creado que ya tiene series se borra en suave: su
  historial no se queda sin nombre.
- **Los relevos avanzados de la biblioteca lo dicen,** y fuera del gimnasio no se ofrece uno con peso por uno que no lo lleva.
- **El código seguía dentro de `index.html`.** Separarlo (HU-94) fue en la v51, sola: es el cambio con más riesgo de dejar
  la app sin abrir, y así se puede volver atrás sin perder el entrenador.

### Publicar v49

`VERSION` pasa a «v49 · tus rutinas, a tu medida» y **`CACHE` sube a `mi-rutina-v37`**: `figuras.js` desaparece, entran
`biblioteca.js` y `figs/`, que va en su propia caja (`figuras-mi-rutina-1`). Los datos ganan `rp_rutinas`, que solo existe
si se edita o se crea una rutina. `sw.js` ya sabe guardar juntos una página y su `app-<versión>.js` (HU-94), aunque esta
versión todavía no lo usa: tiene que llegar a los teléfonos antes que la que separa el código.

### Publicar v48

`VERSION` pasa a «v48 · más simple y más clara» y **`CACHE` sube a `mi-rutina-v36`**, porque cambian `sw.js` y
`ASSETS` (entra `anatomia.js`). Los datos no cambian de forma; en `rp_prefs` se añade `cuerpo` (`"h"` o `"m"`).

### Cerrado en v48 · lo menor de la revisión de v47

  - **Restaurar aparta antes lo dañado que nadie había leído aún.** Unas notas o unos vistos ilegibles se iban sin aviso
    al restaurar; lo que la app lee al abrir ya se apartaba.
  - **Con otra versión instalándose no se borra ninguna caja**: la que estaba en uso borraba la nueva a medio llenar y
    había que bajarla dos veces.
  - **«Buscar actualización» mira solo el registro de esta app.** Si otra del mismo origen tenía una versión en espera,
    cada pulsación tardaba 20 s.

### Cerrado en v47 · coherencia

**Lo que decía este documento y lo que hacía la app** (HU-61). Los veinte hallazgos de la auditoría de
coherencia, mirados otra vez en pantalla, en claro y en oscuro, a 320, 360 y 390 px.

| Hallazgo | Hoy |
|---|---|
| Q-06 · Postura y cuello con el mismo color | Ya resuelto en HU-69: una entrada, «Postura y cuello», y un solo punto |
| Q-07 · Blanco a mano sobre el primario | Ya resuelto: los tres estados elegidos usan `--on-primary` |
| Q-08 · Orden de Progreso | Ya resuelto en HU-68: `PROG_ORDEN` |
| Q-09 · Rojo y ámbar fuera de su significado | **Arreglado**: avisos, punto débil, «Opcional», bajadas y barras que no llegan, en neutro; molestia, en tinte cobalto; el icono del aviso flotante, en celeste salvo en el récord |
| Q-10 · La fila «siguiente» al marcar | Ya resuelto en HU-73: `updateNextEx` cambia figura y filo |
| Q-11 · Bloques fuera del margen | **Arreglado** lo que quedaba: los títulos de Calendario y Progreso empezaban 16 px más adentro que su tarjeta. El aviso de copia y la pista del riel ya estaban |
| Q-12 · La unidad del peso aparece y desaparece | Ya resuelto en HU-66: la unidad va en el rótulo y la serie la escribe `fmtSet` |
| Q-13 · Récords devaluados | Ya resuelto en HU-68: `prReales` |
| Q-14 · Sesión corta que no cuenta | Ya resuelto en HU-65: «Para que cuente en tu semana, registra al menos N ejercicios más» |
| Q-15 · Importar mezcla | Ya resuelto en HU-67: la hoja con las dos salidas |
| Q-16 · Recordatorios que prometen de más | Ya resuelto en HU-67 y HU-28: dice que cuentes con ellos solo con la app abierta, y no queda un emoji |
| Q-17 · Opcionales sin contraste | Ya resuelto en HU-62: sin `opacity` |
| Q-18 · Más de un primario | Ya resuelto en HU-62. **Arreglado** uno suelto: «Añadir» de Recordatorios pasa a secundario |
| Q-19 · Textos de la tarjeta de hoy | Ya resuelto en HU-64 |
| Q-20 · Vacíos de Progreso | Ya resuelto en HU-68: `tarjetaVacia` |
| Q-21 · Errores de voz | Los de la lista ya estaban. **Arreglado** lo que apareció al mirar: «10%» junto a «10 %», «el 1-31 de febrero» y un ritmo de peso con guion o con «+0» (§11) |
| Q-22 · Hoja de fin | Ya resuelto en HU-65: «kg movidos», «Descartar» en rojo y preguntando en la hoja |
| Q-23 · Escala incumplida | **Arreglado**: los radios en px pasan a su token, y §3 y §4 dicen lo que rige y dónde. La letra ya salía toda de tokens |
| Q-24 · Animaciones de más de medio segundo | Ya resuelto en HU-70: tokens y su prueba |
| Q-25 · Deriva de este documento | **Arreglado**: §1 a §6, §8 y §11 al día; y el filo de 1 px, en las seis tarjetas a las que les faltaba |

  - **Un músculo que no llega va en neutro, sin escalón al 60 %.** Rojo por entrenar poco regaña, y ámbar
    decía «logro» justo donde no lo hay. Lo largo de la barra y la cifra ya dicen cuánto falta.
  - **No se han pasado a la escala los rellenos internos** (unos 200): mover cada uno 1 o 2 px no lo nota
    nadie y arriesga cada pantalla. La escala rige entre bloques (§4).
  - **De paso:** la primera semana del mes era más alta que las demás; la línea que separa las rutinas de
    Inicio salía doble en claro; la nota de un bloque iba pegada a su cabecera; y «Adaptada hoy» usaba un
    color que no existía.
  - **Pruebas:** `pruebas_coherencia.js` lee las reglas del CSS y falla si el ámbar o el rojo salen en un
    sitio que no esté en su lista, si una variable no existe o si un radio va en px.

### Cerrado en v47 · accesibilidad

HU-59. Los hallazgos eran de octubre; cada uno se volvió a mirar en el navegador o en el código. Las pruebas están en
`tests/pruebas_accesibilidad.js`, y se vieron rojas antes de arreglar.

| Hallazgo | Qué se hizo |
|---|---|
| A11Y-03 · blanco fijo sobre `--primary` | Los tres textos ya usaban `--on-primary`. **Arreglada** la bola del interruptor encendido, que seguía en blanco |
| A11Y-04 · interruptor, bordes de campo y foco sin 3:1 | **Arreglado**: `--ctl-line` en campos y carril; el foco, un contorno `--foco` |
| A11Y-05 · mapa de 12 semanas solo por el tono | **Arreglado**: tres formas, y el mapa se lee en una frase. La leyenda del calendario ya estaba (HU-69) |
| A11Y-06 · hojas que no se quedan el foco | **Arreglado** en todas: título, `inert`, Escape y vuelta |
| A11Y-07 · el foco se pierde y el reloj se lee entero | **Arreglado**: `cuidaFoco()` y `dice()` |
| A11Y-08 · etiquetas que tapan el valor | **Arreglado** en peso, reps, series, semana, calendario y tema |
| A11Y-09 · controles de menos de 44 px | **Arreglado**: cinco familias más y cuatro con alto de verdad. **Descartados** los dos enlaces de los créditos: van dentro de una frase |
| A11Y-10 · botones dentro de un botón | **Arreglado**: el botón es el nombre. También al corregir una serie, que metía los campos en uno |
| A11Y-11 · curvas y anillos sin texto | **Arreglado**. La barra del guiado y su «4/14» ya estaban; la letra de los ejes va en otra rama |
| A11Y-12 · campos sin etiqueta | **Arreglado**: los cinco, y el video |
| A11Y-13 · sin encabezados ni título | **Arreglado** |
| A11Y-14 · avisos de 2,6 s y figuras sin fin | **Arreglados** los avisos. El trazo final y el destello ya duraban menos de medio segundo (HU-70). **Descartado** parar las figuras: §15 las quiere en bucle y con menos movimiento no se mueven |
| A11Y-15 · DISENO desfasado y `.timer.rest` | §9 ya estaba bien. **Arreglados** §10 y la regla muerta, borrada |
| De la revisión de la v46 · el foco cae al principio en el asistente y en las fotos | **Arreglado**: al pedir, recibir, aplicar o cambiar de pose, de fecha o quitar una foto se queda en su bloque |
| Visto de paso · las cifras de la curva sobre la tarjeta oscura de Progreso, a 2,98:1 en claro | **Arreglado** con `--hero-mut`; la prueba de contraste ya mira también las letras de los dibujos |
| Visto de paso · el relleno de esa curva, casi blanco en claro, y sus líneas de fondo, blancas | **Arreglado**: `.heroP svg` usa celeste translúcido; la tarjeta es oscura en los dos temas |

Decisiones:
  - **El aviso con Deshacer también se va solo**, a los 7 s. Uno que se queda tapa la pantalla en plena
    serie, y lo que deshace se puede volver a hacer a mano.
  - **«Guardado. Sigue cuando quieras» se queda en 2,6 s**: sale al salir del guiado y no pide nada.

### Cerrado en v47 · deudas y seguridad

**Del equilibrio con ojos cerrados se vuelve** (HU-41). La app lo subía sola y no había forma de bajarlo: es el
único sitio donde una propuesta que no encaja puede acabar en una caída.
  - **No vuelve a subir sola, nunca.** Cualquier plazo sería un número inventado, y la app no sabe cómo fue: solo
    sabe que alguien dijo que no. `rp_doses[k][id].bajo` guarda el día en que se bajó; con él, `subeTiempos` se
    para en los ojos abiertos. «Probar con ojos cerrados» lo quita, y no sale ese mismo día: quedaría bajo el
    dedo que acaba de bajarlo, y para arrepentirse está Deshacer.
  - **Vale en todas las rutinas que lo tuvieran así**: quien no se siente firme en una, tampoco en otra.
  - **Con la cuenta en marcha la para y no anota nada.** Esa serie se empieza otra vez, ya con los ojos abiertos.

**Un registro raro ya no se lleva la pantalla ni la copia.** `jget` y `importData` miraban la forma de cada clave
por fuera; por dentro, una serie nula o un `rp_rem` sin horas dejaban Ajustes o el historial a medio pintar.
  - **`LIMPIA`, una tabla por clave, en los dos sitios comunes**: al leer y al importar. Las pantallas no preguntan.
    `logsLimpios`, que solo corría al importar, es ahora su entrada `rp_logs`.
  - **Se arregla lo que se entiende** (una fecha en número, unos pasos escritos como un solo texto, las horas como
    objeto, la fecha del historial a partir de `iso` o al revés) **y se quita solo lo que no**: esa serie, ese
    pesaje. Una copia deja de rechazarse o de romper por un registro malo.
  - **Una lista en la que no queda nada legible no es «ninguno»**: en aparatos, grupos y mancuernas es como no
    haber elegido. La lista vacía de verdad se respeta.
  - **Lo raro que no rompe nada se queda**: una hora de aviso ilegible se ve en Ajustes y se quita con su botón, y
    una sesión del historial sin ninguna fecha sigue contando para la hora habitual.
  - Con lo que escribe la app no cambia una coma: una copia buena, con todas las claves, va y vuelve idéntica.

**Un toque de más no anota una molestia, y borrar no cierra el ejercicio.**
  - **«Molestia» no oye durante `DOBLE_MS`** tras un toque que pintó algo bajo el dedo, y cada toque que no cuenta lo
    alarga `QUIETO_MS` (`dolorT`). Queda donde estaban «Saltar ejercicio» y «Continuar», y un toque doble lento o uno
    triple apuntaba un dolor que baja el peso de la próxima vez. Es solo para ella: el resto del guiado vuelve a oír
    a los `SERIE_MS` de siempre, que es lo que nota quien va deprisa.
  - **Al borrar una serie, el paso vuelve a la primera que falta**, con el peso y las repeticiones que había puestas.
    Desde la última, anotar otra cerraba el ejercicio con una de menos. «Deshacer» devuelve también el paso.

**Lo que se corta, se pisa o se calla.**
  - **El riel de la semana parte el nombre con guion** en vez de cortarlo: «Descanso» no cabe en una línea ni a
    412 px, y «Fuerza A» y «Fuerza B» se leían igual. La columna gana una línea solo cuando hace falta.
  - **En la curva, el mínimo del eje y la última fecha tienen 4 px más entre sí**: van en la misma esquina.
  - **La cifra se aparta del punto** (HU-95). El máximo y el mínimo se escriben a la derecha; si el punto final
    o el aro del máximo caen ahí («114,7 pts»), la cifra pasa a su izquierda.
  - **«Fuerza est.» no pinta un cero cuando no puede estimar.** La regla sigue igual (series con peso de 12
    repeticiones o menos), pero la sesión que no la cumple se queda fuera de la curva y debajo se dice cuántas son.
    Antes bajaba a 0 kg, como si se hubiera perdido la fuerza. La mini curva, sin dos sesiones que estimar, usa el peso.
  - **«1 rep», también en la curva, su récord y lo dictado.** `fmtSet` ya lo decía bien.

**El aviso de deshacer una serie ya no tapa ningún control al salir**, tampoco a 320×568 ni a 360×640 con la letra
al 130 %. Si entre los controles no cabe, el sitio de la fila borrada se queda abierto y el aviso va ahí
(`abreHueco`): lo de debajo ni se mueve. El hueco sigue hasta el siguiente repintado, para no mover la página cuando
nadie la toca. Queda abierto lo de siempre al desplazar mientras dura: puede pasar algún control por debajo, y sale
al seguir desplazando.

**«Volver a incluir» no quita nada de lo hecho** (HU-18).
  - **Una semana cerrada en dos medias sesiones sigue cerrada.** Se mide con la lista de aquel día, y al volver a
    incluir se olvidaba desde cuándo faltaba el ejercicio. Las sesiones que iban a dejar de llegar guardan en el
    historial cuántas lo hicieron juntas (`juntas`, `guardaJuntas`); si se borra una de ellas, ya no cuentan.
  - **Lo dictado de un excluido se ve ese día aunque se vuelva a incluir**: en la rutina («solo hoy»), en el
    guiado y en la hoja de fin. No se agrega a la rutina: mañana no está.

**La prueba del toque doble en «Lo que queda» falla si se quita la guarda.** Solo tocaba el botón fijo, que tiene
además la suya de 700 ms, y pasaba igual sin `pintadoT`. Ahora toca también el + de las repeticiones y, tras «Saltar
ejercicio», espera a que la del botón se acabe.

**La página solo puede hablar con la API de Claude** (política de contenido, CSP). La clave vive en el teléfono: si
algo inyectado llegara a correr, que no la pueda mandar a cualquier sitio.
  - **Qué deja**: conexiones a la propia app y a `api.anthropic.com`; imágenes propias, `blob:` y `data:` (las
    fotos); un marco, el de `www.youtube-nocookie.com`. Ni formularios, ni `<base>`, ni `<object>`, ni `eval`.
    Usar otro dominio obliga a añadirlo al `<meta>` de `index.html`, o el navegador lo corta.
  - **Qué no hace.** La página lleva scripts y `onclick` escritos en ella, así que necesita `'unsafe-inline'`: no
    impide que algo inyectado corra ni que lea lo guardado, solo le cierra las salidas corrientes. No corta que la
    página navegue a otra dirección con el dato detrás, ni algo que use la propia API. La primera defensa sigue
    siendo `esc()` y `sinCodigo()`.
  - **Las pruebas la llevan puesta**: cualquier choque es un error de la prueba. `run.py` solo añade
    `'unsafe-eval'` a la copia que sirve, porque el arnés lee la app con `eval`.

**Dos detalles de la v46.** «Volver a la de siempre» trae el original también si se cambió A por B y luego se quitó
B: primero vuelve lo quitado y después se deshacen los cambios; antes dejaba B y decía que era la de siempre. Y en
lo que hoy se cambió por otro, «Seguir con B» solo sale si B está en los pasos de hoy: con la versión corta podía
haber quedado fuera, y el botón no hacía nada.

**Cinco detalles de la v45.**
  - **El descanso dice el sostén que se acaba de hacer**, también al repetir uno anterior con la flecha.
  - **«Cambié de banda» con una sesión ya guardada ese día** cuenta desde después de ella y no desde mañana:
    `rp_prefs.banda` guarda entonces la fecha y la hora de esa sesión (`fecha+t`), así que lo de hoy con la
    nueva ya es de donde parte la próxima propuesta, y la sobrecarga no lo compara con la vieja.
  - **Crear un ejercicio propio es todo o nada**: si no cabe en la rutina no se crea, se dice y la hoja sigue.
  - **«c/u» solo si hay dos mancuernas** (§11). En un ejercicio propio no se sabe: se queda como estaba.
  - **«Aguantaste todo dos sesiones» sale si los sostenes guardados lo dicen**; con un tiempo puesto a mano o de
    antes no se dice nada.

### Cerrado en v47 · robustez

HU-60. Cada hallazgo se volvió a comprobar en el código de v46. Las pruebas están en
`tests/pruebas_robustez.js` y `tests/pruebas_sw.js`, y se vieron rojas antes de arreglar.

| Hallazgo | Qué se hizo |
|---|---|
| HU04-04 · `figuras.js` bloquea el arranque | **Arreglado**: se pide con Inicio ya pintado; al llegar, `figurasListas()` cambia solo los dibujos a la vista. Desde HU-85 ya no hay `figuras.js`: se piden una a una |
| HU04-05 · `rp_logs` se analiza varias veces por serie | **Arreglado**: `jlee()` recuerda `rp_logs` y `rp_history` mientras el texto guardado sea el mismo |
| HU04-06 · `rp_checks` crece sin tope | **Arreglado**: `podaVistos()` deja 14 días, como `rp_logged`, y el de la sesión abierta. **Descartado** leerlo una vez por lista: con 14 días ya no pesa |
| HU04-07 · actualizar sin red deja la app sin copia | Lo de volver a bajar las figuras ya estaba (v36). **Arreglado** el resto: sin red no se borra nada y se dice |
| HU04-08 · se borran cachés de otras apps | **Arreglado** en `sw.js` y en el botón: solo las `mi-rutina-*` |
| HU04-09 · los topes borran en silencio | **Arreglado**: avisa desde el 95 %, en Inicio y en Ajustes. **Descartado** subir los topes o resumir lo viejo: lo que falta es guardar la copia |
| HU04-10 · si el cierre falla, la sesión se borra | **Arreglado**: guardar es todo o nada, y la que falla se aparta en `rp_session_huerfana` |
| HU04-11 · si falla compartir, no hay copia ni aviso | **Arreglado**: se descarga y lo dice. También la hoja de cálculo |
| HU04-12 · un JSON dañado se pierde al escribir | **Arreglado**: `aparta()` lo copia tal cual a `rp_corrupto_<clave>`. Además, un dato dañado hacía que la copia entera no se pudiera restaurar |
| HU04-13 · un `index.html` viejo de la caché HTTP | Al navegar ya estaba (v37). **Arreglado** en el precacheo y en lo que no es navegar |
| HU04-14 · dos iconos huérfanos | **Arreglado**: borrados |

Medido con Chromium y la CPU cuatro veces más lenta, en milisegundos, con datos inventados: postura cada
día y gimnasio tres veces por semana. Lo demás de v47, sin esta historia → con ella:

| | 1 año | 3 años | 5 años |
|---|---|---|---|
| Inicio a la vista, al abrir (mediana de 15) | 423 → 393 | 601 → 525 | 664 → 590 |
| Volver a Inicio | 53 → 14 | 132 → 29 | 179 → 35 |
| Abrir una rutina | 101 → 58 | 177 → 74 | 237 → 68 |
| Marcar un visto | 11 → 4 | 25 → 5 | 40 → 5 |
| Pintar un paso del guiado | 144 → 29 | 329 → 31 | 501 → 29 |
| Registrar una serie | 24 → 2 | 67 → 3 | 95 → 3 |
| Saltar el descanso | 113 → 28 | 267 → 29 | 398 → 27 |
| Progreso | 90 → 49 | 218 → 115 | 322 → 148 |
| Cerrar la rutina (mediana de 9) | 58 → 55 | 159 → 169 | 222 → 226 |

Cerrar no mejora: guarda, y hay que volver a leer. Las demás son con lo guardado ya leído una vez; la primera
lectura tras abrir o guardar sigue pagando un análisis. En la primera visita, con 1,6 Mb/s y sin comprimir,
Inicio pasó de 14,8 a 4,2 s (medido sobre v46).

Decisiones:
  - **`loadLogs()` y `loadHist()` son solo para leer.** Dan el mismo objeto a todos. Quien vaya a cambiarlo
    parte de `jget()` o de `logsWrite()`: así, si no cabe, la pantalla no enseña algo que no se guardó.
  - **Se compara el texto, no un contador**: vale también lo que escriba otra pestaña o una copia.
  - **Leer tiene un solo camino**, `jtexto()`: entender el texto, mirar su forma y pasarle `LIMPIA`. Si algo se queda
    fuera, la clave entera o un registro, se aparta el original una vez: lo siguiente que se guarde ya no lo lleva.
    Lo que solo se arregla (una fecha en número, un hueco en una lista) ni se aparta ni se avisa. Al restaurar una
    copia se limpia sin apartar: el original es el archivo.
  - **La sesión apartada no se reintenta sola.** Volvería a fallar igual; va en la copia, entera.

### Cerrado en v47 · de la revisión independiente

  - **Al registrar una serie o iniciar un tiempo, el foco ya no se va al principio de la página.** El botón que confirma
    lleva `aria-disabled` y no `disabled`, que soltaba el foco; y `ponFoco` da por perdido el de un control recién
    escondido. Las pruebas de HU-59 no lo vieron porque ninguna registraba con el foco en el botón.
  - **Con todas las series hechas, borrar una y deshacer vuelve a «Corrigiendo la serie N»**: anotaba una de más.
  - **Deshacer «Volver a ojos abiertos» devuelve solo el nivel**, no las series que se cambiaron entretanto.
  - **Un sostén con algo hecho y luego saltado no se cuenta como saltado**, y dos sesiones enteras de la misma rutina
    el mismo día cuentan dos en Constancia, como en Inicio.
  - **El punto de miles, también en la curva de volumen y en el calendario.**
  - **«Buscar actualización» podía dejar el teléfono sin ninguna copia**, y sin red la app no abría. Vaciaba todas las
    cajas mientras se instalaba la versión nueva, también la nueva, y al activarse se borraba la última. Ya no quita
    nada (la app se pide siempre a la red primero, sin la caché HTTP) y espera hasta 20 s a que la nueva se instale.
    En `sw.js`, **la caja vieja solo se borra cuando la nueva está entera** (`jubila`, al activarse y en cada apertura).
    Probado con un service worker de verdad, de v47 a una siguiente, a varias velocidades y cortando la red a mitad:
    siempre abre sin conexión. **De v46 a v47 con el botón aún puede pasar** si la red se corta justo después de
    pulsarlo: el que vacía es el botón de v46, que ya está en los teléfonos, y se cura al volver la red. Abriendo la
    app con red, sin el botón, no pasa.
  - **Un segundo daño en la misma clave se aparta al lado** (`rp_corrupto_<clave>_2`…): se perdía sin aviso.
  - **Restaurar una copia ya no borra lo apartado en el teléfono**: se queda, junto a lo que traiga ella.
  - **Una sesión apartada lleva sus vistos** (`checks`): viven en otra clave que se poda a los 14 días.

### Criterio de entrenador (HU-93)

  - **Equilibrio en las tres rutinas de Casa**, no solo en una: la OMS (2020) y las guías de caídas (2022) piden tres o
    más días por semana. Va al acabar de calentar, antes del cansancio, y suma 2 minutos.
  - **`press_frances` y `vuelos_posteriores_ligeros` ya cuentan en Progreso**: faltaban en `MUSC`. Desde HU-97 una prueba
    recorre los de la app y los 384 de la biblioteca: ninguno sin músculo, y el que registra series suma al suyo.
  - **Las metas de series son un norte, no un mínimo.** El efecto se nota desde unas 4 por semana; 10 o más es lo que se
    recomienda para buscar el máximo.

### Publicar v47

`VERSION` pasa a «v47 · más firme y accesible» y **`CACHE` sube a `mi-rutina-v35`**, porque cambia
`sw.js`. Los datos de siempre no cambian de forma: una copia de v46 entra igual. Solo se añaden lo apartado
(`rp_corrupto_<clave>`, `rp_session_huerfana`), `bajo` en las dosis y `juntas` en el historial.

### Cerrado en v46

**«Tengo 30 minutos»** (HU-47). Con poco tiempo se saltaban ejercicios al azar, casi siempre los del
final, y la sesión salía «guardada a medias». Ahora la app recorta, con un orden que protege lo
importante (§8 Detalle de rutina), y la versión corta hecha entera cuenta como lo que es.
  - **Se calcula al elegirla y se queda.** Si después agregas, cambias o subes una serie, eso manda y la
    cabecera dice los minutos reales. Rehacer el recorte a cada cambio quitaría cosas sin pedirlo.
  - **Con 30 min queda un entreno, no dos ejercicios** (HU-114). El orden de la v46 dejaba el calentamiento
    entero y quitaba ejercicios desde el final antes que series: Pierna a 30 min eran 10 min de calentamiento y
    dos ejercicios, 7 series, sin nada de isquios ni gemelo. Ahora se acorta antes lo que prepara poco, se bajan
    series antes que perder un músculo y sale primero lo repetido: 4 o 5 ejercicios y 11 series, que es lo que
    pide la guía del entrenador para 30 min. La cuenta de minutos (`minutosDe`, HU-97) no cambió.
  - **Las series de aproximación no se quitan**: en una sesión corta son lo que de verdad prepara el primero.
  - **En Casa el calentamiento no pierde ningún movimiento**: allí son parte del trabajo. Con objetivo de salud,
    en el gimnasio, sale alguno solo si sin eso se perdía un músculo, y nunca quedan menos de 5 min.
  - **Lo que agregó la persona sale antes que lo del programa**: son los «si tienes tiempo».
  - **El entrenador usa este mismo recorte** (HU-114): «tengo 30 minutos» es `adaptar_hoy` con `minutos`, y deja lo
    que deja el botón. Antes el modelo hacía la cuenta a mano y por los dos caminos salían entrenos distintos.
  - **La propuesta de peso no se fía de una sesión corta**: `todayTarget` sigue midiendo con las series del
    programa, así que con una serie de menos no propone subir.
  - **Dos ratos el mismo día** se juntan como siempre (`mediasJuntas`), y si uno fue recortado se miden con
    la lista corta.

**Periodo en las curvas** (HU-48). Con un año de datos la curva era una línea aplastada: la mejora del
último mes no se veía.
  - **Una elección para todas.** Un periodo por ejercicio serían treinta ajustes que recordar; se elige una
    vez, donde se esté, y vale también en el peso corporal.
  - **La semana se queda con su máximo**, no con la media: en fuerza lo que cuenta es lo que llegaste a
    levantar, y una sesión suave no baja la línea.
  - **El peso ya no son 56 días fijos.** Un punto por pesaje, con su fecha, en vez de uno por día del
    calendario: los días sin pesarse repetían el dato anterior y parecían una meseta.
  - Las medidas y las mini curvas no llevan selector: tienen pocos puntos o ya dicen de cuándo son.

**Los datos, en una hoja de cálculo** (HU-50). Quien quería mirarlos por su cuenta, o enseñárselos a
alguien, solo tenía el archivo de la copia, que no se lee.
  - **«Pasar a», no «Exportar».** La historia decía «Exportar para hoja de cálculo», pero esa palabra no está
    en la app (§8 Ajustes) y al lado de «Hacer copia» sonaba a otra copia.
  - **Solo salen los archivos que tienen algo.** Sin pesajes ni medidas va solo el de series, y sin nada, lo
    dice: una hoja con la cabecera y nada más parece un fallo.
  - **Un nombre ocupa una sola línea** aunque traiga saltos: una fila, una serie.

**El peso corporal cuenta en los fondos** (HU-51, §8 Progreso). Con 0 kg un fondo no medía nada y con 5
kg pasaba a medir 5: la app no veía la mayor parte de la carga.
  - **Cambia el valor histórico del índice de fuerza** de quien hace fondos y se pesa: entran también las
    sesiones sin lastre, así que la media puede bajar o subir unos puntos aunque nadie haya entrenado
    distinto. Con los datos de ejemplo, de 116 a 115 y de 161 a 157. Va en las notas de la versión.
  - **Antes del primer pesaje se usa ese primero.** Contarlas sin cuerpo dibujaría un salto el día en que
    se estrena la báscula.
  - **La casilla solo sale con «Lleva peso».** Sin kg que anotar, la medida son las repeticiones.

**El descanso anuncia adonde va** (HU-119). `sigPaso()` se salta lo ya hecho igual que `advance()`: con una serie
dictada al entrenador delante de la que estaba abierta se leía «Sigue: Serie 3 de 3» y se pasaba a otro ejercicio.

**El guiado, al día sin parar lo que corre** (HU-107). `guiadoAlDia(a,quieto)` es el único camino cuando algo
cambia la rutina o la sesión con el guiado abierto; antes cada uno repintaba la serie, y `renderStep` empieza por `clearTimer`.
  - **Descansando** no toca `restEnds`, `tickFn`, `tId` ni la notificación de fin. Rehace los pasos y deja en `sigDesc` el
    que viene, el que se acaba de hacer y si ese quedó entero: el paso que viene ya no es siempre `stepi+1`, así
    que quien lo necesite usa `sigPaso()`. `advance` marca el ejercicio solo si quedó entero.
  - **Con un sostén contando o la serie confirmándose**, solo los pasos y el contador.
  - **En la serie**, `prop` guarda lo que propuso la app: lo que nadie tocó se rehace con las cifras nuevas y lo puesto se queda.
  - **Si el paso ya no existe**: el de la sesión, quien ocupa su puesto (`huecoDe`) o el que iba detrás.
  - Lo de «¿Menos tiempo?» y los opcionales solo se toca en la rutina, con el guiado cerrado.

**El descanso, en una notificación** (HU-49). La regla está en §9; aquí, lo que no se ve.
  - **Una función decide si va o no va** (`avisoVivo`), según cómo esté todo al llamarla: al irse y volver, si
    el descanso empieza ya fuera (un sostén que acaba solo) y en `clearRestNotif`, por donde pasa todo final de
    descanso. Ponerla y quitarla van en fila: ponerla tarda, y quien volvía enseguida la dejaba puesta.
  - **«Saltar descanso» lleva la hora de fin de su descanso.** Con la app congelada, el mensaje de `sw.js` llega
    al volver, y sin esa seña saltaría el descanso siguiente. El botón fijo aguanta `QUIETO_MS`, como cuando el
    descanso se agota solo, porque nadie tocó la pantalla.
  - **Si el teléfono cerró la app**, el botón la abre por `#retomar`: el paso guardado ya es la serie que viene.
  - **Lo que no puede arreglar la web**: con la app congelada al acabarse el descanso, la notificación sigue ahí
    hasta volver (por eso dice la hora). Sin claves nuevas: es el interruptor de siempre, `restNotify`.

**Las fotos de progreso, privadas y en la copia** (HU-52). Lo que se ve está en §8; aquí, dónde viven.
  - **La imagen, en IndexedDB** (`mi-rutina-fotos`): 24 no caben en localStorage. El índice, `rp_fotos`
    (`[{id, date, pose}]`), va con lo demás. Los dos cambian juntos o ninguno: el índice se escribe dentro de la
    transacción de las imágenes (`fotosYClaves`).
  - **1080 px de lado mayor, en JPEG**, antes de guardar. Se dibuja y se vuelve a codificar, así que no queda ni
    el lugar ni la hora que anota la cámara. Una por pose y día, con la fecha de hoy: la segunda cambia la primera.
  - **En la copia, al lado de los datos**: `fotos: {id: base64}`, junto a `store`. Sin fotos, el archivo es el de
    siempre. Medido con 24 dibujos de 810 × 1080: 3,3 MB, y 10,8 con mucho grano (335 KB cada uno). Si leerlas
    falla o pasa de 25 s, sale la copia sin ellas. Con el menú de compartir, prepararlas puede gastar el
    permiso del toque: el aviso ofrece «Guardar» y, si el teléfono no admite el archivo, «Guardar sin fotos».
  - **De una copia solo entra lo que de verdad es un JPEG**: empieza como uno, se abre, mide 4096 px o menos y se
    vuelve a codificar. Lo demás se cuenta y se dice.
  - **No salen del teléfono de otra forma.** El asistente no las recibe ni sabe que existen. Una copia con
    fotos en una versión anterior entra sin ellas: conserva el índice y no lo enseña.
  - **Datos de v35, sin `rp_fotos`**: ni se abre el almacén.

**Comentario al terminar la sesión** (HU-06c). En la pantalla de fin, y solo si se pide, el asistente dice
qué salió bien, qué vigilar y qué mirar la próxima vez. La sesión ya está guardada: el guardado no sabe que
existe, y salir de la pantalla cancela lo que estuviera en camino.
  - **Lo que dice se comprueba, no se corrige.** Un punto que cita un peso que no está en la sesión de hoy ni
    en la anterior, o un ejercicio que no se hizo, se descarta entero. Cambiarle la cifra sería inventar.
  - **Con molestia anotada hoy**, la línea de consulta va primero y no hay nada para la próxima vez de ese
    ejercicio, lo diga o no el modelo.
  - **Una sesión corta a propósito no es floja.** Si hubo menos series por la descarga, por el tiempo o por lo
    adaptado, se le dice al modelo por qué.
  - **No se guarda.** Ni el comentario ni la respuesta: al salir desaparece, y la copia no cambia.
  - **El permiso se vuelve a pedir** (`IA_CONSENT` 2) porque se envía más que con el dictado. Ajustes dice que
    cambió y lista qué envía cada función por separado.

**Revisión semanal de series por músculo** (HU-06d). Una vez por semana, con dos semanas de registros, el
asistente propone en Progreso sumar o quitar una serie, cuatro propuestas como mucho.
  - **La app hace las cuentas y también las comprueba.** El modelo recibe el resumen ya hecho y cada propuesta
    pasa las reglas al llegar, al pintarse y al aplicarse: si entre medias cambiaron las series o se anotó una
    molestia, desaparece. Un motivo con un peso o una cifra que no se le dio descarta la propuesta.
  - **El tope de dos series por músculo cuenta solo lo que sube.** Cada una se aplica por separado, y la que
    baja puede quedarse sin aplicar. Una rutina que toca dos veces por semana cuenta doble.
  - **Se guarda la revisión, no las negativas.** Vive en `ia_ajustes`, fuera de la copia, para no perderla al
    cerrar la app ni pagar otra. «Ahora no» no escribe nada, y por eso puede volver a salir hasta el domingo.
  - **Con objetivo salud viene apagada.** Se enciende en Ajustes y solo suma, y solo donde el plan no lleva a un
    grupo grande a su mínimo. Si a nada se le puede sumar, lo dice sin llamar al modelo: cualquier respuesta se
    descartaría, y se pagaría por ella (HU-105). Con el plan de fábrica es lo normal, porque llega a todo.
  - **Primero se completa, después se suma, también aquí** (HU-105). El modelo recibe por músculo lo que da el
    plan completo, cuánto de él se hace y si toca sumar, y la app descarta lo que sume donde Progreso no lo pediría
    (`planMus`, la misma función). Si no queda nada, la frase la calcula la app al pintar, sin otra llamada. El
    tanto por ciento va hacia abajo, para que un 79,6 no se lea como el 80 del corte.
  - **En semana de descarga no sale**, y después sus días no entran en la media: son la mitad de series a
    propósito y pediría sumar. A quien prueba una salida de «Estancado» no se le toca ese ejercicio: su serie
    temporal quedaría fija.
  - **`minutosCon` cuenta con otras series o con la rutina de siempre**, para decir cómo quedaría sin tocar nada.

**Adaptar el entreno de hoy** (HU-06e). Un imprevisto contado en una frase («solo tengo 30 minutos», «la polea
está ocupada») y la sesión ajustada con los ejercicios de siempre: qué quitar, bajar o cambiar, y por qué.
  - **Vive en la sesión** (`rp_session.adapt`, solo ids y números) y se va con ella al finalizar o descartar.
    Los cambios usan el «Solo hoy» que ya existía. `rp_swaps`, `rp_doses` y lo registrado no se tocan.
  - **Las series, en `doseHoy`** y no en `dose`: es la dosis de hoy, la misma capa que la serie menos por
    molestia. El − y + del guiado manda después sobre lo adaptado.
  - **Un sustituto no suma trabajo.** Trae como mucho las series que quedaban de lo que sustituye, y es un
    cambio declarado o, como en la hoja «Cambiar», del mismo músculo principal y hecho igual, con o sin peso.
  - **Con dolor, solo quitar o bajar**, y la línea de consulta va primero. Lo dice el texto, y entonces ni se
    ofrece cambiar, o lo marca el modelo, y entonces se descarta: un sustituto cargaría la misma zona. Si la
    nota nombra lo descartado, tampoco se enseña.
  - **La duración la calcula la app**, con la cuenta de la cabecera: lo que dice la hoja es lo que se lee al
    volver. Si no llega a los minutos que se pidieron, lo dice.
  - **Con la versión corta** (HU-47) manda la menor de las dos cifras, y lo que el tiempo dejó fuera no se ofrece
    como sustituto. «Volver a la completa» no deshace lo adaptado, ni al revés: son dos decisiones.
  - **Un sustituto respeta «Tu material»** (HU-37), salvo los que la rutina declara.
  - **«Volver a la de siempre»** está en la rutina, también sin conexión o sin asistente. Lo ya hecho se queda.

**Preguntas de técnica** (HU-06f). En «Cómo se hace», dentro del guiado, «Preguntar una duda» responde con los
pasos y el consejo de ese ejercicio. Tres preguntas por ejercicio y día.
  - **Todo en memoria.** Ni la conversación ni la cuenta se guardan: al cerrar la app se borran, y las tres
    preguntas vuelven a empezar. Guardar un contador ya sería escribir un dato; el gasto lo frena el tope.
  - **La última serie viaja sin su peso**, y la respuesta no puede citar ninguno. Tampoco una cifra de la
    pregunta: en «¿subo a 40?», el 40 es un peso aunque no lo diga.
  - **Con dolor, la línea de consulta sale al enviar**, antes de que haya respuesta y también si falla. Lo que
    le quite importancia, dé un remedio o proponga otro ejercicio se cambia por «deja este ejercicio o haz
    menos series». El resto de la conversación sigue igual de prudente.
  - **Un ejercicio creado a mano no la ofrece.** Sus pasos los escribió la persona y, como sus notas, no salen
    del teléfono.
  - **Un error, cancelar o una respuesta descartada no gastan pregunta.**

Publicar v46: `VERSION` pasa a «v46 · menos tiempo, fotos y asistente» y **`CACHE` sube a `mi-rutina-v34`**: `sw.js`
cambia, porque los botones de la notificación de descanso los atiende él. El asistente pide aceptar otra vez lo que
se envía, y el índice de fuerza de quien hace fondos cambia, también el de fechas pasadas.

### Cerrado en v45

**Por qué está en tu rutina** (HU-35). El razonamiento del programa solo estaba en los comentarios del
código, y quien no lo sabe cambia un ejercicio sin saber qué pierde.
  - **53 frases en `ROUTINES[k].why`**, en el código y no en los datos: nada que exportar ni migrar.
  - **Cada una se comprueba.** Una prueba mira que los músculos que nombra sean los del catálogo, que «va
    primero» sea el primero y que la otra rutina que cita trabaje ese músculo. No dan cifras de series,
    porque las series se cambian y la frase dejaría de ser verdad.

**Del punto débil a sumar una serie** (HU-36). El aviso señalaba el músculo y dejaba el resto a quien lo leía.
  - **Primero, de quién es la falta.** `plannedSets(musculo)` suma lo de siempre de cada rutina del plan; un día
    «Siguiente» suma la media de su grupo. No cuenta el calentamiento ni lo que no registra series: Progreso
    nunca lo vería hecho y culparía a sesiones que sí se hicieron.
  - **A quién se le suma** (`queSumar`): del bloque de entrenamiento, con carga y ese músculo de principal, sin
    molestias repetidas. Primero el que menos lleva sumadas, para repartir. Tope: `SUMA_MAX`, dos.
  - **Se lleva con la descarga y con las salidas del radar.** El plan se cuenta con las series de siempre, no
    con la mitad; durante la descarga no se ofrece sumar, y después el aviso dice que parte de lo que falta es
    suyo. Al que está probando una salida de «Estancado» no se le suma: su serie temporal se volvería fija.
  - Con las series ya sumadas el aviso añade «o de antes de sumar series»: las cuatro semanas que mira son
    las de antes y sin eso acusaría en falso.
  - Usa `rp_doses` y `rp_extras`, que ya van en la copia. `sordo()` tras sumar: bajo el dedo queda el botón
    del siguiente, y un toque doble sumaba dos.

**Tu material** (HU-37). En casa, la hoja de agregar ofrecía hack squat y poleas.
  - **`rp_prefs.equipo`**, las claves de `EQ` que se tienen. Con todas, el campo se quita: un aparato que se
    añada al catálogo mañana no saldría apagado. Quien elige «En casa» la primera vez ya queda con lo de casa;
    los teléfonos de antes siguen viéndolo todo hasta que lo toquen.
  - **Filtra lo que la app ofrece, nunca lo que ya hay**: la hoja de agregar, los candidatos automáticos de
    «Cambiar ejercicio» y el opcional que propone Progreso. Las rutinas, sus alternativas declaradas, sus
    opcionales y el historial no lo miran.

**Ver antes de agregar, y por aparato** (HU-38). Tocar una fila agregaba sin haber visto cómo se hace.
  - **La ficha es la de HU-30**, con `openFicha(fila, rutina)`: mismo sitio, mismo foco y mismo cierre, por
    encima de `#swapov`. Los botones van antes del historial, para no tener que pasar por él.
  - **Lo elegido en ella espera a que se cierre** (`fichaElige`): cada atrás cierra una hoja, y así solo se
    toca una vez aunque se pulse dos. «Volver», desde «No volver a proponer», deja la lista otra vez.
  - **El vídeo pone y quita su marco entero.** Vaciarle el `src` deja una entrada en el historial y el atrás
    ya no cerraba la ficha.
  - Los botones de aparato van en varias líneas y no en una tira que se desliza: con letra grande no se
    vería que hay más. No se guarda nada.
  - De paso: si no cabía en el teléfono, la app decía «agregado a la rutina» sin haberlo agregado.

**La fuerza por empuje, tirón y pierna** (HU-39). Un solo número diluye la zona que se queda atrás.
  - **Un tercer argumento en `strengthIdx`**, no otro cálculo: el número grande no cambia. Lo que no es de
    ninguna zona (antebrazo, core, uno propio sin músculo) sigue contando solo en la media.
  - **Sin inventar el cambio**: si hace 28 días la zona no llegaba a dos ejercicios, sale la cifra sola.
  - Con dos zonas por detrás se nombra la que más: es la que se puede trabajar primero.

**En el techo, la app dice qué sigue** (HU-40). Con flexiones en la pared, remo con banda o la mancuerna
más pesada se llegaba a 14 y ahí se quedaba: «hazlo más difícil», sin decir cómo. Ahora el porqué nombra el
paso y debajo está el botón que lo da (§8, Modo guiado).
  - **La banda va antes que la variante** en remo con banda: es el mismo ejercicio y no pide mancuernas.
    La variante queda como segundo botón.
  - **Salud ya no estira a 13 y 14.** Con dos sesiones llenas se repite y se ofrece el paso: pedir una rep
    más a quien solo quiere mantener era presión. En masa se estira como siempre.
  - **Directo y con Deshacer**, sin hoja de por medio: el cambio se ve en el acto y volver es un toque.
  - **Una sesión de hoy ya guardada es de la banda de antes**, así que en ese caso cuenta desde después de ella.

**Los sostenes dicen si aguantaste, y el equilibrio se alarga solo** (HU-41). La cuenta corría y no quedaba
nada: ni que se paró antes, ni si ya sobraba. Ahora hay «Paré antes», «La última vez» y una línea aparte al
terminar; y el equilibrio a una pierna sube de 5 en 5 s hasta 45 y de ahí pasa a ojos cerrados (§8).
  - **«Paré antes» va en la barra, donde estaba «Iniciar»**, con la misma guarda contra el toque doble. Parar
    antes del primer segundo es un toque sin querer: vuelve a «Iniciar» y no anota nada.
  - **También en el cardio** (HU-95). Con la caminadora en marcha la barra se quedaba vacía: quien camina tres
    de los cinco minutos solo podía esperar o saltarla. Todo lo que lleva cuenta se puede parar.
  - **Sube al cerrar la sesión**, no a mitad: el segundo lado no dura más que el primero. Hechas dos veces el
    mismo día cuentan como una. En semana de descarga (HU-44) no sube, y esos días no cortan las dos seguidas.
  - **La indicación del equilibrio cambió.** Pedía cerrar los ojos a los 20 s, y ahora eso llega tras los 45.
  - **`rp_holds` es una clave nueva y opcional.** Sin ella todo funciona como antes; entra y sale en la copia.

**El peso es por mancuerna y las reps por lado, y lo pone** (HU-42). La etiqueta decía «Peso (kg)» y «Reps»:
quien un día anotaba las dos mancuernas y otro una veía la curva partirse por la mitad (§11).
  - **También en el récord, el calendario, Progreso y la ficha**, no solo en el guiado: es el mismo `fmtSet`.
    El porqué de la propuesta se queda como estaba, que ya dice «tu mancuerna de 3 kg».
  - **La etiqueta va en minúsculas y fina**, sea una frase o no (HU-95: con máquina iba en versales y al pasar
    de un ejercicio a otro parecía otra pantalla). La frase, en versales no cabía en media pantalla. Con
    la letra grande guarda dos líneas, para que las dos cifras sigan a la misma altura.
  - **«c/u», pequeño en las series de hoy.** A 320 px el aviso de borrar busca sitio entre la cifra y la X, y
    con «c/u» a tamaño normal Deshacer ya no cabía ahí.
  - **Los kg movidos no cambian**, así que un mes se sigue comparando con otro.

**El ejercicio propio, con otros músculos, video y peso para empezar** (HU-43). Uno creado en casa arrancaba
en 10 kg aunque tus mancuernas fueran de 1 a 3, y un remo no contaba nada para el bíceps.
  - **Los que ya existían no cambian de entradas.** Los nuevos guardan en `de` la rutina desde la que se
    crearon. Desde HU-101 su primera propuesta es la de cualquiera: en casa la más ligera; en el gimnasio, se elige.
  - **Un peso dicho manda, dentro de lo que hay.** Con la lista de mancuernas se propone la más pesada que
    no lo pasa, como en los del catálogo: 2,5 con mancuernas de 1, 2 y 3 propone 2.
  - **El identificador suelto no vale.** «abdominales» también tiene once letras: hace falta el enlace.
  - **Un toque doble en «Crear y agregar» creaba dos.** Al guardar, la app se queda sorda un momento.

**Dos detalles de la revisión de la v44.** Salir en los 5 s de «Cambia de lado» dejaba el aviso escrito para el
lector de pantalla, y las filas del Calendario que no se tocan ponían la mano del ratón.

Publicar v45: `VERSION` pasa a «v45 · casa y lecturas» y **`CACHE` se queda en `mi-rutina-v33`**: `sw.js` y los
archivos que guarda no cambian.

### Cerrado en v44

**La nota de hoy, por ejercicio** (HU-33). Era el primer punto de esta lista, como «notas por serie».
Quedó en una por ejercicio y día: es lo que se quiere releer, y una por serie sería otro campo en cada
pausa.
  - **Dice cuándo no se va a guardar.** Una nota sin serie ni visto no tiene registro donde ir. En vez de
    crear uno vacío, que contaría como hecho, la línea del campo lo avisa mientras todavía tiene arreglo.
  - **Va detrás del ajuste de series, no antes.** Primero estuvo junto a la nota fija, y a 360×640 empujaba
    tras el botón fijo el único hueco donde cabe «Serie borrada · Deshacer»: el aviso tapaba una serie.
  - **Corregir una serie conservaba las series y nada más.** `saveSetEdit` rehacía el registro; ahora
    guarda también la nota, y un registro de solo visto no se borra por no tener series.
  - **La hoja Corregir no enseñaba «142.5» entero** a 320 px con la letra al 130 %. Ya pasaba; salió al
    llevar esa hoja al recorrido de `pruebas_letra.js`.
  - **La escrita en semana de descarga también vuelve.** «La última vez» se salta esa semana, y con ella se
    iba la nota, aunque el campo prometía «la verás la próxima vez». Ahora sale detrás, con su fecha.
  - **Sin sitio en el teléfono, Corregir ya no dice «guardada».** La hoja se queda abierta con lo escrito.

**Compartir como texto** (HU-32). La sesión, desde la pantalla de fin; la semana, desde la tarjeta que la
cierra en Inicio.
  - **Sin peso corporal.** La historia lo pedía en el texto de la semana. Un mensaje a la familia no es sitio
    para un dato del cuerpo que nadie eligió mandar; en la tarjeta sigue, que solo la ve su dueño.
  - **Ni redes ni imágenes.** Es `navigator.share({text})`: el destino lo elige la persona en el menú de su
    teléfono, y la app no sabe cuál fue.
  - **Un menú que falla no es un menú que se cierra.** Si se cancela, silencio; si el teléfono lo niega, se
    copia el texto, que era lo que se quería.

**Semana de descarga** (HU-44). El radar señalaba el estancamiento y no ofrecía la salida más habitual:
una semana suave. Ahora se empieza con un toque, desde «Estancado» o desde Ajustes, y dura siete días.
  - **La mitad de series y un 10 % menos.** Las series, hacia arriba (3 → 2); el peso, hacia abajo hasta
    uno que exista, con las reps mínimas del rango. Si el salto real quitaría mucho más del 10 % (de 2 kg
    a 1), se queda el peso y bajan las reps, como al volver de un parón. Solo en las rutinas de fuerza:
    en postura y cuello cuenta la frecuencia. Una molestia no quita otra serie: la mitad ya es menos.
  - **Lo hecho esos días es trabajo, no una marca.** Series por músculo, kilos, sesiones y semanas lo
    cuentan. La sugerencia, los récords, el 1RM, las curvas, la sobrecarga, el índice de fuerza y el radar
    no lo ven (`fueraDescarga`): al terminar se sigue desde la última sesión normal. Lo que sí queda es que
    se entrenó: la semana de descarga no abre un parón.
  - **Es descarga lo hecho en una rutina de fuerza, no todo lo de esos días** (`esDescarga`). Cuello y postura
    van esa semana a dosis normal; al filtrar solo por fecha, sus marcas se perdían y pedía menos reps de las
    ya hechas. Un registro de antes de v36, sin rutina, va por la fecha.
  - **Esa semana no se ofrece copiar el peso de la última vez**: contradecía la propuesta del mismo paso.
  - **Si hoy ya hay series de fuerza, empieza mañana.** Si empezara hoy, lo recién hecho dejaría de contar
    como marca.
  - **Terminarla antes la cierra hoy**, no al momento: la sesión de hoy no cambia a mitad. Empezar y
    terminar se deshacen. En `rp_deload` queda la última (`from`, `to`) y las anteriores en `hist`.
  - **En salud no se ofrece**: mantener ya es el objetivo. Una en marcha al cambiar de objetivo se puede
    terminar.

**Las salidas del radar, con un toque** (HU-45). «Estancado» daba consejos que había que ir a aplicar a
otro sitio, y uno no se podía aplicar en ninguno. Ahora cada fila lleva sus botones (§8, Progreso).
  - **«Bajar 10 %» vale una vez.** `rp_reset[id]` guarda el peso, la fecha y la hora; lo propone la
    siguiente sesión, con las reps de la bajada tras dos fallos, y la que venga después manda. La hora
    distingue la sesión de esta mañana de la de esta tarde. Un parón o una semana de descarga van antes.
  - **«Una serie más» caduca sola.** Va en `rp_doses` con `until` (21 días, el último incluido) en todas
    las rutinas que llevan el ejercicio. Al vencer vuelve lo que había (`antes`), y tocar las series a
    mano la deja para siempre. Lo hecho antes de elegirla cuenta como completo: si no, la serie nueva
    frenaría una subida ya ganada.
  - **Una elegida, cuatro semanas de prueba.** Los botones se esconden ese tiempo: con dos salidas a la
    vez no se sabría cuál funcionó.
  - **El descanso no se toca** (opción B). El texto proponía subirlo a 180 s y el descanso no se edita en
    ninguna pantalla, así que esa frase se fue. Queda para el dueño la opción A: `rest:180` solo en los
    compuestos estancados.

**Series por músculo, semana a semana y en el mes** (HU-46). Solo se veía la semana en curso, y con eso
no se distingue un punto débil de una semana mala (§8, Progreso).
  - **La media del mes se compara como se lee**, redondeada: con objetivo 8, un 7,6 se lee «8» y no puede
    salir como corto. Antes del día 7 no hay una semana entera que medir y no se dice nada.
  - **`chart()` acepta `opt.goal`**, una línea discontinua con su nombre. Solo ensancha la escala si el
    objetivo cae fuera de los datos; sin él, la curva sale idéntica a la de antes.
  - **Las filas pasan a 44 px** porque ahora se tocan (§10). El bloque crece, y las flechas repintan solo
    ese bloque para no mover el resto de la página.

Publicar v44: `VERSION` pasa a «v44 · nota de hoy y descarga» y **`CACHE` se queda en `mi-rutina-v33`**: `sw.js` y los
archivos que guarda no cambian.

### Cerrado en v43

**Elegir cómo avisa, y saber qué toca sin mirar** (HU-31). La app sonaba siempre, y el final de un lado
sonaba igual que el final del ejercicio.
  - **Tres opciones y no dos interruptores.** «Sonido sin vibración» no la pidió nadie y sería una
    combinación más que explicar. Se guarda en `rp_prefs.sound`; sin el campo, o con un valor que no se
    conoce, suena y vibra como antes.
  - **Los tics solo suenan.** Tres vibraciones más por descanso gastarían la que de verdad importa, la del
    final.
  - **«Cambia de lado» no pide un toque.** La historia contaba con que el derecho esperase a «Iniciar»;
    desde HU-66 arranca solo, así que el aviso va en sus primeros 5 s, que es cuando se está cambiando.

**Un sistema de movimiento** (HU-70). Había doce duraciones y seis curvas escritas a mano, dos piezas
por encima del medio segundo que pide §7 y las vibraciones sueltas por el código. Ahora todo sale de
los tokens de `:root`, de `Mov` y de `VIB`, y las historias siguientes parten de ahí.
  - **A simple vista casi nada cambia.** Cada literal pasó al token más cercano sin alargar lo que responde
    a un toque. Bajan el rebote del visto (320 → 240 ms), el destello de la fila (600 → 450) y el dibujo
    del resumen (750 → 450). El pulso de los últimos segundos del descanso va por mitades de 450 ms.
  - **La regla de menos movimiento tenía un fallo que no se veía.** Con `.01ms` y `transition-property:all`,
    que es lo que vale de serie, *cualquier* cambio de estilo era una transición, y lo medido en el mismo
    turno salía con el tamaño de antes: el aviso de Deshacer elegía hueco con medidas viejas. Con `0s` no
    empieza ninguna. Salió al correr la suite entera así.
  - **Colores de golpe.** El fondo del interruptor y la pestaña activa cambiaban en 200 y 150 ms; ahora lo
    que se desliza es el círculo, y la pestaña responde en el acto.
  - **Las barras, con `scaleX`** y no con el ancho. Siguen pintándose ya llenas: que avancen desde donde
    estaban es de HU-72.
  - **`--dur-tick`, uno más de los que pedía la historia.** El anillo del descanso avanza a pasos de 250 ms,
    y ningún otro token valía sin que se parase entre paso y paso. Desde HU-118, cada paso va en saltos de medio
    punto: en uno de 90 segundos son 16 por segundo y no 60.
  - **El récord se siente.** Vibra distinto solo el que lleva aviso, y también cuando el aviso no sale por
    no tapar un Deshacer. Uno menor vibra como cualquier serie: si todo es especial, nada lo es.
  - **`Mov.quieto` pregunta cada vez** en lugar de guardar la respuesta: cambiarlo con la app abierta vale
    desde el toque siguiente, sin nada que escuchar.
  - **`run.py` corre la suite dos veces**, la segunda con menos movimiento (`--solo-normal` y
    `--solo-reducido` para una sola). En la CI van a la vez, en dos trabajos.

**El progreso se rellena desde donde estaba** (HU-72). El anillo de la rutina y la barra del guiado
declaraban su transición, pero cada cambio los pintaba de nuevo ya en su valor: saltaban.
  - **El anillo no se vuelve a pintar.** `updateRoutineProgress` le cambia el trazo y la cifra al que ya
    está. La transición sale del `style` a la clase `.arc`, que llevan todos los de `ringSVG`.
  - **La barra sí nace en cada paso**, así que sale con el valor del paso anterior (`progPrevio`) y
    `Mov.tras` la lleva al de ahora. Nadie la espera: si no llega a pintarse un fotograma, la serie se
    registra igual. Al entrar en el guiado sale ya en su sitio, porque entrar no es avanzar.
  - **Un lector también la oye**: ahora es un `progressbar`, con el valor de ahora desde el principio.
  - **El sostén, con los colores de la app y el paso del descanso.** Traía dos hexadecimales que una regla
    aparte recoloreaba, y saltaba de segundo en segundo. Los dos anillos calculan ya su trazo con el tiempo
    exacto y no con el segundo que se lee: con él, el del descanso también se paraba tres de cada cuatro pasos.

**Marcar un ejercicio no hace perder el sitio** (HU-73). La fila encogía de golpe, las de abajo saltaban
con ella y la siguiente podía quedar fuera de la pantalla.
  - **`Mov.flip(contenedor, mutar)`**: mide dónde se ve cada fila, deja que `mutar` recoloque la lista y
    hace salir cada una de donde estaba. Mide lo que se ve, así que marcar y desmarcar deprisa sigue desde
    ahí. Cada fila se reconoce por su `data-ex`, y por eso sirve también al subir un opcional, que pinta la
    lista de nuevo. Mientras dura, el bloque no recorta: ya mide lo de después y sus filas van de camino.
  - **El destello iba sobre su mismo color.** La fila hecha ya es `--primary-tint` en claro. Ahora es una capa
    de `--primary` detrás del texto que solo se apaga. Y rebota solo el visto recién marcado: antes rebotaban
    todos cada vez que la lista se pintaba.
  - **La siguiente se busca solo si cambió y no se ve entera** por encima del botón fijo, que se mide porque
    crece con la letra. Con uno hecho fuera de orden, o al quitar un visto, la lista se queda donde está:
    quien se salta el orden está mirando otra parte.
  - **Al volver del guiado, un solo desplazamiento.** Devolver la lista era cosa del navegador, que lo hace
    después de pintar. Ahora la coloca `vuelveALista` antes: donde estaba o, si la siguiente ya es otra, con
    ella a la vista. Para eso esa entrada del historial va con `scrollRestoration` en `manual`; vuelve a
    `auto` enseguida, porque elegir otro y agregar cuentan con el navegador.
  - **Lo que limpia espera a que acabe lo suyo** (`animationend`, `finished`), no a un reloj aparte. Con menos
    movimiento no hay nada que esperar: ni se ponen las clases.

**Las hojas suben y bajan** (HU-75). Aparecían y desaparecían de golpe, sin decir de dónde venían ni
que la pantalla de debajo seguía ahí. Ahora el velo se funde y la hoja sube desde el borde en 240 ms;
al cerrar baja en 180. Las cuatro igual, también la del asistente.
  - **Una sola puerta de salida**, `cierraHoja`, como `abreHoja` es la de entrada: el atrás, la X,
    «Cerrar», un botón de dentro o el velo dan la misma bajada. `.show` sigue significando «abierta» y se
    quita en el acto; mientras baja, la hoja lleva `.sale` y no recibe toques ni foco.
  - **Transiciones y no `@keyframes`**: si se reabre a mitad de la bajada, sube desde donde va.
  - **Tocar el velo cierra**, que antes no hacía nada. No donde se escribe —se toca fuera para bajar el
    teclado, y se perdería lo escrito— ni con el segundo toque de uno doble en lo que abrió la hoja; y el
    segundo de uno doble en el velo no cae en lo de debajo. Tampoco en la de comparar fotos (HU-52): soltar la
    barra fuera de la hoja cuenta como tocar el velo.
  - **Con menos movimiento**, un fundido de 150 ms sin desplazamiento: que una lista entera cambie de
    golpe desorienta más que verla llegar.
  - **El aviso flotante también sale más rápido de lo que entra**: iba igual en los dos sentidos.

**El final llega en orden** (HU-76). La ilustración se dibujaba mientras las cifras, los récords y la
racha ya estaban puestos de golpe, y el teléfono vibraba como en un descanso más. Ahora entran uno tras
otro, cada uno 60 ms después (`--dur-step`), con un fundido y 8 px hacia arriba: el último acaba a los
480 ms, con la ilustración ya dibujada.
  - **Va en la pantalla de fin**, no en la hoja «Finalizar rutina»: esa es la pregunta de antes, sin
    ilustración ni récords, y ya sube con las demás (HU-75). El orden de §12 no cambia.
  - **No hay que esperarlo.** «Volver al inicio» no se anima y responde desde el primer fotograma.
  - **La vibración de cierre**, `VIB.fin`, una vez por sesión y solo si hubo algo que guardar.
  - **Con menos movimiento**, la ilustración sale completa y lo demás entra a la vez con un fundido de
    150 ms. Es una transición con `@starting-style`: donde el navegador no la entiende, está y ya.

**La racha que sube se nota en Inicio** (HU-77). Era la misma cifra quieta el día que se ganaba y el día
que no. Ahora, al volver a Inicio con una semana cumplida más, la llama late y la cifra entra desde
abajo, en 240 ms.
  - **Una vez, y como mucho una al día.** Si se repitiera cada vez que se abre Inicio, sería ruido.
  - **La que baja no dice nada**: cambia la cifra y ya. Un parón no se castiga (§11).
  - **`rp_ui_racha`** (`{v, d}`) guarda la última racha vista y el día del último gesto, no el de la última
    visita: quien abre Inicio por la mañana y entrena por la tarde también lo ve. Es de la pantalla y no de
    la persona: lo que empieza por `rp_ui_` no va en la copia ni entra con ella, y no cuenta como datos
    en la primera vez. Sin ella, la racha se apunta sin gesto.
  - **Volver del final pinta Inicio dos veces** (`exitToHome` y el atrás que llega después): la segunda no
    corta el gesto.

**Registrar se ve, y el descanso avisa sin insistir** (HU-71). El doble toque ya no duplicaba; faltaba
que la confirmación enseñara la serie y que el final del descanso se notara sin ser un parpadeo sin fin.
  - **La línea entra al tocar, no al volver del descanso.** El gesto estaba en la hoja de estilos y no lo
    usaba nadie. Se añade solo la línea nueva —o la corregida, en su sitio—, sin repintar las demás.
  - **El segundo toque no adelanta el paso**, que es lo que pedía la historia. Chocaba con la protección de
    HU-25 (no tocar sin querer la pantalla siguiente), y entre ahorrar dos décimas y saltarse un descanso
    ganó la protección. El paso llega solo a los 300 ms.
  - **Con menos movimiento también se confirma.** Antes el descanso entraba en el acto y la única señal era
    la vibración, que en iOS no existe. Ahora «Serie registrada» se queda los mismos 300 ms, sin encoger.
  - **Cinco latidos y un destello.** El anillo latía sin fin; ahora va y vuelve cinco veces, para, y destella
    en el último paso de la cuenta, que acaba justo en cero: así el destello no retrasa nada.

**Un récord se distingue de un aviso cualquiera** (HU-74). La regla de qué es récord no cambia (§12);
cambia que se note, y sigue sin haberlo la primera vez que se hace un ejercicio.
  - **Dos niveles, dos medidas.** El menor solo ilumina su serie; el de fuerza añade el aviso con el trofeo
    que salta y la vibración propia. Los demás avisos quedan como estaban.
  - **La luz es una capa ámbar que solo cambia de opacidad**, entre el fondo y el texto. La historia proponía
    `--energy-tint`, pero ese ya es el fondo de la línea y no se veía: va con `--energy`.
  - **Todo cabe en los 300 ms de la confirmación** y llega con el récord ya guardado: quien no mira la
    pantalla lo encuentra en el resumen. Con menos movimiento queda la línea ámbar con su trofeo, quieta.

Publicar v43: `VERSION` pasa a «v43 · se ve y se siente» y **`CACHE` se queda en `mi-rutina-v33`**: `sw.js` y los
archivos que guarda no cambian.

### Cerrado en v42

**La app lleva la rotación de tus días** (HU-27). Un día de la semana puede decir «Siguiente de
Gimnasio» o «Siguiente de Casa» (`"next:gym"` y `"next:casa"` en `rp_plan`): toca la que va después de
la última que se hizo. Con días fijos, faltar el miércoles perdía Tirón hasta la semana siguiente.
  - **Un solo sitio lo resuelve**, `resolveNext(grupo, fecha)`, con el orden de `GROUPS`. Lo que mira un
    día pide `planDe` (el riel, la tarjeta de hoy, el botón de los vacíos de Progreso); lo que cuenta
    días de fuerza, `esFuerza` (meta y adherencia: tres «Siguiente» son meta 3); y lo que pregunta qué
    rutinas usas, `rutinasDelPlan` (el asistente y «Otra rutina hoy»: las tres del grupo).
  - **Avanza lo que cuenta en la semana**, con su misma regla: el 60 % de los principales o de sus
    series (HU-121), y dos medias del mismo día si juntas llegan. Una que se dejó a medias se repite. Cuenta lo último hecho y no el
    plan, venga de un día fijo, de «Otra rutina hoy» o del calendario.
  - **Hoy, ya entrenado, es lo que se hizo.** Al terminar Empuje el día no pasa a Tirón: Tirón es el
    próximo día. Con una sesión en curso manda esa.
  - **El riel proyecta los días que faltan** en orden, como si se siguiera el plan desde hoy. Uno pasado
    dice lo que se hizo y, si no se fue, «Siguiente»: quedó sin hacer y no movió nada.
  - **La hoja del plan marca lo que hay puesto.** En el riel, «Empuje» puede ser fijo o el que toca.
  - **Nadie cambia de plan sin pedirlo.** Con rutinas, descanso o nada, todo da lo mismo que en v41, y
    una versión anterior enseña `next:gym` como un día sin asignar. Un grupo que no se ve no ofrece su
    «Siguiente», pero el que ya estaba puesto sigue.

**Recordatorios solo los días de entreno** (HU-28). Sonaban todos los días, también en descanso y con el
entreno hecho, y siempre con la misma frase. Un aviso que suena cuando no toca se acaba ignorando.
  - **`rp_rem.mode`: «plan» o «diario».** En «plan» no suena en descanso, sin rutina puesta ni con una
    sesión ya hecha ese día, sea cual sea. Los recordatorios activados antes de v42 no traen `mode` y
    siguen a diario: nadie deja de recibirlos sin pedirlo. Al apagarlos y encenderlos quedan en «plan», y
    lo que se elige a mano en Ajustes se respeta. En los dos, lo puesto en descanso solo para esa fecha y
    una semana de descanso no suenan (HU-115): pidió esos días libres.
  - **`remText(fecha)` decide y escribe**, sin guardar nada: «Hoy toca Empuje · ~N min», con «Siguiente
    de…» ya resuelto; «Te quedan N ejercicios de Empuje» a medias; y, a diario, la movilidad si no hay
    rutina y «Hoy ya hiciste…» si se entrenó. Sin emojis y sin nombrar la racha.
  - **Con la app abierta se decide al sonar**, no al programarlo. En segundo plano, donde el navegador
    admite `showTrigger`, queda programado el próximo día que toca de cada hora, con el texto de ese día
    si hasta entonces no se entrena.
  - **Lo que lo cambia lo reprograma:** terminar, registrar o borrar una sesión, cambiar el plan, borrar los
    datos y salir de la app. Terminar cierra además el aviso de hoy que siga a la vista. La etiqueta lleva
    el día (`rp-AAAA-MM-DD-HH:MM`): con la hora sola, programar el de mañana borraba el de hoy.
  - **En segundo plano no se promete.** `showTrigger` no está en todos los navegadores y el sistema puede
    parar la app; Ajustes lo dice y sigue aconsejando una alarma.

**La semana anterior, al empezar la nueva** (HU-29). Nada cerraba la semana: Inicio enseña la que
va y Progreso compara meses.
  - **Ninguna cuenta nueva.** `weekRecap(lunes)` junta las que ya hay: `gymSessionsByWeek` contra la
    meta congelada en `rp_weekgoal` (sin ella, la de ahora), `muscleSets` contra `muscGoal()`, los
    récords de Progreso (`prReales`), `ma7` para el peso y `minutosSemana`, que ahora acepta desde y
    hasta. La suma de series y kg del resumen del mes sale a `sumaSeries` y la usan los dos.
  - **Lo único que se guarda es la X**: `rp_prefs.weekRecap` = el lunes de la semana resumida. Viaja
    en la copia; sin el campo (v35) la tarjeta sale y ya está.
  - **Cinco datos.** Con masa serían seis, así que los kg van con las series, que son el mismo
    trabajo. El peso medio pide tres pesajes en cada una de las dos semanas.
  - **Es un cierre, no un regaño.** Menos series que la semana de antes se dice, en el mismo color;
    menos récords no, porque un récord no se resta. Sin entrenos completos dice lo que se hizo (días
    de postura, minutos, «1 entreno a medias») y no «0 de 3».
  - **El músculo, de tus rutinas**: las del plan y las hechas en las cuatro últimas semanas, y solo si
    le faltó más de una serie, como el punto débil de Progreso. Con salud no sale.
  - La frase sigue las reglas del veredicto de Progreso: lee el objetivo y acaba en qué hacer. La meta
    que propone es la de la semana que empieza, no la de la que acaba.
  - **La X no deja pasar el segundo toque** (`sordo`): al irse la tarjeta, el riel de la semana sube a
    su sitio y abría el plan de un día. El foco pasa a la tarjeta de hoy.

**Ficha de cada ejercicio desde Progreso** (HU-30). La curva de un ejercicio solo se veía entrenándolo,
y el consejo del radar llegó a remitir a «su ficha», que no existía. Ahora existe (§8, Progreso).
  - **Sin pantalla ni clave nuevas.** La lista es un bloque más de `PROG_BLOQUES` y usa el `rp_logs`
    del pintado; la ficha reutiliza la hoja `#planov` y lo lee una vez. Lo que se enseña se ordena por
    fecha (`porFecha`): el orden guardado puede venir de una copia.
  - **Lo que la app ya no tiene también sale.** Un ejercicio propio borrado conserva su nombre; un id
    sin `EX` sale con el id legible (`nombreEj`). El id viaja en `data-ex`, nunca dentro de un
    `onclick`: en una copia restaurada puede venir cualquier texto. Por lo mismo, los chips de la
    curva toman el id de su propia tarjeta.
  - **El consejo del radar** dice «cambiarlo por otro al entrenar, con «Cambiar ejercicio» en su
    serie», y la fila abre la ficha. No se añadió un botón para cambiarlo: la ficha es de consulta.
  - **Un toque, una acción** (`sordo`): el segundo de uno doble no cierra la ficha recién abierta, ni
    vuelve dos pantallas, ni abre la fila que aparece bajo el dedo con «Ver los N».
  - **De paso**, dos cambios que también se ven en el guiado: las cifras de `exChart` van con coma
    (`fmtC`, como el resto de lo que se lee) y, con el mismo peso, la mejor serie es la de más
    repeticiones (`bestSet`): antes ganaba la primera, y «última» podía decir menos de lo hecho.
  - El 1RM estimado de la ficha es `bestE1`: no cuentan las series por debajo del mínimo del rango. El
    chip «Fuerza est.» de la curva (`exSeries`) sigue con su regla de siempre, solo series de 12
    repeticiones o menos, así que las dos cifras pueden no coincidir. No se tocó: cambia el guiado.

**La duración guardada es la real** (HU-34). Cerrar la sesión horas después de la última serie
guardaba esas horas, o 0 si pasaban de cuatro, y la rescatada de otro día siempre 0. Los minutos de
la semana (salud) salían mal por los dos lados.
  - **Una sola función**, `durReal`, sin clave ni campo nuevos: sale de `startedAt`, de la hora `t` de
    cada serie y de `lastAt`. La usan la hoja, el guardado, el rescate y, por `dur`, los minutos de la
    semana. Las sesiones ya guardadas no se tocan.
  - **`lastAt` pasa a decir lo que su nombre dice.** Se movía al abrir el guiado, al cambiar de paso o
    al corregir, y nadie lo leía: reabrir la rutina por la noche habría alargado la sesión hasta
    entonces. Ahora lo ponen solo una serie, un visto y una cuenta terminada, y esta con la hora a la
    que acabó, aunque el teléfono se desbloquee después.
  - **Más de 4 h son 240**, no «sin duración»: con la última serie como final ya no es una olvidada.
  - **Lo dictado de una vez no tiene duración.** El asistente apunta la sesión entera en el mismo
    instante: con dos series o más, todas en los 5 s siguientes al inicio, y nada después, no hay de
    dónde sacarla. Dictada por partes mientras se entrena, sí.
  - **La tarjeta sustituye a «En curso»**, no se suma. «Seguir entrenando» lleva a donde iba
    «Continuar», y la hoja abierta desde Inicio dice «Ahora no», porque al cerrarla se vuelve a
    Inicio y no al entreno.
  - **Los vistos de después también son entreno** (`HUECO_MS`, 90 min). Quien acaba con estiramientos
    marcados con un visto no terminó en la última serie; quien marca a las once de la noche lo que se
    le olvidó, sí. Hora y media separa los dos casos sin preguntar. Editar la duración a mano queda fuera.
  - **Finalizar desde Inicio deja Inicio debajo.** La entrada de la hoja en el historial pasa a ser la
    del final: antes, el atrás del teléfono sacaba de la app con el resumen a la vista. También en el
    rescate al abrir.
  - Descartar limpia los vistos del día de la sesión, no los de hoy, aunque se descarte pasada la
    medianoche con la hoja ya abierta.

**Una copia manipulada no puede ejecutar nada** (`importData`). Con cada campo guardado, uno a uno, con código
dentro, 27 de 223 lo ejecutaban al pintarse: repeticiones, fechas, series y dosis van sin `esc()` en muchas
pantallas, porque la app solo escribe números. En vez de escapar cada sitio, y confiar en no olvidar el
próximo, se limpia la única puerta por la que entran datos de fuera.
  - **`sinCodigo`** quita ``< > " ' ` & \`` de todo texto y de toda clave. Se libran, por su ruta exacta
    (`TEXTO_LIBRE`), los cuatro que escribe la persona: la nota fija, el nombre y los pasos de un
    ejercicio propio y el nombre de la rutina en el historial. Esos se pintan siempre con `esc()`, y un
    campo de texto nuevo tiene que entrar en la lista para volver igual de una copia.
  - **`logsLimpios`** deja fuera los registros sin fecha y las series vacías: no se podían enseñar y
    dejaban Inicio o la ficha a medio pintar. Los elementos nulos de una lista tampoco entran,
    salvo en `rp_plan`, donde el nulo es un día sin rutina y quitarlo correría los demás.
  - **Quitar signos no basta donde el valor va sin comillas** dentro de un `onclick`: solo pasaba con el `mid` de
    una rutina añadida a mano, y ahora se convierte a número. La clave también se limpia antes de mirar su
    forma: «rp_lo<gs» entraba como `rp_logs` sin pasar por nada.
  - Una copia hecha por la app entra idéntica, byte a byte. Las fotos no: se vuelven a codificar (HU-52).

**El segundo toque no elige.** Un toque doble en un día del riel o en «Otra rutina hoy» abría la hoja y
elegía la opción que quedaba bajo el dedo. Al abrirlas, la hoja no recibe toques durante la ventana de
siempre (`sordo`). Desde HU-115, también «Alternativas» de Editar rutina, donde además creaba el de la
biblioteca, y el + de un opcional: en su sitio queda «Empezar por…», y se abría el guiado o «Tienes … a
medias».

**Cuatro ejercicios de gimnasio no sumaban a ningún músculo.** El curl femoral sentado, la hiperextensión,
el pullover y la extensión sobre la cabeza entraron al programa sin entrar en `MUSC`: Progreso contaba 4,5
series de isquios de 8 con todo hecho, y el resumen de la semana habría dicho «se quedó corto» siempre. Con
ellos son 10. La hiperextensión da media serie a glúteo y a isquios (lo suyo es el lumbar, que no tiene
meta). Cambia lo que enseña Progreso, también de semanas pasadas, porque se calcula al pintar. Una prueba
recorre el programa: un ejercicio de carga nuevo que no sume, falla.

**A 320 px con la letra al 200 %, la barra de abajo y el título del Calendario ensanchaban la página**, y
el de la tarjeta de hoy se salía de ella. Las pestañas se reparten el ancho (partían la palabra si no cabía, hasta HU-119);
los títulos bajan a `--t-xl`.

Publicar v42: `VERSION` pasa a «v42 · tu semana, sola» y **`CACHE` se queda en `mi-rutina-v33`**: `sw.js` y los
archivos que guarda no cambian.

### Cerrado en v41

**No volver a proponer** (HU-18). Clave nueva, `rp_excluidos` (`{exId: {date, motivo}}`, motivo
`gusto`, `molestia`, `material` o `perfil`), que viaja en la copia.
  - **Una sola lista.** «No proponer» del asistente guardaba ids en `rp_prefs.evitar`; dos listas con
    el mismo nombre confundirían. `noHaces()` lee las dos como una, y nadie más las mira. Lo que haya
    en `evitar` no se copia ni se borra solo (una preferencia guardada no se toca sin que lo pidan);
    «Volver a incluir» lo quita de los dos sitios. Lo nuevo se escribe solo en `rp_excluidos`.
  - **Se aplica al leer** (`routineBuckets`): ni `rp_swaps`, ni `rp_extras`, ni las dosis, ni los
    registros cambian, y por eso se deshace entero. El hueco lo ocupa el original o la primera
    alternativa declarada en `swaps` que no esté excluida, ni vetada en Gimnasio, **ni sea la de otro
    hueco, hoy o en el programa**; dos excluidos con la misma alternativa no la comparten: la toma el
    primero. Sin ninguna, va a `ocu`: ni en la lista, ni en los minutos, ni en el total guardado, que
    es lo que permite que la sesión siga llegando al 60 %. La vuelta al original de un cambio
    repetido pasa por la misma regla: no resucita un excluido.
  - **Lo hecho no se pierde.** Con series o visto de hoy, el excluido sigue en la lista, hecho, y se
    guarda en el suyo al finalizar; si ya estaba completo hoy, no se pide sustituto. Un día pasado
    conserva la lista que tuvo (se compara la fecha), así que ni la sesión de ayer sin cerrar ni las
    semanas ya contadas cambian: `cuentaBase` sigue contando lo hecho aunque el ejercicio quede
    oculto.
  - **La sesión de hoy se pone al día hueco por hueco** (`conLista`), todo o nada: el que entra hereda
    el sitio (también el de «Dejar para después») y el paso guardado pasa al que toque. Excluir el
    último pendiente no cierra la sesión: vuelve a la rutina, que es donde se finaliza.
  - **Nunca una rutina vacía.** El último ejercicio principal de una rutina no se puede excluir, y la
    hoja dice por qué. Si una copia la trae vacía, la rutina abre los ocultos y «Empezar» avisa.
  - **Cuesta equivocarse.** El botón está al final de «Cómo se hace», lejos de «Registrar serie»;
    abre una hoja con lo que pasa en cada rutina que lo lleva, y el aviso trae «Deshacer».
  - **Dictar un excluido lo registra**, porque lo hecho, hecho está, sin devolverlo a la rutina ni
    agregarlo a otra; la confirmación lo dice.
  - `VETO_GYM` es lo que la app no propone sola en Gimnasio, no lo que prohíbe: a mano y al entrenador, por su nombre,
    se puede (HU-111).
  - La oferta de los ejercicios que las rutinas de Gimnasio ya no llevan (`VETO_GYM`) nunca se aplica
    sola: aceptarla o rechazarla crea la lista, y con la lista creada no vuelve a salir.
  - **Lo que encontró la revisión.** El sustituto ya empezado desaparecía al dar por hecho el excluido;
    y lo hecho de un excluido podía salir en el hueco de otro que también lo declara.
  - Un sustituto con molestias repetidas entra igual, y el guiado ofrece cambiarlo con un botón: la
    lista de molestias nunca cambia la rutina sola (HU-20).
  - Deuda: con el original cambiado para siempre y vuelto a agregar, «Deshacer» puede dejarlo como hecho.
  - Pruebas: `tests/pruebas_excluidos.js`.

**«Registrar serie» siempre en el mismo sitio, y − + más cómodos** (HU-25). A 320×568 el botón
empezaba entre 570 y 700 px, fuera de la pantalla, y bajaba con cada serie anotada.
- **Una barra al final de la página, no un botón flotante.** `#guided` ocupa al menos todo el alto y
  `.gpie` es su último hijo, `sticky` y opaca. Como está en el flujo, no hay que reservarle hueco y no
  queda nada debajo que no se pueda subir. La historia pedía `sticky` en el propio botón; va en la
  barra porque un botón solo deja ver el texto que pasa por sus lados. El margen negativo de `#guided`
  quita el hueco de la barra de navegación, que en el guiado no está: al final del desplazamiento
  subía el botón 92 px.
- **La misma barra en las cuatro pantallas del guiado.** El pulgar no cambia de sitio entre
  registrar, saltar el descanso y empezar un sostén. Con la cuenta de un sostén en marcha no hay nada
  que tocar y la barra se va. El aviso de pendientes sigue con sus dos botones en la página.
- **«Corrigiendo la serie» sube a la barra**: con el botón siempre a la vista se podía tocar sin haber
  visto que sustituye en vez de añadir.
- **El toque doble** ya no puede confiar en que la pantalla siguiente tenga el botón en otro sitio.
  `barraT` dice hasta cuándo no oye el botón fijo, y solo él: la flecha o «Salir» responden igual que
  antes. 700 ms desde que se toca (también al entrar desde «Continuar» y al cerrar una hoja, que
  tienen su botón en el mismo punto) y 530 desde que lo pinta el fin de una cuenta: quien iba a
  «Saltar descanso» justo cuando se acaba no apunta una serie. Cada toque que no cuenta alarga la
  espera 530 ms, y vale también para los botones del aviso de pendientes y del resumen. Con 500 fijos,
  la revisión apuntó series sin hacer con un doble a 550 ms, con un triple y tocando dos veces al
  acabarse el descanso, y cerró el resumen con el doble en la última serie. Al entrar en el guiado no
  oye nada en 700 ms (el doble en «Continuar» anotaba «Molestia»), y tras «Volver al inicio» tampoco
  las pestañas en 600. Deuda: el doble lento en «Saltar ejercicio»
  (de antes) y un triple en «Continuar» aún pueden anotarla.
- **El aviso de Deshacer** no baja nunca hasta el botón fijo, ni sin hueco (`colocaLibre`), y el aviso
  sin botón parte de encima de la barra (`sobreBarra`). El precio: la barra quita 64 px donde buscar hueco, y hay
  más alturas del desplazamiento en las que el aviso tapa parte de un control mientras dura. Con DejaVu
  Sans a 375×667, de cada 100: con tres series, menos de 1 antes y 1,5 ahora; con seis, ninguna antes
  y 9 ahora (a 320×568, 10). Deshacer sigue libre siempre, y desplazar destapa lo tapado (ver «lo que
  queda abierto, el aviso sin hueco», v36).
- **Teclado abierto.** Donde encoge la página, el campo del peso sube por encima de la barra
  (`scroll-margin-bottom`, y un `scrollIntoView` al cambiar el alto); donde no, la barra queda detrás
  del teclado. El mismo margen evita que un control con el foco quede tapado.
- **− y + de 48 px, sin que la fila crezca**: los 6 px salen del relleno del stepper, así que la cifra
  pasa encima de los botones en los mismos anchos que antes.
- **Mantener pulsado** repite a los 400 ms y cada 120, por `adjW` y `adjR`: solo salen pesos que
  existen. Para al soltar, al salir el dedo, al desplazar, al esconderse la app y si el botón deja de
  verse. Con el dedo el navegador captura el puntero y `pointerleave` no llegaría: se suelta al
  empezar. El click que manda al levantar no cuenta si hubo repetición; el del teclado y el de un
  lector de pantalla (`detail` 0) cuentan siempre. «Series» no repite: cada toque rehace el paso.
- Sin datos nuevos: las series se guardan igual. Pruebas en `tests/pruebas_pantallas.js`.

Publicar v41: `VERSION` pasa a «v41 · lo que no haces y el botón fijo» y **`CACHE` se queda en `mi-rutina-v33`**: `sw.js` y los
archivos que guarda no cambian.

### Cerrado en v40

El modo guiado en un gimnasio de verdad: cambiar, posponer, copiar y anotar molestias sin salir de la serie.

**La misma serie de la última vez, a un toque** (HU-24). `ultimaDe(k, id)` da el último registro de
`rp_logs` con series y `k` de la rutina en curso, y si no hay, `lastLog`; de ahí salen la pastilla
(`previoHTML`) y la línea «La última vez», para que las dos hablen de la misma sesión. Solo lee: sin
datos nuevos. El peso se escribe con su unidad (`fmtSet`), como en todas partes desde HU-66. Pruebas
en `tests/pruebas_guiado.js`.

**Cambiar el ejercicio desde la serie** (HU-19). Un solo sitio cambia (`cambiaEj`) y uno solo lo
aplica (`routineBuckets`, con la fecha de la sesión que se mira), así que lista, guiado, minutos,
Finalizar, historial y el asistente ven lo mismo.
  - `rp_session` gana dos campos **opcionales**: `swapHoy` (`{original: el de hoy}`) y `cambiados`
    (`{id: original}`, lo que se dejó con algo hecho). Sin ellos, y con una sesión de v35, todo es
    igual. Ninguna clave nueva; «Siempre» es `rp_swaps`, como antes.
  - La entrada de `rp_history` de una sesión con cambio lleva `swapHoy`, también opcional: el
    original cuenta como hecho en la vuelta y en la semana.
  - Lo dictado del original de hoy se queda en él, sin agregarlo otra vez a la rutina.
  - El radar de Progreso remitía a una opción «desde su ficha» que no existía: ahora dice «Cambiar
    ejercicio», en su serie. La lista de excluidos (`rp_excluidos`, HU-18) ya se respeta si está.

**Dejar un ejercicio para después** (HU-22, HU-107). `rp_session.order` (`[exId]`, opcional) guarda el orden
de hoy, y `routineBuckets` lo aplica (`ordenaHoy`). Se queda fijo el tramo más largo que ya va en el orden
del programa; lo demás es lo que hoy se movió: lo aplazado (`fin`) va en el bloque del que tiene delante, lo
adelantado (`antes`) en el del que tiene detrás, y lo aplazado tras el último, en el suyo (`b.fin`). Un orden
guardado por una versión anterior, con lo pospuesto en la cola, da lo mismo que daba. Lo que no esté en ese
orden —un agregado, lo recién cambiado— va en su sitio, y un cambio de HU-19 ocupa el sitio del que
sustituye. Uno de calentar que sale tras la carga lleva `calienta` y sigue sin contar como principal. Un
pospuesto a medias cuenta como pendiente en «Lo que queda», en el aviso final y en «Continuar».
  - `dejaDespues` es el único camino: lo usan el botón y el entrenador, y mueve también el paso guardado.
    Los recién dejados viven en memoria (`aplazados`): al recargar se olvida la vuelta, no el orden.
  - Al volver a él se abre la primera serie que falta (`pasoLibre`), y `aMediasEj` lo deja fuera:
    «Continuar» no devuelve al que se acaba de posponer hasta que se haga el que tiene delante.
  - Con la fila de acciones en dos líneas, el aviso «Deshacer» se quedaba sin hueco a 375×667: la fila
    va sin margen arriba ni abajo. Y las cajas que mide para colocarse se redondean a 1/64 px
    (`cajasQuietas`): con la entrada del paso en marcha, el ruido lo movía 1 px.

**Molestias en cualquier ejercicio, y cambiarlo** (HU-20). `rp_pain` no cambia de forma.
  - `doseHoy(k, id)` es `dose` con una serie menos si la última sesión de `rp_logs` (también solo con
    visto) tiene molestia. La leen el guiado, la lista, los pendientes y el dictado; `estMinutes` y la
    progresión siguen con `dose`. Lo que se ajuste ese día va en `rp_session.dosis` (`{id: series}`,
    opcional), nunca en `rp_doses`.
  - `alternaDe(k, id)` da la alternativa del botón y pasa por el mismo filtro que la hoja
    (`sePropone`), que ahora también respeta lo guardado en «No proponer» (`rp_prefs.evitar`).
  - `sanaDe(k, id)` (HU-127) va antes. Que carga cada uno lo dice `arSano`, la regla por articulación con que la app arma
    (HU-120): una sola tabla, y por eso pide `entrenador.js` al anotar la molestia (`pideSana`). Vale el del mismo músculo
    principal o uno grande que comparte el principal de uno de los dos: por la prensa, el empuje de cadera; por un remo, un
    curl no. Tampoco da nada por un calentamiento, ni pide peso en casa por uno que no lo lleva. Sin esa tabla, lo de antes.
  - Los de tiempo con carga dejan de enseñar el botón de molestia: el criterio lo pide solo en
    repeticiones.
  - **Hoy** (HU-107): `lejosDe(id, lista)` es la regla de `sinDolor` con la lista que se le dé, y `dueleEl(id, fecha)` la usa
    con lo anotado ese día (`dueleHoy`). `todayTarget` pasa por `sinSubir`, que recorta a la última vez; con `normal`
    (el radar, `appMantiene`), no. `stalled`, los dos fallos y `overloadIndex` miran el día de cada registro: no hay dato nuevo.
  - La referencia de Progreso de v35 se compara con la molestia de sus datos anotada al día siguiente, porque
    entonces esos dos ejercicios sí salían estancados.

**Series de aproximación por músculo** (HU-23). `warmupHTML` mira `yaTrabajado(k, id)`: lo hecho con
carga en esta sesión o, sin nada hecho, lo que va delante en el orden de hoy, con los músculos de
`ZONAS` (`p` y `s`). Sin datos nuevos. El remo en máquina ya no pide dos aproximaciones en su
indicación: va detrás del jalón, que ya calentó la espalda, y donde entra nuevo lo dice la pastilla.

**Lo que se ve es lo que se abre.** Borrada una serie, «Continuar» y la recarga abren la primera que falta
(`primeraQueFalta`). La fila resaltada es la que se abre también en el repaso y tras la medianoche
(`siguienteEj`, `pasoContinuar`). Mover además el paso al borrar, sin salir del guiado, se probó y se
retiró: con «Deshacer» durante el descanso saltaba la serie que faltaba. La deuda de v38 sigue abierta.

**Lo que encontró la última revisión** (antes de cerrar la v40).
- Un hueco de la rutina nunca desaparece. Cambiar el curl con barra solo hoy y poner la barra «Siempre»
  en el hueco del predicador dejaba la rutina con uno menos al día siguiente. No se ofrece lo que otro
  hueco hace hoy o tiene en el programa (`deOtroHueco`), tampoco el original. Y si los datos ya traen
  un cambio cruzado, repetido o por un ejercicio borrado, `routineBuckets` devuelve el original.
- Una molestia anotada sin llegar a hacer la serie también manda la próxima vez (`trasMolestia`): se
  prometía «una serie menos y sin subir» y a los tres días subía. Hecha la serie de menos, la
  progresión la da por completa.
- El aviso «Para que cuente en tu semana» pide lo mismo que se cuenta al cerrar (`cuentaBase`).
- Deuda: con «Solo hoy» puesto y la app abierta pasada la medianoche, «Dejar para después» no hace nada
  hasta registrar una serie o volver a entrar. Con la letra al 130 %, el aviso de haber dejado un
  ejercicio para el final tapa esos dos botones hasta que se va. El curl femoral no lleva
  aproximación: la sentadilla ya trabajó ese músculo como secundario, y el criterio de HU-23 lo excluye.

**De dónde sale el peso propuesto.** La progresión mira lo último que se hizo de un ejercicio en
cualquier rutina, y «La última vez» es la de la rutina en curso: con el remo en Empuje y en Tirón, la
pantalla decía «60 kg» y proponía 55 «con el mismo peso». Ahora la explicación dice de cuál viene.
Deuda: decidir si la propuesta debe mirar antes la misma rutina. Cambia el motor de la v37, así que va
en su propia historia.

Publicar v40: `VERSION` pasa a «v40 · el gimnasio real» y **`CACHE` se queda en `mi-rutina-v33`**: `sw.js` y los
archivos que guarda no cambian.

### Cerrado en v39

Anotar paseos y otras actividades hechas fuera de la app (HU-26). Caminar es lo que más hace quien
sigue el objetivo salud, y la app decía que sumaba «aunque aquí no se anote».

- **Clave propia, `rp_act`** (`[{date, tipo, min, int?, t}]`, la más nueva primero, tope `ACTMAX`).
  `rp_history` solo lleva rutinas y de él salen la meta, la racha, la adherencia y los récords: con
  los paseos dentro, cada una de esas cuentas tendría que aprender a saltárselos.
- **No cuenta para la racha.** La racha son semanas con la meta de fuerza cumplida; la historia no
  pide otra cosa y un paseo la volvería otra promesa.
- **Los minutos se suman una vez**, en `minutosSemana`: rutinas más actividades, con lo intenso por
  dos, que es la equivalencia de la OMS. La intensidad se pregunta como «¿Podías hablar mientras
  tanto?», que se contesta sin pulsómetro.
- **Lo que no se entiende no se cuenta ni se borra**: una fecha que no existe o unos minutos fuera de
  5 a 300 no salen en ninguna pantalla, pero siguen en la clave y en la copia.
- **Copia**: viaja con las demás `rp_`. Restaurar una copia anterior a v39 dice cuántas actividades
  se pierden. Una copia de v39 en v38 se acepta: v38 no la enseña, pero la conserva y la exporta.
- El error de los minutos sale junto al campo y no en un aviso flotante, que tapaba «Guardar».
- Pruebas: `tests/pruebas_actividad.js`, una o más por criterio.

Ver solo tus rutinas en este teléfono (HU-21). Quien entrena en casa tenía tres rutinas de gimnasio
en Inicio y en cada hoja, y al revés.

- **`rp_prefs.grupos`**, los nombres de grupo de `ROUTINES`, no los títulos que se ven, para que
  cambiar un título no rompa la elección. Sin el campo, o si no queda ninguno que exista, se ven los
  cuatro; con los cuatro encendidos el campo se quita. Sin el campo, Inicio recoge lo que no se usa en «Otras rutinas»
  (HU-127): se calcula al pintar, sin clave nueva.
- **Recorta listas, no datos.** La tarjeta de hoy, tu semana, el calendario, Progreso y el asistente
  no lo miran: lo del plan de hoy, lo empezado, lo elegido para hoy y lo ya hecho siguen a un toque.
  «Registrar rutina» también las enseña todas, porque lo hecho ya se hizo.
- **«Ver todas las rutinas»** cierra cada lista recortada (Inicio, la hoja del plan y «Otra rutina
  hoy») y no guarda nada. En la última hace falta: hechas hoy todas las visibles, saldría vacía.
- **Lo que se propone sale de lo que se ve** (`grupoFuerza`, `rutinaSuave`): sin eso, con el material
  en «Gimnasio» y ese grupo apagado, la tarjeta de hoy seguía ofreciendo Empuje.
- Pruebas: `tests/pruebas_grupos.js`.

**Un toque doble no deshace lo guardado.** Al guardar en el calendario, el «Deshacer» del aviso o un
«Quitar» de la página quedaban bajo el mismo dedo y el segundo toque lo borraba. `sordo()` deja la
app sin recibir toques 600 ms después de guardar desde una hoja, y después de tocar el botón de
un aviso (`toastToca`, HU-109): el que queda es más corto y el segundo toque caía en lo de debajo. Tras el botón de un
aviso solo no se oye **el mismo sitio**, a menos de 40 px del primer toque (HU-119): quien deshacía y tocaba «Registrar
serie» enseguida perdía la serie sin que nada lo dijera. Al cerrar una hoja sigue sorda la app entera: ahí el segundo
toque caía en otra opción de la misma hoja, que aún se está yendo. El aviso de hacer una copia cuenta
también las actividades.

Publicar v39: `VERSION` pasa a «v39 · tus paseos y solo tus rutinas» y **`CACHE` se queda en `mi-rutina-v33`**: `sw.js` y los
archivos que guarda no cambian.

### Cerrado en v38

El asistente con Claude, con su estudio de factibilidad en `docs/ia-claude.md`: tres historias que
van en cadena. HU-06a pone la clave, el permiso, el modelo, el tope y la única función que llama a
la API; HU-06b, lo que el asistente puede nombrar y los validadores; HU-06i, registrar series
dictándolas. Con él va el Sprint 3, «Experiencia de uso» (abajo): Inicio, modo guiado, Progreso,
avisos y Ajustes.

El asistente con Claude: la base (HU-06a). Es la parte que no se ve: dónde vive la clave, qué se
acepta, cuánto se gasta y cómo se llama a la API, para que cada función del asistente solo tenga que
pedir y validar. Cómo se ve, en §8 «Entrenador».

- **La clave, en el teléfono y fuera de la copia.** `ia_clave`, `ia_ajustes` (`{modelo, tope_usd,
  consentimiento:{v, fecha}}`) e `ia_gasto` (`{mes, usd, llamadas, por_funcion}`) no empiezan por
  `rp_`: `exportData()` no las lleva e `importData()` no las toca, tampoco al volver atrás tras un
  error, sin cambiar ese código. «Borrar todos mis datos» sí las borra, y su confirmación lo dice.
  Ninguna clave `rp_` nueva. Lo mismo vale para `ia_charla`, `ia_cambios` (HU-89) e `ia_notas`, «Lo que sé de ti»
  (HU-123: `[{t, date}]`; la limpia `entNotas` al leer, porque `LIMPIA` es de lo que va en la copia).
- **El SDK oficial, en `vendor/`.** `@anthropic-ai/sdk` 1.24.0 empaquetado fuera del repo en un
  módulo ESM (versión, huella y tamaño en `docs/ia-claude.md` §8.2), con sus licencias al lado, y
  cargado con `import()` solo la primera vez que se usa. `sw.js` no lo mete en `ASSETS` (su fallo
  dejaría sin instalar el service worker) y lo guarda en su primera descarga buena, como
  `figuras.js`; su nombre lleva la versión, así que `CACHE` no sube.
- **Una sola función llama a Claude.** `iaPedir()` comprueba clave, permiso, red y que el peor caso
  de la llamada quepa en el tope; manda el sistema fijo, el bloque estable con `cache_control` y lo
  que cambia al final; `output_config` con el esfuerzo explícito y `json_schema`; con Opus 5.6 y
  Sonnet 5.6, el respaldo del servidor (`fallbacks: "default"` con la beta
  `server-side-fallback-2026-07-01`), y con Haiku 5.5, sin él. Mira `stop_reason` antes que el
  contenido (`refusal`, `max_tokens` y `schema_enforcement_failed`), lee el último bloque de texto y
  cobra el `usage` aunque la respuesta se descarte. Los errores del SDK pasan, de la clase más
  concreta a la más general, a un mensaje fijo sin su contenido. Nada se escribe en la consola.
- **Decisión de producto:** Opus 5.6 por defecto, con Sonnet 5.6 y Haiku 5.5 en el selector y su
  costo a la vista (por conversación desde la HU-102; los 5.6 cuestan lo mismo que los 5.5; la tabla del estudio está al día), y un
  tope de $10 al mes. El permiso solo vale en la versión vigente (`IA_CONSENT`): si cambia lo que se
  envía, se vuelve a pedir. Una cuenta con datos que ya se enviaban no lo es: se añade a «Qué se envía» y el
  permiso sigue (HU-105, lo que da el plan completo, que son esas series por esas veces a la semana). No hay interruptor aparte: se apaga retirando el permiso o quitando la
  clave. Una clave se acepta con 20 caracteres o más y sin espacios, sin exigir su prefijo, para que
  pasar a un intermediario (la opción b del estudio) no obligue a tocar esto.
- **Pruebas** en `tests/pruebas_asistente.js` (nuevo), escenario «Asistente · base»: apagado de
  fábrica; disponible solo con las cuatro condiciones (permiso de otra versión, tope gastado o a 0,
  gasto de otro mes, sin red); la clave solo en `ia_clave` y a la vista solo sus 4 últimos
  caracteres; «Probar clave» por `models.list`, sin gasto, también con la clave revocada; quitarla;
  el permiso con versión y fecha, y retirarlo; el modelo por defecto, los precios y la elección; el
  tope con coma decimal; el contador con y sin caché, por función y por mes; exportar, importar
  (también cuando la restauración falla a mitad) y borrar; `iaPedir` con cada modelo, cada
  `stop_reason`, un bloque de respaldo antes del texto, cada error y el tope; el estado al irse y
  volver la red; el SDK de verdad, cargado en el arnés con un `fetch` de mentira, para ver la petición
  que sale; y que ningún archivo del repositorio tenga algo con forma de clave. En «la app sin
  asistente funciona igual», recorrer y entrenar no crea claves `ia_` ni pide el SDK. En
  `pruebas_sw.js`, el SDK fuera de `ASSETS`, guardado en su primera descarga buena y servido sin
  red. El preludio veta `api.anthropic.com` y `vendor/anthropic-sdk-*`: si algo se escapa, la prueba
  falla.

Lo que el asistente puede nombrar, y los validadores comunes (HU-06b). Que el asistente solo use
ejercicios que esa persona ya puede hacer no se le pide al modelo: lo comprueba el código.

- **`iaCandidatos(primera)`.** Las rutinas del teléfono son las del plan o con sesiones en las últimas
  8 semanas, en el orden de la pantalla; sin ninguna, las del objetivo (salud: las de casa; masa: las
  demás). De cada una entra lo que se hace, ya con los cambios aplicados, sus cambios declarados, sus
  opcionales y lo agregado por la persona (`rp_extras`, también sus ejercicios propios no borrados).
  Con `primera`, los de esa rutina van delante. Para apuntar lo ya hecho no se quita nada: ni
  «No proponer» ni las molestias lo impiden.
  Las restricciones del perfil nunca salen en claro: solo sale lo permitido.
- **Validadores en código.** `iaMotivoId` (en el catálogo y en las rutinas),
  `iaValidaSerie` (peso de 0 a 500 kg, reps enteras de 1 a 100, segundos de 1 a 3600 y reserva de 0
  a 10, cada uno solo donde aplica según `iaMedida`: peso, reps o tiempo; lo que no aplica sale a
  `null`). Con `huecos`, lo que falta sale a `null` para completarlo y lo que no cuadra sigue fuera. Los de
  mismo músculo, equipo y número de series se escriben con la historia que proponga cambios: hoy
  nada los usaría (`docs/ia-claude.md`).
  `detectarDolor` busca raíces de dolor sin tildes, en código y por exceso, y trae su línea fija de
  consulta (`IA_CONSULTA`). Cada rechazo lleva su motivo en palabras, para enseñarlo.
- **«No proponer»** ya no sale en Ajustes: el dictado no lo usa y la fila prometía algo que no
  hacía. Vuelve, con el filtro de las molestias repetidas, en la historia que proponga cambios
  (`docs/ia-claude.md`); desde HU-18 es la lista «Ejercicios que no haces». Lo que alguien guardó en `rp_prefs.evitar` se queda: las demás preferencias
  reescriben `rp_prefs` entero y lo conservan, y entra en la copia de seguridad. Nunca se envía.
- **Decisión de producto:** los rangos son de lo posible, no de lo sensato: cazan un «900 kilos» mal
  oído, no juzgan a nadie. 0 kg vale, como a mano («sin peso»). La reserva se guarda como en el
  guiado, de 0 a 3 (3 es «3+»), y en pantalla se dice como allí: «cuántas más podías».
- **Pruebas** en `tests/pruebas_asistente.js`, escenario «ejercicios permitidos y validadores»: los
  ids salen del catálogo y de las rutinas del teléfono, con sus cambios, opcionales y agregados, y no
  los de casa en el teléfono del gimnasio; «No proponer» y 2 molestias en 28 días no quitan nada; las
  rutinas del objetivo sin plan; la rutina de hoy delante; un id inventado o de otra rutina, con su
  motivo, y el de «No proponer» válido; cada rango por arriba y por abajo, con decimales y como
  texto, y 0 kg; con huecos; `detectarDolor`; y «No proponer» fuera de Ajustes, conservado al cambiar
  otra preferencia, en la copia y de vuelta al importarla.

Registrar series dictándolas (HU-06i). Para cuando no se puede apuntar a mano: se dice «press de
banca, tres series de 10 con 40 kilos, y en la última podía hacer 1 más» y queda registrado como si se hubiera hecho
desde el guiado.

- **Qué se envía.** Solo el texto, la lista de los ejercicios de las rutinas del teléfono
  (`iaCandidatos`, primero los de la rutina de hoy: id, nombre y si se mide en peso y repeticiones,
  repeticiones o tiempo, y «por lado» donde toca) y la unidad. Sin el filtro de «No proponer» ni de
  molestias, que no impiden apuntar lo ya hecho, y sin decir por qué está cada uno. El sistema y la
  lista van primero, con la lista como bloque estable con `cache_control`; el texto, al final.
  Esfuerzo bajo y 8000 de salida como tope (el peor caso, unos $0,17 con Opus 5.6, en
  `docs/ia-claude.md`). El permiso de HU-06a lo dice con estas palabras, y
  también que «Hablar» pasa la voz a texto con el servicio del navegador.
- **El esquema.** `{series:[{ejercicio_id, peso_kg, reps, segundos, rir}], no_entendi:[…]}`, con
  los ids como `enum` y `null` donde no aplica (`"type":[…,"null"]`, sin `nullable` ni mínimos, que
  la salida estructurada no admite). Aun así, cada serie pasa por `iaValidaSerie` (HU-06b): lo que no
  cuadra va a «No entendí» con su motivo, nunca a la lista; lo que falta sale en la fila con el campo
  vacío para completarlo. El sistema dice que «sin peso» es 0 y que «por lado» se apunta como a mano.
- **Guardar.** Nada se escribe sin «Guardar», y un segundo toque no guarda dos veces: la hoja queda
  marcada como guardada y, al cerrarse, la rutina no recibe toques durante `SERIE_MS`, como el
  guiado tras «Registrar serie». Todo se vuelve a validar, porque la persona pudo cambiarlo; si algo
  no vale, ninguna serie se guarda, la fila se nombra y el aviso se desplaza a la vista con el foco.
  La revisión se titula «Revisa y guarda», que cabe a 320 px, y cada cambio de fase (escribir,
  revisar, elegir ejercicio) abre la hoja desde arriba: tras un error, la revisión abría desplazada y
  tapaba la serie 1. Lo que no está en la rutina lo dice su fila («al guardar se agrega») y se agrega
  por `agregaExtra`, el mismo camino de «Agregar ejercicio»: sale en la lista y, al finalizar, en
  `rp_logs` y en el historial. Se agrega después de las series y solo si cupieron, para que un
  teléfono lleno no deje un ejercicio agregado sin series; si lo único que no cabe es agregarlo, el
  aviso dice que las series sí se guardaron. Con otra rutina a medias
  hoy no se toca nada (HU-63); una sesión de otro día se cierra con su fecha y la de hoy se une con la
  memoria, como al entrar al guiado. Cada serie va por `apuntaSerie`, el núcleo que ahora comparte con
  `logSet`: memoria, `rp_session`, récords y, con ellos, progreso, historial y «Deshacer». Un
  ejercicio queda hecho al llegar a sus series previstas, como en el guiado. Las de tiempo y las de
  reps sin carga declarada no guardan cifras, como en el guiado, y se marcan como hechas: es lo único
  que queda de ellas. Con el teléfono lleno no se dice «guardadas»: queda a la vista el aviso de que
  no cupo, y las series siguen en memoria y en pantalla.
- **Errores.** Sin red, tiempo agotado, clave, saldo, límite de gasto de la cuenta (el 429
  `enforced_spend_limit_reached`), demasiadas peticiones, modelo que la clave no ve (404), petición
  no aceptada (400), servicio, rechazo, salida no válida o cortada y tope: cada uno con su mensaje, y
  el texto sigue en el campo para reintentar. El 400 no trae código propio: se mira lo que dice, sin
  enseñarlo. Si habla de saldo, el de saldo; si es de Opus 5.6 y habla de retención, que la cuenta
  puede necesitar guardar los datos 30 días, con «Usar Sonnet 5.6» o «Usar Haiku 5.5», que no lo
  piden, en la misma hoja; cualquier otro, petición no aceptada. «Probar clave» dice si el modelo elegido está entre los de la clave, y nada si la lista
  sigue en otra página. «Cancelar»
  mientras piensa corta la petición, y una respuesta que llega tarde, o con la hoja ya cerrada, no
  cuenta. Lo gastado se cobra aunque se descarte. Cerrar la hoja sin guardar tampoco pierde lo
  escrito: queda en memoria, nunca en `localStorage` (puede hablar de molestias), y vuelve al abrirla
  otra vez en la misma rutina; «Borrar todos mis datos» también lo olvida.
- **Decisión de producto:** el botón va en la pantalla de la rutina y no en el guiado: allí ya se
  ven las series del día, y el guiado sigue igual para quien registra a mano. Con voz, «Hablar» es
  el botón principal; sin ella, «Entender lo dictado», y el micrófono del teclado hace lo mismo en el
  campo. En pantalla, ni «RIR» ni «tokens»: «podías 1 más», como el resto de la app, y sin un punto
  delante que, a 320 px, quedaba suelto al principio de la línea.
- **Pruebas** en `tests/pruebas_asistente.js`, escenario «dictar series»: el botón solo con el
  asistente disponible, y con la red; lo que se envía, entero (sistema, lista exacta y en su orden,
  enum, texto y unidad, 8000 de tope), con lo vetado y lo que tiene molestias pero sin decirlo, sin
  fechas ni el objetivo; revisar,
  cambiar el ejercicio, cancelar y guardar; lo guardado igual que lo registrado a mano en el guiado
  (sesión, récords y, al finalizar, `rp_logs` e historial); borrar y deshacer una serie dictada; las
  series de antes se conservan; lo corregido manda y lo que no vale no deja guardar; otra rutina a
  medias; ids inventados o de fuera y cifras imposibles a «No entendí», y lo vetado registrado; lo que
  falta, en blanco y con el aviso enfocado; 0 kg; el doble toque; uno de otra rutina agregado y en
  `rp_logs` e historial al finalizar; el teléfono lleno, sin agregar nada sin sus series y con el aviso
  de series guardadas si solo falla agregar; el 400 de retención con el cambio de modelo, y el de
  saldo u otro sin culpar a la retención ni enseñar el texto; la hoja arriba al cambiar de fase;
  «Borrar todo» y lo escrito; el texto del
  modelo escapado; sin ninguna serie; cada `stop_reason`, la red y el servicio con el texto intacto;
  cancelar y cerrar mientras piensa; lo escrito vuelve tras cerrar sin guardar y no se escribe en
  ningún sitio; el gasto y el tope; la línea de dolor; la voz (`es-CO`, el texto
  corregible y sin reconocimiento o con error). En `pruebas_letra.js`, el recorrido a 320, 375 y
  430 px y al 100 y 130 % pasa también por Ajustes con el asistente y la hoja de dictar con un
  aviso, revisando y eligiendo ejercicio. La prueba de «lo mismo que a mano» espera a que pase el
  candado de `SERIE_MS` antes de la segunda serie: el descanso entra a los 300 ms justos, el reloj a
  veces marca 299,9 y la app la descartaba con razón una de cada tres veces en CI.

#### Sprint 3 · Experiencia de uso

**Progreso empieza por lo que importa a cada objetivo** (HU-68). Con objetivo salud, lo primero era
el resumen del mes y el «Índice de fuerza», y la constancia quedaba al fondo; «Sobrecarga» y
«radar» no se explicaban, y los récords del mes contaban cualquier repetición de más.
- `renderProgress` pasa de una función a doce bloques (`PROG_BLOQUES`) ordenados por objetivo
  (`PROG_ORDEN`). Ningún análisis cambia: la referencia de v35 se compara bloque a bloque con los
  cambios de orden y de texto escritos uno a uno, y `rp_logs` se sigue leyendo una vez por pintado.
- La semana en salud. **150 minutos es la referencia de la OMS** y el programa de casa son tres
  sesiones de unos 30: la tarjeta dice que caminar también suma aunque no se anote, para que quedarse
  en 95 no se lea como un fallo. `histRows` trae ahora la duración (`dur`), 0 si falta o está rota.
- `prFeed` da el nivel de cada récord (`lvl`). El 1RM estimado se compara con el de **todas** las
  series anteriores, también las que no llegan al mínimo del rango. Sin peso vale 0, así que un
  récord de reps es de nivel 2 si llega al mínimo del rango: si no, en casa no habría ninguno. Pero
  solo si ese ejercicio nunca llevó peso: bajar de 3 kg a 0 y hacer más reps no es un máximo. A
  0 kg el texto son las reps («12 reps», no «+1 reps a 0 kg»).
- «100 = tus primeras sesiones» y no «tu primera semana»: la base es la mediana de las tres primeras
  sesiones de cada ejercicio. «Fuerza estable. Mira abajo qué músculo lleva más semanas sin récord»
  remitía a algo que no existe; ahora dice qué hacer.
- `rutinaParaLlenar` elige la rutina del botón: la que está a medias, la de hoy o, si hoy no toca, la
  siguiente de fuerza. Nunca una de postura, que no llenaría esos bloques. Hecha la de hoy no hay botón (HU-131):
  Inicio dice «Listo por hoy», y Progreso invitaba a otra el mismo día.
- El pesaje fuera de 30-250 kg no se guarda, dice qué se espera y deja la cifra para corregirla
  (antes, hasta 400 pasaba y lo demás se callaba). Corregir el de hoy también redondea a una decima.
  Un pesaje viejo fuera de esos límites se sigue leyendo y se puede quitar.
- La semana no afirma minutos que no hay: una sesión a medias también puede guardar `dur` 0
  (abierta más de cuatro horas, por ejemplo), y la tarjeta decía a la vez «suma minutos» y «0 de
  150». `aMedias` dice si faltaron ejercicios y `mediasJuntas`, si aun así suma, por sus otros ratos
  o por su trabajo (HU-121): las dos juntas son la única definición, para la meta y para esta frase.
- **Deuda conocida**, anterior a esta historia: un registro previo sin series (hecho solo con el
  visto) hace que la primera serie real salga como récord (`prFeed`), y el vacío del índice pide «3
  sesiones registradas» también a quien ya las tiene, si la última es de hace más de 21 días.

**«Empezar» empieza, y «Otra rutina hoy» sin tocar la semana** (HU-64). «Empezar» abría la lista de
la rutina, donde había que tocar otro «Empezar»; y para entrenar otra cosa un día la única forma a
mano era el riel, que cambia el plan de todas las semanas.
- `goToday(k)` abre la lista y encima el guiado (`openRoutine` y `startRoutine`, dos entradas en el
  historial), así que el atrás ya servía. Antes cierra la sesión que quedara abierta de otro día,
  con su fecha: casi siempre es de esta misma rutina, y sus series contaban como hechas hoy en la
  lista de detrás. Con otra rutina a medias sale la hoja de conflicto de siempre (HU-63).
- **`rp_hoy`** `{date, key}`: la elegida para hoy. Se lee antes que el plan y solo si la fecha es la
  de hoy y la rutina existe; `rp_plan` no se escribe. Va en la copia como cualquier `rp_*`. Si la app
  se queda abierta de un día para otro, Inicio se repinta al volver a ella y, si está a la vista, al
  pasar la medianoche (`miraDia`, `esperaDia`). El Calendario y Progreso, igual (`alDia`, HU-137), menos con una hoja encima o
  algo a medio escribir. Si el día elegido era hoy, pasa al nuevo hoy; otro elegido a propósito se queda.
- **`rp_planes`** `[["AAAA-MM-DD", los siete días de rp_plan], …]` (HU-133): qué plan había cada día. Cada entrada vale
  desde su fecha hasta la de la siguiente; `null` en vez de los siete días es «no se sabe». Lo escribe `apuntaPlan`, desde
  `ponPlan`, al abrir la app y al deshacer en el entrenador. Si al abrir el plan no es el último apuntado (una copia de otra
  versión), ese tramo pasa a no saberse, en vez de darlo por bueno. Se queda con lo que alcanza `rp_semana`, y sin nada
  puesto en la semana no hay clave. «Deshacer» no la mira por trozos (`entDif`): se pone al día con el plan que vuelve. Una
  versión anterior no la conoce y no la toca; una copia sin ella entra entera y empieza a contar ese día.
- **`rp_semana`** `{"AAAA-MM-DD": lo que iría en rp_plan}` (HU-96): lo que toca en esa fecha, solo esa
  vez. Lo lee `planCrudo`, por donde pasan el riel, la tarjeta, el Calendario y el recordatorio, y lo
  escribe `ponSemana` (`""` es «nada» solo esa vez; `null`, que solo pone `ponPlan`, un día nuevo que ya
  pasó; en las copias de hasta la v58 los dos eran `null`, y se siguen leyendo como entonces), que quita lo de hace más de cuatro semanas (las que mira Constancia; hasta la v56,
  lo de antes de esta). `rp_hoy` manda sobre él. Cambiar el plan de un
  día de la semana (`ponPlan`) suelta lo de esa fecha: si no, lo nuevo no se vería. La meta, la racha y
  la constancia salen del plan y del historial, así que mover un día no las cambia; quitarlo, sí (HU-115,
  §8 Inicio).
- La hoja trae las rutinas de fuerza de tu material (sin elegirlo, las de tu objetivo), lo que haya
  en tu semana y las de postura y cuello; marca la de la tarjeta y no ofrece las hechas hoy. Las de
  otro material siguen en la lista de Inicio.
- Textos: «3 de 14 hechos · sin cerrar», «Listo por hoy» sin exclamación (§11).
- El aviso de copia y la pista del riel vacío usan el margen único de 16 px (343 px de ancho en un
  teléfono de 375 px, 358 en uno de 390). El aviso, además, deja de ir pegado al riel.
- Decisión: «Continuar» de la tarjeta también entra directo al guiado; con «Empezar» a un toque, que
  retomar costara dos era la misma pantalla de más.

**Recordatorio, copia y registro que confirman lo hecho** (HU-67). Activar el recordatorio dejaba una
hora que nadie había elegido, compartir la copia no decía si se había guardado, importar mezclaba las
claves de la copia con las del teléfono y registrar a mano no tenía vuelta atrás.
- **Recordatorio.** `horaHabitual()` es la moda de la hora de `rp_history`, en punto; si empatan, la
  más reciente; las añadidas a mano no tienen hora. Por defecto la lista está vacía. Denegar no guarda
  nada. El permiso se mira en un solo sitio, `remPermitido()`, también al programar: quien lo quitaba
  desde el teléfono seguía viendo el interruptor encendido. Los avisos, sin emojis.
- **Copia.** El archivo es `mi-rutina-AAAA-MM-DD.json` (`_app` sigue siendo `rutina-postura`, y las de
  antes se importan igual). «Copia lista: …» o «No se guardó la copia», cinco segundos y solo cuando
  el menú de compartir termina.
- **Importar.** `copiaReemplaza()` quita las `rp_*` que la copia no trae y escribe las suyas en el
  mismo `try`; si algo falla vuelve la foto entera. Antes, la rutina propia o el salto de placa de
  este teléfono sobrevivían a «reemplazar».
- **Registrar en el calendario.** Deshacer vuelve a la foto de `rp_history` y `rp_streak`, byte a
  byte. Si no cupo, se dice y no se confirma. Quitarla con «Quitar» retira antes el aviso.
- **Un aviso con botón se coloca en cualquier vista sin tapar controles.** `colocaAviso` lo hacía solo
  en el guiado; la búsqueda sale a `colocaLibre(el, cs, cr, antes)` y las cajas de los controles a
  `cajasQuietas(sel)`. En el guiado parte de debajo de la barra, como antes; en las demás vistas, de
  su sitio de abajo, donde caía sobre «Registrar rutina» o la barra. En Calendario el hueco que hay
  siempre es la leyenda: al abrir la hoja de registrar queda a la vista, y el texto es una palabra
  para que quepa en una línea a 320 px con la letra al 130 %.
- `abreHoja(id)` abre todas las hojas y retira el aviso que hubiera: taparía sus opciones. Y las abre por arriba (v59): el
  navegador guarda el desplazamiento de la anterior, y el día se abría sin su título.
- El aviso de copia de Inicio va en tinta neutra: el rojo es para lo que duele o se borra (§2).

**«Continuar» va al siguiente sin hacer y la lista dice lo mismo** (HU-62). Con los tres primeros
marcados desde la lista, «Continuar» abría el guiado en la caminadora, ya hecha: `enterGuided`
tomaba `s.stepi`, que un visto nunca mueve, y el resalte, el anillo y el botón contaban cada uno a
su manera (el anillo solo vistos, el botón «4 de 14» con tres hechos).
- `hechosHoy(k)` (visto o alguna serie) cuenta para el resalte; el anillo y el botón, también hasta
  HU-95, que los dejó solo con los vistos: decían «3 de 14 hechos» con dos en la lista;
  `firstPending(k)` da el primero sin hacer en el orden de `routineBuckets`, y `pasoContinuar`
  respeta el paso guardado solo si está a mitad de un ejercicio sin visto (con series o pasada su
  primera serie). Desde HU-132, también si está en la primera de uno sin hacer, si ya se hizo algo
  que no sea calentar (§8). El paso elegido se guarda, para que recargar vuelva a él. La sesión de v35 del
  juego `madre` (guardada en la primera serie del peso muerto, sin series) ahora abre en el primero
  que falta; la prueba del aviso de pendientes empieza por el peso muerto para seguir probándolo.
- Al marcar un visto, `updateNextEx` mueve el resalte y repinta solo las dos figuras que cambian:
  la grande y animada pasa a la nueva siguiente y la marcada encoge como una hecha, sin mover el
  scroll.
- Un solo primario sólido (el botón fijo); el play de la siguiente, en tinte. La familia, en la
  cabecera del bloque (`.btit` y sus pastillas); el chip de cambio dice «Cambiar» con su icono (el
  nombre completo va en su `aria-label`); «Tuyo» se va de la fila, porque «Editar» ya lo dice. La
  zona solo si cabe en la línea del objetivo. Fuera `.ex.off{opacity:.6}`: el opcional sin agregar
  pasa de un contraste por debajo de 4,5:1 a más de 4,5 en los dos temas.
- Decisión: «como mucho 3 líneas» se lee como tres datos (nombre, objetivo y una etiqueta). El
  nombre se sigue leyendo entero (§8), y con un nombre largo en un teléfono estrecho ocupa dos o
  tres líneas; lo que no puede pasar es que la etiqueta baje de línea cabiendo al lado.
- Salir del guiado guarda el paso siguiente solo si la serie del paso se acaba de registrar
  (`serieRecien`, que pone quien registra y quita pintar otro paso), en vez de mirar si el
  descanso está en pantalla. La flecha durante la confirmación de «Registrar serie» vuelve un paso
  y el descanso ya no salta después (con HU-66, vuelve a esa serie para corregirla).

**Terminar desde el guiado, con un solo final** (HU-65). Terminar desde el guiado eran tres
toques (salir, «Finalizar rutina», «Finalizar y guardar») y la hoja cerraba sin resumen: volvía a
Inicio sin récords ni cifras. «Volver al inicio» hacía `history.back()` y caía en la rutina.
- `.gcount` pasa a botón (44 px) y abre «Lo que queda» en la hoja de siempre (`#planov`): los
  pendientes de `pendientes()`, el sitio del aviso de HU-09 (`#quedaAviso`, vacío) y «Terminar y
  guardar». `finish()` se parte en `cierraSesion` (la semana y los pendientes de antes, y el
  guardado) y `doneScreen`, que también usa `confirmFinish`: la hoja se cierra con el atrás y el
  final se pinta sin esperarlo. Rescatando la sesión de otro día, «Guardada · X de Y» sale si a
  ella le faltó algo, no por los pendientes de hoy.
- `exitToHome` vuelve 2 entradas desde el guiado (Inicio > rutina > guiado) y 1 desde la hoja de
  la rutina; donde caiga, esa entrada pasa a ser Inicio. Si el atrás que cierra la hoja aún no ha
  llegado, espera a él (`hojaCerrando`): contar desde la hoja iría de más.
- Pie `.donepie` fijo (sticky) con «Volver al inicio», también en «Nada nuevo que guardar».
- Tres cifras siempre (`terceraCifra`). Descartar sin `confirm()`: `pideDescartar` pregunta en la
  hoja y `discardSession` hace lo de siempre.
- **La regla del 60 % cuenta solo los ejercicios principales** (`cuentaBase`: entrenamiento y
  bloque secundario, sin calentamientos ni opcionales sin agregar). Cada sesión guarda en
  `rp_history` `exBase` y `exBaseDone`, y `gymSessionsByWeek` los usa; las sesiones de antes, sin
  ellos, siguen con `exDone/exTotal`, así que ninguna semana ya contada cambia. Decisión de
  producto: con el total, cinco calentamientos y tres principales eran el 60 % de 13 en
  «Equilibrio»; ahora hacen falta 5 de sus 8 principales (en Empuje, 6 de 9). `minimoSemana(n)`
  es `ceil(6n/10)`, sin el error de coma flotante de `0,6·n`. Desde la HU-121 cuentan también las
  series de esos principales (§8, «Un entreno también cuenta por el trabajo hecho»).

**La flecha, salir y los números del guiado sin sorpresas** (HU-66). En el descanso de la serie 2
la flecha abría la serie 1, y volver a registrar añadía una tercera; «se guarda solo» vivía en un
`title`, que en el teléfono no se ve; el peso salía «22.5» y «22.5×8» según la pantalla; los
sostenes de un lado pedían «Iniciar» en cada lado y la reserva hablaba en jerga.
- `guidedBack` con `serieRecien` entra en corrección (`corrige`: el paso y la serie) en vez de
  `stepi--`; `logSet` la sustituye con `ponSerie`, el mismo punto que corregir la serie en su línea
  (`saveSet`): rehace los récords y guarda la sesión. Sin series que corregir sigue como antes, y
  salir corrigiendo guarda el paso siguiente (la serie ya está anotada).
- La X pasa a botón `.gsalir` con texto, también en el aviso de pendientes; `avisoGuardado` solo
  si hay sesión. La pista es `pistaGuiado()`: sin la marca en `rp_prefs` y sin historial, para que
  quien ya entrena (datos de v35/v36, sin la marca) no la vea. No se crea ninguna clave `rp_*`.
- `fmtC` (la de HU-68), `fmtSet` y `conComa` en vez de `fmtW` donde se lee el peso de una serie; el
  chip «Salto» y Ajustes siguen como estaban. La hoja de finalizar deja que las series bajen de
  línea bajo el nombre (con la unidad no cabían al lado a 375 px con la letra al 130 %).
- `advance` arranca el reloj del lado derecho cuando el paso anterior era el izquierdo del mismo
  ejercicio. `.rirb.on`, `.minibtn.on` y el + de `.planopt.addnew` usan `--on-primary` (en tema
  oscuro el blanco sobre el azul claro se quedaba en 2,5:1; ahora 6,8:1). `esc(s.name)` en `frame`. El
  stepper de series es una caja hundida (`.stepper.sunk`): es un ajuste, no un dato de la serie.
- En el panel de la ficha, la columna del mapa crece hasta su etiqueta y la figura cede el sitio:
  a 320 px con la letra al 130 %, «Espalda» se salía del panel (se ve en la primera sesión, con la
  ficha abierta).
- Decisiones: la unidad del control va en el rótulo («Peso (kg)») y no junto a la cifra, por la
  fila de − y +; el aviso de «Guardado» solo sale si hay algo guardado; la pista solo la ve quien no
  tiene ninguna sesión, y se recuerda en `rp_prefs.pistaGuiado` (el issue decía `rp_tips`: no se
  crea una clave nueva).
- Revisión (ciclo 1). Con el teléfono lleno, salir repite «No cupo» y no dice «Guardado»; el aviso
  sale ya con la rutina pintada y sobre su barra (`sobreBarra`), sin tapar «Continuar».
- Volver con la flecha a un paso cuya serie ya está anotada la abre para corregirla, con sus valores
  (`serieDe`), y avanzar tras una corrección sigue corrigiendo si la siguiente ya está: la flecha
  tras la última serie de un ejercicio, dos flechas en el descanso o saltarlo y volver ya no añaden
  series ni récords falsos. Entrar por la ficha no cambia: se anota detrás. Borrar la serie que se
  corrige deja de corregir, y salir retoma en ella.
- `bajoElDedo` pone la guarda de `SERIE_MS` de `#guided` tras «Lo que queda», «Saltar descanso»,
  «Saltar ejercicio» y «Hacerlos ahora»: un toque doble caía en la pantalla nueva.
- `rp_session` guarda también `paso` (`{id, setNo}`) junto a `stepi`: con las series de otro
  ejercicio cambiadas, «Continuar» vuelve a la misma serie; las sesiones de antes, sin `paso`,
  siguen por el índice (`pasoGuardado`).
- Guardar la nota cambia solo la nota: el reloj de un sostén sigue.
- El aviso del 60 % suma lo guardado hoy a medias en la misma rutina (`mediasHoy`), y la semana
  cuenta igual esas sesiones juntas (`gymSessionsByWeek`); las que llegan solas siguen contando
  cada una.
- Tras cerrar con pendientes, el botón dice «Seguir · N de M hechos» (los vistos, HU-95) y empieza
  por lo que falta (`hechosVista`), en vez de «Empezar».
- Deuda: los botones de la reserva siguen en 36 px de alto y los de la barra del guiado en 44; a 48
  no caben a 320 px sin mover la fila. Volver a un ejercicio saltado no tiene camino propio más
  que «Lo que queda».

**Lo que encontró la última revisión** (antes de publicar la v38).
- El guiado entra, sigue y salta por la primera serie **sin anotar** (`pasoLibre`): con series
  dictadas a mitad de un ejercicio, «Continuar» pedía una ya hecha y se acababa con seis de cuatro.
  Con todas hechas, avanzar pasa al ejercicio siguiente y entrar desde su fila abre la primera para
  corregirla, no para añadir.
- «Continuar» vuelve antes al ejercicio que quedó con series de menos (`aMediasEj`) que a uno sin
  empezar, también repasando pendientes; el que se saltó a propósito, no. Y cada ejercicio propone
  lo suyo aunque se llegue a su tercera serie: heredaba el peso del anterior.
- Deuda: borrar una serie estando en la última y registrar otra pasa al ejercicio siguiente con una
  de menos y con su visto puesto: hay que volver desde su fila. (La fila resaltada que podía no ser la
  que abre «Continuar» se arregló en v40.)
- Entrar en el guiado también lleva la guarda de toque doble (`bajoElDedo`): el segundo toque de
  «Continuar» caía en «Registrar serie» o en «Molestia».
- Restaurar una copia avisa si hay una rutina a medias: se pierde aunque no haya entrenos guardados.
- `mediasJuntas` es la única regla de las sesiones partidas en un día: la semana las contaba y
  Progreso decía que no.
- Progreso abre la rutina elegida con «Otra rutina hoy»; «Tu historial» no dice menos sesiones que
  las de fuerza; las hojas de «Lo que queda», la nota y el dictado retiran el aviso al abrirse.

**Mapa y textos** (HU-69). El material y el objetivo estaban en la cuarta sección de Ajustes, el
borrado total junto a la copia, el detalle del día quedaba bajo la barra y la × de las hojas, lejos
del pulgar; y había textos con «GitHub», «localStorage» y «Ultima serie».
- Ajustes se reordena y nace «Zona de borrado» (§8). Ninguna clave ni función de guardado cambia.
- `irA` y `aLaVista` son el único camino a un bloque; `ponerSemana` (HU-68) pasa por ahí, y encima abre «¿Qué días entrenas?» (HU-108). `block` es
  `nearest`: lo que ya se ve entero no se mueve.
- La tarjeta de hoy añade su enlace a los de HU-64, sin tocar ninguno de sus estados.
- La copia se llama igual en todas partes: «Hacer copia» y «Restaurar una copia», también en la hoja
  de HU-67, en sus avisos y en la primera vez. El archivo y lo que se lee de él no cambian.
- «Cerrar» va en el HTML de las dos hojas y no en cada función que las llena (§6).
- El calendario junta postura y cuello en un punto: eran dos puntos del mismo azul (§2).
- Los nombres de músculos y aparatos llevan su tilde («Tríceps», «Máquina», «Banda elástica»).
- Este documento decía «verde» donde la app es cobalto desde v25, cinco `confirm()` donde hay nueve
  y no contaba por qué Equilibrio va en morado.
- Pruebas: `tests/pruebas_mapa.js`, un escenario por criterio; el último lee este archivo y lo compara
  con las secciones y los `confirm()` que tiene la app.

Publicar v38: `VERSION` pasa a «v38 · asistente por voz y experiencia de uso», y **`CACHE` se queda
en `mi-rutina-v33`**, por lo mismo que en v37: `figuras.js`, el manifest y los iconos son byte a byte
los de antes, e `index.html` va por red primero. El SDK del asistente lleva su versión en el nombre
y se guarda la primera vez que se usa: quien no active el asistente no lo descarga.

- **Datos.** Claves nuevas y opcionales: `rp_hoy` (la rutina elegida solo para hoy) e `ia_clave`,
  `ia_ajustes` e `ia_gasto` (fuera de la copia). La sesión a medias guarda además el ejercicio y la
  serie; sin ellos, como en v35 a v37, se sigue leyendo el índice. Una copia de esas versiones se
  restaura en v38.
- **Sin probar:** una llamada real a la API, porque el entorno no tiene clave. La petición se revisó
  contra la documentación, los tipos del SDK y un servidor simulado, con los tres modelos.

### Cerrado en v37

Sprint 2, «Progresión inteligente»: la propuesta de cada ejercicio (`todayTarget`) lee el objetivo,
la reserva, los parones y las sesiones flojas. Son siete historias: cinco tocan esa misma función y
entran en cadena (HU-16, HU-15, HU-14, HU-13 y HU-79); HU-58 pregunta el objetivo y el material la
primera vez, y HU-17 mide en repeticiones lo que va sin peso. Cada una con su entrada; los arreglos
de la revisión cruzada van dentro de la de la historia que tocan.
Fuera de la app: «Racha única · objetivo salud con postura» (HU-11) fallaba el día sin medianoche
de Santiago de Chile (6 de septiembre de 2026). La causa estaba en la prueba: su `lunes()` ponía la
hora a 00:00 antes de mover el día, ese día la hora quedaba en la 01:00 y el lunes perdía su primera
hora. Ahora mueve el día y después la hora; lo mismo en `pruebas_datos.js`, y lo que restaba días
en milisegundos (n × 864e5, que un cambio de hora en medio mueve una hora) cuenta días de
calendario. Comprobado con el reloj adelantado a ese día y a otros con cambio de hora. La regla, en
`tests/README.md`.

El objetivo «Salud» progresa más despacio y celebra mantener (HU-16). Con el rango lleno, la
propuesta era la misma en los dos objetivos: la madre, con 1-3 kg, estiraba a 14 o cogía la
siguiente mancuerna la primera vez que llegaba a 12, con una lógica de ganar músculo.

- **Un solo bloque de umbrales por objetivo.** `REGLAS` (común, masa y salud) y
  `reglaObjetivo()`, que lee `goalPref()` en cada llamada, sin caché: cambiar el objetivo en
  Ajustes cambia la propuesta en el acto. No es una clave `rp_*`: sin `goal` (v35) es masa, como
  ya hacía `goalPref`. El bloque nace entero, también con los campos que leerán HU-15 (días de
  parón: 21/42 en masa, 14/28 en salud), HU-14 (dos fallos, bajada máxima del 25 %) y HU-13
  (freno por reserva ≤ 1 en salud, reserva 3+, reserva 0 que sube en masa); hasta entonces no
  tienen efecto. El tope+2 y el 10 % de HU-07 no entran: no dependen del objetivo.
- **Salud sale del rango tras dos sesiones llenas al mismo peso.** `todayTarget` lee las dos
  últimas sesiones con series (`lastLogs`, de la que ahora sale `lastLog`) y, si la última llenó
  el rango y la anterior no (o fue con otro peso, o con series de menos, o no la hay), propone el
  mismo peso y las mismas reps con `mantiene` y «Rango completo con 3 kg × 12: mantenerlo es un
  logro, repítelo». A la segunda manda la progresión de siempre: estirar o subir. «Salir del
  rango» es estirar **o** subir, no solo subir carga: con 1-3 kg todo salto pasa del 10 %, y una
  regla que solo frenara la subida no frenaría nunca a la madre. 12 y luego 14 con la misma
  mancuerna son dos llenas y sube, como pide HU-07. Sin carga cuenta la primera serie, con la
  sesión completa, y el texto no habla de peso. Masa no cambia: sale a la primera.
- **El radar de estancamiento, en salud,** no marca lo que se mantiene en el tope o por encima,
  ni cuatro sesiones iguales: solo tres que bajan del mejor. En masa, igual que antes.
- **Con la mancuerna más pesada, un techo** (revisión del Sprint 2, DATOS-10). Sin siguiente
  mancuerna se estiraba a tope+2 sin fin: con 14 ya hechas, «estira a 14 reps» otra vez. Ahora,
  con todas las series en tope+2 o más, mismo peso y las reps de la primera serie, con las marcas
  `mantiene: true` y `masDificil: true` (con esos nombres exactos: el radar de estancamiento de
  Progreso las leerá para no marcar esas series), y «Ya haces 14 con tu mancuerna más pesada:
  hazlo más lento o con una pausa», con el número de lo hecho. En masa y en salud, en las dos
  ramas de la lista (la de mancuerna y la de casa para lo que no lo es); en salud la primera
  sesión llena sigue siendo el logro de la regla del objetivo. Con alguna serie por debajo de
  tope+2, el estirado de siempre. Es la misma idea que el techo sin carga de HU-79.
- **Reps guardadas como texto o con decimales** (una copia editada a mano): son el entero de
  debajo (`repsDe`). «8» + 1 se sumaba como texto («81») y la propuesta saltaba al tope; 14,7
  son 14. En todas las ramas de `todayTarget`, en `rangoLleno` y en el respaldo de
  `suggestLoad`. Lo guardado no se toca.
- **Lo que no cambia:** primera vez, molestia, series de menos y la rep de más dentro del rango,
  en los dos objetivos; todo en masa, también en el juego `madre` con `goal` masa. Sin claves
  nuevas ni cambios en la forma de los datos.
- **Pruebas** en `tests/pruebas_logica.js`: una referencia nueva, `referencia_objetivos_v36.js`,
  con lo que devolvía `todayTarget` en v36 para todas las rutinas con `dueno`, `madre` en masa y
  `madre` (salud), con el reloj parado; lo que cada historia del sprint cambia a propósito va en
  `CAMBIOS_OBJETIVOS`. Con HU-16 cambian siete objetivos de `madre` (sentarse en dos rutinas,
  flexiones en la pared en dos —solo el texto—, press de hombro, peso muerto y remo), y nada de
  `dueno` ni de `madre` en masa. Las pruebas de la lista de casa (HU-07/HU-08) siguen tal cual en
  masa y suman sus casos de salud. Nuevas: una y dos sesiones llenas, peso cambiado, series de
  menos, un visto en medio, la lista 1-2-3, sin carga y a 0 kg; masa y v35 sin `goal` con los
  mismos datos; `REGLAS` como única fuente (cambiar un número cambia la propuesta), el botón de
  Ajustes; `stalled` en el tope, por encima, igual y bajando; el porqué del peor caso (102.75 kg
  × 22) en 80 caracteres. De la revisión: la más pesada con 14, 16 y 14,7 hechas, con una serie
  en 13 y con 13,9, en masa y en salud, en la silla y los gemelos con la lista y con `rp_inc`,
  una subida que sigue saliendo, el peor caso en 80 caracteres y el gimnasio sin «mancuerna»; las
  reps «8», 8,6, 9,9 y «10» con carga, y el respaldo de `suggestLoad` con reps en texto y con
  decimales.
- **De la revisión, en Progreso (paquete B).** La sobrecarga también lee el objetivo: en salud, lo
  que se queda en el tope del rango o por encima sin superar la sesión anterior es **sostener**, no
  una sesión sin progreso: sale del total y se cuenta aparte (`overloadIndex().sostiene`), y la
  tarjeta lo dice («Mantienes 2 ejercicios en el tope del rango.»; si solo hay eso, «…: mantener
  también cuenta.», en vez de pedir dos sesiones a quien ya las tiene). Con el objetivo salud de
  `madre`, «7 de 9» pasa a «7 de 7» (las dos de banda, en 12); en masa sigue «7 de 9». Por debajo
  del 40 %, en salud la frase es «Mantener también cuenta: repetir lo que ya haces es un logro.»;
  en masa, «Por debajo de lo esperable.». En los dos, «Mira el radar de abajo antes de forzar» solo
  sale si el radar tiene filas: remitía a un bloque que no estaba. Pruebas en
  `tests/pruebas_progreso.js` (escenario del paquete B) y en `tests/pruebas_logica.js` (`madre` con
  cada objetivo); la referencia de v35 sigue igual midiendo como v35, con `sostiene` a 0.

Empezar algo más suave al volver de un parón (HU-15). Tras semanas sin hacer un ejercicio (un
viaje, un resfriado), la propuesta era la de la última sesión, o una subida si había llenado el
rango: el primer día de vuelta pedía más de lo que había.

- **Parón:** más de `paronDias` (21 en masa, 14 en salud) desde la última vez, que es la última
  sesión con series o un «visto» del mismo estímulo (`ultimaVez`: sin carga, cualquiera; con
  carga, solo de la misma rutina, y nunca uno sin rutina). Días de medianoche local a medianoche
  local (`diasDesde`).
- **Vuelta:** peso × 0,9 (× 0,8 pasado `paronLargo`, 42/28) bajado al peso real de abajo
  (`bajarA`: lista, múltiplos del salto o `pasoAbajo`, la escala inversa de `progStep`, para que
  el + de siempre vuelva al peso de partida: 20 → 18 → 20, y 10 kg da 9 y 8, no dos veces 8),
  el mínimo del rango, `vuelta` y nunca `subeCarga` ni `extiende`. 40 kg: 35 a los 22 días, 30 a
  los 43. Si el redondeo quita más de un 20 % al objetivo (`paronHolgura`), o no hay nada más
  ligero, mismo peso y solo bajan las reps. Sin carga o a 0 kg, el mínimo y un porqué sin peso.
  El porqué dice las semanas y «sin forzar»: es el aviso de empezar suave.
- **Molestia y parón:** antes ganaba la molestia y proponía el peso completo de antes; ahora toma
  el peso de la vuelta y las reps más bajas de las dos, con `dolor` y `vuelta`, y la molestia en
  el porqué. Sin parón, la rama de la molestia sale igual que antes.
- **Radar de estancamiento:** la ventana empieza tras la última vuelta (`inicioTramo`: un hueco de
  más de `paronDias`). Sin eso, seguir la vuelta (35 × 6, 7, 8 tras 40 × 8) marcaba «Estancado».
- **De la revisión del Sprint 2:**
  - **Un visto a 0 kg cuenta.** Con la primera serie de la última sesión a 0 kg, cualquier
    «visto» cuenta para `ultimaVez`, como sin carga: es el mismo estímulo. Antes, sentarse a
    0 kg con un visto de hace dos días salía como parón.
  - **Las reps de la vuelta no pasan de las de la última vez:** el mínimo del rango o las de la
    primera serie si fueron menos (`min(rng[0], r1)`). 40 × 4 tras 22 días era 35 × 6, más
    reps de las que había; ahora 35 × 4. También tras la molestia, que ya lo hacía.
  - **La holgura del 20 % se mide desde el peso real** (`bajarA` hasta el anotado), no desde uno
    fuera de la escala: 7 kg con salto de 5 son 5 kg reales y la vuelta es 5 × 6, no «sigue con
    7 kg». Con un peso de la escala, igual que antes.
  - **Molestia repetida tras un parón:** «Molestia repetida y 3 semanas sin hacerlo: vuelve suave
    o cámbialo por otro»; antes no nombraba el parón. Sin parón, el texto de siempre.
  - **Una rep es «1 rep» y «1 repetición»** (`plural()`), en la vuelta con y sin molestia.
- **Lo que no cambia:** con 21 días o menos en masa (14 en salud), todo igual; los juegos de
  datos entrenan cada semana y la referencia de v36 queda igual (ningún cambio nuevo en
  `CAMBIOS_OBJETIVOS`), y la de Progreso v35 también. Los botones −/+ siguen con `nextW`. Sin
  claves nuevas.
- **Pruebas** en `tests/pruebas_logica.js`, escenario «parón (HU-15)»: 20/21/22/42/43 días en masa
  y 14/15/28/29 en salud; `rp_inc` de 5, 2 y 2,5; la lista 1-2-3 a 2 kg (mantiene) y con 1,5
  (baja); sin carga y a 0 kg; molestia con y sin parón; `pasoAbajo` y `bajarA` sueltas; vistos de
  la misma rutina, de otra y sin rutina; `REGLAS` como fuente de los días, factores y holgura;
  `stalled` tras una vuelta en masa y en salud; los seis porqués nuevos con el peor caso (12
  semanas, 102.75 kg, rango [12,20]) en 80 caracteres o menos. Y los juegos `dueno` y `madre`
  movidos un mes atrás: nada se rompe ni se escribe, sin claves nuevas, y todo vuelve al mínimo
  del rango sin más peso que la última vez. De la revisión: el visto de la misma rutina y sin
  rutina tras una sesión a 0 kg (y a 2 kg, que sigue siendo parón); 40 × 4, la lista a 2 × 5,
  reps «4» y 4,6, y un barrido en el que la vuelta nunca pide más reps que la última vez ni que
  el mínimo; 7 kg con salto de 5 y la lista a 2 kg; la molestia repetida con y sin carga y en el
  peor caso; los porqués con una rep.
- **De la revisión, en Progreso (paquete B).** La sobrecarga no compara dos sesiones con un parón
  en medio (más de `paronDias` entre las dos): la vuelta empieza más suave a propósito y salía como
  una sesión sin progreso. En masa 21 días se comparan y 22 no; en salud, 14 y 15.

Bajar un poco el peso tras dos sesiones por debajo del rango (HU-14). Quien se quedaba corto de
repeticiones recibía cada vez «mismo peso y una más», y podía pasar semanas pegado a un peso que
no salía.

- **Dos fallos:** las `fallosSesiones` (2) últimas sesiones con series tienen la primera serie por
  debajo del mínimo y el mismo peso. Se propone un peso real menos (`unSaltoMenos`, en el orden de
  `stepFor`: la mancuerna anterior de la lista, `nextW(−1)` con el salto declarado —40 → 35 con 5,
  42,5 → 40— o `pasoAbajo` sin nada —40 → 37,5, 20 → 18—) y el mínimo + 1, con `fallos`. No es
  `bajarA(w0 − algo)`: `roundDownTo` vuelve a sumar su tolerancia y con salto devolvía el mismo peso.
- **Guarda del 25 %** (`fallosBajadaMax`): si el peso de abajo quita más, mismo peso y el mínimo
  («bajar es demasiado»: 1-2-3 kg a 2 kg, o 10 kg con salto de 5); si no hay nada más ligero (la
  mancuerna más ligera, 5 kg con salto de 5, 1 kg sin nada), «ya es lo más ligero».
- **De la revisión del Sprint 2:** «ya es lo más ligero» queda solo para la mancuerna más ligera
  de la lista en un ejercicio de mancuerna. Si lo de abajo sería 0 kg (5 kg con salto de 5, 1 kg
  sin nada, o lo que no es de mancuerna en casa, cuyo suelo es 0), «bajar es demasiado»: el peso
  sí baja a 0, pero quitar todo el peso no es bajar un poco, y nunca se propone 0. Y el 25 % se
  mide desde el peso real (`bajarA` hasta el anotado): 7 kg con salto de 5 son 5 kg reales y se
  baja a 5 kg y busca 7; 2,8 kg con la lista 1-2-3, a 2. Con un peso de la escala, igual que antes. En
  salud, si no se puede bajar y la última sesión tiene alguna serie con reserva 0-1, manda el
  freno de HU-13.
- **Precedencia:** primera vez, molestia en la última y parón van antes. Con los dos fallos y la
  molestia en la penúltima, la rama de la molestia: mismo peso y mismas reps, `dolor`. La molestia
  en la penúltima sin los dos fallos sigue sin frenar (v35). Igual en masa y en salud.
- **Sin carga o a 0 kg:** el mínimo y «prueba una variante algo más fácil», sin hablar de peso.
- **Radar de estancamiento:** `inicioTramo` corta también tras la bajada por dos fallos; seguirla
  (37,5 × 7, × 8 tras 40 × 5, × 5) ya no marca «Estancado». Una descarga sin dos fallos no corta.
- **Lo que no cambia:** ningún juego ni prueba tenía dos primeras series seguidas bajo el mínimo:
  la referencia de v36 (sin entradas nuevas en `CAMBIOS_OBJETIVOS`) y la de Progreso v35 quedan
  igual. Los botones −/+ siguen con `nextW`. Sin claves nuevas.
- **Pruebas** en `tests/pruebas_logica.js`, escenario «dos sesiones por debajo del rango (HU-14)»:
  los seis criterios (40 → 37,5 y 35 con `rp_inc` 5; una sola corta y el peso cambiado; molestia en
  la última, en la penúltima y en las dos; `pesosDB` 1-2-3 a 1, 2 y 3 kg; masa, salud y sin
  objetivo; los juegos de v35 sin nada escrito ni claves nuevas), más `unSaltoMenos` suelta, los
  saltos 2,5/4,5/5/10, el paso de 20 a 18, sin carga y a 0 kg, el parón que gana, `REGLAS` como
  fuente, `stalled` tras la bajada y los porqués del peor caso (102.75 kg, rango [12,20]) en 80
  caracteres o menos. De la revisión: 5, 7 y 10 kg con salto, 1 kg sin nada, la silla y el press
  con la lista a 1 kg, un barrido en el que nunca sale 0 kg, y los pesos fuera de la escala con
  dos fallos y con parón.
- **De la revisión, en Progreso (paquete B).** `inicioTramo` corta también cuando la app no pudo
  bajar el peso y se siguió con el mismo (`noPudoBajar`: «ya es lo más ligero», «bajar es
  demasiado» o, sin carga o a 0 kg, la variante más fácil). El radar comparaba esa vuelta con la
  marca de antes de los fallos y marcaba «Estancado» (1 kg × 10, dos veces × 6 y luego × 8). Con
  molestia en alguna de las dos, o reserva 3+ en la última, la app no propuso volver y no corta.

Que «¿Cuántas más podías?» cambie la sugerencia (HU-13). La reserva se anotaba desde v35 pero no
movía nada: quien iba sobrado avanzaba igual de despacio y quien llegaba al fallo recibía la misma
propuesta que quien no. Cierra el pendiente «usar las reps en reserva en la progresión» de esta
sección, que proponía lo contrario en masa (no subir con reserva 0 en todas las series aunque se
llene el rango): se aparta de él porque llenar el rango cerca del fallo es lo normal en
hipertrofia, y estirar a tope+2 al fallo no es realista. La idea de no apretar de más sobrevive en
salud, como freno.

- **Lectura:** `rirDe(s)` (0-3, o `null` sin anotar; texto o negativo es no traerla y más de 3 es
  «3+»), `alFallo` (todas las series con reserva 0), `algunaAlLimite` y `rirMin`. Solo la última
  sesión; una serie sin reserva no cuenta.
- **(a) Masa, reserva 0 en todas con el rango lleno:** donde se estiraba se sube al siguiente peso
  real (`estiraOSube`, en las tres ramas de HU-07/HU-08: lista, salto declarado y teórico), con
  `subeCarga` y «Llenaste el rango con reserva 0: sube a…». Con salto suave, el estirado ya lleno o
  la mancuerna más pesada, lo de siempre byte a byte.
- **(b) Reserva 3+ en la primera serie, rango sin llenar:** +2 en vez de +1, sin pasar del tope. Desde
  HU-112, en masa y mientras todas las sesiones hayan sido así, antes que esto se sube de peso. Veta
  la bajada por dos fallos (HU-14): 40 × 5 dos veces con 3+ en la última propone 40 × 7, no 37,5.
- **(c) Salud, alguna serie con reserva 0-1:** mismo peso y mismas reps con `mantiene`, en cada
  sesión, antes de la regla del objetivo; «Llegaste al fallo…» o «Te quedó solo 1…», los dos con
  «busca dejar 1 en reserva». Se sale anotando 2 o más, o sin anotarla.
- **Sin carga:** la fila de reserva sale también en los pasos sin carga (flexiones en la pared,
  remo con banda…), y los porqués nuevos no hablan de peso.
- **De la revisión del Sprint 2:**
  - **Freno antes que «busca 8».** En salud, con dos sesiones por debajo del mínimo, alguna serie
    de la última con reserva 0-1 y sin poder bajar el peso («ya es lo más ligero» o «bajar es
    demasiado»), manda el freno (fila 5): pedir el mínimo a quien acaba de llegar al fallo era
    apretar de más. Si se puede bajar, se baja (fila 4); sin carga, la variante más fácil; con
    molestia, la molestia. En masa no hay freno: igual que antes (desde HU-116 lo hay, pero no aquí: pedir el mínimo sigue).
  - **La misma reserva 1 dos veces (decisión del dueño).** Si la última sesión y la anterior
    tienen la misma reserva mínima, 1, con el mismo peso y las mismas reps en la primera serie,
    el freno no se repite: sigue la regla normal (+1, o la fila de los dos fallos). Con 0 se
    queda congelado, «Llegaste al fallo…» en cada sesión, hasta anotar más; y la primera vez con
    1, aunque la anterior fuera 0, frena.
  - **Reserva con decimales:** el entero de debajo (`Math.floor` en `rirDe`): 0,5 es 0 y 2,7 es 2;
    antes 0,5 no era «al fallo» y 1,5 no frenaba.
  - **Una rep es «1 rep»** y «misma 1 repetición» en los porqués del freno (`plural()`).
- **Lo que no cambia:** sin reserva en ninguna serie, exactamente lo de antes; los juegos de datos
  (reserva 1-2 en la última serie) no disparan nada, así que la referencia de v36 no suma entradas
  en `CAMBIOS_OBJETIVOS`. Sin claves nuevas: `s.rir` ya existía y viaja en la copia.
- **Pruebas** en `tests/pruebas_logica.js`, escenario «la reserva cambia la sugerencia (HU-13)»:
  (a) con salto teórico, `rp_inc`, lista y lista en lo que no es de mancuerna, y sus límites (una
  serie sin anotar, reserva 1, rango sin llenar, la más pesada, salto suave, estirado lleno); salud
  con reserva 0 y `REGLAS` mutado; (b) en masa, salud y sin objetivo, tope, texto y sin carga; dos
  fallos con 3+ y con molestia en la penúltima; (c) con 0, con 1, repetido, sumando por su cuenta,
  con el rango lleno, sin carga, a 0 kg y en masa; la cadena de remo al fallo y su salida; un barrido
  de más de 400 casos sin reserva que sale igual que con las tres reglas apagadas; los porqués del
  peor caso en 80 caracteres; datos de v35 sin reserva y reservas raras. En la referencia de v36,
  los tres juegos sin ninguna reserva salen igual. `tests/pruebas_pantallas.js`: la fila en
  flexiones en la pared y remo con banda, la reserva elegida en la serie, en `rp_logs` y en la
  propuesta siguiente. `tests/pruebas_datos.js`: ida y vuelta de la copia con `s.rir` en series
  sin carga (0, 3+ y sin anotar), también en la sesión a medias. De la revisión: los dos fallos
  sin poder bajar con reserva 0 y 1 (y con molestia, sin carga, pudiendo bajar y en masa); la
  reserva 1 y la 0 repetidas, con otro peso, otras reps y de 0 a 1; `rirDe` con decimales y
  texto, y su efecto en el freno y en la subida al fallo; los porqués con una rep.

Primera vez: elegir objetivo y material (HU-58). Un teléfono nuevo arrancaba en «masa»: Series por
músculo medía contra las metas de hipertrofia y salía casi todo en rojo, la tarjeta de hoy proponía
«Postura — Movilidad» a cualquiera, y el objetivo y las mancuernas vivían al fondo de Ajustes. Y el
índice de fuerza, la cifra que manda en Progreso, daba consejos de masa también con objetivo salud:
«Levantas más pero no pesas más: sube un poco la comida».

- **Dos preguntas antes de Inicio.** Con el almacenamiento vacío, una pantalla tapa Inicio y la
  barra hasta elegir: qué buscas (ganar músculo, o salud y mantenimiento) y tu material (gimnasio o
  en casa; en casa, los pesos de las mancuernas, que se pueden dejar para Ajustes). Cuatro opciones
  con la forma de las de las hojas (`.planopt`, con `aria-pressed`) y un solo primario, «Empezar»,
  que no se activa hasta tener las dos respuestas: tres toques en total. Mirar y elegir no escribe
  nada; «Empezar» guarda en `rp_prefs` `goal`, `material` y, si se escribieron, `pesosDB`, leídos
  igual que en Ajustes (`leePesos`). Debajo, «Restaurar una copia de seguridad», para el teléfono
  que viene de otro: la copia que entra ya no pregunta. Y «Empezar» en el segundo que tarda en
  recargar ya no pisa lo restaurado: pisaba el objetivo y el material de la copia con lo elegido en
  la pantalla. Si ya hay datos (`primeraVez()` es falso), solo quita la pantalla.
- **Los pesos, sin adivinar.** «2,5» se guardaba como 2 y 5 kg (y proponía 5), «1-2-3» como 1 kg y
  «abc» no guardaba nada, todo sin decirlo. Ahora la coma decimal se lee cuando no hay duda: sola
  entre dos cifras, o con espacios entre los pesos («1,5 2 3»); sin espacios y con más de una,
  separa («1,2,3»). «kg» y las palabras sueltas («1, 2 y 3») sobran. Lo que no se entiende
  (`pesosDudosos`: nada numérico, cifras con guiones o barras, 0 o más de 200 kg, o «1,5,2,5», que
  repite una cifra) no se guarda y sale «No entendí esos pesos: escríbelos en Ajustes, por ejemplo
  1 2 3» al llegar a Inicio. Ajustes lee igual: con algo dudoso no toca la lista, avisa y deja lo
  escrito en el campo para corregirlo; vacío sigue quitando la lista.
- **Se ven las dos respuestas.** El título iba a `--t-display`, más grande que el nombre de la app
  (`--t-xl`), y a 320 × 568 con DejaVu Sans al 130 % ocupaba cuatro líneas: la primera pantalla solo
  enseñaba «Ganar músculo». Ahora va a `--t-title`, por debajo del nombre de la app, y en ese
  teléfono se leen «Ganar músculo» y «Salud y mantenimiento» sin desplazar.
- **El foco entra y vuelve.** Se quedaba en `BODY`: el teclado y el lector empezaban por lo que la
  pantalla tapa. Al abrirse (también al volver a Inicio tras borrarlo todo) el foco va a su título
  (`tabindex="-1"`, sin anillo: no es un control) y, tras «Empezar», a la acción de la tarjeta de hoy.
- **Solo la ven los teléfonos vacíos** (`primeraVez()`): ninguna clave `rp_*` salvo `rp_schema`, que
  pone el arranque, y `rp_weekgoal`, que escribe Inicio al pintarse. Con cualquier otra, aunque esté
  dañada, no sale y nada cambia: sin `goal` se sigue en masa, como hasta v36, y sin `material` la
  tarjeta de hoy propone lo de siempre. No se infiere nada de los datos de nadie. «Borrar todos mis
  datos» deja el teléfono como nuevo, y al volver a Inicio pregunta otra vez.
- **Solo tapa Inicio.** Va fuera de las vistas (`#bienvenida`, `role="dialog"`), por encima de la
  barra y por debajo de las hojas y del aviso flotante; mientras está, `.app` y la barra van `inert`
  y no reciben ni el dedo ni el teclado. Inicio queda pintado debajo, así que al elegir sale en el
  acto. Si algo abre otra pantalla (un aviso con `#retomar`), se quita; vuelve con Inicio mientras no
  se elija.
- **Inicio a la medida del material.** Un día sin plan, la tarjeta de hoy propone la siguiente
  rutina del grupo elegido que aún no se hizo esta semana (Empuje, Tirón, Pierna; o Fuerza A, Fuerza
  B, Equilibrio) y, hechas las tres, la movilidad. En un día de descanso «Entrenar igual» sigue
  abriendo la movilidad, que es «algo suave». No se escribe ningún plan: la semana sigue invitando a
  asignar los días.
- **El índice de fuerza lee el objetivo** (`veredictoFuerza`). Con salud: «Tu fuerza sube con el
  peso estable: justo lo que buscas», «Tu fuerza sube: vas por buen camino» o «Fuerza estable: lo
  importante es la constancia»; ninguna habla de masa ni de comida. Con masa, las frases de siempre.
  Las metas de Series por músculo, Peso corporal, Medidas y la fila de postura de Inicio ya leían el
  objetivo desde v35: ahora lo leen desde el primer día.
- **Se cambia en Ajustes y viaja en la copia.** La sección Entrenamiento suma «Tu material»
  (Gimnasio · En casa) junto a «Tu objetivo», cuya ayuda dice ahora que también cambia el ritmo al
  que propone subir en cada ejercicio (en salud: más despacio, el freno por reserva y el parón a
  los 14 días) y cómo lee Progreso la fuerza y el peso. Todo va en `rp_prefs`, que la copia ya
  exportaba: ni claves nuevas ni cambio de forma, así que sin migración. Una copia sin `material`
  (v36 o anterior) entra igual.
- **Con «Gimnasio», la lista de casa no limita el gimnasio.** Con el material en «Gimnasio» y
  mancuernas apuntadas, la lista seguía mandando en el gimnasio: el press de banca a 31 kg con el
  rango lleno recibía «Ya usas tu mancuerna más pesada» y la rotación externa arrancaba en 3 kg.
  Ahora `availDB` no da lista fuera de las rutinas de casa con ese material; en ellas manda igual,
  y los −/+ del guiado ponen el suelo en 0 solo en lo que no es de mancuerna (la silla, la zancada,
  los gemelos), como antes. Con «En casa» o sin material, nada cambia. Quedaba una diferencia de
  texto: `todayTarget` miraba la lista sin rutina en su primera rama, así que con «Gimnasio», en
  una rutina de casa, la subida por la lista salía con el porqué general («Llegaste a 14 reps:
  sube a 3 kg y vuelve a 8») y no con el de las mancuernas («Sube a tu mancuerna de 3 kg y vuelve
  a 8 reps»). La revisión del Sprint 2 lo arregla: en lo que es de mancuerna esa rama mira la
  lista con la rutina, así que en casa sale lo mismo que con «En casa» y en el gimnasio, el
  porqué general, sin «mancuerna».
- **Lo que no cambia:** nada en los teléfonos con datos; Progreso con masa da las mismas cifras y
  frases (la referencia de v35 sigue igual), y el radar de estancamiento y la sobrecarga mantienen
  sus textos con los dos objetivos.
- **Pruebas** en `tests/pruebas_primera.js`: con el almacenamiento vacío, la pantalla tapa Inicio y
  la barra (`elementFromPoint`), mirar no escribe nada, tres toques llegan a Inicio con la primera
  rutina del grupo, en casa se guardan las mancuernas, no vuelve tras recargar, solo tapa Inicio, el
  dedo llega a cada opción a 320, 375 y 430 px con la letra de serie y al 130 %, restaurar una copia
  de v35 desde la pantalla y borrarlo todo; los juegos de datos de v35 (y uno con solo el tema, otro
  con ajustes sin objetivo y otro con claves dañadas) sin pantalla, sin claves nuevas y con el mismo
  objetivo; las ramas del veredicto con cada objetivo, salud elegida al empezar y cambiada a masa en
  Ajustes con seis semanas de gimnasio y el peso plano, y la rutina que propone Inicio con cada
  material; y exportar → importar en un teléfono nuevo, desde la propia pantalla. El humo de letra
  (`tests/pruebas_letra.js`) revisa la pantalla, tal cual y con las respuestas de casa, en cada
  ancho y tamaño de letra. De la revisión: restaurar una copia y tocar «Empezar» antes de la
  recarga; las dos respuestas de «Qué buscas» a 320 × 568 con la letra de serie y al 130 % y el
  título no más grande que el nombre de la app; el foco al abrir, tras «Empezar» y tras borrarlo
  todo; los pesos (`leePesos` y `pesosDudosos` con cada forma, y en la pantalla y en Ajustes: lo
  dudoso no se guarda y avisa, «2,5» son 2,5 kg); la ayuda del objetivo. En
  `tests/pruebas_logica.js`, `availDB` con «Gimnasio», el gimnasio igual que sin lista
  (`suggestLoad`, el porqué sin «mancuerna») y los −/+ del guiado con la lista en casa y sin ella en
  el gimnasio; de la revisión, que en casa con «Gimnasio» la propuesta y su porqué son los de
  «En casa», serie a serie.
- **De la revisión, en Progreso (paquete B).** El veredicto del índice tiene su rama de bajada
  (más de un punto, como la subida): con el índice bajando y la flecha ↓ al lado decía «Fuerza
  estable». En masa hablaba de sueño, comida y descanso (si además se pierde peso, el aviso de
  siempre, que es la causa probable); en salud, de descansar y seguir sin forzar. HU-113 cambió
  cuándo sale y sus palabras (§8, Progreso).

El progreso en repeticiones cuando no hay peso (HU-17). «Progresaste en X de Y» y el radar de
estancamiento medían cada sesión por el 1RM estimado de su mejor serie, que con 0 kg vale 0: lo
que se hace con bandas o con el propio cuerpo no contaba nunca. En casa la sobrecarga solo veía
las mancuernas, y el radar no podía avisar de un ejercicio sin peso.

- **Cada sesión se mide en lo que progresa** (`perfE(id,rec)`): si alguna serie lleva peso, el
  1RM estimado de la mejor (`bestE1`, como hasta ahora); si ninguna, las repeticiones de la
  mejor. El guardarrail es el mismo en las dos: una serie por debajo del mínimo del rango no
  cuenta. Pasar de 10 a 12 flexiones en la pared es progreso. §8.
- **Una medida no se compara con la otra.** Si de las dos últimas sesiones una lleva peso y la
  otra no (sentarse y levantarse al pasar de 0 a 1 kg, o al volver a 0), la sobrecarga no la
  cuenta: ni progreso ni en el total. Antes, de 0 a 1 kg salía progreso por pasar de 0 a algo.
  El radar solo mira las sesiones que se miden como la última: las de la otra medida no son
  marca que batir ni sesión sin batirla. Antes, volver a 0 kg tras dos sesiones con 1 kg daba
  «estancado».
- **La fila del radar de un ejercicio sin peso dice su marca en reps**: junto al nombre, «12 reps
  · 5 sesiones» en vez de «5 sesiones», para que se vea en qué se mide. Las de peso siguen como
  estaban.
- **Los récords no usan `perfE`.** `isPR` sigue con peso y reps, como en v36. De la revisión del
  Sprint 2: `prKind` y `prLevel` comparan el e1RM de la serie nueva (con el guardarrail del rango)
  con el de todas las series anteriores (`e1Previo`), y no con `bestE1`, que dejaba fuera las de
  bajo el rango: tras un 40 × 4, un 36 × 7 (que estima menos) salía «Mejor 1RM est.»; ahora es
  «Más reps con 36 kg», y 38 × 7, que sí lo supera, sigue siendo «Mejor 1RM est.». Con los juegos
  de datos, el aviso flotante y las etiquetas son los de v36: la referencia sale igual.
- **Qué cambia con los juegos de datos** (con el reloj parado en el 14 de octubre de 2026): en
  casa la sobrecarga pasa de «4 de 4» a «7 de 9» (entran el remo y la abducción con banda,
  sentarse y levantarse y la zancada sin mancuerna, y las flexiones en la pared) y aparece el
  radar con las dos de banda, cinco sesiones en 12 reps; en el gimnasio entran los fondos sin
  lastre: «10 de 13» pasa a «11 de 14» (con dos años, «10 de 12» a «11 de 13») y el radar de seis
  semanas los añade. Que mantener el tope del rango no sea estancamiento en salud es de HU-16:
  con las dos historias, ese radar de casa sale en masa (o sin objetivo, como un teléfono de v35)
  y no con el objetivo salud de `madre`, porque las dos de banda se quedan en 12, su tope.
- **Sin datos nuevos.** Solo lee `rp_logs`: no hay claves ni migración, y una copia de v35 se
  importa y cuenta igual. Lo que devuelven cambia en dos campos: cada entrada de
  `overloadIndex().detalle` y de `stalled()` dice su medida (`m`: `"e1"` o `"reps"`), y la de
  `stalled()`, su marca (`mejor`).
- **Pruebas** en `tests/pruebas_logica.js`: `perfE` con y sin peso y con series bajo el rango,
  la sobrecarga de 10 a 12 flexiones con bandas y peso corporal en el total (también con los
  datos de casa, y la misma cifra en Progreso), el radar con el remo con banda y su fila en reps,
  y la medida mezclada de la sentadilla a la silla, en la sobrecarga y en el radar. La no
  regresión de los récords la prueba una referencia guardada, `tests/referencia_records_v36.js`,
  sacada una vez del `index.html` de v36: lo que devolvían `isPR`, `prLevel` y `prKind` para
  cada serie registrada en `dueno` y `madre` y unas cuantas alrededor de la última marca de cada
  ejercicio, también con la sesión de hoy de `madre` abierta y por número de serie. En
  `tests/pruebas_progreso.js` y `tests/pruebas_datos.js`, que con los datos de v35 no se escribe
  nada ni aparecen claves, y que una copia de v35 importada cuenta lo mismo.
  La prueba de igualdad con v35 (`referencia_progreso_v35.js`, HU-56) chocaba con la historia:
  la sobrecarga y el radar cambian a propósito. No se regenera, porque pasaría a ser una
  referencia de v37 y dejaría de anclar todo lo demás a v35. Ahora son dos pruebas por juego de
  datos: **midiendo como v35** (`perfE` cambiado por el e1RM de siempre) Progreso da la
  referencia entera, bloque a bloque y cifra a cifra, sin más cambio que los campos `m` y
  `mejor`; y **con la medida de verdad**, todo lo que no es la sobrecarga ni el radar sigue
  igual, lo medido en e1RM es lo de v35 entrada por entrada, y lo nuevo son solo ejercicios
  cuyas sesiones comparadas van sin peso.
- **De la revisión, en Progreso (paquete B).** En reps solo cuenta lo de fuerza (`cuentaEnReps`:
  `tag:"carga"` y sin `sinPasarTope`). La postura y el cuello también se registran en reps y con
  HU-17 entraban en la sobrecarga y en el radar (la flexión cervical de 10 a 12 salía como
  progreso); en v36 no contaban. Lo que lleva peso se mide en e1RM, como siempre. El consejo del
  radar ya no propone bajar el peso a lo que va en reps: «pasar a una variante más fácil»; con
  filas de las dos medidas, «bajar el peso un 10% y reconstruir (en los de peso) · pasar a una
  variante más fácil (en los sin peso)»; solo con peso, el texto de siempre. Y el radar no marca
  lo que la app ya propone mantener, no forzar o retomar suave tras un parón: antes de marcar, `stalled` le pregunta a
  `todayTarget` (`appMantiene`) con los mismos registros. La primera versión buscaba las marcas
  `mantiene`/`masDificil` en `rp_logs`, donde nadie las guarda: en salud, al llegar al fallo, Hoy
  decía «mismo peso» y Progreso «añadir una serie». Lo cazó la auditoría final, y las pruebas usan
  ahora registros como los que guarda la app.

Ejercicios sin carga: la sugerencia no baja las reps sin motivo y habla de reps (HU-79). En un
ejercicio de peso corporal o con banda (`load:false`) la regla de siempre se quedaba en el tope
del rango para siempre («La vez pasada 12: hoy 12 con el mismo peso») y, con 16 hechas, proponía
volver a 12. El `test.skip` que lo fijaba pasa a prueba normal.

- **Regla (fila 7c, tras la regla del objetivo):** las reps de la primera serie mandan. Por debajo
  del mínimo, el mínimo («La vez pasada 3: hoy 8»); dentro del rango +1 (con reserva 3+ en la
  primera, +2 sin pasar del tope, HU-13); con el rango lleno +1
  hasta tope+2; en tope+2 o más, esas mismas reps con `masDificil` y «Ya haces 14: hazlo más
  difícil, más lento o con la variante más exigente» (salud: «mantenerlo es un logro. Para más,
  hazlo más lento o más exigente», también con `mantiene`). En el tope con series de menos,
  `mantiene` y «hoy completa las N series antes de ir a más»: ni `masDificil` ni la regla del
  objetivo, que exige la sesión entera.
- **Salud en tope+2 o por encima:** la regla del objetivo (fila 6) no retiene la primera sesión
  llena sin carga que llega ahí de golpe (2×10 y luego 2×14; o 2×15 la primera vez que se hace):
  su «Rango completo con 14 repeticiones: mantenerlo es un logro, repítelo» no proponía hacerlo
  más difícil y el criterio 2 no se cumplía durante esa sesión. Ahora recibe ya el techo de 7c. En
  tope+1 o en el tope, la regla del objetivo de siempre. En masa no cambia nada: ahí la regla del
  objetivo sale a la primera.
- **Decisión de producto:** progresar en reps hasta tope+2, como la doble progresión de HU-07, y
  desde ahí mantener y proponer hacerlo más difícil (más lento, o la variante más exigente que trae
  la indicación de cada ejercicio, sin nombrarla en el porqué), en vez de sumar reps sin fin. Nunca
  se propone menos que la última vez sin una regla propia: solo el parón baja (al mínimo del
  rango); molestia, reserva 0-1 en salud y regla del objetivo repiten, y dos fallos piden el mínimo.
- **Calentamientos y «no las repeticiones», en el tope:** el porqué contradecía la indicación del
  propio ejercicio, que se ve en la misma pantalla. Los calentamientos sin carga del gimnasio
  (flexiones inclinadas, sentadilla al aire, colgado escapular: «No busques fallar», «Busca rango,
  no cansancio») subían a tope+2 y recibían «hazlo más difícil», y la extensión de cuello («Sube la
  presión de las manos, no las repeticiones») recibía «hoy 13». Ahora suben +1 hasta el tope, como
  en v36, y ahí `mantiene`: «Ya haces 12: es calentamiento, mantenlas sin buscar cansancio» o
  «Ya haces 12: mantén esas repeticiones y sigue la indicación». Calentamiento es lo de las listas
  `warm` de las rutinas (`warmIds`, lo mismo que dejan fuera `stalled` y `overloadIndex`); lo
  demás se marca a mano con `sinPasarTope:true` en `EX` (hoy solo `cuello_extension_manual`), no se
  lee del texto. **Decisión a revisar:** con más del tope hecho por su cuenta (14 en un calentamiento
  de tope 12) se mantiene lo hecho y no se vuelve al tope como en v36, porque el criterio 1 no deja
  bajar sin una regla propia. Las flexiones («Calentamiento suave, sin llegar al fallo. Si sustituye
  al press: 4 series duras con pies elevados») no se marcan: solo salen como cambio de un principal
  (press, flexiones en la pared), donde manda la segunda frase.
- **El porqué nunca habla de peso sin carga:** la molestia dice «mismas repeticiones y sin forzar»;
  las demás ramas del sprint ya tenían su texto sin peso. Con carga, también a 0 kg, cada texto de
  antes se queda igual (la no regresión es exacta).
- **`suggestLoad` sin ramas muertas:** fuera `if(loaded&&todas)` («Completaste las N series: toca
  subir…») e `if(loaded)` («Mismo peso que la vez pasada…»), con las variables que solo usaban
  ellas: con historial y carga declarada, con o sin peso, ya respondía `todayTarget`. Su respaldo
  («La vez pasada llegaste a N: prueba con N+1») queda para lo que no declara carga (wall_angels).
- **Lo que no cambia:** todo lo que lleva carga. En la referencia de v36 cambian, a propósito y
  todos sin carga, cuatro objetivos de `madre` en masa (flexiones en la pared en dos rutinas,
  abducción y remo con banda: 12 → 13) y dos de `madre` en salud (abducción y remo con banda, con
  dos sesiones en 12; las flexiones en la pared, con una, siguen en la regla del objetivo); nada
  de `dueno`. Un barrido diferencial de 60 000 casos aleatorios contra la punta de HU-13 (pesos,
  reps, reservas, molestias, parones, vistos, lista, `rp_inc`, dosis propias, masa y salud) sale
  idéntico en `todayTarget`, `suggestLoad` y `stalled` en todo lo que no es `load:false`, también
  repetido tras los arreglos de la revisión (otros 60 000, dos generadores); frente a la versión
  revisada solo cambian, sin carga, los cuatro que se quedan en el tope y el techo de salud. Sin
  claves nuevas ni cambios en la forma de los datos: `sinPasarTope` vive en `EX`, en el código.
- **Pruebas** en `tests/pruebas_logica.js`, escenario «ejercicios sin carga (HU-79)»: la cadena
  siguiendo la app en masa (10 → 14 y ahí se queda), sin objetivo, en salud (con el logro de la
  primera llena, y el techo directo si la primera llena llega en tope+2 o por encima) y en el
  rango [6,10]; los calentamientos y la extensión de cuello, que se quedan en el tope (también con
  más hecho por su cuenta, en masa y en salud) y un barrido de todos los sin carga de las rutinas
  contra su indicación (ninguno fijo recibe «más difícil» ni pasa del tope, todos los demás llegan
  al techo, y toda indicación que pide no forzar está marcada); 16 y 20 se quedan; una última serie más corta; reserva 3+
  dentro y fuera del rango; por debajo del mínimo, el mínimo (2×3 da 8: quitar el `Math.max` del
  mínimo la rompe); series de menos en el tope; un barrido de más de 3000 casos (reps 1-25,
  cada rama, masa y salud) en el que nada baja sin parón; el porqué de todos los ejercicios sin
  carga de todas las rutinas (lista, calentamiento, secundario, extras y cambios) por cada rama, y
  de los que llevan carga a 0 kg por las ramas nuevas, sin «peso», «kg» ni «pesad…»; `suggestLoad`
  igual que `todayTarget` con historial; los cambios de la referencia, solo sin carga; datos de v36
  con reps como texto; los porqués del peor caso en 80 caracteres (también los del tope fijo).
- **De la revisión, en Progreso (paquete B).** El radar se salta lo sin carga en el techo de la app
  (`enTechoSinCarga`: la primera serie en tope+2 o más, o `sinPasarTope`): ahí la propuesta es
  mantener esas reps y hacerlo más difícil, y seguirla marcaba «Estancado» en masa (15 y luego
  tres veces 14 en las flexiones en la pared). Lo que declara carga, aunque vaya a 0 kg, no entra.

Plataforma, de la revisión cruzada (sin historia propia; nada cambia en los datos ni en las claves):

- **La versión nueva llega también con mala señal.** `redPrimero` (`sw.js`) descargaba la
  navegación con la petición del navegador, que va atada a la página: servida la copia a los 3 s,
  el navegador puede soltarla y la descarga se cortaba, así que con mala señal la caché no se
  renovaba nunca. Ahora la navegación se pide por su URL, con `cache:"no-cache"` (que la caché HTTP
  de GitHub Pages, 10 min, no devuelva la de antes) y el `redirect` de la navegación; el manifest
  sigue igual. Prueba en `tests/pruebas_sw.js` con la petición del navegador que se suelta.
- **Registrar justo pasada la medianoche** cerraba la sesión de ayer dentro de `touchSess` y vaciaba
  la memoria; `logSet` leía después el número de la serie de una lista que ya no estaba y un récord
  daba `TypeError`. Ahora lo toma antes y marca el récord solo si la serie sigue en la sesión; la
  serie se queda en la de ayer, como antes. Prueba en `tests/pruebas_datos.js`.
- **El reloj de las pruebas marca las 12:00.** El arnés (`lib.js`) y la app (`prelude.js`, con el
  mismo desfase) marcan hoy a las 12:00 locales y avanzan desde ahí; la prueba que necesita otra
  hora la pone ella. Anclado a las 00:00:30 y a las 23:59 solo falla la prueba del propio reloj.
- **`run.py`:** 900 s de reloj virtual (antes 240; el arnés gasta unos 132) y 600 s reales por
  navegador (la CI da 15 min). El resumen dice «reloj virtual X de Y s», avisa al pasar el 70 %,
  lista lo que no llegó a correr si el arnés no termina y, tras agotar el tiempo real, no prueba
  otro navegador. Pruebas sin navegador en `tests/pruebas_run.py`, que la CI corre antes.
- **`diasEntre` con cambio de hora:** ya usaba `Math.round`. Una prueba en Madrid, Santiago de Chile
  y Nueva York lo fija con los días de 23 h, donde `Math.floor` contaría uno de menos (cambiado a
  `floor`, falla).

Publicar v37: `VERSION` pasa a «v37 · objetivo, reserva, parones y primera vez», y **`CACHE` se
queda en `mi-rutina-v33`**, por lo mismo que en v36 (abajo, «Publicar v36»): de lo que guarda el
service worker solo cambia `index.html`, que va por red primero, y `figuras.js`, el manifest y los
iconos son byte a byte los de v36.

- **`sw.js` cambió y se instala solo.** El nuevo pide la navegación por su URL y sin la caché HTTP:
  con señal mala, la descarga de la versión nueva termina aunque la pantalla ya haya salido de la
  copia, y queda guardada para la apertura siguiente. Con el de v36 al mando, un teléfono con red
  lenta recibe v37 al instalarse el nuevo `sw.js`, que vuelve a pedir `index.html`.
- **Con el servidor caído, la copia.** Una respuesta 500 o mayor ya no se enseña si hay copia sana:
  sale la copia, que sigue sin pisarse. Un 404 se entrega como antes.
- **Datos.** Sin claves `rp_*` obligatorias nuevas: lo guardado por v35 y v36 se lee igual, y una
  copia de seguridad de esas versiones se restaura en v37.

### Cerrado en v36

Sprint 1, «Datos honestos»: que lo que la app propone, guarda y cuenta sea verdad —la carga que
vuelve a subir, pesos que existen, el récord en su serie, una sola racha— y que un toque de más,
una señal mala o la letra grande no lo estropeen. Entran la red de seguridad de los datos (HU-03)
y las trece historias del sprint, cada una con su entrada y en el orden en que se integraron.
Los arreglos de la revisión cruzada no van aparte: están dentro de la entrada de la historia que
tocan, que ya cuenta el comportamiento final. Al final, qué hace falta para publicarla.
Fuera de la app y sin cambiarla: el arnés de pruebas (`tests/`, HU-02), las pruebas en cada PR con
GitHub Actions (HU-05) y los informes de `docs/` (benchmark de apps, HU-01; API de Claude, HU-06).

Red de seguridad de los datos (HU-03). La prioridad del dueño es no perder datos nunca, y hasta v35
eso dependía de que el teléfono tuviera espacio y de que nadie cambiara la forma de una clave.

- **Versión de esquema** (`rp_schema`). Los datos no decían en qué forma estaban guardados, así
  que cambiar una clave obligaba a adivinar al leerla. Ahora un bloque en `<head>` corre antes que
  cualquier lectura —incluida la del tema— y aplica en orden las migraciones de `MIGRACIONES` que
  falten; `SCHEMA` es su largo. Es idempotente: con los datos al día no escribe nada. La
  migración 1 solo declara el esquema que ya existía. Datos de una versión más nueva (una vuelta
  atrás de la caché) no se tocan, y una migración que falla deja `rp_schema` en la última que
  terminó y se reintenta en el siguiente arranque. Las reglas para escribir la siguiente están en
  el comentario del bloque.
- **Importar migra las copias viejas.** Una copia sin `rp_schema` (de v35 o anterior) vuelve el
  esquema a 0 y se migra en el acto, dentro de la misma vuelta atrás. Una copia de una versión más
  nueva no entra: lo dice y pide actualizar desde Ajustes. Exportar no cambia: va por prefijo, así
  que `rp_schema` viaja en la copia.
- **Importar valida la forma, no solo que sea JSON**, y lo hace antes de preguntar, no después de
  aceptar. Una copia con `rp_history` como objeto pasaba el filtro y al recargar Inicio la app
  quedaba en blanco hasta borrar los datos. Por si algo así ya está guardado, `jget` devuelve el
  valor por defecto cuando lo guardado no tiene su forma (lista, objeto o texto). Lo guardado no se
  toca: la copia lo exporta tal cual.
- **Teléfono lleno sin perder nada.** `jset` ya devolvía `false`, pero nadie lo miraba:
  - Anotar una serie o marcar un visto sin espacio avisa: «No cupo en el teléfono: lo de esta
    sesión sigue en pantalla, pero no quedó guardado». La serie sigue en memoria.
  - Salir del guiado y volver a entrar (la rutina, «Continuar», adelante en el historial) junta
    lo guardado con la memoria, y la memoria manda. Antes tomaba la copia de `rp_session`, o nada
    si la sesión no había llegado a guardarse, y la serie que no cupo se perdía sin aviso.
  - **Finalizar es todo o nada**: series, vistos volcados, racha e historial entran juntos, y si
    uno no cabe se deshace lo escrito. Antes `rp_session` se borraba igual y las series se perdían
    sin aviso. En el guiado sale «No cupo en el teléfono» con «Intentar de nuevo» en vez de
    «Completada»; la hoja de finalizar se queda abierta.
  - Empezar otra rutina cerraba sola la anterior y la borraba aunque no hubiera cabido. Ahora la
    deja abierta y avisa.
  - Importar ya volvía atrás entero; ahora distingue «No cupo» de cualquier otro fallo.
- **Borrar todo deja el teléfono en el esquema actual**: lo que se anote antes de recargar no
  pasa por las migraciones como si fuera de v35.
- **Lo que la auditoría dejó abierto**, todo de riesgo bajo: ajustes, plan, notas, pesajes y
  correcciones del historial siguen sin aviso si no caben (las correcciones encogen y caben);
  `rp_checks` y `rp_weekgoal` crecen sin tope, unos bytes por día y por semana; importar mezcla, y
  las claves que no vienen en el archivo se quedan; con dos pestañas abiertas gana la última
  escritura.
- **Pruebas** en `tests/pruebas_datos.js`: migración idempotente y en orden, copia vieja que se
  migra al importar, copia más nueva rechazada, forma cambiada, ida y vuelta con la sesión en
  curso, y teléfono lleno simulado (`setItem` que lanza `QuotaExceededError`) al anotar, al
  finalizar, al empezar otra rutina y al importar.

Arreglos que encontró el arnés (HU-57): dos fallos que estaban anotados como `test.skip` y, al
revisarlos, el peso con centésimas:

- **Un descanso de 0 s ya no se convierte en 15.** `buildSteps` rellenaba con `d.rest||15` en
  los aguantes y `d.rest||10` en los de por lado, y `estMinutes` con `d.rest||30` en todo, así que
  un `rest:0` —ajustado en `rp_doses` o puesto al crear un ejercicio propio— metía un descanso que
  nadie había pedido y alargaba la duración estimada. `dose()` ya avisaba de lo contrario. Las
  nueve rutinas, con sus opcionales, no cambian ni en pasos ni en minutos: sus aguantes con
  `rest:0` van a una serie. Solo cambian los dos estiramientos por lado del programa con `rest:0`
  y dos series (pectoral en la puerta, trapecio superior) cuando se agregan a otra rutina o se les
  suben las series: las series van seguidas, como dice su dosis, en vez de con 10 s entre medias.
- **El peso del guiado se ve siempre igual.** Al entrar en la serie y al escribirlo salía «30»,
  pero tocar − o + y cambiar las series lo reescribían como «30 kg». Queda solo el número en los
  cuatro caminos (`pintaW()`), y sale la regla CSS de la unidad, que solo usaban esos dos.
- **El peso se ve con hasta dos decimales, sin ceros de más** (`fmtW`: 100, 102.5, 1.25). Con una
  décima, unas mancuernas de 1,25 kg salían «1.3» en Ajustes, en el guiado y en los campos de
  corregir, y corregir solo las reps (en el guiado o desde Historial) guardaba ese 1.3, un peso
  que no existe; volver a guardar las mancuernas en Ajustes también las cambiaba. Escribir el peso,
  corregirlo y los saltos (`roundDownTo`, `nextW`, el de 2,5 kg, y la subida que propone
  `todayTarget` sin lista ni salto: 26,25 → 28,75, no 28,8) redondean a centésimas, como ya
  hacía la corrección desde Historial, y los campos de peso aceptan cualquier decimal (`step="any"`).
  Los pesos de siempre y los números de Progreso se ven igual; el cambio de peso por semana sigue
  con una décima.
- **Pruebas**: las dos que estaban omitidas pasan a ser normales (la del peso corre ahora en los
  tres juegos de datos, no solo en el del gimnasio), y se añaden el descanso 0 en aguantes por lado
  y en ejercicios propios, el descanso del programa sin cambios, los minutos estimados con
  descanso 0, la serie siguiente sin pantalla de descanso en el guiado, y el formato del peso al
  pintar, con − y +, al escribirlo y al cambiar las series. En `tests/pruebas_datos.js`, mancuernas
  de 1,25 y 3,75 kg en Ajustes, el guiado, corregir la serie y la corrección desde Historial.

Los ejercicios ligeros vuelven a subir de peso (HU-07). Por debajo de 25 kg la progresión sin lista
de mancuernas se quedaba pidiendo más repeticiones para siempre.

- **El 10 % decide cuándo se sube, no si se sube.** `loadStep` devolvía 0 cuando el salto pasaba
  del 10 % del peso de trabajo, y por debajo de 25 kg siempre pasa (1 kg sobre 8 es un 12,5 %;
  2,5 sobre 22, un 11 %). `todayTarget` estiraba el rango a tope+2 y, al llenarlo, lo volvía a
  estirar. Ahora `loadStep` es el salto sin corte (la tabla de `progStep`: 1, 2 o 2,5 kg) y la
  regla, con el rango lleno y todas las series hechas, es:
  - salto de hasta el 10 % (25 kg o más): se sube y se vuelve al mínimo, como antes;
  - salto mayor: primero se estira a tope+2 («estira el rango a 22 reps») y, cuando **todas**
    las series llegan a tope+2, se sube y se vuelve al mínimo: «Llegaste a 22 reps: sube a 9 kg
    y vuelve a 12».

  Es la regla que ya seguía la lista de mancuernas de v35, que no cambia.
- **Con `pesosDB` declarado manda la lista, también en lo que no es «de mancuerna».** En las
  rutinas de casa todo lo que lleva carga se hace con esas mancuernas: sentarse con una al pecho
  (`eq` silla), la zancada (sin aparato) y los gemelos (máquina en el gimnasio). Con la regla de
  arriba a secas caían en el salto teórico y, de 3 kg con una lista 1-2-3, proponían 4 (en v35
  solo estiraban). Ahora
  `availDB(id,k)` les da la lista cuando `k` es de casa, y el salto es a la siguiente que existe:
  de 1 a 2 tras tope+2, y con la de 3, la más pesada, se estira («Ya usas tu mancuerna más
  pesada»). Sin peso todavía, al llenar el rango se coge la más ligera de la lista. Fuera de casa
  los gemelos siguen siendo de máquina y siguen el salto teórico. Los botones −/+ del guiado y la
  aproximación también pasan la rutina: en casa con la lista saltan entre sus mancuernas, y en
  lo que no es de mancuerna (silla, zancada, gemelos) el suelo es 0, porque se puede hacer sin
  peso. Antes la propuesta salía de la lista y los botones sumaban 2,5 kg (de 6 a 8,5).
- **Un peso guardado como texto ya no se concatena.** Importar comprueba que `rp_logs` sea un
  objeto, no el tipo de cada `w`, así que una copia editada a mano puede traer `"30"`: al llenar
  el rango sumaba `"30"+2,5` = 302,5 kg, y con la lista un `"8"` proponía bajar a la de 6.
  `todayTarget` lo pasa a número, también con la molestia anotada (de ahí iba tal cual a los
  −/+, que daban 82,5 o NaN); y los −/+ pasan a número lo que tengan delante.
- **Lo que no cambia:** la primera vez, la molestia anotada (congela aunque tope+2 esté lleno),
  el ejercicio que aún va sin peso (de 0 kg sube a 1, como antes; con lista, a la más ligera) y
  las series de menos (no sube). Sin claves nuevas ni cambios en la forma de `rp_logs`.
- **Riesgo conocido:** sin lista, el salto es teórico y una máquina puede no tener ese peso en
  su placa. Se corrige a mano en el guiado; el salto real de cada máquina (punto 1 de la
  comparación con apps líderes) lo cierra el chip «Salto», justo debajo.
- **Pruebas** en `tests/pruebas_logica.js`: 8 kg en el tope y en tope+2, 22 kg que sube a 24,5,
  40 kg y el borde de 25 kg que suben directo, la rama de `pesosDB` contra lo que devolvía v35,
  primera vez y molestia idénticas, una mancuerna de 3 kg sin lista (sube a 4) y con lista
  (manda la lista), sentarse, zancada y gemelos en casa con la lista (de 3 kg no proponen 4;
  todo ejercicio con carga de casa, de 0 a 3 kg, solo propone pesos de la lista), los gemelos
  del gimnasio con salto teórico, pesos guardados como texto, el guiado mostrando «sube a
  9 kg», y los juegos de datos de v35 sin escrituras ni claves nuevas.

Pesos que existen en cada máquina (HU-08):

- **Salto de placa por máquina** (chip «Salto» del guiado, `rp_inc`). La propuesta sumaba 2,5 kg
  (1 o 2 por debajo de 20) aunque la polea fuera de 5 en 5: decía 42,5 donde solo hay 40 y 45, y
  había que corregirlo a mano cada vez. Ahora el salto se dice una vez por ejercicio y los
  pesos que existen son sus múltiplos:
  - `todayTarget` aplica sobre esos múltiplos la regla de las mancuernas: salto suave (≤10 %) se
    sube al llenar el rango; salto grande, primero el rango estirado (+2 reps) y después el peso.
    Con 40 kg en saltos de 5 (12,5 %): 40 × 14 y luego 45. Nunca 42,5.
  - Los −/+ van al múltiplo siguiente o anterior; un 42,5 tecleado sube a 45 y baja a 40.
  - La aproximación redondea **hacia abajo** a un múltiplo (60 kg en saltos de 5: 30 y 40), nunca
    por debajo de una placa. Si el peso de hoy no pasa de una placa (9 kg en saltos de 10) no hay
    aproximación: saldría igual o más pesada que la serie. Con lista, lo mismo si la mancuerna
    más ligera no queda por debajo del peso de hoy (8 kg con 8 y 10). La primera vez, el peso de arranque,
    si se sabe, también baja al múltiplo; `startKg:0` sigue sin peso. Con lista, la primera vez es la más
    pesada de la lista que no pasa del arranque, o la más ligera si ninguna cabe. Sin arranque, se elige (HU-101).
  - Lo tecleado no se redondea, ni al cambiar el salto después.
  - Un solo sitio dice el salto: `stepFor(id,w)`, el declarado o el de siempre; `roundDownTo(id,w)`
    da el peso real de abajo. Con mancuernas en Ajustes manda la lista y el chip no sale.
  - Con los ligeros que vuelven a subir (arriba): en casa con la lista, lo que lleva carga se hace
    con mancuernas y manda la lista aunque el ejercicio tenga salto de máquina guardado. Los
    gemelos son de máquina en el gimnasio (allí su salto manda) y de mancuerna en casa (allí ni
    chip ni salto: la propuesta, la primera vez, los −/+ y la aproximación siguen la lista). Por eso `incFor`, `stepFor`, `roundDownTo` y `nextW` aceptan la rutina, igual que
    `availDB(id,k)`.
  - Sin `rp_inc` (datos de v35) todo sigue igual. Clave nueva y sin migración: si falta es `{}`.
    Viaja en la copia por prefijo, e importar exige que sea un objeto.
  - **Pruebas** en `tests/pruebas_logica.js` (propuesta, −/+, aproximación, primera vez, datos de
    v35; en casa con la lista, un salto guardado en cada ejercicio con carga no cambia nada, y los
    gemelos siguen su salto en el gimnasio), `pruebas_pantallas.js` (dónde sale el chip, elegir y
    quitar, lo tecleado se guarda tal cual, gemelos en el gimnasio y en casa) y
    `pruebas_datos.js` (ida y vuelta de la copia con `rp_inc`, copia con otra forma).

Una sola racha en toda la app: semanas cumplidas (HU-11).

- **La misma cifra en cada pantalla.** Inicio contaba semanas cumplidas, pero la
  pantalla de fin y «Listo por hoy» enseñaban la llama con «N días seguidos» y Progreso decía
  «Racha de N días»: dos rachas que se contradecían en la misma sesión. Ahora todas salen de
  `weekStats()` (§12): la pantalla de fin cambia la llama por el anillo de Inicio con «Esta semana:
  N de M» y, en la sesión que cumple la meta (solo en esa), «Semana cumplida · R seguidas»;
  «Listo por hoy» y «Tu historial» dicen «R semanas cumplidas · mejor M», y Ajustes «racha R
  semanas». La semana en curso suma en cuanto se cumple. Con objetivo salud, Inicio añade
  «Postura: N de 7 días esta semana» (§8). `rp_streak` se sigue escribiendo igual
  (`completeDay`, `recalcStreak`) y su total es el de «N sesiones en total»: sin claves nuevas ni
  migración.
  - **La mejor racha se partía en los cambios de hora.** `weekStats()` ya calculaba `mejor`, pero
    no se veía; al enseñarlo salió que juntaba semanas restando milisegundos entre lunes, y con un
    cambio de hora en medio daba 7 días ± 1 h: seis semanas seguidas de marzo y abril salían como
    «mejor 3» en Madrid. Ahora compara fechas, como la racha. En CI no se veía porque el navegador
    corre en UTC: `app.enZona(zona, fn, ahora)` emula una zona IANA y fija el reloj.
  - Con la letra grande a 320 px, «N de M» baja entera a la línea de abajo en vez de partirse.
    La prueba vuelve a poner delante la pantalla de fin antes de medir: escondida mide 0 y
    pasaba también con el CSS de antes.
  - **Sin «mejor 0» ni «1 sesiones».** Sin ninguna semana cumplida —la primera sesión, o
    quien aún no llega a la meta— la pantalla de fin decía «Mejor racha: 0 semanas» y «Listo por
    hoy» y «Tu historial» «· mejor 0». Ahora «mejor» sale solo cuando hay alguna (§12). Ajustes y
    «Tu historial» usan `plural()` en las sesiones y las series: «Guardado: 1 sesión», «1 serie
    registrada».
  - Pruebas en `pruebas_pantallas.js` (los dos juegos de datos, la sesión que cumple la semana,
    las que vienen después, la primera sesión con `Fixtures.vacio`, la línea de postura, la
    pantalla de fin a 320 px y la mejor racha en pantalla en Madrid y Santiago con cifras
    contadas a mano) y `pruebas_datos.js` (`rp_streak`,
    copia de ida y vuelta, datos de v35 sin meta congelada en las semanas viejas, y la racha que
    cruza los cambios de hora de Europa, EE. UU., Chile y Australia, con `Fixtures.cambioHora`).

Un doble toque no duplica la serie (HU-78):

- **Un toque, una serie.** «Registrar serie» se convierte en visto 300 ms antes
  del descanso, pero seguía aceptando toques: uno de más en esa ventana, frecuente con prisa o
  con guantes, metía otra serie igual en la sesión —y al finalizar, en `rp_logs`, con su volumen
  y su recuento— y lanzaba `afterAction` dos veces: en la última serie de un ejercicio, eso se
  saltaba la primera del siguiente. El récord ya salía una sola vez, porque la copia no supera a
  la original. Ahora el botón queda deshabilitado y sin `pointer-events` mientras confirma, y
  `logSet` admite una serie por paso pintado (`renderStep` abre el candado) y nunca dos a menos
  de 300 ms, con reloj monótono. Esto último es para «reducir movimiento»: sin confirmación y sin
  descanso detrás, el ejercicio siguiente se pinta en el acto y el segundo toque caía en su botón.
  Y no solo en el suyo: caía también en «Saltar descanso», en «¿Molestia…?» (que anota dolor y
  congela la progresión de la próxima sesión) o en «Nota fija». Así que, tras pintar en el acto,
  ningún control de `#guided` recibe toques durante esos 300 ms (un oyente en captura).
  Sin claves nuevas ni cambio de forma: la copia va y vuelve igual. Pruebas en
  `tests/pruebas_datos.js` («Doble toque en «Registrar serie»»), con y sin reducir movimiento.
- **Salir, retroceder o saltar en esos 300 ms cancela la confirmación.** El paso pendiente no se
  guardaba y corría igual: saltar ejercicio se comía la serie 1 del siguiente, «Paso anterior»
  volvía solo al de antes y la X tras la última serie cerraba la sesión sin que nadie lo eligiera.
  Ahora `clearTimer` también la cancela, y salir en esa ventana deja la sesión como salir en el
  descanso: abierta, en el paso que viene. También con «Paso anterior» en el primer paso, que
  sale: `guidedExit` mira la confirmación antes de pararla.
  Queda abierto «Serie completada», el botón de los ejercicios que no se registran: no anota
  nada, pero un doble toque sin descanso detrás todavía puede saltarse un paso.

Mirar otra rutina no cierra la que está a medias (HU-63). Con Empuje a medias, tocar una fila, su
play o su visto en Tirón cerraba Empuje sola (`startSess` → `finishSession` «auto») y la guardaba
como terminada sin preguntar; y entrar al guiado solo para mirar ya creaba `rp_session`.

- **La sesión nace con lo primero que se registra** (`ensureSess`): la primera serie, el primer
  visto o el temporizador, no la entrada. `startRoutine` ya no llama a `startSess`, y `touchSess`
  sin series en memoria solo pone al día la que ya hubiera: salir del guiado, pasar de ejercicio o
  cambiar las series no la crean. `ensureSess` nunca cierra la de otra rutina a medias hoy.
- **Hoja de conflicto** en `#planov` (§8). `sessConflict(k)` solo lee: mira la `rp_session` de
  hoy de otra rutina con algo hecho y la que solo vive en memoria porque no cupo. La abren
  `startRoutine` (fila, figura, play, Empezar) y `toggleCheck` al marcar. «Guardar y empezar» es
  el único sitio que cierra una sesión a medias de hoy para empezar otra
  (`finishSession(o,"switch")`); la rama «auto» queda para las de otros días. Su título,
  «Tienes X a medias», salta de línea en vez de cortarse con «…»: a 320 px (y con letra grande a
  375) se perdía justo «a medias» en seis de las nueve rutinas, todas las de casa entre ellas.
- **Teléfono lleno al guardar:** sale el aviso de siempre («…sigue abierta sin guardar. Libera
  espacio y finalízala») y las dos quedan como estaban. Si la otra está entera en `rp_session`, se
  sigue a la nueva solo en memoria, como hasta ahora, y mientras esta tenga series no se vuelve a
  preguntar: cada serie reintenta guardar la otra, que ya se eligió guardar. Si la otra tiene
  series que solo viven en memoria, la hoja se queda, porque cambiar de rutina las perdería. Por
  el visto, la hoja también se queda y no se marca nada: un visto no tiene memoria donde esperar,
  y marcarlo pondría el «No cupo» genérico encima del aviso de la otra sesión.
- **Las de otros días no cambian:** no abren la hoja, se rescatan al abrir con «Entrenamiento sin
  cerrar» y, si se dejan para luego, se guardan con su fecha al entrar al guiado o al primer
  visto, como antes. Mezcladas con lo de hoy pasarían por de hoy.
- **Sin claves nuevas ni cambios de forma:** `rp_session` es la misma, solo nace más tarde. De
  paso, un récord se apunta solo en la sesión de su rutina (`markPR`) y al recargar en el guiado el
  paso guardado solo se usa si es de esa rutina: con dos sesiones vivas (la que no cupo y la nueva)
  se cruzaban. Y como un visto ya crea la sesión, la que nace en el mismo milisegundo en que se
  cerró otra lleva un `startedAt` posterior al de aquella: es lo que `finishSession` usa para no
  guardar dos veces la misma, y con el mismo daba la nueva por ya guardada.
- **Pruebas** en `tests/pruebas_datos.js` con el juego `aMedias` (Empuje 3 de 14): cada toque abre
  la hoja sin escribir nada, la hoja sin opción destructiva, volver, guardar y empezar en 2 toques
  (por el play y por el visto), teléfono lleno con la otra entera en disco y con series solo en
  memoria, recarga en mitad del conflicto, mirar el guiado sin registrar, qué crea la sesión, y la
  de ayer sin cerrar. Tres pruebas que daban por hecho que entrar creaba la sesión o que empezar
  otra la cerraba sola conservan sus aserciones y añaden el paso que ahora hace falta: salir del
  guiado y volver pasa por el primer visto; la otra sesión sin cerrar y el recorrido de pantallas
  con una rutina de casa a medias, por la hoja.

Avisar de los ejercicios que faltan antes de cerrar la sesión (HU-09):

- **Aviso de lo que falta** (idea de RP Hypertrophy, Fitbod y Hevy).
  Llegar al final del guiado cerraba la sesión como «Completada» aunque faltaran ejercicios:
  empezar por el cuarto dejaba los tres primeros sin hacer y sin aviso. Ahora el final
  (`advance` y `guidedSkipExercise` → `alFinal`) cuenta los pendientes —sin series hoy, sin
  visto y sin saltar a propósito— y, si hay alguno, pregunta: «Hacerlos ahora» o «Terminar así».
  Las reglas, en §8 Modo guiado y §12.
  - `rp_session` gana dos listas **opcionales**: `saltados` (lo que se saltó con «Saltar
    ejercicio») y `repaso` (los pendientes que se están haciendo tras el aviso). Sin ellas —una
    sesión de v35— son listas vacías, así que no hace falta migración, y sin usarlas la sesión se
    guarda igual que en v35. Siguen la regla de la memoria: viven junto a `sessionLog` y la
    memoria manda. Viajan en la copia de seguridad y el guiado retoma en el mismo paso y en el
    mismo orden. Con HU-63 saltar o llegar al aviso no crean la sesión, porque no registran
    nada: las dos listas viven en memoria y entran en `rp_session` cuando nace, con el primer
    visto o la primera serie. Si no se registró nada, no hay sesión que dejar abierta.
  - «Terminar así» llama a lo mismo que antes (`finishSession`): series, vistos, racha e
    historial se escriben igual. Lo único nuevo es el texto y el anillo de la pantalla final.
  - Sin nada hecho —con pendientes tras «Terminar así», o con todo saltado— no se guarda nada y
    el final lo dice («Nada nuevo que guardar»), en vez del «Completada» vacío de antes. Saltarlo
    todo no deja pendientes, y aun así sin guardar nada no es «Completada».
  - El aviso lleva su barra con «Salir» (sin «Paso anterior»): sin ella, salir sin elegir solo
    se podía con el atrás del sistema, que una app instalada en iOS no tiene. Sale como el atrás:
    la sesión queda abierta en el primer pendiente. Al pintarse, el foco va a su título.
  - Si mientras tanto ese pendiente se marca con visto desde la lista, «Continuar» va al
    siguiente que falte: antes volvía al ya hecho, y saltarlo lo apuntaba en `saltados`.
  - Pruebas en `tests/pruebas_logica.js` (aviso, repaso, terminar así, saltados y el final sin
    pendientes), `tests/pruebas_datos.js` (ida y vuelta con el repaso a medias) y
    `tests/pruebas_pantallas.js` (sesiones de v35 de los juegos `madre` y `sinCerrar`). Tres
    pruebas de teléfono lleno esperaban «Completada» al reintentar con casi todo sin hacer;
    ahora esperan «Guardada · X de Y» con lo hecho (1 de 14, 2 de 14 y 1 de 12), que es justo
    lo que esta historia cambia. La de 2 de 14 cuenta también el visto con el que HU-63 hace
    nacer la sesión.

El récord, en la propia serie (HU-10). El comentario de `markPR` decía desde v24 que un récord de
nivel 1 «se ve en la propia serie», pero la serie no lo enseñaba: `.setline.pr` y `.prtag` estaban
en el CSS sin que nada los pintara, así que la mayoría de los récords no se veían hasta la pantalla
de fin, y ninguno decía qué se había superado.

- **La serie récord se pinta en ámbar** en el guiado, con el trofeo y qué se superó en una línea
  propia bajo el valor: al lado no cabía junto a «32.5 kg × 6 · reserva 2» a 360 px. §9 y §12.
- **Qué se superó** (`prKind`): «Peso máximo», «Mejor 1RM est.» o «Más reps con X kg» («Más reps»
  sin carga), contra las mismas series anteriores que `isPR`. La pantalla de fin lo repite bajo el
  nombre del ejercicio. El nivel (`prLevel`, el que decide el aviso flotante) se mide contra esas
  mismas series: antes solo contra el historial, y una serie ligera tras otra fuerte de hoy salía
  de nivel 2, con aviso, mientras su etiqueta decía «Más reps con X kg».
- **Cada récord guarda su número de serie** (`i`, 0 la primera) y su tipo (`kind`) en
  `rp_session.pr`, y de ahí en `rp_history[].pr`. La marca va por número: dos series iguales que
  baten la marca solo cuentan la primera; por peso y reps se habrían pintado las dos. Sin
  migración: los `pr` de v35 no los traen, se leen igual y salen sin etiqueta; la copia los lleva
  tal cual.
- **Borrar o corregir una serie rehace los récords** de ese ejercicio (`prRecalc`): cada serie se
  vuelve a medir contra el historial y las anteriores de hoy, sin aviso flotante. Antes el récord
  de una serie borrada o corregida llegaba igual a la pantalla de fin y al historial. Corregir una
  errata que sigue siendo récord lo conserva con su nuevo valor. Como `markPR` desde HU-63, rehacer
  y pintar la marca solo miran la sesión de hoy de esta rutina, nunca la de otra a medias.
- **Con el teléfono lleno el récord no se pierde.** `markPR` lo apuntaba en un `rp_session` leído
  del disco y, si no cabía, no quedaba ni ahí ni en memoria: la serie, la pantalla de fin y
  `rp_history[].pr` se quedaban sin él mientras Progreso (que lo calcula de `rp_logs`) sí lo
  listaba. Ahora el ejercicio queda pendiente en memoria (`prSinGuardar`) y sus récords se rehacen
  desde las series con `prRecalc` en cuanto estas caben (`touchSess`), o al finalizar. Y si no
  cabe, sale el «No cupo», no el aviso de récord: el récord se verá en su serie al guardarse.
- **`isPR` cuenta lo mismo que `prFeed`** (Récords recientes): no cuenta el calentamiento, y la
  primera vez que se registra un ejercicio no hay récord aunque la segunda serie pese más. Antes el
  guiado celebraba récords que Progreso nunca listaba.
- **Pruebas** en `tests/pruebas_logica.js` (calentamiento, coherencia serie a serie con `prFeed`,
  `prKind`, la marca por número, borrar y corregir, aviso solo en nivel 2) y en
  `tests/pruebas_datos.js` (ida y vuelta de `i` y `kind`, datos de v35 sin ellos en el guiado,
  la pantalla de fin y el calendario, y un récord de nivel 2 con el teléfono lleno). Las tres que terminan con solo el pecho hecho esperan
  «Guardada · 1 de 14 ejercicios», no «Completada»: con HU-09 eso es lo que dice el final con
  ejercicios sin hacer.

Borrar una serie se puede deshacer (HU-54). La X de cada serie del guiado borraba de un toque, sin
confirmar ni vuelta atrás, y la cifra de al lado, que abre la edición, se tocaba en 18 px de alto.

- **«Serie borrada · Deshacer»** durante siete segundos (`DESHACER_MS`). Deshacer la vuelve a
  poner en su índice y la sesión queda idéntica, byte a byte: si era la última serie de su
  ejercicio, el ejercicio vuelve a su puesto en `rp_session`. Lo que se borra con el aviso a la vista se apila:
  dos series borradas aparte (el segundo toque de uno doble ya no borra otra, v59) y el aviso
  pasa a «2 series borradas»; Deshacer devuelve las dos. Anotar otra mientras tanto no estorba: la
  borrada vuelve a su sitio y la nueva se queda, y deshacer en el descanso no saca del descanso.
  Aunque la nueva sea récord de nivel 2: el aviso de récord no tapa al de Deshacer (lo cerraba y
  la borrada ya no volvía); el récord se ve en su serie (HU-10) y se guarda igual.
  Salir del guiado o finalizar retira el aviso: una sesión cerrada no se reabre. Si al deshacer no
  cabe en el teléfono, la serie vuelve a la memoria y queda encima el aviso de «No cupo». Al
  borrar, igual: se guarda después de sacar el Deshacer, así que si no cabe el «No cupo» queda
  encima, y la borrada no vuelve aunque siga en `rp_session`. Un ejercicio que se queda sin series
  sigue en memoria como `[]`, que manda sobre el disco (`sessLog`) y no se escribe
  (`logSinVacios`): antes desaparecía de la memoria, ganaba la copia del disco y la serie borrada
  llegaba a la pantalla de fin y a `rp_logs`.
- **El aviso respeta §2, §10 y §11**: X en `--danger-hero` (el ámbar es logro), botón en
  `--hero-accent`, sin exclamaciones y con plural. `toast()` acepta un tercer argumento que se
  llama al cerrarse, por tiempo o porque otro aviso lo pisa; ahí caduca el Deshacer.
- **El aviso usa el ancho que declara** (86 % de la pantalla). Centrado con `left:50%` solo tenía
  media pantalla para encoger: los avisos nuevos se partían («Salto quitado: vuelven los de
  siempre» en tres líneas a 320 px, el de récord en cinco), y el `nowrap` que mantenía «Serie
  borrada» en una línea sacaba «Deshacer» de la píldora con letra grande. Ahora se centra con
  márgenes automáticos; si el texto no cabe se parte él, y el botón queda entero dentro.
  El aviso con botón llega hasta 8 px del borde (`.toast.conboton`, `calc(100% - 16px)`), no
  al 86 %: con DejaVu Sans, «Serie borrada» y «Deshacer» piden 287 px al 130 % y a 320 px el
  86 % son 275. Partido en «Serie / borrada», el aviso dejaba un hueco antes de Deshacer y
  pasaba de 48 a 71 px de alto, y en el guiado de la madre casi nunca le quedaba sitio donde no
  tapara un control («Una serie menos» y «Una serie más» a 320×760; abajo, «Nota fija» a
  320×568). A 304 px le sobran 16 con DejaVu: cabe en una línea con la letra al 130 % también
  con una letra un 8 % más ancha. En `%` y no en `vw`: fijo, el `%` es la ventana sin la barra
  de scroll.
- **En el guiado, el aviso con Deshacer sale arriba**, bajo la barra (Paso anterior, Salir), sobre
  el nombre y la figura. Abajo, la zona de toque de Deshacer caía sobre «Registrar serie», el «+»
  o «Nota fija» (a 360×640 y 375×667): volver a registrar justo después de borrar deshacía en vez
  de anotar. Si arriba también pisa un control (página desplazada hasta la última serie, a
  320×568), baja hasta el primer hueco sin controles (`colocaAviso`); si no lo hay, lo busca
  también por encima de la barra y, centrado, si no cabe, algo movido a un lado (HU-55, «Con
  cualquier letra»). En vertical no prueba de 8 en 8, sino cada sitio donde el aviso (con la
  zona de 44 px de Deshacer) toca justo el borde de un control, por arriba o por abajo: un hueco
  libre empieza siempre en uno de esos bordes, así que si lo hay lo encuentra. De 8 en 8 se
  saltaba los huecos justos: con la madre a 320×568 y letra al 115 % (Roboto) el aviso cabía
  entre «¿Molestia…?» y el + de «Series» en 6 px de recorrido, ninguno múltiplo de 8, y tapaba
  la serie 1 (con DejaVu, igual a 320×640 al 115 %). Y cuando no hay hueco para el aviso
  entero, de los sitios donde al menos Deshacer no cae sobre un control elige el que menos
  superficie de controles tapa, no el primero. Entre los huecos, antes uno que no tape la barra
  del guiado ni los rótulos PESO, REPS y SERIES (`ROTULOS`): no son controles, pero sin el suyo
  «− 2 +» no dice qué cuenta, y el primer hueco bajo la barra caía a menudo sobre el rótulo de
  «Series» con sitio libre un poco más abajo (DejaVu y Roboto a 360 y 412 px y a 320 al 130 %).
  El último sitio posible es `innerHeight` menos el alto real del aviso, redondeado hacia abajo:
  con su alto entero (42 de 42,125) asomaba 0,1 px por debajo. La posición se vuelve a
  calcular cada vez que la página se desplaza o la ventana cambia de tamaño (`recolocaAviso`):
  calculada una sola vez, al desplazar en esos 7 s «Registrar serie» o el «+» podían pasar bajo
  Deshacer. Al desplazar sin hueco, el aviso **se queda quieto** en la pantalla mientras Deshacer
  siga libre, y cuando tiene que moverse busca antes un sitio que no tape lo que acaba de tapar:
  buscando cada vez el que menos tapa, perseguía a la cifra más corta de la lista (la serie 2,
  «22.5 kg × 8», con seis series a 320×568), y desplazar no la sacaba nunca de debajo.
- **Los avisos sin botón también buscan hueco** (HU-125). Se quedaban siempre abajo, donde en el guiado están
  «¿Cuántas más podías hacer?», los − y + y «Cambiar ejercicio»: a 320, 360 y 390 px, con cualquier letra, todos los
  avisos de la serie tapaban alguno teniendo sitio libre encima de la figura, y el de saltar desde «Lo que queda» duraba
  4 s o más. Ahora parten de abajo y suben al hueco más cercano (`colocaLibre`), igual que el de Deshacer; con una hoja abierta,
  los controles que cuentan son los de la hoja. Solo si no hay hueco (la letra al 200 %, el editor abierto a 320 px) va
  donde menos tapa, nunca sobre el botón fijo. Se recoloca al desplazar y al cerrarse la hoja. Y el de saltar dice «Luego, el que dejaste»,
  sin nombrar el que ya se está viendo: así de corto cabe sobre la figura a 320 px y 130 %, sin tapar la pregunta.
- **Nada atraviesa el aviso.** Solo el botón recibía toques (`pointer-events:none` en el resto):
  tocar el texto o la X roja de «Serie borrada» activaba lo que hubiera debajo sin que se viera
  —con los datos del dueño a 320, 360 y 375 px, el chip «¿De cuánto sube?»; con los de la madre a
  320 px y letra al 130 %, «Una serie menos», que guardaba otra dosis en `rp_doses`—. Los avisos
  sin botón también tapaban controles (en la rutina, «Empezar» o «Finalizar rutina») y dejaban
  pasar el toque. Ahora el aviso a la vista se queda todos los toques (`.toast.show`). Tocar el de
  Deshacer fuera del botón no hace nada, para no perder el Deshacer por rozar el texto; el aviso
  sin botón se cierra (`toastToca`) y el toque siguiente ya llega a lo de debajo. La excepción es de
  HU-125: el dedo que iba hacia un control que **se veía** cuando el aviso le salió encima; en los primeros 600 ms el
  toque pasa al control (`bajoAviso`), con sus guardas de siempre. El clic del
  propio Deshacer no cuenta como toque en el aviso: sube hasta `#toast` cuando `deshacerSerie()`
  ya ha puesto «Serie recuperada» (sin botón), y lo cerraba en ese mismo clic; `toastToca` ignora
  lo que viene de `.tact` (prueba en `tests/pruebas_datos.js`: tras Deshacer el aviso tiene
  `.show` y sigue a la vista su tiempo). Como lo que
  tapa no se puede tocar en esos 7 s, `colocaAviso` busca antes un hueco donde **el aviso
  entero** no tape ningún control, y solo si no lo hay, uno donde no lo tape el botón, como antes.
  Pruebas en `tests/pruebas_pantallas.js`: se toca el aviso punto a punto como el dedo
  (`elementFromPoint` y un clic en lo que devuelve), con y sin botón, a 320, 360 y 375 px y letra
  al 100 y al 130 %, y con los datos del dueño en la prensa: todo cae en el aviso, nada cambia en
  los datos y el Deshacer sigue a la vista. Las pruebas de dónde se coloca miden el botón y,
  desde HU-55, también el aviso entero: «el Deshacer no pisa…» y «con la página desplazada…»
  miraban solo el botón, lo que medían cuando solo él recibía toques, y no veían que con seis
  series a 320×568 el aviso tapaba la cifra de una serie (ver «lo que queda abierto»).
- **Se coloca con la página ya repintada.** `delSet` sacaba el aviso (y lo colocaba) antes de
  repintar el paso, así que el hueco se buscaba con la fila borrada todavía en su sitio: sin
  ella lo de debajo sube, y con los datos de la madre a 320 px y letra al 130 % el Deshacer
  quedaba sobre el + de «Series». Ahora se vuelve a colocar después de `renderStep()`. Y se
  mide donde se quedan los controles, no donde están: el paso repintado entra 8 px más abajo
  (`stageIn`) y, medido a media entrada, el hueco elegido quedaba 8 px corto al terminar
  (`controlesGuiado` descuenta lo que se está moviendo, una vez por colocación y no una por cada
  hueco probado). Prueba en `tests/pruebas_pantallas.js`: con la madre a 320×760, 320×568 y
  360×640, letra al 100, 115 y 130 %, borrando la primera o la última serie, el aviso queda
  donde lo pondría `colocaAviso` con la página quieta y su botón no pisa ningún control (sin
  ningún hueco, a 320×568 con letra grande, se queda abajo, como siempre).
- **Zonas de toque de la fila de serie** (§10): la cifra entra en la lista del pseudo-elemento, la
  X pasa a caja de 44 y los campos de corregir miden 44 de alto y 52 de ancho (antes 58; con la X
  de 44, a 320 px la fila se partía). La fila mide lo mismo que antes, 40 px; editando, 46 en vez
  de 48. Cada X dice qué serie borra («Borrar serie 2»).
- **Sin cambios de datos**: nada nuevo en `rp_*`; lo que se puede deshacer vive en memoria.
- **Con el récord en la propia serie (HU-10)**: borrar rehace los récords del ejercicio, y
  deshacer también. La serie vuelve con su marca y, si los récords salen los mismos que antes de
  borrar, `pr` vuelve tal cual estaba en `rp_session`, en su orden (rehacer ponía al final los del
  ejercicio devuelto). `prRecalc` ya no crea `pr: []` en una sesión que no tenía récords: borrar
  y deshacer sin ninguno, o con el teléfono lleno, la dejaba con esa clave de más. La marca de
  récord no recibe toques, para no quedarse el borde de abajo de la X (§10).
- **Pruebas** en `tests/pruebas_datos.js`: borrar y deshacer deja `rp_session` (menos el sello
  `lastAt`), la memoria y la lista idénticas; sin deshacer, la serie no está ni al finalizar;
  doble toque; la única serie de un ejercicio; anotar otra y deshacer en el descanso; salir y
  finalizar (con HU-09, «Guardada · 1 de 14 ejercicios»); teléfono lleno, al deshacer y al borrar
  la única serie de un ejercicio; una serie de `rp_logs`;
  una serie récord, con récords en dos ejercicios. En `tests/pruebas_pantallas.js`: cifra, X,
  campos y visto con 44 px propios a 400 y 320 px de ancho útil (en CI la barra de desplazamiento
  clásica ocupa 15 px y el iframe se ensancha lo que mida), también en una serie récord; el aviso
  con su rol, su voz y el contraste del rojo en los dos temas; y con teclado.

La app abre aunque la señal sea mala (HU-53). `index.html` iba *network-first* sin más: con la red
caída salía la copia en el acto, pero con señal mala la petición ni responde ni falla, y la
pantalla se quedaba en blanco hasta que el navegador se rendía (en Chromium, más de 20 s sin nada).

- **Red primero con plazo** (`ESPERA_RED`, 3 s en `sw.js`). Si en ese tiempo la red no ha traído
  el archivo **entero**, sale la copia guardada y la descarga sigue detrás: si termina, se guarda
  y la versión nueva sale en la siguiente apertura. Cuenta el archivo entero y no las cabeceras
  porque con señal mala también se atasca el cuerpo, y la app es un solo archivo que no pinta nada
  hasta tenerlo completo. Con buena red no cambia nada: llega la versión nueva y se guarda. Con la
  red caída del todo la copia sigue saliendo en el acto, sin esperar el plazo.
- **Sin copia se espera a la red**, como antes: en la primera visita o si el navegador la desalojó.
- **Cada apertura completa la caché** (v36). `completa`, en el `waitUntil` de la navegación, mira que
  `ASSETS` siga entero y trae solo lo que falte, cada archivo por su lado y con su `catch`: lo que no
  llega se intenta en la apertura siguiente. Con la caché entera no pide nada, ni trae lo que esa misma
  apertura ya va a guardar. Las figuras van en su propia caja (HU-85, «El peso, medido»).
- **«Buscar actualización» ya no vacía la caché** (v47; antes sí, todo menos `figuras.js`). Ver «Cerrado
  en v47 · de la revisión independiente».
- **Sin copia y sin red, un error de red limpio.** En la rama *cache-first* (iconos, `figuras.js`)
  la descarga fallida llegaba a `respondWith` como promesa rechazada y salía «Uncaught (in
  promise) TypeError: Failed to fetch»; ahora responde `Response.error()`. Y guardar las figuras
  va en el `waitUntil` y con su `catch`: un `put` que falla (teléfono lleno) también quedaba sin
  capturar.
- **Una dirección sin copia propia cae a la de `./`**, y solo si no está, a la de `index.html`.
  `./` se renueva en cada apertura con buena red; `index.html` solo al instalar (o al entrar por
  ahí con buena red), y como `sw.js` no cambia en cada versión puede quedarse varias por detrás.
  Entrar por `index.html?…` sin red ya abría esa copia vieja; con el plazo también lo habría hecho
  con señal lenta. Abrir desde el icono (`start_url` es `.`) no pasaba por aquí.
- **El manifest ya no cae a `index.html`** cuando no tiene copia: servir HTML como manifest no
  arreglaba nada, y con el plazo habría pasado con una simple red lenta tras «Buscar actualización».
- **`ASSETS` y `CACHE` no cambian.** El navegador compara `sw.js` byte a byte, así que el cambio
  basta para que se instale el nuevo; `CACHE` solo se sube para tirar lo guardado. Ojo: instalar
  volvía a pedir `figuras.js` aunque `CACHE` no cambiara (`c.add` no mira si ya está), así que
  cada versión de `sw.js` podía costar a cada teléfono otra descarga de las figuras; desde la
  entrada siguiente (tocar un aviso) se copia de la caché que la tenga.
- **Pruebas** en `tests/pruebas_sw.js`: `sw.js` se evalúa tal cual con red, caché y reloj de
  mentira —red buena, buena pero sin prisa, lenta, cuerpo atascado, caída, error del servidor, sin
  copia, dirección sin copia propia, manifest y figuras—, y «Buscar actualización» se prueba en la
  app: no quita nada, pide buscar un `sw.js` nuevo, espera a que se instale y recarga. Las dos tienen en cuenta el tiempo
  virtual de la CI: el cuerpo atascado se comprueba solo con microtareas, porque mientras sigue
  abierto Chrome congela los temporizadores y la corrida no terminaba, y en la app la caché y los
  registros son dobles, porque los de verdad tardan tiempo real y perdían contra el tope de 20 s.
  Al cerrar v36, en el mismo archivo: con la caché vacía, la primera apertura con red vuelve a
  guardar todo `ASSETS` y las figuras, cada uno una sola vez, y la siguiente sin red lo sirve todo;
  y el `forceUpdate` de la app, aplicado a la caché del service worker en su caja, conserva
  `figuras.js` sin que la app la pida al worker: tras la recarga con red no se vuelve a bajar y
  la siguiente apertura sin red tiene todo `ASSETS` y las figuras;
  con la caché entera no se pide nada más; un icono que no llega se reintenta en la apertura
  siguiente; sin copia ni red, iconos y figuras reciben `Response.error()`; y un `put` de las
  figuras que falla no deja promesas sin capturar. La prueba de «sin copia, se espera a la red»
  responde ahora a la petición de `./` por su ruta (`net.de`), porque detrás van las de `completa`.

Tocar un aviso devuelve a la app (HU-12). `sw.js` no escuchaba `notificationclick`: tocar «Descanso
terminado» con el teléfono bloqueado cerraba el aviso y nada más, y había que buscar la app para
volver a la serie.

- **Enfocar o abrir.** Tocar cualquier aviso lo cierra y enfoca la ventana de la app si ya hay
  una, tal como estaba; si no, abre una: el de fin de descanso (`rp-rest`) con `#retomar`, el
  recordatorio en Inicio. Solo cuentan las ventanas dentro del scope de la app, porque en
  github.io el origen lo comparten otros repos.
- **`#retomar` vuelve al paso guardado.** Con una sesión viva de hoy, el arranque abre el guiado
  en `rp_session.stepi` (`retomarDesdeAviso`). Durante el descanso ese paso es la serie que viene
  (`renderRest` y salir lo guardan), no la ya registrada: si no, el aviso abría «Serie 1 de 4»
  con la serie 1 ya anotada debajo. Va con la pila Inicio › rutina › guiado: con una
  ventana nueva el historial está vacío y salir habría cerrado la app. Sin sesión viva, con una
  de una rutina que ya no existe o con la de ayer —que sigue ofreciendo cerrarse— se queda en
  Inicio. La marca se quita de la URL al leerla. No escribe nada: ni claves nuevas ni cambio de
  forma, y la copia va y vuelve igual.
- **Fragmento y no `?retomar=1`**, que era lo previsto: la caché casa las URL sin fragmento, así
  que sin red sale la misma copia de la app que al abrirla a mano. Con `?`, el *network-first*
  guardaría otra copia de `index.html` aparte y, sin red, podría servir una versión vieja, porque
  `CACHE` no cambia entre versiones.
- **Instalar ya no vuelve a bajar `figuras.js`** (hasta HU-85, que la quitó: ver «El peso, medido»). Si está en cualquier caché —la de la versión
  anterior, o la misma si `CACHE` no cambió— se copia a la nueva; si no, se descarga aparte y con
  su propio `catch`, como antes, así que una instalación nueva sin red para las figuras sigue
  instalando el service worker. Hasta ahora cada `sw.js` nuevo las volvía a pedir a la red, y
  eran 2 MB si la caché HTTP del teléfono ya no las tenía. La contrapartida: **subir `CACHE` ya no
  renueva las figuras**; si algún día se tocan, hay que cambiarle el nombre al archivo
  (`figuras-2.js`, en `index.html` y en `sw.js`). `CACHE` no cambia (abajo, «Publicar v36»).
- **Pruebas** en `tests/pruebas_avisos.js`: `sw.js` tal cual con dobles de `self`, `caches`,
  `clients` y `fetch` —install con las figuras ya guardadas, sin guardar, sin red y con 404;
  `notificationclick` con y sin ventana, de descanso y de recordatorio, y con una ventana de otra
  app del mismo origen—; la caché real del navegador para el fragmento, dentro de
  `Pruebas.tiempoReal` para que el reloj virtual de la CI no salte al tope mientras contesta; y el
  arranque con `#retomar` con sesión de hoy, sin sesión, con una rutina que ya no existe, con la
  de ayer y con datos de v35. Queda abierta la prueba a mano en un Android con la app instalada:
  el arnés no registra el service worker.

Progreso carga más rápido (HU-56):

- **Progreso lee el historial una vez por pintado.** Cada análisis —el índice de fuerza y su
  curva de 12 semanas, sobrecarga, estancamiento, récords, series por músculo y el resumen del
  mes— volvía a leer y parsear `rp_logs` entero: **25 veces por pintado**, también al guardar un
  pesaje o una medida, que redibujan la pantalla. Ahora `renderProgress` lo lee una vez y se lo
  pasa (§8); el resumen del mes, además, pide la lista de récords una vez y no dos. Con dos años
  sintéticos (`Fixtures.dosAnos`: 427 sesiones, 373 KB de `rp_logs`), por pintado: **de 25
  parseos a 1 y de 9 MB parseados a 0,36 MB**, lo que comprueba el arnés también en la CI; y en
  tiempo, **de 55-59 ms a 17-18 ms**, mediana de 41 pintados con el arnés servido (`--servir`) en
  Chromium con Playwright, en un ordenador. Con seis semanas de datos, de 6 a 3 ms. En el teléfono
  no se ha medido. `run.py` no puede tomar la medida en ms: corre con reloj virtual, que dentro de
  un pintado no avanza (`tests/README.md`).
  Las cifras que se ven no cambian por esta historia: comparado con el código de v35 con los
  cuatro juegos de datos, el texto de Progreso es idéntico salvo la primera línea de «Tu
  historial», que cambia HU-11 («Racha de N días · mejor M» pasa a «R semanas cumplidas · mejor
  M»). En el HTML cambia además el trazo de la curva del índice: desde HU-57 se dibuja con los
  valores a una décima, los mismos que rotula, y sus puntos se mueven hasta 1 px.
  Queda, de menos peso: la media de 7 días del peso recorre `rp_bw` entero 112 veces por pintado
  (unos 6 ms con dos años de pesajes casi diarios) y `rp_history` se lee tres veces.
  **Pruebas** en `tests/pruebas_progreso.js`: una lectura y un parseo al abrir Progreso y al
  redibujar; el pintado y cada análisis dan lo mismo con el registro compartido que leyendo el suyo,
  con `dosAnos` y con los juegos de cada día (eso solo prueba que pasar el registro equivale a
  leerlo: las dos ramas corren el cálculo de hoy); la igualdad con v35 la prueba una referencia
  guardada (`tests/referencia_progreso_v35.js`), sacada una vez del `index.html` de v35: lo que
  calculan los análisis y el texto de cada bloque, con `dueno`, `madre` y `dosAnos` generados con
  el reloj parado en el 14 de octubre de 2026 (`Pruebas.conReloj` y `app.enZona`); ningún análisis modifica lo que
  recibe; con `dosAnos`, un parseo de `rp_logs` frente a más de 20 y veinte veces menos KB, y con
  reloj real menos del 60 % del tiempo (con el de `run.py` esa sale omitida, con su motivo). Nada
  depende del día en que corran: `dosAnos` trae una sesión cada día 1, y una prueba con el reloj de
  la app en un día 1 comprueba que el resumen del mes sale.

Letra del sistema y zoom (HU-55). Quien necesita letra más grande no podía ampliar con los
dedos —el viewport lo prohibía— y la app no se enteraba del tamaño de letra del teléfono: toda la
escala estaba en px y la raíz fijada a 14.

- **Pellizco permitido.** Fuera `maximum-scale=1` y `user-scalable=no` del viewport. Los
  controles llevan `touch-action:manipulation` para que dos toques rápidos en − o + no se lean
  como doble toque para ampliar (§10).
- **La escala tipográfica pasa a `rem`**, con los mismos once pasos y los mismos px de serie
  (§3). `<html>` deja de tener tamaño propio y el base va en `body`. De los nueve tamaños que
  quedaban escritos a mano, ocho pasan a la escala (glifos de botón, campos a 16 px, y el campo
  de la cifra del stepper, de 24 px a `--t-xl` como la cifra que sustituye). El noveno era el
  emoji de la pantalla de fin, que no se pinta desde v24: la regla se borra.
- **La letra del sistema llega**: `meta text-scale` en Android y `-apple-system-body` con `--fk`
  en iOS (§3). En escritorio, el ajuste de letra del navegador.
- **Campos a 16 px como mínimo** (`--t-campo`): sin `maximum-scale`, iOS habría vuelto a ampliar
  la pantalla al enfocar el campo de corregir una serie, que iba a 12,5.
- **Las etiquetas de las curvas** (SVG) crecen con la letra (`letraK()`).
- **Revisión de desbordes a 320-430 px y al 130 %** (§10). De paso salieron cosas que ya fallaban
  con la letra de serie:
  - a 320 px un peso con decimal o de tres cifras no cabía entre − y +: pegado a los botones,
    empujaba el stepper de las reps hasta el borde de la pantalla; y al escribirlo, el campo de
    104 px se salía del stepper en cualquier ancho;
  - un «142.5» encogía los botones del stepper hasta 37 px y dejaba la cifra pegada a ellos, a
    375 px ya con la letra de serie y a 430 al 130 %. Ahora los botones no encogen y la fila
    reserva siempre el sitio de «142.5» (§10). La cifra va sin unidad desde HU-57 (`pintaW()`);
  - «Caminadora» se cortaba sin «…» a 320 px, y el recorte a dos líneas dejaba «Colgado con…»;
  - la etiqueta «Calentamiento» de la fila siguiente pasaba de su columna a 320 px;
  - en el aviso flotante cada `<b>` era otra columna del flex: un récord salía partido en dos
    columnas. `toast()` pone ahora el texto en un solo hijo (`.tmsg`, como ya hacía el aviso de
    Deshacer, que llega así y no se toca); el ancho del 86 % ya lo había arreglado HU-54;
  - los récords y los músculos largos salían con «…» («Extensión de tríceps en p…», «Hombro p…»).
- **Escribir la cifra no mueve nada** (§10). En la primera versión de la historia el campo subía
  siempre encima de − y +, a lo ancho del stepper, y la fila ganaba unos 47 px mientras se
  escribía. Al tocar «Registrar serie» o + con el campo abierto, el campo perdía el foco al
  empezar el toque, la fila volvía a su alto y lo de debajo subía antes de levantar el dedo: el
  toque caía en otro sitio y la serie no se registraba, sin aviso, en cualquier ancho. Ahora el
  campo ocupa el sitio de la cifra.
- **La forma de la fila no depende de la cifra** (§10). La segunda versión reservaba el sitio
  por el orden del peso (3, 4 o 5 caracteres): dentro de un orden nada se movía, pero al cruzar
  de 97.5 a 100 con + la fila se apilaba entre un toque y el siguiente, y el segundo toque, en el
  mismo sitio, abría el campo en vez de sumar (y de 100 a 97.5 con − se desapilaba y el segundo
  caía en la fila de la reserva), con la letra de serie a 360-393 px, los iPhone más comunes.
  Tres revisiones encontraron variantes del mismo fallo, así que se fue a la causa: la fila
  reserva siempre el sitio de «142.5», la cifra ocupa todo el hueco entre − y +, y apilar o no
  lo deciden solo el ancho y la letra. Fuera `cifraPeso()`, `data-cifra` y `trasElToque()`. El
  precio: con la letra de serie, de 320 a 393 px la cifra va encima de − y + también con pesos
  cortos.
- **Pruebas** en `tests/pruebas_letra.js`: viewport y `text-scale`, la escala en rem a 100 y
  130 %, ningún `font-size` en px y todos de la escala, la compensación de iOS, campos de 16 px
  o más, `touch-action` en los controles y no en la página, que todo el texto de seis pantallas
  crezca un 30 %, curvas, riel y aviso; el stepper con una cifra de cada largo a 320-430 px y
  hasta el 130 % (botones de 42, cifra encima o con 4 px de aire; al escribir el peso o las
  reps, el campo en el sitio de la cifra, «142.5» entero y la fila sin cambiar de forma), el +
  quieto de 140 a 142.5 y 145, entre − y + donde «142.5» cabe con su aire (medido con la letra
  que pinta) y encima donde no, con cualquier peso; la fila entera
  (botones, cifras, campo y «Registrar serie») con la misma geometría de «0» a «999.5» kg y de
  1 a 100 reps, al cruzar 97.5↔100, 7.5↔10, 9↔10 y 99→100 con + y − y con el campo abierto, a
  320-430 px y al 100, 115 y 130 %; dos toques seguidos en el mismo punto de + o −, de dedo y
  de ratón, a 360-412 px y hasta el 130 %, que suman o restan los dos sin abrir el campo; escribir y
  tocar «Registrar serie» o + con el campo abierto con los eventos de un toque de verdad, de
  dedo y de ratón y en el orden del navegador, a 320-430 px y al 100 y al 130 %, con pesos del
  mismo orden y de otro: la serie se registra con lo escrito y + suma a lo escrito; y el humo de las
  pantallas principales a 320, 375 y 430 px con la letra de serie y al 130 %, con tres juegos de
  datos. El humo revisa cada texto contra las cajas que lo contienen, contra los demás textos y
  contra los botones, y cada tarjeta contra el ancho del teléfono.
- **Al integrarla con el resto de v36.** Los campos de corregir una serie (HU-54) pasan de
  52 px de ancho y 12,5 de letra a `--t-campo` y 3,3 em sin relleno a los lados: 53 px con la letra
  de serie, así que a 320 px la fila sigue entera con la X de 44 (con 3,6 em se partía) y
  «142.5» cabe; un «102.75» (HU-57) se desplaza dentro del campo. La sangría de la marca de
  récord (HU-10) sigue a la columna del número de serie, que ya va en em, en vez de sus 52 px
  fijos. El aviso de Deshacer llega ya con su texto en `.tmsg` y `toast()` no lo envuelve. En
  el arnés, `app.reiniciarMemoria()` también abre el candado de «Registrar serie» (HU-78):
  la prueba de tocar con el campo abierto empieza cada caso de cero y su primer toque caía en
  los 300 ms de la serie anterior.
- **Con cualquier letra.** Todo lo anterior se calibró con Inter, la letra del contenedor donde
  se escribe, y la CI de GitHub, que pinta con DejaVu Sans (más ancha), salió en rojo: 8 de 361.
  En un teléfono tampoco es Inter (Roboto en Android, SF en iOS), así que el arreglo es de diseño
  y la regla queda en §3: nada se calibra con los px de una letra. Lo que cambió:
  - **La reserva de «142.5» se mide** (§10): con los 4,94 em de Inter escritos en la consulta, a
    412 px y a 430 al 115 % la cifra quedaba con −1,3 y −3,8 px de aire, pegada a los botones.
    `reservaCifra()` la mide con la letra real; la garantía de la fila no cambia: la forma la
    deciden el ancho, la letra y su tamaño, nunca la cifra.
  - **El aviso de Deshacer encuentra hueco**: con DejaVu las series largas van en dos líneas y,
    con seis series a 320×568 y la página desplazada, no había hueco bajo la barra; el aviso
    volvía abajo y Deshacer caía sobre «Registrar serie». `colocaAviso` busca ahora también
    encima de la barra, hasta el borde (desplazada, ese trozo es página) y, si centrado no cabe,
    movido a un lado hasta 8 px del borde (a 8 px a la izquierda Deshacer deja de rozar las X).
    Las posiciones se prueban con cuentas (`avisoPisa` con x, y), sin mover el aviso: probar
    cientos moviéndolo maquetaría cientos de veces en cada desplazamiento.
  - **A 320 px y al 130 % se reparte o se acorta** (§10, §11): el selector de tema baja de línea;
    el buscador dice «Buscar ejercicio…» (como su etiqueta) en vez de «Buscar en el catálogo…»;
    en el ejercicio propio, «Sin aparato» y «Reps por lado».
  - **Corregir una serie, en una línea con la letra de serie** (§10): flex de 2 px en vez de
    espacios, y el visto con 4 px menos de relleno (su zona sigue en 44).
  - **Las pruebas pasan a invariantes**: la cifra va entre − y + exactamente donde «142.5» cabe
    con su aire, medido con la letra que pinta (antes, «desde 412 px»); la cifra que se desplaza
    dentro del campo es la primera de 1002.5, 10002.5… que no cabe con esa letra (con Roboto
    «1002.5» cabía); el aviso usa su 86 % antes de partirse y se parte en las líneas que pide su
    largo (antes, «en una línea» y «menos de 2,5 líneas»). Ese largo se compara con el sitio
    que el aviso deja al texto (su contenido menos el icono, los huecos y el botón): si cabe,
    una línea; si no, las que pide más una. Medido contra la caja del propio texto, como se hizo
    primero, un texto metido en una columna del 40 % dentro de una píldora del 86 % cuadraba
    (cinco líneas, y las pruebas en verde); así falla con las tres letras. Y de una lista se
    miran todas las opciones, no solo la elegida. Lo que se sigue exigiendo en una línea con cualquier letra es
    la fila de corregir una serie a 320 px con la letra de serie, porque partirse la hacía crecer
    bajo el dedo. Las pruebas que fallaban con DejaVu fallan si se vuelve a la reserva fija de
    4,94 em (en DejaVu, pegada; en Roboto, apilada donde cabía) o al aviso centrado con
    `left:50%` (de 2 a 5 líneas a media pantalla).
  - **Tres perfiles de letra**: la CI se corre con Inter, con DejaVu Sans y con Roboto
    (`FONTCONFIG_FILE`, cómo en `tests/README.md`), dos veces cada uno, y Playwright.
  - **Una prueba que dependía de la máquina**: «al registrar con el campo abierto un peso de otro
    orden, «Serie registrada» no salta…» esperaba 300 ms a que acabara la entrada del paso
    (fade y `stageIn`). Con el tiempo virtual de la CI esos 300 ms no pasan de verdad y las
    animaciones siguen en su primer fotograma; con la máquina cargada llegaba un fotograma entre
    las dos medidas y la prueba veía un salto de 13,16 px (6 + 8 de las dos entradas) que no era
    del botón: 1 de 9 corridas, 3 de 8 con cuatro bucles ocupando la CPU, ya en v36. Ahora da
    las entradas por acabadas antes de medir, como la de los dos toques seguidos; lo que pasa
    desde el toque se sigue midiendo tal cual. Rebobinar las entradas a su primer fotograma y
    acabarlas entre las dos medidas reproduce los 13,16 px con lo anterior y pasa con esto.
  - **El aviso de Deshacer, en una línea y sin tapar controles**: «Serie borrada · Deshacer»
    llega hasta 8 px del borde y `colocaAviso` prueba cada borde de control en vez de ir de 8 en
    8 (HU-54, arriba). Prueba en `tests/pruebas_pantallas.js` («tras borrar…»), sin barras de
    scroll como en el teléfono (con la de 15 px del Chrome de las pruebas, a «320 px» la ventana
    medía 335 y el aviso, en `vw`, tenía justo lo que DejaVu necesitaba para no partirse): con
    la madre a 320×760, 320×640, 320×568, 360×640, 360×760 y 412×760, letra al 100, 115 y 130 % y borrando la
    primera o la última serie, «Serie borrada» va en una línea, el aviso entero no tapa ningún
    control salvo en el caso sin hueco de abajo y, si tapa, se comprueba de píxel en píxel que no
    había hueco a ninguna altura, centrado ni movido a un lado, y que de los sitios donde Deshacer
    queda libre está en el que menos tapa. Falla con DejaVu si se vuelve al 86 %, con DejaVu y
    Roboto si se vuelve a probar de 8 en 8, y con Inter y Roboto si sin hueco se queda con el
    primer sitio en vez del que menos tapa. Esta y las otras dos pruebas de dónde se coloca
    («el Deshacer no pisa…», «con la página desplazada…», también ya sin barras de scroll)
    comprueban además que el aviso no tapa los rótulos PESO, REPS o SERIES si había un sitio sin
    controles, rótulos ni barra; antes de `ROTULOS` fallaban las tres con las tres letras.
- **Lo que queda abierto, el aviso sin hueco** (recién borrada la serie, cerrado después con `abreHueco`;
  sigue al desplazar): hay pantallas que son control de arriba abajo y
  donde entre dos controles no quedan los 44 px del aviso (con la zona de Deshacer):
  - con la madre a 320×568 y letra grande (115-130 %), borrando la primera serie (steppers,
    «¿Cuántas más podías?», «La última vez», la serie, «Registrar serie», «Nota fija»,
    «¿Molestia…?»). Con Inter y Roboto el aviso tapa la mitad de abajo de la serie 1 (su cifra
    y su X asoman por arriba, y Deshacer queda libre); con DejaVu Sans, sin sitio ni para
    Deshacer, vuelve abajo, sobre «Nota fija» y «¿Molestia…?»;
  - con seis series a 320×568, la última a la vista, y a media página con tres o seis series a
    320×568 y con seis a 375×667: los dos campos y sus − y +, «¿De cuánto sube?», las reservas,
    «La última vez» y la lista de series con sus X, cada 46 px. El aviso tapa la cifra más corta
    de una serie («22.5 kg × 8») o el chip «¿De cuánto sube?», según la letra.

  Ahí el aviso tapa un control sus 7 s, e incumple «el aviso entero no tapa ningún control»
  (HU-54, «Nada atraviesa el aviso»). Es su último recurso: nada se activa a ciegas (el toque
  en el aviso no hace nada), Deshacer sigue a la vista, tapa lo menos posible y, al desplazar
  la página, se queda quieto y lo tapado sale de debajo (antes lo perseguía). Las pruebas lo
  admiten solo en esos casos y, en cada uno, comprueban de píxel en píxel que no había hueco
  a ninguna altura, centrado ni movido a un lado (desde 8 px del borde, el margen del aviso),
  que Deshacer no pisa nada y, recién colocado, que está en el sitio que menos tapa; al
  desplazar de 12 en 12 px, que ningún control sigue tapado más paradas de las que tarda en
  cruzar un aviso quieto ((alto del aviso + alto del control) / 12, y una). Con lo anterior
  la de desplazar fallaba con las tres letras (siete paradas o más con el mismo control). Lo
  que lo cerraría es un sitio fijo para el aviso que la página deje libre, y eso es otro
  diseño del guiado.
- **Lo que queda abierto, la letra**: al 150 % el selector de tema, lo único que se salía a
  320 px, ya baja de línea; al 200 % se salen los títulos de una sola palabra («Calendario») y
  el botón «Registrar rutina». Para eso está el pellizco. No se ha probado en un teléfono real: las
  pruebas simulan la letra del sistema agrandando la raíz, que es lo que hacen `text-scale` y
  `-apple-system-body`, y su letra con los perfiles de fontconfig (Roboto de Android sí; SF de
  iOS no, que no se puede instalar fuera de Apple: DejaVu Sans, más ancha, hace de cota).

Publicar v36: `VERSION` pasa a «v36 · pesos reales, récords, racha y deshacer», y **`CACHE`
se queda en `mi-rutina-v33`**: no hace falta subirlo para que un teléfono con v35 reciba v36
entera.

- **De lo que guarda el service worker, solo cambia `index.html`.** Contra lo publicado como v35,
  `manifest.webmanifest`, los iconos, `favicon.ico` y `figuras.js` son byte a byte los mismos, y
  `index.html` no pide ningún archivo nuevo. Lo que se sirve *cache-first* (iconos, `figuras.js`)
  sigue siendo correcto.
- **`index.html` se renueva solo.** Va por red primero: con buena red, la primera apertura ya trae
  v36 y la guarda —todavía con el service worker de v35, que es red primero sin plazo—; con señal
  mala, sale la copia de v35 y v36 llega en la siguiente apertura (HU-53).
- **`sw.js` cambió, y con eso basta para instalar el nuevo**: el navegador lo compara byte a byte.
  Su install vuelve a pedir todo `ASSETS` y pisa `./` e `index.html` en la misma caché, copia
  `figuras.js` de donde ya está sin tocar la red, y `skipWaiting` + `clients.claim` lo ponen al
  mando sin esperar a cerrar la app. Desde ahí rigen el plazo de 3 s y el `notificationclick`.
- **Los teléfonos con v35 y «Buscar actualización».** El `sw.js` de v35 tiene el fallo de la
  caché a medias (HU-53, «Tras "Buscar actualización"…»), y no se arregla en el teléfono hasta que
  manda el de v36. Pulsar el botón con el de v35 al mando pide `update()`: llega el `sw.js` de v36,
  se instala con todo `ASSETS` y toma el mando; el botón vacía las cachés después, pero la recarga
  (o, si la instalación aún no había terminado, la apertura siguiente) ya la sirve el de v36, y
  esa apertura con red vuelve a llenar lo que falte. Un teléfono que
  ya lo pulsó con v35 y se quedó sin manifest ni iconos los recupera igual en la primera apertura
  con red tras instalar v36. `CACHE` no hace falta subirlo para esto: lo que falta se trae sin
  tirar lo que hay.
- **Subirlo no arreglaría nada.** Solo tiraría copias que ya no estorban (las de una dirección
  con `?algo`; sin copia propia se cae primero a `./`), y el install volvería a guardar las mismas
  respuestas. Ni siquiera renovaría las figuras: desde HU-12 se copian de la caché
  anterior (§15). Mientras conviven las dos versiones tampoco se rompe nada: v36 con el service
  worker de v35 se comporta como v35 al tocar un aviso, y v35 con el de v36 no conoce `#retomar` y
  abre como siempre.

Cuándo sí habría que subirlo: si un archivo de `ASSETS` cambiara de contenido sin cambiar de nombre
(los iconos llevan `-v25` para no tener que hacerlo) o si cambiara la forma de lo guardado en la
caché. Las figuras no: se renombran.

### Cerrado en v35

- **Corregir series pasadas desde Historial.** Botón «Corregir» en cada ejercicio del día:
  cambiar kg y repeticiones, quitar una serie o borrar el registro entero. Se edita `rp_logs` en
  su sitio, así que récords, 1RM e índice de fuerza se recalculan solos.
- **Fechas `AAAA-MM-DD` a medianoche local** (`dlocal`). En UTC−5 el pesaje de hoy no entraba en
  la media de 7 días y las series del domingo se salían de su semana en «punto débil».
- **La meta de cada semana se congela** en `rp_weekgoal` mientras la semana está viva. Cambiar de
  3 a 4 días ya no vuelve incumplidas las semanas viejas. **Un 0 es una semana de descanso** (HU-115):
  la misma clave, sin campo nuevo, y ninguna versión anterior lo escribía. La semana que pasó sin abrir
  la app no tiene foto; si llevaba días sueltos se le hace al volver, y una foto hecha no se cambia. En
  una versión anterior a la v57, ese 0 se leería como semana cumplida.
- **Racha al cerrar una sesión de ayer:** se recalcula (`recalcStreak`) en vez de quedarse corta.
- **Descartar un rescate** lee la sesión antes de borrarla: ya no limpia los vistos de hoy.
- **Importar valida y deshace:** cada valor tiene que ser JSON válido, y si el teléfono se queda
  sin espacio a mitad, vuelve a los datos anteriores enteros.
- **Service worker:** no guarda respuestas de error encima de la copia buena, y `figuras.js` se
  guarda en la primera descarga buena si falló en la instalación. `CACHE` sigue en v33 a
  propósito: subirla obligaría a todos a bajar otra vez los 2 MB de figuras.
- **Exportar en el teléfono abre el menú de compartir** (Drive, chat, Archivos) si el navegador
  lo permite; en escritorio sigue la descarga. Cancelar no cuenta como copia hecha.
- **Aviso de copia de seguridad** en Inicio (≥5 sesiones y 14 días sin exportar) y «Última
  copia: hace N días» en Ajustes. `rp_lastexport`.
- **Objetivo por teléfono** en Ajustes: «Ganar músculo» (`MUSCGOAL`) o «Salud y mantenimiento»
  (`MUSCGOAL_SALUD`, ~⅓ del volumen; desde HU-100, desde 4 series en los grandes). Resuelve las barras siempre bajas en el teléfono de la madre.
- **Nota fija por ejercicio** (`rp_notes`) en el guiado: ajuste de máquina, agarre. Reaparece
  cada vez que sale ese ejercicio.
- **Mancuernas que tienes** (Ajustes, `rp_prefs.pesosDB`). Con 1-2-3 kg cualquier salto pasa del
  10 % y `loadStep` no dejaba subir nunca: estiraba el rango para siempre. Con lista, solo se
  sugieren pesos reales: salto suave (≤10 %) se sube al llenar el rango; salto grande, al llenar
  el rango estirado (+2 reps); con la más pesada, se estira. Sin lista, nada cambia (gimnasio).
  Los botones −/+ del peso saltan a la mancuerna anterior/siguiente que existe.
- **Molestia articular** (`rp_pain`, idea de RP Hypertrophy): un toque en el guiado anota la
  fecha. Si la última sesión la tiene, `todayTarget` congela peso y reps; dos en 28 días →
  sugiere cambiar el ejercicio. Pensado para el manguito rotador.
- **Series de aproximación** en el primer ejercicio con carga de la rutina, antes de la primera
  serie: 1×10 al 50 % y 1×5 al 70 % del peso de hoy, redondeado a pesos reales. No se registran.
- **Repeticiones en reserva por serie**, opcional, en el guiado: «¿Cuántas más podías?» 0/1/2/3+.
  Se guarda como `rir` dentro de la serie y se ve en la línea de la serie. Aún no mueve la progresión.
- **Resumen del mes** arriba en Progreso: sesiones, series, kg levantados y récords, contra los
  MISMOS días del mes anterior (1-23 contra 1-23; un mes a medias contra uno entero siempre sale en rojo).
- **Borrar una sesión entera** desde Historial: la entrada y sus series de ese día (casadas por el
  sello de inicio `r.t`, o por rutina y fecha si no lo hay). Recalcula la racha.
- **Quitar pesajes** desde Progreso («Ver y corregir pesajes», los últimos 10): un 800 en vez de
  80 descuadraba la media de 7 días.
- **Medidas corporales** en Progreso (`rp_medidas`): cintura, brazo, pecho, muslo, cadera, con el
  cambio desde la primera. El texto de ayuda cambia con el objetivo.
- **El ritmo de peso respeta el objetivo:** con «Salud y mantenimiento», peso estable es el éxito;
  antes le decía a la madre «vas lento para ganar masa».
- La **nota fija y la molestia van fuera de «Cómo se hace»**: ese bloque se pliega tras tres
  sesiones y habría escondido la nota justo cuando más sirve.

### Cerrado en v34

- **Agregar ejercicios a cualquier rutina.** Botón «Agregar ejercicio» al pie de la rutina:
  buscador sobre el catálogo completo y «Crear ejercicio propio» (nombre, cómo se cuenta,
  series, repeticiones o segundos, descanso, si lleva peso, músculo principal, aparato y pasos).
  Los propios viven en `rp_custom` con id `u_…` y al arrancar se funden en `EX`, `ZONAS` y
  `MUSC`, así que dosis, registro de series, sugerencia de carga, series por músculo y mapa
  corporal los tratan como uno más. Entran por `rp_extras`, el mismo camino que un opcional
  agregado, con chips Quitar y Editar. Borrar es suave (`del:true`): el historial conserva el
  nombre. Etiqueta `propio` → «Tuyo».
- **La copia exporta por prefijo `rp_`**, igual que importar y borrar. La lista fija de 14
  claves habría dejado fuera `rp_custom` sin avisar.
- **Topes de historial**: `rp_history` de 200 a 2.000 sesiones (`HISTMAX`) y `rp_logs` de 150 a
  1.000 registros por ejercicio (`LOGMAX`). Con 200 se borraba sin avisar lo de hace ~5 meses.
- **`navigator.storage.persist()`** al arrancar, para que el navegador no vacíe los datos si
  el teléfono se queda sin espacio.

### Cerrado en v33

- ~~El fotograma del medio parpadeaba.~~ Venía **dibujado con más trazo** que sus dos hermanos
  —medido: hasta 4× en `push-up`— y el ciclo lo enseña dos veces por repetición, así que la figura
  daba un golpe de tinta en cada rep. Afectaba a **38 de 67**. Se corrigió adelgazando cada
  fotograma con un trazo del color del fondo, con el ancho sacado de una bisección contando
  píxeles. De hasta 4× de diferencia a **1,20 en el peor caso y 1,03 de mediana**.
- ~~Once no se podían igualar sin comerse el dibujo.~~ Esos se animan con **dos fotogramas**, el
  primero y el último, y se descarta el grueso del medio. Sus dos extremos son posturas buenas, así
  que la repetición se sigue entendiendo.
- ~~El panel enseñaba el gesto o el músculo, nunca los dos.~~ Ahora enseña los dos: figura
  animada y, más pequeño, el mapa con su etiqueta de lado. §15.
- ~~El busto de cuello y cara estaba mal.~~ La cabeza se comía el 48 % del dibujo y los hombros
  leían como una colina; el trapecio era una cúpula que tapaba el busto, y el elevador y el rostro
  se salían del cuerpo. Redibujado: cabeza al 42 %, hombros de borde a borde, y las cuatro regiones
  rehechas sobre rasgos reales del dibujo. Las nueve pintan a 46 px.
- ~~22 controles fuera del teclado y 14 familias de botón por debajo de 44 px.~~ §10.
- ~~Diez `alert()` del navegador.~~ Pasan al `toast()` propio.
- ~~«Sin horas aún.»~~ Incumplía §9, que prohíbe el «sin datos» a secas. Ahora dice qué hacer.
- ~~`DISENO` citaba `.qbox`, que no existe en el CSS, y `.exgroup` donde la regla usa `.ex`.~~ §6.

### Cerrado en v32

- ~~Dibujar a una persona haciendo el ejercicio.~~ Se intentó **tres veces** —SVG a mano, redibujo
  paramétrico 2D y maniquí articulado en three.js— y las tres fracasaron. En v32 se retiró la
  figura en pose y entró **el mapa corporal** (§15). El razonamiento está en §14, porque esto no
  es una tarea aplazada: es una decisión.
- ~~`EX[id].coach` llevaba versiones escrito y oculto.~~ 81 de los 91 ejercicios tenían una frase
  de entrenador —*"El peso no debe balancearse: es el core el que trabaja"*— y **no se mostraba en
  ninguna parte**. Ahora ocupa el sitio de la tira de fotogramas, en la `.coachtip` que §6
  documentaba desde hacía seis versiones sin que existiera en el CSS.
  Al empezar a mostrarla se descubrió que una de las 81 no le hablaba al usuario: la de
  `remo_inclinado` era una nota de dosificación para el desarrollador. Pasó a ser un comentario,
  que es donde vivía su información.
- ~~La etiqueta de zona solo salía en 55 de los 91.~~ `zonaTexto()` cae al nombre de la región
  primaria cuando `ZONA` no trae frase escrita a mano, así que ahora sale en los 91 sin inventar
  una palabra.
- ~~La app dependía de 875 KB de JavaScript externo.~~ No queda ninguno: todo vive en
  `index.html`, que ya iba *network-first*. **La clase de fallo que quemó seis rondas —el service
  worker sirviendo figuras congeladas— dejó de ser posible**, no por disciplina sino porque no hay
  archivo que congelar.
- ~~GPL-3.0 por contagio.~~ La licencia solo existía porque mannequin.js lo es. Sin él, `LICENSE`
  vuelve a ser MIT sobre código propio. Las ilustraciones sí son de otro y van con su crédito:
  CC BY-SA 4.0, en `LICENSE` y en Ajustes.
- ~~Las figuras no se movían.~~ 69 de los 91 muestran ahora una ilustración de tres fotogramas en
  corte seco, con el ritmo sacado del `type`. Los 22 restantes —los 12 de cuello y cara, y diez
  drills propios de esta rutina— no existen en ningún catálogo y se quedan con el mapa. Es el
  único punto donde la app enseña dos cosas distintas según el ejercicio, y se asume: la
  alternativa era volver a dibujar, que ya falló tres veces.

### Cerrado en v30

- ~~Las figuras no se movían: se fundían.~~ `framesLoop` apilaba los dos fotogramas y cruzaba
  opacidades, así que a mitad del ciclo se veían **dos cuerpos fantasma superpuestos**. Ahora la
  pose es un esqueleto de 18 articulaciones y el movimiento se **interpola por cinemática
  directa** — ángulo por el arco corto y longitud, reconstruyendo la cadena desde la pelvis —, con
  el ritmo real del ejercicio (concéntrica rápida, excéntrica lenta, pausa en los dos extremos)
  sacado del `type` que ya estaba en `EX`. Todo el sistema, en §15.
- ~~La figura saltaba de escala a mitad del fundido.~~ 36 de 90 traían un `viewBox` distinto en
  cada fotograma y cada `<i>` escalaba el suyo por separado, así que hasta la raya del suelo se
  desplazaba. El encuadre se calcula ahora del *bounding box* de todas las poses juntas: uno solo
  por ejercicio.
- ~~No había escala de proporciones.~~ 31 grosores distintos entre 3 y 40 y cabezas de radio 12 a
  18, en una app que tiene escala para la tipografía, el espacio y los radios. La tabla de §15 la
  fija, y al ser paramétrica no se puede incumplir.
- ~~En vista lateral los dos brazos se fundían en un bulto.~~ El miembro lejano va en
  `--diagram-ink-far`, token nuevo en los dos temas, y pintado detrás.
- ~~La muesca del codo.~~ Los remates redondos solo aguantaban hasta unos 90°. Cada hueso empieza
  con el radio con el que acaba el anterior, así que la unión sale lisa a cualquier ángulo.
- ~~La flecha se teletransportaba.~~ Ahora se traza sobre la trayectoria real de la articulación y
  solo está encendida mientras el cuerpo recorre ese tramo.
- ~~Todos flotaban sobre la misma raya de suelo, incluso tumbados.~~ La sombra de contacto se
  calcula del esqueleto, articulación por articulación.
- ~~La miniatura de 46 px era ilegible.~~ Sale del mismo esqueleto, reducida a lo esencial y
  recortada al cuerpo. Sale gratis de ser paramétrica.
- ~~Las 29 figuras sin `captions` dejaban divs vacíos~~ en la tira numerada del guiado. Los datos
  nuevos las traen siempre.
- **El parche de `prefers-reduced-motion` desaparece con la migración.** Hoy sigue ahí porque las
  84 figuras sin migrar aún lo necesitan: la regla global habría congelado el fundido a media
  opacidad con los dos fotogramas encima. En el sistema nuevo basta con no emitir los `<animate>`.

Y una segunda auditoría de las rutinas de gimnasio, esta vez del programa y no del código:

- ~~El pecho iba 3:1 contra el remo horizontal.~~ 15 series semanales de pecho contra 5 de remo,
  en una app que existe por la postura. El pectoral y el deltoides anterior son justo los que
  llevan el hombro a protracción, y el remo es lo que lo compensa. Se arregló sin añadir tiempo:
  el bloque secundario del día de empuje pasa de **jalón a remo** —el tirón vertical ya iba
  sobrado con 7 series y el horizontal se quedaba en 5— y el **pec deck sale del empuje**, donde
  era la cuarta variante de pecho del mismo día. El pecho conserva frecuencia 2× con el pec deck
  del día de tirón. Queda en **1,6:1**, que sí es compatible con priorizar pecho.
- ~~Los gemelos vivían en 4 series de un solo día.~~ Es el músculo que mejor responde a frecuencia
  alta y el más barato en tiempo (45 s de descanso). Entran como secundario en empuje y tirón, 2
  series en cada uno: **8 semanales repartidas en los tres días**.
- ~~El hueco del peso muerto rumano nunca se tapó del todo.~~ v27 devolvió el volumen de isquios
  a 7 series con los dos curl femorales, pero **las 7 eran flexión de rodilla**. Faltaba extensión
  de cadera con el isquio alargado, que la máquina de glúteo no cubre porque lleva la rodilla
  flexionada. Entra la **hiperextensión en banco romano** al día de pierna (sube de `extras` del
  tirón y pasa de `opcional` a `carga`): es esa función, y no es un rumano.
- ~~El cruce de poleas se rompía cuando no había dos poleas libres,~~ que en su gimnasio es lo
  normal. La ficha explica ahora la variante **a un brazo en una sola polea** —misma curva y más
  rango— y hay swap a aperturas con mancuernas.
- ~~Sobraba calentamiento general y faltaba el específico.~~ La caminadora baja de 8 a **5 min**
  (y la ficha avisa de que se salta si vienes de una rutina de postura, que ya la sustituye), y
  los cuatro compuestos pesados piden **series de aproximación** en el `coach`: 1×10 con la mitad
  y 1×5 con el 70%. Antes, la primera serie de trabajo del hack squat era la primera vez que se
  tocaba peso ese día.
- ~~Los fondos no tenían ruta de progresión:~~ `load:false` impedía registrar lastre, así que la
  única salida eran más repeticiones. Ahora se puede anotar el cinturón.
- **Los descansos se recortaron solo en aislamientos.** En compuestos con carga alta, descansar
  poco baja las repeticiones de las series siguientes y con ellas el volumen efectivo, así que el
  **hack squat conserva sus 180 s**. Los 90 y 75 s de aislamientos bajan a 60-75.
- **El 4º día es rotativo, no una rutina nueva.** Se va 3 o 4 días según la semana, así que las
  tres rutinas tienen que seguir siendo una semana completa por sí solas; cuando hay cuarto día se
  hace el siguiente de la lista. Se evaluó un día fijo de torso y se descartó: dejaba el bíceps en
  15 series semanales —techo alto para un músculo pequeño con otras tantas indirectas— y abandonaba
  la pierna en 1×/semana. Con el rotativo todo escala ×1,33, pierna incluida. Desde v42 no es solo
  texto: la lleva la app, con «Siguiente de Gimnasio» en el plan (HU-27).
- **Los tres curls se quedan juntos en el día de tirón.** Se evaluó mover el martillo al empuje
  para sacar al bíceps de la prefatiga, y se descartó: el efecto del orden sobre un músculo pequeño
  aislado es modesto, y no compensa perder los tres seguidos en el día que él prefiere.

### Cerrado en v29

- ~~Los vídeos eran rutinas enteras, no el ejercicio.~~ De los 91, **51 pasaban del minuto** y la
  mediana era de 1:44; el peor duraba 13:39 y en `caminadora` ni siquiera había demostración, era
  una charla sobre si conviene la cinta o la movilidad. Consultar la técnica a mitad de una serie
  no funciona así. Ahora los 91 duran **75 s o menos**: 41 no llegan a 30 s, 48 se quedan entre 31
  y 60, y solo dos pasan de un minuto (74 s y 61 s). Se cambiaron 52 y se conservaron 39.
- **El criterio de v27 era insuficiente.** Comprobar el identificador contra el oembed sólo prueba
  que el vídeo existe, no que muestre el ejercicio: por eso entraron rutinas de diez minutos. El
  criterio ahora tiene cuatro filtros, y los cuatro se comprueban leyendo la página del vídeo:
  dura entre 8 y 75 s, es incrustable (`playableInEmbed`), el título no lleva marcas de rutina o
  recopilación (`rutina`, `workout`, `top 5`, «N minutos», «día N»…), y **casa con los términos
  obligatorios de ese ejercicio en español y en inglés**. Esos términos separan los pares que se
  confunden solos: el remo con mancuerna del remo en polea, el femoral acostado del sentado, el
  abductor del aductor. No es un adorno — el vídeo de `curl_femoral` llevaba desde v27 mostrando
  el femoral **sentado** en la clave del **acostado**, y este filtro fue lo que lo cazó.
- ~~El mismo vídeo en dos ejercicios distintos.~~ `balanceo_pierna_frontal` y
  `balanceo_pierna_lateral` compartían uno de 5:51. La auditoría ahora falla si un identificador
  aparece en dos claves.
- **`VID` admite recorte y orientación.** Cada valor puede ser `"id"`, `"id|v"` o
  `"id|h|inicio|fin"`, y `vidInfo()` normaliza las tres formas para que el resto del código no
  tenga que saber cuál es. El recorte no hizo falta esta vez —los 91 encontraron clip propio—
  pero queda como salida para el ejercicio que algún día no tenga uno: mejor treinta segundos
  recortados de un vídeo largo que soltar los ocho minutos enteros. Cuando hay recorte, el enlace
  «Abrir en YouTube» lleva `&t=` para caer en el mismo punto.
- ~~Un Short vertical se veía como un sello.~~ Casi todos los clips de un solo ejercicio son 9:16,
  y la caja estaba fija en 16:9. Con `.videobox.vert` la caja se estrecha y se centra en vez de
  deformar el vídeo: en un teléfono de 375×812 el reproductor pasa de 109×193 a 276×491. De los
  91 vídeos, 52 son verticales.
- ~~El primer toque de «Ver video» no hacía nada.~~ `gVidOn` es global y no se reiniciaba al
  cambiar de ejercicio, así que si dejabas un vídeo abierto y avanzabas, el toque siguiente sólo
  servía para apagar una bandera que ya no correspondía a nada en pantalla.

### Cerrado en v28

- ~~No había forma de anotar una rutina que ya te sabes de memoria y hiciste sin abrir la app.~~
  El calendario deja registrarla en su día desde la cabecera del día seleccionado. La sesión se
  inserta en su sitio dentro de `rp_history` (que va de más nueva a más vieja y se recorta a 200),
  se marca `manual` con un `mid` propio para poder quitarla, y `recalcStreak()` vuelve a contar la
  racha y el total desde el historial en vez de fiarse de lo guardado.
- ~~El día de hoy salía con un borrón negro en el calendario.~~ La celda usaba la clase `today`,
  que es la de la tarjeta oscura de la portada: heredaba su fondo `--hero` y su margen de 16 px.
  Ahora se llama `istoday` y hoy se marca solo con la circunferencia azul.

### Cerrado en v27

- ~~La vista previa del ejercicio.~~ Tocar una fila desplegaba un panel con los pasos, la figura,
  el editor de dosificación, el registro rápido, la curva y el vídeo. Todo eso ya existía dentro
  del ejercicio, así que era una segunda copia de la misma pantalla con menos sitio. Se fue el
  panel, y con él `toggleEx`, `doseBox`, la familia `quickBox` y el overlay `#ov` del vídeo. Se
  pierde el registro de series desde la lista; es el precio de que tocar signifique entrar.
- ~~El tiempo era editable y las series no estaban donde se necesitan.~~ Ahora el stepper de
  series vive dentro del ejercicio y el descanso lo fija el programa. Misma clave de siempre,
  `rp_doses`, así que el cambio se ve al instante en la meta de la tarjeta, en el anillo y en el
  `~N min` de la cabecera.
- ~~Agregar un opcional lo dejaba abajo.~~ El `+` lo sube al bloque de entrenamiento como un
  ejercicio más, con un chip «Quitar» para deshacer.
- ~~Treinta ejercicios sin vídeo.~~ Los 91 tienen uno, y **cada identificador se comprobó contra
  el oembed de YouTube antes de escribirlo**: once caracteres al azar apuntan a un vídeo real y
  arbitrario, que es exactamente la trampa que v26 dejó anotada.
- ~~Las figuras que faltaban.~~ De 91 ejercicios, **90 tienen figura propia**. Se dibujaron 29
  nuevas sobre la misma rejilla del resto — suelo a 150, cuerpo `#cfeede`, aparatos `#46596f`,
  flecha de movimiento `#5fe39a` —: las 16 que no tenían nada, y las 13 que salían del paso con
  la figura prestada de otro movimiento, que en casi todas engañaba (al pec deck inverso le tocaba
  una de mancuernas; a la sentadilla al aire, una con mancuerna). `FIGALIAS` se queda con un solo
  préstamo, el honesto: los vuelos posteriores ligeros **son** un reverse fly con menos peso.
- ~~Las rutinas de gimnasio no eran las que se entrenan.~~ Fuera el remo con mancuerna, los
  encogimientos y el peso muerto rumano, que no se hacían. Quitarlos abría dos agujeros y los dos
  se taparon: los isquios caían a 3 series semanales contra 11 del cuádriceps (entra el curl
  femoral sentado, que trabaja el isquio con la cadera flexionada y no repite al acostado), y la
  semana quedaba en 11 series de tirón vertical contra 4 de horizontal (el remo sentado sube a 5
  y entra el pullover en polea). En empuje, el cruce de poleas sale de opcionales al bloque fijo
  como bajo-alto: cubre la porción clavicular sin el banco inclinado.

### Cerrado en v26

- ~~El enlace de vídeo roto en la ficha del guiado.~~ `fichaEjercicio` pintaba el botón «Ver
  video» y el enlace a YouTube sin comprobar que el ejercicio tuviera entrada en `VID`, así que
  doce ejercicios —`caminadora` entre ellos, el paso 1 de Empuje— servían un `watch?v=undefined`
  y un iframe vacío. La guarda existía desde antes en la tarjeta de la lista; a la ficha no había
  llegado. Con los trece ejercicios de casa serían veintinueve, y ninguno de ellos tiene vídeo:
  inventar identificadores de YouTube no es una opción, porque once caracteres al azar apuntan a
  un vídeo real y arbitrario.
- ~~Los 10 kg de la primera serie.~~ `suggestLoad` proponía 10 kg en el estreno de cualquier
  ejercicio cargado, que es más del triple de lo que hay en una casa con mancuernas de 1-3 kg.
  `dose(k,id)` gana un quinto campo, `startKg`, por la misma ruta que los otros cuatro: se declara
  en `EX` o se ajusta por rutina en `SECDOSE`. Así el mismo press de hombro arranca en 2 kg en casa sin
  duplicar el ejercicio. El 10 que quedó por defecto en el gimnasio se fue con HU-101: ahí se elige.
- ~~`SECDOSE` solo servía para el bloque secundario.~~ Su nombre y su comentario lo decían, pero
  `progDose` nunca comprobó nada contra `secondary`: siempre fue un override de dosis por rutina.
  Las tres sesiones de casa lo usan para bajar diecisiete ejercicios de la dosis de gimnasio que
  vive en `EX` a la suya, sin una sola entrada duplicada. El comentario ya dice la verdad.

### Cerrado en v25

- ~~Aplanar la cola de parches.~~ Los dieciséis `Object.assign` e IIFE del final del archivo
  desaparecieron: `VID`, `ZONA`, `EX`, `ROUTINES` y `GROUPS` se declaran una sola vez. Se hizo
  generando los literales desde el estado resuelto capturado ejecutando la app, no fusionando
  parches a mano, y se verificó con un diff vacío del JSON canónico más una segunda pasada sobre
  el comportamiento derivado: minutos estimados, número de pasos del guiado con sus descansos y
  la cadena de meta de las seis rutinas.
- ~~No se sabía cuántas series tiene un ejercicio.~~ Hay un accesor `dose(k,id)` con tres capas
  —programa, bloque secundario y ajuste del usuario— y los seis lectores pasan por él.

## 14. Fuera de alcance

- **Que el color primario cambie según la rutina abierta:** obligaría a re-verificar el contraste
  de todos los componentes en tres variantes por dos temas, y el azulejo de familia ya consigue
  la misma lectura.
- **Volver a DIBUJAR nosotros una persona haciendo el ejercicio.** Tres intentos, tres fracasos, y
  el tercero con validador de diez comprobaciones y trece arquetipos. La salida no fue dibujar
  mejor: fue licenciar figuras ya dibujadas (§15). Un cuarto motor propio de figuras está fuera de
  alcance, sea 2D, 3D o paramétrico. Si a un ejercicio le falta ilustración, las opciones son
  buscarla en un catálogo abierto o dejar el mapa — **no dibujarla**.
- **Animar el mapa corporal.** El movimiento lo llevan las ilustraciones. El mapa es geometría
  estática y ahí se queda: su valor es justamente que no tiene nada que pueda salir mal.
- **Superseries, también las antagonistas:** descartadas por el usuario (2026-09-23). No volver a
  proponerlas. Eran la palanca con respaldo para recortar el tiempo de sesión sin tocar descansos
  (los tres días quedaron en 62-68 min tras la revisión de programa de v30), y el especialista que
  revisó las rutinas en v27 las señaló para el bloque secundario; la decisión es del usuario.
- **Mecánicas de gamificación competitivas:** tablas de clasificación, comparación con otros,
  puntos canjeables e insignias por presentarse. Para un usuario único no tienen sentido, y los
  leaderboards son el elemento más asociado a efectos motivacionales negativos.

---

## 15. La figura

Son **dos sistemas, y cada uno hace el trabajo de su tamaño**:

| Dónde | Qué se ve | Cómo |
|---|---|---|
| **46 px**, filas de la lista | La ilustración, **quieta** | El mapa solo aparece en uno creado que no la tenga |
| **76 px**, fila «siguiente» | La ilustración, **animada** | Es la única fila que destaca en toda la pantalla, y la única que se mueve |
| **244 px**, «Cómo se hace» (324 en pantallas anchas) | La ilustración animada **y** el mapa a su lado, con la etiqueta de por dónde se mira o, en ancho, por los dos lados | Por fuera y por dentro a la vez |
| **Guiado**, la serie y el descanso | La ilustración animada; sin ella, **los pasos escritos** y el mapa, al lado o encima según el sitio (HU-95, HU-130) | El mapa dice dónde se nota, no cómo se hace |

En la lista la figura va **engordada 0,7 px**. A 46 px la caja útil son 36, y una figura vertical
—extensión de tríceps en polea, encogimientos— se queda en **13 px de ancho**: no es que sea
pequeña de más, es que a ese tamaño el trazo fino se desvanece y queda un garabato pálido. Se
puede engordar precisamente porque una figura quieta no lleva el adelgazado, y el trazo no escala
con el `viewBox`, así que 0,7 son 0,7 píxeles de pantalla en todos los ejercicios. Medido contra
1,2, que ya rellena el dibujo por dentro.

En la lista se mueve **una sola figura**, la de la fila siguiente. No es tacañería de
rendimiento —se midió: catorce figuras se pintan en 34 ms— sino que catorce muñecos moviéndose a
la vez es justo el ruido que la app lleva evitando desde v26, cuando la fila dejó de desplegar
nada. Y una figura quieta **no lleva el adelgazado**: ese existe solo para igualar los fotogramas
de una animación, así que a 46 px la ilustración recupera su tinta entera, que es lo que la hace
visible a ese tamaño.

El mapa vive en la constante `MAPA` de `app-<versión>.js`, y lo montan `zonaSVG(id,tam)` y
`panelZona(id)`; las ilustraciones, en `figs/<slug>.js`, una por archivo (HU-85), y las monta
`figuraAnim(id,parada)`; `figuraDe(id)` dice cuál le toca, también a un ejercicio propio (`fig`). En la
lista decide `figuraFila(id,esSiguiente)`: manda el muñeco y el mapa solo entra donde no hay
ilustración.

### Por qué las figuras no las dibujamos nosotros

Se intentó tres veces: SVG a mano con dos fotogramas fundidos (477 KB), redibujo paramétrico 2D, y
un maniquí articulado sobre three.js con validador de diez comprobaciones y trece arquetipos. Las
tres se retiraron, y la tercera después de que el usuario mirara el resultado y dijera que no
funcionaba.

**La cuarta no fue dibujar mejor: fue dejar de dibujar.** Las figuras son de
[workout-guide](https://github.com/bryllim/workout-guide) (Bryl Lim, derivadas de Everkinetic),
CC BY-SA 4.0, con crédito en Ajustes y en `LICENSE`. Cubrían 67 de los 91: los de cuello y cara y
los drills propios de esta rutina no existen en ningún catálogo.
**El dibujo manda sobre el nombre** (HU-85): el catálogo trae unos cuantos que no son lo que dicen.
Por eso el cruce de poleas de abajo hacia arriba, el pec deck inverso y el balanceo lateral de
pierna pasaron meses con el mapa: su dibujo iba en otro sentido, y una animación equivocada enseña mal.
En HU-95 se miraron otra vez los 302, pintados, contra los que no tenían: ninguno enseñaba exactamente
ese movimiento.

**Los 25 que faltaban se armaron con piezas de esos dibujos (HU-142)**, no desde cero: se corta un cuerpo, un
brazo o una cabeza, se articula y se completa a mano lo que queda abierto. Reglas que hicieron falta: lo que no
se mueve es idéntico en los tres cuadros; el ángulo se exagera si a 150 px no se nota; en cuello, cara y
respiración va solo el busto o el cuerpo entero, nunca cortado por la cintura; y ninguno entra sin haberlo mirado
ampliado contra los pasos de su ejercicio. Los sostenes se ven quietos (`q`).

Uno **creado** puede no tener dibujo. En el guiado lleva los pasos a la vista: de dos a cuatro frases, que digan en
qué postura, qué se mueve, hasta dónde y de qué agarrarse, para quien no lo ha hecho nunca. Eso se prueba con
`Fixtures.sinDibujo`, que se lo quita a esos 25.

El mapa cubre los 91 sin excepción, porque es geometría plana: no tiene forma de quedar mal. Por
eso es el suplente en la lista y el acompañante en la ficha, y por eso los que no tienen ilustración no
se quedan nunca con un hueco.

### Cómo está construido el mapa

Desde v48 (HU-82) el cuerpo va **músculo a músculo**, de hombre o de mujer (Ajustes → Cuerpo). El de antes
eran elipses y rectángulos, y el usuario lo dijo sin rodeos: «ese muñequito es feísimo».

- **Tampoco lo dibujamos nosotros.** Los dos cuerpos, de frente y de espalda, son de
  [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT, crédito en Ajustes
  y en `LICENSE`). Solo se agruparon los trazos por zona de la app, se partió el hombro en frontal y lateral y se
  redondeó a entero arrastrando el resto (redondear cada tramo por su cuenta deforma el contorno).
- **Los trazos viven en `anatomia.js`** (59 KB, 23 comprimidos), que se pide después de pintar Inicio y va en
  `ASSETS`. Cada músculo es una ruta con su `id`, una sola vez en la página, y cada mapa la trae con `<use>`: un mapa
  pintado antes de que lleguen aparece solo al llegar, sin repintar nada. Si cambia una ruta, cambia el nombre del archivo.
- **`MAPA` solo decide qué se enciende**, con una clase; el color es del CSS.
- **De cerca en la lista.** A 46 px el cuerpo entero deja el músculo en 3 px: se recorta al torso, al muslo, a la
  pierna, a la cara o al cuello, si todo lo encendido cabe en el mismo recorte. Si no, cuerpo entero.
- **`cuerpoCalor({musculo: 0..1})`** pinta frente y espalda con cuatro tonos, para Progreso.

### Las regiones

25 en el cuerpo (contando las que se ven por los dos lados) y 9 en el busto. El vocabulario es **a propósito más grueso que el de `MUSC`**,
que separa las tres cabezas del deltoides: `MUSC` alimenta el gráfico de series por músculo y
cubre solo el trabajo con carga; `ZONAS` alimenta un dibujo de 46 px y cubre los 91. **Ninguno se
deriva del otro**, y si algún día se intenta fundirlos el que se corrompe es el gráfico. Viven a
1.500 líneas de distancia justamente por eso.

- *Frente:* `cuello trapecio_cuello delt_lateral delt_anterior pecho biceps triceps antebrazo core
  flexor_cadera cuadriceps aductores gemelo`
- *Espalda:* `cuello trapecio_cuello delt_posterior espalda triceps antebrazo lumbar gluteo
  aductores isquios gemelo`
- *Busto:* `cervical_post cervical_ant cervical_lat trapecio_sup elevador mandibula platisma
  lengua rostro`

Un mapa de zona no distingue «lo fortalece» de «lo estira», y no le hace falta: el `tag`
(`calent` / `carga` / `diario`) ya está en la fila y el `coach` lo dice con palabras.

### El busto, de perfil

Los 12 ejercicios de cuello y cara usan una cabeza **de perfil**. Es la única vista donde se leen a la vez la nuca,
la garganta, la mandíbula y —para `mewing_lengua`— la lengua contra el paladar, que de frente no existe. Esta sí es
dibujo propio, porque ningún paquete la trae; en v48 se rehízo con el mismo estilo que el cuerpo: esternocleidomastoideo,
esplenio, elevador, trapecio, masetero y temporal, y los de la cara, cada uno con su forma. El platisma y la lengua
están encima o dentro de otros, así que solo se dibujan cuando son lo que se trabaja.

Esto resuelve además lo que el sistema anterior admitía por escrito como irresoluble («son gestos
DENTRO de la cara, que este maniquí no tiene»): un mapa **sí** puede señalar la zona de un gesto
que no puede representar.

### La tinta

| | Color |
|---|---|
| Piel (la silueta) | `--map-piel` |
| Músculo en reposo | `--map-musculo` |
| Zona **primaria** | `--diagram-hi`, a 3:1 o más del reposo |
| Zona **secundaria** | `--map-ayuda` |
| Intensidad, de menos a más | `--map-c1` … `--map-c4` |

**Más color es más color, también en oscuro** (HU-130). Cada tono de `--map-c1` a `--map-c4` es más **vivo** que el anterior
(croma OKLab), no solo más claro: sobre fondo oscuro los de antes acababan en `#93c5ff`, casi blanco y con menos color que
el tercero, y la leyenda («Más color, más cerca») decía lo contrario de lo que se veía. El principal y el último tono son
el azul más vivo; la ayuda no llega a la mitad de su color, para que no compita. Lo miden dos pruebas: contraste y croma.

**Qué región se enciende lo decide el JS**; el CSS solo pone color. Por eso cambiar de tema no toca una línea de
JavaScript.

### Los tres tamaños

| Sitio | Qué se pinta |
|---|---|
| **46 px**, filas | Una sola vista, de cerca, sin secundarias: dos tonos en 36 px útiles no se distinguen |
| **76 px**, fila «siguiente» | Una sola vista, de cerca si todo cabe, con secundarias |
| **«Cómo se hace»** y los pasos del guiado | Una vista junto a la figura o a los pasos; **las dos** donde el mapa va solo o hay ancho |

Las dos vistas no caben más abajo: en una caja de 76 con su relleno, un viewBox de 102 de ancho
deja la figura en 32 px de alto. La vista se **deduce** del lado al que pertenece la región
primaria; `ZONAS[id].v` solo aparece donde hay que forzarla (gemelo y trapecio se leen mejor por
detrás).

### El panel de «Cómo se hace»: por fuera y por dentro

**Tres piezas**: arriba, en una fila, qué músculo, con qué aparato y qué secundarios; debajo, la
figura **haciendo** el ejercicio; y a su lado el mapa que dice **dónde se nota**. Son dos dibujos
con dos trabajos distintos, y por eso ninguno sustituye al otro. Debajo van el consejo, los pasos y
el vídeo.

**El mapa mide lo que hace falta para leerlo** (HU-130). Hasta entonces el texto tenía su propia
columna de 112 px y el panel 196 de alto: al cuerpo le quedaban 48 de ancho y 89 de alto, y en los
ejercicios de piernas o de hombro se veía una mancha. Con el texto arriba **para todos** (antes solo
en los tumbados, que por eso tenían maqueta propia) y 48 px más de alto, el cuerpo pasa a 140–150 px
y la figura también crece. El precio son esos 48 px: a 390×844 los pasos siguen enteros a la vista,
y a 360×740 con la letra al 130 % empiezan al deslizar. El alto va en rem además de px, para que la
fila de texto grande no se coma los dibujos, y es fijo: mientras llega la figura, nada salta.

En el teléfono va **una sola silueta**, la del lado donde está el músculo, y lo que se pierde —por
qué lado estás mirando— lo dice su etiqueta. Desde 640 px de ancho salen **las dos** (`.gm2`), a
230 px de alto, sin etiqueta porque ya se ven ambas. Las pinta `dosMapas`, y el CSS enseña la que
cabe. Sin ilustración (`solomapa`, 24), el mapa **es** la figura: a dos vistas y con el hueco entero.

**En la serie sin dibujo, el cuerpo coge lo que sobra** (HU-130). `cabenPasos` elige primero la
letra, como siempre; con ella puesta prueba el mapa más ancho al lado (`grande`) o, si la caja es
ancha y alta, los dos lados encima de los pasos (`alto`), y se queda con el primero que no obligue a
encogerla. A 390×844 pasa de 145 a unos 240 px; a 360×740 con letra grande no sobra nada y se queda
como estaba.

### El movimiento

**Corte seco entre tres fotogramas, nunca un fundido.** El fundido es exactamente lo que hundió el
sistema viejo: a mitad de ciclo se veían dos cuerpos fantasma superpuestos. `steps(1,end)` no
mezcla dos fotogramas jamás. Es CSS puro, sin temporizador en JS, como pide §7: tres `<path>`
apilados y tres `@keyframes` que se turnan la opacidad.

El ciclo va **1-2-3-2**, porque una repetición va y vuelve. El ritmo sale del `type` que cada
ejercicio ya tenía: 2,4 s en `reps`, 1,5 s en `cardio`, y **quieto en los `hold`** — un sostén no
se mueve, y fingir que sí sería mentir sobre el ejercicio.

**El trazo se normaliza, porque venía desigual.** El fotograma del medio está dibujado con más
tinta que sus hermanos —hasta 4× en `push-up`— y el ciclo lo enseña dos veces por repetición, así
que daba un golpe visible en cada rep. Pasaba en **38 de 67**. Se corrige adelgazando: un `stroke`
del color del fondo se pinta encima del relleno y le come la mitad de su ancho hacia dentro,
mientras la mitad de fuera cae sobre el fondo y no se ve. El ancho de cada fotograma sale de una
bisección contando píxeles hasta igualar al más fino, con tope de 4 unidades y una salvaguarda: si
adelgazar deja el dibujo por debajo del 70 % del objetivo es que se está comiendo detalle, y
entonces se deja como estaba. Resultado: de 4× a **1,20 en el peor caso, 1,03 de mediana**.

Desde HU-85 todo esto lo hace `tools/figuras.py`, que se puede repetir: su tabla `FOTOS` dice, mirando
cada dibujo, qué fotogramas se animan y cuál queda quieto.

**Algunos se animan con dos fotogramas.** Son aquellos donde adelgazar no bastaba sin embarrar el
dibujo. Se descarta el grueso del medio y se alternan el primero y el último, que son las dos
posturas de la repetición. Ahí el fotograma de reposo pasa a ser el primero.

**Ojo:** el adelgazado solo es invisible sobre `--diagram-bg`. Es el fondo de `.gdiag`, y el trazo
usa ese mismo token; si algún día la figura se pinta sobre otro fondo, hay que revisarlo.

**Una sola caja de recorte para los tres fotogramas** (`c` en cada archivo, calculada de la caja real
de cada ruta). El `viewBox` de 512 trae mucho aire y dejaba la figura pequeña; recortarlo la
agranda. Que la caja sea **la misma** para los tres es lo que impide que cambie de tamaño a mitad
de ciclo, que es el defecto que tenían 36 de las 90 figuras viejas.

**Y uno de ellos es el estado de reposo** (`q`; casi siempre el del medio). Lleva `opacity:1` en el estilo base, así que
cuando la regla global de `prefers-reduced-motion` mata la animación, la figura se queda en una
postura legible en vez de desaparecer. El sistema viejo se congelaba a media opacidad con los dos
cuerpos encima y necesitaba un parche dedicado en el CSS; este no necesita ninguno.

### El peso, medido — y esta vez sube

| | Bruto | Comprimido |
|---|---|---|
| v31 · `index.html` + three.js + mannequin.js + las cuatro `.js` | 1.115 KB | 300 KB |
| v32 · `index.html` (mapa, `ZONAS`, iconos) | 255 KB | 80 KB |
| v32 · `figuras.js` (201 fotogramas) | 2.063 KB | 651 KB |
| **v32 · total** | **2.318 KB** | **730 KB** |

**Es más pesado que la v31, no menos: 730 KB comprimidos frente a 300.** El motor 3D se fue y
liberó 300, pero las ilustraciones cuestan 651. No hay forma honesta de contarlo como un ahorro.

**Desde HU-85 van una a una.** Son 384 (8 MB, 2,9 comprimidos) y nadie las necesita todas:

| Primera apertura, comprimido | v48 | HU-85 |
|---|---|---|
| Hasta que la app está lista | 952 KB | **307 KB** |
| En total, con lo que se baja detrás para tenerlo sin conexión | 1.576 KB | 1.496 KB |

- **La app pide la de lo que pinta** (`figuraLista`). Mientras llega queda su hueco, del mismo tamaño
  y sin el mapa, que parpadearía; si tarda 3 s o falla, sale el mapa.
- **Sin conexión están las de las rutinas de fábrica, las de los ejercicios propios y las ya
  vistas.** Con la app ya en marcha `figurasSinRed()` le pasa la lista a `sw.js`, que baja las que
  falten de tres en tres. No van en `install`: ni lo frenan ni lo tumban si una falla.
- **Tienen su propia caja** (`figuras-mi-rutina-1`), que no depende de `CACHE`: actualizar la app no
  las vuelve a bajar. Si algún día se rehacen, sube ese número en `sw.js`.
- **Si se rehace una sola, va en otro archivo** (HU-140, `FIGNUEVA`): los teléfonos ya guardaron el de antes y no lo vuelven
  a pedir. El slug no cambia, que es lo que llevan la biblioteca y los ejercicios propios. El de antes se queda para quien
  siga en una versión vieja. La primera es el hack squat (`figs/hack-squat-2.js`): dos de sus tres cuadros traían el disco y
  el respaldo cortados, y cada uno la máquina en otra postura. Los tres salen ahora del cuadro del medio, el único entero:
  la plataforma, el riel y la base no se mueven; el carro, con la persona y el disco, sube y baja por el riel, y las piernas
  doblan por la rodilla con los pies quietos.

Las coordenadas van redondeadas a entero: con `viewBox` de 512 pintado a 150 px, una unidad es
0,3 px. Ahorra el 44 % y no se distingue del original.

### La comprobación

No hay taller ni validador aparte: no hay posturas que validar, porque no las escribimos nosotros.
Lo que sí se comprueba, y se hizo:

0. **Desde v48, en `tests/pruebas_cuerpo.js`:** midiendo lo que pinta el navegador, que cada zona exista y sea simétrica en
   los dos cuerpos y que cada ejercicio enseñe su músculo dentro del encuadre en los cuatro tamaños.
1. **Cobertura del mapa**, por consola: que los 91 ids de `EX` tengan registro en `ZONAS`, que toda
   región citada exista, que toda región tenga nombre en `ZNAME`, que todo `eq` tenga icono, y que
   los 273 SVG (91 × tres tamaños) se generen sin lanzar. Salió 91/91.
2. **Que cada región pinte de verdad**, contando píxeles del render y comparando mitad izquierda
   con mitad derecha. Las 31 pintan; las 12 que van por pares salen simétricas al 100 %. Es la
   comprobación que cazó el fallo del `<clipPath>`, que ninguna inspección del DOM detectaba.
3. **Cobertura de las figuras**: que cada ejercicio dé **una** de las dos cosas y nunca las dos ni
   ninguna, que ninguna se quede con el `viewBox` sin recortar, y que el ritmo salga del `type`
   correcto. Las 384 se pintan y se miden en `tests/pruebas_biblioteca.js`.
4. **Que la animación no solape dos fotogramas**: leyendo la opacidad calculada de los tres a lo
   largo del ciclo. Sale `1/0/0 → 0/1/0 → 0/0/1 → 0/0/1 → 0/1/0`, siempre uno visible. Y con la
   animación desactivada queda exactamente uno, que es la prueba de que el movimiento reducido no
   deja la caja vacía.

**Trampa que costó una tarde y que ninguna inspección del DOM detecta:** redondear las coordenadas
con una expresión regular de números **rompe los paths**. En notación compacta `.5.5` son dos
números y `2.5.5` es `2.5` y `0.5`; una regex los funde y el dibujo sale hecho trizas. Hace falta
tokenizar de verdad, y así lo hace `tools/figuras.py`.

### La figura prestada (HU-124)

Un ejercicio propio puede llevar la figura de **otro del mismo gesto**: `par:{s:"incline-bench-press",n:"Press inclinado con barra"}`
en `rp_custom`. Va aparte de `fig` a propósito: `fig` dice también **qué ejercicio es** (no repetirlo, qué estación ocupa, su
nombre de antes, el que el entrenador ya tiene), y una prestada no lo dice. `n` se guarda para poder nombrarla sin cargar la
biblioteca. `sinFig:true` es que la persona no la quiso: no se le vuelve a ofrecer. Las dos claves son opcionales, las limpia
`LIMPIA.rp_custom`, viajan en la copia y una versión anterior las ignora (vuelve el mapa).

- `figuraDe(id)` da la suya o la prestada: quien pinta no distingue. **«Parecida a: …»** se lee donde la figura se ve grande:
  en la serie, en lo que viene durante el descanso, en «Cómo se hace», en el formulario y en la tarjeta del entrenador. En las
  filas (46 y 76 px) no: el nombre de al lado ya dice cuál es, y otro nombre debajo se leería como otro ejercicio.
- El rótulo sale **con** la figura: sobre el mapa sería mentira. En «Cómo se hace» su renglón se guarda desde el principio.
- La máquina que quita peso (`CON_AYUDA`) también se sabe por la prestada: la dominada asistida con pausa usa la misma.
- **A los que ya estaban se les ofrece, no se les pone.** «Remo en T», creado antes de que hubiera figuras, seguía con el mapa.
  Bajo su fila, en la rutina, y en «Cómo se hace»: la figura, si es la suya o de cuál, «Ponerla» y «No, gracias», con «Deshacer».
  De a uno por rutina, para que abrirla no sea contestar una lista. Quien dijo que no, eligió ninguna o puso su video no lo ve.
  La biblioteca se pide solo si en esa rutina hay alguno sin figura; si tarda más de 700 ms, la oferta espera a la próxima vez en
  vez de correr las filas bajo el dedo.

### La biblioteca (HU-85)

`biblioteca.js` trae los 384 ejercicios de esos dibujos en español, para agregarlos ya hechos (302 de workout-guide,
57 que solo tenía Everkinetic (HU-143) y los 25 de HU-142): nombre
y otros nombres, músculos, aparato, patrón, dosis de partida y pasos. Pesa 39 KB comprimidos, va en
`ASSETS` para tenerla sin conexión y solo se carga con `bibCarga()`.

- **Nombres y pasos se escribieron mirando cada figura**, no traduciendo. Si se añade uno, igual.
- **`yaEs`** marca los que la app ya trae; su texto sale de `EX`, que manda. `mat` es lo que hace
  falta y no está en `EQ` (pesa rusa, lazo, rueda): «sin equipo» excluye los que lo llevan.
- **`buscaBib(texto,{eq,p,pat})`** pide que casen todas las palabras; `buscaTodo(texto)` hace lo mismo con los de la app
  y los tuyos dentro y, si ninguno las tiene todas, da los más parecidos (`.casi`). **`figuraPara({nombre,p,eq,pat})`**
  da el dibujo de un ejercicio nuevo, o `null`: ante la duda calla, por lo mismo que arriba, y es también quien dice si dos
  ejercicios son el mismo. **`figuraSuya(…)`** (HU-124) da `{s, igual}`: la suya o, con `igual:false`, la del **mismo gesto**.
  Quita del nombre lo que no cambia ni el gesto ni la postura (`BIB_MATIZ`: Hammer, Smith, pausa, pies altos, a una mano,
  agarres…), de menos a más, y vuelve a preguntar a `figuraPara`; lo que nadie previó la hace callar. Si el nombre dice sentado,
  de pie o acostado, la figura tiene que enseñarlo (`BIB_POSE`). Una de otro gesto es peor que el mapa: por eso la lista de 508
  nombres de `pruebas_animacion.js`, escrita antes que la regla, y ahí va el nombre de cada matiz nuevo. Desde HU-130 hay otra de 542:
  cómo se piden en el gimnasio, en español y en inglés, y también en mayúsculas y sin tildes. Faltaban sobre todo nombres en
  inglés («Military press», «Dumbbell curl», «Step ups»), que se arreglan con otro nombre en su ficha o una palabra en `BIB_IGUAL`,
  no aflojando la nota. Dos salían con otra y ahora no: «Sit ups» (el dibujo del piso es el abdominal corto) y «Press francés». «Landmine
  press arrodillado» usa la de pie, con su «Parecida a»: el tronco y el brazo van igual. El empuje de
  cadera **a una pierna** calla: la pierna en el aire es el ejercicio, y el dibujo tiene las dos en el piso. Los que siguen sin figura, de los
  de siempre, son los 24 que se miraron en HU-95: se volvieron a comparar y ninguna enseña ese movimiento.
  **`deduceEj(nombre,{zona,eq,casa,salud})`** da
  sus datos sin dibujo (HU-102): si el nombre no aclara el músculo, viene vacío y con `entre`, los que pueden ser. Las series, las
  repeticiones y el descanso los pone **`dosisDe(pat,{casa,salud,load,hold})`** (HU-123), la misma que usa `crNuevo` del entrenador.
