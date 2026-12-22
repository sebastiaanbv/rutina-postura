/* HU-86 y HU-87: rutinas propias, cada ejercicio en su sitio y varios ejercicios
   para el mismo puesto. Lo primero que se prueba es que sin rp_rutinas nada
   cambia: las listas de todas las rutinas, con todo lo que las mueve (cambios,
   agregados, excluidos y la sesion de hoy), son las de v47
   (referencia_rutinas_v47.js). */
(function(){
  const F=Fixtures,HOY=F.fecha(0),AYER=F.fecha(1),E="gym_empuje",T="gym_tiron",P="gym_pierna",A="salud_fuerza_a",B="salud_fuerza_b",Q="salud_equilibrio";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,D)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;app.sembrar(d);app.w.mergeCustom();return d;};

  /* ---------- sin rp_rutinas, las listas de v47 ---------- */
  const ser=(...n)=>n.map((r,i)=>({w:10,reps:r,t:1e12+i}));
  const ses=(k,o)=>Object.assign({v:1,key:k,date:HOY,startedAt:Date.now()-6e5,lastAt:Date.now(),stepi:0,src:"guided",log:{}},o);
  const ex=(...l)=>Object.fromEntries(l.map(id=>[id,{date:AYER,motivo:"gusto"}]));
  const PROPIOS={u_prop1:{name:"Remo en T",type:"reps",sets:3,reps:10,rest:90,load:true,zona:"espalda",eq:"barra"},
    u_borrado:{name:"Fuera",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"pecho",del:true}};
  /* a mano: cada mecanismo que mueve una lista, solo y mezclado */
  const ESTADOS={
    "sin nada":{},
    "agregados de catálogo, propio y opcional":{rp_custom:PROPIOS,rp_extras:{[E]:["reverse_fly","dead_bug"],[T]:["u_prop1","curl_concentrado"],[A]:["pec_puerta"],postura_completa:["trapecio_superior"]}},
    "agregado que ya es un original cambiado":{rp_extras:{[E]:["cruce_poleas","press_frances"]},rp_swaps:{[E]:{cruce_poleas:"aperturas_db"}}},
    "cambios para siempre, uno a un propio borrado":{rp_custom:PROPIOS,rp_swaps:{[E]:{press_banca_db:"flexiones",fondos_paralelas:"u_borrado"},[T]:{remo_maquina:"u_prop1"},[B]:{remo_banda:"remo_inclinado"}}},
    "un cambio que ya está en otro puesto":{rp_swaps:{[T]:{jalon_pecho:"remo_maquina",remo_maquina:"remo_polea"},[P]:{hack_squat:"prensa_inclinada"}}},
    "un agregado cambiado":{rp_extras:{[T]:["curl_concentrado"]},rp_swaps:{[T]:{curl_concentrado:"curl_biceps_db"}}},
    "excluidos con y sin alternativa":{rp_excluidos:ex("remo_maquina","press_banca_db","remo_db","extension_cuadriceps","dead_bug"),rp_prefs:{evitar:["bird_dog"]}},
    "excluido el del cambio y el agregado":{rp_excluidos:ex("aperturas_db","reverse_fly"),rp_extras:{[E]:["reverse_fly"]},rp_swaps:{[E]:{cruce_poleas:"aperturas_db"}}},
    "hoy, uno por otro con series hechas":{rp_session:ses(T,{swapHoy:{jalon_pecho:"remo_invertido"},cambiados:{jalon_pecho:"jalon_pecho"},log:{jalon_pecho:ser(10,9),caminadora:ser(1)}})},
    "hoy, lo dejado para el final":{rp_session:ses(E,{order:["caminadora","circulos_brazos","wall_angels","rotacion_externa_db","flexiones_inclinadas","fondos_paralelas","cruce_poleas","press_hombro_db","elevaciones_laterales","extension_triceps_sobrecabeza_polea","extension_triceps_polea","remo_maquina","elevacion_pantorrilla","press_banca_db"]})},
    "hoy, recortada":{rp_extras:{[P]:["sentadilla_bulgara"]},rp_session:ses(P,{recorte:{min:30,quitar:["elevaciones_laterales","pec_deck_inverso","curl_femoral","sentadilla_bulgara"],series:{hack_squat:3},cardioMin:3},log:{curl_femoral:ser(12)}})},
    "hoy, adaptada":{rp_session:ses(B,{adapt:{quitar:{remo_db:1,bird_dog:1},series:{remo_banda:1}},log:{bird_dog:ser(8)}})},
    "hoy, excluido con series y visto de otro":{rp_excluidos:{remo_maquina:{date:HOY,motivo:"gusto"},curl_barra:{date:HOY,motivo:"gusto"},press_frances:{date:HOY,motivo:"gusto"}},
      rp_session:ses(T,{log:{remo_maquina:ser(10,10),press_frances:ser(8)}}),rp_checks:{[HOY]:{[T]:{caminadora:true,curl_barra:true}}}},
    "todo a la vez":{rp_custom:PROPIOS,rp_extras:{[T]:["u_prop1","curl_concentrado","press_frances"],[E]:["reverse_fly"]},rp_swaps:{[T]:{curl_barra:"curl_biceps_db",remo_maquina:"remo_polea"}},
      rp_excluidos:ex("remo_polea","pec_deck"),rp_doses:{[T]:{jalon_pecho:{sets:5}}},
      rp_session:ses(T,{swapHoy:{curl_barra:"curl_barra"},log:{jalon_pecho:ser(8),curl_biceps_db:ser(12)},cambiados:{curl_biceps_db:"curl_barra"},order:["jalon_pecho","pullover_polea","u_prop1","remo_invertido"]})}};
  /* y al azar, siempre los mismos: cientos de mezclas que nadie escribiria a mano */
  function azar(app,n){let s=n*7919+17;const r=m=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/2147483648*m);},de=l=>l[r(l.length)],
      R=app.ev("Object.keys(ROUTINES)"),X=app.ev("Object.keys(EX).filter(id=>!EX[id].custom)"),l=k=>app.ev("ROUTINES")[k].list,D={rp_extras:{},rp_swaps:{},rp_excluidos:{},rp_custom:PROPIOS};
    R.forEach(k=>{if(!r(2))D.rp_extras[k]=Array.from({length:1+r(3)},()=>de(X.concat("u_prop1","u_borrado",l(k)))).filter((x,i,a)=>a.indexOf(x)===i);
      for(let i=r(4);i>0;i--)(D.rp_swaps[k]=D.rp_swaps[k]||{})[de(l(k).concat(D.rp_extras[k]||[]))]=de(X.concat("u_prop1","u_borrado",l(k)));});
    for(let i=r(6);i>0;i--)D.rp_excluidos[de(X)]={date:r(2)?HOY:AYER,motivo:"gusto"};
    if(r(4)){const k=de(R),L=l(k),x=()=>de(L.concat(D.rp_extras[k]||[],X.slice(0,12))),S={log:{}};for(let i=r(4);i>0;i--)S.log[x()]=ser(10,9).slice(0,1+r(2));
      if(!r(2))S.swapHoy={[de(L)]:de(X)};if(!r(3)){const a=x();S.cambiados={[a]:r(2)?a:de(L)};}
      if(!r(3))S.order=L.filter(()=>r(4)).concat(x(),x());if(!r(3))S.recorte={min:30,quitar:[x(),x()],series:{[x()]:2}};
      if(!r(3))S.adapt={quitar:{[x()]:1},series:{[x()]:1}};
      D.rp_session=ses(k,S);if(!r(2))D.rp_checks={[HOY]:{[k]:{[x()]:true,[x()]:true}}};}
    return D;}
  /* una fila en texto: id, a quien sustituye y sus marcas */
  const fila=x=>x.id+(x.origin&&x.origin!==x.id?"<"+x.origin:"")+(x.ext?"<+"+x.ext:"")+(x.added?"+":"")+(x.hecho?"*":"")+(x.por?"~"+x.por:"")+(x.calienta?"^":"")+(x.fin?"$":"");
  const cubos=b=>["cal","ent","se","fin","ocu"].map(c=>b[c].map(fila).join(" ")).join("|");
  const suma=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36);};
  const AZAR=60;
  /* lo de v47: por estado y rutina, los bloques de hoy y los de siempre con los
     minutos; de los del azar, solo la suma de comprobacion. En orden: primero el
     estado vacio, y de los demas solo lo que cambia respecto a el.
     Generado una vez con el index.html de v47 (git show ac145d3:index.html): en
     una copia del repo con ese index.html, Pruebas.fotoRutinas() desde la consola
     del arnes servido (--servir) da el objeto que se guarda */
  function fotoRutinas(app){const o={},K=app.ev("Object.keys(ROUTINES)"),
      de=k=>[cubos(app.w.routineBuckets(k)),cubos(app.w.routineBuckets(k,app.ev("SIEMPRE"))),app.w.estMinutes(k)+"'"].join(" # ");
    Object.keys(ESTADOS).forEach((n,i)=>{siembra(app,JSON.parse(JSON.stringify(ESTADOS[n])));o[n]={};
      K.forEach(k=>{const t=de(k);if(!i||t!==o["sin nada"][k])o[n][k]=t;});});
    o.azar=Array.from({length:AZAR},(_,n)=>{siembra(app,azar(app,n));return suma(K.map(de).join("\n"));});
    siembra(app,{});return o;}
  Pruebas.fotoRutinas=()=>JSON.stringify(fotoRutinas(Pruebas.app));

  escenario("Rutinas · sin rp_rutinas, las listas son las de v47 (referencia guardada)",F.vacio,()=>{
    test("los bloques de todas las rutinas, hoy y siempre, y sus minutos",app=>{
      const ref=REFERENCIA_RUTINAS_V47,r=fotoRutinas(app);
      /* que no se compare entre vacios: hay de todo lo que mueve una lista */
      const todo=JSON.stringify(ref);["+","*","~","$","<"].forEach(m=>expect(todo).toContain(m));
      expect(Object.keys(ref["sin nada"]).length).toBe(9);
      Object.keys(ESTADOS).forEach(n=>expect({[n]:r[n]}).toEqual({[n]:ref[n]}));
      expect(new Set(ref.azar).size).toBeGreaterThan(AZAR-3);
      expect(r.azar).toEqual(ref.azar);});
  });

  /* ---------- la sesion a medias sigue donde iba ---------- */
  const paso=app=>{const s=app.ev("steps[stepi]");return [s.id,s.setNo||1,s.side||""];};
  /* donde entraria «Continuar» si se cerrara la app ahora mismo, y donde el aviso de fin de descanso */
  const sigue=(app,k)=>{const s=app.leer("rp_session");app.reiniciarMemoria();app.w.openRoutine(k);app.w.enterGuided();const a=paso(app);
    app.reiniciarMemoria();app.w.jset("rp_session",s);app.w.resumeGuided(k);return [a,paso(app)];};
  const dos=x=>[x,x];
  const PB="press_banca_db",FP="fondos_paralelas",EL="elevaciones_laterales",RM="remo_maquina",UN="equilibrio_unipodal";
  /* una sesion en el paso (id, serie, lado), con hechas series de id ya anotadas */
  const enPaso=(app,k,id,n,lado,o)=>{siembra(app,Object.assign({rp_session:ses(k,{log:n>1&&app.ev("EX")[id].load?{[id]:ser(...Array(n-1).fill(10))}:{}})},o));
    app.w.openRoutine(k);const i=app.w.buildSteps(k).findIndex(x=>x.id===id&&(x.setNo||1)===n&&(x.side||"")===(lado||""));expect(i).toBeGreaterThan(0);
    app.w.eval("steps=buildSteps(curRoutine);joinSessionLog(curRoutine,loadSess())");app.w.touchSess(i);return i;};
  const anota=async(app,r)=>{app.ev("curW=0;curReps="+r);app.w.renderStep(true);await app.espera(320);app.calma();app.$("#guided .gbtn.go").click();await app.hasta(()=>app.$("#rarc"),"el descanso");};
  const deAntes=app=>{const s=app.leer("rp_session");delete s.paso;app.w.jset("rp_session",s);};

  escenario("Rutinas · la sesión a medias sigue en su ejercicio y su serie (HU-86)",F.vacio,()=>{
    test("agregar, mover o quitar uno de delante no la descoloca, tampoco en una sesión de antes que solo trae el número",app=>{
      const casos={agregar:()=>app.w.ponEnRutina(E,"dead_bug",{i:3}),mover:()=>app.w.mueveEnRutina(E,EL,3),quitar:()=>app.w.quitaDeRutina(E,PB)};
      Object.keys(casos).forEach(c=>[false,true].forEach(v35=>{enPaso(app,E,FP,2);if(v35)deAntes(app);
        const i=app.leer("rp_session").stepi,r=casos[c]();expect(r.ok).toBe(true);expect(app.leer("rp_session").stepi===i).toBe(false);
        expect([c,v35,sigue(app,E)]).toEqual([c,v35,dos([FP,2,""])]);}));
      app.reiniciarMemoria();});
    test("en un sostén por lados, sigue en el lado que toca",app=>{
      enPaso(app,Q,UN,1,"der");expect(sigue(app,Q)).toEqual(dos([UN,1,"der"]));
      enPaso(app,Q,UN,1,"der");expect(app.w.ponEnRutina(Q,"circulos_brazos",{i:0}).ok).toBe(true);
      expect(sigue(app,Q)).toEqual(dos([UN,1,"der"]));app.reiniciarMemoria();});
    test("si se quita el ejercicio por el que iba, sigue por el de detrás, no por el que caiga en ese número",app=>{
      enPaso(app,E,FP,2);const l=app.w.effList(E),sig=l[l.indexOf(FP)+1];
      /* «Continuar» va a lo primero sin hacer (HU-62): con lo de delante hecho, es el mismo */
      app.w.jset("rp_checks",{[HOY]:{[E]:Object.fromEntries(l.slice(0,l.indexOf(FP)).map(x=>[x,true]))}});
      expect(app.w.quitaDeRutina(E,FP).ok).toBe(true);expect(sigue(app,E)).toEqual(dos([sig,1,""]));
      /* y su serie no se pierde: sigue en la rutina de hoy, como hecha */
      expect(app.w.filasDe(E).filter(x=>x.hecho).map(x=>x.id)).toEqual([FP]);app.reiniciarMemoria();});
    test("si el ejercicio falta sin que la sesión se entere (una rutina que cambia con la app), va a lo primero que falte y no al número",app=>{
      enPaso(app,E,FP,2);const s=app.leer("rp_session");s.log={};s.paso={id:"no_esta",setNo:2};app.w.jset("rp_session",s);
      expect(sigue(app,E)).toEqual(dos([app.w.effList(E)[0],1,""]));app.reiniciarMemoria();});
    test("en una sesión de antes, el que quedó con series de menos manda sobre un número que cae a mitad de otro sin rastro",app=>{
      const K="salud_equilibrio";siembra(app,{});const st=app.w.buildSteps(K),i=st.findIndex(x=>x.setNo===2&&x.kind!=="count");expect(i>0).toBe(true);
      const s=(n,log)=>app.w.jset("rp_session",{v:1,key:K,date:HOY,startedAt:Date.now()-6e5,lastAt:Date.now()-6e4,stepi:n,src:"guided",log});
      s(i,{sentadilla_silla:[{w:0,reps:12,t:Date.now()-6e4}]});expect(sigue(app,K)).toEqual(dos(["sentadilla_silla",2,""]));
      /* sin otro a medias, el numero es lo unico que hay */
      s(i,{});expect(sigue(app,K)).toEqual(dos([st[i].id,2,st[i].side||""]));app.reiniciarMemoria();});
    test("cambiar por hoy, para siempre, excluir otro y poner alternativas: sigue en el suyo",app=>{
      const casos={hoy:()=>app.w.cambiaEj(E,PB,"flexiones",true),siempre:()=>app.w.cambiaEj(E,PB,"flexiones"),excluir:()=>app.w.excluir([PB,EL],"gusto"),
        alternativas:()=>app.w.ponAlt(E,PB,["press_pecho_maquina","flexiones"].filter(x=>app.ev("EX")[x])).ok};
      Object.keys(casos).forEach(c=>[false,true].forEach(v35=>{enPaso(app,E,FP,2);if(v35)deAntes(app);expect([c,casos[c]()]).toEqual([c,true]);
        expect([c,v35,sigue(app,E)]).toEqual([c,v35,dos([FP,2,""])]);}));
      app.reiniciarMemoria();});
    test("con la serie abierta, la pantalla no se mueve del ejercicio, el contador se pone al día y la serie se anota donde es",async app=>{
      siembra(app,{});app.w.openRoutine(E);app.w.startRoutine(FP);await anota(app,9);app.w.skipRest();
      expect(paso(app)).toEqual([FP,2,""]);const n=()=>txt(app.$("#guided .gcount")),antes=n();
      expect(app.w.ponEnRutina(E,"dead_bug",{i:3}).ok).toBe(true);
      expect(paso(app)).toEqual([FP,2,""]);expect(txt(app.$("#guided .exname"))).toBe(app.ev("EX")[FP].name);
      const [a,b]=antes.split("/").map(Number);expect(n()).toBe((a+1)+"/"+(b+1));
      await anota(app,8);expect(app.leer("rp_session").log[FP].map(x=>x.reps)).toEqual([9,8]);
      expect(Object.keys(app.leer("rp_session").log)).toEqual([FP]);app.reiniciarMemoria();});
    test("descansando, el reloj sigue y al acabar pasa a la serie siguiente del mismo",async app=>{
      siembra(app,{});app.w.openRoutine(E);app.w.startRoutine(FP);await anota(app,9);
      const fin=app.ev("restEnds");expect(app.$("#rarc")).toBeTruthy();
      expect(app.w.quitaDeRutina(E,PB).ok).toBe(true);expect(app.$("#rarc")).toBeTruthy();expect(app.ev("restEnds")).toBe(fin);
      app.w.skipRest();expect(paso(app)).toEqual([FP,2,""]);app.reiniciarMemoria();});
    test("quitar el que está en pantalla lleva al siguiente que falta",async app=>{
      siembra(app,{});app.w.openRoutine(E);app.w.startRoutine(FP);const l=app.w.effList(E),sig=l[l.indexOf(FP)+1];
      app.w.touchSess(app.ev("stepi"));expect(app.w.quitaDeRutina(E,FP).ok).toBe(true);
      expect(paso(app)).toEqual([sig,1,""]);expect(txt(app.$("#guided .exname"))).toBe(app.ev("steps[stepi].name"));app.reiniciarMemoria();});
  });
})();
