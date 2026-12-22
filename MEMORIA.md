# Memoria de trabajo

Anotador para no perder el hilo cuando el contexto se recorta. Lo lee primero quien retome. Solo decisiones y estado: nada personal ni claves.
Se actualiza en cada cierre de unidad; lo de detalle vive en `DISENO.md`, y lo contado en simple, en `RESUMEN-NOCHE.md`.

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
| v46 | Sprint 10 · asistente (HU-06c a 06f), Sprint 14 · tiempo (HU-47, 48, 50, 51) y Sprint 15 (HU-49, 52) | `sprint/v46` ad8afa5: el revisor rechazó 0b57c3e por tres fallos (revisión semanal aplicada en descarga, causa del punto débil, «Una serie más» sin fin con la versión corta), corregidos con sus pruebas; falta la suite, la segunda vuelta del revisor y publicar. El foco que se pierde al repintar va en HU-59 |
| v47 | `hu/deudas`: lo de «Pendiente de arreglar», volver de ojos cerrados y CSP | en curso, sale de `sprint/v45`; al fusionar, comprobar que la CSP deja ver las fotos (blob: y data:) |
| v47 (también) | HU-59 `hu/59-accesibilidad`, HU-60 `hu/60-robustez`, HU-61 `hu/61-coherencia` | en curso en paralelo desde el 22-dic 12:05, salen de `sprint/v46` (5a63a8d); se juntan con `hu/deudas` en `sprint/v47` |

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
