import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v52/"
if sys.argv[1]=="p":
    p=B+"tests/pruebas_lecturas.js";s=open(p,encoding="utf8").read()
    i=s.index('con({});expect(app.w.queSumar("cuadriceps").id).toBe("hack_squat");');i=s.rfind("\n    test(",0,i)
    s=s[:i]+'''
    test("la misma pantalla no se contradice: si un músculo dice «con molestia», nada que lo trabaje de frente ofrece otra serie",app=>{
      const Z=app.ev("ZONAS"),sin=id=>app.ev("sinDolor")(id),con=(id,n)=>limpio(app,()=>{const D=F.dueno();D.rp_pain=id?{[id]:[F.fecha(n)]}:{};return D;}),
        T=app.ev("GYMKEYS").reduce((a,k)=>a.concat(app.w.effList(k)),[]).filter((x,i,l)=>Z[x]&&l.indexOf(x)===i),mal=[];
      /* el press de hombro carga el hombro lateral de paso: las elevaciones, que lo trabajan de frente, esperan */
      con("press_hombro_db",1);expect([sin("elevaciones_laterales"),sin("elevacion_pantorrilla")]).toEqual([false,true]);
      con("press_hombro_db",40);expect(sin("elevaciones_laterales")).toBe(true);
      con();expect(T.filter(x=>!sin(x))).toEqual([]);
      T.forEach(d=>{con(d,1);T.forEach(x=>{if(sin(x)&&Z[x].p.some(m=>app.ev("dueleEn")(m,[d])))mal.push(d+" → "+x);});});
      expect(mal).toEqual([]);});
'''+s[i:]
    open(p,"w",encoding="utf8").write(s)
else:
    p=B+"index.html";s=open(p,encoding="utf8").read()
    a="const sinDolor=id=>!molestiasDe(id)&&!cargaDolida(zonasEj(id));";assert s.count(a)==1
    s=s.replace(a,"/* ni lo que trabaja de frente un musculo que lo que duele carga de paso: Progreso dice «con molestia» en los dos */\nconst sinDolor=id=>!molestiasDe(id)&&!cargaDolida(zonasEj(id))&&!((ZONAS[id]||{}).p||[]).some(m=>dueleEn(m,dolidos()));")
    open(p,"w",encoding="utf8").write(s)
