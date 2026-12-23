/* HU-86 y HU-87: rutinas propias, cada ejercicio en su sitio y varios ejercicios
   para el mismo puesto. Lo primero que se prueba es que sin rp_rutinas nada
   cambia: las listas de todas las rutinas, con todo lo que las mueve (cambios,
   agregados, excluidos y la sesion de hoy), son las de v47
   (referencia_rutinas_v47.js). */
(function(){
  const F=Fixtures,HOY=F.fecha(0),AYER=F.fecha(1),E="gym_empuje",T="gym_tiron",P="gym_pierna",A="salud_fuerza_a",B="salud_fuerza_b",Q="salud_equilibrio";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const tab=(app,v)=>app.$('.nav .tab[data-v="'+v+'"]').click();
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

  escenario("Rutinas · sin rp_rutinas, las listas son las de v47 (referencia guardada)",Fixtures.largo(F.vacio),()=>{
    test("los bloques de todas las rutinas, hoy y siempre, y sus minutos",app=>{
      /* con las rutinas de v47: se mide como se arma una lista, no la que trae la app */
      const ref=REFERENCIA_RUTINAS_V47,FA=app.ev("FABRICA"),C=["list","warm","secondary","extras","swaps"],de=Object.fromEntries(Object.keys(FA).map(k=>[k,Object.fromEntries(C.map(c=>[c,FA[k][c]]))]));let r;
      Object.keys(ref.fabrica).forEach(k=>C.forEach(c=>{FA[k][c]=ref.fabrica[k][c];}));
      /* y con los minutos como se contaban en v47, sin cambio de aparato ni aproximacion (HU-97) ni descanso entre dos (HU-132): aqui
         vigilan que la lista sea la misma; lo que suman ahora lo miran «estMinutes» y el guiado. Ni con
         las series del puesto en el relevo (HU-101), que miran pruebas_pesos.js; ni, en casa, con el calentamiento que ocupa un
         puesto de trabajo (HU-127), que se mira en «el relevo ocupa el puesto» */
      const T=app.ev("TIEMPO"),rel=app.w.relevaA,cal=app.w.deCalor,A=app.ev("APROX"),t0=Object.assign({},T),a0=Object.assign({},A);T.pasoGym=T.paso;T.otro=T.mismo=0;A[1]=[];A[2]=[];app.w.relevaA=()=>null;app.w.deCalor=(k,o,id)=>app.ev("EX")[id].tag==="calent";
      try{r=fotoRutinas(app);}finally{app.w.relevaA=rel;app.w.deCalor=cal;Object.assign(T,t0);Object.assign(A,a0);Object.keys(de).forEach(k=>C.forEach(c=>{if(de[k][c]===undefined)delete FA[k][c];else FA[k][c]=de[k][c];}));}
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

  /* ---------- donde va cada uno ---------- */
  const RUTS=app=>app.ev("Object.keys(ROUTINES)"),CAT=app=>app.ev("Object.keys(EX).filter(id=>!EX[id].custom&&!EX[id].del)");
  const puestos=(app,k)=>app.w.puestosFijos(k).map(x=>x.id),mapa=(app,k)=>app.w.puestosFijos(k).map(x=>x.id+(x.w?"^":""));
  const guardado=app=>["rp_rutinas","rp_extras","rp_swaps","rp_doses","rp_custom","rp_plan","rp_session"].map(c=>localStorage.getItem(c));
  const lleno=(app,fn,solo)=>{const S=app.w.Storage.prototype,orig=S.setItem;
    S.setItem=function(k,v){if(!solo||k===solo)throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
    try{return fn();}finally{S.setItem=orig;}};
  const frase=t=>/^[A-ZÁÉÍÓÚ].{10,150}\.$/.test(t)&&!/undefined|null|NaN|\(/.test(t);

  escenario("Rutinas · cada ejercicio en su sitio (HU-86)",F.vacio,()=>{
    test("los casos de un entrenador: entre quiénes entra y por qué",app=>{
      siembra(app,{});const CASOS=[
        [E,"press_frances","extension_triceps_sobrecabeza_polea","remo_maquina",/^Va junto a Extensión de tríceps sobre la cabeza en polea: los dos trabajan el tríceps\.$/],
        [E,"pec_deck","cruce_poleas","press_hombro_db",/junto a Cruce de poleas/],
        [E,"fondos_banco",FP,"cruce_poleas",/^Va después de Fondos en paralelas/],
        [E,"curl_concentrado",RM,null,/^Va junto a Remo sentado en máquina, que también trabaja el bíceps\.$/],
        [E,"dead_bug",RM,null,/^Va al final: el abdomen/],
        [E,"pec_puerta",RM,null,/^Va al cierre: se estira mejor/],
        [T,"remo_polea",RM,"pullover_polea",/^Va después de Remo sentado en máquina: los dos son para la espalda\.$/],
        [T,"curl_biceps_db","curl_martillo_cruzado","pec_deck",/los dos trabajan el bíceps/],
        [T,"press_banca_db","curl_martillo_cruzado","pec_deck",/^Va antes de Contractora de pecho: pide más fuerza/],
        [P,"sentadilla_bulgara","prensa_inclinada","maquina_gluteo",/los dos son para el cuádriceps, y ese pide más/],
        [T,"equilibrio_unipodal","vuelos_posteriores_ligeros","jalon_pecho",/sin cansancio/],
        [A,"pec_puerta","flexor_cadera","respiracion_diafragmatica",/^Va al cierre/]];
      CASOS.forEach(([k,id,a,d,re])=>{const c=app.w.colocaEn(k,id);expect([k,id,c.antes,c.despues]).toEqual([k,id,a,d]);expect(c.porque).toMatch(re);
        const l=puestos(app,k);expect([l[c.i-1]||null,l[c.i]||null]).toEqual([a,d]);});});
    /* HU-139: con un remo agregado hace tiempo detras de los curls, el nuevo se ponia delante de el, y detras de los curls */
    test("un remo pesado va con los remos y antes de los curls, aunque haya otro remo agregado al final",app=>{
      const V={name:"Remo en T",type:"reps",sets:3,reps:10,rest:90,load:true,zona:"espalda",eq:"barra"},J=Object.assign({},V,{name:"Remo Pendlay",rest:120,pat:"traccion_h",zonasS:["biceps","delt_posterior","lumbar"]});
      for(const ex of [["u_t"],[]]){siembra(app,{rp_custom:{u_p:J,u_t:V},rp_extras:{[T]:ex}});const l=puestos(app,T),c=app.w.colocaEn(T,"u_p"),curl=l.findIndex(id=>app.w.musculoDe(id)==="biceps");
        if(ex.length)expect(l.indexOf("u_t")>curl).toBe(true);
        expect([ex,c.i>app.ev("ROUTINES")[T].warm.length-1&&c.i<=curl,c.i>=l.indexOf("jalon_pecho")]).toEqual([ex,true,true]);expect(frase(c.porque)).toBe(true);}
      siembra(app,{});});
    test("en cualquier rutina, los ejercicios de la app cumplen las reglas, y preguntar no escribe nada",app=>{
      siembra(app,{});const g0=guardado(app),mal=[],{patronDe,musculoDe,colocaEn,puestosDe,esDeCalentar}=app.w,zonasEj=app.ev("zonasEj"),R=app.ev("ROUTINES"),
        G=x=>["empuje_h","empuje_v","traccion_h","traccion_v","rodilla","cadera","zancada"].indexOf(patronDe(x))>=0;let n=0;
      RUTS(app).forEach(k=>{const l=puestosDe(k),W=l.filter(x=>x.w).length,ya=l.map(x=>x.id);
        CAT(app).filter(id=>ya.indexOf(id)<0).forEach(id=>{n++;const c=colocaEn(k,id),p=patronDe(id),que=t=>mal.push(k+" "+id+": "+t);
          if(!(Number.isInteger(c.i)&&c.i>=0&&c.i<=l.length))return que("fuera de la lista");
          if(!frase(c.porque))que("«"+c.porque+"»");
          if(c.antes!==(c.i?ya[c.i-1]:null)||c.despues!==(ya[c.i]||null))que("los vecinos no son los del sitio");
          /* lo de calentar, delante; lo demas, nunca entre lo de calentar */
          if(c.calienta?c.i>W:c.i<W)que("mezclado con el calentamiento");
          if(c.calienta!==esDeCalentar(id,R[k].group))que("calienta mal");
          const antes=l.slice(W,c.i),desp=l.slice(Math.max(c.i,W)).filter(x=>!x.s);
          /* nada de fuerza detras de los estiramientos */
          if(!c.calienta&&(G(id)||/^aisla/.test(p))&&antes.some(x=>patronDe(x.id)==="estiramiento"))que("detrás de un estiramiento");
          /* uno pequeño no cansa lo que el siguiente grande necesita */
          if(/^aisla_(biceps|triceps|pecho|espalda)|gemelo|antebrazo/.test(p)){const y=desp.find(x=>G(x.id)&&zonasEj(x.id).indexOf(musculoDe(id))>=0);if(y)que("cansa antes a "+y.id);}
          if(!c.calienta&&["gemelo","antebrazo","core","lumbar"].indexOf(p)>=0&&desp.some(x=>G(x.id)))que("cola delante de uno grande");});});
      expect(mal).toEqual([]);expect(n).toBeGreaterThan(500);expect(guardado(app)).toEqual(g0);});
    test("sin saber de él, uno propio se coloca por su músculo y su nombre; y lo que no existe no tiene sitio",app=>{
      siembra(app,{rp_custom:{u_a:{name:"Press inclinado en máquina",type:"reps",sets:3,reps:10,rest:90,load:true,zona:"pecho",eq:"maquina",zonasS:["triceps"]},
        u_b:{name:"Patada de tríceps",type:"reps",sets:3,reps:12,rest:60,load:true,zona:"triceps",eq:"mancuerna"},u_c:{name:"Algo raro",type:"reps",sets:3,reps:12,rest:60}}});
      expect(["u_a","u_b","u_c"].map(app.w.patronDe)).toEqual(["empuje_h","aisla_triceps",""]);
      const l=puestos(app,E),i=id=>app.w.colocaEn(E,id).i;expect(i("u_a")<=l.indexOf("cruce_poleas")).toBe(true);expect(i("u_b")>l.indexOf("press_hombro_db")).toBe(true);
      expect(frase(app.w.colocaEn(E,"u_c").porque)).toBe(true);
      expect([app.w.colocaEn(E,"no_esta"),app.w.colocaEn("no_esta",PB)]).toEqual([null,null]);});
    test("cada ejercicio de la app tiene su función, de las que se conocen",app=>{
      const P=Object.keys(app.ev("PATRON"));CAT(app).forEach(id=>{expect([id,P.indexOf(app.w.patronDe(id))>=0]).toEqual([id,true]);});
      expect(app.w.mismaFuncion("remo_maquina","remo_polea")).toBe(true);
      /* el hip thrust no reemplaza al peso muerto rumano; la zancada se suma a la sentadilla, no la repite */
      expect([app.w.mismaFuncion("hip_thrust_db","peso_muerto_rumano_db"),app.w.mismaFuncion("hack_squat","sentadilla_bulgara"),app.w.mismaFuncion("hack_squat","sentadilla_bulgara",true)]).toEqual([false,false,true]);});
  });

  /* ---------- cambiar rutinas, sin pantalla ---------- */
  escenario("Rutinas · poner, mover, quitar y ordenar (HU-86)",Fixtures.largo(F.vacio),()=>{
    test("poner lo deja donde dice colocaEn, los demás siguen en su orden y quitarlo deja la de la app, sin rastro",app=>{
      RUTS(app).forEach(k=>["dead_bug","press_frances","caminadora","sentadilla_goblet","pec_puerta"].filter(id=>puestos(app,k).indexOf(id)<0).forEach(id=>{
        siembra(app,{});const l=mapa(app,k),c=app.w.colocaEn(k,id),r=app.w.ponEnRutina(k,id);
        expect([k,id,r.ok,r.i,r.porque]).toEqual([k,id,true,c.i,c.porque]);
        const q=mapa(app,k);expect(q[c.i]).toBe(id+(c.calienta?"^":""));expect(q.filter((x,i)=>i!==c.i)).toEqual(l);
        expect(app.w.effList(k)).toEqual(puestos(app,k));
        expect(app.w.quitaDeRutina(k,id).ok).toBe(true);expect(mapa(app,k)).toEqual(l);expect(app.leer("rp_rutinas")).toBe(null);}));});
    test("con la app abierta en dos pestañas, cambiar aquí no borra lo que se cambió en la otra",app=>{
      siembra(app,{});expect(app.w.ponEnRutina(E,"reverse_fly").ok).toBe(true);
      /* la otra: la misma rutina con uno mas. Aqui en memoria sigue la de antes */
      const o=app.leer("rp_rutinas");o.r[E].list=o.r[E].list.concat("press_frances");app.w.localStorage.setItem("rp_rutinas",JSON.stringify(o));
      expect(app.w.ponEnRutina(E,"dead_bug").ok).toBe(true);const l=app.w.effList(E,"9999-12-31");
      expect(["reverse_fly","press_frances","dead_bug"].map(x=>l.indexOf(x)>=0)).toEqual([true,true,true]);});
    test("lo que no se puede, lo dice y no escribe nada",app=>{
      const D={rp_excluidos:ex("curl_barra"),rp_swaps:{[E]:{[PB]:"flexiones"}},rp_custom:PROPIOS};siembra(app,D);const g=guardado(app),w=app.w,EXN=app.ev("EX");
      const no=(r,re)=>{expect(r.ok).toBe(false);expect(r.motivo).toMatch(re);expect(r.motivo).not.toMatch(/undefined|null|rp_|_/);expect(guardado(app)).toEqual(g);};
      no(w.ponEnRutina("nada","dead_bug"),/no existe/);no(w.ponEnRutina(E,"nada"),/no existe/);no(w.ponEnRutina(E,"u_borrado"),/no existe/);no(w.ponEnRutina(E,"constructor"),/no existe/);
      no(w.ponEnRutina(E,"flexiones"),/ya está en Empuje/);no(w.ponEnRutina(E,"curl_barra"),/no haces/);
      no(w.mueveEnRutina(E,"dead_bug",3),/no está en Empuje/);no(w.mueveEnRutina(E,FP),/lugar/);no(w.mueveEnRutina(E,FP,"2"),/lugar/);
      no(w.quitaDeRutina(E,"dead_bug"),/no está/);no(w.ponAlt(E,FP,"x"),/alternativas/);no(w.ponAlt(E,FP,["nada"]),/no existe/);no(w.ponAlt(E,FP,["curl_barra"]),/no haces/);
      no(w.ponAlt(E,FP,[EL]),/otro puesto/);no(w.ponAlt(E,FP,["remo_db","remo_polea","curl_biceps_db","press_frances","pec_deck","hack_squat","prensa_inclinada"]),/Caben 6/);
      no(w.guardaRutina({}),/nombre/);no(w.guardaRutina({name:"empuje ",list:[PB]}),/Ya tienes/);no(w.guardaRutina({name:"Mía"}),/Faltan/);no(w.guardaRutina({name:"Mía",list:["nada"]}),/No conozco/);
      no(w.guardaRutina({name:"Mía",list:["caminadora"]}),/calentamiento/);no(w.guardaRutina({name:"Mía",group:"Playa",list:[PB]}),/grupo/);no(w.guardaRutina({name:"Mía",de:"nada"}),/no existe/);
      no(w.guardaRutina({k:E,group:"Casa"}),/no cambia de grupo/);no(w.guardaRutina(null),/nombre/);no(w.borraRutina(E),/no se borran/);no(w.borraRutina("nada"),/no existe/);
      no(w.creaEjercicio({}),/nombre/i);no(w.creaEjercicio({name:"Uno",zona:"codo"}),/músculo/);no(w.creaEjercicio({name:"Uno",eq:"cohete"}),/aparato/);no(w.creaEjercicio({name:"Uno",pat:"volar"}),/función/);
      no(w.creaEjercicio({name:"Uno",startKg:900}),/peso/);no(w.creaEjercicio({name:"Uno",video:"https://malo.example/x"}),/YouTube/);no(w.creaEjercicio({name:EXN[PB].name}),/ya/i);});
    test("el último ejercicio que no es de calentar no se quita ni pasa al calentamiento",app=>{
      siembra(app,{});const k=app.w.guardaRutina({name:"Corta",group:"Gimnasio",list:["caminadora","circulos_brazos",PB]});expect(puestos(app,k)).toHaveLength(3);
      expect(app.w.puestosFijos(k).filter(x=>!x.w).map(x=>x.id)).toEqual([PB]);
      expect(app.w.quitaDeRutina(k,PB).motivo).toMatch(/último ejercicio principal de Corta/);expect(app.w.mueveEnRutina(k,PB,0,{calienta:true}).ok).toBe(false);
      expect(app.w.quitaDeRutina(k,"caminadora").ok).toBe(true);expect(puestos(app,k)).toEqual(["circulos_brazos",PB]);});
    test("mover: una posición cada vez se llega a cualquier sitio, y volver al suyo deja la de la app",app=>{
      siembra(app,{});const l=puestos(app,E),i=l.indexOf(EL);
      for(let n=i-1;n>=5;n--)expect(app.w.mueveEnRutina(E,EL,n)).toEqual({ok:true,i:n});
      expect(puestos(app,E).indexOf(EL)).toBe(5);
      /* no entra en el calentamiento sin decirlo, y fuera de rango se queda en el borde */
      expect(app.w.mueveEnRutina(E,EL,0).i).toBe(5);expect(app.w.mueveEnRutina(E,EL,99).i).toBe(l.length-1);
      expect(app.w.mueveEnRutina(E,EL,i).ok).toBe(true);expect(puestos(app,E)).toEqual(l);expect(app.leer("rp_rutinas")).toBe(null);});
    test("lo que se agregó antes al final no se mueve solo: se propone, solo cambian los que deben, y se deshace",app=>{
      const D={rp_extras:{[E]:["press_frances","pec_deck"]}};siembra(app,D);const l=puestos(app,E),i=l.indexOf("extension_triceps_polea");expect(l.slice(i+1,i+3)).toEqual(D.rp_extras[E]);
      const p=app.w.propuestaOrden(E);expect(p.movidos).toEqual(["pec_deck"]);expect(puestos(app,E)).toEqual(l);expect(app.leer("rp_rutinas")).toBe(null);
      const foto=app.ev("fotoRutinas()");expect(app.w.ordenaRutina(E).ok).toBe(true);const q=puestos(app,E);
      expect(q.indexOf("pec_deck")).toBe(q.indexOf("cruce_poleas")+1);expect(q.indexOf("press_frances")).toBe(q.indexOf("extension_triceps_polea")+1);
      expect(q.filter(x=>x!=="pec_deck")).toEqual(l.filter(x=>x!=="pec_deck"));expect(app.w.propuestaOrden(E)).toBe(null);
      app.ev("vuelveRutinas")(foto)();expect(puestos(app,E)).toEqual(l);expect(app.leer("rp_rutinas")).toBe(null);expect(app.leer("rp_extras")).toEqual(D.rp_extras);});
    test("las de la app ya están en su orden: no se propone cambiar ninguna",app=>{siembra(app,{});RUTS(app).forEach(k=>expect([k,app.w.propuestaOrden(k)]).toEqual([k,null]));});
    test("un original que se cambió para siempre vuelve como uno más, y el que ocupaba su puesto se queda en él",app=>{
      siembra(app,{rp_swaps:{[E]:{cruce_poleas:"aperturas_db"}}});const l=puestos(app,E),i=l.indexOf("aperturas_db");
      expect(app.w.ponEnRutina(E,"cruce_poleas").ok).toBe(true);const q=puestos(app,E);
      expect(q.filter(x=>x!=="cruce_poleas")).toEqual(l);expect(Math.abs(q.indexOf("cruce_poleas")-i)<=1).toBe(true);
      expect(app.w.quitaDeRutina(E,"cruce_poleas").ok).toBe(true);expect(puestos(app,E)).toEqual(l);});
    test("dos que hacen lo mismo pueden compartir puesto: uno sale de la lista y queda de alternativa",app=>{
      siembra(app,{});expect(app.w.ponEnRutina(E,"press_frances").ok).toBe(true);expect(app.w.gemeloEn(E,"press_frances").id).toBe("extension_triceps_polea");
      expect(app.w.comparteEn(E,"press_frances","extension_triceps_polea").ok).toBe(true);
      expect(puestos(app,E)).not.toContain("press_frances");expect(app.w.altDe(E,"extension_triceps_polea")).toEqual(["press_frances"]);
      /* lo que se suma no se ofrece: dos de abdomen, o una zancada y una sentadilla */
      app.w.ponEnRutina(P,"sentadilla_bulgara");expect((app.w.gemeloEn(P,"sentadilla_bulgara")||{}).id).toBe(undefined);
      app.w.ponEnRutina(A,"bird_dog");expect(app.w.gemeloEn(A,"bird_dog")).toBe(null);});
    test("con el teléfono lleno, ninguna escribe a medias, y lo dice",app=>{
      siembra(app,{rp_extras:{[E]:["press_frances","pec_deck"]},rp_swaps:{[E]:{cruce_poleas:"aperturas_db"}},rp_session:ses(E,{log:{[PB]:ser(10)}})});const g=guardado(app),l=puestos(app,E),w=app.w;
      const fn={pone:()=>w.ponEnRutina(E,"dead_bug"),ordena:()=>w.ordenaRutina(E),quita:()=>w.quitaDeRutina(E,FP),mueve:()=>w.mueveEnRutina(E,EL,6),alt:()=>w.ponAlt(E,FP,["dead_bug"]),
        comparte:()=>w.comparteEn(E,"press_frances","extension_triceps_polea"),copia:()=>w.guardaRutina({name:"Mía",de:E}),crea:()=>w.creaEjercicio({name:"Uno",zona:"pecho"})};
      Object.keys(fn).forEach(q=>{const r=lleno(app,fn[q]);expect([q,r.ok,/No cupo/.test(r.motivo)]).toEqual([q,false,true]);expect(guardado(app)).toEqual(g);expect([q,puestos(app,E)]).toEqual([q,l]);});
      expect(Object.keys(app.ev("EX")).filter(id=>/^u_/.test(id))).toEqual([]);});
  });

  escenario("Rutinas · las tuyas: crear, copiar, renombrar y borrar (HU-86)",Fixtures.largo(F.vacio),()=>{
    const grupo=(app,k)=>app.ev("GROUPS").filter(g=>g.keys.indexOf(k)>=0).map(g=>g.title.split(" (")[0]);
    test("de cero: en el orden que se da, o en el recomendado; entra en su grupo y cuenta como de fuerza",app=>{
      siembra(app,{});const l=["curl_barra","caminadora",PB,"pec_puerta",RM,"dead_bug"],a=app.w.guardaRutina({name:"  Torso   corto ",group:"Gimnasio",list:l});
      expect(a).toMatch(/^r_[a-z0-9]+$/);const r=app.ev("ROUTINES")[a];expect([r.name,r.propia,grupo(app,a)]).toEqual(["Torso corto",true,["Gimnasio"]]);expect(app.ev("GYMKEYS")).toContain(a);
      expect(puestos(app,a)).toEqual(l);
      const b=app.w.guardaRutina({name:"Torso en orden",group:"Gimnasio",list:l,ordena:true}),q=puestos(app,b);
      expect(q[0]).toBe("caminadora");expect(q.indexOf("curl_barra")>q.indexOf(RM)).toBe(true);expect(q.slice(-1)).toEqual(["pec_puerta"]);expect(q.slice().sort()).toEqual(l.slice().sort());
      expect(app.w.propuestaOrden(b)).toBe(null);
      expect(app.w.estMinutes(b)).toBeGreaterThan(10);expect(r.desc).toMatch(/^[A-ZÁÉÍÓÚ].*(pecho|espalda|bíceps)/i);});
    /* HU-100: iba delante el musculo con mas series, y dos remos se ponian antes que el hack squat */
    test("el básico más pesado va primero, aunque otro músculo sume más series; a igual peso, el que más trabaja la rutina",app=>{
      siembra(app,{});const O=(g,...l)=>app.w.ordenRecomendado(null,l,g).list;
      expect(O("Gimnasio","remo_maquina","remo_polea",PB,"hack_squat","curl_femoral",EL)).toEqual(["hack_squat","remo_maquina","remo_polea",PB,"curl_femoral",EL]);
      /* la prensa descansa menos que el hack squat y ayuda a un solo musculo, pero es la que mas mueve */
      expect(O("Gimnasio",RM,"jalon_pecho",PB,"prensa_inclinada")).toEqual(["prensa_inclinada",RM,"jalon_pecho",PB]);
      expect(O("Gimnasio","press_hombro_db","hip_thrust_db","jalon_pecho")[0]).toBe("hip_thrust_db");
      /* en casa: el equilibrio sin cansancio, y sentarse y levantarse antes que la pared y la banda */
      expect(O("Casa","flexiones_pared","remo_banda","sentadilla_silla","equilibrio_unipodal","bird_dog")).toEqual(["equilibrio_unipodal","sentadilla_silla","flexiones_pared","remo_banda","bird_dog"]);
      /* el press de hombro trae el descanso del gimnasio: en casa no por eso va antes que las piernas, como en la de la app */
      expect(O("Casa","press_hombro_db","flexiones_pared","zancada_estatica","sentadilla_silla").slice(0,2).sort()).toEqual(["sentadilla_silla","zancada_estatica"]);
      /* sin pierna, como siempre: a igual peso manda lo que mas trabaja */
      expect(O("Gimnasio","press_hombro_db",PB,"fondos_paralelas",EL)).toEqual([PB,"fondos_paralelas","press_hombro_db",EL]);});
    test("una copia lleva lo que se ve de la otra: cambios, agregados, dosis y alternativas; y cada una va por su lado",app=>{
      siembra(app,{rp_swaps:{[E]:{[PB]:"flexiones"}},rp_extras:{[E]:["dead_bug"]},rp_doses:{[E]:{[EL]:{sets:5}}}});const l=mapa(app,E),k=app.w.guardaRutina({name:"Mi empuje",de:E});
      expect(mapa(app,k)).toEqual(l);expect(app.w.dose(k,EL).sets).toBe(5);expect(app.w.altDe(k,"flexiones")).toContain(PB);
      expect(app.w.quitaDeRutina(k,EL).ok).toBe(true);expect(mapa(app,E)).toEqual(l);
      expect(app.w.guardaRutina({name:"Mi empuje dos",de:k})).toMatch(/^r_/);});
    test("cambiar el nombre: también a una de la app, y vaciarlo no; el de siempre no queda escrito",app=>{
      siembra(app,{});expect(app.w.guardaRutina({k:E,name:"Pecho y brazo"})).toBe(E);expect(app.ev("ROUTINES")[E].name).toBe("Pecho y brazo");expect(app.leer("rp_rutinas").r).toEqual({[E]:{name:"Pecho y brazo"}});
      expect(app.w.guardaRutina({k:E,name:" "}).ok).toBe(false);expect(app.w.guardaRutina({k:E,name:"Tirón"}).motivo).toContain("Ya tienes");
      expect(app.w.guardaRutina({k:E,name:"Empuje"})).toBe(E);expect(app.leer("rp_rutinas")).toBe(null);});
    test("borrada deja de salir en todas partes, su historial conserva el nombre y las semanas ya cumplidas siguen; deshacer la devuelve",app=>{
      siembra(app,{});const k=app.w.guardaRutina({name:"Torso corto",group:"Gimnasio",list:["caminadora",PB,RM]});
      app.w.jset("rp_plan",[k,null,k,null,null,null,null]);["caminadora",PB,RM].forEach(id=>app.w.markCheck(k,id,true));
      expect(app.w.borraRutina(k).motivo).toMatch(/a medias/);app.w.finishSession(k,"sheet");
      const sem=JSON.stringify(app.w.gymSessionsByWeek()),foto=app.ev("fotoRutinas()");expect(sem).not.toBe("{}");
      expect(app.w.borraRutina(k).ok).toBe(true);expect(app.w.hayRutina(k)).toBe(false);
      expect([RUTS(app).indexOf(k),grupo(app,k),app.leer("rp_plan")]).toEqual([-1,[],[null,null,null,null,null,null,null]]);
      expect(JSON.stringify(app.w.gymSessionsByWeek())).toBe(sem);
      tab(app,"history");app.w.calPick(HOY);expect(txt(app.$("#calDay"))).toContain("Torso corto");
      tab(app,"home");expect(txt(app.$("#routines"))).not.toContain("Torso corto");
      app.w.renderState({v:"routine",k:k});expect(app.activa()).toBe("home");
      app.ev("vuelveRutinas")(foto)();expect(puestos(app,k)).toEqual(["caminadora",PB,RM]);expect(app.leer("rp_plan")[2]).toBe(k);});
    test("quitar ejercicios hoy no completa una semana que se quedó a medias, ni agregarlos deshace una cumplida",app=>{
      const n=app.ev("FABRICA")[E].list.length-5,h=(d,x)=>({date:F.fecha(d),key:E,name:"Empuje",exDone:x,exTotal:n+5,exBase:n+5,exBaseDone:x,sets:9,min:40}),sem=()=>JSON.stringify(app.w.gymSessionsByWeek());
      siembra(app,{rp_history:[h(8,5),h(15,Math.ceil((n+5)*.65))]});const antes=sem();expect(Object.values(app.w.gymSessionsByWeek()).reduce((a,b)=>a+b,0)).toBe(1);
      [FP,EL,"cruce_poleas","press_hombro_db","extension_triceps_sobrecabeza_polea"].forEach(id=>expect(app.w.quitaDeRutina(E,id).ok).toBe(true));expect(sem()).toBe(antes);
      siembra(app,{rp_history:[h(8,5),h(15,Math.ceil((n+5)*.65))]});["dead_bug","press_frances","curl_barra","hack_squat","pec_deck"].forEach(id=>expect(app.w.ponEnRutina(E,id).ok).toBe(true));expect(sem()).toBe(antes);app.reiniciarMemoria();});
    test("«Volver a la original» deja la de la app como venía, con las series ajustadas",app=>{
      siembra(app,{rp_extras:{[E]:["dead_bug"]},rp_swaps:{[E]:{[PB]:"flexiones"}},rp_doses:{[E]:{[EL]:{sets:5}}}});app.w.mueveEnRutina(E,EL,6);expect(app.ev("cambioDeOrigen")(E)).toBe(true);
      expect(app.w.rutinaOriginal(E).ok).toBe(true);expect(puestos(app,E)).toEqual(app.ev("FABRICA")[E].list);expect(app.ev("cambioDeOrigen")(E)).toBe(false);expect(app.w.dose(E,EL).sets).toBe(5);});
    test("un ejercicio creado entero: con su función, su dibujo y su dosis; y listo para ponerse",app=>{
      siembra(app,{});const id=app.w.creaEjercicio({name:" Press  en máquina ",zona:"pecho",zonasS:["triceps"],eq:"maquina",pat:"empuje_h",fig:"press-maquina",sets:4,reps:8,rest:120,load:true,startKg:20,steps:["Siéntate.","Empuja."]});
      expect(id).toMatch(/^u_/);const c=app.leer("rp_custom")[id];
      expect([c.name,c.pat,c.fig,c.sets,c.reps,c.rest,c.startKg]).toEqual(["Press en máquina","empuje_h","press-maquina",4,8,120,20]);
      expect(app.w.ponEnRutina(E,id).ok).toBe(true);const l=puestos(app,E);expect(l.indexOf(id)<l.indexOf("cruce_poleas")).toBe(true);
      expect(app.w.creaEjercicio({name:"press en maquina",zona:"pecho"}).ok).toBe(false);});
  });

  /* ---------- los datos ---------- */
  escenario("Rutinas · rp_rutinas se guarda, viaja y se sanea (HU-86)",F.vacio,()=>{
    test("un ejercicio con un dibujo o una función que no existen se pinta sin ellos",app=>{
      siembra(app,{rp_custom:{u_raro:{name:"Raro",type:"reps",sets:3,reps:10,rest:60,zona:"pecho",fig:"constructor",pat:"constructor"}},rp_extras:{[E]:["u_raro"]}});
      const e=app.ev("EX").u_raro;expect([e.fig,e.pat]).toEqual([undefined,undefined]);
      app.w.openRoutine(E);expect(!!app.$('#routine [data-ex="u_raro"]')).toBe(true);});
    test("una entrada con basura no rompe nada: se queda lo que vale",app=>{
      const malas=[[],"x",{r:null},{r:[]},{r:{[E]:null}},{r:{[E]:{list:"x",warm:3,alt:[]}}},{r:{[E]:{list:["nada",{}],alt:{[PB]:["nada"]}}}},{r:{"<img>":{name:"x",list:[PB]}}},{r:{r_1:{name:{},list:[PB,PB,4]}}},
        {r:{r_2:{name:"<b>Uno</b>",list:[PB],group:"Playa",propia:true}}},{r:{constructor:{list:[PB]}}}];
      malas.forEach((m,i)=>{app.reiniciarMemoria();app.sembrar({rp_rutinas:m});app.w.migrarDatos();app.w.mergeCustom();
        RUTS(app).forEach(k=>{expect([i,k,app.w.effList(k).length>0]).toEqual([i,k,true]);});
        tab(app,"home");expect(app.$("#routines b")).toBe(null);expect(app.$("#routines img")).toBe(null);
        expect([i,app.w.effList(E)]).toEqual([i,app.ev("FABRICA")[E].list]);});
      siembra(app,{});});
    test("exportar e importar en otro teléfono trae las rutinas, las propias y las alternativas; borrar todo las quita",async app=>{
      siembra(app,{});const id=app.w.creaEjercicio({name:"Press en máquina",zona:"pecho",eq:"maquina",pat:"empuje_h"}),k=app.w.guardaRutina({name:"Mi día",group:"Casa",list:["caminadora",id,RM]});
      app.w.ponEnRutina(E,"dead_bug");app.w.ponAlt(E,FP,[id]);const l=[puestos(app,k),puestos(app,E),app.w.altDe(E,FP)],r=app.leer("rp_rutinas");
      const n=app.w.__descargas.length;app.w.exportData();await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"la copia");const copia=app.w.__descargas[n].texto;
      expect(JSON.parse(copia).data?JSON.stringify(JSON.parse(copia).data):copia).toContain("rp_rutinas");
      siembra(app,{});expect(app.w.hayRutina(k)).toBe(false);
      app.w.importData({files:[new app.w.File([copia],"copia.json",{type:"application/json"})],value:"copia.json"});await app.cargo();await app.espera(60);
      expect(app.leer("rp_rutinas")).toEqual(r);expect([puestos(app,k),puestos(app,E),app.w.altDe(E,FP)]).toEqual(l);
      app.w.__respuestaConfirm=true;app.w.wipe();app.w.__respuestaConfirm=false;expect(app.leer("rp_rutinas")).toBe(null);expect([app.w.hayRutina(k),puestos(app,E)]).toEqual([false,app.ev("FABRICA")[E].list]);siembra(app,{});});
  });

  /* ---------- en pantalla ---------- */
  const enHoja=app=>app.ev("sordoT=hojaT=pintadoT=-Infinity"),sinHojas=app=>app.hasta(()=>!app.$(".hoja.show"),3000,"que se cierre la hoja");
  const boton=(app,t,raiz)=>app.$$((raiz||".view.active")+" button").find(b=>txt(b)===t&&b.getClientRects().length);
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");enHoja(app);el.focus({preventScroll:true});el.click();};
  const deshaz=async app=>{toca(app,app.$("#toast .tact"));await app.espera(60);};
  const enEditor=app=>app.$$("#editor .ex").map(x=>x.dataset.ex);
  const quieto=async app=>{await app.espera(60);app.quieto();};

  /* las de postura no traen relevos (swaps), y «Editar rutina» las dejaba en blanco */
  escenario("Rutinas · todas se abren, se editan y se cambian, también las que no traen relevos",F.vacio,()=>{
    test("la pantalla, el editor, las alternativas, «Cambiar ejercicio», la copia y agregar uno: sin errores y con algo que leer",async app=>{
      const mal=[],ve=(k,q,f,s)=>{let e="";try{f();}catch(x){e=x.message;}if(e||txt(app.$(s)).length<20)mal.push([k,q,e||"vacía"]);};
      for(const k of Object.keys(app.ev("FABRICA"))){siembra(app,{});const id=app.w.effList(k)[0];
        ve(k,"abrir",()=>app.w.openRoutine(k),"#routine");ve(k,"editar",()=>app.w.openEditor(k),"#editor");
        ve(k,"alternativas",()=>app.w.openAlt(id),"#swapBody");app.w.closeSwap();await sinHojas(app);
        ve(k,"cambiar",()=>app.w.openSwap(k,id),"#swapBody");app.w.closeSwap();await sinHojas(app);
        ve(k,"poner",()=>{const r=app.w.ponEnRutina(k,"gato_camello");if(!r.ok&&!/ya está/.test(r.motivo))throw new Error(r.motivo);},"#editor");
        ve(k,"copiar",()=>{const c=app.w.guardaRutina({name:"Copia",de:k});app.w.openEditor(c);},"#editor");}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
  });

  escenario("Rutinas · el editor (HU-86)",Fixtures.largo(F.vacio),()=>{
    const abre=async(app,k,D)=>{siembra(app,D||{});app.w.openRoutine(k);toca(app,boton(app,"Editar rutina"));await app.espera(30);expect(app.activa()).toBe("editor");};
    test("subir y bajar con botones: el foco se queda en el botón, se anuncia, y en el borde lo dice sin moverse",async app=>{
      await abre(app,E);const l=enEditor(app);expect(l).toEqual(puestos(app,E));
      toca(app,app.$('#editor .ex[data-ex="'+EL+'"] .edt'));const i=l.indexOf(EL),b=t=>app.$$("#editor .edops button").find(x=>txt(x)===t);
      expect(app.$('#editor .ex[data-ex="'+EL+'"] .edt').getAttribute("aria-expanded")).toBe("true");
      toca(app,b("Subir"));await quieto(app);const q=l.slice();q.splice(i,1);q.splice(i-1,0,EL);expect([enEditor(app),puestos(app,E)]).toEqual([q,q]);
      expect(txt(app.doc.activeElement)).toBe("Subir");expect(app.$("#editor .edops").closest(".ex").dataset.ex).toBe(EL);
      toca(app,b("Bajar"));await quieto(app);expect(puestos(app,E)).toEqual(l);expect(app.leer("rp_rutinas")).toBe(null);
      /* el ultimo no baja, el primero no sube, y el primero de entrenar no pasa a calentar si no sirve para eso */
      const tope=(id,t)=>{toca(app,app.$('#editor .ex[data-ex="'+id+'"] .edt'));const x=b(t);expect([id,x.getAttribute("aria-disabled")]).toEqual([id,"true"]);toca(app,x);expect(puestos(app,E)).toEqual(l);};
      tope(l[l.length-1],"Bajar");tope(l[0],"Subir");tope(PB,"Subir");app.reiniciarMemoria();});
    test("del calentamiento a entrenar, y de vuelta, con un paso",async app=>{
      await abre(app,E);const l=mapa(app,E),W=l.filter(x=>/\^$/.test(x)).length,id=l[W-1].slice(0,-1),b=t=>app.$$("#editor .edops button").find(x=>txt(x)===t);
      toca(app,app.$('#editor .ex[data-ex="'+id+'"] .edt'));toca(app,b("Bajar"));await quieto(app);expect(mapa(app,E)).toEqual(l.map(x=>x===id+"^"?id:x));
      toca(app,b("Subir"));await quieto(app);expect(mapa(app,E)).toEqual(l);app.reiniciarMemoria();});
    test("quitar, y deshacerlo; el último de entrenar no sale y dice por qué",async app=>{
      siembra(app,{});const k=app.w.guardaRutina({name:"Corta",group:"Gimnasio",list:["caminadora",PB,RM]});app.w.openRoutine(k);toca(app,boton(app,"Editar rutina"));await app.espera(30);
      const quita=id=>{toca(app,app.$('#editor .ex[data-ex="'+id+'"] .edt'));toca(app,app.$$("#editor .edops button").find(x=>txt(x)==="Quitar"));};
      quita(PB);await quieto(app);expect(enEditor(app)).toEqual(["caminadora",RM]);await deshaz(app);expect(enEditor(app)).toEqual(["caminadora",PB,RM]);expect(app.activa()).toBe("editor");
      quita(PB);await quieto(app);quita(RM);expect(txt(app.$("#toast"))).toContain("Es el último ejercicio principal");expect(puestos(app,k)).toEqual(["caminadora",RM]);app.reiniciarMemoria();});
    test("arrastrar por el asa lo deja donde se suelta, también desde uno abierto; tocarla sin moverla no cambia nada",async app=>{
      await abre(app,E);const l=puestos(app,E),i=l.indexOf(FP);
      const asa=id=>app.$('#editor .ex[data-ex="'+id+'"] .edasa'),ev=(t,el,y)=>el.dispatchEvent(new app.w.PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,button:0,clientX:20,clientY:y}));
      const lleva=(id,n,fin)=>{const a=asa(id),f=a.closest(".ex");f.scrollIntoView({block:"center",behavior:"instant"});const r=a.getBoundingClientRect(),y=r.top+r.height/2,o=app.$('#editor .ex[data-ex="'+n+'"]').getBoundingClientRect();
        ev("pointerdown",a,y);expect(f.classList.contains("coge")).toBe(true);ev("pointermove",app.doc,(o.top+o.height/2)+(o.top>r.top?2:-2));ev(fin||"pointerup",app.doc,o.top);};
      lleva(FP,"press_hombro_db");const q=l.slice();q.splice(i,1);q.splice(l.indexOf("press_hombro_db"),0,FP);expect([enEditor(app),puestos(app,E)]).toEqual([q,q]);
      expect(app.$$("#editor .ex").filter(x=>x.style.transform||x.classList.contains("coge"))).toEqual([]);
      await deshaz(app);expect(puestos(app,E)).toEqual(l);
      /* si el sistema corta el gesto, se queda donde estaba */
      lleva(FP,"press_hombro_db","pointercancel");expect(puestos(app,E)).toEqual(l);
      const a=asa(FP),y=a.getBoundingClientRect().top+5;ev("pointerdown",a,y);ev("pointerup",app.doc,y);expect(puestos(app,E)).toEqual(l);
      /* con otra fila abierta, se cierra y se arrastra igual */
      toca(app,app.$('#editor .ex[data-ex="'+PB+'"] .edt'));lleva(FP,PB);expect(puestos(app,E).indexOf(FP)<puestos(app,E).indexOf(PB)).toBe(true);expect(app.$("#editor .edops")).toBe(null);app.reiniciarMemoria();});
    test("en ancho y con el teléfono tumbado sigue en una columna, sin salirse, y todo se puede tocar",async app=>{
      const fr=app.frame.style,w0=fr.width,h0=fr.height,mal=[];
      try{for(const [w,h] of [[320,640],[390,844],[640,900],[768,1024],[844,390],[1366,768]]){fr.width=w+"px";fr.height=h+"px";await app.espera(60);await abre(app,E);toca(app,app.$('#editor .ex[data-ex="'+EL+'"] .edt'));app.quieto();
        const que=w+"x"+h+": ",x=app.$$("#editor .ex").map(e=>Math.round(e.getBoundingClientRect().left)),d=app.doc.documentElement;
        if(new Set(x).size!==1)mal.push(que+"más de una columna");if(d.scrollWidth>d.clientWidth)mal.push(que+"se sale");
        app.$$("#editor .edt,#editor .edasa,#editor .edops button").forEach(b=>{const r=b.getBoundingClientRect();if(r.width<44||r.height<44)mal.push(que+(txt(b)||"asa")+" "+Math.round(r.width)+"x"+Math.round(r.height));});}}
      finally{fr.width=w0;fr.height=h0;await app.espera(60);app.reiniciarMemoria();}
      expect(mal).toEqual([]);});
    test("agregar desde la rutina: entra en su sitio, dice por qué, y de ahí se mueve o se turna con el que hace lo mismo",async app=>{
      siembra(app,{});app.w.openRoutine(E);app.w.agregaYPinta(E,"press_frances");await quieto(app);const f=app.$('#routine .ex[data-ex="press_frances"]');
      expect(txt(f.querySelector(".exsitio p"))).toBe("Va junto a Extensión de tríceps en polea: los dos trabajan el tríceps.");expect(txt(app.$("#toast"))).toMatch(/agregado · ahora ~\d+ min/);
      toca(app,app.$$("#routine .exsitio button").find(b=>/^Turnarlo con/.test(txt(b))));await quieto(app);
      expect(puestos(app,E)).not.toContain("press_frances");expect(app.w.altDe(E,"extension_triceps_polea")).toEqual(["press_frances"]);
      await deshaz(app);expect(puestos(app,E)).toContain("press_frances");
      app.w.quitaDeRutina(E,"press_frances");app.w.openRoutine(E);app.w.agregaYPinta(E,"press_frances");
      toca(app,app.$$("#routine .exsitio button").find(b=>txt(b)==="Mover"));await app.espera(30);expect(app.activa()).toBe("editor");expect(app.$("#editor .edops").closest(".ex").dataset.ex).toBe("press_frances");
      /* al volver a entrar, el porque ya no esta: se dijo una vez */
      app.w.openRoutine(E);expect(app.$("#routine .exsitio")).toBe(null);app.reiniciarMemoria();});
    test.pintado("al agregar, la vista va hasta él aunque quede lejos; y un opcional que no está puesto no ofrece «Quitar»",async app=>{
      siembra(app,{});app.w.openRoutine(E);const opc=()=>app.$$("#routine .ex.off"),chips=()=>opc().map(x=>x.querySelectorAll(".chip").length);expect(opc().length>1).toBe(true);expect(chips().some(Boolean)).toBe(false);
      app.w.scrollTo(0,99999);await app.espera(60);
      /* el desplazamiento suave no avanza en el arnes: se mira adonde se pidio ir */
      const W=app.w,ir=W.scrollTo,a=[];W.scrollTo=function(o){if(o&&o.top!==undefined)a.push(o.top);return ir.apply(W,arguments);};
      try{W.agregaYPinta(E,"press_frances");await app.hasta(()=>a.length,3000,"que vaya al agregado");app.quieto();await app.hasta(()=>!app.$("#routine.flip"),3000,"que acabe de deslizarse");}finally{W.scrollTo=ir;}
      const f=app.$('#routine .ex[data-ex="press_frances"]'),r=f.getBoundingClientRect(),d=W.scrollY-a[0];/* entero, con su porque, por encima del boton fijo */
      expect([f.classList.contains("off"),a.length,r.top+d>=0,r.bottom+d<=W.innerHeight-app.$("#routCta").offsetHeight]).toEqual([false,1,true,true]);expect(chips().some(Boolean)).toBe(false);
      /* desde el + de la lista no se mueve: se puede agregar otro */
      app.w.scrollTo(0,99999);await app.espera(60);const id=opc()[0].dataset.ex,y=app.w.scrollY;app.w.agregaYPinta(E,id,true);await quieto(app);expect(app.w.scrollY<=y&&y-app.w.scrollY<200).toBe(true);app.reiniciarMemoria();});
    test("con agregados de antes mal puestos, la rutina ofrece ordenar: enseña el cambio, y nada se mueve hasta aceptarlo",async app=>{
      siembra(app,{rp_extras:{[E]:["pec_deck"]}});const l=puestos(app,E);app.w.openRoutine(E);expect(txt(app.$("#routine .ordena"))).toContain("iría mejor en otro sitio");
      toca(app,app.$("#routine .ordena button"));expect(app.$$("#planBody .ordl li.mov").map(x=>txt(x.querySelector("span")))).toEqual([app.ev("EX").pec_deck.name]);expect(app.$$("#planBody .ordl li")).toHaveLength(l.length);
      toca(app,boton(app,"Dejarla así","#planov"));await sinHojas(app);expect([puestos(app,E),app.leer("rp_rutinas")]).toEqual([l,null]);
      toca(app,app.$("#routine .ordena button"));toca(app,boton(app,"Ordenar","#planov"));await sinHojas(app);await quieto(app);
      const q=puestos(app,E);expect(q.indexOf("pec_deck")).toBe(q.indexOf("cruce_poleas")+1);expect(app.$("#routine .ordena")).toBe(null);
      await deshaz(app);expect(puestos(app,E)).toEqual(l);
      /* en una sin agregados no se dice nada */
      siembra(app,{});RUTS(app).forEach(k=>{app.w.openRoutine(k);expect([k,app.$("#routine .ordena")]).toEqual([k,null]);});app.reiniciarMemoria();});
  });

  escenario("Rutinas · una nueva, en Inicio y en el plan (HU-86)",F.vacio,()=>{
    const nueva=async(app,name,de)=>{enHoja(app);tab(app,"home");toca(app,boton(app,"Nueva rutina"));if(de){app.$("#nrDe").value=de;app.w.nuevaDesde();}
      if(name!=null)app.$("#nrNom").value=name;toca(app,boton(app,"Crear","#planov"));};
    test("vacía: no se guarda hasta tener un ejercicio; salir sin ponerlo no deja nada",async app=>{
      siembra(app,{});const n=RUTS(app).length;await nueva(app,"Torso corto");await sinHojas(app);await app.hasta(()=>app.activa()==="editor",3000,"el editor");
      expect(app.leer("rp_rutinas")).toBe(null);expect(txt(app.$("#editor"))).toContain("Aún no tiene ejercicios");
      toca(app,app.$("#editor .icbtn"));await app.hasta(()=>app.activa()==="home",3000,"Inicio");expect([RUTS(app).length,app.leer("rp_rutinas"),app.ev("borrador")]).toEqual([n,null,null]);
      await nueva(app,"Torso corto");await sinHojas(app);await app.hasta(()=>app.activa()==="editor",3000,"el editor");const k=app.ev("curRoutine");
      app.w.agregaYPinta(k,"curl_barra");app.w.agregaYPinta(k,RM);await quieto(app);expect(enEditor(app)).toEqual([RM,"curl_barra"]);
      toca(app,app.$("#editor .icbtn"));await app.hasta(()=>app.activa()==="home",3000,"Inicio");expect(txt(app.$("#routines"))).toContain("Torso corto");
      /* y sale donde se eligen: el plan de la semana y el registro del calendario */
      app.w.openPlan(0);expect(txt(app.$("#planBody"))).toContain("Torso corto");app.w.closePlan();await sinHojas(app);
      tab(app,"history");app.w.calPick(HOY);app.w.openCalLog();expect(txt(app.$("#planBody"))).toContain("Torso corto");app.w.closePlan();await sinHojas(app);app.reiniciarMemoria();});
    /* al irse con el nombre a medio escribir, el campo avisa cuando la pantalla ya no esta (HU-109) */
    test("vacía y con el nombre a medio cambiar: salir no falla ni dice que esa rutina no existe; con ejercicios, el nombre se guarda",async app=>{
      const sal=async()=>{const el=app.$("#edNom");el.focus();el.value="Otro nombre";toca(app,app.$("#editor .icbtn"));await app.hasta(()=>app.activa()==="home",3000,"Inicio");el.dispatchEvent(new app.w.Event("change",{bubbles:true}));await app.espera(30);};
      siembra(app,{});await nueva(app,"Torso corto");await sinHojas(app);await app.hasta(()=>app.activa()==="editor",3000,"el editor");await sal();
      expect([app.$("#toast").classList.contains("show"),app.leer("rp_rutinas"),app.ev("borrador")]).toEqual([false,null,null]);
      await nueva(app,"Torso corto");await sinHojas(app);await app.hasta(()=>app.activa()==="editor",3000,"el editor");const k=app.ev("curRoutine");app.w.agregaYPinta(k,"curl_barra");await quieto(app);await sal();
      expect([app.leer("rp_rutinas").r[k].name,txt(app.$("#toast"))]).toEqual(["Otro nombre","Nombre cambiadoDeshacer"]);app.w.toastFuera();app.reiniciarMemoria();});
    test("copiada: trae un nombre que no choca, y se abre para editarla; el nombre que no vale se dice sin cerrar",async app=>{
      siembra(app,{});await nueva(app,null,E);await sinHojas(app);await app.hasta(()=>app.activa()==="editor",3000,"el editor");const k=app.ev("curRoutine");
      expect([app.ev("ROUTINES")[k].name,puestos(app,k)]).toEqual(["Mi Empuje",puestos(app,E)]);
      await nueva(app,"empuje");expect(app.$("#planov").classList.contains("show")).toBe(true);expect(txt(app.$("#toast"))).toContain("Ya tienes una rutina que se llama");
      app.w.nuevaDesde();app.$("#nrNom").value="";app.$("#nrNom").dataset.auto="";app.$("#nrDe").value=E;app.w.nuevaDesde();expect(app.$("#nrNom").value).toBe("Mi Empuje 2");app.w.closePlan();await sinHojas(app);app.reiniciarMemoria();});
    test("borrarla desde el editor lleva a Inicio con Deshacer, que la devuelve; el atrás no vuelve a la borrada",async app=>{
      siembra(app,{});await nueva(app,"<i>Mía</i>",E);await sinHojas(app);await app.hasta(()=>app.activa()==="editor",3000,"el editor");const k=app.ev("curRoutine");expect(app.$("#editor i")).toBe(null);
      toca(app,boton(app,"Borrar esta rutina"));await app.hasta(()=>app.activa()==="home",3000,"Inicio");await app.espera(60);expect(app.w.hayRutina(k)).toBe(false);expect(txt(app.$("#toast"))).toContain("<i>Mía</i> borrada");expect(app.$("#toast i")).toBe(null);
      await deshaz(app);expect(app.w.hayRutina(k)).toBe(true);expect(app.activa()).toBe("home");expect(txt(app.$("#routines"))).toContain("<i>Mía</i>");expect(app.$("#routines i")).toBe(null);app.reiniciarMemoria();});
    test("el nombre se cambia en su campo y se deshace; las de la app se renombran y vuelven a la suya",async app=>{
      siembra(app,{});app.w.openRoutine(E);app.w.openEditor(E);const c=app.$("#edNom");c.value="Pecho";c.dispatchEvent(new app.w.Event("change"));expect(app.ev("ROUTINES")[E].name).toBe("Pecho");
      await deshaz(app);expect([app.ev("ROUTINES")[E].name,app.$("#edNom").value]).toEqual(["Empuje","Empuje"]);
      app.$("#edNom").value="Tirón";app.$("#edNom").dispatchEvent(new app.w.Event("change"));expect(app.$("#edNom").value).toBe("Empuje");
      app.w.guardaRutina({k:E,name:"Pecho"});app.w.pintaEditor();toca(app,boton(app,"Volver a la original"));await quieto(app);expect(app.ev("ROUTINES")[E].name).toBe("Empuje");app.reiniciarMemoria();});
  });

  /* ---------- HU-87: varios para el mismo puesto ---------- */
  escenario("Rutinas · varios ejercicios para el mismo puesto (HU-87)",Fixtures.largo(F.vacio),()=>{
    const RP="remo_polea",RI="remo_invertido",dia=n=>F.fecha(n);
    const reg=(n,k,...s)=>({date:dia(n),k,t:1,sets:s.map(([w,reps])=>({w,reps}))}),his=(n,k,o)=>Object.assign({date:dia(n),key:k,name:"Tirón",exDone:9,exTotal:10,exBase:10,exBaseDone:9,sets:20,min:60},o);
    test("las alternativas elegidas salen las primeras al cambiar, y se eligen de un toque solo por hoy",async app=>{
      siembra(app,{});app.w.openRoutine(E);app.w.openEditor(E,EL);toca(app,app.$$("#editor .edops button").find(b=>txt(b)==="Alternativas"));
      app.$("#altq").value="pec deck inverso";app.w.pintaAlt();const f=()=>app.$('#altList [data-ex="pec_deck_inverso"]');expect(f().getAttribute("aria-checked")).toBe("false");toca(app,f());
      expect(f().getAttribute("aria-checked")).toBe("true");expect(app.w.altDe(E,EL)).toEqual(["pec_deck_inverso"]);app.w.closeSwap();await sinHojas(app);await quieto(app);
      expect(txt(app.$('#editor .ex[data-ex="'+EL+'"]'))).toContain("1 alternativa");
      app.w.openRoutine(E);app.w.startRoutine(EL);await app.espera(320);toca(app,app.$$("#guided button").find(b=>txt(b)==="Cambiar ejercicio"));
      const op=app.$$("#swapBody .planopt");expect(op.map(x=>x.dataset.ex).slice(0,2)).toEqual([EL,"pec_deck_inverso"]);expect(txt(op[1])).toMatch(/Máquina · Nuevo para ti/);
      toca(app,op[1]);await sinHojas(app);await app.espera(60);expect(app.ev("steps[stepi].id")).toBe("pec_deck_inverso");expect(app.leer("rp_session").swapHoy).toEqual({[EL]:"pec_deck_inverso"});expect(app.leer("rp_swaps")).toBe(null);
      /* y mañana, el de siempre */
      app.w.clearSess();expect(puestos(app,E)).toContain(EL);expect(app.w.effList(E)).toContain(EL);app.reiniciarMemoria();});
    /* el programa trae uno o dos por puesto; la biblioteca, los demas */
    test("con la máquina ocupada, la biblioteca completa las opciones: un toque la crea entera y se entrena solo por hoy",async app=>{
      const H="press_hombro_db";siembra(app,{});await app.w.bibCarga();app.w.openRoutine(E);app.w.startRoutine(H);await app.espera(320);
      toca(app,app.$$("#guided button").find(b=>txt(b)==="Cambiar ejercicio"));const l=app.$$("#cambioBib .planopt");
      expect(l.length>=3&&l.length<=6).toBe(true);expect(app.$("#cambioBib details").open).toBe(true);
      expect(txt(l[0])).toContain("Press de hombro en máquina");expect(txt(l[0])).toMatch(/Máquina · Nuevo para ti/);
      const antes=Object.keys(app.w.loadCustom());toca(app,l[0]);await sinHojas(app);await app.espera(60);
      const id=app.ev("steps[stepi].id"),c=app.w.loadCustom();expect(Object.keys(c).filter(x=>antes.indexOf(x)<0)).toEqual([id]);
      expect(app.leer("rp_session").swapHoy).toEqual({[H]:id});expect([c[id].zona,c[id].eq,c[id].pat,c[id].steps.length>1,!!c[id].fig]).toEqual(["delt_anterior","maquina","empuje_v",true,true]);
      /* ya creada, la proxima vez sale entre los parecidos y no otra vez de la biblioteca */
      app.w.openSwap(E,H);expect(!!app.$('#swapBody .planopt[data-ex="'+id+'"]')).toBe(true);expect(app.$$("#cambioBib .planopt").map(txt).some(t=>t.includes("Press de hombro en máquina"))).toBe(false);
      app.w.closeSwap();await sinHojas(app);app.reiniciarMemoria();});
    /* con el banco ocupado, la hoja enseñaba solo flexiones y las maquinas quedaban plegadas debajo */
    const APT=/^(maquina|polea|barra|mancuerna)$/,eqDe=(app,x)=>x.dataset.bib?app.w.BIB.find(b=>b.s===x.dataset.bib).eq:(app.ev("ZONAS")[x.dataset.ex]||{}).eq,
      aLaVista=app=>app.$$("#swapBody .planopt").filter(x=>x.checkVisibility()),claveDe=x=>x.dataset.ex||x.dataset.bib;
    test("en el gimnasio, lo que se hace con máquina, polea, barra o mancuernas sale a la vista y delante de las flexiones",async app=>{
      siembra(app,{});await app.w.bibCarga();app.w.openRoutine(E);
      for(const [o,sin,mia,una] of [["press_banca_db","flexiones","fondos_banco",/^Press de pecho en máquina/],["fondos_paralelas","fondos_banco","flexiones",/^Press cerrado en máquina Smith/]]){
        app.ev("hojaT=-Infinity");app.w.openSwap(E,o);const v=aLaVista(app),l=v.map(claveDe);
        expect([o,l[0],APT.test(eqDe(app,v[1])),app.$("#cambioBib details").open]).toEqual([o,o,true,true]);expect(txt(v[1])).toMatch(una);
        /* las del programa siguen, detras; y en la propia biblioteca el aparato va antes que el suelo */
        const q=v.filter(x=>x.dataset.bib).map(x=>APT.test(eqDe(app,x)));expect([o,l.indexOf(sin)>v.map(x=>!!x.dataset.bib).lastIndexOf(true)]).toEqual([o,true]);
        expect([o,q.filter(Boolean).length>=3,q.indexOf(false)<0||q.indexOf(false)>=3]).toEqual([o,true,true]);
        /* la que eligio la persona va por delante de todo */
        expect(app.w.ponAlt(E,o,[mia])).toEqual({ok:true});app.w.pintaCambio(E,o);const w=aLaVista(app);expect(w.map(claveDe).slice(0,2)).toEqual([o,mia]);expect(txt(w[2])).toMatch(una);expect(app.w.ponAlt(E,o,[])).toEqual({ok:true});
        app.w.closeSwap();await sinHojas(app);}
      app.reiniciarMemoria();});
    test("ningún puesto de las rutinas de gimnasio esconde lo que tiene aparato",async app=>{
      siembra(app,{});await app.w.bibCarga();const R=app.ev("ROUTINES"),mal=[];let con=0;app.w.openRoutine(E);app.w.openSwap(E,"press_banca_db");
      for(const k of [E,T,P])for(const o of R[k].list){app.w.pintaCambio(k,o);const todas=app.$$("#swapBody .planopt").filter(x=>x.dataset.ex!==o);
        if(!todas.some(x=>APT.test(eqDe(app,x))))continue;con++;
        if(!todas.filter(x=>x.checkVisibility()).slice(0,1).some(x=>APT.test(eqDe(app,x))))mal.push(k+" · "+o+": "+todas.filter(x=>x.checkVisibility()).map(claveDe).join(", "));}
      expect(mal).toEqual([]);expect(con>=20).toBe(true);app.w.closeSwap();await sinHojas(app);app.reiniciarMemoria();});
    /* HU-99: «maquina» no es una maquina. Con el jalon ocupado salia antes el remo, que es otro ejercicio,
       y las negativas, que pocos pueden, porque la asistida «pide el mismo aparato» */
    test("con el jalón ocupado, lo primero es lo que hace lo mismo en otra máquina: la dominada asistida, antes que un remo o las negativas",async app=>{
      siembra(app,{});await app.w.bibCarga();const J="jalon_pecho",ve=()=>{app.ev("hojaT=-Infinity");app.w.openRoutine(T);app.w.openSwap(T,J);return aLaVista(app).map(claveDe);};
      let l=ve();expect(l.slice(0,3)).toEqual([J,"assisted-pull-up","assisted-chin-up"]);expect([l.indexOf("negative-pull-up")>2,l.indexOf("remo_polea")>2]).toEqual([true,true]);
      /* otro agarre del jalon es la misma maquina: no va antes que ninguno de los que la dejan libre */
      const en=x=>l.indexOf(x)<0?99:l.indexOf(x);expect(en("close-grip-lat-pulldown")>en("negative-pull-up")).toBe(true);
      /* y la segunda vez, ya creada, sigue la primera; no llevar peso no la saca */
      toca(app,app.$('#swapBody [data-bib="assisted-pull-up"]'));await sinHojas(app);await app.espera(60);const [id]=Object.keys(app.leer("rp_custom"));expect(app.w.ocupa(T,J)).toBe(id);
      app.w.jset("rp_session",null);app.w.mergeCustom();l=ve();expect(l[0]).toBe(J);expect(l.indexOf(id)>0&&l.indexOf(id)<l.indexOf("remo_polea")).toBe(true);app.w.closeSwap();await sinHojas(app);
      /* en «Alternativas», lo mismo */
      app.w.openEditor(T,J);app.w.openAlt(J);const a=app.$$("#altList .planopt").map(claveDe);expect(a[0]).toBe(id);expect(a.indexOf("assisted-chin-up")<a.indexOf("negative-pull-up")).toBe(true);app.w.closeSwap();await sinHojas(app);app.reiniciarMemoria();});
    /* HU-101: con la prensa ocupada, lo primero era una mancuerna que se sostiene con las manos, y la
       sentadilla con cinturón, que es otra máquina y carga lo mismo, quedaba plegada */
    test("en un puesto pesado de pierna, las máquinas y barras que cargan parecido van a la vista y antes que lo que limita el agarre",async app=>{
      siembra(app,{});await app.w.bibCarga();app.w.openRoutine(P);
      /* las que hacen lo mismo y estan a la vista, en orden: P si es maquina o barra, m si es mancuerna. Las avanzadas van al final, como siempre */
      const pat=x=>x.dataset.ex?app.w.patronDe(x.dataset.ex):app.w.BIB.find(b=>b.s===x.dataset.bib).pat,
        ve=async o=>{app.ev("hojaT=-Infinity");app.w.openSwap(P,o);const v=aLaVista(app),r={l:v.map(claveDe),q:v.slice(1).filter(x=>pat(x)===app.w.patronDe(o)&&!/Avanzado/.test(txt(x))).map(x=>({maquina:"P",barra:"P",mancuerna:"m"})[eqDe(app,x)]||"").join("")};
          app.w.closeSwap();await sinHojas(app);await app.espera(60);return r;};
      /* HU-108: y tras la Smith, la búlgara y la zancada, que con una pierna las acaba la pierna y no el agarre */
      expect((await ve("prensa_inclinada")).l.slice(0,5)).toEqual(["prensa_inclinada","sentadilla_smith","sentadilla_bulgara","zancadas_db","belt-squat"]);
      /* un hip thrust con mancuerna la lleva en la cadera, no en las manos: se queda donde estaba */
      expect((await ve("maquina_gluteo")).l).toEqual(["maquina_gluteo","hip_thrust_db"]);
      for(const o of ["prensa_inclinada","hack_squat"]){const q=(await ve(o)).q;expect([o,q,/^P/.test(q),/m.*P/.test(q)]).toEqual([o,q,true,false]);}
      /* la que eligio la persona sigue delante, aunque sea con mancuerna; y arriba del cuerpo las mancuernas pesan */
      expect(app.w.ponAlt(P,"prensa_inclinada",["sentadilla_goblet"])).toEqual({ok:true});const l=(await ve("prensa_inclinada")).l;expect(l[1]).toBe("sentadilla_goblet");expect(l).toContain("belt-squat");
      expect(app.w.parecidosBib(E,"press_banca_db").map(b=>b.eq)).toContain("mancuerna");app.reiniciarMemoria();});
    /* HU-108: con la prensa ocupada no salian la búlgara, que es un opcional de esa rutina, ni la zancada: cuentan por lado y su gesto se llama de otra forma */
    const PI="prensa_inclinada",HK="hack_squat",BU="sentadilla_bulgara",ZA="zancadas_db",SM="sentadilla_smith",CO="sentadilla_goblet",sub=(app,id)=>txt(app.$('#swapBody [data-ex="'+id+'"] .optsub')),
      hoja=async(app,k,o)=>{app.ev("hojaT=-Infinity");app.w.openRoutine(k);app.w.openSwap(k,o);const r={v:aLaVista(app).map(claveDe),t:app.$$("#swapBody .planopt").map(claveDe)};return r;},cierraC=async app=>{app.w.closeSwap();await sinHojas(app);await app.espera(60);};
    test("en la prensa y el hack squat, tras la Smith van la búlgara, que es un opcional de la rutina, y la zancada; la copa, detrás",async app=>{
      siembra(app,{});await app.w.bibCarga();
      let h=await hoja(app,P,PI);expect(h.v.slice(0,4)).toEqual([PI,SM,BU,ZA]);expect(h.t.indexOf(CO)>h.t.indexOf(ZA)).toBe(true);
      expect([sub(app,BU),sub(app,ZA),sub(app,SM)].map(t=>/^Opcional de esta rutina · /.test(t))).toEqual([true,false,false]);await cierraC(app);
      h=await hoja(app,P,HK);expect(h.v).toEqual([HK,SM,BU]);expect([ZA,CO,PI].map(x=>h.t.includes(x))).toEqual([true,true,false]);expect(h.t.indexOf(CO)>h.t.indexOf(ZA)).toBe(true);await cierraC(app);
      /* el que ya se hizo mas veces no pasa delante de la Smith */
      siembra(app,{rp_logs:{[BU]:[reg(4,P,[12,10])],[ZA]:[reg(4,P,[12,10])]}});h=await hoja(app,P,PI);expect(h.v.slice(0,4)).toEqual([PI,SM,BU,ZA]);await cierraC(app);
      /* sin gesto pesado de rodilla no se cuelan: ni en la extension, ni en el gluteo, ni en la sentadilla de Casa */
      expect([[P,"extension_cuadriceps"],[P,"maquina_gluteo"],[A,"sentadilla_silla"]].map(([k,o])=>app.w.candidatosCambio(k,o).filter(x=>x===BU||x===ZA||x==="zancada_estatica"))).toEqual([[],[],[]]);
      /* en «Alternativas», en el mismo orden */
      app.w.openRoutine(P);app.w.openEditor(P,PI);app.w.openAlt(PI);expect(app.$$("#altList .planopt").map(claveDe).slice(0,4)).toEqual([SM,BU,ZA,CO]);app.w.closeSwap();await sinHojas(app);app.reiniciarMemoria();});
    test("la sentadilla con mancuernas y la copa con talones elevados se sujetan con las manos: la que sale va detrás de todo lo que no limita el agarre, y ya creada también",async app=>{
      siembra(app,{});await app.w.bibCarga();const DS="dumbbell-squat";expect(["heel-elevated-goblet-squat",DS].map(x=>app.ev("limitaAgarre")(app.w.BIB.find(b=>b.s===x),PI))).toEqual([true,true]);
      for(const o of [PI,HK]){const l=app.w.parecidosBib(P,o);expect([o,l.map(b=>b.s).indexOf(DS),l.length]).toEqual([o,l.length-1,6]);expect(l.filter(b=>app.ev("limitaAgarre")(b,o)).map(b=>b.s)).toEqual([DS]);}
      let h=await hoja(app,P,PI);const i=x=>h.t.indexOf(x);expect(h.t.slice(-2)).toEqual([DS,CO]);expect(["belt-squat","landmine-squat","single-leg-box-squat","squat"].filter(x=>i(x)<0||i(x)>i(DS))).toEqual([]);
      toca(app,app.$('#swapBody [data-bib="'+DS+'"]'));await sinHojas(app);await app.espera(60);const [id]=Object.keys(app.leer("rp_custom"));app.w.jset("rp_session",null);app.w.mergeCustom();
      const c=app.w.candidatosCambio(P,PI);expect([SM,BU,ZA].filter(x=>c.indexOf(x)<0||c.indexOf(x)>c.indexOf(id))).toEqual([]);h=await hoja(app,P,PI);expect(h.v.slice(0,4)).toEqual([PI,SM,BU,ZA]);expect(i(id)>i("belt-squat")).toBe(true);
      await cierraC(app);app.reiniciarMemoria();});
    /* HU-127: en casa el botón solo salía si la rutina traía otro, y «Alternativas» sí ofrecía. La regla es una, y el botón sale si la hoja va a tener algo */
    const CB="abduccion_banda",PA="banda_pull_apart",RF="reverse_fly",RE="rotacion_externa_db",RD="remo_db",RIn="remo_inclinado",FPa="flexiones_pared",SS="sentadilla_silla",CR="cuello_rostro",PC="postura_completa",
      fuera=app=>Object.keys(app.ev("ROUTINES")).filter(k=>app.ev("ROUTINES")[k].group!=="Gimnasio"),puestos=(app,k)=>app.ev("ROUTINES")[k].list.concat(app.ev("ROUTINES")[k].extras||[]),
      conBoton=(app,k,id)=>{app.ev("curRoutine=\""+k+"\";conBib={}");return app.w.accionesEj({id:id}).includes("Cambiar ejercicio");},
      /* lo que hay para elegir en cada hoja, sin abrirla: son cientos */
      ofrece=(app,k,o)=>{app.w.pintaCambio(k,o);return app.$$("#swapBody .planopt").map(claveDe).filter(x=>x!==app.w.ocupa(k,o));},
      alterna=(app,k,o)=>{app.ev("curRoutine=\""+k+"\";altId=\""+o+"\"");app.$("#swapBody").innerHTML='<input id="altq"><div id="altList"></div>';app.w.pintaAlt();return app.$$("#altList .planopt").map(claveDe);};
    test("en casa «Cambiar ejercicio» sale en todo el que tiene con qué cambiarse, y solo en esos: nunca abre una hoja vacía",async app=>{
      const mal=[];let si=0,no=0;
      for(const D of [{},{rp_prefs:{goal:"salud",material:"casa",equipo:["mancuerna"]}},{rp_prefs:{goal:"salud",material:"casa",equipo:[]}},{rp_excluidos:ex(RIn,"flexiones","sentadilla_goblet"),rp_extras:{[B]:["extension_triceps_db"]}}]){
        siembra(app,D);await app.w.bibCarga();for(const k of fuera(app)){for(const id of app.w.effList(k)){const o=app.w.origenDe(k,id),b=conBoton(app,k,id),l=ofrece(app,k,o);b?si++:no++;if(b!==l.length>0)mal.push([k,id,b,l.join()]);}}}
      expect(mal).toEqual([]);expect(si>40&&no>40).toBe(true);
      siembra(app,{});for(const [k,id] of [[B,RD],[A,CB],[B,PA],[CR,RF],[PC,RF],[A,"dead_bug"]])expect([id,conBoton(app,k,id)]).toEqual([id,true]);
      for(const [k,id] of [[A,"press_hombro_db"],[B,"elevaciones_laterales"],[B,"bird_dog"],[Q,"pallof_banda"],[Q,"caminata_granjero"],[Q,"equilibrio_unipodal"],[Q,"marcha_sitio"]])expect([id,conBoton(app,k,id)]).toEqual([id,false]);
      app.reiniciarMemoria();});
    test("en casa «Alternativas» y «Cambiar ejercicio» ofrecen lo mismo: una sola regla",async app=>{
      siembra(app,{});await app.w.bibCarga();const mal=[];
      for(const k of fuera(app)){const dec=app.ev("ROUTINES")[k].swaps||{};for(const o of app.ev("ROUTINES")[k].list){const c=ofrece(app,k,o).filter(x=>!(dec[o]||[]).includes(x));
        const a=alterna(app,k,o);if(a.slice().sort().join()!==c.slice().sort().join())mal.push([k,o,a.join(),c.join()]);}}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
    test("en casa un calentamiento solo se cambia por otro, abrir el hombro no es girarlo, y nada pide peso por uno que no lo lleva",async app=>{
      siembra(app,{});await app.w.bibCarga();const X=app.ev("EX"),mal=[],cal=id=>X[id].tag==="calent";
      for(const k of fuera(app))for(const o of puestos(app,k)){const dec=(app.ev("ROUTINES")[k].swaps||{})[o]||[];app.w.candidatosCambio(k,o).filter(x=>!dec.includes(x)).forEach(x=>{
        if(cal(o)&&!cal(x)||X[x].load&&!X[o].load&&!cal(o)||(x===RE)!==(o===RE)||app.w.sinAparatos(k).includes(app.ev("ZONAS")[x].eq))mal.push([k,o,x]);});}
      expect(mal).toEqual([]);expect(app.w.candidatosCambio(B,PA)).toEqual(["vuelos_posteriores_ligeros"]);expect(app.w.candidatosCambio(CR,RF)).toEqual([PA]);
      /* tampoco en «Alternativas» del gimnasio, que lo ofrecia por el pec deck inverso */
      for(const [k,o,x] of [[T,"pec_deck_inverso",RE],[E,RE,"pec_deck_inverso"]]){expect([o,alterna(app,k,o).includes(x)]).toEqual([o,false]);}
      app.reiniciarMemoria();});
    test("en casa, el que exige más lo dice y va detrás de los que no; en el gimnasio no se dice nada",async app=>{
      siembra(app,{});await app.w.bibCarga();const R=app.ev("ROUTINES"),dice=x=>/Más exigente · /.test(txt(app.$('#swapBody [data-ex="'+x+'"] .optsub,#swapBody [data-bib="'+x+'"] .optsub')));
      for(const k of [A,B,Q])for(const o of Object.keys(R[k].harder)){ofrece(app,k,o);expect([k,o,dice(R[k].harder[o]),dice(o)]).toEqual([k,o,true,false]);}
      /* el remo a una mano va apoyado y el inclinado no; el mismo aviso en «Alternativas» */
      let l=ofrece(app,B,RD);expect([l.length>1,l.indexOf(RIn),dice(RIn)]).toEqual([true,l.length-1,true]);alterna(app,B,RD);expect(dice(RIn)).toBe(true);
      for(const [k,o] of [[A,"zancada_estatica"],[A,FPa],[A,SS]]){l=ofrece(app,k,o);expect([o,l.length>1,l.filter(x=>!dice(x))]).toEqual([o,true,[]]);}
      /* de la pared se pasa a las rodillas, y no al suelo; de la silla, al aire antes que con peso */
      expect(ofrece(app,A,FPa)).toEqual(["knee-push-up","flexiones"]);expect(ofrece(app,A,SS).slice(0,2)).toEqual(["sentadilla_aire","sentadilla_goblet"]);
      const TR="extension_triceps_db";siembra(app,{rp_extras:{[B]:[TR]}});l=ofrece(app,B,TR);expect([l.length,l.indexOf("chair-dip"),l.map(dice)]).toEqual([2,1,[false,true]]);
      /* ya en el dificil, volver al facil no exige mas, ni el de ahora lleva la marca */
      siembra(app,{rp_swaps:{[A]:{[FPa]:"flexiones"}}});ofrece(app,A,FPa);expect([dice(FPa),dice("flexiones")]).toEqual([false,false]);
      siembra(app,{});for(const k of [P,E,T])for(const o of R[k].list){ofrece(app,k,o);expect([o,txt(app.$("#swapBody")).includes("Más exigente")]).toEqual([o,false]);}
      app.reiniciarMemoria();});
    /* de pie con la mano en la pared, sentada o acostada no es lo mismo que sin apoyo, inclinada o en el suelo; y nada que sea dejarse caer */
    test("en casa, de lo que va apoyado a lo que no se avisa, también en uno propio de la biblioteca; con objetivo salud nunca se ofrece colgarse de una puerta",async app=>{
      const dice=x=>/Más exigente · /.test(txt(app.$('#swapBody [data-ex="'+x+'"] .optsub,#swapBody [data-bib="'+x+'"] .optsub')));
      siembra(app,{rp_prefs:{goal:"salud"}});await app.w.bibCarga();
      let l=ofrece(app,A,"abduccion_banda");expect([l.length>2,l.filter(x=>!dice(x))]).toEqual([true,[]]);
      for(const [k,o] of [[B,"remo_banda"],[B,RD],["postura_completa",RIn]]){l=ofrece(app,k,o);expect([o,l.length>0,l.includes("doorway-row")]).toEqual([o,true,false]);}
      ofrece(app,B,PA);expect(dice("vuelos_posteriores_ligeros")).toBe(true);
      const N=x=>app.ev("exigeDe")(x);expect(["wall_angels","extension_toracica","remo_banda","remo_inclinado","peso_muerto_rumano_db","zancadas_db","reverse_fly"].map(N)).toEqual([0,1,0,2,2,2,2]);
      /* uno propio lleva lo que pide el suyo de la biblioteca */
      const b=app.w.BIB.find(x=>x.dif===3&&!x.yaEs);siembra(app,{rp_custom:{cx_pica:{name:"Uno mío",type:"reps",sets:3,reps:8,steps:["Haz."],fig:b.s,custom:true}}});expect(N("cx_pica")).toBe(3);
      app.reiniciarMemoria();});
    test("si la biblioteca llega con el ejercicio a la vista, el botón no aparece bajo el dedo: sale al volver a él",async app=>{
      siembra(app,{});await app.w.bibCarga();const W=app.w.BIB,carga=app.w.bibCarga;let pide=0;const bot=()=>app.$$("#guided button").some(b=>txt(b)==="Cambiar ejercicio");
      try{app.w.BIB=undefined;app.w.bibCarga=()=>{pide++;return Promise.resolve([]);};app.w.openRoutine(A);app.w.startRoutine(CB);expect([bot(),pide>0]).toEqual([false,true]);
        app.w.BIB=W;app.w.renderStep();expect(bot()).toBe(false);app.w.openRoutine(A);app.w.startRoutine(CB);expect(bot()).toBe(true);
        /* lo que trae la app no espera a nadie */
        app.w.BIB=undefined;app.w.openRoutine(B);app.w.startRoutine(RD);expect(bot()).toBe(true);
        /* en el gimnasio, con la maquina ocupada, tampoco */
        app.w.openRoutine(E);app.w.startRoutine("press_hombro_db");expect(bot()).toBe(true);}
      finally{app.w.BIB=W;app.w.bibCarga=carga;}app.reiniciarMemoria();});
    test("el relevo ocupa el puesto: las aperturas con banda por los pájaros no se van al calentamiento",async app=>{
      siembra(app,{rp_swaps:{[PC]:{[RF]:PA}}});const b=app.w.routineBuckets(PC),n=app.w.progDose(PC,RF,null).sets,i=app.ev("ROUTINES")[PC].list.indexOf(RF);
      expect([b.cal.some(x=>x.id===PA),b.ent.some(x=>x.id===PA),app.w.effList(PC).indexOf(PA),app.w.doseHoy(PC,PA).sets,app.w.puestosFijos(PC)[i].w]).toEqual([false,true,i,n,false]);
      app.w.openRoutine(PC);const g=app.$('#routine .ex[data-ex="'+PA+'"]').closest(".exgroup");expect(txt(g.querySelector("h2"))).toBe("Entrenamiento");app.reiniciarMemoria();});
    test("con molestia en lo que cargan no salen ni la búlgara ni la zancada; con una molestia de brazo, sí",async app=>{
      for(const [duele,salen] of [[HK,false],[PI,false],["extension_cuadriceps",false],[BU,false],["maquina_gluteo",false],["curl_barra",true]])for(const o of [PI,HK]){
        siembra(app,{rp_pain:{[duele]:[AYER]}});const c=app.w.candidatosCambio(P,o);expect([duele,o,c.includes(BU),c.includes(ZA),c.includes(SM)]).toEqual([duele,o,salen,salen,true]);}
      app.reiniciarMemoria();});
    test("elegir la búlgara que era opcional: una sola vez en la lista, en los opcionales y en el guiado, con las series del puesto; mañana, la prensa",async app=>{
      siembra(app,{});await app.w.bibCarga();const veces=id=>app.$$('#routine .ex[data-ex="'+id+'"]').length,pasos=id=>{const s=app.w.buildSteps(P).filter(x=>x.id===id);return s.length;},n=app.w.progDose(P,PI).sets;
      app.w.openRoutine(P);expect([veces(BU),veces(PI)]).toEqual([1,1]);await hoja(app,P,PI);toca(app,app.$('#swapBody [data-ex="'+BU+'"]'));await sinHojas(app);await app.espera(60);
      expect(app.leer("rp_session").swapHoy).toEqual({[PI]:BU});expect([app.leer("rp_swaps"),app.leer("rp_extras")]).toEqual([null,null]);
      expect([veces(BU),veces(PI),app.w.effList(P).filter(x=>x===BU).length,app.w.doseHoy(P,BU).sets]).toEqual([1,0,1,n]);
      expect(app.$$("#routine .ex.off").map(x=>x.dataset.ex)).toEqual(["aductores_maquina","abductores_maquina"]);
      /* por lado: la serie es de las dos piernas, y no se repite el ejercicio al final */
      const s=app.w.buildSteps(P).map(x=>x.id),i=s.indexOf(BU);expect(s.slice(i,s.lastIndexOf(BU)+1).every(x=>x===BU)).toBe(true);expect(s).not.toContain(PI);
      /* ocupada en la prensa, el hack no la vuelve a ofrecer, ni se puede agregar otra vez */
      expect(app.w.candidatosCambio(P,HK)).not.toContain(BU);expect((await hoja(app,P,HK)).t).not.toContain(BU);await cierraC(app);
      app.w.ponEnRutina(P,BU);app.w.openRoutine(P);expect([veces(BU),app.w.effList(P).filter(x=>x===BU).length,app.w.buildSteps(P).map(x=>x.id).indexOf(BU)]).toEqual([1,1,i]);
      siembra(app,{});app.w.openRoutine(P);expect([veces(BU),veces(PI)]).toEqual([1,1]);
      /* agregada antes a la rutina, ya tiene su puesto: la prensa no la ofrece, y la zancada si */
      siembra(app,{rp_extras:{[P]:[BU]}});expect([BU,ZA].map(x=>app.w.candidatosCambio(P,PI).includes(x))).toEqual([false,true]);
      /* para siempre: sale de los opcionales y de su propia lista de relevos vuelve la prensa */
      siembra(app,{});app.w.openRoutine(P);app.w.pickSwap(P,PI,BU);await app.espera(60);expect(app.leer("rp_swaps")[P]).toEqual({[PI]:BU});app.w.openRoutine(P);expect([veces(BU),veces(PI)]).toEqual([1,0]);
      const h=await hoja(app,P,PI);expect(h.v.slice(0,4)).toEqual([PI,BU,SM,ZA]);await cierraC(app);app.reiniciarMemoria();});
    test("hecha hoy en el puesto de la prensa, el hack no ofrece otra vez la búlgara, tampoco si se volvió a la prensa",async app=>{
      const S=o=>({rp_session:Object.assign({v:1,key:P,date:HOY,startedAt:Date.now()-6e5,lastAt:Date.now(),stepi:0,src:"guided",log:{[BU]:[{w:12,reps:10,t:1}]}},o)}),en=o=>[BU,ZA].map(x=>app.w.candidatosCambio(P,o).includes(x));
      siembra(app,S({swapHoy:{[PI]:BU}}));expect([en(HK),en(PI)]).toEqual([[false,true],[true,true]]);
      siembra(app,S({cambiados:{[BU]:PI}}));expect([en(HK),en(PI)]).toEqual([[false,true],[true,true]]);app.reiniciarMemoria();});
    test("con la que eligió la persona o con otra puesta hoy, la Smith sigue a la vista y delante de la búlgara",async app=>{
      siembra(app,{});await app.w.bibCarga();app.w.openRoutine(P);expect(app.w.ponAlt(P,PI,[CO])).toEqual({ok:true});let h=await hoja(app,P,PI);expect(h.v.slice(0,5)).toEqual([PI,CO,SM,BU,ZA]);await cierraC(app);
      for(const x of [SM,BU,CO]){siembra(app,{rp_session:{v:1,key:P,date:HOY,startedAt:Date.now(),lastAt:Date.now(),stepi:0,src:"guided",log:{},swapHoy:{[PI]:x}}});h=await hoja(app,P,PI);
        const l=h.v.filter(y=>[PI,SM,BU,ZA].includes(y)||y===x);expect([x,l]).toEqual([x,[PI,x].concat([SM,BU,ZA].filter(y=>y!==x))]);await cierraC(app);}
      app.reiniciarMemoria();});
    /* la misma causa en otros puestos: contar por lado los dejaba fuera */
    test("un opcional de la rutina que hace lo mismo sale antes que lo ajeno, aunque cuente por lado: el curl concentrado en los tres curls",async app=>{
      siembra(app,{});await app.w.bibCarga();
      for(const o of ["curl_barra","curl_predicador","curl_martillo_cruzado"]){const c=app.w.candidatosCambio(T,o);expect([o,c.includes("curl_concentrado")]).toEqual([o,true]);const h=await hoja(app,T,o);expect([o,h.v.indexOf("curl_concentrado")>0,h.v.indexOf("curl_concentrado")<h.t.findIndex(x=>!app.ev("EX")[x])]).toEqual([o,true,true]);await cierraC(app);}
      expect(app.w.candidatosCambio(E,"extension_triceps_polea").slice(0,2)).toEqual(["press_frances","extension_triceps_db"]);app.reiniciarMemoria();});
    test("un remo a una mano de la biblioteca, ya usado una vez, sigue saliendo para el remo en máquina",async app=>{
      siembra(app,{});await app.w.bibCarga();await hoja(app,T,RM);const f=app.$('#swapBody [data-bib="single-arm-cable-row"]');expect(!!f).toBe(true);toca(app,f);await sinHojas(app);await app.espera(60);
      const [id]=Object.keys(app.leer("rp_custom"));expect([app.w.ocupa(T,RM),app.ev("EX")[id].type]).toEqual([id,"reps_side"]);
      app.w.jset("rp_session",null);app.w.mergeCustom();const h=await hoja(app,T,RM);expect([h.t.includes(id),h.t.includes("single-arm-cable-row")]).toEqual([true,false]);await cierraC(app);app.reiniciarMemoria();});
    test("en ningún puesto del gimnasio va la misma estación por delante de otra que hace lo mismo",async app=>{
      siembra(app,{});await app.w.bibCarga();const R=app.ev("ROUTINES"),mal=[];let con=0;
      for(const k of [E,T,P])for(const o of R[k].list){const l=app.w.parecidosBib(k,o).filter(b=>b.eq&&!b.mat&&b.dif<3&&b.p[0]===app.w.musculoDe(o)),e=l.map(b=>app.w.mismaEstacion(b,o));if(e.includes(true)&&e.includes(false)){con++;if(e.lastIndexOf(false)>e.indexOf(true))mal.push(k+" · "+o+": "+l.map(b=>b.s).join(", "));}}
      expect(mal).toEqual([]);expect(con).toBeGreaterThan(2);});
    test("la estación de cada uno: la tabla solo nombra ejercicios que existen, con su aparato, y uno propio sin dibujo no se adivina",async app=>{
      siembra(app,{rp_custom:{u_a:{name:"Máquina rara",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"maquina"},u_b:{name:"Jalón mío",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"maquina",fig:"lat-pulldown"},
        u_c:{name:"Jalón en casa",type:"reps",sets:3,reps:10,rest:60,load:false,zona:"espalda",eq:"banda",fig:"lat-pulldown"}}});await app.w.bibCarga();
      const w=app.w,EX=app.ev("EX"),Z=app.ev("ZONAS"),FS=app.ev("FIGSLUG"),B=w.BIB,mal=[],S=app.ev("ESTACION");
      for(const x in S){const b=B.find(y=>y.s===x),id=b?b.yaEs:Object.keys(FS).find(i=>FS[i]===x)||(EX[x]&&x),q=id?Z[id].eq:b&&b.eq;if(!q||w.estacionDe(id||b)!==S[x].n)mal.push([x,q||"no existe"]);}
      expect(mal).toEqual([]);
      const m=(a,b)=>[w.mismaEstacion(a,b),w.otraEstacion(a,b)];
      expect(m("u_a","jalon_pecho")).toEqual([false,false]);expect(m("u_a","remo_polea")).toEqual([false,true]);expect(m("u_b","jalon_pecho")).toEqual([true,false]);expect(m("u_c","jalon_pecho")).toEqual([false,true]);
      /* lo que se hace sin nada, o con mancuernas y de pie, no ocupa sitio */
      expect([w.estacionDe("flexiones"),w.estacionDe("elevaciones_laterales"),w.estacionDe("remo_banda")]).toEqual(["","",""]);app.reiniciarMemoria();});
    test("si la biblioteca llega con la hoja ya abierta y se pone delante, el toque que iba a otra fila no la elige",async app=>{
      siembra(app,{});await app.w.bibCarga();app.w.openRoutine(E);const B=app.w.BIB,carga=app.w.bibCarga;let llega;
      try{app.w.BIB=undefined;app.w.bibCarga=()=>new Promise(r=>{llega=()=>{app.w.BIB=B;r();};});app.w.openSwap(E,"press_banca_db");expect(aLaVista(app).map(claveDe)).toEqual(["press_banca_db","flexiones"]);
        app.ev("hojaT=sordoT=-Infinity");llega();await null;await null;const v=aLaVista(app);expect(!!v[1].dataset.bib).toBe(true);
        v[1].click();v[v.length-1].click();expect([app.leer("rp_custom"),app.leer("rp_session"),app.$("#swapov").classList.contains("show")]).toEqual([null,null,true]);
        await app.espera(app.ev("SERIE_MS")+20);v[1].click();await sinHojas(app);expect(Object.keys(app.leer("rp_custom")||{})).toHaveLength(1);}
      finally{app.w.BIB=B;app.w.bibCarga=carga;}app.reiniciarMemoria();});
    test("si el cambio por uno de la biblioteca no cabe, tampoco queda creado",async app=>{
      siembra(app,{});await app.w.bibCarga();app.w.openRoutine(E);const s=app.w.parecidosBib(E,"press_hombro_db")[0].s,P=app.w.Storage.prototype,o=P.setItem,n=[];
      app.ev("hojaT=-Infinity");app.w.openSwap(E,"press_hombro_db");app.ev("hojaT=sordoT=-Infinity");
      P.setItem=function(k,v){if(k==="rp_swaps"||k==="rp_session"){n.push(k);throw new Error("QuotaExceededError");}return o.call(this,k,v);};
      try{app.w.tocaCambioBib(E,"press_hombro_db",s,false);await app.espera(80);}finally{P.setItem=o;}
      expect(n.length).toBeGreaterThan(0);expect(app.leer("rp_custom")||{}).toEqual({});expect(txt(app.$("#toast"))).toContain("No cupo");app.reiniciarMemoria();});
    test("los relevos avanzados lo dicen, y fuera del gimnasio no piden peso por uno que no lo lleva",async app=>{
      siembra(app,{});await app.w.bibCarga();const B=app.w.BIB,dif=B.filter(b=>!b.yaEs&&b.dif>2)[0],facil=B.filter(b=>!b.yaEs&&b.dif===1)[0];
      expect(app.w.filaBib(dif,"")).toContain("Avanzado · ");expect(app.w.filaBib(facil,"")).not.toContain("Avanzado");
      const mal=[];Object.keys(app.ev("ROUTINES")).filter(k=>app.ev("ROUTINES")[k].group!=="Gimnasio").forEach(k=>app.w.effList(k,"9999-12-31").filter(id=>!app.ev("EX")[id].load).forEach(id=>app.w.parecidosBib(k,id).filter(b=>b.load).forEach(b=>mal.push([k,id,b.n]))));
      expect(mal).toEqual([]);
      /* fondos con peso y sin el: la misma funcion, asi que se colocan juntos */
      expect(B.filter(b=>/dip$/.test(b.s)&&b.p.indexOf("pecho")>=0).map(b=>b.pat).filter(p=>p!=="empuje_h")).toEqual([]);expect(app.w.patronDe("fondos_paralelas")).toBe("empuje_h");});
    test("en «Alternativas» se marca una de la biblioteca y queda en el puesto; si no cabe, no se crea nada",async app=>{
      const H="press_hombro_db",MAX=app.ev("ALTMAX");siembra(app,{});await app.w.bibCarga();app.w.openRoutine(E);app.w.openEditor(E,H);app.w.openAlt(H);
      const b=()=>app.$$("#altList [data-bib]"),n=b().length;expect(n>=3).toBe(true);expect(txt(app.$("#altList"))).not.toContain("No hay otro");toca(app,b()[0]);
      const l=app.w.misAlt(E,H);expect(l.length).toBe(1);expect(app.$('#altList [data-ex="'+l[0]+'"]').getAttribute("aria-checked")).toBe("true");
      expect(app.doc.activeElement.dataset.ex).toBe(l[0]);
      /* tambien buscando, aunque no haga lo mismo */
      app.$("#altq").value="copa de triceps";app.w.pintaAlt();expect(b().map(txt).some(t=>t.includes("Copa de tríceps"))).toBe(true);
      app.$("#altq").value="";const libres=Object.keys(app.ev("EX")).filter(x=>!app.ev("EX")[x].del&&!app.w.altDe(E,H).concat(app.w.puestosDe(E).map(y=>y.id)).includes(x)&&x!==H).slice(0,MAX-1);
      expect(app.w.ponAlt(E,H,l.concat(libres))).toEqual({ok:true});app.w.pintaAlt();const foto=app.foto();toca(app,b()[0]);
      expect(txt(app.$("#toast"))).toContain("Caben "+MAX);expect(app.foto()).toEqual(foto);app.w.closeSwap();await sinHojas(app);app.reiniciarMemoria();});
    /* HU-115: el segundo toque de uno doble cae donde estaba el primero, sobre lo que acaba de salir */
    test("un toque doble en «Agregar» no empieza la rutina, ni en «Alternativas» marca la primera; un momento después, sí",async app=>{
      const O=()=>app.$("#routine .exadd"),oye=()=>app.ev("sordoT=hojaT=-Infinity"),en=()=>[app.activa(),app.$$(".hoja.show").length,JSON.stringify(app.leer("rp_session"))];
      for(const otra of [true,false]){siembra(app,otra?{rp_session:ses(E,{log:{press_banca_db:ser(10)}})}:{});app.w.openRoutine(A);oye();const id=O().closest(".ex").dataset.ex,a=en();O().click();
        expect(app.w.puestosFijos(A).some(x=>x.id===id)).toBe(true);const f=()=>app.$('#routine .ex[data-ex="'+id+'"] .exstart'),l=JSON.stringify(app.leer("rp_rutinas"));f().click();if(O())O().click();await app.espera(30);
        expect(en()).toEqual(a);expect(JSON.stringify(app.leer("rp_rutinas"))).toBe(l);
        oye();f().click();await app.espera(60);expect(otra?txt(app.$("#planTitle")):app.activa()).toBe(otra?"Tienes Empuje a medias":"guided");app.ev("clearTimer()");if(otra){app.w.closePlan();await sinHojas(app);}}
      const H="press_hombro_db";siembra(app,{});await app.w.bibCarga();app.w.openRoutine(E);app.w.openEditor(E,H);oye();
      app.$$("#editor button").find(b=>txt(b)==="Alternativas").click();const foto=app.foto();
      for(const s of ["#altList .planopt","#altList [data-bib]"]){app.$(s).click();expect(app.foto()).toEqual(foto);}
      oye();app.$("#altList [data-bib]").click();expect(app.w.misAlt(E,H)).toHaveLength(1);app.w.closeSwap();await sinHojas(app);app.reiniciarMemoria();});
    test("lo que propone la biblioteca hace lo mismo y se puede hacer ahí: ni saltos, ni barra por un calentamiento, ni nada difícil en Casa",async app=>{
      siembra(app,{});await app.w.bibCarga();const R=app.ev("ROUTINES"),EX=app.ev("EX"),mal=[];let con=0;
      for(const k of Object.keys(R))for(const id of R[k].list||[]){const l=app.w.parecidosBib(k,id),casa=R[k].group!=="Gimnasio",n={};if(l.length)con++;
        l.forEach(b=>{n[b.eq]=(n[b.eq]||0)+1;const q=k+" "+id+" -> "+b.n;
          if(/burpee|salto|impulso|balanceo/i.test(b.n))mal.push(q+": explosivo");if(EX[id].tag==="calent"&&b.pat!=="cardio")mal.push(q+": por un calentamiento");
          if(b.pat!==app.w.patronDe(id))mal.push(q+": otro movimiento");if(casa&&(b.dif>1||b.mat||app.w.sinAparatos(k).includes(b.eq)))mal.push(q+": no es para Casa");if(n[b.eq]>2)mal.push(q+": tres del mismo aparato");});}
      expect(mal).toEqual([]);expect(con>=20).toBe(true);
      app.w.localStorage.setItem("rp_prefs",JSON.stringify({equipo:["mancuerna"]}));expect(app.w.equipo()).toEqual(["mancuerna"]);
      expect(app.w.parecidosBib(E,"press_hombro_db").map(b=>b.eq).filter(q=>q&&q!=="mancuerna")).toEqual([]);app.reiniciarMemoria();});
    test("cada uno conserva su peso y su historial: lo del uno no pasa al otro",async app=>{
      siembra(app,{rp_logs:{[RM]:[reg(3,T,[50,10],[50,10])],[RP]:[reg(10,T,[30,12])]},rp_history:[his(3,T),his(10,T,{swapHoy:{[RM]:RP}})]});
      expect(app.w.suggestLoad(RM,T).w>=45).toBe(true);expect(app.w.suggestLoad(RP,T).w<40).toBe(true);
      app.w.openRoutine(T);app.w.startRoutine(RM);await app.espera(320);toca(app,app.$$("#guided button").find(b=>txt(b)==="Cambiar ejercicio"));const t=id=>txt(app.$('#swapBody [data-ex="'+id+'"] .optsub'));
      expect(t(RM)).toContain("50 kg × 10");expect(t(RP)).toContain("30 kg × 12");toca(app,app.$('#swapBody [data-ex="'+RP+'"]'));await sinHojas(app);await app.espera(60);expect(app.ev("curW")<40).toBe(true);app.reiniciarMemoria();});
    const cambia=async(app,id)=>{app.w.openRoutine(T);app.w.openSwap(T,RM);toca(app,app.$('#swapBody [data-ex="'+id+'"]'));await sinHojas(app);await app.espera(60);};
    test("a la tercera seguida ofrece dejarlo fijo; aceptarlo se deshace, y con dos o con una suelta no dice nada",async app=>{
      const H=(...l)=>({rp_history:l});
      siembra(app,H(his(3,T,{swapHoy:{[RM]:RP}}),his(7,T,{swapHoy:{[RM]:RP}}),his(5,E)));await cambia(app,RP);expect(txt(app.$("#toast"))).toContain("Tercera vez seguida");
      toca(app,app.$$("#toast button").find(b=>txt(b)==="Dejarlo fijo"));expect(app.leer("rp_swaps")[T][RM]).toBe(RP);expect(app.w.effList(T)).toContain(RP);
      await deshaz(app);expect((app.leer("rp_swaps")||{})[T]).toBeFalsy();expect(app.leer("rp_session").swapHoy).toEqual({[RM]:RP});
      for(const h of [H(his(3,T,{swapHoy:{[RM]:RP}})),H(his(3,T,{swapHoy:{[RM]:RP}}),his(7,T),his(9,T,{swapHoy:{[RM]:RP}})),H(his(3,T,{swapHoy:{[RM]:RI}}),his(7,T,{swapHoy:{[RM]:RP}})),{}]){
        app.w.toastFuera();app.$("#toast").textContent="";siembra(app,h);await cambia(app,RP);expect(txt(app.$("#toast"))).not.toContain("seguida");}
      app.reiniciarMemoria();});
    test("turnarse en el puesto no es un parón ni un estancamiento: cuenta lo que se hizo con el otro",app=>{
      const tres=(n,w)=>reg(n,T,[w,10],[w,10],[w,10],[w,10],[w,10]),hoyRP=n=>his(n,T,{swapHoy:{[RM]:RP}});
      /* un mes sin el remo en maquina: sin nada mas, se vuelve con menos peso */
      const RMs=[tres(37,50),tres(30,50)],RPs=[23,16,9].map(n=>tres(n,30)),H=[his(30,T),his(37,T)],w=D=>{siembra(app,D);return app.w.suggestLoad(RM,T);};
      const sin=w({rp_logs:{[RM]:RMs},rp_history:H});expect(sin.w<50).toBe(true);expect(sin.why).toMatch(/semanas/);
      /* la polea en su puesto cada semana: se sigue donde iba */
      const con=w({rp_logs:{[RM]:RMs,[RP]:RPs},rp_history:[9,16,23].map(hoyRP).concat(H)});expect(app.w.seTurna(RM)).toEqual([RP]);expect(con.w>=50).toBe(true);
      /* hecha en otra rutina, o por otro de otra funcion, no es su compañera */
      const suelta=w({rp_logs:{[RM]:RMs,[RP]:RPs},rp_history:H});expect([app.w.seTurna(RM),suelta.w]).toEqual([[],sin.w]);
      const otra=w({rp_logs:{[RM]:RMs,curl_barra:RPs},rp_history:[9,16,23].map(n=>his(n,T,{swapHoy:{[RM]:"curl_barra"}})).concat(H)});expect([app.w.seTurna(RM),otra.w]).toEqual([[],sin.w]);
      /* si tampoco se hizo la otra, el parón es de verdad */
      expect(w({rp_logs:{[RM]:RMs,[RP]:[tres(29,30)]},rp_history:[hoyRP(29)].concat(H)}).w).toBe(sin.w);app.reiniciarMemoria();});
    test("al volver al de siempre tras turnarse, la semana compara con su marca de antes en vez de saltárselo",app=>{
      const una=(n,w)=>reg(n,T,[w,10],[w,10],[w,10]),RMs=[una(32,50),una(0,52.5)],RPs=[24,16,8].map(n=>una(n,30)),ids=D=>{siembra(app,D);return app.w.overloadIndex(7).detalle.map(x=>x.id);};
      expect(ids({rp_logs:{[RM]:RMs},rp_history:[his(0,T),his(32,T)]})).toEqual([]);
      expect(ids({rp_logs:{[RM]:RMs,[RP]:RPs},rp_history:[his(0,T)].concat([8,16,24].map(n=>his(n,T,{swapHoy:{[RM]:RP}})),his(32,T))})).toContain(RM);app.reiniciarMemoria();});
    test("las series por músculo suman las de los dos, una vez cada una",app=>{
      const uno=(id,n)=>[id,[{date:HOY,k:T,t:1,sets:Array.from({length:n},()=>({w:30,reps:10}))}]],esp=(...l)=>{siembra(app,{rp_logs:Object.fromEntries(l)});return app.w.muscleSets(HOY,HOY).espalda;};
      expect([esp(uno(RM,3)),esp(uno(RP,2)),esp(uno(RM,3),uno(RP,2))]).toEqual([3,2,5]);app.reiniciarMemoria();});
  });
})();
