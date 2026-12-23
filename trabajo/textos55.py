"""textos55.py [estado]: RESUMEN y DISENO de la v55 en wt/v55. Repetible: rehace su bloque."""
import re,sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v55/";E=sys.argv[1] if len(sys.argv)>1 else "en revisión"
p=B+"RESUMEN-NOCHE.md";s=open(p,encoding="utf8").read()
s=re.sub(r"\| v55 · [^\n]*\n","",s);s=re.sub(r"## v55 en palabras simples\n.*?(?=## v54 en palabras simples)","",s,flags=re.S)
a="| v54 · Con criterio |";assert s.count(a)==1
s=s.replace(a,"| v55 · Pulido | "+E+" | Inicio → «Poner tu semana» · «Dejar para después» en plena rutina · contarle al entrenador lo que hiciste |\n"+a,1)
t='''## v55 en palabras simples

**Qué cambia**

- **Tu semana se pone con una pregunta:** «¿Qué días entrenas?». Marcas los días y la app reparte las rutinas. Antes había que tocar día por día.
- **«Dejar para después» ya no manda el ejercicio al final:** vuelve después del siguiente, que es cuando la máquina suele quedar libre.
- **Cambiar algo en pleno descanso no borra el reloj.**
- **Si anotas una molestia, la app no te pide una repetición más** en ese ejercicio.
- **Un entreno a medias se dice como es:** cuánto hiciste, que no suma en la semana y cuántos ejercicios faltan para que cuente.
- **Si se lo cuentas al entrenador, cuenta igual que si lo marcas a mano,** y la tarjeta dice cómo queda tu semana antes de aplicar. Puedes decir «completo» o «solo una parte».
- **Dominadas asistidas:** anotas los kilos de ayuda. Menos ayuda es progreso, y la curva sube.
- **La revisión semanal con IA** ya no propone más series a quien no completa las que tiene.
- **Con la prensa ocupada** salen también la búlgara y las zancadas.
- **«Editar rutina» funciona en Postura y en Cuello y rostro.** Dejaba la pantalla vacía.
- **«22,5» vale igual que «22.5».** En un teléfono en inglés podía guardarse como 225.
- Nombres como «Remo al cuello» o «Banda caminadora» ya salen con su músculo y su aparato.

**Tus datos** entran igual. Los pesos guardados no se tocan: si alguno te quedó en 225 por la coma, corrígelo en Progreso → Ejercicios.

**Sin comprobar:** un teléfono de verdad y el entrenador con una clave de verdad.

'''
a="## v54 en palabras simples";assert s.count(a)==1;s=s.replace(a,t+a);open(p,"w",encoding="utf8").write(s)
p=B+"DISENO.md";s=open(p,encoding="utf8").read()
s=re.sub(r"### Publicar v55\n.*?(?=### Publicar v54)","",s,flags=re.S);a="### Publicar v54\n";assert s.count(a)==1
s=s.replace(a,"### Publicar v55\n\n`VERSION` pasa a «v55 · pulido», el código a `app-v55.js` y **`CACHE` sube a `mi-rutina-v43`**. Ninguna clave nueva, y dos\ncampos: `a`, los kilos de ayuda, en las series de `rp_logs` y en `rp_reset` (HU-104), y `completa`, en las entradas de\n`rp_history` (HU-106). Una copia de antes entra igual; una de ahora abierta en la v54 no da error y conserva los dos.\n\n"+a)
open(p,"w",encoding="utf8").write(s)
