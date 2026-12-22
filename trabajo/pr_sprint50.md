Reúne el Sprint 19: conversar con el entrenador (HU-89), que cree ejercicios, rutinas y semanas (HU-90), contarle lo que se hizo (HU-91), que cambie los ajustes (HU-92) y el criterio de experto con su banco de casos (HU-93). Lo que falta de la optimización (HU-94) va en la v51.

- `entrenador.js` es nuevo: se carga al abrir el entrenador y se guarda para usarlo sin conexión. `CACHE` pasa a `mi-rutina-v38`.
- Nada se escribe sin pasar por una tarjeta con el antes y el después; todo se deshace. La IA no puede tocar la clave, el gasto, el tope ni el permiso.
- La app valida cada propuesta (tiempo, aparatos, ejercicios que no se hacen, molestias, series por músculo) y la devuelve con el motivo si no cumple.
- Con dolor no propone nada que cargue la zona. Las señales de alarma las contesta la app, sin llamar a la API.
- Los datos no cambian de forma. El permiso del asistente se pide otra vez, porque ahora envía más.
- Incluye los dos fallos que dejó anotados la revisión de la v49 (dos pestañas y «Deshacer» con series), con sus pruebas.

@@SUITE@@

@@REVISION@@

Sin comprobar: la API con una clave de verdad, el costo real, un teléfono de verdad, iPhone/Safari y un lector de pantalla.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA
