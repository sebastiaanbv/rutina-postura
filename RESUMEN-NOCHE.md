# Resumen de la noche · Mi Rutina

_Se actualiza al cerrar cada unidad. Lo más reciente va primero._

## Estado

| Unidad | Estado | Dónde se ve |
|---|---|---|
| v38 · Asistente por voz y Experiencia de uso | publicada | Rutina → «Dictar series» · Ajustes → Asistente · Inicio · Progreso · modo guiado |
| v37 · Progresión inteligente | publicada | La propuesta de peso y repeticiones de cada ejercicio |

## v38 en palabras simples

**Qué cambia**

- **Dictar series.** En una rutina, «Dictar series»: se habla o se escribe lo hecho, la app muestra lo que entendió, se corrige si hace falta y solo entonces se guarda. Queda igual que lo registrado a mano. Necesita una clave propia de la API de Claude, que vive solo en ese teléfono.
- **Inicio.** «Empezar» lleva al primer ejercicio en un toque. «Otra rutina hoy» cambia solo el día, no la semana.
- **Modo guiado.** «Continuar» va a lo que falta, la flecha corrige la serie en vez de añadir otra y hay un solo final.
- **Progreso.** Con objetivo salud empieza por la semana (sesiones y minutos); con objetivo masa, por la fuerza.
- **Ajustes.** Empiezan por el entrenamiento y terminan, aparte, con el borrado. La copia dice cuántos entrenos entran y cuántos se borran antes de restaurarla.

**Por qué:** la app ya guardaba bien los datos; faltaba que registrarlos y encontrarlos costara menos.

**Cómo se comprobó:** cada historia trae sus pruebas, que corren de dos formas distintas (con el reloj simulado y en tiempo real), y una auditoría independiente la revisa antes de unirla. Las auditorías rechazaron la v37, el asistente, Progreso y el guiado en su primera ronda; todo lo que marcaron como grave se corrigió antes de publicar.

**Qué no se pudo comprobar:** una llamada real a Claude, porque aquí no hay clave. La petición se revisó contra la documentación y contra un servidor de mentira.

## v37 en palabras simples

- La propuesta depende del objetivo, de cuántas repeticiones quedaban y de si se vuelve de un parón.
- Sin peso, la app habla de repeticiones, no de kilos.
- Con mala señal o con el servidor caído, abre con la copia guardada.
- «Estancado» ya no señala lo que la propia app pidió mantener.
