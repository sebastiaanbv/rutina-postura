import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v55/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
if sys.argv[1]=="p":
    cam("tests/pruebas_agregar.js",[('''    test("42 nombres de gimnasio y de casa que no están en el catálogo''','''    /* los encontro el revisor de la v54, con nombres que no eran los de las pruebas */
    test("nombres corrientes que salían con el músculo, el aparato o el dibujo de otro",async app=>{
      limpio(app,masa());await app.w.bibCarga();const W=app.w,d=t=>{const x=W.deduceEj(t,{});return [x.p[0]||"",x.eq,x.pat];};
      expect([d("Remo al cuello"),d("Remo al cuello con barra")]).toEqual([["delt_lateral","","aisla_hombro"],["delt_lateral","barra","aisla_hombro"]]);expect(d("Cuello con banda")).toEqual(["cuello","banda","cuello"]);
      /* la banda de caminar no es una liga */
      ["Banda caminadora","Banda sin fin","Banda trotadora"].forEach(t=>expect([t,d(t),W.mismoEj(t)]).toEqual([t,["","maquina","cardio"],"caminadora"]));expect(d("Curl con banda")[1]).toBe("banda");
      expect(d("Caminar en puntas")).toEqual(["gemelo","","gemelo"]);expect(d("Caminar rápido")[2]).toBe("cardio");
      expect([d("Rodilla al pecho acostada"),d("Rodillas al pecho colgado")]).toEqual([["lumbar","","estiramiento"],["core","","core"]]);
      /* un dibujo ajeno enseña mal: mejor ninguno */
      const f=t=>W.figuraPara({nombre:t});expect([f("Escaladores"),f("Mountain climbers"),f("Escaladora"),f("Máquina escaladora")]).toEqual(["mountain-climber","mountain-climber","stair-climber","stair-climber"]);
      expect([f("Aductores sentado"),W.mismoEj("Aductores sentado")]).not.toContain("butterfly-stretch");expect(f("Estirar ingle")).toBe("butterfly-stretch");
      expect([f("Flexión de rodillas"),f("Flexión de piernas"),f("Flexiones de rodillas")]).toEqual([null,null,"knee-push-up"]);expect(W.deduceEj("Flexión de rodillas",{}).entre).toEqual(["isquios","cuadriceps"]);
      app.reiniciarMemoria();});
    test("42 nombres de gimnasio y de casa que no están en el catálogo''')])
else:
    cam("biblioteca.js",[('["(en |de )?puntillas","talon"],','["(en |de )?puntillas","talon"],["banda (caminadora|sin fin|trotadora)","caminadora"],["escaladore?s?|mountain climbers?","trepador"],'),
     ('mariposa en el piso|aductores sentado|estirar ingle','mariposa en el piso|aductores sentado en el piso|estirar ingle'),
     ('"aductores_maquina","aducción en máquina|','"aductores_maquina","aductores sentado|aducción en máquina|'),
     ('''  if(q.every(w=>BIB_MUS.has(w)''','''  /* doblar la rodilla puede ser un curl o una sentadilla; las «flexiones de rodillas» si son una */
  if(/^flexion de (la |las )?(rodilla|pierna)s?\\b/.test(bibLlano(d.nombre).trim()))return null;
  if(q.every(w=>BIB_MUS.has(w)'''),
     ('''const BIB_DICE=[
''','''const BIB_DICE=[
  [/\\bbanda (caminadora|sin fin|trotadora)\\b/,":cardio"],[/\\brodillas? al pecho\\b.*\\b(acostad|boca arriba|tumbad)/,"lumbar:estiramiento"],
'''),
     ('[/\\bcuello\\b|cervical/,"cuello:cuello"]','[/\\bcuello\\b|cervical/,"cuello:cuello",/\\bremo\\b/]'),
     ('[/\\bremo\\b.*\\bmenton|\\bremo vertical/','[/\\bremo\\b.*\\b(menton|cuello)|\\bremo vertical/'),
     ('\\b(par|pon).*\\bpunt(as|illas)\\b','\\b(par|pon|camin|march).*\\bpunt(as|illas)\\b'),
     ('[/^flexion(es)? de (la |las )?piernas?\\b/','[/^flexion(es)? de (la |las )?piernas?\\b|^flexion de (la |las )?rodillas?\\b/'),
     ('const BIB_CON=[','const BIB_CON=[[/\\bbanda (caminadora|sin fin|trotadora)\\b/,"maquina"],'),
     ('/abdom|granjer|zancad|','/punt(as|illas)\\b|abdom|granjer|zancad|')])
