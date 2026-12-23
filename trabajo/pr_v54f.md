## En palabras simples

- **Si la máquina está ocupada, el reemplazo conserva tus series** (HU-101). Tres series de prensa pasaban a dos de copa con 10 kg.
- **Sin historial, el peso se elige** (HU-101): la app dice «Elige» y recuerda lo que mueves en el ejercicio que reemplaza, sin convertir kilos de una máquina a otra. En lugar de la prensa sale primero lo que carga parecido.
- **Crear un ejercicio pide solo el nombre** (HU-102). De ahí salen músculo, aparato, series y descanso; si no lo aclara, pregunta el músculo. A los de antes sin músculo les ofrece completarlo al editarlos.
- **Activar el entrenador son tres pasos** con enlaces, y el costo se dice por conversación (HU-102).
- **«Tu semana» marca los días hechos**, y con letra grande dice qué rutina es cada una (HU-103).
- **Primero completar el plan, después sumar** (HU-103), en el punto débil de Progreso. Los récords cuentan ejercicios que mejoraron, y cada cuenta dice cuántos entrenos quedaron a medias.
- Lo que se hace con una sola mancuerna, disco o pesa rusa ya no dice «por mancuerna».
- El buscador entiende «cinta», «puntillas», «agacharse» y «leg press»; el entrenador, «57 y medio».

## Por dentro

- `seriesPuesto` calcula las series del relevo al leer; no se guarda nada, y volver al principal deja todo igual.
- `deduceEj`, en `biblioteca.js`: 62 nombres de prueba que no están en el catálogo, 20 de ellos que no se deben deducir.
- `iaRevDatos` mide la semana en salud como Progreso (lo que dejó señalado la revisión de la v53).

## Datos

Ninguna clave nueva. `CACHE` pasa a `mi-rutina-v42` y el código a `app-v54.js`.

## Verificación

Suite completa en GitHub sobre 90cb0d4: 2252 pruebas, 2251 bien, 0 fallos y 1 omitida, en las dos pasadas. El commit que sigue solo cambia textos de `RESUMEN-NOCHE.md`.

Revisión independiente sobre 90cb0d4: APROBADO, sin bloqueantes; 30 mutantes, 25 cazados. Lo que dejó señalado y no bloquea (algunos nombres que se deducen mal, la revisión semanal con IA y cuatro huecos de pruebas) va en la v55.

Sin comprobar: el entrenador con una clave real, el costo contra una factura, un teléfono de verdad y Safari.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA
