"""textos53.py [estado]: RESUMEN y DISENO de la v53 en wt/v53. Repetible: rehace su bloque."""
import re,sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v53/";E=sys.argv[1] if len(sys.argv)>1 else "en revisión"
p=B+"RESUMEN-NOCHE.md";s=open(p,encoding="utf8").read()
s=re.sub(r"\| v53 · [^\n]*\n","",s);s=re.sub(r"## v53 en palabras simples\n.*?(?=## v52 en palabras simples)","",s,flags=re.S)
s=s.replace("| v52 · A tu ritmo |","| v53 · Se ve y se encuentra | "+E+" | La lista y el modo guiado con letra grande · «Agregar ejercicio» · Progreso → Músculos, en salud |\n| v52 · A tu ritmo |",1)
s=s.replace("Ajustes → Asistente con Claude","Ajustes → Entrenador con Claude")
t='''## v53 en palabras simples

**Qué cambia**

- **Con letra grande se ven los dibujos.** Antes desaparecían de la lista justo a quien más le sirven, y en el modo guiado la figura quedaba diminuta. Ahora están, y la figura puede ser hasta el doble de alta.
- **Los pasos, a la vista.** En un ejercicio sin dibujo se leen enteros antes de empezar, sin puntos suspensivos, y si tiene video, el botón está ahí mismo.
- **El buscador entiende.** «Remo mancuerna», «caminar» o «sentarse y pararse de la silla» encuentran su ejercicio. Si no hay uno igual, te enseña los parecidos, y antes de crear uno repetido te pregunta si es ese. Con tu clave, también puedes pedírselo al entrenador desde ahí.
- **«Pide el mismo aparato» solo cuando es verdad.** Dominada asistida y jalón, o prensa y hack, son máquinas distintas: si una está ocupada, la otra sale de primera.
- **La rutina empieza por lo importante:** lo que pediste o el básico más pesado. Las rutinas de la app no cambian de orden; en una tuya puede salir la oferta «Orden recomendado», y nada se mueve solo.
- **En salud, cumplir el plan es cumplir.** Antes, haciendo todo lo de Casa, Progreso decía «no llega al objetivo». Las metas de salud ahora son las que esas rutinas dan, y quien quiera más tiene cómo agregarlo. En «ganar músculo» las metas no cambian.
- **Un solo nombre:** «Entrenador» en toda la app. No se quitó ninguna ayuda.
- «Bisagra de cadera de pie», que va sin peso, ya no enseña a alguien con una barra cargada: muestra sus pasos.
- La pantalla de fin habla más claro: «Tu mejor marca», «Aguantaste 4 veces, 3 hasta el final».

**Tus datos** no cambian de forma.

**Sin comprobar:** un teléfono de verdad y el entrenador con una clave de verdad. En un iPhone con iOS 15 o anterior, el modo guiado con letra grande queda como estaba.

'''
a="## v52 en palabras simples";assert s.count(a)==1;s=s.replace(a,t+a);open(p,"w",encoding="utf8").write(s)
p=B+"DISENO.md";s=open(p,encoding="utf8").read()
s=re.sub(r"### Publicar v53\n.*?(?=### Publicar v52)","",s,flags=re.S);a="### Publicar v52\n";assert s.count(a)==1
s=s.replace(a,"### Publicar v53\n\n`VERSION` pasa a «v53 · se ve y se encuentra», el código a `app-v53.js` y **`CACHE` sube a `mi-rutina-v41`**. Ninguna clave nueva:\nlas copias de antes y las de ahora son iguales.\n\n"+a)
open(p,"w",encoding="utf8").write(s)
