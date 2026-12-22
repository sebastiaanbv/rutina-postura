# Memoria de trabajo

Anotador para no perder el hilo cuando el contexto se recorta. Lo lee primero quien retome. Solo decisiones y estado: nada personal ni claves.
Se actualiza en cada cierre de unidad; lo de detalle vive en `DISENO.md`, y lo contado en simple, en `RESUMEN-NOCHE.md`.

## En marcha: retomado el 22-dic-2026, 16:02 (Colombia)

El dueño pausó a las 15:25 y pidió retomar. Ahora, tres frentes a la vez y no siete: con siete se agotó el límite de uso de 5 horas.
En marcha: revisión independiente de la v48 (`sprint/v48`, completa en b831190), HU-86/87, HU-89/91/92 y HU-90 (`hu/90-crear`, desde 4e7e0f1). HU-88 hecha en `hu/88-agregar` (a25b4f4, sobre HU-85 y HU-86). La v49 se arma uniendo `hu/86-rutinas` (que une antes la v48) y `hu/88-agregar`; la v50, `hu/89-entrenador`, `hu/90-crear`, `hu/93-criterio` y HU-94.

**HU-94 (optimización), en `hu/94-optimiza` 621e714:** los récords ya no comparan cada serie con todas (mismo resultado en 404 historiales, 5 veces más rápido) y el índice del historial se recuerda; Inicio pasa de 80 a 50 ms en la misma medida. **Decidido:** sacar el código de `index.html` a `app-<versión>.js` abre la app un 30 % antes en un procesador lento (974 → 676 ms, medido con `perf/codigo.js`), porque el navegador lo guarda ya compilado. En dos pasos: en la v49, `sw.js` guarda y sirve una página solo junto con el `app-*.js` que nombra; en la v50 se separan, al final, con todo unido (antes rompería las uniones).
Tarea programada `trig_019ZjNRz243aztC2ySYZPtY4` activa otra vez.
Publicada: v47. Todo lo demás está subido en sus ramas:

| Rama | Estado | Qué falta |
|---|---|---|
| `sprint/v47` 0268560 | publicada el 22-dic a las 16:30 (main 53aec5b, PR 131); hito 13 e issues cerrados | nada |
| `hu/82-cuerpo` 02ae922 | terminada, verde (1729) | unir a la v48 |
| `hu/80-ajustes` 8a90626 | verde en GitHub, unida en `sprint/v48` | nada |
| `hu/81-progreso` 9871570 | verde, unida en `sprint/v48` (dc145fd) | nada |
| `hu/83-entrenar` 2d1c5b7 | verde, unida en `sprint/v48` (557ef82) | nada |
| `hu/85-biblioteca` c87330e | verde (1781) | entra con la v49 |
| `hu/86-rutinas` 3f41855 | a medias (86 y 87) | revisar `colocaEn`, pruebas, y que la sesión abierta sobreviva a insertar en medio |
| `hu/89-entrenador` 57f9ed2 | a medias | enganchar `entrenador.js`, pruebas |
| `hu/93-criterio` 612b4d8 | 3 pruebas en rojo | unir después de HU-86 |

Sin empezar: HU-88, HU-90, HU-91, HU-92, HU-94. Los commits «a medias» no están revisados.
Para retomar: en la carpeta `trabajo/` están el encargo común (`brief48.md`), el criterio y sus casos, los guiones de publicar y los de comprobar. Orden: v47, v48 (80 a 84), v49 (85 a 88), v50 (89 a 94).

## Encargo vigente (2026-12-22)
- Trabajar sin parar hasta el **2026-12-23 a las 15:00 de Colombia (20:00 UTC)**, en paralelo en todos los sprints y con autonomía en decisiones y publicaciones.
- Avisar cuando haya algo que probar y cuando haga falta la clave de la API. La clave se pone solo en el teléfono: Ajustes → Asistente.
- Reglas, ya copiadas aquí (el repositorio de multiagentes está apagado y no se usa más): Construcción continua (no parar por etapa), verificador independiente sobre el diff completo antes de publicar, un commit por unidad, textos que abren con «En palabras simples», máximo 300.000 tokens de contexto. Se para solo ante una falla sin resolver tras 2 intentos o algo difícil de revertir.

## Cómo se publica
Rama de versión `sprint/vNN` → PR a `desarrollo` → CI verde → PR a `main` → CI verde → Pages. `VERSION` cambia en el cierre; `CACHE` de `sw.js` solo si cambian los archivos que guarda.

## Estado
| Versión | Contenido | Estado |
|---|---|---|
| v42 | Sprint 8 y HU-34 | **publicada** el 22-dic, PR #106 |
| v43 | Sprint 4 · animaciones (HU-70 a 77) y HU-31 | **publicada** (main 9ca151d) |
| v44 | Sprint 9 (HU-32, 33) y Sprint 13 (HU-44 a 46) | **publicada** (main 0ecfa68, PR #110) |
| v45 | Sprint 11 · lecturas (HU-35 a 39) y Sprint 12 · casa (HU-40 a 43) | **publicada** el 22-dic 12:23 (main 6de3f37, PR #112) |
| v46 | Sprint 10 · asistente (HU-06c a 06f), Sprint 14 · tiempo (HU-47, 48) y Sprint 15 (HU-49 a 52) | **publicada** el 22-dic 12:55 (main 31e09e9, PR #114) |
| v47 | Accesibilidad, robustez y coherencia (HU-59, HU-60, HU-61) | publicada el 22-dic (main 53aec5b) |

Fuera de la máquina: HU-06g (consola y teléfono, lo hace el dueño) y HU-06h (intermediario; solo si se suma gente o se filtra una clave).

## Ramas de esta ola
`hu/06c-asistente`, `hu/s11-lecturas`, `hu/s12-casa`, `hu/s13-estancamiento`, `hu/s14-tiempo`, `hu/s15-avisos-fotos`, `hu/33-nota`. Todas salen de `sprint/v43`.
`hu/diag-marcos` era de diagnóstico y sobra: la sesión no tiene permiso para borrarla en GitHub.

## Pruebas: lo aprendido
- La suite completa corre en GitHub al subir a `sprint/**` o `hu/**`; en local, solo con filtro.
- Con el reloj virtual Chrome puede no pintar ni un fotograma (28 s seguidos en GitHub). Lo que necesita pintar va con `test.pintado`, que corre con el reloj de verdad. Subir la espera no arregla nada.

## Cruces decididos en la v46
Adaptar y versión corta: manda la cifra menor y se deshacen por separado. La revisión semanal no sale en descarga, no cuenta esos días y no toca al que prueba una salida de «Estancado». Los sustitutos respetan «Tu material» salvo los que la rutina declara.

## Pesos de arranque (v45)
Lo que llega nuevo a una rutina de casa arranca en el mínimo de esa rutina, nunca en 10 kg; la variante más difícil, en no menos de lo que ya se movía.

## Pendiente de arreglar (no olvidar)
- Una sesión partida en dos ratos (mañana y noche): resuelta en la v43 (`pausas` en la sesión).
- Un texto en `rp_custom.X.steps`, `rp_rem.times` como objeto o `rp_session.log` con nulos rompe su pantalla: solo con copias alteradas. Va con HU-60.
- Toques lentos: doble en «Saltar ejercicio» o triple en «Continuar» pueden anotar «Molestia». Borrar una serie estando en la última cierra el ejercicio con una menos. Va con HU-60.
- «Fuerza est.» de la curva ignora series de más de 12 repeticiones; «Descan…» cortado en el riel; `fmtSet` dice «1 reps». Va con HU-61.
- Por decidir por el dueño: con un ejercicio en dos rutinas, ¿el peso propuesto sale solo de la misma rutina?

## Sin probar en ningún sitio
Llamada real a la API, teléfonos de verdad, iPhone, avisos con la app cerrada.

## Encargo del 2026-12-22 (tarde): simplificar y hacer del asistente un entrenador

Pedido por quien usa la app, para no tener que repetirlo. Va por delante de cualquier otra idea nueva.

1. **Demasiadas cosas.** Organizar y ajustar la app; que se vea bien a pantalla completa.
2. **Ajustes y Progreso, demasiado extensos.** Acortarlos y ordenarlos.
3. **Agregar un ejercicio muy fácil con el asistente:** que lo cree completo de una vez (nombre, músculos, series, descanso, indicaciones) y con su animación.
4. **Que lo ponga donde debe ir** en la rutina, no siempre al final, y que la rutina se empiece a adaptar con él.
5. **Alternativas:** varios ejercicios con la misma función en un mismo puesto, y elegir según las máquinas libres.
6. **El muñeco de los músculos es feo:** rehacerlo. Las demás animaciones gustan.
7. **Animaciones reutilizables:** guardar muchas con el estilo de ahora, para que un ejercicio creado con IA traiga la suya y quede bien.
8. **Rutina entera a pedido:** dadas unas especificaciones, que la arme bien.
9. **Contarle lo que se hizo** (qué, cuánto, en qué puesto, con qué peso) y que lo anote todo.
10. **Que pueda modificar todo:** calendario, ajustes, progreso y rutinas.
11. **Que piense como un experto en entrenamiento:** que planee bien, con criterio.
12. **Optimizar a fondo y que se vea muy bien.**

Reglas que siguen valiendo: nada cambia sin que se vea antes y se pueda deshacer; clave propia y consentimiento; las copias viejas se leen igual.

### Plan del encargo (hasta el 2026-12-23, 20:00 UTC)

Encargo común de los agentes: `S/brief48.md` (reglas y contratos entre piezas). Copias en `S/wt/h80…h89`, ramas `hu/…` desde ac145d3.

| Versión | Historias (issue) | Quién |
|---|---|---|
| v48 · sprint 17 (hito 18) | HU-80 Ajustes (116), HU-81 Progreso (117), HU-82 cuerpo anatómico (118), HU-83 entrenar y HU-84 Inicio y pantalla completa (119, 120) | un agente por HU (83 y 84 juntas); HU-82, hecha por la sesión principal en `hu/82-cuerpo` (`anatomia.js`, `MAPA`, `cuerpoCalor`, `setCuerpo`; tests/pruebas_cuerpo.js). Al unir: poner su fila en la Apariencia nueva de HU-80 y `cuerpoCalor` en el hueco `#calor` de HU-81 |
| v49 · sprint 18 (hito 19) | HU-85 biblioteca de 302 con animación (121), HU-86 rutinas propias y orden (122), HU-87 alternativas (123), HU-88 agregar en dos toques (124, después de 85 y 86) | agentes en `h85` y `h86` |
| v50 · sprint 19 (hito 20) | HU-89 entrenador, HU-91 contarle lo hecho, HU-92 ajustes (125, 127, 128), HU-90 crear rutinas (126, después), HU-93 criterio (129), HU-94 optimizar (130, al final) | agentes en `h89` y en la investigación (`S/criterio.md`, `S/criterio_casos.md`) |

HU-93, primera parte en `hu/93-criterio` (612b4d8): equilibrio en las tres rutinas de Casa y dos ejercicios que no sumaban en Progreso. Quedan tres pruebas en rojo a propósito («pendientes con la sesión de v35»): el paso guardado es un índice y se descoloca al insertar en medio. Lo arregla HU-86 (avisado); unir HU-93 después. `S/criterio.md` y `S/criterio_casos.md` están listos para HU-89 y HU-90; los pesos los decide la app, no la IA.

Fuentes: animaciones en `/home/user/bryllim/workout-guide` (clon público, CC BY-SA 4.0); anatomía de `react-native-body-highlighter` 3.2.0 (npm, MIT) en `S/anat`.
Al cerrar cada versión: unir, suite en GitHub, revisión independiente del cambio completo, publicar, tablero y aviso.
