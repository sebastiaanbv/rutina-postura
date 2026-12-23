## En palabras simples

La app se ve igual y hace lo mismo, pero **abre un tercio más rápido**.

- El código sale de `index.html` a su propio archivo, `app-v51.js`: el teléfono lo guarda ya preparado en vez de leerlo entero cada vez.
- Si ese archivo no llega, la app lo dice y deja reintentar, en vez de quedarse en blanco.
- El nombre del archivo lleva la versión: nunca se mezclan una página y un código de versiones distintas.

| Con dos años de datos y el procesador 6 veces más lento | v47 | v50 | v51 |
|---|---|---|---|
| Abrir | 0,90 s | 0,86 s | 0,60 s |
| Entrar en Progreso | 0,53 s | 0,29 s | 0,23 s |
| Registrar una serie | 25 ms | 32 ms | 19 ms |
| Primera descarga | 2152 KB | 1697 KB | 1420 KB |

Medido en un computador, no en un teléfono.

## Datos

No cambian de forma. `CACHE` pasa a `mi-rutina-v39`.

## Verificación

- **Suite completa en GitHub, sobre d93dd70:** 2111 pruebas, 2110 bien, 0 fallan y 1 omitida en cada pasada (normal y con menos movimiento).

- **Revisión independiente:** aprobada, sin bloqueantes, sobre 8175296; d93dd70 solo cambia textos.
  - El código es idéntico al de la v50, byte a byte, quitando la versión y el aviso nuevo.
  - Actualizar desde la v48, la v49 y la v50 se probó con el service worker real, cortes de red y 35 corridas al azar. Desde la v49 y la v50, ninguna página mezclada ni en blanco, y ningún dato cambiado.
  - 16 mutantes, uno por cada prueba que lee el código fuente: los 16 hacen fallar su prueba.
- **Queda para la v52:** que la CI falle si se cambia el código ya publicado sin cambiarle el nombre (ese arreglo no llegaría a los teléfonos), y que «Reintentar» pida el archivo de nuevo aunque el navegador guarde el error.

Sin comprobar: un teléfono de verdad, iPhone/Safari y la caché real de GitHub Pages.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FFXe88qd9vuwzSLkc1rDQA
