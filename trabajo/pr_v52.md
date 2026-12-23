## En palabras simples

- **Pasar un entreno a otro día, solo esa vez** (HU-96): desde Inicio, el Calendario o el entrenador. Si el otro día ya tenía uno, se cambian. La semana de siempre, la racha y la meta no se mueven.
- **El entrenador arregla rutinas enteras** (HU-96): nombre, orden, dejarla como venía, borrar las propias, con cuáles se turna un ejercicio, editar o borrar los propios, descartar la sesión a medias. Con tarjeta de antes y después, y «Deshacer».
- **Progreso distingue** entre que falten sesiones y que el plan no llegue a la meta, y deja completarlo desde ahí (HU-97). Con una molestia anotada en ese músculo no propone sumarle, tampoco en «Tu punto débil».
- **La duración cuenta** las series de aproximación y el cambio de aparato (HU-97): Empuje 62 → 70 min, Tirón 64 → 73, Pierna 68 → 76. Es un supuesto, no una medida.
- **Un ejercicio de la biblioteca no se agrega dos veces** por tener su nombre de antes.

## Por dentro

- **`tests/publicado.py`**, en cada PR: falla si cambia un archivo que los teléfonos ya guardaron sin cambiar de nombre o de caja. Sin esto, un arreglo en `app-v51.js` no llegaba nunca a quien ya tenía la v51.
- **Si el código tarda más de 15 s,** la página lo dice, y si llega, el aviso se va. «Reintentar» pide antes el archivo sin la caché del navegador.
- **Prueba nueva con el SDK de verdad** y respuestas por trozos: la charla con el entrenador solo crece y una respuesta cortada no se aplica. Máximo por respuesta: de 12.000 a 20.000 tokens.

## Datos

Entra `rp_semana` (los días movidos), en la copia de seguridad y en la validación al importar. Las copias anteriores entran igual. `CACHE` pasa a `mi-rutina-v40`.

## Verificación

@@SUITE@@

@@REVISION@@

Sin comprobar: el entrenador con una clave real, un teléfono de verdad y Safari.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA
