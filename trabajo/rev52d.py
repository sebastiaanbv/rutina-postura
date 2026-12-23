import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v52/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:100]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
if sys.argv[1]=="p":
    cam("tests/pruebas_entrenador.js",[
    ('''app.ev("entS").duele=null;app.w.rutinaOriginal(K);''','''app.ev("entS").duele=null;app.w.rutinaOriginal(K);
      /* ni con osteoporosis si trae lo que dobla la espalda */
      const P="gym_pierna",dobla=app.w.effList(P).find(i=>app.w.entDobla(i));expect(typeof dobla).toBe("string");app.w.quitaDeRutina(P,dobla);expect(app.ev("ENT_TIPOS").cambiar_rutina.v(R("original",P)).e).toBe(undefined);
      app.ev("entS").hueso=true;expect(mal(app,R("original",P))).toContain("con osteoporosis no");app.ev("entS").hueso=false;app.w.rutinaOriginal(P);'''),
    ('''    test("alternativas de un puesto: la lista entera''','''    test("no sube series donde hay una molestia anotada, aunque fuera con otro ejercicio de esa zona; bajar sí, y pasado un mes también subir",async app=>{
      const T=limpio(),con=async p=>listo(app,()=>{const D=T();D.rp_pain=p;return D;}),d=(id,n)=>({tipo:"dosis",rutina:K,ejercicio_id:id,series:app.w.dose(K,id,true).sets+n,descanso_s:null}),L="elevaciones_laterales",ok=c=>app.ev("ENT_TIPOS").dosis.v(c).e;
      await con({});expect(ok(d(L,1))).toBe(undefined);
      for(const p of [{[L]:[F.fecha(3)]},{encogimientos_db:[F.fecha(3)]}]){await con(p);expect(ok(d(L,1))).toContain("molestia anotada");expect(ok(d(L,-1))).toBe(undefined);}
      await con({[L]:[F.fecha(40)]});expect(ok(d(L,1))).toBe(undefined);});

    test("alternativas de un puesto: la lista entera'''),
    ])
    cam("tests/pruebas_plan.js",[
    ('''        /* si lo que toca es postura, haberla hecho sí cuenta */''','''        /* ni calla el recordatorio de la tarde */
        const rec=(v,k,m)=>{pon(app,D([GE,null,v,null,GP,null,"rest"],[ses(k,14,10,"06:00")],rem(m)));return app.w.remText(dia(14));};
        expect([rec(GT,PO,"plan"),rec(GT,GT,"plan"),rec(PO,PO,"plan"),rec(GT,PO,"diario")]).toEqual([toca(app,GT),null,null,toca(app,GT)]);expect(rec(GT,GT,"diario")).toContain("Hoy ya hiciste");
        /* si lo que toca es postura, haberla hecho sí cuenta */'''),
    ('''        /* si nada la adelanta, lo de siempre */''','''        /* si se cambia con otra, tambien dice la que llega a hoy */
        pon(app,D([NG,null,NG,null,GP,null,null],[ses(GP,11)]));app.w.pideDia(dia(12));app.w.pasaA(dia(16));await cierra(app);expect(app.texto("#toast")).toContain("; hoy, Pierna");
        /* si nada la adelanta, lo de siempre */'''),
    ])
    s=open(B+"tests/pruebas_asistente.js",encoding="utf8").read();a='''const D=app.w.iaRevDatos(),x=D.filas.find(y=>app.w.iaRevVale({k:y.k,id:y.id,de:y.sets,a:y.sets+1},D));''';assert s.count(a)==1
    i=s.rfind("\n    test(",0,s.index(a))
    s=s[:i]+'''
    test("la revisión de la semana no sube series donde hay una molestia anotada, tampoco si fue con otro ejercicio de esa zona",app=>{
      const Z=app.ev("ZONAS"),D0=conIA(F.dueno),mal=[],sube=D=>D.filas.filter(y=>app.w.iaRevVale({k:y.k,id:y.id,de:y.sets,a:y.sets+1},D)).map(y=>y.id);
      const con=p=>{app.sembrar(()=>{const d=typeof D0==="function"?D0():JSON.parse(JSON.stringify(D0));d.rp_pain=p;return d;});return app.w.iaRevDatos();};
      const base=con({});expect(sube(base).length).toBeGreaterThan(1);
      base.filas.map(y=>y.id).filter((x,i,l)=>l.indexOf(x)===i).forEach(id=>sube(con({[id]:[F.fecha(2)]})).forEach(x=>{if(x===id||Z[id].p.some(z=>Z[x].p.concat(Z[x].s||[]).indexOf(z)>=0))mal.push(id+" → "+x);}));
      expect(mal).toEqual([]);app.reiniciarMemoria();});
'''+s[i:]
    open(B+"tests/pruebas_asistente.js","w",encoding="utf8").write(s)
else:
    cam("index.html",[
    ("est:est.indexOf(id)>=0,dolor:molestiasDe(id)>0,","est:est.indexOf(id)>=0,dolor:!sinDolor(id),"),
    ("s=hoy&&loadSess(),min=k=>estMinutes(k,hoy?undefined:null)+\" min\";","s=hoy&&loadSess(),min=k=>estMinutes(k,hoy?undefined:null)+\" min\",\n    /* la postura de la mañana no calla la fuerza de la tarde */\n    lista=hechas.length&&(!esFuerza(v)||hechas.some(x=>esFuerza(x.key)));"),
    ("  if(plan&&(hechas.length||!ROUTINES[v]))return null;","  if(plan&&(lista||!ROUTINES[v]))return null;"),
    ('  if(hechas.length)return "Hoy ya hiciste "+hechas[0].name;','  if(lista)return "Hoy ya hiciste "+hechas[0].name;'),
    ('''"; "+paraDia(g):mayus(paraDia(g)))+", "+esc(q);});}''','''"; "+paraDia(g):mayus(paraDia(g)))+", "+esc(q)+(hay?"; "+paraDia(f)+", "+esc(nomEn(f)):"");});}'''),
    ])
    cam("entrenador.js",[
    ('''      if(s>d.sets&&entVeto(id,k))return entE(entVeto(id,k));if(r!=null''','''      if(s>d.sets&&entVeto(id,k))return entE(entVeto(id,k));
      if(s>d.sets&&!sinDolor(id))return entE("hay una molestia anotada en lo que trabaja "+entNom(id)+": no se le suma hasta que mejore. Si ya pasó, lo sube a mano en la rutina");
      if(r!=null'''),
    ('''      return {t:({nombre:"Nombre de la rutina"''','''      const hu=q==="original"&&entS&&entS.hueso?en.filter(entDobla):[];
      if(hu.length)return entE("como venía trae "+crLista(hu.map(entNom))+", que dobla o gira la espalda, o salta: con osteoporosis no");
      return {t:({nombre:"Nombre de la rutina"'''),
    ])
