import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v55/"
def cam(p,a,b):
    s=open(B+p,encoding="utf8").read();assert s.count(a)==1,(p,s.count(a),a[:80]);open(B+p,"w",encoding="utf8").write(s.replace(a,b))
if sys.argv[1]=="p":
    cam("tests/pruebas_entrenador.js",'''    test("si falta el peso de verdad, el modelo recibe que lo pregunte;''','''    /* salia «No cupo en el teléfono»: no habia nada nuevo que guardar */
    test("«ya terminé», con lo de hoy ya guardado: el modelo recibe que ya está, y no que no cabe",async app=>{
      const f=await listo(app),k="gym_tiron",id="jalon_pecho",p=l=>propon([{tipo:"series_hoy",rutina:k,ejercicios:[{ejercicio_id:id,series:l}],terminar:true,minutos:null}]);
      app.w.markCheck(k,id,true);expect(!!app.w.finishSession(k,"sheet")).toBe(true);const h=app.leer("rp_history").length,antes=rp();
      await di(app,"ya terminé, hice jalón",p([]),dice("Ya lo tenías guardado."));
      expect(res(f,1)).toMatch(/ya está guardado/);expect(res(f,1)).not.toMatch(/No cupo/);expect(app.leer("rp_history").length).toBe(h);expect(cambio(antes)).toEqual([]);
      /* con series nuevas, o con otro ejercicio, si se guarda */
      await di(app,"hice 2 de 10 más con 40",p(veces(2,s(40,10))));await aplica(app);expect(app.leer("rp_history").length).toBe(h+1);});

    test("si falta el peso de verdad, el modelo recibe que lo pregunte;''')
else:
    cam("entrenador.js",'''      const log=entVieja()?{}:sessLog(k),n=x.l.filter(''','''      const ya=loggedOn(today(),k);
      if(c.terminar&&!(sessActive(k)&&sessStats(k).exDone)&&x.l.every(y=>!y.l.length&&ya[y.id]))return entE("lo de hoy de "+k+" ya está guardado, con "+x.l.map(y=>entNom(y.id)).join(", ")+": no hay nada nuevo. Díselo; si hizo más series, pregúntale cuántas");
      const log=entVieja()?{}:sessLog(k),n=x.l.filter(''')
