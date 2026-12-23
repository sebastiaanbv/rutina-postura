import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v54/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:100]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
if sys.argv[1]=="p":
    cam("tests/pruebas_lecturas.js",[('''    test("si el plan da menos, lo dice la fila una vez y ofrece completarlo; ni párrafo debajo ni «no llega»",app=>{''',
'''    test("la revisión de la semana mide igual que Progreso: donde da la meta por cumplida, no deja sumar",app=>{
      const W=app.w,vale=()=>{const D=W.iaRevDatos();return {D:D,l:D.filas.filter(y=>W.iaRevVale({k:y.k,id:y.id,de:y.sets,a:y.sets+1},D)).map(y=>y.id)};};
      /* la semana de hoy sin empezar o a medias, tras cuatro enteras */
      [[1,2,3,4],[0,1,2,3,4]].forEach(ns=>{semana(app,DCASA(),ns);const r=vale();expect(r.D.filas.length).toBeGreaterThan(5);
        GRANDES.forEach(m=>expect([m,r.D.media(m)>=4]).toEqual([m,true]));expect(r.l).toEqual([]);});
      /* y donde de verdad falta, si */
      semana(app,DFLOJA(),[1,2,3,4]);expect(vale().l.length).toBeGreaterThan(0);});

    test("si el plan da menos, lo dice la fila una vez y ofrece completarlo; ni párrafo debajo ni «no llega»",app=>{''')])
    cam("tests/pruebas_agregar.js",[('"jalar la banda":"banded-lat-pulldown"};','''"jalar la banda":"banded-lat-pulldown",
      "cinta":"caminadora","correr en la cinta":"running","puntillas":"elevacion_talones_pie","pararse de puntillas":"elevacion_talones_pie","agacharse":"sentadilla_aire","leg press":"prensa_inclinada"};'''),
      ('''      /* una palabra que existe no se corrige: «prensa» no es «press» */''','''      /* «leg press» es la prensa, y no cuenta como «press»: antes salia sola en «press inclinado maquina» */
      busca(app,"press inclinado maquina");expect(app.texto("#addList")).toContain("¿Es este?");const pi=salen(app);expect(pi.length).toBeGreaterThan(2);expect(pi.slice(0,3)).not.toContain("prensa_inclinada");
      /* lo que se pega entero no cuelga el telefono */
      expect(app.$("#addq").maxLength).toBe(80);
      /* una palabra que existe no se corrige: «prensa» no es «press» */''')])
else:
    cam("app-v53.js",[("return {dias:dias,meta:meta,ult:ult,media:m=>(tot[m]||0)*7/utiles,filas:filas,",
'''/* en salud, la semana a medias no resta, como en Progreso: si no, uno daba la meta por cumplida y el otro pedia sumar */
  const sal=goalPref()==="salud"?musculosEn(0,logs):null;
  return {dias:dias,meta:meta,ult:ult,media:m=>Math.max((tot[m]||0)*7/utiles,sal?sal(m).avg:0),filas:filas,'''),
      ('<input id="addq" class="addsearch" type="search" placeholder','<input id="addq" class="addsearch" type="search" maxlength="80" placeholder'),
      ('<input id="altq" class="addsearch" type="search" placeholder','<input id="altq" class="addsearch" type="search" maxlength="80" placeholder')])
    cam("biblioteca.js",[('const fr=[["maquina de remo|rowing","remoergometro"],','const fr=[["maquina de remo|rowing","remoergometro"],["(en |de )?puntillas","talon"],'),
      ('"sentadilla squat cuclilla"','"sentadilla squat cuclilla agacharse agachar"'),('"caminadora trotadora treadmill"','"caminadora trotadora treadmill cinta"'),
      ('"plancha plank"','"plancha plank","prensa legpress"'),
      ('''function bibPal(t,crudo){let x=bibLlano(t);if(!crudo)''','''function bibPal(t,crudo){let x=bibLlano(t).replace(/\\bleg[ -]press\\b/g,"legpress");if(!crudo)''')])
