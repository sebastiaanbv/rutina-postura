B="/tmp/claude-0/s/413735087507/scratchpad/wt/v55/"
def cam(p,a,b):
    s=open(B+p,encoding="utf8").read();assert s.count(a)==1,(p,s.count(a),a[:80]);open(B+p,"w",encoding="utf8").write(s.replace(a,b))
cam("app-v54.js",'" Sesión adaptada, solo por hoy."','" Entreno adaptado, solo por hoy."')
cam("tests/pruebas_pesos.js",'''    test("«Más» dice de dónde salen, y «Volver a las sugeridas»''','''    test("cambiar a uno que duele a media rutina no le pasa las series que se subieron hoy; a uno que no, sí",app=>{
      for(const [mol,n] of [[null,6],[PD,3]]){
        siembra(app,{rp_pain:mol?{[mol]:[F.fecha(2)]}:{},rp_session:ses(E,{dosis:{series:{[PB]:6}}})});app.w.openRoutine(E);
        expect(app.w.doseHoy(E,PB).sets).toBe(6);expect(app.w.cambiaEj(E,PB,PD,true)).toBe(true);
        expect([mol,app.w.doseHoy(E,PD).sets]).toEqual([mol,n]);}
      app.reiniciarMemoria();});
    test("«Más» dice de dónde salen, y «Volver a las sugeridas»''')
cam("tests/pruebas_progreso.js",'''    test("plurales en singular: 1 récord, 1 punto,''','''    test("dos récords del mismo ejercicio el mismo día: cuenta el último, que es la marca de ahora",app=>{
      const p=(id,n,date)=>({id,n,date:date||"2026-12-01"});
      expect(app.ev("porEjercicio")([p("a",1),p("a",3),p("a",2),p("b",4)]).map(x=>[x.id,x.n])).toEqual([["a",3],["b",4]]);});
    test("plurales en singular: 1 récord, 1 punto,''')
cam("tests/pruebas_agregar.js",'''escribe(app,"cx_kg","4");escribe(app,"cx_name","Remo raro");expect(app.$("#cx_load").checked).toBe(true);''','''escribe(app,"cx_kg","4");escribe(app,"cx_name","Remo raro");expect(app.$("#cx_load").checked).toBe(true);
      /* con los kilos puestos, un nombre que no suele llevar peso no los quita */
      await form(app,CASA);escribe(app,"cx_name","Remo raro del profe");app.$("#cx_kg").value="4";escribe(app,"cx_name","Plancha rara");expect([app.$("#cx_load").checked,app.$("#cx_kg").value]).toEqual([true,"4"]);''')
