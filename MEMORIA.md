# Memoria de trabajo

Anotador para no perder el hilo cuando el contexto se recorta. Lo lee primero quien retome. Solo decisiones y estado: nada personal ni claves.
Se actualiza en cada cierre de unidad; lo de detalle vive en `DISENO.md`, y lo contado en simple, en `RESUMEN-NOCHE.md`.

## Encargo vigente (2026-12-22)
- Trabajar sin parar hasta el **2026-12-23 a las 15:00 de Colombia (20:00 UTC)**, en paralelo en todos los sprints y con autonomía en decisiones y publicaciones.
- Avisar cuando haya algo que probar y cuando haga falta la clave de la API. La clave se pone solo en el teléfono: Ajustes → Asistente.
- Reglas del repositorio de multiagentes: Construcción continua (no parar por etapa), verificador independiente sobre el diff completo antes de publicar, un commit por unidad, textos que abren con «En palabras simples», máximo 300.000 tokens de contexto. Se para solo ante una falla sin resolver tras 2 intentos o algo difícil de revertir.

## Cómo se publica
Rama de versión `sprint/vNN` → PR a `desarrollo` → CI verde → PR a `main` → CI verde → Pages. `VERSION` cambia en el cierre; `CACHE` de `sw.js` solo si cambian los archivos que guarda.

## Estado
| Versión | Contenido | Estado |
|---|---|---|
| v42 | Sprint 8 y HU-34 | aprobada, publicándose |
| v43 | Sprint 4 · animaciones (HU-70 a 77) | base `sprint/v43` lista; HU-71+74+31, HU-72+73, HU-75+76+77 en curso |
| v44 | Sprint 9 · día a día (HU-31, 32, 33) | en curso |
| v45 | Sprint 10 · asistente (HU-06c a 06f) | en curso, con respuestas simuladas |
| v46 | Sprint 11 · lecturas (HU-35 a 39) | en curso |
| v47 | Sprint 12 · casa (HU-40 a 43) | siguiente ola |
| v48 | Sprint 13 · estancamiento (HU-44 a 46) | siguiente ola |
| v49 | Sprint 14 · pulido (HU-47, 48, 59, 60, 61) | siguiente ola |
| v50 | Sprint 15 · backlog (HU-49 a 52) | siguiente ola |

Fuera de la máquina: HU-06g (consola y teléfono, lo hace el dueño) y HU-06h (intermediario; solo si se suma gente o se filtra una clave).

## Ramas de esta ola
`hu/71-serie`, `hu/72-progreso`, `hu/75-hojas`, `hu/33-nota`, `hu/06c-asistente`, `hu/s11-lecturas`. Todas salen de `sprint/v43`.

## Pendiente de arreglar (no olvidar)
- Una sesión partida en dos ratos (mañana y noche) guarda 240 minutos. Decidido: sumar solo los tramos con huecos de menos de 90 min. Va en la v43.
- Un texto en `rp_custom.X.steps`, `rp_rem.times` como objeto o `rp_session.log` con nulos rompe su pantalla: solo con copias alteradas. Va con HU-60.
- Toques lentos: doble en «Saltar ejercicio» o triple en «Continuar» pueden anotar «Molestia». Borrar una serie estando en la última cierra el ejercicio con una menos. Va con HU-60.
- «Fuerza est.» de la curva ignora series de más de 12 repeticiones; «Descan…» cortado en el riel; `fmtSet` dice «1 reps». Va con HU-61.
- Por decidir por el dueño: con un ejercicio en dos rutinas, ¿el peso propuesto sale solo de la misma rutina?

## Sin probar en ningún sitio
Llamada real a la API, teléfonos de verdad, iPhone, avisos con la app cerrada.
