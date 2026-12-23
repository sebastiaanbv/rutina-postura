/* Logica central contra las funciones reales de la app. Cada prueba siembra
   localStorage a su medida (la app lo lee en cada llamada, no hace falta
   recargar) y deja la memoria de la app limpia con reiniciarMemoria(). */
(function(){
  const F=Fixtures,hoy=()=>F.fecha(0);
  /* un registro de rp_logs como los que escribe persistSession */
  const reg=(n,k,series)=>({date:F.fecha(n),sets:series.map((s,i)=>({w:s[0],reps:s[1],t:F.momento(n,18,i).getTime()})),k:k,t:F.momento(n,18,0).getTime()});
  const veces=(n,w,reps)=>Array.from({length:n},()=>[w,reps]);
  /* lo que importa de una sugerencia: peso, reps y el porque que lee el usuario */
  const sug=(app,id,k)=>{const s=app.w.suggestLoad(id,k);return {w:s.w,reps:s.reps,why:s.why};};
  /* el objetivo de hoy entero, con sus marcas (extiende, subeCarga, dolor, nuevo) */
  const tt=(app,id,k)=>app.w.todayTarget(k,id);
  function limpio(app,datos){app.reiniciarMemoria();app.sembrar(datos||{});}

  escenario("Lógica central",F.vacio,()=>{

    /* ---------- integridad de los datos del programa ---------- */
    test("las listas dicen «glúteo e isquios», y «y» en lo demás (v60)",async app=>{await app.w.entCarga();
      for(const f of ["enLista","crLista"])for(const [l,t] of [[["glúteo","isquios"],"glúteo e isquios"],[["pecho","espalda","isquios"],"pecho, espalda e isquios"],[["remo","Hip thrust"],"remo e Hip thrust"],[["isquios","glúteo"],"isquios y glúteo"],[["agua","hielo"],"agua y hielo"],[["pecho"],"pecho"]])expect([f,app.ev(f)(l)]).toEqual([f,t]);});
    test("toda rutina referencia ejercicios que existen en EX y ZONAS",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),Z=app.ev("ZONAS"),faltan=[];
      Object.keys(R).forEach(k=>{const r=R[k],ids=[].concat(r.list||[],r.warm||[],r.secondary||[],r.extras||[]);
        Object.keys(r.swaps||{}).forEach(o=>{ids.push(o);ids.push.apply(ids,r.swaps[o]);});
        ids.forEach(id=>{if(!EX[id])faltan.push(k+": "+id+" sin EX");if(!Z[id])faltan.push(k+": "+id+" sin ZONAS");});});
      expect(faltan).toEqual([]);});
    test("SECDOSE solo ajusta ejercicios de su propia rutina",app=>{
      const R=app.ev("ROUTINES"),S=app.ev("SECDOSE"),fuera=[];
      Object.keys(S).forEach(k=>{const r=R[k];if(!r){fuera.push(k+" no es rutina");return;}
        const ids=[].concat(r.list||[],r.extras||[]);Object.keys(r.swaps||{}).forEach(o=>ids.push.apply(ids,r.swaps[o]));
        Object.keys(S[k]).forEach(id=>{if(ids.indexOf(id)<0)fuera.push(k+": "+id);});});
      expect(fuera).toEqual([]);});
    test("GROUPS reparte las 9 rutinas sin repetir ni olvidar ninguna",app=>{
      const keys=[].concat.apply([],app.ev("GROUPS").map(g=>g.keys)).sort();
      expect(keys).toEqual(Object.keys(app.ev("ROUTINES")).sort());});

    /* ---------- dose / SECDOSE ---------- */
    test("dose: el bloque secundario pesa menos que el mismo ejercicio como principal",app=>{limpio(app);
      expect(app.w.dose("gym_empuje","remo_maquina").sets).toBe(3);
      expect(app.w.dose("gym_tiron","remo_maquina").sets).toBe(4);
      expect(app.w.dose("gym_empuje","remo_maquina").rest).toBe(120);});
    test("dose: la rutina de casa trae su propia dosis y startKg",app=>{limpio(app);
      expect(app.w.dose("salud_fuerza_a","press_hombro_db")).toEqual({sets:2,reps:12,holdSec:30,rest:45,startKg:2,custom:false});
      expect(app.w.dose("gym_empuje","press_hombro_db")).toEqual({sets:3,reps:10,holdSec:30,rest:120,custom:false});});
    test("dose: rest:0 es un valor real, no cae al defecto de 30",app=>{limpio(app);
      const d=app.w.dose("salud_fuerza_a","gato_camello");
      expect(d.rest).toBe(0);expect(d.reps).toBe(8);});
    test("dose: el ajuste del usuario pisa al programa solo en su rutina",app=>{
      limpio(app,{rp_doses:{gym_empuje:{press_banca_db:{sets:5,rest:0}}}});
      expect(app.w.dose("gym_empuje","press_banca_db")).toEqual({sets:5,reps:8,holdSec:30,rest:0,custom:true});
      expect(app.w.dose("gym_tiron","press_banca_db").sets).toBe(4);
      expect(app.w.dose(null,"press_banca_db")).toEqual({sets:4,reps:8,holdSec:30,rest:120,custom:false});});
    test("dose: ejercicio desconocido cae a los valores por defecto",app=>{limpio(app);
      expect(app.w.dose("gym_empuje","no_existe")).toEqual({sets:1,reps:10,holdSec:30,rest:30,custom:false});});

    /* ---------- suggestLoad ---------- */
    test("suggestLoad sin historial en el gimnasio: objetivo del programa y el peso por elegir (HU-101)",app=>{limpio(app);
      expect(sug(app,"press_banca_db","gym_empuje")).toEqual({w:null,reps:8,why:"Objetivo del programa: 8 repeticiones"});});
    test("suggestLoad sin historial en casa: arranca en startKg (2 kg, no 10)",app=>{limpio(app);
      expect(sug(app,"press_hombro_db","salud_fuerza_a")).toEqual({w:2,reps:12,why:"Objetivo del programa: 12 repeticiones"});
      expect(sug(app,"sentadilla_silla","salud_fuerza_a").w).toBe(0);});
    test("suggestLoad sin carga (flexiones en la pared): peso 0",app=>{limpio(app);
      expect(sug(app,"flexiones_pared","salud_fuerza_a")).toEqual({w:0,reps:12,why:"Objetivo del programa: 12 repeticiones"});});
    test("suggestLoad dentro del rango: mismo peso y una rep mas",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",veces(4,30,8))]}});
      expect(sug(app,"press_banca_db","gym_empuje")).toEqual({w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});});
    test("suggestLoad parte de la PRIMERA serie, no de la mas cansada",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",[[30,8],[30,8],[30,7],[30,6]])]}});
      expect(sug(app,"press_banca_db","gym_empuje").reps).toBe(9);});
    test("suggestLoad con el rango lleno y todas las series: sube 2,5 kg y vuelve al minimo",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",veces(4,30,10))]}});
      expect(sug(app,"press_banca_db","gym_empuje")).toEqual({w:32.5,reps:6,why:"Llenaste el rango entero: sube a 32.5 kg y vuelve a 6"});});
    test("suggestLoad con el rango lleno pero series de menos: no sube carga",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",veces(3,30,10))]}});
      expect(sug(app,"press_banca_db","gym_empuje")).toEqual({w:30,reps:10,why:"La vez pasada 10: hoy 10 con el mismo peso"});});
    test("suggestLoad: si el salto pasa del 10% estira el rango en vez de subir",app=>{
      limpio(app,{rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",veces(4,8,20))]}});
      expect(sug(app,"elevaciones_laterales","gym_empuje")).toEqual({w:8,reps:22,why:"El salto de peso sería más del 10 %: estira el rango a 22 reps"});});
    test("suggestLoad con mancuernas 1-2-3: salto grande, primero estira a 14",app=>{
      limpio(app,{rp_prefs:{pesosDB:[1,2,3]},rp_logs:{press_hombro_db:[reg(2,"salud_fuerza_a",veces(2,2,12))]}});
      expect(sug(app,"press_hombro_db","salud_fuerza_a")).toEqual({w:2,reps:14,why:"Tu siguiente mancuerna (3 kg) es un salto grande: antes llega a 14 reps"});});
    test("suggestLoad con mancuernas 1-2-3: rango estirado lleno, sube a la siguiente que existe",app=>{
      limpio(app,{rp_prefs:{pesosDB:[1,2,3]},rp_logs:{press_hombro_db:[reg(2,"salud_fuerza_a",veces(2,2,14))]}});
      expect(sug(app,"press_hombro_db","salud_fuerza_a")).toEqual({w:3,reps:8,why:"Sube a tu mancuerna de 3 kg y vuelve a 8 reps"});});
    test("suggestLoad con mancuernas 1-2-3: ya en la mas pesada, estira",app=>{
      limpio(app,{rp_prefs:{pesosDB:[1,2,3]},rp_logs:{peso_muerto_rumano_db:[reg(2,"salud_fuerza_b",veces(2,3,12))]}});
      expect(sug(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:3,reps:14,why:"Ya usas tu mancuerna más pesada: estira a 14 reps"});});
    test("suggestLoad con mancuernas reales y salto suave (≤10%): sube directo",app=>{
      limpio(app,{rp_prefs:{pesosDB:[20,22,24]},rp_logs:{press_banca_db:[reg(2,"gym_empuje",veces(4,20,10))]}});
      expect(sug(app,"press_banca_db","gym_empuje")).toEqual({w:22,reps:6,why:"Sube a tu mancuerna de 22 kg y vuelve a 6 reps"});});
    test("suggestLoad: molestia la ultima vez congela la progresion",app=>{const d=F.fecha(2);
      limpio(app,{rp_pain:{press_banca_db:[d]},rp_logs:{press_banca_db:[reg(2,"gym_empuje",veces(4,30,10))]}});
      const s=app.w.suggestLoad("press_banca_db","gym_empuje");
      expect({w:s.w,reps:s.reps,why:s.why}).toEqual({w:30,reps:10,why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});
      expect(s.target.dolor).toBe(true);});
    test("suggestLoad: molestia repetida en 28 dias sugiere cambiar el ejercicio",app=>{
      limpio(app,{rp_pain:{press_banca_db:[F.fecha(9),F.fecha(2)]},rp_logs:{press_banca_db:[reg(9,"gym_empuje",veces(4,30,9)),reg(2,"gym_empuje",veces(4,30,10))]}});
      expect(sug(app,"press_banca_db","gym_empuje").why).toBe("Molestia repetida en este ejercicio: no subas y plantéate cambiarlo por otro");});
    test("suggestLoad: una molestia vieja (no de la ultima sesion) ya no frena",app=>{
      limpio(app,{rp_pain:{press_banca_db:[F.fecha(9)]},rp_logs:{press_banca_db:[reg(9,"gym_empuje",veces(4,30,9)),reg(2,"gym_empuje",veces(4,30,10))]}});
      expect(sug(app,"press_banca_db","gym_empuje").w).toBe(32.5);});
    test("suggestLoad: la serie recien registrada en la sesion manda",app=>{const t=Date.now();
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",veces(4,30,8))]},
        rp_session:{v:1,key:"gym_empuje",date:hoy(),startedAt:t,lastAt:t,stepi:0,src:"guided",log:{press_banca_db:[{w:22,reps:7,t:t}]}}});
      app.ev("curRoutine='gym_empuje'");
      expect(sug(app,"press_banca_db","gym_empuje")).toEqual({w:22,reps:7,why:""});
      app.reiniciarMemoria();});
    test("suggestLoad en un ejercicio sin carga declarada: una rep mas que la vez pasada",app=>{
      limpio(app,{rp_logs:{wall_angels:[reg(2,"gym_empuje",veces(2,0,10))]}});
      expect(sug(app,"wall_angels","gym_empuje")).toEqual({w:0,reps:11,why:"La vez pasada llegaste a 10: prueba con 11"});});
    /* era un test.skip (BUG: «La vez pasada 12: hoy 12 con el mismo peso» para
       siempre en las flexiones en la pared). HU-79: sin carga, con el rango
       lleno, una mas hasta tope+2, sin hablar de peso */
    test("suggestLoad sin carga y con el rango lleno: el porque no habla de peso",
      app=>{limpio(app,{rp_logs:{flexiones_pared:[reg(2,"salud_fuerza_a",veces(2,0,12))]}});
        expect(sug(app,"flexiones_pared","salud_fuerza_a").why).not.toContain("peso");
        expect(sug(app,"flexiones_pared","salud_fuerza_a")).toEqual({w:0,reps:13,why:"La vez pasada 12: hoy 13"});});
    test("availDB: solo para mancuerna y solo si se declararon",app=>{limpio(app);
      expect(app.w.availDB("press_banca_db")).toBe(null);
      app.sembrar({rp_prefs:{pesosDB:[1,2,3]}});
      expect(app.w.availDB("press_banca_db")).toEqual([1,2,3]);
      expect(app.w.availDB("jalon_pecho")).toBe(null);
      app.sembrar({rp_prefs:{pesosDB:[]}});
      expect(app.w.availDB("press_banca_db")).toBe(null);});
    test("availDB con la rutina: en casa todo lo que lleva carga se hace con la lista",app=>{
      limpio(app,{rp_prefs:{pesosDB:[1,2,3]}});
      /* sin rutina (botones del guiado, aproximacion) solo los de mancuerna, como en v35 */
      expect(app.w.availDB("sentadilla_silla")).toBe(null);
      expect(app.w.availDB("sentadilla_silla","salud_fuerza_a")).toEqual([1,2,3]);
      expect(app.w.availDB("sentadilla_silla","salud_equilibrio")).toEqual([1,2,3]);
      expect(app.w.availDB("zancada_estatica","salud_fuerza_a")).toEqual([1,2,3]);
      expect(app.w.availDB("elevacion_pantorrilla","salud_fuerza_a")).toEqual([1,2,3]);
      /* fuera de casa los gemelos son de maquina; sin carga no hay mancuerna */
      expect(app.w.availDB("elevacion_pantorrilla","gym_empuje")).toBe(null);
      expect(app.w.availDB("flexiones_pared","salud_fuerza_a")).toBe(null);
      expect(app.w.availDB("press_banca_db","gym_empuje")).toEqual([1,2,3]);
      app.sembrar({});
      expect(app.w.availDB("sentadilla_silla","salud_fuerza_a")).toBe(null);});
    /* revision del Sprint 2: con el material de la primera vez (HU-58) en
       «Gimnasio», la lista de mancuernas de casa limitaba el gimnasio: el press
       de banca a 31 kg recibia «Ya usas tu mancuerna mas pesada» y la primera
       vez de la rotacion externa arrancaba en 3 kg */
    test("availDB con «Gimnasio»: la lista de casa solo manda en las rutinas de casa; en casa y sin material, como siempre",app=>{
      limpio(app,{rp_prefs:{material:"gimnasio",pesosDB:[1,2,3]}});
      expect(app.w.availDB("press_banca_db")).toBe(null);
      expect(app.w.availDB("press_banca_db","gym_empuje")).toBe(null);
      expect(app.w.availDB("rotacion_externa_db","gym_empuje")).toBe(null);
      expect(app.w.availDB("press_hombro_db","salud_fuerza_a")).toEqual([1,2,3]);
      expect(app.w.availDB("sentadilla_silla","salud_fuerza_a")).toEqual([1,2,3]);
      expect(app.w.availDB("elevacion_pantorrilla","salud_fuerza_a")).toEqual([1,2,3]);
      [{material:"casa",pesosDB:[1,2,3]},{pesosDB:[1,2,3]}].forEach(p=>{app.sembrar({rp_prefs:p});
        expect(app.w.availDB("press_banca_db")).toEqual([1,2,3]);
        expect(app.w.availDB("press_banca_db","gym_empuje")).toEqual([1,2,3]);
        expect(app.w.availDB("press_hombro_db","salud_fuerza_a")).toEqual([1,2,3]);});
      app.sembrar({});});
    test("con «Gimnasio» y la lista de casa, el gimnasio propone lo mismo que sin lista: 31 kg con el rango lleno sube y la primera vez arranca en su peso",app=>{
      const logs={press_banca_db:[reg(2,"gym_empuje",veces(4,31,10))]},
        ids=[["press_banca_db","gym_empuje"],["rotacion_externa_db","gym_empuje"],["curl_martillo_cruzado","gym_tiron"]];
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio"},rp_logs:logs});
      const sin=ids.map(([id,k])=>sug(app,id,k));
      expect(sin[0].w).toBeGreaterThan(31);
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio",pesosDB:[1,2,3]},rp_logs:logs});
      expect(ids.map(([id,k])=>sug(app,id,k))).toEqual(sin);
      expect(tt(app,"press_banca_db","gym_empuje").why).not.toContain("mancuerna");
      /* en casa sigue mandando la lista, tambien con «Gimnasio» */
      expect(sug(app,"press_hombro_db","salud_fuerza_a").w).toBe(2);
      app.sembrar({});});
    /* revision del Sprint 2 (paquete A): con «Gimnasio», todayTarget miraba la
       lista sin rutina (availDB(id)) y en casa la subida salia con el porque
       general, no con el de las mancuernas */
    test("con «Gimnasio», en casa la lista habla de tus mancuernas como con «En casa»; en el gimnasio, el texto general",app=>{
      const ph=series=>({press_hombro_db:[reg(2,"salud_fuerza_a",series)]}),
        caso=(material,logs)=>{limpio(app,{rp_prefs:{goal:"masa",material:material,pesosDB:[1,2,3]},rp_logs:logs});return tt(app,"press_hombro_db","salud_fuerza_a");};
      [veces(2,2,14),veces(2,2,12),veces(2,3,12),veces(2,3,14)].forEach(s=>{
        const enCasa=caso("casa",ph(s));
        expect({[JSON.stringify(s)]:caso("gimnasio",ph(s))}).toEqual({[JSON.stringify(s)]:enCasa});});
      expect(caso("gimnasio",ph(veces(2,2,14)))).toEqual({w:3,reps:8,subeCarga:true,why:"Sube a tu mancuerna de 3 kg y vuelve a 8 reps"});
      /* en el gimnasio, ni la lista ni su texto: 3 kg × 12 en el press de banca sube como sin lista */
      const pb={press_banca_db:[reg(2,"gym_empuje",veces(4,3,12))]};
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio"},rp_logs:pb});const sin=tt(app,"press_banca_db","gym_empuje");
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio",pesosDB:[1,2,3]},rp_logs:pb});
      expect(app.w.availDB("press_banca_db")).toBe(null);
      expect(tt(app,"press_banca_db","gym_empuje")).toEqual(sin);
      expect(sin.why).not.toMatch(/mancuerna/);
      app.sembrar({});});
    test("repRange, loadStep, progStep y e1rm",app=>{
      expect(app.w.repRange("press_banca_db")).toEqual([6,10]);
      expect(app.w.repRange("jalon_pecho")).toEqual([8,12]);
      expect(app.w.repRange("elevaciones_laterales")).toEqual([12,20]);
      /* v36: loadStep ya no devuelve 0 por encima del 10%; ese corte decide en
         todayTarget cuando se sube (al llenar tope+2), no si se sube */
      expect([8,15,20,25,30].map(w=>app.w.loadStep(w))).toEqual([1,2,2.5,2.5,2.5]);
      expect([5,15,25].map(w=>app.w.progStep(w))).toEqual([1,2,2.5]);
      expect(app.w.e1rm(100,10)).toBeCloseTo(133.333,3);});

    /* ---------- todayTarget: los ligeros vuelven a subir (v36) ----------
       Hasta v35 un salto de mas del 10% (todo peso por debajo de 25 kg) solo
       estiraba el rango a tope+2, para siempre. Ahora, con tope+2 lleno, sube. */
    test("todayTarget a 8 kg con el rango lleno: estira a tope+2, como en v35",app=>{
      limpio(app,{rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",veces(4,8,20))]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:8,reps:22,extiende:true,
        why:"El salto de peso sería más del 10 %: estira el rango a 22 reps"});});
    test("todayTarget a 8 kg con todas las series en tope+2: sube a 9 kg y vuelve al minimo",app=>{
      limpio(app,{rp_logs:{elevaciones_laterales:[reg(8,"gym_empuje",veces(4,8,20)),reg(3,"gym_empuje",veces(4,8,22))]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:9,reps:12,subeCarga:true,
        why:"Llegaste a 22 reps: sube a 9 kg y vuelve a 12"});
      expect(sug(app,"elevaciones_laterales","gym_empuje")).toEqual({w:9,reps:12,why:"Llegaste a 22 reps: sube a 9 kg y vuelve a 12"});});
    test("todayTarget a 8 kg: una serie por debajo de tope+2, o series de menos, todavia no sube",app=>{
      limpio(app,{rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",[[8,22],[8,22],[8,22],[8,21]])]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:8,reps:22,extiende:true,
        why:"El salto de peso sería más del 10 %: estira el rango a 22 reps"});
      app.sembrar({rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",veces(3,8,22))]}});
      const t=tt(app,"elevaciones_laterales","gym_empuje");
      expect(t.w).toBe(8);expect(t.subeCarga).toBeFalsy();});
    test("todayTarget a 22 kg (salto de 2,5 = 11%): estira primero y tras tope+2 propone 24,5 kg",app=>{
      limpio(app,{rp_logs:{curl_femoral:[reg(3,"gym_pierna",veces(3,22,12))]}});
      expect(tt(app,"curl_femoral","gym_pierna")).toEqual({w:22,reps:14,extiende:true,
        why:"El salto de peso sería más del 10 %: estira el rango a 14 reps"});
      app.sembrar({rp_logs:{curl_femoral:[reg(8,"gym_pierna",veces(3,22,12)),reg(3,"gym_pierna",veces(3,22,14))]}});
      expect(tt(app,"curl_femoral","gym_pierna")).toEqual({w:24.5,reps:8,subeCarga:true,
        why:"Llegaste a 14 reps: sube a 24.5 kg y vuelve a 8"});});
    test("no regresion: a 40 kg con el rango lleno sube directo a 42,5 kg",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",veces(4,40,10))]}});
      expect(tt(app,"press_banca_db","gym_empuje")).toEqual({w:42.5,reps:6,subeCarga:true,
        why:"Llenaste el rango entero: sube a 42.5 kg y vuelve a 6"});
      /* el borde: 2,5 kg sobre 25 es justo el 10% y tambien sube sin estirar */
      app.sembrar({rp_logs:{curl_femoral:[reg(3,"gym_pierna",veces(3,25,12))]}});
      expect(tt(app,"curl_femoral","gym_pierna")).toEqual({w:27.5,reps:8,subeCarga:true,
        why:"Llenaste el rango entero: sube a 27.5 kg y vuelve a 8"});
      /* sin peso todavia (sentadilla_silla arranca en 0 kg): sube 1 kg, como en v35 */
      app.sembrar({rp_logs:{sentadilla_silla:[reg(3,"salud_fuerza_a",veces(2,0,12))]}});
      expect(tt(app,"sentadilla_silla","salud_fuerza_a")).toEqual({w:1,reps:8,subeCarga:true,
        why:"Llenaste el rango entero: sube a 1 kg y vuelve a 8"});});
    test("todayTarget sin lista ni salto con un peso de centesimas: sube a 28,75 kg, no a 28,8",app=>{
      /* HU-57: editNum ya guarda 26.25; la subida teorica no puede redondearlo
         a la decima y proponer un peso que no existe */
      limpio(app,{rp_logs:{curl_barra:[reg(3,"gym_tiron",veces(3,26.25,12))]}});
      expect(tt(app,"curl_barra","gym_tiron")).toEqual({w:28.75,reps:8,subeCarga:true,
        why:"Llenaste el rango entero: sube a 28.75 kg y vuelve a 8"});
      expect(sug(app,"curl_barra","gym_tiron")).toEqual({w:28.75,reps:8,why:"Llenaste el rango entero: sube a 28.75 kg y vuelve a 8"});});
    test("no regresion: con pesosDB la rama de mancuernas devuelve lo mismo que en v35",app=>{
      /* [mancuernas, ejercicio, rutina, series de la vez pasada, lo que devolvia v35] */
      const casos=[
        [[1,2,3],"press_hombro_db","salud_fuerza_a",veces(2,2,12),
          {w:2,reps:14,extiende:true,why:"Tu siguiente mancuerna (3 kg) es un salto grande: antes llega a 14 reps"}],
        [[1,2,3],"press_hombro_db","salud_fuerza_a",veces(2,2,14),
          {w:3,reps:8,subeCarga:true,why:"Sube a tu mancuerna de 3 kg y vuelve a 8 reps"}],
        /* con la mas pesada en el tope; en tope+2 o mas ya no estira (DATOS-10, Sprint 2) */
        [[1,2,3],"peso_muerto_rumano_db","salud_fuerza_b",veces(2,3,12),
          {w:3,reps:14,extiende:true,why:"Ya usas tu mancuerna más pesada: estira a 14 reps"}],
        [[20,22,24],"press_banca_db","gym_empuje",veces(4,20,10),
          {w:22,reps:6,subeCarga:true,why:"Sube a tu mancuerna de 22 kg y vuelve a 6 reps"}],
        [[6,8,10],"elevaciones_laterales","gym_empuje",veces(4,8,20),
          {w:8,reps:22,extiende:true,why:"Tu siguiente mancuerna (10 kg) es un salto grande: antes llega a 22 reps"}],
        [[6,8,10],"elevaciones_laterales","gym_empuje",veces(4,8,22),
          {w:10,reps:12,subeCarga:true,why:"Sube a tu mancuerna de 10 kg y vuelve a 12 reps"}],
        [[8,8.5,9],"elevaciones_laterales","gym_empuje",veces(4,8,20),
          {w:8.5,reps:12,subeCarga:true,why:"Sube a tu mancuerna de 8.5 kg y vuelve a 12 reps"}],
        [[1,2,3],"press_hombro_db","salud_fuerza_a",veces(2,2,10),
          {w:2,reps:11,why:"La vez pasada 10: hoy 11 con el mismo peso"}]];
      casos.forEach(([l,id,k,series,v35])=>{
        limpio(app,{rp_prefs:{pesosDB:l},rp_logs:{[id]:[reg(3,k,series)]}});
        expect(tt(app,id,k)).toEqual(v35);});});
    test("primera vez y molestia anotada: exactamente lo mismo que en v35",app=>{limpio(app);
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:0,reps:12,why:"Primera vez: busca 12 repeticiones limpias",nuevo:true});
      expect(tt(app,"flexiones_pared","salud_fuerza_a")).toEqual({w:0,reps:8,why:"Primera vez: busca 8 repeticiones limpias",nuevo:true});
      expect(tt(app,"caminadora","gym_empuje")).toBe(null);
      /* un registro de solo visto no trae pesos: sigue siendo la primera vez */
      app.sembrar({rp_logs:{elevaciones_laterales:[{date:F.fecha(3),sets:[],k:"gym_empuje",t:F.momento(3,18,0).getTime(),checked:true}]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:0,reps:12,why:"Primera vez: busca 12 repeticiones limpias",nuevo:true});
      /* molestia la ultima vez: se congela aunque tope+2 este lleno y ahora tocara subir */
      app.sembrar({rp_pain:{elevaciones_laterales:[F.fecha(3)]},rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",veces(4,8,22))]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:8,reps:22,dolor:true,
        why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});
      app.sembrar({rp_pain:{elevaciones_laterales:[F.fecha(10),F.fecha(3)]},
        rp_logs:{elevaciones_laterales:[reg(10,"gym_empuje",veces(4,8,20)),reg(3,"gym_empuje",veces(4,8,22))]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:8,reps:22,dolor:true,
        why:"Molestia repetida en este ejercicio: no subas y plantéate cambiarlo por otro"});
      app.sembrar({rp_prefs:{pesosDB:[1,2,3]},rp_pain:{press_hombro_db:[F.fecha(3)]},rp_logs:{press_hombro_db:[reg(3,"salud_fuerza_a",veces(2,2,14))]}});
      expect(tt(app,"press_hombro_db","salud_fuerza_a")).toEqual({w:2,reps:14,dolor:true,
        why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});
      app.sembrar({rp_pain:{curl_femoral:[F.fecha(3)]},rp_logs:{curl_femoral:[reg(3,"gym_pierna",veces(3,22,14))]}});
      expect(tt(app,"curl_femoral","gym_pierna")).toEqual({w:22,reps:14,dolor:true,
        why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});});
    test("todayTarget con el peso guardado como texto: suma, no concatena",app=>{
      /* importar valida que rp_logs sea un objeto, no el tipo de cada w: una
         copia editada a mano puede traer "8". En v35 "30"+2.5 salia 302,5 kg;
         con la subida de los ligeros (HU-07) "8"+1 habria sido 81 */
      limpio(app,{rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",veces(4,"8",22))]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:9,reps:12,subeCarga:true,
        why:"Llegaste a 22 reps: sube a 9 kg y vuelve a 12"});
      expect(sug(app,"elevaciones_laterales","gym_empuje")).toEqual({w:9,reps:12,why:"Llegaste a 22 reps: sube a 9 kg y vuelve a 12"});
      app.sembrar({rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",veces(4,"8",20))]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:8,reps:22,extiende:true,
        why:"El salto de peso sería más del 10 %: estira el rango a 22 reps"});
      app.sembrar({rp_logs:{press_banca_db:[reg(3,"gym_empuje",veces(4,"30",10))]}});
      expect(tt(app,"press_banca_db","gym_empuje")).toEqual({w:32.5,reps:6,subeCarga:true,
        why:"Llenaste el rango entero: sube a 32.5 kg y vuelve a 6"});
      app.sembrar({rp_logs:{press_banca_db:[reg(3,"gym_empuje",veces(4,"30",8))]}});
      expect(tt(app,"press_banca_db","gym_empuje")).toEqual({w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      /* con lista, "8" se comparaba como texto y proponia bajar a la de 6 */
      app.sembrar({rp_prefs:{pesosDB:[6,8,10]},rp_logs:{elevaciones_laterales:[reg(3,"gym_empuje",veces(4,"8",22))]}});
      expect(tt(app,"elevaciones_laterales","gym_empuje")).toEqual({w:10,reps:12,subeCarga:true,
        why:"Sube a tu mancuerna de 10 kg y vuelve a 12 reps"});});

    /* ---------- salto de placa por maquina (rp_inc, v36) ---------- */
    /* jalon_pecho: maquina, rango 8-12, 4 series en gym_tiron */
    const obj=(app,id,k)=>{const t=app.w.todayTarget(k,id);return {w:t.w,reps:t.reps,sube:!!t.subeCarga,estira:!!t.extiende,why:t.why};};
    test("todayTarget con salto 5 y el rango lleno a 40 kg: estira a 14 y luego sube a 45, nunca 42,5",app=>{
      limpio(app,{rp_inc:{jalon_pecho:5},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,40,12))]}});
      /* 5 sobre 40 es un 12,5 %: primero el rango estirado */
      expect(obj(app,"jalon_pecho","gym_tiron")).toEqual({w:40,reps:14,sube:false,estira:true,
        why:"El siguiente peso que existe (45 kg) es un salto grande: antes llega a 14 reps"});
      app.sembrar({rp_inc:{jalon_pecho:5},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,40,14))]}});
      expect(obj(app,"jalon_pecho","gym_tiron")).toEqual({w:45,reps:8,sube:true,estira:false,
        why:"Llegaste a 14 reps: sube a 45 kg y vuelve a 8"});
      expect(sug(app,"jalon_pecho","gym_tiron").w).toBe(45);
      /* el mismo historial sin salto declarado proponia 42,5, que esa maquina no tiene */
      app.sembrar({rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,40,12))]}});
      expect(app.w.todayTarget("gym_tiron","jalon_pecho").w).toBe(42.5);});
    test("todayTarget con salto: suave (≤10%) sube directo; un peso tecleado fuera de escala va al siguiente que existe",app=>{
      limpio(app,{rp_inc:{jalon_pecho:5},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,50,12))]}});
      expect(obj(app,"jalon_pecho","gym_tiron")).toEqual({w:55,reps:8,sube:true,estira:false,
        why:"Llenaste el rango entero: sube a 55 kg y vuelve a 8"});
      app.sembrar({rp_inc:{jalon_pecho:5},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,42.5,12))]}});
      expect(app.w.todayTarget("gym_tiron","jalon_pecho").w).toBe(45);
      app.sembrar({rp_inc:{jalon_pecho:4.5},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,45,12))]}});
      expect(app.w.todayTarget("gym_tiron","jalon_pecho").w).toBe(49.5);
      /* dentro del rango se repite el peso de la vez pasada tal cual, aunque no sea multiplo */
      app.sembrar({rp_inc:{jalon_pecho:5},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,42.5,9))]}});
      expect(obj(app,"jalon_pecho","gym_tiron")).toEqual({w:42.5,reps:10,sube:false,estira:false,
        why:"La vez pasada 9: hoy 10 con el mismo peso"});});
    test("todayTarget con salto: series de menos o molestia anotada no suben",app=>{
      limpio(app,{rp_inc:{jalon_pecho:5},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(3,40,14))]}});
      expect(app.w.todayTarget("gym_tiron","jalon_pecho").w).toBe(40);
      app.sembrar({rp_inc:{jalon_pecho:5},rp_pain:{jalon_pecho:[F.fecha(3)]},rp_logs:{jalon_pecho:[reg(3,"gym_tiron",veces(4,40,14))]}});
      const t=app.w.todayTarget("gym_tiron","jalon_pecho");
      expect([t.w,t.reps,t.dolor]).toEqual([40,14,true]);});
    test("suggestLoad primera vez con salto: el peso de arranque baja al que existe, y sin él sigue por elegir",app=>{
      const C={u_a:{name:"Jalón mío",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"maquina",startKg:10},u_b:{name:"Contractora mía",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"pecho",eq:"maquina",startKg:10}};
      limpio(app,{rp_custom:C,rp_inc:{u_a:4.5,u_b:7,jalon_pecho:4.5,sentadilla_silla:2}});app.w.mergeCustom();
      expect(sug(app,"u_a","gym_tiron").w).toBe(9);
      expect(sug(app,"u_b","gym_tiron").w).toBe(7);
      /* el salto dice que pesos hay, no con cual se empieza (HU-101) */
      expect(sug(app,"jalon_pecho","gym_tiron").w).toBe(null);
      /* startKg:0 sigue siendo sin peso */
      expect(sug(app,"sentadilla_silla","salud_fuerza_a").w).toBe(0);
      app.sembrar({rp_custom:C});
      expect(sug(app,"u_a","gym_tiron").w).toBe(10);
      expect(sug(app,"jalon_pecho","gym_tiron").w).toBe(null);
      app.sembrar({});app.w.mergeCustom();});
    /* el paso del guiado tal como lo deja startRoutine, sin pintar */
    const ajusta=(app,id,w,d)=>{app.ev("steps=[{id:'"+id+"',unit:'kg',load:true}];stepi=0;curW="+w);app.w.adjW(d);return app.ev("curW");};
    test("adjW: con salto 5, de 40 sube a 45 y baja a 35; sin salto suma 2,5; con pesosDB, la mancuerna siguiente",app=>{
      limpio(app,{rp_inc:{jalon_pecho:5}});
      expect(ajusta(app,"jalon_pecho",40,1)).toBe(45);
      expect(ajusta(app,"jalon_pecho",40,-1)).toBe(35);
      /* lo tecleado fuera de escala vuelve a la escala al tocar - o + */
      expect(ajusta(app,"jalon_pecho",42.5,1)).toBe(45);
      expect(ajusta(app,"jalon_pecho",42.5,-1)).toBe(40);
      expect(ajusta(app,"jalon_pecho",0,-1)).toBe(0);
      app.sembrar({});
      expect(ajusta(app,"jalon_pecho",40,1)).toBe(42.5);
      expect(ajusta(app,"jalon_pecho",40,-1)).toBe(37.5);
      expect(ajusta(app,"jalon_pecho",10,2.5)).toBe(12.5);
      expect(ajusta(app,"jalon_pecho",1,-1)).toBe(0);
      /* la lista de mancuernas manda aunque haya un salto guardado */
      app.sembrar({rp_prefs:{pesosDB:[1,2,3]},rp_inc:{press_hombro_db:5}});
      expect(ajusta(app,"press_hombro_db",2,1)).toBe(3);
      expect(ajusta(app,"press_hombro_db",2,-1)).toBe(1);
      expect(ajusta(app,"press_hombro_db",3,1)).toBe(3);
      app.ev("steps=[];stepi=0;curW=null");app.reiniciarMemoria();});
    test("warmupHTML: con salto 5 y 60 kg, aproximaciones de 30 y 40 kg",app=>{
      limpio(app,{rp_inc:{jalon_pecho:5}});app.ev("curRoutine='gym_tiron'");
      expect(app.w.warmupHTML("jalon_pecho",60)).toContain("1×10 con 30 kg · 1×5 con 40 kg");
      app.sembrar({rp_inc:{jalon_pecho:4.5}});
      expect(app.w.warmupHTML("jalon_pecho",60)).toContain("1×10 con 27 kg · 1×5 con 40,5 kg");
      /* a una placa o menos del peso de hoy no prepara nada: fuera (HU-23) */
      app.sembrar({rp_inc:{jalon_pecho:10}});
      expect(app.w.warmupHTML("jalon_pecho",12)).toBe("");
      /* sin salto, como en v35 */
      app.sembrar({});
      expect(app.w.warmupHTML("jalon_pecho",60)).toContain("1×10 con 30 kg · 1×5 con 42,5 kg");
      app.reiniciarMemoria();});
    test("warmupHTML: si el peso de hoy no pasa de una placa no hay aproximacion (nunca mas pesada que la serie)",app=>{
      limpio(app,{rp_inc:{jalon_pecho:10}});app.ev("curRoutine='gym_tiron'");
      expect(app.w.warmupHTML("jalon_pecho",9)).toBe("");
      expect(app.w.warmupHTML("jalon_pecho",8)).toBe("");
      expect(app.w.warmupHTML("jalon_pecho",10)).toBe("");
      expect(app.w.warmupHTML("jalon_pecho",15)).toBe("");
      /* y la segunda, si repite la primera o queda a una placa (HU-23) */
      expect(app.w.warmupHTML("jalon_pecho",25)).toMatch(/: 1×10 con 10 kg<\/div>$/);
      app.reiniciarMemoria();});
    test("en casa con la lista, −/+ y aproximacion de lo que no es de mancuerna solo dan pesos de la lista",app=>{
      const k0=app.ev("curRoutine");
      limpio(app,{rp_prefs:{pesosDB:[2,4,6,8]}});app.ev("curRoutine='salud_fuerza_a'");
      /* sentarse con una mancuerna al pecho: la propuesta ya salia de la lista
         y los botones sumaban 2,5 (6 → 8,5, 6 → 3,5) */
      expect(ajusta(app,"sentadilla_silla",6,1)).toBe(8);
      expect(ajusta(app,"sentadilla_silla",6,-1)).toBe(4);
      expect(ajusta(app,"sentadilla_silla",8,1)).toBe(8);
      /* se puede hacer sin peso: 0 es su suelo, y de 0 se sube a la mas ligera */
      expect(ajusta(app,"sentadilla_silla",2,-1)).toBe(0);
      expect(ajusta(app,"sentadilla_silla",0,-1)).toBe(0);
      expect(ajusta(app,"sentadilla_silla",0,1)).toBe(2);
      expect(ajusta(app,"zancada_estatica",4,1)).toBe(6);
      expect(ajusta(app,"elevacion_pantorrilla",4,-1)).toBe(2);
      /* los de mancuerna, como en v35: la mas ligera es el suelo */
      expect(ajusta(app,"press_hombro_db",2,-1)).toBe(2);
      app.sembrar({rp_prefs:{pesosDB:[3,5,8]}});
      /* 5 kg es la mancuerna anterior a la de 8: a un salto (HU-23) */
      expect(app.w.warmupHTML("sentadilla_silla",8)).toMatch(/: 1×10 con 3 kg<\/div>$/);
      /* si la mas ligera de la lista no queda por debajo del peso de hoy no hay
         aproximacion (saldria con el mismo peso que la serie) */
      app.sembrar({rp_prefs:{pesosDB:[8,10]}});
      expect(app.w.warmupHTML("sentadilla_silla",8)).toBe("");
      expect(app.w.warmupHTML("sentadilla_silla",10)).toBe("");
      /* en el gimnasio los gemelos son de maquina: la lista no manda */
      app.sembrar({rp_prefs:{pesosDB:[2,4,6,8]}});app.ev("curRoutine='gym_empuje'");
      expect(ajusta(app,"elevacion_pantorrilla",6,1)).toBe(8.5);
      app.ev("steps=[];stepi=0;curW=null;curRoutine="+JSON.stringify(k0));app.reiniciarMemoria();});
    test("con «Gimnasio», −/+ en casa siguen la lista igual (la mas ligera de mancuerna es el suelo) y en el gimnasio no la miran",app=>{
      const k0=app.ev("curRoutine");
      limpio(app,{rp_prefs:{material:"gimnasio",pesosDB:[2,4,6,8]}});app.ev("curRoutine='salud_fuerza_a'");
      expect(ajusta(app,"press_hombro_db",2,-1)).toBe(2);
      expect(ajusta(app,"press_hombro_db",4,1)).toBe(6);
      expect(ajusta(app,"sentadilla_silla",2,-1)).toBe(0);
      expect(ajusta(app,"sentadilla_silla",6,1)).toBe(8);
      /* en el gimnasio, lo mismo que sin lista */
      app.ev("curRoutine='gym_empuje'");const pasos=[[8,1],[2,-1],[5,1]],
        conLista=pasos.map(([w,d])=>ajusta(app,"press_hombro_db",w,d));
      app.sembrar({rp_prefs:{material:"gimnasio"}});
      expect(conLista).toEqual(pasos.map(([w,d])=>ajusta(app,"press_hombro_db",w,d)));
      expect(conLista[0]).toBeGreaterThan(8);
      app.ev("steps=[];stepi=0;curW=null;curRoutine="+JSON.stringify(k0));app.reiniciarMemoria();});
    test("suggestLoad primera vez con la lista: la mas pesada que no pasa del arranque, o la mas ligera",app=>{
      limpio(app,{rp_prefs:{pesosDB:[2,4,6]}});
      expect(sug(app,"peso_muerto_rumano_db","salud_fuerza_b").w).toBe(2);
      expect(sug(app,"remo_db","salud_fuerza_b").w).toBe(2);
      expect(sug(app,"elevaciones_laterales","salud_fuerza_b").w).toBe(2);
      expect(sug(app,"extension_triceps_db","salud_fuerza_b").w).toBe(2);
      app.sembrar({rp_prefs:{pesosDB:[1.25,2.5,3.75]}});
      expect(sug(app,"elevaciones_laterales","salud_fuerza_b").w).toBe(1.25);
      expect(sug(app,"peso_muerto_rumano_db","salud_fuerza_b").w).toBe(2.5);
      /* startKg:0 sigue siendo sin peso */
      expect(sug(app,"sentadilla_silla","salud_fuerza_a").w).toBe(0);
      /* con la lista de la madre (1-2-3) todo arranque existe: lo mismo que en v35 */
      app.sembrar({rp_prefs:{pesosDB:[1,2,3]}});
      expect(["peso_muerto_rumano_db","remo_db","elevaciones_laterales","extension_triceps_db"]
        .map(id=>sug(app,id,"salud_fuerza_b").w)).toEqual([3,2,1,1]);
      expect(["press_hombro_db","elevacion_pantorrilla"].map(id=>sug(app,id,"salud_fuerza_a").w)).toEqual([2,2]);});
    test("molestia anotada con el peso guardado como texto: numero, y los −/+ suman",app=>{
      const k0=app.ev("curRoutine");
      limpio(app,{rp_pain:{press_hombro_db:[F.fecha(3)]},rp_logs:{press_hombro_db:[reg(3,"salud_fuerza_a",veces(2,"8",10))]}});
      const t=tt(app,"press_hombro_db","salud_fuerza_a");
      expect([t.w,t.reps,t.dolor]).toEqual([8,10,true]);
      expect(typeof t.w).toBe("number");
      expect(sug(app,"press_hombro_db","salud_fuerza_a").w).toBe(8);
      /* aunque llegue texto al guiado, −/+ no concatenan: antes 82,5 y NaN */
      app.ev("curRoutine='salud_fuerza_a'");
      expect(ajusta(app,"press_hombro_db",'"8"',1)).toBe(10.5);
      expect(ajusta(app,"press_hombro_db",'"8"',-1)).toBe(5.5);
      app.sembrar({rp_prefs:{pesosDB:[2,4,6,8,10]}});
      expect(ajusta(app,"press_hombro_db",'"8"',1)).toBe(10);
      expect(ajusta(app,"press_hombro_db",'"8"',-1)).toBe(6);
      app.ev("steps=[];stepi=0;curW=null;curRoutine="+JSON.stringify(k0));app.reiniciarMemoria();});
    test("stepFor y roundDownTo: el salto declarado o el de siempre; un valor raro no cuenta",app=>{
      limpio(app,{rp_inc:{jalon_pecho:4.5,pec_deck:"5",remo_maquina:-5,curl_barra:0,pec_deck_inverso:null}});
      expect(app.w.stepFor("jalon_pecho",40)).toBe(4.5);
      expect([5,15,25].map(w=>app.w.stepFor("pec_deck",w))).toEqual([1,2,2.5]);
      expect(["remo_maquina","curl_barra","pec_deck_inverso"].map(id=>app.w.stepFor(id,40))).toEqual([2.5,2.5,2.5]);
      expect([42,40.5,13.5,4].map(w=>app.w.roundDownTo("jalon_pecho",w))).toEqual([40.5,40.5,13.5,0]);
      expect(app.w.roundDownTo("pec_deck",42)).toBe(42);
      app.sembrar({rp_prefs:{pesosDB:[1,2,3]},rp_inc:{press_hombro_db:5}});
      expect(app.w.incFor("press_hombro_db")).toBe(0);
      expect(app.w.stepFor("press_hombro_db",2)).toBe(1);
      /* rp_inc con otra forma se lee como vacio */
      app.sembrar({rp_inc:[5]});
      expect(app.w.loadInc()).toEqual({});
      expect(app.w.stepFor("jalon_pecho",40)).toBe(2.5);});
    test("datos de v35 sin rp_inc: el salto de siempre, nada escrito, y un salto solo toca su ejercicio",app=>{
      const D=F.dueno();limpio(app,D);
      const EX=app.ev("EX"),ids=Object.keys(D.rp_logs).filter(id=>(EX[id]||{}).load===true&&D.rp_logs[id].some(r=>r.sets.length));
      expect(ids.length).toBeGreaterThan(8);
      const objetivos=()=>ids.map(id=>{const ll=app.w.lastLog(id);return JSON.stringify(app.w.todayTarget(ll.k,id));});
      ids.forEach(id=>{const w=app.w.lastLog(id).sets[0].w;
        expect(app.w.stepFor(id,w)).toBe(app.w.progStep(w));expect(app.w.roundDownTo(id,w)).toBe(w);});
      const antes=objetivos();
      expect(app.leer("rp_inc")).toBe(null);
      app.sembrar(Object.assign(F.dueno(),{rp_inc:{pec_deck_inverso:5}}));
      expect(objetivos()).toEqual(antes);});

    /* ---------- isPR ---------- */
    test("isPR: record solo si ninguna serie anterior lo domina en peso Y reps",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",[[30,8],[30,8]])]}});
      const pr=(w,r)=>app.w.isPR("press_banca_db",w,r);
      expect([pr(30,8),pr(30,7),pr(25,8),pr(32.5,6),pr(30,9),pr(25,12)]).toEqual([false,false,false,true,true,true]);});
    test("isPR: sin historial o sin reps no hay record",app=>{limpio(app);
      expect(app.w.isPR("press_banca_db",50,10)).toBe(false);
      app.sembrar({rp_logs:{press_banca_db:[reg(3,"gym_empuje",[[30,8]])]}});
      expect(app.w.isPR("press_banca_db",40,0)).toBe(false);});
    test("isPR: cuenta tambien las series de la sesion en curso",app=>{const t=Date.now();
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",[[30,8]])]},
        rp_session:{v:1,key:"gym_empuje",date:hoy(),startedAt:t,lastAt:t,stepi:0,src:"guided",log:{press_banca_db:[{w:35,reps:8,t:t}]}}});
      app.ev("curRoutine='gym_empuje'");
      expect(app.w.isPR("press_banca_db",35,8)).toBe(false);
      expect(app.w.isPR("press_banca_db",35,9)).toBe(true);
      app.reiniciarMemoria();});
    /* HU-10: isPR y prFeed (Récords recientes) cuentan lo mismo */
    test("isPR: una serie de calentamiento (warmIds) no es record, igual que en prFeed",app=>{
      expect(app.w.warmIds().rotacion_externa_db).toBe(1);
      /* isPR mide la serie antes de guardarla; prFeed, ya guardada hoy */
      const antes=()=>[reg(3,"gym_empuje",[[2,12]])],guardada=()=>antes().concat([reg(0,"gym_empuje",[[3,12]])]);
      limpio(app,{rp_logs:{rotacion_externa_db:antes(),press_hombro_db:antes()}});
      /* el mismo salto en un ejercicio de trabajo si lo es, en los dos */
      expect(app.w.isPR("press_hombro_db",3,12)).toBe(true);
      expect(app.w.isPR("rotacion_externa_db",3,12)).toBe(false);
      app.sembrar({rp_logs:{rotacion_externa_db:guardada(),press_hombro_db:guardada()}});
      expect(app.w.prFeed(30).map(p=>p.id)).toEqual(["press_hombro_db"]);});
    /* HU-94: prFeed ya no compara cada serie con todas las anteriores, solo con las que nadie
       iguala. Aqui la cuenta larga, de comparar con todas, sobre historiales con mezcla de kg y reps */
    test("prFeed da los mismos récords que comparar cada serie con todas las anteriores",app=>{
      let z=7;const w=app.w,az=k=>{z=(z*1103515245+12345)%2147483648;return z%k;},ids=["press_banca_db","press_hombro_db","sentadilla_goblet","flexiones"].filter(id=>w.eval("!!EX['"+id+"']&&!warmIds()['"+id+"']"));
      let hay=0;expect(ids.length>1).toBe(true);
      for(let c=0;c<40;c++){const id=ids[az(ids.length)],l=[];for(let n=3+az(20);n>0;n--)l.push({date:w.dOffset(n*2),t:0,sets:[0,0,0].slice(0,1+az(3)).map(()=>({w:az(6)?az(10)*2.5:0,reps:1+az(15)}))});
        const con=w.eval("EX['"+id+"'].load===true"),prev=[],debe=[];
        l.forEach((r,ri)=>r.sets.forEach(s=>{const e=w.cargaEf(id,s.w,r.date);
          if(ri&&!prev.some(p=>(!con||p.w>=s.w||p.e>=e)&&p.reps>=s.reps))debe.push(r.date+" "+(con&&s.w>0?(m=>m?"+"+(s.reps-m)+" "+(s.reps-m===1?"rep":"reps")+" a "+w.fmtC(s.w)+" kg":w.fmtSet(s,id))(Math.max(0,...prev.filter(p=>p.w===s.w).map(p=>p.reps))):w.fmtSet({reps:s.reps},id)));
          prev.push({w:s.w,e:e,reps:s.reps});}));
        const da=w.prFeed(200,{[id]:l}).map(p=>p.date+" "+p.txt);hay+=debe.length;expect(da.sort()).toEqual(debe.sort());}
      expect(hay>40).toBe(true);});
    test("el índice del historial no se puede cambiar, y al guardar otra sesión se rehace",app=>{
      const w=app.w,mas=()=>app.ev("jset('rp_history',[{iso:new Date().toISOString(),key:'gym_tiron',name:'x',dur:1}].concat(jget('rp_history',[])))"),hoy=()=>(w.histIndex()[w.today()]||[]).length;
      mas();const n=hoy();expect(n>0).toBe(true);expect(w.histIndex()===w.histIndex()).toBe(true);
      let falla=false;try{w.histIndex()[w.today()].push({});}catch(e){falla=true;}expect([falla,hoy()]).toEqual([true,n]);
      mas();expect(hoy()).toBe(n+1);
      /* rotaCtx le suma la sesión abierta: a su copia, no a la de todos */
      app.ev("jset('rp_session',{key:'gym_tiron',date:today(),steps:1,stepi:0,exDone:3,exBase:10});rotaCtx();rotaCtx()");expect(hoy()).toBe(n+1);});
    test("isPR y prFeed coinciden serie a serie con los mismos datos",app=>{const t=Date.now();
      const casos={
        press_banca_db:{hist:[reg(10,"gym_empuje",[[30,8],[30,8]]),reg(3,"gym_empuje",[[32.5,6],[30,9]])],
          hoy:[[30,8],[32.5,7],[32.5,7],[35,5],[25,12],[30,10]]},
        flexiones_pared:{hist:[reg(5,"gym_empuje",[[0,10],[0,12]])],hoy:[[0,11],[0,13],[0,13],[0,14]]},
        rotacion_externa_db:{hist:[reg(5,"gym_empuje",[[2,12]])],hoy:[[3,12],[3,14]]},
        /* primera vez: solo marca el punto de partida (antes isPR celebraba la 2.a serie) */
        curl_barra:{hist:[],hoy:[[20,8],[22,8],[22,9]]},
        /* solo con visto la vez anterior: la primera serie con peso ya es record */
        jalon_pecho:{hist:[{date:F.fecha(4),sets:[],k:"gym_tiron",t:F.momento(4,18,0).getTime(),checked:true}],hoy:[[50,8],[50,8],[55,8]]}};
      const sesion=log=>({v:1,key:"gym_empuje",date:hoy(),startedAt:t,lastAt:t,stepi:0,src:"guided",log:log});
      const res={};
      Object.keys(casos).forEach(id=>{const c=casos[id],hoyReg=n=>c.hist.concat(n?[reg(0,"gym_empuje",c.hoy.slice(0,n))]:[]);
        /* prFeed: la serie n es record si al guardarla aparece una entrada mas de hoy */
        const cuenta=n=>{app.sembrar({rp_logs:{[id]:hoyReg(n)}});return app.w.prFeed(30).filter(p=>p.id===id&&p.date===hoy()).length;};
        const feed=c.hoy.map((x,n)=>cuenta(n+1)-cuenta(n)===1);
        /* isPR como lo llama logSet: historial guardado y las series anteriores en la sesion */
        const vivo=c.hoy.map(([w,r],n)=>{limpio(app,{rp_logs:{[id]:c.hist},rp_session:sesion({[id]:c.hoy.slice(0,n).map(([a,b])=>({w:a,reps:b,t:t}))})});
          app.ev("curRoutine='gym_empuje'");return app.w.isPR(id,w,r);});
        /* y como lo llama prRecalc: la sesion entera y el numero de la serie */
        limpio(app,{rp_logs:{[id]:c.hist},rp_session:sesion({[id]:c.hoy.map(([a,b])=>({w:a,reps:b,t:t}))})});
        app.ev("curRoutine='gym_empuje'");
        const porNumero=c.hoy.map(([w,r],n)=>app.w.isPR(id,w,r,n));
        expect({id:id,isPR:vivo}).toEqual({id:id,isPR:feed});
        expect({id:id,isPR:porNumero}).toEqual({id:id,isPR:feed});
        res[id]=feed;});
      expect(res).toEqual({press_banca_db:[false,true,false,true,true,true],flexiones_pared:[false,true,false,true],
        rotacion_externa_db:[false,false],curl_barra:[false,false,false],jalon_pecho:[true,false,true]});
      app.reiniciarMemoria();});
    test("prKind: Peso máximo, Mejor 1RM est. o Más reps con X kg",app=>{
      /* mejor e1RM previo: 30 x 8 = 38 */
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",[[30,8],[30,8],[25,10]])],flexiones_pared:[reg(3,"salud_fuerza_a",[[0,12]])]}});
      const caso=(id,w,r)=>[app.w.isPR(id,w,r),app.w.prKind(id,w,r)];
      expect(caso("press_banca_db",32.5,6)).toEqual([true,"Peso máximo"]);
      expect(caso("press_banca_db",30,10)).toEqual([true,"Mejor 1RM est."]);
      expect(caso("press_banca_db",25,11)).toEqual([true,"Más reps con 25 kg"]);
      /* sin carga no hay kilos que nombrar */
      expect(caso("flexiones_pared",0,14)).toEqual([true,"Más reps"]);
      /* bajo el rango (6-10) el e1RM no cuenta, aunque salga mayor: guardarrail de bestE1 */
      app.sembrar({rp_logs:{press_banca_db:[reg(3,"gym_empuje",[[30,8],[35,3]])]}});
      expect(app.w.e1rm(33,5)).toBeGreaterThan(app.w.e1rm(30,8)*1.005);
      expect(caso("press_banca_db",33,5)).toEqual([true,"Más reps con 33 kg"]);});
    test("prKind cuenta las series anteriores de hoy, no la propia ni las siguientes",app=>{const t=Date.now(),S=[[32.5,6],[32.5,8],[35,6]];
      limpio(app,{rp_logs:{press_banca_db:[reg(3,"gym_empuje",[[30,8]])]},
        rp_session:{v:1,key:"gym_empuje",date:hoy(),startedAt:t,lastAt:t,stepi:0,src:"guided",
          log:{press_banca_db:S.map(([w,r])=>({w:w,reps:r,t:t}))}}});
      app.ev("curRoutine='gym_empuje'");
      expect(S.map(([w,r],i)=>app.w.prKind("press_banca_db",w,r,i))).toEqual(["Peso máximo","Mejor 1RM est.","Peso máximo"]);
      app.reiniciarMemoria();});
    /* revision del Sprint 2 (paquete A): el mejor 1RM previo se media con el
       guardarrail del rango (bestE1), y una serie de 36 × 7 salia «Mejor 1RM
       est.» tras un 40 × 4 que estima mas */
    test("prKind y prLevel miden el 1RM contra todas las series anteriores (e1Previo), tambien las de bajo el rango; isPR no cambia",app=>{
      const PB="press_banca_db",tres=(w,r)=>[app.w.isPR(PB,w,r),app.w.prLevel(PB,w,r),app.w.prKind(PB,w,r)],
        prev=[{w:30,reps:8},{w:40,reps:4}];
      limpio(app,{rp_logs:{[PB]:[reg(3,"gym_empuje",prev.map(s=>[s.w,s.reps]))]}});
      expect(app.w.e1Previo(prev)).toBeCloseTo(app.w.e1rm(40,4),6);
      /* 36 × 7 supera el bestE1 de antes (solo 30 × 8) pero no al 40 × 4 */
      expect(app.w.e1rm(36,7)).toBeGreaterThan(app.w.bestE1(PB,{sets:prev})*1.005);
      expect(app.w.e1rm(36,7)).toBeLessThan(app.w.e1rm(40,4));
      expect(tres(36,7)).toEqual([true,1,"Más reps con 36 kg"]);
      /* por encima de los dos, mejor 1RM y nivel 2 */
      expect(tres(38,7)).toEqual([true,2,"Mejor 1RM est."]);
      /* la serie nueva bajo el rango sigue sin contar como 1RM */
      expect(tres(41,4)).toEqual([true,1,"Peso máximo"]);
      expect(app.w.prLevel(PB,41,4)).toBe(1);
      /* con las de hoy antes de la i, igual */
      const t=Date.now();
      limpio(app,{rp_logs:{[PB]:[reg(3,"gym_empuje",[[30,8]])]},rp_session:{v:1,key:"gym_empuje",date:hoy(),startedAt:t,lastAt:t,stepi:0,src:"guided",
        log:{[PB]:[{w:40,reps:4,t:t},{w:36,reps:7,t:t}]}}});
      app.ev("curRoutine='gym_empuje'");
      expect([app.w.prLevel(PB,36,7,1),app.w.prKind(PB,36,7,1)]).toEqual([1,"Más reps con 36 kg"]);
      expect([app.w.prLevel(PB,36,7,0),app.w.prKind(PB,36,7,0)]).toEqual([2,"Peso máximo"]);
      app.reiniciarMemoria();});

    /* ---------- effList / buildSteps / estMinutes ---------- */
    test("effList: calentamiento, entrenamiento y bloque secundario en ese orden",app=>{limpio(app);
      expect(app.w.effList("gym_empuje")).toEqual(["caminadora","circulos_brazos","wall_angels","rotacion_externa_db","flexiones_inclinadas",
        "press_banca_db","fondos_paralelas","cruce_poleas","press_hombro_db","elevaciones_laterales",
        "extension_triceps_sobrecabeza_polea","remo_maquina"]);
      expect(app.w.effList("gym_pierna")).toEqual(["caminadora","sentadilla_aire","balanceo_pierna_frontal","balanceo_pierna_lateral","bisagra_cadera_pie","elevacion_talones_pie",
        "hack_squat","prensa_inclinada","maquina_gluteo","hiperextension_banco","curl_femoral_sentado","extension_cuadriceps","elevacion_pantorrilla"]);
      expect(app.w.effList("gym_tiron")).toEqual(["caminadora","gato_camello_pie","apertura_toracica_rack","colgado_escapular","vuelos_posteriores_ligeros",
        "jalon_pecho","remo_maquina","pullover_polea","pec_deck_inverso","curl_barra","curl_martillo_cruzado","pec_deck","elevaciones_laterales","elevacion_pantorrilla"]);
      expect(app.w.effList("no_existe")).toEqual([]);});
    test("effList: cambio en su sitio, opcionales al final del entrenamiento, sin duplicados",app=>{
      limpio(app,{rp_swaps:{gym_empuje:{press_banca_db:"flexiones"}},rp_extras:{gym_empuje:["reverse_fly","cruce_poleas","no_existe"]}});
      const l=app.w.effList("gym_empuje");
      expect(l.slice(5)).toEqual(["flexiones","fondos_paralelas","cruce_poleas","press_hombro_db","elevaciones_laterales",
        "extension_triceps_sobrecabeza_polea","reverse_fly","remo_maquina"]);
      expect(l.indexOf("press_banca_db")).toBe(-1);
      expect(l.length).toBe(13);});
    test("effList: un ejercicio propio (rp_custom) entra por rp_extras",app=>{
      limpio(app,{rp_custom:{u_prueba1:{name:"Remo en T",type:"reps",sets:3,reps:10,rest:90,load:true,zona:"espalda",eq:"barra",steps:[]}},
        rp_extras:{gym_tiron:["u_prueba1"]}});
      app.w.mergeCustom();
      const l=app.w.effList("gym_tiron");
      expect(l.indexOf("u_prueba1")).toBe(l.indexOf("pec_deck")-1);
      expect(app.w.dose("gym_tiron","u_prueba1")).toEqual({sets:3,reps:10,holdSec:30,rest:90,custom:false});});
    test("buildSteps: numero de pasos de cada rutina (linea base)",app=>{limpio(app);
      const n={};Object.keys(app.ev("ROUTINES")).forEach(k=>n[k]=app.w.buildSteps(k).length);
      expect(n).toEqual({cuello_rostro:16,gym_empuje:28,gym_pierna:28,gym_tiron:30,postura_completa:22,postura_movilidad:15,
        salud_equilibrio:21,salud_fuerza_a:23,salud_fuerza_b:23});});
    test("buildSteps: cardio es un solo paso cronometrado sin descanso",app=>{limpio(app);
      const s=app.w.buildSteps("gym_empuje")[0];
      expect({id:s.id,kind:s.kind,seconds:s.seconds,restAfter:s.restAfter,label:s.label}).toEqual(
        {id:"caminadora",kind:"timer",seconds:300,restAfter:0,label:"Calentamiento general"});});
    test("buildSteps: series con carga, descanso entre series y no tras la ultima",app=>{limpio(app);
      const st=app.w.buildSteps("gym_empuje").filter(s=>s.id==="press_banca_db");
      expect(st.map(s=>s.label)).toEqual(["Serie 1 de 4","Serie 2 de 4","Serie 3 de 4","Serie 4 de 4"]);
      expect(st.map(s=>s.restAfter)).toEqual([120,120,120,0]);
      expect(st.map(s=>s.first)).toEqual([true,false,false,false]);
      expect([st[0].kind,st[0].reps,st[0].load,st[0].exI,st[0].exN]).toEqual(["count",8,true,6,12]);});
    test("buildSteps: por lado y aguantes por lado",app=>{limpio(app);
      const r=app.w.buildSteps("salud_fuerza_b").filter(s=>s.id==="remo_db");
      expect(r.map(s=>s.label)).toEqual(["Serie 1 de 2 · cada lado","Serie 2 de 2 · cada lado"]);
      expect(r[0].perSide).toBe(true);expect(r[0].reps).toBe(12);
      const e=app.w.buildSteps("salud_equilibrio").filter(s=>s.id==="equilibrio_unipodal");
      expect(e.map(s=>s.side)).toEqual(["izq","der","izq","der"]);
      expect(e.map(s=>s.restAfter)).toEqual([0,20,0,0]);
      expect(e[0].label).toBe("Serie 1/2 · Izquierdo");});
    test("buildSteps: aguante simple y ajuste del usuario a 2 series",app=>{
      limpio(app,{rp_doses:{gym_empuje:{press_banca_db:{sets:2}}}});
      const g=app.w.buildSteps("salud_equilibrio").filter(s=>s.id==="caminata_granjero");
      expect(g.map(s=>[s.kind,s.seconds,s.label,s.restAfter])).toEqual([["timer",30,"Mantén 1 de 2",45],["timer",30,"Mantén 2 de 2",0]]);
      expect(app.w.buildSteps("gym_empuje").filter(s=>s.id==="press_banca_db").length).toBe(2);});
    test("buildSteps: un descanso de 0 s en un aguante se respeta",
      app=>{limpio(app,{rp_doses:{postura_completa:{isometricos_cervicales:{rest:0}}}});
        const s=app.w.buildSteps("postura_completa").filter(x=>x.id==="isometricos_cervicales");
        expect(s.map(x=>x.restAfter)).toEqual([0,0,0]);});
    test("buildSteps: un descanso de 0 s en un aguante por lado se respeta",app=>{
      limpio(app,{rp_doses:{salud_equilibrio:{equilibrio_unipodal:{rest:0}}}});
      const e=app.w.buildSteps("salud_equilibrio").filter(s=>s.id==="equilibrio_unipodal");
      expect(e.map(s=>s.side)).toEqual(["izq","der","izq","der"]);
      expect(e.map(s=>s.restAfter)).toEqual([0,0,0,0]);});
    test("buildSteps: un aguante propio creado con descanso 0 no descansa entre series",app=>{
      limpio(app,{rp_custom:{u_aguante0:{name:"Aguante de prueba",type:"hold",sets:3,holdSec:20,rest:0,load:false,zona:"core",eq:"",steps:[]},
                             u_lado0:{name:"Aguante por lado de prueba",type:"hold_side",sets:2,holdSec:20,rest:0,load:false,zona:"core",eq:"",steps:[]}},
        rp_extras:{salud_equilibrio:["u_aguante0","u_lado0"]}});
      app.w.mergeCustom();
      const st=app.w.buildSteps("salud_equilibrio");
      expect(st.filter(s=>s.id==="u_aguante0").map(s=>s.restAfter)).toEqual([0,0,0]);
      expect(st.filter(s=>s.id==="u_lado0").map(s=>s.restAfter)).toEqual([0,0,0,0]);});
    test("buildSteps: el descanso del programa en aguantes no cambia",app=>{limpio(app);
      expect(app.w.buildSteps("postura_completa").filter(s=>s.id==="isometricos_cervicales").map(s=>s.restAfter)).toEqual([15,15,0]);
      expect(app.w.buildSteps("salud_equilibrio").filter(s=>s.id==="caminata_granjero").map(s=>s.restAfter)).toEqual([45,0]);});
    test("estMinutes: minutos estimados de cada rutina (linea base)",app=>{limpio(app);
      const m={};Object.keys(app.ev("ROUTINES")).forEach(k=>m[k]=app.w.estMinutes(k));
      expect(m).toEqual({cuello_rostro:19,gym_empuje:58,gym_pierna:60,gym_tiron:60,postura_completa:21,postura_movilidad:14,
        salud_equilibrio:26,salud_fuerza_a:28,salud_fuerza_b:28});
      expect(app.w.estMinutes("no_existe")).toBe(0);});
    test("estMinutes: sube si el usuario anade series",app=>{
      limpio(app,{rp_doses:{gym_empuje:{press_banca_db:{sets:6}}}});
      expect(app.w.estMinutes("gym_empuje")).toBeGreaterThan(58);});
    /* HU-97: lo que en el gimnasio pasa siempre y antes no contaba. HU-132: y el descanso entre dos de fuerza, tambien en casa;
       que sea el mismo que hace la guia lo miran las pruebas del guiado */
    test("estMinutes: cuenta el descanso entre un ejercicio de fuerza y el siguiente y, en el gimnasio, llegar al primero y las series de aproximación que la guía enseña",app=>{limpio(app);
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),T=app.ev("TIEMPO"),ENTRE={gym_empuje:[90,60,45,45,45,45],gym_tiron:[90,60,45,45,60,45,45,45],gym_pierna:[90,45,45,45,45,45],
          salud_equilibrio:[45,45,30],salud_fuerza_a:[45,45,45,30],salud_fuerza_b:[45,40,45,40],postura_completa:[45],cuello_rostro:[45]},
        mas=Object.fromEntries(Object.keys(ENTRE).map(k=>[k,ENTRE[k].reduce((a,s)=>a+s-T.paso,0)]));
      /* lo que enseña la guia con kilos de sobra, por ejercicio, y lo que tarda */
      ["gym_empuje","gym_tiron","gym_pierna"].forEach(k=>{limpio(app);app.w.openRoutine(k);const l=app.w.effList(k).filter(id=>EX[id].load===true&&R[k].warm.indexOf(id)<0),
          a=l.map(id=>app.w.aproxDe(id,100)),s=a.reduce((t,x)=>t+x.reduce((u,p)=>u+p[1]*3.5+30,0),0);
        /* la primera lleva dos y alguna mas lleva una: si no, no se esta mirando nada */
        expect([k,a[0].length,a.slice(1).some(x=>x.length===1),a.slice(1).some(x=>!x.length)]).toEqual([k,2,true,true]);mas[k]+=s+30;});
      const con=Object.fromEntries(Object.keys(R).map(k=>[k,app.w.estMinutes(k)])),v=Object.assign({},T);let sin;
      try{T.pasoGym=T.paso;T.aprox=T.otro=T.mismo=0;app.w.eval("__a=APROX[1];__b=APROX[2];APROX[1]=[];APROX[2]=[]");sin=Object.fromEntries(Object.keys(R).map(k=>[k,app.w.estMinutes(k)]));}
      finally{Object.assign(T,v);app.w.eval("APROX[1]=__a;APROX[2]=__b");}
      Object.keys(R).forEach(k=>expect([k,Math.abs(con[k]-sin[k]-(mas[k]||0)/60)<1,R[k].group==="Gimnasio"?con[k]-sin[k]>6:!!mas[k]||con[k]===sin[k]]).toEqual([k,true,true]));});
    test("estMinutes: la cifra no salta con los kilos, y es la misma hoy y siempre",app=>{
      ["gym_empuje","gym_pierna","salud_fuerza_a"].forEach(k=>{limpio(app);const M=app.w.estMinutes(k);
        limpio(app,{rp_logs:Object.fromEntries(app.w.effList(k).filter(id=>app.ev("EX")[id].load===true).map(id=>[id,[{date:F.fecha(7),sets:[{w:40,reps:10},{w:40,reps:10},{w:40,reps:10}]}]]))});
        expect([k,app.w.estMinutes(k),app.w.minutosCon(k),app.w.minutosCon(k,null,true)]).toEqual([k,M,M,M]);});});
    /* el descanso entre series cuenta entero o nada: con rest:0 resta todo lo
       que habria descansado, no 30 s por hueco */
    test("estMinutes: un descanso de 0 s ajustado se respeta (series)",app=>{
      /* press de banca: 4 series y 120 s, 3 huecos = 6 min exactos */
      limpio(app,{rp_doses:{gym_empuje:{press_banca_db:{rest:0}}}});
      expect(app.w.estMinutes("gym_empuje")).toBe(58-6);});
    test("estMinutes: un descanso de 0 s ajustado se respeta (aguantes)",app=>{
      const m=d=>{limpio(app,{rp_doses:{salud_equilibrio:d}});return app.w.estMinutes("salud_equilibrio");};
      /* granjero a 3 series: 2 huecos de 45 s y 30 s menos al llegar (con 0 tampoco se descansa antes, HU-132) = 2 min exactos */
      expect(m({caminata_granjero:{sets:3}})-m({caminata_granjero:{sets:3,rest:0}})).toBe(2);
      /* unipodal por lado a 4 series: 3 huecos de 20 s = 1 min exacto */
      expect(m({equilibrio_unipodal:{sets:4}})-m({equilibrio_unipodal:{sets:4,rest:0}})).toBe(1);});

    /* ---------- HU-47, HU-114: la rutina recortada a N minutos ---------- */
    /* lo que tiene que cumplir el recorte de k a n minutos, sea la rutina que sea. Se mide
       con la cuenta de la app (estMinutes con otro recorte), no con la de calculaRecorte */
    const cumple=(app,k,n)=>{const w=app.w,casa=app.ev("ROUTINES")[k].group!=="Gimnasio",salud=w.goalPref()==="salud",r=app.ev("ROUTINES")[k],MUSC=app.ev("MUSC"),Z=app.ev("ZONAS"),rc=w.calculaRecorte(k,n),t=(...x)=>[k,n].concat(x);
      if(!rc)return null;
      const suyos=id=>Object.keys(MUSC[id]||{}).filter(z=>MUSC[id][z]>=1),filas=w.filasDe(k),hay=w.effList(k,undefined,undefined,rc),ser=(id,q)=>w.doseHoy(k,id,null,q||rc).sets,
        cal=filas.filter(x=>(r.warm||[]).indexOf(x.origin)>=0||!r.hecha&&app.ev("EX")[x.id].tag==="calent").map(x=>x.id),sec=filas.filter(x=>(r.secondary||[]).indexOf(x.origin)>=0).map(x=>x.id),
        pr=filas.filter(x=>cal.indexOf(x.id)<0&&sec.indexOf(x.id)<0).map(x=>x.id),dos=pr.slice(0,2),quedan=pr.filter(id=>hay.indexOf(id)>=0),fuera=pr.filter(id=>hay.indexOf(id)<0),
        minCal=q=>w.minutosDe(filas.filter(x=>cal.indexOf(x.id)>=0&&(!q||hay.indexOf(x.id)>=0)).map(x=>({id:x.id,o:x.origin,d:w.doseHoy(k,x.id,null,q||null)})),k),
        fijo=id=>r.group==="Casa"&&["equilibrio_unipodal","caminata_granjero"].indexOf(id)>=0,cubre=(z,l)=>l.some(id=>suyos(id).indexOf(z)>=0);
      expect(t("cabe",w.estMinutes(k,rc)<=n)).toEqual(t("cabe",true));
      if(w.estMinutes(k,null)<=n){expect(t(rc)).toEqual(t({min:n,quitar:[],series:{}}));return rc;}
      /* 1 · sin el bloque secundario */
      expect(t("sec",sec.filter(id=>hay.indexOf(id)>=0))).toEqual(t("sec",[]));
      /* 2 · del calentamiento sale solo lo que no prepara los dos primeros, y quedan 5 minutos. En casa, entero */
      const calFuera=cal.filter(id=>hay.indexOf(id)<0),prepara=id=>Z[id].p.some(z=>dos.some(d=>w.musculosDe(d).indexOf(z)>=0));
      expect(t("cal",casa?calFuera:calFuera.filter(prepara))).toEqual(t("cal",[]));
      if(calFuera.length||casa||salud)expect(t("minCal",minCal(rc)>=Math.min(5,minCal()))).toEqual(t("minCal",true));
      /* los dos primeros se quedan, y nadie baja de 2 series ni sube de las suyas */
      dos.concat(pr.filter(fijo)).forEach(id=>expect(t(id,hay.indexOf(id)>=0)).toEqual(t(id,true)));
      hay.forEach(id=>{const e=w.dose(k,id).sets;expect(t(id,ser(id)>=Math.min(2,e)&&ser(id)<=e)).toEqual(t(id,true));});
      /* 4 · un musculo principal solo se pierde si, con todo a 2 series y sin nada que se repita, su ejercicio no cabia */
      let q=quedan.slice();[true,false].forEach(a=>quedan.slice(2).reverse().forEach(id=>{const o=q.filter(y=>y!==id);if(q.length>o.length&&!fijo(id)&&(!a||w.aislado(id))&&suyos(id).every(z=>cubre(z,o)))q=o;}));
      fuera.filter(id=>suyos(id).some(z=>!cubre(z,quedan))).forEach(id=>expect(t("no cabia",id,w.estMinutes(k,Object.assign({},rc,{quitar:rc.quitar.filter(x=>x!==id).concat(quedan.filter(y=>q.indexOf(y)<0)),
        series:Object.fromEntries(pr.map(y=>[y,2]))}))>n)).toEqual(t("no cabia",id,true)));
      /* 5 · lo que sobra se devuelve: ni una serie mas cabe */
      quedan.filter(id=>ser(id)<w.dose(k,id).sets).forEach(id=>expect(t("una mas",id,w.estMinutes(k,Object.assign({},rc,{series:Object.assign({},rc.series,{[id]:ser(id)+1})}))>n)).toEqual(t("una mas",id,true)));
      return rc;};
    test("calculaRecorte: en todas las rutinas y con los dos objetivos cabe en N, con el orden fijo, y lo que falta es porque no cabía",app=>{
      const N=[60,45,30,20];
      ["masa","salud"].forEach(goal=>Object.keys(app.ev("ROUTINES")).forEach(k=>{limpio(app,{rp_prefs:{goal:goal}});const M=app.w.estMinutes(k);
        /* se ofrece todo lo que dure menos que entera */
        expect([k,app.w.opcionesRecorte(k).map(x=>x.min)]).toEqual([k,N.filter(n=>n<M)]);
        N.concat(M,M+5).forEach(n=>expect([k,n,!!cumple(app,k,n)]).toEqual([k,n,true]));}));});
    test("calculaRecorte: con rutinas propias al azar nunca queda vacío, no se pasa del tiempo ni pierde un músculo habiendo sitio",app=>{
      let s=114;const azar=n=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/2147483648*n);},EX=app.ev("EX"),R=app.ev("ROUTINES");
      const saca=(l,n)=>{const o=l.slice(),v=[];while(n--&&o.length)v.push(o.splice(azar(o.length),1)[0]);return v;};let no=0,si=0;
      for(let i=0;i<60;i++){const g=i%3?"Gimnasio":"Casa",ks=Object.keys(R).filter(k=>R[k].group===g&&!R[k].propia),cal=[...new Set([].concat(...ks.map(k=>R[k].warm)))],
          resto=[...new Set([].concat(...ks.map(k=>R[k].list.concat(R[k].extras))))].filter(id=>cal.indexOf(id)<0),w=saca(cal,azar(6)),l=saca(resto,2+azar(11)),goal=azar(3)?"masa":"salud",
          dosis=Object.fromEntries(l.filter(()=>!azar(3)).map(id=>[id,{sets:1+azar(6)}]));
        limpio(app,{rp_prefs:{goal:goal},rp_rutinas:{v:1,r:{r_azar:{name:"Al azar",group:g,propia:true,list:w.concat(l),warm:w}}},rp_doses:{r_azar:dosis}});app.w.mergeCustom();
        [60,45,30,20].forEach(n=>{const rc=cumple(app,"r_azar",n);rc?si++:no++;if(rc)expect(app.w.effList("r_azar",undefined,undefined,rc).filter(id=>w.indexOf(id)<0).length>1).toBe(true);});}
      /* no caber es lo raro: solo con dos muy largos delante, a 20 min */
      expect([si>210,no<12]).toEqual([true,true]);limpio(app);app.w.mergeCustom();});
    /* ---------- HU-48: el periodo de las curvas ---------- */
    test("enRango: '3m' solo los últimos 3 meses, '1a' el último año y 'todo' todo; sin elegir o con uno que no existe, '3m'",app=>{
      const pon=(r,otro)=>limpio(app,{rp_prefs:Object.assign({goal:"masa"},r===undefined?{}:{chartRange:r},otro)}),n=F.fecha;
      /* el limite, contado aparte: el mismo dia del mes, hace m meses, o el ultimo de aquel mes */
      const hace=m=>{const [a,b,c]=n(0).split("-").map(Number),t=a*12+b-1-m,y=Math.floor(t/12),mm=t%12+1,ult=new Date(Date.UTC(y,mm,0)).getUTCDate();
          return y+"-"+String(mm).padStart(2,"0")+"-"+String(Math.min(c,ult)).padStart(2,"0");},
        l=[];for(let i=800;i>=0;i--)l.push({date:n(i),v:i});
      const ve=()=>app.w.enRango(l).map(x=>x.date),desde=f=>l.map(x=>x.date).filter(d=>d>=f);
      pon("3m");expect(ve()).toEqual(desde(hace(3)));expect(ve().length<95).toBe(true);
      pon("1a");expect(ve()).toEqual(desde(hace(12)));expect([365,366,367]).toContain(ve().length);
      pon("todo");expect(ve()).toHaveLength(801);
      [undefined,null,"","6m",3,{},["todo"],"<b>x</b>"].forEach(r=>{pon(r);expect([r,ve().length]).toEqual([r,desde(hace(3)).length]);});
      /* solo filtra: la lista que recibe no cambia, y sin puntos no falla */
      pon("3m");expect(l).toHaveLength(801);expect(app.w.enRango([])).toEqual([]);});
    test("haceMeses: el día 31 cae en el último de un mes más corto, y cruza el año",app=>{
      const en=(dia,m)=>{const R=app.w.today;app.w.today=()=>dia;try{return app.w.haceMeses(m);}finally{app.w.today=R;}};
      expect([en("2026-05-31",3),en("2024-05-31",3),en("2026-01-15",3),en("2026-03-31",12),en("2024-02-29",12),en("2026-12-31",3),en("2026-10-06",3)])
        .toEqual(["2026-02-28","2024-02-29","2025-10-15","2025-03-31","2023-02-28","2026-09-30","2026-07-06"]);});
    test("porSemanas: hasta 60 puntos no toca nada; con más, uno por semana, el más alto y en su fecha",app=>{
      const l=k=>{const o=[];for(let i=k-1;i>=0;i--)o.push({date:F.fecha(i),v:(i*37)%101});return o;};
      expect(app.w.porSemanas(l(60))).toEqual(l(60));expect(app.w.porSemanas([])).toEqual([]);
      const d=l(61),r=app.w.porSemanas(d),lunes=f=>{const x=new Date(f+"T12:00:00Z");x.setUTCDate(x.getUTCDate()-(x.getUTCDay()+6)%7);return x.toISOString().slice(0,10);},m={};
      d.forEach(x=>{(m[lunes(x.date)]=m[lunes(x.date)]||[]).push(x);});
      expect(r.map(x=>lunes(x.date))).toEqual(Object.keys(m).sort());
      r.forEach(x=>{const s=m[lunes(x.date)];expect(x.v).toBe(Math.max(...s.map(y=>y.v)));expect(s.some(y=>y.date===x.date&&y.v===x.v)).toBe(true);});
      /* con el mismo valor toda la semana, el primero; y la que recibe no cambia */
      const igual=d.map(x=>({date:x.date,v:5}));expect(app.w.porSemanas(igual).map(x=>x.date)).toEqual(Object.keys(m).sort().map(k=>m[k][0].date));expect(d).toEqual(l(61));});

    /* ---------- fechas ---------- */
    test("dlocal: AAAA-MM-DD es medianoche LOCAL (no UTC)",app=>{
      const d=app.w.dlocal("2026-09-23");
      expect([d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes()]).toEqual([2026,8,23,0,0]);
      ["2026-01-01","2026-03-08","2026-11-01","2026-12-31","2024-02-29","2027-01-01"].forEach(s=>
        expect(app.w.ds(app.w.dlocal(s))).toBe(s));
      expect(app.w.ds(app.w.dlocal(app.w.today()))).toBe(F.fecha(0));});
    /* el reloj de las pruebas (lib.js y prelude.js): hoy a las 12:00 locales
       sea la hora que sea al correrlas, el mismo en el arnes y en la app, y
       avanzando. La prueba que necesita otra hora la pone ella */
    test("reloj de las pruebas: el arnés y la app marcan hoy a las 12:00, no la hora de la corrida, salvo que la prueba ponga la suya",async app=>{
      expect([new Date().getHours(),new app.w.Date().getHours()]).toEqual([12,12]);
      expect(Math.abs(app.w.Date.now()-Date.now())).toBeLessThan(1000);
      expect(app.w.today()).toBe(F.fecha(0));
      const t0=Date.now(),a0=app.w.Date.now();await app.espera(50);
      expect([Date.now()>t0,app.w.Date.now()>a0]).toEqual([true,true]);
      await app.enZona("UTC",()=>{expect([new app.w.Date().getHours(),app.w.today()]).toEqual([23,"2026-11-04"]);},"2026-11-04T23:59:30Z");
      expect(Pruebas.conReloj("UTC","2026-10-01T00:05:00Z",()=>[new Date().getHours(),F.fecha(0)])).toEqual([0,"2026-10-01"]);
      expect(new Date().getHours()).toBe(12);});
    /* dias de calendario con cambio de hora: de medianoche local a medianoche
       local hay 23 o 25 h, y un dia sin medianoche (Santiago, 6 de septiembre
       de 2026) empieza a la 01:00. Math.floor cuenta un dia de menos en los
       de 23 h; Math.round, no. La verdad, con las fechas leidas en UTC */
    test("diasEntre con cambio de hora (Madrid, Santiago de Chile, Nueva York): días de calendario, donde Math.floor fallaría",async app=>{
      const utc=s=>{const p=s.split("-").map(Number);return Date.UTC(p[0],p[1]-1,p[2]);};
      const casos={
        "Europe/Madrid":[["2026-03-28","2026-03-29"],["2026-03-29","2026-03-30"],["2026-03-28","2026-04-04"],
          ["2026-10-24","2026-10-25"],["2026-10-25","2026-10-26"],["2026-10-20","2026-11-03"],["2026-01-01","2027-01-01"]],
        "America/Santiago":[["2026-04-04","2026-04-05"],["2026-04-01","2026-04-08"],["2026-09-05","2026-09-06"],
          ["2026-09-06","2026-09-07"],["2026-09-05","2026-09-07"],["2026-08-31","2026-09-14"]],
        "America/New_York":[["2026-03-07","2026-03-08"],["2026-03-08","2026-03-09"],["2026-03-01","2026-03-15"],
          ["2026-10-31","2026-11-01"],["2026-11-01","2026-11-02"],["2026-10-26","2026-11-09"]]};
      /* los pares de horas justas (24 h por dia): el resto cruza un dia de 23 o 25 h */
      const justos={
        "Europe/Madrid":["2026-03-28>2026-03-29","2026-10-24>2026-10-25","2026-01-01>2027-01-01"],
        "America/Santiago":["2026-09-05>2026-09-06"],
        "America/New_York":["2026-03-07>2026-03-08","2026-10-31>2026-11-01"]};
      /* y en los que floor se queda corto: los que cruzan el dia de 23 h */
      const cortos={
        "Europe/Madrid":["2026-03-29>2026-03-30","2026-03-28>2026-04-04"],
        "America/Santiago":["2026-09-06>2026-09-07","2026-09-05>2026-09-07","2026-08-31>2026-09-14"],
        "America/New_York":["2026-03-08>2026-03-09","2026-03-01>2026-03-15"]};
      for(const z of Object.keys(casos))await app.enZona(z,()=>{
        const floor=[],enteros=[];
        casos[z].forEach(([a,b])=>{const cal=(utc(b)-utc(a))/864e5,crudo=(app.w.dlocal(b)-app.w.dlocal(a))/864e5;
          expect([z,a,b,app.w.diasEntre(a,b)]).toEqual([z,a,b,cal]);
          expect([z,a,b,app.w.diasEntre(b,a)]).toEqual([z,a,b,-cal]);
          if(Math.floor(crudo)!==cal)floor.push(a+">"+b);
          if(crudo===cal)enteros.push(a+">"+b);});
        /* la zona emulada tiene de verdad sus cambios de hora */
        expect([z,enteros]).toEqual([z,justos[z]]);
        expect([z,floor]).toEqual([z,cortos[z]]);});});
    /* la racha mas larga tambien cuenta dias de calendario: cinco dias seguidos
       que cruzan un dia de 23 o de 25 h son una racha de cinco */
    test("la mejor racha no se corta en los días de cambio de hora (Madrid, Santiago de Chile, Nueva York)",async app=>{
      const casos=[["Europe/Madrid","2026-03-27"],["Europe/Madrid","2026-10-23"],["America/Santiago","2026-04-03"],
        ["America/Santiago","2026-09-04"],["America/New_York","2026-03-06"],["America/New_York","2026-10-30"]];
      const dia=(s,n)=>{const p=s.split("-").map(Number);return new Date(Date.UTC(p[0],p[1]-1,p[2]+n)).toISOString().slice(0,10);};
      for(const [z,d0] of casos)await app.enZona(z,()=>{
        app.w.jset("rp_history",[0,1,2,3,4].map(n=>({date:dia(d0,n).split("-").reverse().join("/"),routine:"full"})));app.w.jset("rp_streak",{});
        expect([z,d0,app.w.recalcStreak().best]).toEqual([z,d0,5]);
        /* y un hueco de verdad la sigue cortando */
        app.w.jset("rp_history",[0,1,3,4].map(n=>({date:dia(d0,n).split("-").reverse().join("/"),routine:"full"})));app.w.jset("rp_streak",{});
        expect([z,d0,app.w.recalcStreak().best]).toEqual([z,d0,2]);},"2026-12-01T12:00:00Z");});
    test("wkKey: la semana empieza el lunes, el domingo es del lunes anterior",app=>{
      const k=s=>app.w.wkKey(app.w.dlocal(s));
      expect([k("2026-09-21"),k("2026-09-23"),k("2026-09-27"),k("2026-09-28")]).toEqual(["2026-09-21","2026-09-21","2026-09-21","2026-09-28"]);});

    /* ---------- indice de fuerza ---------- */
    test("strengthIdx: null sin 3 sesiones del mismo ejercicio con peso",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(13,"gym_empuje",[[30,8]]),reg(6,"gym_empuje",[[32.5,8]])]}});
      expect(app.w.strengthIdx(null)).toBe(null);});
    test("strengthIdx: ultimo e1RM contra la mediana de las tres primeras",app=>{
      limpio(app,{rp_logs:{press_banca_db:[reg(20,"gym_empuje",[[30,8],[25,8]]),reg(13,"gym_empuje",[[32.5,8]]),reg(6,"gym_empuje",[[35,8],[40,15]])]}});
      const e=(w,r)=>w*(1+r/30),r=app.w.strengthIdx(null);
      expect(r.n).toBe(1);
      expect(r.idx).toBeCloseTo(100*e(35,8)/e(32.5,8),6);});
    test("strengthIdx: ignora lo que lleva mas de 21 dias sin entrenar y respeta el corte",app=>{
      const L={press_banca_db:[reg(40,"gym_empuje",[[30,8]]),reg(33,"gym_empuje",[[32.5,8]]),reg(26,"gym_empuje",[[35,8]])]};
      limpio(app,{rp_logs:L});
      expect(app.w.strengthIdx(null)).toBe(null);
      const r=app.w.strengthIdx(F.fecha(20));
      expect(r&&r.n).toBe(1);
      expect(app.w.strengthIdx(F.fecha(30))).toBe(null);});
    test("strengthIdx: con una zona solo cuenta los ejercicios cuyo musculo principal es de ella",app=>{
      const L=w=>[reg(20,"gym_empuje",[[30,8]]),reg(13,"gym_empuje",[[30,8]]),reg(6,"gym_empuje",[[w,8]])],
        /* pecho, hombro lateral, espalda, cuadriceps */
        R={press_banca_db:L(33),elevaciones_laterales:L(36),jalon_pecho:L(39),hack_squat:L(42)};
      limpio(app,{rp_logs:R});
      const v=z=>{const r=app.w.strengthIdx(null,undefined,z);return r&&[Math.round(r.idx*1e6)/1e6,r.n];};
      expect([v("empuje"),v("tiron"),v("pierna")]).toEqual([[115,2],[130,1],[140,1]]);
      expect(v()).toEqual([125,4]);expect(app.w.strengthIdx(null)).toEqual(app.w.strengthIdx(null,R));
      expect(app.w.strengthIdx(null,R,"empuje")).toEqual(app.w.strengthIdx(null,undefined,"empuje"));
      /* sin ninguno de la zona, nada: el press trabaja triceps, y manda el principal */
      limpio(app,{rp_logs:{press_banca_db:R.press_banca_db}});expect([v("empuje"),v("tiron"),v("pierna")]).toEqual([[110,1],null,null]);});
  });

  /* ---------- la progresion con los telefonos tal como los dejo v35 ----------
     Calcular el objetivo de hoy de todos los ejercicios de todas las rutinas
     no escribe nada ni crea claves, y ningun objetivo sale roto. Tiene que ser
     la primera prueba del escenario: mira los datos recien arrancados.
     CLAVES_V35: las claves que ya usaba v35, mas las que pone el arranque: rp_schema (v36)
     y rp_planes, desde cuando esta la semana puesta (HU-133). */
  const CLAVES_V35=["rp_bw","rp_checks","rp_custom","rp_doses","rp_extras","rp_history","rp_lastexport","rp_logged",
    "rp_logs","rp_medidas","rp_notes","rp_pain","rp_plan","rp_prefs","rp_rem","rp_session","rp_streak","rp_swaps",
    "rp_theme","rp_weekgoal","rp_schema","rp_planes"];
  const nuevas=app=>app.claves().filter(k=>CLAVES_V35.indexOf(k)<0);
  /* con la lista declarada, en casa ninguna subida propone una mancuerna que no hay */
  function sinEscribir(app){app.reiniciarMemoria();
    expect(nuevas(app)).toEqual([]);
    const antes=app.foto(),rotos=[],R=app.ev("ROUTINES"),lista=(app.leer("rp_prefs")||{}).pesosDB;let n=0;
    Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{
      const t=app.w.todayTarget(k,id),s=app.w.suggestLoad(id,k);
      if(t){n++;if(!(isFinite(t.w)&&t.w>=0&&t.reps>=1&&Math.round(t.reps)===t.reps&&t.why))rotos.push(k+" "+id+" "+JSON.stringify(t));
        if(t.subeCarga&&lista&&R[k].group==="Casa"&&lista.indexOf(t.w)<0)rotos.push(k+" "+id+" sube a una mancuerna que no hay "+JSON.stringify(t));}
      if(!(isFinite(s.w)&&s.reps>=1))rotos.push(k+" "+id+" suggestLoad "+JSON.stringify(s));}));
    expect(rotos).toEqual([]);
    expect(n).toBeGreaterThan(20);
    expect(app.foto()).toEqual(antes);}

  escenario("Lógica · progresión con los datos de v35 del gimnasio",F.dueno,()=>{
    test("todas las rutinas: objetivos validos, sin escribir nada ni crear claves",sinEscribir);
    test("en el guiado, elevaciones laterales a 8 kg con tope+2 lleno proponen 9 kg y dicen por que",app=>{
      const D=F.dueno();
      /* en este juego de datos van a 3 series (rp_doses): las tres en 22 */
      D.rp_logs.elevaciones_laterales.push(reg(1,"gym_empuje",veces(3,8,22)));
      limpio(app,D);
      app.w.openRoutine("gym_empuje");app.w.startRoutine("elevaciones_laterales");
      expect(app.ev("steps[stepi].id")).toBe("elevaciones_laterales");
      expect(app.texto("#lw")).toBe("9");
      expect(app.texto("#lr")).toBe("12");
      expect(app.texto("#guided .gayuda")).toContain("Llegaste a 22 reps: sube a 9 kg y vuelve a 12");
      expect(app.masTexto(".qwhy")).toContain("Llegaste a 22 reps: sube a 9 kg y vuelve a 12");
      expect(nuevas(app)).toEqual([]);
      app.reiniciarMemoria();});
  });

  escenario("Lógica · progresión con los datos de v35 de casa",F.madre,()=>{
    test("todas las rutinas: objetivos validos, sin escribir nada ni crear claves",sinEscribir);
    /* el ultimo peso muerto rumano de casa es con la mancuerna de 3 kg: 2 series
       de 12 (la anterior, 11). Estas pruebas son de la lista (HU-07/HU-08) y su
       regla es la de masa: el juego va con goal masa salvo que se pida salud,
       que (HU-16) solo sale del rango tras dos sesiones llenas al mismo peso */
    const casa=(lista,series,goal)=>{const D=F.madre();D.rp_prefs.goal=goal||"masa";
      if(lista)D.rp_prefs.pesosDB=lista;else delete D.rp_prefs.pesosDB;
      if(series)D.rp_logs.peso_muerto_rumano_db.push(reg(1,"salud_fuerza_b",series));
      return D;};
    /* DATOS-10 (revision del Sprint 2): con la mas pesada y todas las series en
       tope+2 o mas, «estira a 14» se repetia para siempre. Se mantiene y se
       propone hacerlo mas dificil, con las marcas mantiene y masDificil */
    const pesada=(w,reps)=>({w:w,reps:reps,mantiene:true,masDificil:true,
      why:"Ya haces "+reps+" con tu mancuerna más pesada: hazlo más lento o con una pausa"}),
      /* HU-40: con las dos ultimas sesiones llenas, en masa se ofrece ademas una
         serie mas; en salud, sin mas escalones, mantenerlo ya es el objetivo */
      techoDe=(goal,w,reps)=>goal==="masa"?Object.assign(pesada(w,reps),{serie:true})
        :{w:w,reps:reps,mantiene:true,masDificil:true,why:"Estás en tu techo con este material: mantenerlo ya es el objetivo"};
    test("sin pesosDB: la mancuerna de 3 kg estira a 14 y, con las series en 14, propone 4 kg",app=>{
      limpio(app,casa(null));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:3,reps:14,extiende:true,
        why:"El salto de peso sería más del 10 %: estira el rango a 14 reps"});
      limpio(app,casa(null,veces(2,3,14)));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:4,reps:8,subeCarga:true,
        why:"Llegaste a 14 reps: sube a 4 kg y vuelve a 8"});
      expect(sug(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:4,reps:8,why:"Llegaste a 14 reps: sube a 4 kg y vuelve a 8"});});
    test("con pesosDB declarado sigue mandando la lista: nunca propone una mancuerna que no hay",app=>{
      limpio(app,casa([1,2,3],veces(2,3,14)));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual(techoDe("masa",3,14));
      limpio(app,casa([1,2,3],veces(2,3,13)));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:3,reps:14,extiende:true,serie:true,
        why:"Ya usas tu mancuerna más pesada: estira a 14 reps"});
      limpio(app,casa([1,2,3,5]));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:3,reps:14,extiende:true,
        why:"Tu siguiente mancuerna (5 kg) es un salto grande: antes llega a 14 reps"});
      limpio(app,casa([1,2,3,5],veces(2,3,14)));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:5,reps:8,subeCarga:true,
        why:"Sube a tu mancuerna de 5 kg y vuelve a 8 reps"});});
    /* En casa lo que lleva carga se hace con esas mancuernas aunque el
       ejercicio no sea "de mancuerna": sentarse con una al pecho (silla), la
       zancada (sin aparato) y los gemelos (maquina en el gimnasio) */
    const otra=(app,id,k,series,lista,goal)=>{const D=F.madre();D.rp_prefs.pesosDB=lista||[1,2,3];D.rp_prefs.goal=goal||"masa";
      (D.rp_logs[id]=D.rp_logs[id]||[]).push(reg(1,k,series));limpio(app,D);return tt(app,id,k);};
    test("con pesosDB, sentarse, zancada y gemelos en casa: con la de 3 kg en tope+2 no proponen 4",app=>{
      const mas=reps=>({w:3,reps:reps,extiende:true,why:"Ya usas tu mancuerna más pesada: estira a "+reps+" reps"});
      /* ya en tope+2: se mantiene y se hace mas dificil (DATOS-10) */
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,3,14))).toEqual(pesada(3,14));
      expect(otra(app,"sentadilla_silla","salud_equilibrio",veces(2,3,14))).toEqual(pesada(3,14));
      expect(otra(app,"zancada_estatica","salud_fuerza_a",veces(2,3,14))).toEqual(pesada(3,14));
      expect(otra(app,"elevacion_pantorrilla","salud_fuerza_a",veces(2,3,22))).toEqual(pesada(3,22));
      expect(otra(app,"elevacion_pantorrilla","salud_fuerza_a",veces(2,3,21))).toEqual(mas(22));
      /* en el tope, igual que en v35: se estira con el mismo peso */
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,3,12))).toEqual(mas(14));
      expect(sug(app,"sentadilla_silla","salud_fuerza_a")).toEqual({w:3,reps:14,why:"Ya usas tu mancuerna más pesada: estira a 14 reps"});});
    test("con pesosDB, sentarse en casa sube por la lista: 0 → la mas ligera, 1 → 2 tras tope+2",app=>{
      /* sin peso todavia: al llenar el rango coge la mas ligera, como en v35 subia 1 kg */
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,0,12))).toEqual({w:1,reps:8,subeCarga:true,
        why:"Llenaste el rango entero: sube a 1 kg y vuelve a 8"});
      /* y si no hay de 1 kg, la mas ligera que hay; v35 proponia 1 kg igual */
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,0,12),[2,3,5])).toEqual({w:2,reps:8,subeCarga:true,
        why:"Llenaste el rango entero: sube a 2 kg y vuelve a 8"});
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,1,12))).toEqual({w:1,reps:14,extiende:true,
        why:"El salto de peso sería más del 10 %: estira el rango a 14 reps"});
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,1,14))).toEqual({w:2,reps:8,subeCarga:true,
        why:"Llegaste a 14 reps: sube a 2 kg y vuelve a 8"});
      /* entre dos de la lista (1,5 kg) sube a la siguiente que hay, no a 2,5 */
      expect(otra(app,"zancada_estatica","salud_fuerza_a",veces(2,1.5,14))).toEqual({w:2,reps:8,subeCarga:true,
        why:"Llegaste a 14 reps: sube a 2 kg y vuelve a 8"});
      /* con una de 5 kg, de 3 salta a 5 tras tope+2 */
      expect(otra(app,"elevacion_pantorrilla","salud_fuerza_a",veces(2,3,22),[1,2,3,5])).toEqual({w:5,reps:12,subeCarga:true,
        why:"Llegaste a 22 reps: sube a 5 kg y vuelve a 12"});});
    test("con pesosDB, fuera de casa los gemelos son de maquina: salto teorico, la lista no manda",app=>{
      expect(otra(app,"elevacion_pantorrilla","gym_empuje",veces(2,3,22))).toEqual({w:4,reps:12,subeCarga:true,
        why:"Llegaste a 22 reps: sube a 4 kg y vuelve a 12"});});
    /* HU-16: los mismos casos con el objetivo del juego, salud. El rango lleno
       solo en la ultima sesion (o con otro peso en la anterior) se mantiene, y
       se dice como un logro; lleno en las dos ultimas al mismo peso, la regla
       de la lista de siempre */
    const logro=(w,reps)=>({w:w,reps:reps,mantiene:true,
      why:"Rango completo con "+(w>0?w+" kg × "+reps:reps+" repeticiones")+": mantenerlo es un logro, repítelo"});
    test("salud, sin pesosDB: la de 3 kg llena el rango por primera vez y se mantiene; con las series en 14 propone 4 kg",app=>{
      limpio(app,casa(null,null,"salud"));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual(logro(3,12));
      expect(sug(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:3,reps:12,why:logro(3,12).why});
      /* 12 y luego 14 con la misma mancuerna: dos llenas, y HU-07 se cumple */
      limpio(app,casa(null,veces(2,3,14),"salud"));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:4,reps:8,subeCarga:true,
        why:"Llegaste a 14 reps: sube a 4 kg y vuelve a 8"});});
    test("salud, con pesosDB: la primera vez en el tope se mantiene y despues manda la lista",app=>{
      limpio(app,casa([1,2,3,5],null,"salud"));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual(logro(3,12));
      /* 12 y luego 14 o 13 con la mas pesada: dos llenas, y es el techo (HU-40):
         en salud ya no se pide estirar a 14 */
      [14,13].forEach(r=>{limpio(app,casa([1,2,3],veces(2,3,r),"salud"));
        expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual(techoDe("salud",3,r));});
      limpio(app,casa([1,2,3,5],veces(2,3,14),"salud"));
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:5,reps:8,subeCarga:true,
        why:"Sube a tu mancuerna de 5 kg y vuelve a 8 reps"});});
    test("salud, con pesosDB: sentarse, zancada y gemelos con un peso nuevo se mantienen; sentarse a 0 kg dos veces sube por la lista",app=>{
      /* la sesion anterior de sentarse fue a 0 kg (o no hay otra): una sola llena a ese peso */
      const S="salud";
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,3,14),null,S)).toEqual(logro(3,14));
      expect(otra(app,"sentadilla_silla","salud_equilibrio",veces(2,3,14),null,S)).toEqual(logro(3,14));
      expect(otra(app,"zancada_estatica","salud_fuerza_a",veces(2,3,14),null,S)).toEqual(logro(3,14));
      expect(otra(app,"elevacion_pantorrilla","salud_fuerza_a",veces(2,3,22),null,S)).toEqual(logro(3,22));
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,3,12),null,S)).toEqual(logro(3,12));
      expect(sug(app,"sentadilla_silla","salud_fuerza_a")).toEqual({w:3,reps:12,why:logro(3,12).why});
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,1,12),null,S)).toEqual(logro(1,12));
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,1,14),null,S)).toEqual(logro(1,14));
      expect(otra(app,"zancada_estatica","salud_fuerza_a",veces(2,1.5,14),null,S)).toEqual(logro(1.5,14));
      expect(otra(app,"elevacion_pantorrilla","salud_fuerza_a",veces(2,3,22),[1,2,3,5],S)).toEqual(logro(3,22));
      expect(otra(app,"elevacion_pantorrilla","gym_empuje",veces(2,3,22),null,S)).toEqual(logro(3,22));
      /* 0 kg × 12 tambien en la sesion del juego: dos llenas, igual que en masa */
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,0,12),null,S)).toEqual({w:1,reps:8,subeCarga:true,
        why:"Llenaste el rango entero: sube a 1 kg y vuelve a 8"});
      expect(otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,0,12),[2,3,5],S)).toEqual({w:2,reps:8,subeCarga:true,
        why:"Llenaste el rango entero: sube a 2 kg y vuelve a 8"});});
    test("con pesosDB, ninguna subida en casa propone una mancuerna que no hay, en ningun ejercicio con carga",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),malos=[];let n=0;
      ["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"].forEach(k=>{const r=R[k],
          ids=[].concat(r.list||[],r.extras||[]);Object.keys(r.swaps||{}).forEach(o=>ids.push.apply(ids,r.swaps[o]));
        ids.filter(id=>EX[id]&&EX[id].load===true).forEach(id=>{const rng=app.w.repRange(id);
          [0,1,2,3].forEach(w=>[rng[1],rng[1]+2].forEach(reps=>{
            limpio(app,{rp_prefs:{pesosDB:[1,2,3]},rp_logs:{[id]:[reg(1,k,veces(app.w.dose(k,id).sets,w,reps))]}});
            const t=tt(app,id,k);n++;
            if(!t||[0,1,2,3].indexOf(t.w)<0||(t.subeCarga&&!(t.w>w)))malos.push(k+" "+id+" "+w+"x"+reps+" "+JSON.stringify(t));}));});});
      expect(malos).toEqual([]);
      expect(n).toBeGreaterThan(80);});
    test("DATOS-10: con la mancuerna mas pesada y todas las series en tope+2 o mas, se mantiene y se hace mas dificil, en masa y en salud",app=>{
      const PM="peso_muerto_rumano_db";
      ["masa","salud"].forEach(g=>{
        /* el numero sale de los datos: 16 hechas son 16 */
        limpio(app,casa([1,2,3],veces(2,3,16),g));expect({[g]:tt(app,PM,"salud_fuerza_b")}).toEqual({[g]:techoDe(g,3,16)});
        expect({[g]:sug(app,PM,"salud_fuerza_b")}).toEqual({[g]:{w:3,reps:16,why:techoDe(g,3,16).why}});
        /* una serie por debajo de tope+2: en masa aun estira; en salud es el techo (HU-40) */
        limpio(app,casa([1,2,3],[[3,14],[3,13]],g));expect({[g]:!!tt(app,PM,"salud_fuerza_b").extiende}).toEqual({[g]:g==="masa"});
        /* reps guardadas como texto o con decimales: el entero de debajo */
        limpio(app,casa([1,2,3],veces(2,3,"14"),g));expect({[g]:tt(app,PM,"salud_fuerza_b")}).toEqual({[g]:techoDe(g,3,14)});
        limpio(app,casa([1,2,3],veces(2,3,14.7),g));expect({[g]:tt(app,PM,"salud_fuerza_b")}).toEqual({[g]:techoDe(g,3,14)});
        limpio(app,casa([1,2,3],veces(2,3,13.9),g));expect({[g]:tt(app,PM,"salud_fuerza_b")}).toEqual({[g]:g==="salud"?techoDe(g,3,13):{w:3,reps:14,extiende:true,serie:true,
          why:"Ya usas tu mancuerna más pesada: estira a 14 reps"}});
        /* lo que en casa va con la lista sin ser de mancuerna (la silla), igual */
        expect({[g]:otra(app,"sentadilla_silla","salud_fuerza_a",veces(2,3,"15"),null,g)}).toEqual({[g]:g==="masa"?pesada(3,15):logro(3,15)});});
      /* con otra mas pesada en la lista sube, como siempre */
      limpio(app,casa([1,2,3,5],veces(2,3,14)));
      expect(tt(app,PM,"salud_fuerza_b").subeCarga).toBe(true);
      /* el peor caso del porque: 80 caracteres o menos */
      const EL="elevaciones_laterales";
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,102.75]},rp_logs:{[EL]:[reg(2,"gym_empuje",veces(app.w.dose("gym_empuje",EL).sets||4,102.75,100))]}});
      const peor=tt(app,EL,"gym_empuje");expect(peor).toEqual(pesada(102.75,100));expect(peor.why.length<=80).toBe(true);
      /* en el gimnasio con «Gimnasio» la lista no manda: nunca este texto */
      limpio(app,{rp_prefs:{goal:"masa",material:"gimnasio",pesosDB:[1,2,3]},rp_logs:{press_banca_db:[reg(2,"gym_empuje",veces(4,3,14))]}});
      expect(tt(app,"press_banca_db","gym_empuje").why).not.toMatch(/mancuerna/);});
    test("DATOS-10: reps guardadas como texto o con decimales se leen como el entero de debajo en toda la propuesta",app=>{
      const PB="press_banca_db",GE="gym_empuje",con=series=>{limpio(app,{rp_prefs:{goal:"masa"},rp_logs:{[PB]:[reg(2,GE,series)]}});return tt(app,PB,GE);},
        mas1={w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"};
      /* "8" + 1 era "81" y proponia 10 */
      expect(con(veces(4,30,"8"))).toEqual(mas1);
      expect(con(veces(4,30,8.6))).toEqual(mas1);
      expect(con(veces(4,30,"8.6"))).toEqual(mas1);
      /* 9,9 no llena el rango de 10 */
      expect(con(veces(4,30,9.9))).toEqual({w:30,reps:10,why:"La vez pasada 9: hoy 10 con el mismo peso"});
      expect(con(veces(4,30,"10"))).toEqual({w:32.5,reps:6,subeCarga:true,why:"Llenaste el rango entero: sube a 32.5 kg y vuelve a 6"});
      /* y en el respaldo de suggestLoad, lo que no declara carga (wall_angels) */
      const WA="wall_angels",tgt=app.w.dose(GE,WA).reps||10;
      expect(app.w.todayTarget(GE,WA)).toBe(null);
      [String(tgt),tgt+0.8].forEach(r=>{limpio(app,{rp_logs:{[WA]:[reg(2,GE,veces(2,0,r))]}});
        expect({[r]:sug(app,WA,GE)}).toEqual({[r]:{w:0,reps:tgt+1,why:"La vez pasada llegaste a "+tgt+": prueba con "+(tgt+1)}});});});
    /* HU-08 con HU-07: el salto de una maquina (rp_inc) se dice en el gimnasio.
       En casa, con la lista declarada, lo que lleva carga se hace con esas
       mancuernas y manda la lista, aunque el mismo ejercicio (los gemelos)
       tenga guardado el salto de su maquina */
    test("con pesosDB y un salto de máquina guardado: en casa manda la lista, en el gimnasio el salto",app=>{
      const gem=(k,series)=>{limpio(app,{rp_prefs:{pesosDB:[1,2,3]},rp_inc:{elevacion_pantorrilla:5},
        rp_logs:{elevacion_pantorrilla:[reg(1,k,series)]}});return tt(app,"elevacion_pantorrilla",k);};
      expect(gem("salud_fuerza_a",veces(2,3,20))).toEqual({w:3,reps:22,extiende:true,
        why:"Ya usas tu mancuerna más pesada: estira a 22 reps"});
      expect(gem("salud_fuerza_a",veces(2,3,22))).toEqual(pesada(3,22));
      expect(gem("salud_fuerza_a",veces(2,2,22))).toEqual({w:3,reps:12,subeCarga:true,
        why:"Llegaste a 22 reps: sube a 3 kg y vuelve a 12"});
      /* en el gimnasio son de maquina: 5 sobre 40 pasa del 10 %, tras tope+2 sube a 45 */
      expect(gem("gym_empuje",veces(2,40,20))).toEqual({w:40,reps:22,extiende:true,
        why:"El siguiente peso que existe (45 kg) es un salto grande: antes llega a 22 reps"});
      expect(gem("gym_empuje",veces(2,40,22))).toEqual({w:45,reps:12,subeCarga:true,
        why:"Llegaste a 22 reps: sube a 45 kg y vuelve a 12"});
      /* primera vez: en casa el peso de arranque de la rutina (2 kg), no la placa de 5; en el gimnasio, por elegir */
      limpio(app,{rp_prefs:{pesosDB:[1,2,3]},rp_inc:{elevacion_pantorrilla:5}});
      expect(sug(app,"elevacion_pantorrilla","salud_fuerza_a").w).toBe(2);
      expect(sug(app,"elevacion_pantorrilla","gym_empuje").w).toBe(null);
      app.sembrar({rp_prefs:{pesosDB:[1,2,3]},rp_inc:{elevacion_pantorrilla:7}});
      expect(sug(app,"elevacion_pantorrilla","gym_empuje").w).toBe(null);
      expect(sug(app,"elevacion_pantorrilla","salud_fuerza_a").w).toBe(2);});
    test("con pesosDB, un salto guardado en cada ejercicio con carga no cambia nada en casa",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),distintos=[];let n=0;
      ["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"].forEach(k=>{const r=R[k],
          ids=[].concat(r.list||[],r.extras||[]);Object.keys(r.swaps||{}).forEach(o=>ids.push.apply(ids,r.swaps[o]));
        const cargados=ids.filter(id=>EX[id]&&EX[id].load===true),inc={};cargados.forEach(id=>{inc[id]=5;});
        cargados.forEach(id=>{const rng=app.w.repRange(id);
          [null,0,1,2,3].forEach(w=>[rng[1],rng[1]+2].forEach(reps=>{
            const logs=w==null?{}:{[id]:[reg(1,k,veces(app.w.dose(k,id).sets,w,reps))]},
                  ver=()=>JSON.stringify([tt(app,id,k),sug(app,id,k)]);
            limpio(app,{rp_prefs:{pesosDB:[1,2,3]},rp_logs:logs});const sin=ver();
            app.sembrar({rp_prefs:{pesosDB:[1,2,3]},rp_logs:logs,rp_inc:inc});n++;
            const con=ver();if(con!==sin)distintos.push(k+" "+id+" "+w+"x"+reps+" "+sin+" → "+con);}));});});
      expect(distintos).toEqual([]);
      expect(n).toBeGreaterThan(80);});
  });

  /* ---------- objetivos de hoy iguales que v36 (referencia guardada) ----------
     Sprint 2 cambia la sugerencia de cada ejercicio (todayTarget) historia a
     historia. Esta foto es lo que devolvia v36 para todo effList(k) de todas
     las rutinas con dueno (masa), madre con goal masa y madre (salud),
     generados como si hoy fuera el miercoles 14 de octubre de 2026 (Madrid) y
     con la app en esa zona y ese instante: no depende del dia en que corra.
     referencia_objetivos_v36.js se genero con esta misma fotoObjetivos() sobre
     el index.html de v36 (85b4cbe): Pruebas.fotoObjetivos() desde la consola
     del arnes servido (--servir) da el objeto que se guarda. No se edita a
     mano: lo que cambia a proposito va en CAMBIOS_OBJETIVOS, con la historia
     que lo cambia, y cada cambio tiene que ser distinto de la referencia. */
  const ZONA_OBJ="Europe/Madrid",AHORA_OBJ="2026-10-14T10:30:00Z",
    JUEGOS_OBJ=[["dueno",F.dueno],["madreMasa",()=>{const D=F.madre();D.rp_prefs.goal="masa";return D;}],["madre",F.madre]];
  async function fotoObjetivos(app,juego){let r;
    await app.enZona(ZONA_OBJ,()=>{app.reiniciarMemoria();app.sembrar(Pruebas.conReloj(ZONA_OBJ,AHORA_OBJ,juego));
      const R=app.ev("ROUTINES"),o={};
      Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{o[k+" "+id]=app.w.todayTarget(k,id);}));
      r={hoy:app.w.today(),objetivos:JSON.parse(JSON.stringify(o))};},AHORA_OBJ);
    return r;}
  Pruebas.fotoObjetivos=async()=>{const o={};for(const [n,j] of JUEGOS_OBJ)o[n]=await fotoObjetivos(Pruebas.app,j);return JSON.stringify(o,null,1);};
  /* lo que cada historia cambia a proposito, juego → "rutina ejercicio" → objetivo */
  const mantenido=(w,reps,txt)=>({w:w,reps:reps,mantiene:true,why:"Rango completo con "+txt+": mantenerlo es un logro, repítelo"});
  /* HU-79: sin carga, con el rango lleno, +1 hasta tope+2 y sin hablar de peso.
     Solo ejercicios sin carga (lo comprueba su escenario); dueno no tiene
     ninguno con historial */
  const unaMas=r=>({w:0,reps:r+1,why:"La vez pasada "+r+": hoy "+(r+1)});
  const CAMBIOS_HU79={
    /* flexiones en la pared (en dos rutinas), abduccion y remo con banda,
       todos en 12 de 12: antes «hoy 12 con el mismo peso» para siempre */
    madreMasa:{
      "salud_fuerza_a flexiones_pared":unaMas(12),
      "salud_equilibrio flexiones_pared":unaMas(12),
      "salud_fuerza_a abduccion_banda":unaMas(12),
      "salud_fuerza_b remo_banda":unaMas(12)}};
  /* HU-40: abduccion y remo con banda llevan dos sesiones en 12, y las flexiones
     en la pared, una (siguen como estaban: la regla del objetivo de HU-16 en
     salud y una mas en masa). En masa, la misma rep de mas de HU-79 y ademas
     que sigue; en salud, las mismas reps, que ya no suben a 13 */
  const conBanda=(r,mas)=>Object.assign({w:0,reps:r+(mas?1:0),banda:true},mas?{}:{mantiene:true,masDificil:true},
      {why:"Usa una banda más dura, o "+(mas?"hoy "+(r+1):"repítelo: mantenerlo es un logro")}),
    remo=x=>Object.assign({alt:"remo_inclinado"},x),
    CAMBIOS_HU40={
    madreMasa:{"salud_fuerza_a abduccion_banda":conBanda(12,true),"salud_fuerza_b remo_banda":remo(conBanda(12,true))},
    madre:{"salud_fuerza_a abduccion_banda":conBanda(12),"salud_fuerza_b remo_banda":remo(conBanda(12))}};
  const LIGERO="gym_tiron remo_maquina",CAMBIOS_OBJETIVOS={
    /* HU-122: Tiron iba con 60 × 10 y lo ultimo fue el Empuje, mas ligero, con 55 × 10: v36 le pedia 55 × 11. Sale de Tiron */
    dueno:{[LIGERO]:{w:60,reps:11,why:"La vez pasada 10: hoy 11 con el mismo peso"}},
    madreMasa:Object.assign({},CAMBIOS_HU79.madreMasa,CAMBIOS_HU40.madreMasa),
    madre:Object.assign({
      /* HU-16: en salud el rango lleno solo en la ultima sesion se mantiene.
         Sentarse a 0 kg (11 y luego 12) ya no coge la de 1 kg; flexiones en la
         pared siguen en 12 y solo cambia el texto; press de hombro, peso
         muerto y remo (11 y luego 12 con la misma mancuerna) no estiran a 14 */
      "salud_fuerza_a sentadilla_silla":mantenido(0,12,"12 repeticiones"),
      "salud_equilibrio sentadilla_silla":mantenido(0,12,"12 repeticiones"),
      "salud_fuerza_a flexiones_pared":mantenido(0,12,"12 repeticiones"),
      "salud_equilibrio flexiones_pared":mantenido(0,12,"12 repeticiones"),
      "salud_fuerza_a press_hombro_db":mantenido(2,12,"2 kg × 12"),
      "salud_fuerza_b peso_muerto_rumano_db":mantenido(3,12,"3 kg × 12"),
      "salud_fuerza_b remo_db":mantenido(2,12,"2 kg × 12")},CAMBIOS_HU40.madre)};
  /* HU-93: pasos que el programa ganó después de v36 */
  const PASOS_NUEVOS=["salud_fuerza_a equilibrio_unipodal","salud_fuerza_b equilibrio_unipodal"];
  /* HU-122: lo pedido es lo de v36, y el porque nombra la rutina de la que sale cuando no es la de hoy: con el nombre y
     la primera serie de la ultima vez, y sin cambiar nada mas de la frase */
  const deDonde=(app,juego,c,t)=>{const [k,id]=c.split(" "),u=(juego().rp_logs[id]||[]).filter(r=>(r.sets||[]).length).pop(),m=t&&/^La vez pasada (\d+)(?=.*: hoy )/.exec(t.why||"");
    if(!m||!u||!u.k||u.k===k||c===LIGERO)return t;expect([c,+m[1]]).toEqual([c,u.sets[0].reps]);
    return Object.assign({},t,{why:"En "+app.w.planShort(u.k)+", "+app.w.fmtSet(u.sets[0],id)+t.why.slice(m[0].length)});};
  escenario("Lógica · objetivos de hoy igual que v36 salvo lo previsto (referencia guardada)",Fixtures.largo(F.vacio),()=>{
    JUEGOS_OBJ.forEach(([nombre,juego])=>{
      test("todayTarget de todas las rutinas coincide con v36 ("+nombre+")",async app=>{
        const ref=REFERENCIA_OBJETIVOS_V36[nombre],r=await fotoObjetivos(app,juego),cambios=CAMBIOS_OBJETIVOS[nombre]||{};
        expect(r.hoy).toBe("2026-10-14");
        expect(Object.keys(r.objetivos).filter(c=>PASOS_NUEVOS.indexOf(c)<0)).toEqual(Object.keys(ref.objetivos));
        expect(PASOS_NUEVOS.filter(c=>!(c in r.objetivos))).toEqual([]);
        /* que la comparacion no sea entre vacios */
        expect(Object.keys(ref.objetivos).filter(c=>ref.objetivos[c]&&!ref.objetivos[c].nuevo).length).toBeGreaterThan(10);
        Object.keys(ref.objetivos).forEach(c=>{const esperado=deDonde(app,juego,c,c in cambios?cambios[c]:ref.objetivos[c]);
          expect({[c]:r.objetivos[c]}).toEqual({[c]:esperado});});
        /* un cambio previsto es de verdad un cambio, y de un objetivo que existe */
        Object.keys(cambios).forEach(c=>{expect(c in ref.objetivos).toBe(true);
          expect({[c]:cambios[c]}).not.toEqual({[c]:ref.objetivos[c]});});
        app.reiniciarMemoria();app.sembrar(F.vacio);});
      /* HU-13, criterio 4: el mismo juego sin ninguna reserva anotada sale
         exactamente igual (los juegos solo traen reserva 1-2 en la ultima
         serie, que no dispara nada: con ella o sin ella, lo de antes) */
      test("sin reserva en ninguna serie, todayTarget de todas las rutinas sale igual ("+nombre+")",async app=>{
        const sinRir=()=>JSON.parse(JSON.stringify(juego()),(k,x)=>k==="rir"?undefined:x);
        expect(JSON.stringify(juego())).toContain('"rir"');
        expect(JSON.stringify(sinRir())).not.toContain('"rir"');
        const ref=REFERENCIA_OBJETIVOS_V36[nombre],r=await fotoObjetivos(app,sinRir),cambios=CAMBIOS_OBJETIVOS[nombre]||{};
        Object.keys(ref.objetivos).forEach(c=>{const esperado=deDonde(app,juego,c,c in cambios?cambios[c]:ref.objetivos[c]);
          expect({[c]:r.objetivos[c]}).toEqual({[c]:esperado});});
        app.reiniciarMemoria();app.sembrar(F.vacio);});});
  });

  /* ---------- HU-16: el objetivo salud progresa mas despacio ----------
     Con el rango lleno, en salud se sale de el (estirar o subir) tras dos
     sesiones seguidas llenas al mismo peso; la primera se mantiene, dicho
     como un logro. En masa, a la primera, como siempre. Los umbrales salen
     de REGLAS (un solo bloque) y reglaObjetivo() lee el objetivo en cada
     llamada. El radar de estancamiento, en salud, no cuenta lo que se
     mantiene en el tope ni lo que se queda igual */
  escenario("Lógica · objetivo salud (HU-16)",F.vacio,()=>{
    const PB="press_banca_db",GE="gym_empuje",
      ses=(n,w,reps,k,id)=>reg(n,k||GE,veces(4,w,reps)),
      con=(goal,logs,extra)=>Object.assign({rp_prefs:goal?{goal:goal}:{},rp_logs:logs},extra||{}),
      logroW=(w,r)=>"Rango completo con "+w+" kg × "+r+": mantenerlo es un logro, repítelo",
      sube425={w:42.5,reps:6,subeCarga:true,why:"Llenaste el rango entero: sube a 42.5 kg y vuelve a 6"};
    test("salud: rango lleno solo en la ultima sesion → mismo peso, mantiene y porque de logro; lleno en las dos ultimas → sube",app=>{
      limpio(app,con("salud",{[PB]:[ses(7,40,9),ses(2,40,10)]}));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:10,mantiene:true,why:logroW(40,10)});
      expect(sug(app,PB,GE)).toEqual({w:40,reps:10,why:logroW(40,10)});
      /* una sola sesion en total: tambien se mantiene */
      limpio(app,con("salud",{[PB]:[ses(2,40,10)]}));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:10,mantiene:true,why:logroW(40,10)});
      limpio(app,con("salud",{[PB]:[ses(7,40,10),ses(2,40,10)]}));
      expect(tt(app,PB,GE)).toEqual(sube425);
      expect(sug(app,PB,GE)).toEqual({w:42.5,reps:6,why:sube425.why});
      /* por encima del tope cuenta como lleno, y se mantiene lo hecho: nunca menos reps */
      limpio(app,con("salud",{[PB]:[ses(2,40,12)]}));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:12,mantiene:true,why:logroW(40,12)});});
    test("salud: la sesion llena anterior cuenta solo al mismo peso, completa y con un registro de solo visto en medio",app=>{
      /* otro peso en la anterior: no dice nada del de hoy */
      limpio(app,con("salud",{[PB]:[ses(7,30,10),ses(2,40,10)]}));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:10,mantiene:true,why:logroW(40,10)});
      /* la anterior con series de menos no esta llena */
      limpio(app,con("salud",{[PB]:[reg(7,GE,veces(3,40,10)),ses(2,40,10)]}));
      expect(tt(app,PB,GE).mantiene).toBe(true);
      /* un visto (sin series) entre las dos no corta la cuenta */
      limpio(app,con("salud",{[PB]:[ses(7,40,10),{date:F.fecha(4),sets:[],k:GE,t:F.momento(4,18,0).getTime(),checked:true},ses(2,40,10)]}));
      expect(tt(app,PB,GE)).toEqual(sube425);});
    test("salud: con mancuernas 1-2-3 la madre estira tras dos llenas y sube a la siguiente al llenar el estirado",app=>{
      const RB="remo_db",FB="salud_fuerza_b",n=app.w.dose(FB,RB).sets||2,
        r=(d,w,reps)=>reg(d,FB,veces(n,w,reps)),lista={pesosDB:[1,2,3]};
      limpio(app,{rp_prefs:Object.assign({goal:"salud"},lista),rp_logs:{[RB]:[r(9,2,11),r(2,2,12)]}});
      expect(tt(app,RB,FB)).toEqual({w:2,reps:12,mantiene:true,why:logroW(2,12)});
      limpio(app,{rp_prefs:Object.assign({goal:"salud"},lista),rp_logs:{[RB]:[r(9,2,12),r(2,2,12)]}});
      expect(tt(app,RB,FB)).toEqual({w:2,reps:14,extiende:true,why:"Tu siguiente mancuerna (3 kg) es un salto grande: antes llega a 14 reps"});
      /* 12 y luego 14 con la misma: dos llenas, y el estirado tambien */
      limpio(app,{rp_prefs:Object.assign({goal:"salud"},lista),rp_logs:{[RB]:[r(9,2,12),r(2,2,14)]}});
      expect(tt(app,RB,FB)).toEqual({w:3,reps:8,subeCarga:true,why:"Sube a tu mancuerna de 3 kg y vuelve a 8 reps"});});
    test("salud: lo que no es el rango lleno sigue igual que en masa (molestia, series de menos, dentro del rango, primera vez)",app=>{
      const igual=(logs,extra)=>{limpio(app,con("masa",logs,extra));const m=tt(app,PB,GE);
        limpio(app,con("salud",logs,extra));expect(tt(app,PB,GE)).toEqual(m);return m;};
      expect(igual({[PB]:[ses(2,40,10)]},{rp_pain:{[PB]:[F.fecha(2)]}}).dolor).toBe(true);
      expect(igual({[PB]:[reg(2,GE,veces(3,40,10))]})).toEqual({w:40,reps:10,why:"La vez pasada 10: hoy 10 con el mismo peso"});
      expect(igual({[PB]:[ses(2,40,8)]})).toEqual({w:40,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      expect(igual({}).nuevo).toBe(true);});
    test("salud sin carga (flexiones en la pared): la primera vez en el tope se mantiene sin hablar de peso",app=>{
      const FP="flexiones_pared",FA="salud_fuerza_a",r=(d,reps)=>reg(d,FA,veces(2,0,reps));
      limpio(app,con("salud",{[FP]:[r(9,11),r(2,12)]}));
      const t=tt(app,FP,FA);
      expect(t).toEqual({w:0,reps:12,mantiene:true,why:"Rango completo con 12 repeticiones: mantenerlo es un logro, repítelo"});
      expect(t.why).not.toMatch(/peso|kg|pesad/i);
      /* sentarse a 0 kg (con carga, sin mancuerna todavia): el mismo texto, sin peso */
      limpio(app,con("salud",{sentadilla_silla:[r(2,12)]}));
      expect(tt(app,"sentadilla_silla",FA)).toEqual({w:0,reps:12,mantiene:true,why:"Rango completo con 12 repeticiones: mantenerlo es un logro, repítelo"});
      /* lleno en las dos: ya no es la regla del objetivo, es el techo (HU-40) */
      limpio(app,con("salud",{[FP]:[r(9,12),r(2,12)]}));
      expect(tt(app,FP,FA).why).toMatch(/^Ya dominas este/);});
    test("masa con los mismos datos: sube a la primera, como en v36; y rp_prefs sin goal (v35) es masa",app=>{
      [con("masa",{[PB]:[ses(7,40,9),ses(2,40,10)]}),con(null,{[PB]:[ses(7,40,9),ses(2,40,10)]}),
       con("masa",{[PB]:[ses(2,40,10)]}),con(null,{[PB]:[ses(2,40,10)]}),
       {rp_logs:{[PB]:[ses(2,40,10)]}},{rp_prefs:{goal:"otro"},rp_logs:{[PB]:[ses(2,40,10)]}}].forEach(D=>{
        limpio(app,D);expect(tt(app,PB,GE)).toEqual(sube425);expect(app.w.reglaObjetivo().objetivo).toBe("masa");});
      /* la madre en masa: la de 3 kg estira a la primera, como en v36 */
      const D=F.madre();delete D.rp_prefs.goal;delete D.rp_prefs.pesosDB;limpio(app,D);
      expect(tt(app,"peso_muerto_rumano_db","salud_fuerza_b")).toEqual({w:3,reps:14,extiende:true,
        why:"El salto de peso sería más del 10 %: estira el rango a 14 reps"});});
    test("datos de v35 sin goal: nada se rompe, nada se escribe y no hay claves nuevas",app=>{
      const D=F.madre();delete D.rp_prefs.goal;app.reiniciarMemoria();app.sembrar(D);
      const antes=app.foto(),R=app.ev("ROUTINES");let n=0;
      Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{const t=app.w.todayTarget(k,id);
        if(t){n++;expect(isFinite(t.w)&&t.reps>=1&&!!t.why).toBe(true);expect(t.mantiene).toBeFalsy();}}));
      /* sin goal el radar es el de masa: nada de lo que va con peso, como en
         v36, y (HU-17) las dos de banda, que se miden en reps y llevan cinco
         sesiones en 12 sin superarlo. El orden de rp_logs depende del dia */
      const st=app.w.stalled();
      expect(st.filter(x=>x.m!=="reps")).toEqual([]);
      expect(st.map(x=>[x.id,x.m,x.mejor,x.sesiones]).sort()).toEqual([["abduccion_banda","reps",12,5],["remo_banda","reps",12,5]]);
      expect(n).toBeGreaterThan(20);
      expect(app.foto()).toEqual(antes);
      expect(app.claves()).toEqual(Object.keys(antes).sort());
      /* con su objetivo, salud, mantenerse en el tope no es estancarse (HU-16):
         las mismas dos no salen */
      app.sembrar(F.madre());
      expect(app.w.stalled()).toEqual([]);});
    test("los umbrales salen de un solo bloque: REGLAS por objetivo y reglaObjetivo() que lee el objetivo en cada llamada",app=>{
      limpio(app);
      const S=app.w.reglaObjetivo("salud"),M=app.w.reglaObjetivo("masa");
      /* sesiones para subir, freno por reserva <= 1 y dias de paron: en el bloque */
      expect([S.objetivo,S.llenasParaSalir,S.frenoRir,S.paronDias,S.paronLargo,S.estancadoEnTope,S.estancadoIgual])
        .toEqual(["salud",2,1,14,28,false,false]);
      expect([M.objetivo,M.llenasParaSalir,M.frenoRir,M.paronDias,M.paronLargo,M.estancadoEnTope,M.estancadoIgual])
        .toEqual(["masa",1,null,21,42,true,true]);
      /* lo comun es igual en los dos */
      ["rirSobra","repsSobra","paronFactor","paronHolgura","fallosSesiones","fallosBajadaMax"].forEach(c=>expect(S[c]).toEqual(M[c]));
      expect(app.w.reglaObjetivo()).toEqual(M);
      app.sembrar({rp_prefs:{goal:"salud"}});expect(app.w.reglaObjetivo()).toEqual(S);
      /* cambiar un numero del bloque cambia la regla y la sugerencia, sin cache */
      const R=app.ev("REGLAS"),guarda=JSON.stringify(R);
      try{
        app.ev("REGLAS.salud.paronDias=30;REGLAS.salud.frenoRir=0");
        expect([app.w.reglaObjetivo("salud").paronDias,app.w.reglaObjetivo("salud").frenoRir]).toEqual([30,0]);
        limpio(app,con("salud",{[PB]:[ses(2,40,10)]}));
        expect(tt(app,PB,GE).mantiene).toBe(true);
        app.ev("REGLAS.salud.llenasParaSalir=1");
        expect(tt(app,PB,GE)).toEqual(sube425);
        /* con tres, dos llenas aun se mantienen y tres suben */
        app.ev("REGLAS.salud.llenasParaSalir=3");
        limpio(app,con("salud",{[PB]:[ses(7,40,10),ses(2,40,10)]}));
        expect(tt(app,PB,GE).mantiene).toBe(true);
        limpio(app,con("salud",{[PB]:[ses(12,40,10),ses(7,40,10),ses(2,40,10)]}));
        expect(tt(app,PB,GE)).toEqual(sube425);
        /* y masa tambien sale de ahi */
        app.ev("REGLAS.masa.llenasParaSalir=2");
        limpio(app,con("masa",{[PB]:[ses(2,40,10)]}));
        expect(tt(app,PB,GE)).toEqual({w:40,reps:10,mantiene:true,why:logroW(40,10)});
      }finally{const o=JSON.parse(guarda);["comun","masa","salud"].forEach(g=>{Object.keys(R[g]).forEach(c=>delete R[g][c]);Object.assign(R[g],o[g]);});}
      expect(JSON.stringify(app.ev("REGLAS"))).toBe(guarda);});
    test("cambiar el objetivo en Ajustes cambia la sugerencia en el acto, sin recargar",app=>{
      limpio(app,con("masa",{[PB]:[ses(2,40,10)]}));
      app.ajuste("objetivo");
      const boton=g=>app.$$("#setBody button").find(b=>(b.getAttribute("onclick")||"")==="setGoalPref('"+g+"')");
      expect(tt(app,PB,GE)).toEqual(sube425);
      boton("salud").click();
      expect(app.leer("rp_prefs").goal).toBe("salud");
      expect(tt(app,PB,GE)).toEqual({w:40,reps:10,mantiene:true,why:logroW(40,10)});
      expect(sug(app,PB,GE).w).toBe(40);
      boton("masa").click();
      expect(tt(app,PB,GE)).toEqual(sube425);
      app.$('.nav .tab[data-v="home"]').click();});
    test("stalled en salud no marca lo que se mantiene en el tope o por encima; en masa, con los mismos datos, si",app=>{
      /* el mejor, 32 × 10; despues 30 × 10 (en el tope) o 30 × 12 (por encima), con menos e1RM */
      [10,12].forEach(rr=>{const logs={[PB]:[ses(28,32,10),ses(21,30,rr),ses(14,30,rr),ses(7,30,rr)]};
        limpio(app,con("masa",logs));expect(app.w.stalled().map(x=>x.id)).toEqual([PB]);
        limpio(app,con("salud",logs));expect(app.w.stalled()).toEqual([]);
        expect(app.w.stalled(app.w.loadLogs())).toEqual([]);});});
    test("stalled en salud no marca cuatro sesiones iguales y si cuatro que bajan del mejor; en masa las iguales si",app=>{
      const RB="remo_db",FB="salud_fuerza_b",r=(d,w)=>reg(d,FB,veces(2,w,10)),
        iguales={[RB]:[r(28,2),r(21,2),r(14,2),r(7,2)]},bajan={[RB]:[r(28,3),r(21,2),r(14,2),r(7,2)]};
      limpio(app,con("salud",iguales));expect(app.w.stalled()).toEqual([]);
      limpio(app,con("masa",iguales));expect(app.w.stalled().map(x=>x.id)).toEqual([RB]);
      limpio(app,con("salud",bajan));expect(app.w.stalled().map(x=>x.id)).toEqual([RB]);
      limpio(app,con("masa",bajan));expect(app.w.stalled().map(x=>x.id)).toEqual([RB]);});
    test("el porque de mantener: sin «luego avanzas» y de 80 caracteres o menos con el peor caso",app=>{
      /* rango [12,20], 102.75 kg (seis caracteres, HU-57) y 22 reps */
      const EL="elevaciones_laterales",n=app.w.dose(GE,EL).sets||3;
      expect(app.w.repRange(EL)).toEqual([12,20]);
      limpio(app,con("salud",{[EL]:[reg(2,GE,veces(n,102.75,22))]}));
      const t=tt(app,EL,GE);
      expect(t).toEqual({w:102.75,reps:22,mantiene:true,why:logroW("102.75",22)});
      expect(t.why.length<=80).toBe(true);
      expect(t.why).not.toContain("avanzas");
      limpio(app,con("salud",{flexiones_pared:[reg(2,"salud_fuerza_a",veces(2,0,99))]}));
      const f=tt(app,"flexiones_pared","salud_fuerza_a");
      expect(f.mantiene).toBe(true);expect(f.why.length<=80).toBe(true);});
  });

  /* ---------- HU-15: empezar mas suave al volver de un paron ----------
     Mas de R.paronDias sin hacer el ejercicio (21 en masa, 14 en salud): el
     peso x0,9 (x0,8 pasado R.paronLargo: 42 / 28) bajado a un peso real, el
     minimo del rango y sin subir. Si el redondeo quitaria mas de un 20 % al
     objetivo, se mantiene el peso y solo bajan las reps. Las fechas son
     relativas (F.fecha): no dependen del dia en que corre */
  escenario("Lógica · parón (HU-15)",F.vacio,()=>{
    const PB="press_banca_db",GE="gym_empuje",RB="remo_db",FB="salud_fuerza_b",FP="flexiones_pared",FA="salud_fuerza_a",
      SS="sentadilla_silla",EQ="salud_equilibrio",
      ses=(n,w,reps,k,id)=>reg(n,k||GE,veces(4,w,reps)),
      con=(goal,logs,extra)=>Object.assign({rp_prefs:goal?{goal:goal}:{},rp_logs:logs},extra||{}),
      sem=dias=>Math.floor(dias/7)+" semanas",
      /* «1 rep», «1 repeticion»: con M2 la vuelta puede pedir una sola */
      rs=r=>r+(r===1?" rep":" reps"),rt=r=>r+(r===1?" repetición":" repeticiones"),
      vuelve=(w,r,dias)=>({w:w,reps:r,vuelta:true,why:"Llevas "+sem(dias)+" sin hacerlo: vuelve con "+w+" kg y "+rs(r)+", sin forzar"}),
      sigue=(w,r,dias)=>({w:w,reps:r,vuelta:true,why:"Llevas "+sem(dias)+" sin hacerlo: sigue con "+w+" kg, solo "+rs(r)+" y sin forzar"}),
      sinPeso=(r,dias)=>({w:0,reps:r,vuelta:true,why:"Llevas "+sem(dias)+" sin hacerlo: vuelve con "+rt(r)+", sin forzar"}),
      visto=(n,k)=>Object.assign({date:F.fecha(n),sets:[],t:F.momento(n,18,0).getTime(),checked:true},k?{k:k}:{});
    test("masa: 22 dias sin hacerlo a 40 kg → 40 × 0,9 bajado al salto real, el minimo del rango y sin subida; 43 dias → × 0,8",app=>{
      expect(app.w.repRange(PB)).toEqual([6,10]);
      /* sin salto declarado: la escala de siempre, 36 → 35 y 32 → 30 */
      limpio(app,con("masa",{[PB]:[ses(22,40,8)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(35,6,22));
      expect(sug(app,PB,GE)).toEqual({w:35,reps:6,why:vuelve(35,6,22).why});
      limpio(app,con("masa",{[PB]:[ses(43,40,8)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(30,6,43));
      /* 42 dias aun es x0,9 */
      limpio(app,con("masa",{[PB]:[ses(42,40,8)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(35,6,42));
      /* con el salto de la maquina (rp_inc): multiplos del salto, hacia abajo */
      [[5,35,30],[2,36,32],[2.5,35,30]].forEach(([s,a,b])=>{
        limpio(app,con("masa",{[PB]:[ses(22,40,8)]},{rp_inc:{[PB]:s}}));expect(tt(app,PB,GE)).toEqual(vuelve(a,6,22));
        limpio(app,con(null,{[PB]:[ses(43,40,8)]},{rp_inc:{[PB]:s}}));expect(tt(app,PB,GE)).toEqual(vuelve(b,6,43));});
      /* con el rango lleno antes del paron tampoco sube: vuelve, no 42,5 */
      limpio(app,con("masa",{[PB]:[ses(29,40,9),ses(22,40,10)]}));
      const t=tt(app,PB,GE);
      expect(t).toEqual(vuelve(35,6,22));expect(t.subeCarga).toBeFalsy();expect(t.extiende).toBeFalsy();
      /* el + de siempre desde el peso de vuelta: 35 → 37,5 → 40 */
      expect(app.w.nextW(PB,35,1)).toBe(37.5);expect(app.w.nextW(PB,37.5,1)).toBe(40);});
    test("masa: con 20 o 21 dias se aplica la regla normal, exactamente lo de antes",app=>{
      [[8,{w:40,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"}],
       [10,{w:42.5,reps:6,subeCarga:true,why:"Llenaste el rango entero: sube a 42.5 kg y vuelve a 6"}]].forEach(([r,esperado])=>{
        limpio(app,con("masa",{[PB]:[ses(2,40,r)]}));expect(tt(app,PB,GE)).toEqual(esperado);
        [20,21].forEach(d=>{limpio(app,con("masa",{[PB]:[ses(d,40,r)]}));expect(tt(app,PB,GE)).toEqual(esperado);
          limpio(app,con(null,{[PB]:[ses(d,40,r)]}));expect(tt(app,PB,GE)).toEqual(esperado);});});
      /* la molestia de hace 21 dias: la rama de siempre */
      limpio(app,con("masa",{[PB]:[ses(21,40,8)]},{rp_pain:{[PB]:[F.fecha(21)]}}));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:8,dolor:true,why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});});
    test("salud: el umbral empieza a los 15 dias (mas de 14), y pasa a × 0,8 a los 29",app=>{
      limpio(app,con("salud",{[PB]:[ses(14,40,8)]}));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      limpio(app,con("salud",{[PB]:[ses(15,40,8)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(35,6,15));
      expect(vuelve(35,6,15).why).toContain("Llevas 2 semanas sin hacerlo");
      limpio(app,con("salud",{[PB]:[ses(28,40,8)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(35,6,28));
      limpio(app,con("salud",{[PB]:[ses(29,40,8)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(30,6,29));
      /* los mismos 15 dias en masa: regla normal */
      limpio(app,con("masa",{[PB]:[ses(15,40,8)]}));
      expect(tt(app,PB,GE).vuelta).toBeFalsy();});
    test("pesosDB [1,2,3] a 2 kg: el redondeo bajaria mas de un 20 %, mantiene 2 kg y solo baja las reps al minimo",app=>{
      const n=app.w.dose(FB,RB).sets||2,r=(d,w,reps)=>reg(d,FB,veces(n,w,reps)),
        lista=(l,goal)=>({rp_prefs:{goal:goal||"masa",pesosDB:l}});
      expect(app.w.repRange(RB)).toEqual([8,12]);
      /* 2 x 0,9 = 1,8: la de abajo es 1, y 1 < 1,8 x 0,8 */
      limpio(app,Object.assign(lista([1,2,3]),{rp_logs:{[RB]:[r(22,2,10)]}}));
      expect(tt(app,RB,FB)).toEqual(sigue(2,8,22));
      expect(sug(app,RB,FB)).toEqual({w:2,reps:8,why:sigue(2,8,22).why});
      /* el juego de la madre es salud: 15 dias ya es paron, y lo mismo */
      limpio(app,Object.assign(lista([1,2,3],"salud"),{rp_logs:{[RB]:[r(15,2,12)]}}));
      expect(tt(app,RB,FB)).toEqual(sigue(2,8,15));
      /* con la de 1,5 en la lista si se baja: 1,5 >= 1,44 */
      limpio(app,Object.assign(lista([1,1.5,2,3]),{rp_logs:{[RB]:[r(22,2,10)]}}));
      expect(tt(app,RB,FB)).toEqual(vuelve(1.5,8,22));
      /* 3 kg: x0,9 = 2,7 → 2 es demasiado (< 2,16); x0,8 = 2,4 → 2 vale */
      limpio(app,Object.assign(lista([1,2,3]),{rp_logs:{[RB]:[r(22,3,10)]}}));
      expect(tt(app,RB,FB)).toEqual(sigue(3,8,22));
      limpio(app,Object.assign(lista([1,2,3]),{rp_logs:{[RB]:[r(43,3,10)]}}));
      expect(tt(app,RB,FB)).toEqual(vuelve(2,8,43));
      /* con la mas ligera no hay nada por debajo: tambien se mantiene */
      limpio(app,Object.assign(lista([1,2,3]),{rp_logs:{[RB]:[r(43,1,10)]}}));
      expect(tt(app,RB,FB)).toEqual(sigue(1,8,43));
      /* nunca una mancuerna que no hay */
      [[1,2,3],[2,3,5],[1,1.5,2,3]].forEach(l=>[1,1.5,2,3,5].forEach(w=>[22,43].forEach(d=>{
        limpio(app,Object.assign(lista(l),{rp_logs:{[RB]:[r(d,w,10)]}}));const t=tt(app,RB,FB);
        expect(t.vuelta).toBe(true);expect(t.w===w||l.indexOf(t.w)>=0).toBe(true);expect(t.w<=w).toBe(true);})));
      /* salto declarado de 5 con 5 kg: el de abajo seria 0, se mantiene */
      limpio(app,con("masa",{[PB]:[ses(22,5,8)]},{rp_inc:{[PB]:5}}));
      expect(tt(app,PB,GE)).toEqual(sigue(5,6,22));});
    test("sin carga, tras el paron solo se pide el minimo del rango, sin hablar de peso",app=>{
      expect(app.w.repRange(FP)).toEqual([8,12]);
      /* con menos que el minimo la ultima vez, esas (M2, revision del Sprint 2) */
      [[12,22,"masa"],[16,22,"masa"],[5,22,"masa"],[12,15,"salud"],[12,43,"masa"]].forEach(([reps,d,g])=>{
        limpio(app,con(g,{[FP]:[reg(d,FA,veces(2,0,reps))]}));const t=tt(app,FP,FA),r=Math.min(8,reps);
        expect(t).toEqual(sinPeso(r,d));expect(t.why).not.toMatch(/peso|kg|pesad/i);
        expect(sug(app,FP,FA)).toEqual({w:0,reps:r,why:t.why});});
      /* con carga a 0 kg (sentarse sin mancuerna): el mismo texto, sin peso */
      limpio(app,con("salud",{[SS]:[reg(20,FA,veces(2,0,12))]}));
      expect(tt(app,SS,FA)).toEqual(sinPeso(8,20));});
    test("molestia y paron: el peso y las reps de la vuelta, con la molestia en el porque; sin paron, la rama de siempre",app=>{
      const m=dias=>({rp_pain:{[PB]:[F.fecha(dias)]}});
      limpio(app,con("masa",{[PB]:[ses(43,40,8)]},m(43)));
      expect(tt(app,PB,GE)).toEqual({w:30,reps:6,dolor:true,vuelta:true,
        why:"Molestia la última vez y 6 semanas sin hacerlo: vuelve con 30 kg y 6 reps"});
      limpio(app,con("masa",{[PB]:[ses(7,40,8)]},m(7)));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:8,dolor:true,why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});
      /* reps por debajo del minimo: se quedan las de la ultima vez */
      limpio(app,con("masa",{[PB]:[ses(22,40,5)]},m(22)));
      expect(tt(app,PB,GE)).toEqual({w:35,reps:5,dolor:true,vuelta:true,
        why:"Molestia la última vez y 3 semanas sin hacerlo: vuelve con 35 kg y 5 reps"});
      /* molestia repetida: el aviso de siempre, con el peso ya bajado, y el
         porque nombra el paron (B1, revision del Sprint 2) */
      limpio(app,con("masa",{[PB]:[ses(26,40,8),ses(22,40,8)]},{rp_pain:{[PB]:[F.fecha(26),F.fecha(22)]}}));
      expect(tt(app,PB,GE)).toEqual({w:35,reps:6,dolor:true,vuelta:true,
        why:"Molestia repetida y 3 semanas sin hacerlo: vuelve suave o cámbialo por otro"});
      limpio(app,con("masa",{[FP]:[reg(26,FA,veces(2,0,12)),reg(22,FA,veces(2,0,12))]},{rp_pain:{[FP]:[F.fecha(26),F.fecha(22)]}}));
      expect(tt(app,FP,FA)).toEqual({w:0,reps:8,dolor:true,vuelta:true,
        why:"Molestia repetida y 3 semanas sin hacerlo: vuelve suave o cámbialo por otro"});
      /* la guarda del 20 %: mismo peso */
      const n=app.w.dose(FB,RB).sets||2;
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[RB]:[reg(22,FB,veces(n,2,10))]},rp_pain:{[RB]:[F.fecha(22)]}});
      expect(tt(app,RB,FB)).toEqual({w:2,reps:8,dolor:true,vuelta:true,
        why:"Molestia la última vez y 3 semanas sin hacerlo: sigue con 2 kg y 8 reps"});
      /* sin carga */
      limpio(app,con("masa",{[FP]:[reg(22,FA,veces(2,0,12))]},{rp_pain:{[FP]:[F.fecha(22)]}}));
      const f=tt(app,FP,FA);
      expect(f).toEqual({w:0,reps:8,dolor:true,vuelta:true,why:"Molestia la última vez y 3 semanas sin hacerlo: vuelve con 8 repeticiones"});
      expect(f.why).not.toMatch(/peso|kg|pesad/i);});
    test("sin salto ni lista, la escala inversa de progStep: el + de siempre vuelve al peso de partida",app=>{
      limpio(app);
      [[40,37.5],[21,19],[20,18],[10,9],[22,19.5],[9,8],[2,1],[2.5,1.5],[1,0],[0.5,0]].forEach(([w,abajo])=>{
        expect({[w]:app.w.pasoAbajo(w)}).toEqual({[w]:abajo});
        if(abajo>0&&abajo+app.w.progStep(abajo)===w)expect(app.w.nextW(PB,abajo,1)).toBe(w);});
      /* 10 kg: 9 y 8 (ya no salen iguales); 20 kg: 18 y 16, y 18 + 2 = 20 */
      [[10,22,9],[10,43,8],[20,22,18],[20,43,16],[40,22,35],[40,43,30]].forEach(([w,d,esperado])=>{
        limpio(app,con("masa",{[PB]:[ses(d,w,8)]}));expect(tt(app,PB,GE)).toEqual(vuelve(esperado,6,d));});
      expect(app.w.nextW(PB,18,1)).toBe(20);expect(app.w.nextW(PB,9,1)).toBe(10);expect(app.w.nextW(PB,8,1)).toBe(9);
      /* bajarA, suelta: lista, salto y escala */
      limpio(app,{rp_inc:{[PB]:5}});
      expect([app.w.bajarA(PB,40,36,GE),app.w.bajarA(PB,40,32,GE),app.w.bajarA(PB,5,4.5,GE)]).toEqual([35,30,null]);
      limpio(app);
      expect([app.w.bajarA(PB,40,36,GE),app.w.bajarA(PB,1,0.9,GE)]).toEqual([35,null]);
      limpio(app,{rp_prefs:{pesosDB:[1,2,3]}});
      expect([app.w.bajarA(RB,3,2.7,FB),app.w.bajarA(RB,1,0.9,FB)]).toEqual([2,null]);});
    test("los vistos: con carga solo cuentan los de la misma rutina; sin carga, todos; un visto sin rutina no cuenta con carga",app=>{
      const n=app.w.dose(FA,SS).sets||2,s=(d,k,w)=>reg(d,k,veces(n,w,10));
      /* sentarse con 2 kg en Fuerza A hace 30 dias, visto en Equilibrio hace 2: paron */
      limpio(app,con("salud",{[SS]:[s(30,FA,2),visto(2,EQ)]}));
      expect(tt(app,SS,FA).vuelta).toBe(true);
      /* visto en Fuerza A hace 2: la regla normal */
      limpio(app,con("salud",{[SS]:[s(30,FA,2),visto(2,FA)]}));
      expect(tt(app,SS,FA)).toEqual({w:2,reps:11,why:"La vez pasada 10: hoy 11 con el mismo peso"});
      /* sin carga, el visto de otra rutina tambien cuenta */
      limpio(app,con("salud",{[FP]:[reg(30,FA,veces(2,0,10)),visto(2,EQ)]}));
      expect(tt(app,FP,FA).vuelta).toBeFalsy();
      limpio(app,con("salud",{[FP]:[reg(30,FA,veces(2,0,10))]}));
      expect(tt(app,FP,FA).vuelta).toBe(true);
      /* sin rutina (copias viejas): la ultima sesion con series y el visto, los dos sin k */
      const sinK=r=>{delete r.k;return r;};
      limpio(app,con("salud",{[PB]:[sinK(ses(30,40,8)),visto(2)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(30,6,30));
      limpio(app,con("masa",{[PB]:[sinK(ses(30,40,8)),visto(2)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(35,6,30));
      limpio(app,con("masa",{[FP]:[sinK(reg(30,FA,veces(2,0,10))),visto(2)]}));
      expect(tt(app,FP,FA).vuelta).toBeFalsy();
      /* una sesion con series mas reciente pero antes en el array tambien cuenta */
      limpio(app,con("masa",{[PB]:[ses(3,30,8,"gym_tiron"),ses(30,40,8)]}));
      expect(tt(app,PB,GE).vuelta).toBeFalsy();});
    /* revision del Sprint 2 (paquete A) */
    test("A2: con la primera serie de la ultima sesion a 0 kg, un visto de otra rutina o sin rutina tambien cuenta (es el mismo estimulo)",app=>{
      const n=app.w.dose(FA,SS).sets||2,s=(d,k,w)=>reg(d,k,veces(n,w,10));
      /* sentarse sin mancuerna en Fuerza A hace 30 dias y visto en Equilibrio hace 2: no es paron */
      limpio(app,con("salud",{[SS]:[s(30,FA,0),visto(2,EQ)]}));
      expect(app.w.ultimaVez(SS,app.w.lastLog(SS))).toBe(F.fecha(2));
      expect(tt(app,SS,FA)).toEqual({w:0,reps:11,why:"La vez pasada 10: hoy 11 con el mismo peso"});
      limpio(app,con("salud",{[SS]:[s(30,FA,0),visto(2)]}));
      expect(tt(app,SS,FA).vuelta).toBeFalsy();
      /* con 2 kg sigue siendo paron: el visto de otra rutina pudo ser sin la mancuerna */
      limpio(app,con("salud",{[SS]:[s(30,FA,2),visto(2,EQ)]}));
      expect(tt(app,SS,FA).vuelta).toBe(true);
      limpio(app,con("salud",{[SS]:[s(30,FA,2),visto(2)]}));
      expect(tt(app,SS,FA).vuelta).toBe(true);
      /* el peso guardado como texto: "0" es 0 kg */
      const txt=s(30,FA,"0");
      limpio(app,con("salud",{[SS]:[txt,visto(2,EQ)]}));
      expect(tt(app,SS,FA).vuelta).toBeFalsy();});
    test("M2: tras el paron, las reps son las menores entre el minimo del rango y las de la ultima vez",app=>{
      limpio(app,con("masa",{[PB]:[ses(22,40,4)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(35,4,22));
      expect(sug(app,PB,GE)).toEqual({w:35,reps:4,why:vuelve(35,4,22).why});
      /* con mas que el minimo, el minimo, como siempre */
      limpio(app,con("masa",{[PB]:[ses(22,40,8)]}));expect(tt(app,PB,GE)).toEqual(vuelve(35,6,22));
      /* manteniendo el peso y en salud, igual */
      limpio(app,{rp_prefs:{goal:"salud",pesosDB:[1,2,3]},rp_logs:{[RB]:[reg(15,FB,veces(app.w.dose(FB,RB).sets||2,2,5))]}});
      expect(tt(app,RB,FB)).toEqual(sigue(2,5,15));
      /* reps como texto o con decimales: el entero de debajo */
      limpio(app,con("masa",{[PB]:[reg(22,GE,veces(4,40,"4"))]}));expect(tt(app,PB,GE)).toEqual(vuelve(35,4,22));
      limpio(app,con("masa",{[PB]:[reg(22,GE,veces(4,40,4.6))]}));expect(tt(app,PB,GE)).toEqual(vuelve(35,4,22));
      /* nunca mas reps que la ultima vez, en ningun peso ni rango (masa y salud) */
      const malos=[];
      [[PB,GE,4],[FP,FA,2],[RB,FB,2],["elevaciones_laterales",GE,4]].forEach(([id,k,ns])=>[0,2,40].forEach(w=>[1,3,5,7,9,12,15].forEach(r=>["masa","salud"].forEach(g=>{
        limpio(app,con(g,{[id]:[reg(30,k,veces(ns,w,r))]}));const t=tt(app,id,k);
        if(!t.vuelta||t.reps>r||t.reps>app.w.repRange(id)[0])malos.push(id+" "+w+"x"+r+" "+g+" "+JSON.stringify(t));}))));
      expect(malos).toEqual([]);});
    test("B3: con una sola rep, el porque de la vuelta dice «1 rep» o «1 repetición» (plural())",app=>{
      limpio(app,con("masa",{[PB]:[ses(22,40,1)]}));
      expect(tt(app,PB,GE)).toEqual(vuelve(35,1,22));
      expect(tt(app,PB,GE).why).toContain("y 1 rep,");
      limpio(app,con("masa",{[FP]:[reg(22,FA,veces(2,0,1))]}));
      expect(tt(app,FP,FA)).toEqual(sinPeso(1,22));
      expect(tt(app,FP,FA).why).toContain("1 repetición,");
      /* con molestia */
      limpio(app,con("masa",{[PB]:[ses(22,40,1)]},{rp_pain:{[PB]:[F.fecha(22)]}}));
      expect(tt(app,PB,GE).why).toBe("Molestia la última vez y 3 semanas sin hacerlo: vuelve con 35 kg y 1 rep");
      limpio(app,con("masa",{[FP]:[reg(22,FA,veces(2,0,1))]},{rp_pain:{[FP]:[F.fecha(22)]}}));
      expect(tt(app,FP,FA).why).toBe("Molestia la última vez y 3 semanas sin hacerlo: vuelve con 1 repetición");});
    test("diasDesde: medianoche local a medianoche local, nula, rota o futura es 0",app=>{
      limpio(app);
      expect([0,1,14,15,21,22,43].map(n=>app.w.diasDesde(F.fecha(n)))).toEqual([0,1,14,15,21,22,43]);
      expect([app.w.diasDesde(null),app.w.diasDesde(""),app.w.diasDesde("no es fecha"),app.w.diasDesde(F.fecha(-5))]).toEqual([0,0,0,0]);});
    test("los dias de paron salen del bloque REGLAS: cambiar un numero cambia la sugerencia",app=>{
      const R=app.ev("REGLAS"),guarda=JSON.stringify(R);
      try{
        limpio(app,con("masa",{[PB]:[ses(22,40,8)]}));
        expect(tt(app,PB,GE)).toEqual(vuelve(35,6,22));
        app.ev("REGLAS.masa.paronDias=30");
        expect(tt(app,PB,GE)).toEqual({w:40,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
        app.ev("REGLAS.masa.paronDias=21;REGLAS.masa.paronLargo=21");
        expect(tt(app,PB,GE)).toEqual(vuelve(30,6,22));
        app.ev("REGLAS.comun.paronFactor=[0.95,0.8];REGLAS.masa.paronLargo=42");
        expect(tt(app,PB,GE)).toEqual(vuelve(37.5,6,22));
        app.ev("REGLAS.salud.paronDias=20");
        limpio(app,con("salud",{[PB]:[ses(15,40,8)]}));
        expect(tt(app,PB,GE).vuelta).toBeFalsy();
        /* la holgura: con 0,5 la de 1 kg desde 2 ya vale (1 >= 1,8 x 0,5) */
        app.ev("REGLAS.comun.paronHolgura=0.5");
        limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[RB]:[reg(22,FB,veces(2,2,10))]}});
        expect(tt(app,RB,FB)).toEqual(vuelve(1,8,22));
      }finally{const o=JSON.parse(guarda);["comun","masa","salud"].forEach(g=>{Object.keys(R[g]).forEach(c=>delete R[g][c]);Object.assign(R[g],o[g]);});}
      expect(JSON.stringify(app.ev("REGLAS"))).toBe(guarda);});
    test("stalled despues de una vuelta: el peso de antes del paron no es el mejor que batir",app=>{
      const tras={[PB]:[ses(50,40,8),ses(43,40,8),ses(21,35,6),ses(14,35,7),ses(7,35,8)]},
        semanal={[PB]:[ses(35,40,8),ses(28,40,8),ses(21,35,6),ses(14,35,7),ses(7,35,8)]};
      limpio(app,con("masa",tras));expect(app.w.stalled()).toEqual([]);
      limpio(app,con("masa",semanal));expect(app.w.stalled().map(x=>x.id)).toEqual([PB]);
      /* en salud el hueco de mas de 14 tambien corta (17 dias: en masa no) */
      const salud={[PB]:[ses(50,40,8),ses(38,40,8),ses(21,35,6),ses(14,35,7),ses(7,35,8)]};
      limpio(app,con("masa",salud));expect(app.w.stalled().map(x=>x.id)).toEqual([PB]);
      limpio(app,con("salud",salud));expect(app.w.stalled()).toEqual([]);
      /* tras la vuelta, cuatro sesiones que no superan la primera: si marca */
      limpio(app,con("masa",{[PB]:[ses(55,40,8),ses(30,36,8),ses(21,35,8),ses(14,35,8),ses(7,35,8)]}));
      expect(app.w.stalled().map(x=>x.id)).toEqual([PB]);
      expect(app.w.inicioTramo(PB,app.w.loadLogs()[PB],app.w.reglaObjetivo())).toBe(1);});
    test("los porques del paron: 80 caracteres o menos con el peor caso (12 semanas, 102.75 kg, rango [12,20])",app=>{
      const EL="elevaciones_laterales",n=app.w.dose(GE,EL).sets||3,D=85,
        caso=(w,lista,dolor,reps)=>{limpio(app,Object.assign({rp_prefs:{goal:"masa",pesosDB:lista},rp_logs:{[EL]:[reg(D,GE,veces(n,w,reps||22))]}},
          dolor?{rp_pain:{[EL]:[F.fecha(D)]}}:{}));return tt(app,EL,GE);};
      expect(app.w.repRange(EL)).toEqual([12,20]);
      const todos=[
        [caso(130,[102.75,130]),vuelve(102.75,12,D)],
        [caso(102.75,[1,102.75]),sigue(102.75,12,D)],
        [caso(0,[1,2]),sinPeso(12,D)],
        [caso(130,[102.75,130],true),{w:102.75,reps:12,dolor:true,vuelta:true,why:"Molestia la última vez y 12 semanas sin hacerlo: vuelve con 102.75 kg y 12 reps"}],
        [caso(102.75,[1,102.75],true),{w:102.75,reps:12,dolor:true,vuelta:true,why:"Molestia la última vez y 12 semanas sin hacerlo: sigue con 102.75 kg y 12 reps"}],
        [caso(0,[1,2],true),{w:0,reps:12,dolor:true,vuelta:true,why:"Molestia la última vez y 12 semanas sin hacerlo: vuelve con 12 repeticiones"}]];
      /* la molestia repetida con el paron en el porque (B1): otras dos molestias en las ultimas cuatro semanas */
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[102.75,130]},rp_logs:{[EL]:[reg(D,GE,veces(n,130,22))]},rp_pain:{[EL]:[F.fecha(D),F.fecha(3),F.fecha(2)]}});
      todos.push([tt(app,EL,GE),{w:102.75,reps:12,dolor:true,vuelta:true,why:"Molestia repetida y 12 semanas sin hacerlo: vuelve suave o cámbialo por otro"}]);
      todos.forEach(([t,esperado])=>{expect(t).toEqual(esperado);expect({[t.why]:t.why.length<=80}).toEqual({[t.why]:true});});});
  });

  /* ---------- HU-14: bajar un poco el peso tras dos sesiones por debajo del rango ----------
     Las R.fallosSesiones (2) ultimas sesiones con la primera serie por debajo
     del minimo y al mismo peso: un peso real menos (unSaltoMenos) y el minimo
     + 1. Si bajar quitaria mas de R.fallosBajadaMax (25 %) o no hay nada mas
     ligero, mismo peso y el minimo. Igual en masa y en salud. Fechas relativas
     (F.fecha) y siempre dentro de los dias de paron: no dependen del dia */
  escenario("Lógica · dos sesiones por debajo del rango (HU-14)",F.vacio,()=>{
    const PB="press_banca_db",GE="gym_empuje",PH="press_hombro_db",FA="salud_fuerza_a",FP="flexiones_pared",
      SS="sentadilla_silla",CB="curl_barra",GT="gym_tiron",
      ses=(n,w,reps,k,id,series)=>reg(n,k||GE,veces(series||4,w,reps)),
      /* las dos sesiones: la penultima hace 5 dias y la ultima hace 2 */
      dos=(w,ra,rb,k,series)=>[ses(5,w,ra,k,null,series),ses(2,w,rb==null?ra:rb,k,null,series)],
      con=(goal,logs,extra)=>Object.assign({rp_prefs:goal?{goal:goal}:{},rp_logs:logs},extra||{}),
      baja=(w,min,r)=>({w:w,reps:r,fallos:true,why:"Dos veces por debajo de "+min+": baja a "+w+" kg y busca "+r}),
      sigue=(w,min,motivo)=>({w:w,reps:min,fallos:true,why:"Dos veces por debajo de "+min+": "+
        (motivo==="ligera"?"ya es lo más ligero":"bajar es demasiado")+", sigue con "+w+" kg y busca "+min}),
      facil=min=>({w:0,reps:min,fallos:true,why:"Dos veces por debajo de "+min+": prueba una variante algo más fácil y busca "+min}),
      dolorPen=(w,r,sinPeso)=>({w:w,reps:r,dolor:true,why:"Hace dos entrenos anotaste molestia: "+(sinPeso?"mismas repeticiones":"mismo peso")+" y sin forzar"});
    test("criterio 1: dos sesiones con 40 kg y la primera serie por debajo del minimo → 37,5 kg y el minimo + 1; con rp_inc 5, 35 kg",app=>{
      expect(app.w.repRange(PB)).toEqual([6,10]);
      limpio(app,con("masa",{[PB]:dos(40,5)}));
      expect(tt(app,PB,GE)).toEqual(baja(37.5,6,7));
      expect(sug(app,PB,GE)).toEqual({w:37.5,reps:7,why:baja(37.5,6,7).why});
      limpio(app,con("masa",{[PB]:dos(40,5)},{rp_inc:{[PB]:5}}));
      expect(tt(app,PB,GE)).toEqual(baja(35,6,7));
      expect(sug(app,PB,GE)).toEqual({w:35,reps:7,why:baja(35,6,7).why});
      /* cuenta la primera serie: las demas, mas cortas o no, no cambian nada */
      limpio(app,con("masa",{[PB]:[reg(5,GE,[[40,5],[40,4],[40,3],[40,3]]),reg(2,GE,[[40,4],[40,6],[40,6],[40,6]])]}));
      expect(tt(app,PB,GE)).toEqual(baja(37.5,6,7));
      /* con el salto de la maquina: el boton − de siempre */
      [[45,5,40],[42.5,5,40],[100,10,90],[40,2.5,37.5],[27,4.5,22.5]].forEach(([w,s,abajo])=>{
        limpio(app,con("masa",{[PB]:dos(w,5)},{rp_inc:{[PB]:s}}));
        expect({[w+"/"+s]:tt(app,PB,GE)}).toEqual({[w+"/"+s]:baja(abajo,6,7)});});
      /* sin salto ni lista, la escala inversa de progStep: 20 → 18, no 17,5 */
      expect(app.w.repRange(CB)).toEqual([8,12]);
      limpio(app,con("masa",{[CB]:dos(20,5,null,GT,3)}));
      expect(tt(app,CB,GT)).toEqual(baja(18,8,9));
      expect(app.w.nextW(CB,18,1)).toBe(20);
      /* siguiendo la propuesta, la siguiente sesion va con la regla normal */
      limpio(app,con("masa",{[PB]:dos(40,5).concat([ses(1,37.5,7)])}));
      expect(tt(app,PB,GE)).toEqual({w:37.5,reps:8,why:"La vez pasada 7: hoy 8 con el mismo peso"});
      /* pesos y reps guardados como texto (una copia editada a mano) */
      const txt=dos(40,5);txt.forEach(r=>r.sets.forEach(s=>{s.w="40";s.reps="5";}));
      limpio(app,con("masa",{[PB]:txt}));
      expect(tt(app,PB,GE)).toEqual(baja(37.5,6,7));});
    /* B2 (revision del Sprint 2): el salto que deja en 0 decia «ya es lo mas
       ligero», y 0 kg (sin peso) es mas ligero. Ahora es «bajar es demasiado»,
       como el que baja de mas; «ya es lo más ligero» queda para la mancuerna
       mas ligera de la lista en lo que es de mancuerna */
    test("criterio 1: con rp_inc, el salto que deja en 0 y el que baja de mas son «bajar es demasiado»; nunca se propone 0 kg",app=>{
      limpio(app,con("masa",{[PB]:dos(5,5)},{rp_inc:{[PB]:5}}));
      expect(tt(app,PB,GE)).toEqual(sigue(5,6,"demasiado"));
      limpio(app,con("masa",{[PB]:dos(10,5)},{rp_inc:{[PB]:5}}));
      expect(tt(app,PB,GE)).toEqual(sigue(10,6,"demasiado"));
      limpio(app,con("masa",{[PB]:dos(7,5)},{rp_inc:{[PB]:7}}));
      expect(tt(app,PB,GE)).toEqual(sigue(7,6,"demasiado"));
      /* sin salto ni lista, 1 kg: lo de abajo seria 0 */
      limpio(app,con("masa",{[PB]:dos(1,5)}));
      expect(tt(app,PB,GE)).toEqual(sigue(1,6,"demasiado"));
      /* en casa, lo que no es de mancuerna puede ir sin peso: la silla con la de 1 kg */
      const n=app.w.dose(FA,SS).sets||2;
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[SS]:dos(1,5,null,FA,n)}});
      expect(tt(app,SS,FA)).toEqual(sigue(1,8,"demasiado"));
      /* con la mancuerna mas ligera de la lista, si «ya es lo mas ligero» */
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[PH]:dos(1,5,null,FA,app.w.dose(FA,PH).sets||2)}});
      expect(tt(app,PH,FA)).toEqual(sigue(1,8,"ligera"));
      /* y nunca 0 kg con peso la ultima vez */
      [[{},[0.5,1,2.5]],[{rp_inc:{[PB]:5}},[2.5,5]],[{rp_inc:{[PB]:2}},[2]]].forEach(([extra,pesos])=>pesos.forEach(w=>{
        limpio(app,con("masa",{[PB]:dos(w,5)},extra));const t=tt(app,PB,GE);
        expect({[w]:t.w}).toEqual({[w]:w});expect(t.why).toContain("bajar es demasiado");}));});
    test("unSaltoMenos, suelta: lista, salto declarado y escala; null si no hay nada mas ligero",app=>{
      const con5=s=>limpio(app,{rp_inc:{[PB]:s}});
      con5(5);expect([40,45,42.5,5,3].map(w=>app.w.unSaltoMenos(PB,w,GE))).toEqual([35,40,40,null,null]);
      con5(4.5);expect(app.w.unSaltoMenos(PB,27,GE)).toBe(22.5);
      con5(2.5);expect(app.w.unSaltoMenos(PB,40,GE)).toBe(37.5);
      con5(7);expect(app.w.unSaltoMenos(PB,7,GE)).toBe(null);
      limpio(app);expect([40,20,10,1].map(w=>app.w.unSaltoMenos(PB,w,GE))).toEqual([37.5,18,9,null]);
      limpio(app,{rp_prefs:{pesosDB:[1,2,3]}});
      expect([3,2,1,2.5].map(w=>app.w.unSaltoMenos(PH,w,FA))).toEqual([2,1,null,2]);});
    test("criterio 2: una sola sesion por debajo, o el peso cambiado entre ellas → la regla de mantener de siempre",app=>{
      const mantiene=(w,r1,r)=>({w:w,reps:r,why:"La vez pasada "+r1+": hoy "+r+" con el mismo peso"});
      /* solo la ultima por debajo */
      limpio(app,con("masa",{[PB]:[ses(5,40,7),ses(2,40,5)]}));
      expect(tt(app,PB,GE)).toEqual(mantiene(40,5,6));
      /* solo la penultima por debajo */
      limpio(app,con("masa",{[PB]:[ses(5,40,5),ses(2,40,7)]}));
      expect(tt(app,PB,GE)).toEqual(mantiene(40,7,8));
      /* una sola sesion en todo el historial */
      limpio(app,con("masa",{[PB]:[ses(2,40,5)]}));
      expect(tt(app,PB,GE)).toEqual(mantiene(40,5,6));
      /* el peso cambio entre ellas, en los dos sentidos */
      limpio(app,con("masa",{[PB]:[ses(5,37.5,5),ses(2,40,5)]}));
      expect(tt(app,PB,GE)).toEqual(mantiene(40,5,6));
      limpio(app,con("masa",{[PB]:[ses(5,40,5),ses(2,37.5,5)]}));
      expect(tt(app,PB,GE)).toEqual(mantiene(37.5,5,6));
      /* en el minimo justo no es estar por debajo */
      limpio(app,con("masa",{[PB]:dos(40,6)}));
      expect(tt(app,PB,GE)).toEqual(mantiene(40,6,7));
      /* un visto entre las dos no rompe la cadena (no tiene series) */
      limpio(app,con("masa",{[PB]:[ses(5,40,5),{date:F.fecha(3),sets:[],k:GE,t:F.momento(3,18,0).getTime(),checked:true},ses(2,40,5)]}));
      expect(tt(app,PB,GE)).toEqual(baja(37.5,6,7));});
    test("criterio 3: con molestia anotada en alguna de las dos sesiones no se baja: manda la rama de molestia",app=>{
      const m=(...n)=>({rp_pain:{[PB]:n.map(F.fecha)}});
      /* en la ultima: la rama de siempre */
      limpio(app,con("masa",{[PB]:dos(40,5)},m(2)));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:5,dolor:true,why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});
      /* solo en la penultima: mismo peso y mismas reps, con dolor */
      limpio(app,con("masa",{[PB]:dos(40,5)},m(5)));
      expect(tt(app,PB,GE)).toEqual(dolorPen(40,5));
      expect(sug(app,PB,GE)).toEqual({w:40,reps:5,why:dolorPen(40,5).why});
      /* en las dos: el aviso de la molestia repetida */
      limpio(app,con("masa",{[PB]:dos(40,5)},m(5,2)));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:5,dolor:true,why:"Molestia repetida en este ejercicio: no subas y plantéate cambiarlo por otro"});
      /* con rp_inc y en salud, lo mismo */
      limpio(app,con("salud",{[PB]:dos(40,5)},Object.assign(m(5),{rp_inc:{[PB]:5}})));
      expect(tt(app,PB,GE)).toEqual(dolorPen(40,5));
      /* molestia en la penultima sin los dos fallos: no frena (como en v35) */
      limpio(app,con("masa",{[PB]:dos(40,8)},m(5)));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      /* sin carga: sin hablar de peso */
      limpio(app,con("masa",{[FP]:dos(0,5,null,FA,2)},{rp_pain:{[FP]:[F.fecha(5)]}}));
      const f=tt(app,FP,FA);
      expect(f).toEqual(dolorPen(0,5,true));expect(f.why).not.toMatch(/peso|kg|pesad/i);});
    test("criterio 4: pesosDB [1,2,3] a 2 kg, bajar a 1 seria mas del 25 % → mantiene 2 kg y pide el minimo",app=>{
      const n=app.w.dose(FA,PH).sets||2,lista=(l,goal)=>({rp_prefs:{goal:goal||"masa",pesosDB:l}}),
        logs=w=>({rp_logs:{[PH]:dos(w,6,null,FA,n)}});
      expect(app.w.repRange(PH)).toEqual([8,12]);
      limpio(app,Object.assign(lista([1,2,3]),logs(2)));
      expect(tt(app,PH,FA)).toEqual(sigue(2,8,"demasiado"));
      expect(sug(app,PH,FA)).toEqual({w:2,reps:8,why:sigue(2,8,"demasiado").why});
      /* el juego de la madre es salud: lo mismo */
      limpio(app,Object.assign(lista([1,2,3],"salud"),logs(2)));
      expect(tt(app,PH,FA)).toEqual(sigue(2,8,"demasiado"));
      /* con la mas ligera: «ya es lo más ligero» */
      limpio(app,Object.assign(lista([1,2,3]),logs(1)));
      expect(tt(app,PH,FA)).toEqual(sigue(1,8,"ligera"));
      /* 3 kg → 2 es -33 %: tambien se mantiene; con la de 2,5 en la lista si baja (-17 %) */
      limpio(app,Object.assign(lista([1,2,3]),logs(3)));
      expect(tt(app,PH,FA)).toEqual(sigue(3,8,"demasiado"));
      limpio(app,Object.assign(lista([1,2,2.5,3]),logs(3)));
      expect(tt(app,PH,FA)).toEqual(baja(2.5,8,9));
      /* nunca una mancuerna que no hay, y nunca mas peso; la guarda del 25 %
         mide desde el peso real, la de la lista que no pasa de w (B6) */
      [[1,2,3],[2,3,5],[1,1.5,2,3]].forEach(l=>[1,1.5,2,3,5].forEach(w=>{
        limpio(app,Object.assign(lista(l),logs(w)));const t=tt(app,PH,FA),real=app.w.bajarA(PH,w,w,FA)||w;
        expect(t.fallos).toBe(true);expect(t.w===w||l.indexOf(t.w)>=0).toBe(true);expect(t.w<=w).toBe(true);
        expect(t.w>=real*0.75-1e-9).toBe(true);}));});
    test("B6: la guarda del 25 % mide desde el peso real (bajarA(id,w0,w0,k)), no desde uno fuera de la escala",app=>{
      /* rp_inc 5 y 7 kg anotados: el peso real es 5; antes «bajar es demasiado, sigue con 7 kg», que no se puede poner */
      limpio(app,con("masa",{[PB]:dos(7,5)},{rp_inc:{[PB]:5}}));
      expect(app.w.bajarA(PB,7,7,GE)).toBe(5);
      expect(tt(app,PB,GE)).toEqual(baja(5,6,7));
      /* la lista 1-2-3 con 2,8 o 5 kg anotados: los reales son 2 y 3 */
      const n=app.w.dose(FA,PH).sets||2,lista=w=>({rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[PH]:dos(w,6,null,FA,n)}});
      limpio(app,lista(2.8));expect(tt(app,PH,FA)).toEqual(baja(2,8,9));
      limpio(app,lista(5));expect(tt(app,PH,FA)).toEqual(baja(3,8,9));
      /* en la escala, lo de siempre */
      limpio(app,con("masa",{[PB]:dos(10,5)},{rp_inc:{[PB]:5}}));expect(tt(app,PB,GE)).toEqual(sigue(10,6,"demasiado"));
      limpio(app,lista(2));expect(tt(app,PH,FA)).toEqual(sigue(2,8,"demasiado"));
      limpio(app,con("masa",{[PB]:dos(40,5)}));expect(tt(app,PB,GE)).toEqual(baja(37.5,6,7));
      /* el paron, igual: 7 kg con salto 5 tras 22 dias vuelve con 5, no «sigue con 7» */
      limpio(app,con("masa",{[PB]:[ses(22,7,8)]},{rp_inc:{[PB]:5}}));
      expect(tt(app,PB,GE)).toEqual({w:5,reps:6,vuelta:true,why:"Llevas 3 semanas sin hacerlo: vuelve con 5 kg y 6 reps, sin forzar"});
      /* y en la escala, el paron de siempre: 2 kg con la lista sigue con 2 */
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[PH]:[reg(22,FA,veces(n,2,10))]}});
      expect(tt(app,PH,FA)).toEqual({w:2,reps:8,vuelta:true,why:"Llevas 3 semanas sin hacerlo: sigue con 2 kg, solo 8 reps y sin forzar"});});
    test("criterio 5: la regla es la misma en masa y en salud (y sin objetivo guardado, como en v35)",app=>{
      const casos=[[{[PB]:dos(40,5)},{}],[{[PB]:dos(40,5)},{rp_inc:{[PB]:5}}],[{[PB]:dos(10,5)},{rp_inc:{[PB]:5}}],
        [{[PB]:dos(40,5)},{rp_pain:{[PB]:[F.fecha(5)]}}],[{[CB]:dos(20,5,null,GT,3)},{}],[{[PB]:[ses(5,37.5,5),ses(2,40,5)]},{}]];
      casos.forEach(([logs,extra],i)=>{const id=Object.keys(logs)[0],k=id===CB?GT:GE,
          vale=g=>{limpio(app,con(g,JSON.parse(JSON.stringify(logs)),extra));return tt(app,id,k);};
        const masa=vale("masa");
        expect({[i]:vale("salud")}).toEqual({[i]:masa});
        expect({[i]:vale(null)}).toEqual({[i]:masa});});
      limpio(app,con("salud",{[PB]:dos(40,5)}));
      expect(tt(app,PB,GE)).toEqual(baja(37.5,6,7));});
    test("sin carga, o con carga a 0 kg: una variante algo mas facil y el minimo, sin hablar de peso",app=>{
      expect(app.w.repRange(FP)).toEqual([8,12]);
      ["masa","salud"].forEach(g=>{
        limpio(app,con(g,{[FP]:dos(0,5,null,FA,2)}));const f=tt(app,FP,FA);
        expect(f).toEqual(facil(8));expect(f.why).not.toMatch(/peso|kg|pesad/i);
        expect(sug(app,FP,FA)).toEqual({w:0,reps:8,why:f.why});});
      limpio(app,con("salud",{[SS]:dos(0,5,null,FA,2)}));
      const s=tt(app,SS,FA);
      expect(s).toEqual(facil(8));expect(s.why).not.toMatch(/peso|kg|pesad/i);});
    test("el paron gana a los dos fallos: con semanas sin hacerlo, la vuelta",app=>{
      /* con las 5 de la ultima vez, que son menos que el minimo (M2, revision del Sprint 2) */
      limpio(app,con("masa",{[PB]:[ses(30,40,5),ses(23,40,5)]}));
      expect(tt(app,PB,GE)).toEqual({w:35,reps:5,vuelta:true,why:"Llevas 3 semanas sin hacerlo: vuelve con 35 kg y 5 reps, sin forzar"});});
    test("los numeros salen del bloque REGLAS: cambiar uno cambia la sugerencia",app=>{
      const R=app.ev("REGLAS"),guarda=JSON.stringify(R);
      try{
        limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[PH]:dos(2,6,null,FA,2)}});
        expect(tt(app,PH,FA)).toEqual(sigue(2,8,"demasiado"));
        app.ev("REGLAS.comun.fallosBajadaMax=0.5");
        expect(tt(app,PH,FA)).toEqual(baja(1,8,9));
        app.ev("REGLAS.comun.fallosBajadaMax=0.25;REGLAS.comun.fallosSesiones=3");
        limpio(app,con("masa",{[PB]:dos(40,5)}));
        expect(tt(app,PB,GE)).toEqual({w:40,reps:6,why:"La vez pasada 5: hoy 6 con el mismo peso"});
        limpio(app,con("masa",{[PB]:[ses(8,40,5)].concat(dos(40,5))}));
        expect(tt(app,PB,GE)).toEqual(baja(37.5,6,7));
      }finally{const o=JSON.parse(guarda);["comun","masa","salud"].forEach(g=>{Object.keys(R[g]).forEach(c=>delete R[g][c]);Object.assign(R[g],o[g]);});}
      expect(JSON.stringify(app.ev("REGLAS"))).toBe(guarda);});
    test("stalled despues de la bajada por fallos: el peso de antes no es el mejor que batir",app=>{
      const bajada={[PB]:[ses(29,40,8),ses(22,40,5),ses(15,40,5),ses(8,37.5,7),ses(1,37.5,8)]},
        sinBajar={[PB]:[ses(29,40,8),ses(22,40,5),ses(15,40,5),ses(8,40,6),ses(1,40,6)]},
        descarga={[PB]:[ses(29,40,8),ses(22,40,8),ses(15,40,8),ses(8,37.5,7),ses(1,37.5,8)]};
      ["masa","salud"].forEach(g=>{limpio(app,con(g,bajada));expect(app.w.stalled()).toEqual([]);
        expect(app.w.inicioTramo(PB,app.w.loadLogs()[PB],app.w.reglaObjetivo())).toBe(3);});
      limpio(app,con("masa",sinBajar));expect(app.w.stalled().map(x=>x.id)).toEqual([PB]);
      /* una bajada que no viene de dos fallos (una descarga) no corta */
      limpio(app,con("masa",descarga));expect(app.w.stalled().map(x=>x.id)).toEqual([PB]);
      expect(app.w.inicioTramo(PB,app.w.loadLogs()[PB],app.w.reglaObjetivo())).toBe(0);});
    test("los porques de los dos fallos: 80 caracteres o menos con el peor caso (102.75 kg, rango [12,20])",app=>{
      const EL="elevaciones_laterales",n=app.w.dose(GE,EL).sets||3,
        caso=(w,lista,dolor)=>{limpio(app,Object.assign({rp_prefs:{goal:"masa",pesosDB:lista},rp_logs:{[EL]:dos(w,10,null,GE,n)}},
          dolor?{rp_pain:{[EL]:[F.fecha(5)]}}:{}));return tt(app,EL,GE);};
      expect(app.w.repRange(EL)).toEqual([12,20]);
      const todos=[
        [caso(130,[102.75,130]),baja(102.75,12,13)],
        [caso(102.75,[1,102.75]),sigue(102.75,12,"demasiado")],
        [caso(102.75,[102.75]),sigue(102.75,12,"ligera")],
        [caso(0,[1,2]),facil(12)],
        [caso(102.75,[1,102.75],true),dolorPen(102.75,10)],
        [caso(0,[1,2],true),dolorPen(0,10,true)]];
      todos.forEach(([t,esperado])=>{expect(t).toEqual(esperado);expect({[t.why]:t.why.length<=80}).toEqual({[t.why]:true});});});
    test("criterio 6: con los datos de v35 nada baja por fallos, nada se escribe y no hay claves nuevas",app=>{
      [F.dueno,F.madre].forEach(fx=>{limpio(app,fx());
        expect(nuevas(app)).toEqual([]);
        const antes=app.foto(),R=app.ev("ROUTINES"),malos=[];let n=0;
        Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{const t=app.w.todayTarget(k,id);app.w.suggestLoad(id,k);
          if(!t)return;n++;if(t.fallos)malos.push(k+" "+id+" "+JSON.stringify(t));}));
        expect(malos).toEqual([]);expect(n).toBeGreaterThan(20);
        expect(app.foto()).toEqual(antes);expect(nuevas(app)).toEqual([]);});
      /* y con dos fallos sembrados tampoco se escribe nada */
      limpio(app,con("masa",{[PB]:dos(40,5)},{rp_inc:{[PB]:5}}));
      const antes=app.foto(),claves=app.claves().slice().sort();tt(app,PB,GE);sug(app,PB,GE);
      expect(app.foto()).toEqual(antes);expect(app.claves().slice().sort()).toEqual(claves);});
  });

  /* ---------- HU-13: «¿Cuántas más podías?» cambia la sugerencia ----------
     La reserva anotada (s.rir: 0, 1, 2 o 3 = «3+») mueve la propuesta: (a) en
     masa, el rango lleno con reserva 0 en TODAS las series sube al siguiente
     peso real aunque el salto pase del 10 %; (b) reserva 3+ en la primera
     serie pide +2 reps en vez de +1, sin pasar del tope (y veta la bajada por
     dos fallos); (c) en salud, alguna serie con reserva 0-1 pide mismo peso y
     mismas reps. Una serie sin reserva no cuenta. Fechas relativas (F.fecha) */
  escenario("Lógica · la reserva cambia la sugerencia (HU-13)",F.vacio,()=>{
    const PB="press_banca_db",GE="gym_empuje",EL="elevaciones_laterales",JP="jalon_pecho",GT="gym_tiron",
      PH="press_hombro_db",FA="salud_fuerza_a",FB="salud_fuerza_b",RB="remo_db",FP="flexiones_pared",SS="sentadilla_silla",
      /* un registro con reserva por serie: series = [[w,reps,rir?]] (rir null: sin anotar) */
      regR=(n,k,series)=>{const r=reg(n,k,series);r.sets.forEach((s,i)=>{if(series[i][2]!=null)s.rir=series[i][2];});return r;},
      todas=(n,w,reps,rir)=>Array.from({length:n},()=>[w,reps,rir]),
      con=(goal,logs,extra)=>Object.assign({rp_prefs:goal?{goal:goal}:{},rp_logs:logs},extra||{}),
      sinRir=v=>JSON.parse(JSON.stringify(v),(k,x)=>k==="rir"?undefined:x),
      alFallo=(w,min,lista)=>({w:w,reps:min,subeCarga:true,why:"Llenaste el rango con reserva 0: sube a "+(lista?"tu mancuerna de ":"")+w+" kg y vuelve a "+min}),
      sobra=(w,r1,r,sinPeso)=>({w:w,reps:r,why:"La vez pasada "+r1+" con reserva 3+: hoy "+r+(sinPeso?"":" con el mismo peso")}),
      /* con una sola rep, en singular (B3, revision del Sprint 2) */
      rt=r=>r+(r===1?" repetición":" repeticiones"),rs=r=>r+(r===1?" rep":" reps"),
      freno=(w,r,m,sinPeso)=>({w:w,reps:r,mantiene:true,why:m===0
        ?"Llegaste al fallo: "+(sinPeso?(r===1?"misma ":"mismas ")+rt(r):"mismo peso y "+rs(r))+", busca dejar 1 en reserva"
        :"Te quedó solo "+m+": repite "+(sinPeso?rt(r):rs(r)+" con el mismo peso")+", busca dejar 1 en reserva"}),
      /* HU-116, en masa: r, las de la primera serie; menos, las que se quitan */
      limite=(w,r,m,menos)=>Object.assign(menos?{menos:true}:{},{w:w,reps:r-(menos||0),frena:true,why:(m?"Solo te quedaba una más: ":"Llegaste al límite"+(menos?" con "+r:"")+": ")+(menos?"hoy ":"repite ")
        +(w>0?w+" kg × "+(r-(menos||0)):rt(r-(menos||0)))+(m?" hasta que te sobren dos":" y deja una o dos sin hacer")});
    test("criterio 1 (masa): rango lleno con reserva 0 en todas las series y salto > 10 % → sube con el salto minimo y el porque dice «reserva 0»",app=>{
      const n=app.w.dose(GE,EL).sets||4;
      expect(app.w.repRange(EL)).toEqual([12,20]);
      /* 8 kg: el salto de 1 kg es un 12,5 %; sin reserva estiraba a 22 */
      limpio(app,con("masa",{[EL]:[regR(2,GE,todas(n,8,20,0))]}));
      const t=tt(app,EL,GE);
      expect(t).toEqual(alFallo(9,12));
      expect(t.why).toContain("reserva 0");
      expect(sug(app,EL,GE)).toEqual({w:9,reps:12,why:t.why});
      /* con el salto de la maquina declarado: el siguiente multiplo (40 → 45, +12,5 %) */
      const nj=app.w.dose(GT,JP).sets||4;
      expect(app.w.repRange(JP)).toEqual([8,12]);
      limpio(app,con("masa",{[JP]:[regR(2,GT,todas(nj,40,12,0))]},{rp_inc:{[JP]:5}}));
      expect(tt(app,JP,GT)).toEqual(alFallo(45,8));
      /* con la lista de mancuernas: la siguiente que existe (2 → 3) */
      const nh=app.w.dose(FA,PH).sets||2;
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[PH]:[regR(2,FA,todas(nh,2,12,0))]}});
      expect(tt(app,PH,FA)).toEqual(alFallo(3,8,true));
      /* lo que en casa se hace con ellas sin ser de mancuerna (availDB con k): sentarse 1 → 2 */
      const ns=app.w.dose(FA,SS).sets||2;
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[SS]:[regR(2,FA,todas(ns,1,12,0))]}});
      expect(tt(app,SS,FA)).toEqual(alFallo(2,8,true));});
    test("criterio 1: sin reserva 0 en TODAS las series, o con la mas pesada, o con salto suave, lo de siempre (byte a byte)",app=>{
      const n=app.w.dose(GE,EL).sets||4,estira={w:8,reps:22,extiende:true,why:"El salto de peso sería más del 10 %: estira el rango a 22 reps"};
      /* una serie sin anotar: no es «al fallo» (las series sin reserva no cuentan como 0) */
      const casi=todas(n,8,20,0);casi[n-1][2]=null;
      /* HU-116: y al limite tampoco se estira; antes pedia 22 */
      limpio(app,con("masa",{[EL]:[regR(2,GE,casi)]}));expect(tt(app,EL,GE)).toEqual(limite(8,20,0,1));
      /* reserva 1 en una: tampoco */
      const una=todas(n,8,20,0);una[1][2]=1;
      limpio(app,con("masa",{[EL]:[regR(2,GE,una)]}));expect(tt(app,EL,GE)).toEqual(limite(8,20,0,1));
      /* con 2 en todas si se estira */
      limpio(app,con("masa",{[EL]:[regR(2,GE,todas(n,8,20,2))]}));expect(tt(app,EL,GE)).toEqual(estira);
      /* reserva 0 en todas pero el rango sin llenar: ni una mas de las que salieron al limite (HU-116) */
      limpio(app,con("masa",{[EL]:[regR(2,GE,todas(n,8,18,0))]}));
      expect(tt(app,EL,GE)).toEqual(limite(8,18,0,1));
      /* con la mancuerna mas pesada no hay siguiente: estira, pero no al limite (HU-116) */
      const nh=app.w.dose(FA,PH).sets||2;
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[PH]:[regR(2,FA,todas(nh,3,12,0))]}});
      expect(tt(app,PH,FA)).toEqual(limite(3,12,0,1));
      limpio(app,{rp_prefs:{goal:"masa",pesosDB:[1,2,3]},rp_logs:{[PH]:[regR(2,FA,todas(nh,3,12,2))]}});
      expect(tt(app,PH,FA)).toEqual({w:3,reps:14,extiende:true,why:"Ya usas tu mancuerna más pesada: estira a 14 reps"});
      /* salto de hasta el 10 %: ya subia, con el texto de siempre */
      limpio(app,con("masa",{[PB]:[regR(2,GE,todas(4,40,10,0))]}));
      expect(tt(app,PB,GE)).toEqual({w:42.5,reps:6,subeCarga:true,why:"Llenaste el rango entero: sube a 42.5 kg y vuelve a 6"});
      /* el estirado ya lleno: sube como siempre */
      limpio(app,con("masa",{[EL]:[regR(2,GE,todas(n,8,22,0))]}));
      expect(tt(app,EL,GE)).toEqual({w:9,reps:12,subeCarga:true,why:"Llegaste a 22 reps: sube a 9 kg y vuelve a 12"});});
    test("criterio 1 en salud: la reserva 0 no sube (rirAlFalloSube apagado); manda el freno por reserva",app=>{
      const n=app.w.dose(GE,EL).sets||4,logs={[EL]:[regR(9,GE,todas(n,8,20,0)),regR(2,GE,todas(n,8,20,0))]};
      limpio(app,con("salud",logs));
      expect(tt(app,EL,GE)).toEqual(freno(8,20,0));
      /* sin el freno, salud estira: la regla (a) es solo de masa, y sale del bloque */
      const R=app.ev("REGLAS"),guarda=JSON.stringify(R);
      try{app.ev("REGLAS.salud.frenoRir=null");
        expect(tt(app,EL,GE)).toEqual({w:8,reps:22,extiende:true,why:"El salto de peso sería más del 10 %: estira el rango a 22 reps"});
        app.ev("REGLAS.salud.rirAlFalloSube=true");
        expect(tt(app,EL,GE)).toEqual(alFallo(9,12));
        app.ev("REGLAS.masa.rirAlFalloSube=false;REGLAS.masa.frenoSerie=false");
        limpio(app,con("masa",logs));
        expect(tt(app,EL,GE).extiende).toBe(true);
      }finally{const o=JSON.parse(guarda);["comun","masa","salud"].forEach(g=>{Object.keys(R[g]).forEach(c=>delete R[g][c]);Object.assign(R[g],o[g]);});}
      expect(JSON.stringify(app.ev("REGLAS"))).toBe(guarda);});
    test("criterio 2: rango sin llenar y primera serie con reserva 3+ → reps anteriores + 2, sin pasar del tope",app=>{
      expect(app.w.repRange(PB)).toEqual([6,10]);
      const r3=(r,rir)=>{const s=todas(4,30,r);s[0][2]=rir;return s;},
        /* HU-112: con una sesion de antes sin 3+ ya no son los primeros entrenos, y rige esta regla en los dos objetivos */
        pre=regR(9,GE,todas(4,30,7)),sube=(w,w2)=>({w:w2,reps:6,subeCarga:true,why:"Te sobraron 3 o más con "+w+" kg: sube a "+w2+" kg y busca 6"});
      ["masa","salud",null].forEach(g=>{
        limpio(app,con(g,{[PB]:[pre,regR(2,GE,r3(8,3))]}));
        expect(tt(app,PB,GE)).toEqual(sobra(30,8,10));
        expect(sug(app,PB,GE)).toEqual(sobra(30,8,10));
        /* y si es la primera, en masa se sube ya de peso; en salud, lo mismo que siempre */
        limpio(app,con(g,{[PB]:[regR(2,GE,r3(8,3))]}));
        expect({[g]:tt(app,PB,GE)}).toEqual({[g]:g==="salud"?sobra(30,8,10):sube(30,32.5)});
        /* sin pasar del tope: 9 + 2 → 10 */
        limpio(app,con(g,{[PB]:[pre,regR(2,GE,r3(9,3))]}));
        expect(tt(app,PB,GE)).toEqual(sobra(30,9,10));
        /* por debajo del minimo: 4 + 2 = 6 */
        limpio(app,con(g,{[PB]:[pre,regR(2,GE,r3(4,3))]}));
        expect(tt(app,PB,GE)).toEqual(sobra(30,4,6));
        /* corta, tampoco sube la primera vez */
        limpio(app,con(g,{[PB]:[regR(2,GE,r3(4,3))]}));
        expect(tt(app,PB,GE)).toEqual(sobra(30,4,6));});
      /* reserva 2 en la primera, o 3+ solo en otra serie: +1 de siempre */
      limpio(app,con("masa",{[PB]:[regR(2,GE,r3(8,2))]}));
      expect(tt(app,PB,GE)).toEqual({w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      const ultima=todas(4,30,8);ultima[3][2]=3;
      limpio(app,con("masa",{[PB]:[regR(2,GE,ultima)]}));
      expect(tt(app,PB,GE)).toEqual({w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      /* guardada como texto (una copia editada a mano) cuenta igual */
      limpio(app,con("masa",{[PB]:[pre,regR(2,GE,r3(8,"3"))]}));
      expect(tt(app,PB,GE)).toEqual(sobra(30,8,10));
      limpio(app,con("masa",{[PB]:[regR(2,GE,r3(8,"3"))]}));
      expect(tt(app,PB,GE)).toEqual(sube(30,32.5));
      /* sin carga: el mismo +2, sin hablar de peso */
      limpio(app,con("masa",{[FP]:[regR(2,FA,[[0,8,3],[0,8]])]}));
      const f=tt(app,FP,FA);
      expect(f).toEqual(sobra(0,8,10,true));expect(f.why).not.toMatch(/peso|kg|pesad/i);});
    test("criterio 2 frente a HU-14: dos fallos con reserva 3+ en la primera serie de la ultima no bajan (+2); con molestia en la penultima manda la molestia",app=>{
      const ses=(n,r,rir)=>{const s=todas(4,40,r);s[0][2]=rir;return regR(n,GE,s);};
      limpio(app,con("masa",{[PB]:[ses(5,5),ses(2,5,3)]}));
      const t=tt(app,PB,GE);
      expect(t).toEqual(sobra(40,5,7));expect(t.fallos).toBeFalsy();
      /* en salud igual (la reserva 3+ no frena) */
      limpio(app,con("salud",{[PB]:[ses(5,5),ses(2,5,3)]}));
      expect(tt(app,PB,GE)).toEqual(sobra(40,5,7));
      /* la reserva 3+ solo en la penultima no veta: baja */
      limpio(app,con("masa",{[PB]:[ses(5,5,3),ses(2,5)]}));
      expect(tt(app,PB,GE)).toEqual({w:37.5,reps:7,fallos:true,why:"Dos veces por debajo de 6: baja a 37.5 kg y busca 7"});
      /* molestia en la penultima: fila 4' aunque la ultima traiga 3+ */
      limpio(app,con("masa",{[PB]:[ses(5,5),ses(2,5,3)]},{rp_pain:{[PB]:[F.fecha(5)]}}));
      expect(tt(app,PB,GE)).toEqual({w:40,reps:5,dolor:true,why:"Hace dos entrenos anotaste molestia: mismo peso y sin forzar"});});
    test("criterio 3 (salud): alguna serie con reserva 0-1 → mismo peso y mismas reps, «busca dejar 1 en reserva»",app=>{
      const ses=(n,r,rir,cual)=>{const s=todas(4,30,r);s[cual==null?3:cual][2]=rir;return regR(n,GE,s);};
      limpio(app,con("salud",{[PB]:[ses(2,8,1)]}));
      const t=tt(app,PB,GE);
      expect(t).toEqual(freno(30,8,1));
      expect(t.why).toContain("busca dejar 1 en reserva");
      expect(sug(app,PB,GE)).toEqual({w:30,reps:8,why:t.why});
      limpio(app,con("salud",{[PB]:[ses(2,8,0,0)]}));
      expect(tt(app,PB,GE)).toEqual(freno(30,8,0));
      expect(tt(app,PB,GE).why).toContain("busca dejar 1 en reserva");
      /* reserva 0 en una y 1 en otra: dice la menor */
      const dos=todas(4,30,8);dos[1][2]=1;dos[3][2]=0;
      limpio(app,con("salud",{[PB]:[regR(2,GE,dos)]}));
      expect(tt(app,PB,GE)).toEqual(freno(30,8,0));
      /* repetida (M1, decision del dueno): con reserva 0 sigue sin sumar (30 × 8,
         nunca 30 × 9); con reserva 1 dos veces al mismo peso y reps, la regla normal */
      limpio(app,con("salud",{[PB]:[ses(5,8,0),ses(2,8,0)]}));
      expect(tt(app,PB,GE)).toEqual(freno(30,8,0));
      limpio(app,con("salud",{[PB]:[ses(5,8,1),ses(2,8,1)]}));
      expect(tt(app,PB,GE)).toEqual({w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      /* si sumo por su cuenta, mantiene lo que hizo */
      limpio(app,con("salud",{[PB]:[ses(5,8,1),ses(2,9,1)]}));
      expect(tt(app,PB,GE)).toEqual(freno(30,9,1));
      /* tambien con el rango lleno: no sale del rango estando al limite */
      limpio(app,con("salud",{[PB]:[ses(5,10,2),ses(2,10,1)]}));
      expect(tt(app,PB,GE)).toEqual(freno(30,10,1));
      /* sin carga y a 0 kg: sin hablar de peso */
      limpio(app,con("salud",{[FP]:[regR(2,FA,[[0,9],[0,8,0]])]}));
      const f=tt(app,FP,FA);expect(f).toEqual(freno(0,9,0,true));expect(f.why).not.toMatch(/peso|kg|pesad/i);
      limpio(app,con("salud",{[SS]:[regR(2,FA,[[0,9],[0,8,1]])]}));
      const s=tt(app,SS,FA);expect(s).toEqual(freno(0,9,1,true));expect(s.why).not.toMatch(/peso|kg|pesad/i);
      /* en masa, la ultima serie con 1 no frena: la rep de mas de siempre (HU-116) */
      limpio(app,con("masa",{[PB]:[ses(2,8,1)]}));
      expect(tt(app,PB,GE)).toEqual({w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});});
    test("criterio 3: la madre siguiendo la app con reserva 0 se queda en 2 × 10; sale al anotar 2 o mas, o al no anotarla",app=>{
      const n=app.w.dose(FB,RB).sets||2,r=(d,reps,rir)=>{const s=todas(n,2,reps);s[n-1][2]=rir;return regR(d,FB,s);};
      /* tres sesiones seguidas al fallo, haciendo cada vez lo que propone */
      const logs=[];[9,6,3].forEach(d=>{logs.push(r(d,10,0));limpio(app,con("salud",{[RB]:logs.slice()}));
        expect({[d]:tt(app,RB,FB)}).toEqual({[d]:freno(2,10,0)});});
      /* con reserva 2 la ultima vez: la regla de siempre */
      limpio(app,con("salud",{[RB]:[r(5,10,1),r(2,10,2)]}));
      expect(tt(app,RB,FB)).toEqual({w:2,reps:11,why:"La vez pasada 10: hoy 11 con el mismo peso"});
      /* sin anotar la reserva tras un freno: tampoco frena */
      limpio(app,con("salud",{[RB]:[r(5,10,1),r(2,10,null)]}));
      expect(tt(app,RB,FB)).toEqual({w:2,reps:11,why:"La vez pasada 10: hoy 11 con el mismo peso"});});
    test("criterio 3: el limite del freno sale del bloque REGLAS",app=>{
      const R=app.ev("REGLAS"),guarda=JSON.stringify(R),ses=rir=>{const s=todas(4,30,8);s[3][2]=rir;return regR(2,GE,s);};
      try{limpio(app,con("salud",{[PB]:[ses(2)]}));
        expect(tt(app,PB,GE).reps).toBe(9);
        app.ev("REGLAS.salud.frenoRir=2");
        expect(tt(app,PB,GE)).toEqual(freno(30,8,2));
        app.ev("REGLAS.salud.frenoRir=1;REGLAS.comun.rirSobra=2;REGLAS.comun.repsSobra=3");
        const pri=todas(4,30,6);pri[0][2]=2;
        limpio(app,con("masa",{[PB]:[regR(9,GE,todas(4,30,6)),regR(2,GE,pri)]}));
        expect(tt(app,PB,GE)).toEqual({w:30,reps:9,why:"La vez pasada 6 con reserva 3+: hoy 9 con el mismo peso"});
        /* los primeros entrenos (HU-112) leen el mismo umbral, y su interruptor y su tope tambien salen del bloque */
        const una=()=>{limpio(app,con("masa",{[PB]:[regR(2,GE,pri)]}));return tt(app,PB,GE);};
        expect(una()).toEqual({w:32.5,reps:6,subeCarga:true,why:"Te sobraron 3 o más con 30 kg: sube a 32.5 kg y busca 6"});
        app.ev("REGLAS.masa.sobraSube=false");expect(una().w).toBe(30);app.ev("REGLAS.masa.sobraSube=true");
        pri.forEach(x=>{x[0]=12;x[1]=8;});expect(una().w).toBe(14);app.ev("REGLAS.comun.sobraSon=3");expect(una().w).toBe(12);app.ev("REGLAS.comun.sobraSon=4");app.ev("REGLAS.comun.saltoMax=0.15");expect(una().w).toBe(12);
      }finally{const o=JSON.parse(guarda);["comun","masa","salud"].forEach(g=>{Object.keys(R[g]).forEach(c=>delete R[g][c]);Object.assign(R[g],o[g]);});}
      expect(JSON.stringify(app.ev("REGLAS"))).toBe(guarda);});
    /* revision del Sprint 2 (paquete A) */
    test("A1 (salud): dos fallos sin poder bajar el peso y reserva 0-1 en la ultima → gana el freno (fila 5), no «busca 8»",app=>{
      const n=app.w.dose(FA,PH).sets||2,
        dos=(w,reps,rir)=>[regR(5,FA,todas(n,w,reps)),regR(2,FA,todas(n,w,reps).map((s,i)=>i===n-1?[s[0],s[1],rir]:s))],
        lista=(goal,logs)=>({rp_prefs:{goal:goal,pesosDB:[1,2,3]},rp_logs:logs}),
        fila4=(w,min,motivo)=>({w:w,reps:min,fallos:true,why:"Dos veces por debajo de "+min+": "+motivo+", sigue con "+w+" kg y busca "+min});
      expect(app.w.repRange(PH)).toEqual([8,12]);
      /* bajar a 1 seria demasiado: antes «sigue con 2 kg y busca 8» */
      limpio(app,lista("salud",{[PH]:dos(2,6,0)}));expect(tt(app,PH,FA)).toEqual(freno(2,6,0));
      limpio(app,lista("salud",{[PH]:dos(2,6,1)}));expect(tt(app,PH,FA)).toEqual(freno(2,6,1));
      /* la mas ligera: no hay nada por debajo */
      limpio(app,lista("salud",{[PH]:dos(1,6,0)}));expect(tt(app,PH,FA)).toEqual(freno(1,6,0));
      /* rp_inc 5 a 5 kg: lo de abajo seria 0 */
      limpio(app,con("salud",{[PB]:[regR(5,GE,todas(4,5,5)),regR(2,GE,todas(4,5,5,1))]},{rp_inc:{[PB]:5}}));
      expect(tt(app,PB,GE)).toEqual(freno(5,5,1));
      /* sin reserva 0-1 en la ultima, la fila 4 de siempre */
      limpio(app,lista("salud",{[PH]:dos(2,6,2)}));expect(tt(app,PH,FA)).toEqual(fila4(2,8,"bajar es demasiado"));
      limpio(app,lista("salud",{[PH]:dos(2,6,null)}));expect(tt(app,PH,FA)).toEqual(fila4(2,8,"bajar es demasiado"));
      /* si se puede bajar, se baja: el freno no veta la bajada */
      limpio(app,con("salud",{[PB]:[regR(5,GE,todas(4,40,5)),regR(2,GE,todas(4,40,5,0))]}));
      expect(tt(app,PB,GE)).toEqual({w:37.5,reps:7,fallos:true,why:"Dos veces por debajo de 6: baja a 37.5 kg y busca 7"});
      /* sin carga, la variante mas facil si baja la exigencia: la fila 4 */
      limpio(app,con("salud",{[FP]:[regR(5,FA,[[0,5],[0,5]]),regR(2,FA,[[0,5],[0,5,0]])]}));
      expect(tt(app,FP,FA)).toEqual({w:0,reps:8,fallos:true,why:"Dos veces por debajo de 8: prueba una variante algo más fácil y busca 8"});
      /* en masa no hay freno: la fila 4 */
      limpio(app,lista("masa",{[PH]:dos(2,6,0)}));expect(tt(app,PH,FA)).toEqual(fila4(2,8,"bajar es demasiado"));
      /* con molestia en la penultima, manda la molestia (4') */
      limpio(app,Object.assign(lista("salud",{[PH]:dos(2,6,0)}),{rp_pain:{[PH]:[F.fecha(5)]}}));
      expect(tt(app,PH,FA)).toEqual({w:2,reps:6,dolor:true,why:"Hace dos entrenos anotaste molestia: mismo peso y sin forzar"});});
    test("M1 (decision del dueno, salud): reserva 1 repetida con el mismo peso y reps → la regla normal; con reserva 0, congelado",app=>{
      const ses=(n,w,r,rir)=>{const s=todas(4,w,r);s[3][2]=rir;return regR(n,GE,s);},normal={w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"};
      limpio(app,con("salud",{[PB]:[ses(5,30,8,1),ses(2,30,8,1)]}));expect(tt(app,PB,GE)).toEqual(normal);
      expect(sug(app,PB,GE)).toEqual(normal);
      /* tres seguidas con 1: las dos ultimas repiten */
      limpio(app,con("salud",{[PB]:[ses(9,30,8,1),ses(5,30,8,1),ses(2,30,8,1)]}));expect(tt(app,PB,GE)).toEqual(normal);
      /* con 0 en la ultima, o en las dos, el freno */
      limpio(app,con("salud",{[PB]:[ses(5,30,8,0),ses(2,30,8,0)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,0));
      limpio(app,con("salud",{[PB]:[ses(5,30,8,1),ses(2,30,8,0)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,0));
      /* de 0 a 1: la primera con 1 aun frena */
      limpio(app,con("salud",{[PB]:[ses(5,30,8,0),ses(2,30,8,1)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,1));
      /* con otro peso u otras reps no es repetir: frena */
      limpio(app,con("salud",{[PB]:[ses(5,27.5,8,1),ses(2,30,8,1)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,1));
      limpio(app,con("salud",{[PB]:[ses(5,30,7,1),ses(2,30,8,1)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,1));
      /* la anterior sin reserva anotada: tampoco */
      limpio(app,con("salud",{[PB]:[regR(5,GE,todas(4,30,8)),ses(2,30,8,1)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,1));
      /* con el rango lleno, la regla normal es la del objetivo: dos llenas al mismo peso, sube */
      limpio(app,con("salud",{[PB]:[ses(5,30,10,1),ses(2,30,10,1)]}));
      expect(tt(app,PB,GE)).toEqual({w:32.5,reps:6,subeCarga:true,why:"Llenaste el rango entero: sube a 32.5 kg y vuelve a 6"});
      /* sin carga, la de 7c */
      limpio(app,con("salud",{[FP]:[regR(5,FA,[[0,9],[0,9,1]]),regR(2,FA,[[0,9],[0,9,1]])]}));
      expect(tt(app,FP,FA)).toEqual({w:0,reps:10,why:"La vez pasada 9: hoy 10"});
      /* dos fallos con 1 repetido sin poder bajar: la fila 4, que es la normal */
      const n=app.w.dose(FA,PH).sets||2,r1=d=>regR(d,FA,todas(n,2,6).map((s,i)=>i===n-1?[2,6,1]:s));
      limpio(app,{rp_prefs:{goal:"salud",pesosDB:[1,2,3]},rp_logs:{[PH]:[r1(5),r1(2)]}});
      expect(tt(app,PH,FA)).toEqual({w:2,reps:8,fallos:true,why:"Dos veces por debajo de 8: bajar es demasiado, sigue con 2 kg y busca 8"});
      /* en masa, la ultima al limite tampoco suma (HU-116), y con 1 en ella, si */
      limpio(app,con("masa",{[PB]:[ses(5,30,8,0),ses(2,30,8,0)]}));expect(tt(app,PB,GE)).toEqual(limite(30,8,0));
      limpio(app,con("masa",{[PB]:[ses(5,30,8,0),ses(2,30,8,1)]}));expect(tt(app,PB,GE)).toEqual(normal);});
    test("B4: rirDe redondea hacia abajo: una reserva con decimales es el entero de debajo",app=>{
      expect([1.5,"2.7",0.5,3.9,"0.99",2,"1"].map(v=>app.w.rirDe({rir:v}))).toEqual([1,2,0,3,0,2,1]);
      const ses=rir=>{const s=todas(4,30,8);s[3][2]=rir;return regR(2,GE,s);};
      limpio(app,con("salud",{[PB]:[ses(1.5)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,1));
      limpio(app,con("salud",{[PB]:[ses(0.5)]}));expect(tt(app,PB,GE)).toEqual(freno(30,8,0));
      limpio(app,con("salud",{[PB]:[ses(2.5)]}));expect(tt(app,PB,GE)).toEqual({w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"});
      /* en masa, 0,5 en todas es al fallo: sube */
      const n=app.w.dose(GE,EL).sets||4;
      limpio(app,con("masa",{[EL]:[regR(2,GE,todas(n,8,20,0.5))]}));expect(tt(app,EL,GE)).toEqual(alFallo(9,12));});
    test("B3: con una sola rep, el porque del freno dice «1 rep» o «1 repetición» (plural())",app=>{
      const ses=(w,rir,extra)=>regR(2,extra||GE,[[w,1,rir],[w,1],[w,1],[w,1]].slice(0,extra?2:4));
      limpio(app,con("salud",{[PB]:[ses(30,0)]}));
      expect(tt(app,PB,GE)).toEqual(freno(30,1,0));expect(tt(app,PB,GE).why).toContain("mismo peso y 1 rep,");
      limpio(app,con("salud",{[PB]:[ses(30,1)]}));
      expect(tt(app,PB,GE)).toEqual(freno(30,1,1));expect(tt(app,PB,GE).why).toContain("repite 1 rep con");
      limpio(app,con("salud",{[FP]:[ses(0,0,FA)]}));
      expect(tt(app,FP,FA)).toEqual(freno(0,1,0,true));expect(tt(app,FP,FA).why).toContain("misma 1 repetición,");
      limpio(app,con("salud",{[FP]:[ses(0,1,FA)]}));
      expect(tt(app,FP,FA)).toEqual(freno(0,1,1,true));expect(tt(app,FP,FA).why).toContain("repite 1 repetición,");});
    test("criterio 4: sin reserva en ninguna serie, todayTarget devuelve lo mismo que con las reglas de reserva apagadas",app=>{
      /* las tres reglas apagadas en el bloque son el codigo de antes de HU-13:
         con la ultima sesion sin reserva, ninguna de ellas puede actuar */
      const R=app.ev("REGLAS"),guarda=JSON.stringify(R),casos=[];
      [[PB,GE,4,[30,40]],[EL,GE,4,[8,102.75]],[JP,GT,4,[40]],[PH,FA,2,[1,2,3]],[RB,FB,2,[2,3]],[FP,FA,2,[0]],[SS,FA,2,[0,1]]].forEach(([id,k,n,pesos])=>{
        const rng=app.w.repRange(id);
        pesos.forEach(w=>[rng[0]-2,rng[0],rng[1]-1,rng[1],rng[1]+2].forEach(reps=>{
          casos.push([id,k,[regR(2,k,todas(n,w,reps,0).map((s,i)=>[s[0],s[1],i===0?3:1]))]]);
          casos.push([id,k,[regR(5,k,todas(n,w,reps,1)),regR(2,k,todas(n,w,reps,0))]]);}));});
      const extras=[{},{rp_prefs:{pesosDB:[1,2,3]}},{rp_inc:{[JP]:5,[PB]:5}}];
      let n=0;
      try{casos.forEach(([id,k,logs])=>extras.forEach(ex=>["masa","salud"].forEach(g=>{
          const datos=con(g,sinRir(logs),ex);if(ex.rp_prefs)datos.rp_prefs=Object.assign({},ex.rp_prefs,{goal:g});
          limpio(app,datos);const ahora=tt(app,id,k);
          app.ev("REGLAS.comun.rirSobra=Infinity;REGLAS.masa.rirAlFalloSube=false;REGLAS.salud.frenoRir=null;REGLAS.masa.frenoSerie=false");
          const antes=tt(app,id,k);
          const o=JSON.parse(guarda);["comun","masa","salud"].forEach(x=>Object.assign(R[x],o[x]));
          expect({[id+" "+g+" "+JSON.stringify(logs[logs.length-1].sets[0])]:ahora}).toEqual({[id+" "+g+" "+JSON.stringify(logs[logs.length-1].sets[0])]:antes});n++;})));
      }finally{const o=JSON.parse(guarda);["comun","masa","salud"].forEach(g=>{Object.keys(R[g]).forEach(c=>delete R[g][c]);Object.assign(R[g],o[g]);});}
      expect(JSON.stringify(app.ev("REGLAS"))).toBe(guarda);
      expect(n).toBeGreaterThan(400);
      /* y con las reservas puestas, las mismas sesiones si cambian algo */
      limpio(app,con("masa",{[EL]:[regR(2,GE,todas(4,8,20,0))]}));
      expect(tt(app,EL,GE).subeCarga).toBe(true);
      limpio(app,con("masa",sinRir({[EL]:[regR(2,GE,todas(4,8,20,0))]})));
      expect(tt(app,EL,GE).extiende).toBe(true);});
    test("los porques nuevos de la reserva: 80 caracteres o menos con el peor caso (102.75 kg, rango [12,20])",app=>{
      const n=app.w.dose(GE,EL).sets||4,
        caso=(goal,lista,series,...antes)=>{limpio(app,{rp_prefs:Object.assign({goal:goal},lista?{pesosDB:lista}:{}),rp_logs:{[EL]:antes.concat(regR(2,GE,series))}});return tt(app,EL,GE);},
        pri=(w,r,rir)=>{const s=todas(n,w,r);s[0][2]=rir;return s;};
      const todos=[
        [caso("masa",[102.75,130],todas(n,102.75,20,0)),alFallo(130,12,true)],
        [caso("masa",[1,102.75],todas(n,1,20,0)),alFallo(102.75,12,true)],
        [caso("salud",null,pri(102.75,22,0)),freno(102.75,22,0)],
        [caso("salud",null,pri(102.75,22,1)),freno(102.75,22,1)],
        [caso("salud",null,pri(0,22,0)),freno(0,22,0,true)],
        [caso("salud",null,pri(0,22,1)),freno(0,22,1,true)],
        [caso("masa",null,pri(102.75,18,3),regR(9,GE,todas(n,102.75,17))),sobra(102.75,18,20)],
        [caso("masa",null,pri(102.75,18,3)),{w:112.75,reps:12,subeCarga:true,why:"Te sobraron 3 o más con 102.75 kg: sube a 112.75 kg y busca 12"}],
        [caso("masa",null,[[92.75,18,3],[102.75,18,3],[112.75,3]]),{w:102.75,reps:20,why:"Llegaste a 102.75 kg × 18 con reserva 3+: hoy 20 con ese peso"}],
        [caso("masa",null,pri(0,18,3)),sobra(0,18,20,true)],
        [caso("masa",null,pri(102.75,18,0)),limite(102.75,18,0,1)],[caso("masa",null,todas(n,102.75,18,1)),limite(102.75,18,1)],
        [caso("masa",null,todas(n,102.75,12,0)),limite(102.75,12,0)],[caso("masa",null,pri(0,18,0)),limite(0,18,0,1)],[caso("masa",null,todas(n,0,18,1)),limite(0,18,1)]];
      todos.forEach(([t,esperado])=>{expect(t).toEqual(esperado);expect({[t.why]:t.why.length<=80}).toEqual({[t.why]:true});});});
    test("criterio 7: datos de v35 sin reserva (y reservas raras) no rompen nada, no escriben nada y no crean claves",app=>{
      [F.dueno,F.madre].forEach(fx=>{const D=sinRir(fx());delete (D.rp_prefs||{}).goal;limpio(app,D);
        expect(nuevas(app)).toEqual([]);
        const antes=app.foto(),R=app.ev("ROUTINES");let n=0;
        Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{const t=app.w.todayTarget(k,id),s=app.w.suggestLoad(id,k);
          if(t){n++;expect(isFinite(t.w)&&t.reps>=1&&!!t.why).toBe(true);}expect(isFinite(s.w)&&s.reps>=1).toBe(true);}));
        expect(n).toBeGreaterThan(20);
        expect(app.foto()).toEqual(antes);expect(nuevas(app)).toEqual([]);});
      /* reservas que no escribe la app (una copia editada a mano): vacia, nula,
         texto o negativa es no traerla; mas de 3 es «3+» */
      const normal={w:30,reps:9,why:"La vez pasada 8: hoy 9 con el mismo peso"};
      ["",null,"x",-1,7].forEach(v=>["masa","salud"].forEach(g=>{
        const r=reg(2,GE,todas(4,30,8));r.sets.forEach(s=>{s.rir=v;});
        limpio(app,con(g,{[PB]:[r]}));
        expect({[g+" "+v]:tt(app,PB,GE)}).toEqual({[g+" "+v]:v!==7?normal:g==="salud"?sobra(30,8,10)
          :{w:32.5,reps:6,subeCarga:true,why:"Te sobraron 3 o más con 30 kg: sube a 32.5 kg y busca 6"}});}));
      expect([undefined,"",null,"x",-1,0,"1",2,3,7].map(v=>app.w.rirDe({rir:v}))).toEqual([null,null,null,null,null,0,1,2,3,3]);});
  });

  /* ---------- HU-116: en musculo, no pedir mas a quien llego al limite ----------
     La progresion doble sumaba una rep sin mirar lo anotado, y en su peso casi todas las series acababan
     al fallo. l: la reserva de cada serie de la ultima vez */
  escenario("Lógica · en músculo, la propuesta respeta la reserva (HU-116)",F.vacio,()=>{
    const PB="press_banca_db",GE="gym_empuje",EL="elevaciones_laterales",EC="extension_cuadriceps",GP="gym_pierna",FP="flexiones_pared",RB="remo_banda",FA="salud_fuerza_a",FB="salud_fuerza_b",
      ses=(n,k,w,r,l)=>{const x=reg(n,k,l.map((q,i)=>[w,Array.isArray(r)?r[i]:r]));x.sets.forEach((s,i)=>{if(l[i]!=null)s.rir=l[i];});return x;},
      va=(app,id,k,logs,o)=>{o=o||{};limpio(app,Object.assign({rp_prefs:Object.assign({goal:o.goal||"masa"},o.prefs)},o.x,{rp_logs:{[id]:logs}}));return tt(app,id,k);},
      kr=t=>[t.w,t.reps],PASA=(r)=>({w:30,reps:r+1,why:"La vez pasada "+r+": hoy "+(r+1)+" con el mismo peso"});
    test("en un básico frenan un 0 o un 1 en cualquier serie menos la última, y en la última solo el 0; con la primera al límite pide una menos",app=>{
      const p=l=>va(app,PB,GE,[ses(2,GE,30,8,l)]);
      [[2,2,2,2],[2,2,2,1],[null,null,null,1],[2,null,null,null]].forEach(l=>{const t=p(l);expect({[l]:[t.frena||false,t.reps>8]}).toEqual({[l]:[false,true]});});
      expect(p([2,2,2,1])).toEqual(PASA(8));
      [[2,1,2,2],[1,1,1,1],[1,null,null,null]].forEach(l=>expect({[l]:p(l)}).toEqual({[l]:{w:30,reps:8,frena:true,why:"Solo te quedaba una más: repite 30 kg × 8 hasta que te sobren dos"}}));
      [[2,2,1,0],[2,0,2,2],[1,1,1,0],[null,null,null,0]].forEach(l=>expect({[l]:p(l)}).toEqual({[l]:{w:30,reps:8,frena:true,why:"Llegaste al límite: repite 30 kg × 8 y deja una o dos sin hacer"}}));
      [[0,0,0,0],[0,null,null,null],[0,1,2,2]].forEach(l=>expect({[l]:p(l)}).toEqual({[l]:{w:30,reps:7,frena:true,menos:true,why:"Llegaste al límite con 8: hoy 30 kg × 7 y deja una o dos sin hacer"}}));
      expect(sug(app,PB,GE)).toEqual({w:30,reps:7,why:tt(app,PB,GE).why});
      /* las demas series, mas cortas por el cansancio: manda la primera */
      expect(kr(va(app,PB,GE,[ses(2,GE,30,[9,8,8,7],[2,1,1,0])]))).toEqual([30,9]);
      /* el minimo no se baja, y por debajo de el se pide el minimo otra vez, como siempre: a la segunda, HU-14 */
      expect(kr(va(app,PB,GE,[ses(2,GE,30,6,[0,0,0,0])]))).toEqual([30,6]);
      expect(va(app,PB,GE,[ses(2,GE,30,5,[0,0,0,0])])).toEqual({w:30,reps:6,why:"La vez pasada 5: hoy 6 con el mismo peso"});
      expect(va(app,PB,GE,[ses(5,GE,30,5,[0,0,0,0]),ses(2,GE,30,5,[0,0,0,0])]).fallos).toBe(true);});
    /* v58: 24 kg × 9, 9, 9 y 14 al maximo se leia «Llegaste al límite: repite 9», para siempre. A 9 le sobraban cinco */
    test("lo que una serie hizo de más sobre la primera también le sobraba: la última al máximo no deja clavado",app=>{
      const p=(r,l,id,k)=>va(app,id||PB,k||GE,[ses(2,k||GE,30,r,l)]);
      [[[8,8,8,14],[2,2,2,0]],[[8,8,8,14],[null,null,null,0]],[[8,8,8,9],[2,2,2,0]],[[8,8,8,10],[1,1,1,0]],[[8,8,10,8],[2,2,0,2]],[[8,10,8,8],[0,2,1,0]]].forEach(([r,l])=>expect({[r+" @ "+l]:p(r,l)}).toEqual({[r+" @ "+l]:PASA(8)}));
      expect(kr(va(app,EC,GP,[ses(2,GP,35,9,[1,1,0]),ses(1,GP,35,[9,9,14],[1,1,0])]))).toEqual([35,10]);
      /* una mas en una serie del medio, al limite: a la primera le quedaba una */
      expect(p([8,9,8,8],[2,0,2,2]).why).toBe("Solo te quedaba una más: repite 30 kg × 8 hasta que te sobren dos");
      /* y lo de siempre: con menos o las mismas que la primera, el limite es el limite */
      expect(p([8,8,8,8],[2,2,2,0]).frena).toBe(true);expect(p([8,8,7,6],[2,1,1,0]).frena).toBe(true);
      /* otro peso no cuenta: el 14 fue con menos kilos */
      const otro=ses(2,GE,30,[8,8,8,14],[2,2,0,0]);otro.sets[3].w=20;expect(va(app,PB,GE,[otro]).frena).toBe(true);
      /* siguiendo la app, con la ultima siempre al maximo y la fuerza quieta en 14: sube, no se queda */
      const L=[];let t={w:30,reps:8};for(let i=0;i<4;i++){L.forEach((x,j)=>{const d=F.fecha(3*(4-j));x.date=d;x.t=Date.parse(d+"T18:00:00");});L.push(ses(0,GE,t.w,[t.reps,t.reps,t.reps,14],[2,2,2,0]));t=va(app,PB,GE,L);}
      expect(t.w).toBeGreaterThan(30);});
    test("en un aislamiento la última serie puede ir al límite, que es lo que dice su consejo; las demás, no",app=>{
      expect(app.w.esAislado(EC)).toBe(true);expect(app.w.esAislado(EL)).toBe(true);expect(app.w.esAislado(PB)).toBe(false);expect(app.w.esAislado("remo_maquina")).toBe(false);
      expect(app.ev("EX."+EC).coach).toContain("la última serie al fallo técnico");
      const p=l=>va(app,EC,GP,[ses(2,GP,35,9,l)]);
      expect(kr(p([2,2,0]))).toEqual([35,10]);expect(p([2,2,0]).frena).toBeFalsy();
      expect(kr(p([2,1,0]))).toEqual([35,9]);expect(p([2,1,0]).frena).toBe(true);
      expect(kr(p([0,0,0]))).toEqual([35,8]);
      /* el mismo 0 en la ultima de un basico si frena */
      expect(va(app,PB,GE,[ses(2,GE,30,8,[2,2,2,0])]).frena).toBe(true);});
    test("una sola más dos veces seguidas en lo mismo: se prueba con otra, para no quedarse ahí quien siempre anota 1; con 0, no",app=>{
      const uno=[1,1,1,1],cero=[2,2,2,0];
      expect(va(app,PB,GE,[ses(5,GE,30,8,uno),ses(2,GE,30,8,uno)])).toEqual(PASA(8));
      expect(kr(va(app,PB,GE,[ses(5,GE,30,8,cero),ses(2,GE,30,8,cero)]))).toEqual([30,8]);
      expect(va(app,PB,GE,[ses(5,GE,30,8,cero),ses(2,GE,30,8,uno)]).frena).toBe(true);
      expect(va(app,PB,GE,[ses(5,GE,30,7,uno),ses(2,GE,30,8,uno)]).frena).toBe(true);
      expect(va(app,PB,GE,[ses(5,GE,27.5,8,uno),ses(2,GE,30,8,uno)]).frena).toBe(true);
      /* ni si alguna llego a 0, aunque ese no frene: la ultima de un aislamiento */
      expect(va(app,EC,GP,[ses(5,GP,35,9,[1,1,0]),ses(2,GP,35,9,[1,1,0])]).frena).toBe(true);expect(kr(va(app,EC,GP,[ses(5,GP,35,9,[1,1,1]),ses(2,GP,35,9,[1,1,1])]))).toEqual([35,10]);
      /* siguiendola, avanza: 6, 6, 7, 7, 8, 8 */
      const L=[],hizo=[];let r=6;for(let i=0;i<6;i++){L.forEach(x=>{const d=F.fecha(3*(6-L.indexOf(x)));x.date=d;x.t=Date.parse(d+"T18:00:00");});L.push(ses(0,GE,30,r,uno));hizo.push(r);r=va(app,PB,GE,L).reps;}
      expect(hizo).toEqual([6,6,7,7,8,8]);});
    test("llenar el rango sigue subiendo de peso; lo que no hace al límite es estirarlo",app=>{
      expect(va(app,PB,GE,[ses(2,GE,30,10,[0,0,0,0])]).w).toBe(32.5);expect(va(app,PB,GE,[ses(2,GE,30,10,[2,1,1,0])]).w).toBe(32.5);
      const n=app.w.dose(GE,EL).sets,l=x=>Array(n).fill(x);
      expect(kr(va(app,EL,GE,[ses(2,GE,8,20,l(0))]))).toEqual([9,12]);
      expect(kr(va(app,EL,GE,[ses(2,GE,8,20,l(1))]))).toEqual([8,20]);expect(kr(va(app,EL,GE,[ses(2,GE,8,20,l(2))]))).toEqual([8,22]);
      /* las repeticiones de la rutina ponen el minimo del que no se baja */
      const doce=o=>{const s=ses(2,GE,30,o,[0,0,0,0]);s.reps=12;return kr(va(app,PB,GE,[s],{x:{rp_doses:{[GE]:{[PB]:{reps:12}}}}}));};
      expect(doce(13)).toEqual([30,12]);expect(doce(12)).toEqual([30,12]);});
    test("van antes la primera vez, la molestia, el parón, la descarga y los dos fallos; y los primeros entrenos siguen buscando el peso",app=>{
      const L=[ses(2,GE,40,8,[0,0,0,0])],q=(o,l)=>{const t=va(app,PB,GE,l||L,o);return [t.frena||false].concat(kr(t));};
      expect(q({x:{rp_pain:{[PB]:[F.fecha(2)]}}})).toEqual([false,40,8]);expect(tt(app,PB,GE).dolor).toBe(true);
      expect(q({},[ses(30,GE,40,8,[0,0,0,0])])).toEqual([false,35,6]);
      expect(q({x:{rp_deload:{from:F.fecha(0),to:F.fecha(-6),hist:[]}}})).toEqual([false,35,6]);
      expect(q({},[ses(5,GE,40,5,[0,0,0,0]),ses(2,GE,40,5,[0,0,0,0])])).toEqual([false,37.5,7]);
      /* molestia de hoy: se queda en lo que pedia el freno */
      expect(kr(va(app,PB,GE,L,{x:{rp_pain:{[PB]:[F.fecha(0)]}}}))).toEqual([40,7]);
      /* HU-112: fue subiendo y la mas pesada no salio: se queda en la que si, que iba sobrada */
      const sube=reg(2,GE,[[12,8],[14,6],[16,6]]);sube.sets.forEach((s,i)=>{s.rir=[3,3,0][i];});expect(kr(va(app,PB,GE,[sube]))).toEqual([14,8]);
      /* y si en esa ya iba justa, el peso si y la rep de mas no */
      const justa=reg(2,GE,[[12,8],[14,6],[14,6],[14,6]]);justa.sets.forEach((s,i)=>{s.rir=[3,1,1,1][i];});
      expect(va(app,PB,GE,[justa])).toEqual({w:14,reps:6,frena:true,why:"Solo te quedaba una más: repite 14 kg × 6 hasta que te sobren dos"});});
    test("sin carga habla de repeticiones, y en el techo la banda más dura se sigue ofreciendo",app=>{
      expect(va(app,FP,FA,[ses(2,FA,0,10,[1,0])])).toEqual({w:0,reps:10,frena:true,why:"Llegaste al límite: repite 10 repeticiones y deja una o dos sin hacer"});
      const t=va(app,RB,FB,[ses(9,FB,0,12,[1,1]),ses(2,FB,0,12,[2,0])]);
      expect([t.reps,t.banda,t.why]).toEqual([12,true,"Usa una banda más dura, o repite 12 repeticiones y deja una o dos sin hacer"]);});
    test("sin anotar la reserva, y en salud, nada cambia: 3.000 historiales al azar igual que con la regla apagada",app=>{
      let a=20261116;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},el=l=>l[Math.floor(rnd()*l.length)],
        R=app.ev("REGLAS"),casos=[[PB,GE],[EL,GE],[EC,GP],[FP,FA],[RB,FB],["prensa_inclinada",GP]];let n=0,otras=0;
      try{for(let i=0;i<3000;i++){const [id,k]=el(casos),rg=app.w.repRange(id),sin=i%2===0,goal=sin?"masa":"salud",m=1+Math.floor(rnd()*3),w=EL===id?el([4,8]):FP===id||RB===id?0:el([12,30,80]),l=[];
          for(let j=m;j>0;j--)l.push(ses(j*4-1,k,w,rg[0]-1+Math.floor(rnd()*7),Array.from({length:4},()=>sin||rnd()<.3?null:Math.floor(rnd()*4))));
          const ahora=va(app,id,k,l,{goal:goal});R.masa.frenoSerie=false;R.salud.frenoSerie=false;const antes=tt(app,id,k);R.masa.frenoSerie=true;delete R.salud.frenoSerie;
          if(JSON.stringify(ahora)!==JSON.stringify(antes))otras++;n++;}
      }finally{R.masa.frenoSerie=true;delete R.salud.frenoSerie;}
      expect([n,otras]).toEqual([3000,0]);
      expect(app.w.reglaObjetivo("salud").frenoSerie).toBeFalsy();});
  });

  /* ---------- HU-79: ejercicios sin carga ----------
     Sin carga (load:false) la progresion va por las reps de la primera serie:
     dentro del rango +1; con el rango lleno +1 hasta tope+2, como la doble
     progresion de HU-07; y en tope+2 o mas se mantienen esas reps y el porque
     propone hacerlo mas dificil (mas lento o la variante mas exigente de su
     indicacion). Nunca baja las reps sin un motivo con su propia regla, y el
     porque nunca habla de peso. Antes la meta se quedaba en el tope «con el
     mismo peso» para siempre. Fechas relativas (F.fecha): no depende del dia */
  escenario("Lógica · ejercicios sin carga (HU-79)",F.vacio,()=>{
    const FP="flexiones_pared",FA="salud_fuerza_a",RI="remo_invertido",GT="gym_tiron",SA="sentadilla_aire",GP="gym_pierna",
      FI="flexiones_inclinadas",GE="gym_empuje",CO="colgado_escapular",CE="cuello_extension_manual",CL="cuello_lateral_manual",CR="cuello_rostro",
      PESO=/peso|kg|pesad/i,
      con=(goal,logs,extra)=>Object.assign({rp_prefs:goal?{goal:goal}:{},rp_logs:logs},extra||{}),
      /* un registro con reserva por serie: series = [[w,reps,rir?]] (rir null: sin anotar) */
      regR=(n,k,series)=>{const r=reg(n,k,series);r.sets.forEach((s,i)=>{if(series[i][2]!=null)s.rir=series[i][2];});return r;},
      mas=(r1,r,sobra)=>({w:0,reps:r,why:"La vez pasada "+r1+(sobra?" con reserva 3+":"")+": hoy "+r}),
      /* en salud el techo tambien se dice como logro y se marca mantiene */
      dificil=(r,salud)=>({w:0,reps:r,masDificil:true,mantiene:salud?true:undefined,why:"Ya haces "+r+": "+(salud
        ?"mantenerlo es un logro. Para más, hazlo más lento o más exigente"
        :"hazlo más difícil, más lento o con la variante más exigente")}),
      completa=(r,n)=>({w:0,reps:r,mantiene:true,why:"Ya haces "+r+": hoy completa las "+n+" series antes de ir a más"}),
      logro=r=>({w:0,reps:r,mantiene:true,why:"Rango completo con "+r+" repeticiones: mantenerlo es un logro, repítelo"}),
      /* los que se quedan en el tope: los calentamientos y lo que su indicacion
         pide no subir de repeticiones (EX sinPasarTope) */
      calent=r=>({w:0,reps:r,mantiene:true,why:"Ya haces "+r+": es calentamiento, mantenlas sin buscar cansancio"}),
      indic=r=>({w:0,reps:r,mantiene:true,why:"Ya haces "+r+": mantén esas repeticiones y sigue la indicación"}),
      completaYa=(r,n)=>({w:0,reps:r,mantiene:true,why:"Ya haces "+r+": hoy completa las "+n+" series"}),
      /* HU-40: las flexiones en la pared declaran su variante mas dificil: con dos
         sesiones llenas el porque la nombra. En masa las reps siguen igual que en
         HU-79 (+1 hasta tope+2); en salud se quedan en las que ya hace */
      variante=(r,hoy)=>Object.assign({w:0,reps:hoy||r,alt:"flexiones"},hoy?{}:{masDificil:true},{why:"Ya dominas este: prueba Flexiones de pecho"+(hoy?", o hoy "+hoy:"")}),
      varianteSalud=r=>({w:0,reps:r,alt:"flexiones",mantiene:true,masDificil:true,why:"Ya dominas este: prueba Flexiones de pecho, o repítelo: mantenerlo es un logro"}),
      /* sigue la app sesion a sesion, una por semana: hace lo que propone y
         devuelve cada propuesta. La primera sesion, con r0 reps; la ultima
         siempre de hace 2 dias (sin paron) */
      siguiendo=(app,goal,id,k,r0,veces_)=>{const n=app.w.dose(k,id).sets,hechas=[],out=[];let r=r0;
        for(let i=0;i<veces_;i++){hechas.push(r);
          limpio(app,con(goal,{[id]:hechas.map((x,j)=>reg(2+7*(hechas.length-1-j),k,veces(n,0,x)))}));
          const t=tt(app,id,k);expect(sug(app,id,k)).toEqual({w:0,reps:t.reps,why:t.why});out.push(t);r=t.reps;}
        return out;};
    test("criterio 2 (masa): +1 dentro del rango y con el rango lleno hasta tope+2; en tope+2 se mantiene y propone hacerlo mas dificil",app=>{
      expect(app.w.repRange(FP)).toEqual([8,12]);
      expect(app.ev("EX")[FP].load).toBe(false);
      /* siguiendo la app: 10, 11, 12, 13 y 14, y en 14 se queda (nunca vuelve a 12) */
      expect(siguiendo(app,"masa",FP,FA,10,6)).toEqual([mas(10,11),mas(11,12),mas(12,13),variante(13,14),variante(14),variante(14)]);
      /* sin objetivo guardado (v35/v36) es masa */
      expect(siguiendo(app,null,FP,FA,12,3)).toEqual([mas(12,13),variante(13,14),variante(14)]);
      /* por encima de tope+2 tambien se mantiene lo hecho: 16 se queda en 16 */
      const n=app.w.dose(FA,FP).sets;
      [16,20].forEach(r=>{limpio(app,con("masa",{[FP]:[reg(2,FA,veces(n,0,r))]}));
        expect(tt(app,FP,FA)).toEqual(dificil(r));});
      /* el techo es de la primera serie: una ultima serie mas corta no baja la propuesta */
      limpio(app,con("masa",{[FP]:[reg(2,FA,[[0,14],[0,11]])]}));
      expect(tt(app,FP,FA)).toEqual(dificil(14));
      limpio(app,con("masa",{[FP]:[reg(2,FA,[[0,12],[0,9]])]}));
      expect(tt(app,FP,FA)).toEqual(mas(12,13));
      /* con reserva 3+ en la primera: +2 dentro del rango, sin pasar del tope (HU-13);
         en el tope o por encima, +1 como siempre, sin hablar de la reserva */
      const r3=r=>[regR(2,FA,[[0,r,3],[0,r]])];
      limpio(app,con("masa",{[FP]:r3(9)}));expect(tt(app,FP,FA)).toEqual(mas(9,11,true));
      limpio(app,con("masa",{[FP]:r3(11)}));expect(tt(app,FP,FA)).toEqual(mas(11,12,true));
      limpio(app,con("masa",{[FP]:r3(12)}));expect(tt(app,FP,FA)).toEqual(mas(12,13));
      limpio(app,con("masa",{[FP]:r3(13)}));expect(tt(app,FP,FA)).toEqual(mas(13,14));
      limpio(app,con("masa",{[FP]:r3(14)}));expect(tt(app,FP,FA)).toEqual(dificil(14));
      /* por debajo del minimo, una sola sesion (no son dos fallos): el minimo
         del rango, no una mas; tambien con reserva 3+ y en salud */
      limpio(app,con("masa",{[FP]:[reg(2,FA,veces(n,0,3))]}));
      expect(tt(app,FP,FA)).toEqual(mas(3,8));
      expect(sug(app,FP,FA)).toEqual({w:0,reps:8,why:"La vez pasada 3: hoy 8"});
      limpio(app,con("masa",{[FP]:r3(3)}));expect(tt(app,FP,FA)).toEqual(mas(3,8,true));
      limpio(app,con("salud",{[FP]:[reg(2,FA,veces(n,0,6))]}));expect(tt(app,FP,FA)).toEqual(mas(6,8));
      limpio(app,con("masa",{[FP]:[reg(2,FA,veces(n,0,7))]}));expect(tt(app,FP,FA)).toEqual(mas(7,8));
      /* otro rango ([6,10]) y otra rutina: el techo es 12. El unico sin carga
         con el rango [12,20] es la sentadilla al aire, un calentamiento, que
         se queda en el tope (su prueba, abajo) */
      expect(app.w.repRange(CL)).toEqual([6,10]);
      expect(siguiendo(app,"masa",CL,CR,9,5)).toEqual([mas(9,10),mas(10,11),mas(11,12),dificil(12),dificil(12)]);});
    test("criterio 2 (salud): la primera vez en el tope se mantiene (HU-16) y a la segunda es el techo, sin pedir una mas (HU-40); si llega de golpe a tope+2, el logro que propone hacerlo mas dificil",app=>{
      expect(siguiendo(app,"salud",FP,FA,11,5)).toEqual([mas(11,12),logro(12),varianteSalud(12),varianteSalud(12),varianteSalud(12)]);
      /* de golpe en tope+2 o por encima, la primera sesion llena ya es el techo:
         no se queda en la regla del objetivo (su «repítelo» no propone hacerlo
         mas dificil). Tras 2x10 una de 2x14 o 2x16, y la primera sesion de un
         ejercicio nuevo (2x15 el primer dia); a la siguiente, igual. En tope+1,
         la regla del objetivo de siempre. Las reps nunca bajan de lo hecho */
      const n=app.w.dose(FA,FP).sets;
      [14,16].forEach(r=>{limpio(app,con("salud",{[FP]:[reg(9,FA,veces(n,0,10)),reg(2,FA,veces(n,0,r))]}));
        expect(tt(app,FP,FA)).toEqual(dificil(r,true));});
      limpio(app,con("salud",{[FP]:[reg(2,FA,veces(n,0,15))]}));
      expect(tt(app,FP,FA)).toEqual(dificil(15,true));
      expect(sug(app,FP,FA)).toEqual({w:0,reps:15,why:dificil(15,true).why});
      limpio(app,con("salud",{[FP]:[reg(9,FA,veces(n,0,16)),reg(2,FA,veces(n,0,16))]}));
      expect(tt(app,FP,FA)).toEqual(varianteSalud(16));
      limpio(app,con("salud",{[FP]:[reg(9,FA,veces(n,0,10)),reg(2,FA,veces(n,0,13))]}));
      expect(tt(app,FP,FA)).toEqual(logro(13));
      /* en masa ya era asi (la regla del objetivo sale a la primera) */
      limpio(app,con("masa",{[FP]:[reg(2,FA,veces(n,0,15))]}));
      expect(tt(app,FP,FA)).toEqual(dificil(15));});
    test("criterio 2: en el tope con series de menos, repite las reps y pide completarlas; ni mas dificil ni la regla del objetivo",app=>{
      expect(app.w.dose(FA,FP).sets).toBe(2);
      expect(app.w.dose(GT,RI).sets).toBe(3);
      /* salud, 1 de 2 series de 12: no es la regla del objetivo (exige la sesion completa) */
      limpio(app,con("salud",{[FP]:[reg(2,FA,[[0,12]])]}));
      expect(tt(app,FP,FA)).toEqual(completa(12,2));
      /* masa, 1 de 3 series de 14: sin masDificil */
      limpio(app,con("masa",{[RI]:[reg(2,GT,[[0,14]])]}));
      const t=tt(app,RI,GT);expect(t).toEqual(completa(14,3));expect(t.masDificil).toBeFalsy();
      limpio(app,con("masa",{[RI]:[reg(2,GT,[[0,12],[0,12]])]}));
      expect(tt(app,RI,GT)).toEqual(completa(12,3));
      /* completas: la regla de siempre */
      limpio(app,con("masa",{[RI]:[reg(2,GT,veces(3,0,12))]}));
      expect(tt(app,RI,GT)).toEqual(mas(12,13));
      /* por debajo del tope, series de menos no frenan la rep de mas */
      limpio(app,con("masa",{[FP]:[reg(2,FA,[[0,10]])]}));
      expect(tt(app,FP,FA)).toEqual(mas(10,11));
      /* y la sesion a medias tampoco cuenta como llena para salud: 12 completa y luego 1 serie de 13 */
      limpio(app,con("salud",{[FP]:[reg(9,FA,veces(2,0,12)),reg(2,FA,[[0,13]])]}));
      expect(tt(app,FP,FA)).toEqual(completa(13,2));});
    /* la indicacion de cada ejercicio se ve en la misma pantalla que el porque
       y no se contradicen. Los calentamientos sin carga («No busques fallar»,
       «Busca rango, no cansancio») y lo que pide no subir repeticiones («Sube la
       presión de las manos, no las repeticiones», marcado sinPasarTope en EX)
       no pasan del tope ni reciben «mas dificil»: como en v36, sin peso */
    test("indicacion: los calentamientos sin carga y lo que pide no subir repeticiones se quedan en el tope, sin «mas dificil»",app=>{
      const EX=app.ev("EX"),W=app.w.warmIds(),ses=(id,k,d,r)=>reg(d,k,veces(app.w.dose(k,id).sets,0,r));
      /* los tres calentamientos sin carga del gimnasio (las listas warm de sus
         rutinas, las mismas que dejan fuera stalled y overloadIndex) y la
         extension de cuello, marcada en EX */
      expect([FI,SA,CO].map(id=>!!W[id]&&EX[id].load===false&&!EX[id].sinPasarTope)).toEqual([true,true,true]);
      expect([!W[CE],EX[CE].load,EX[CE].sinPasarTope]).toEqual([true,false,true]);
      expect([FI,SA,CO,CE].map(id=>app.w.repRange(id))).toEqual([[8,12],[12,20],[6,10],[8,12]]);
      /* siguiendo la app: +1 hasta el tope y ahi se queda, en masa, sin
         objetivo y en salud (la primera llena, con la regla del objetivo) */
      expect(siguiendo(app,"masa",FI,GE,10,5)).toEqual([mas(10,11),mas(11,12),calent(12),calent(12),calent(12)]);
      expect(siguiendo(app,"masa",SA,GP,19,3)).toEqual([mas(19,20),calent(20),calent(20)]);
      expect(siguiendo(app,"masa",CO,GT,9,3)).toEqual([mas(9,10),calent(10),calent(10)]);
      expect(siguiendo(app,"masa",CE,CR,10,4)).toEqual([mas(10,11),mas(11,12),indic(12),indic(12)]);
      expect(siguiendo(app,null,CE,CR,12,2)).toEqual([indic(12),indic(12)]);
      expect(siguiendo(app,"salud",FI,GE,11,4)).toEqual([mas(11,12),logro(12),calent(12),calent(12)]);
      expect(siguiendo(app,"salud",CE,CR,11,4)).toEqual([mas(11,12),logro(12),indic(12),indic(12)]);
      /* mas del tope hecho por su cuenta: se mantiene lo hecho (nunca baja sin
         motivo, criterio 1) y no sube; una sesion o dos, masa y salud. En salud
         la primera llena en el tope o tope+1 sigue con la regla del objetivo */
      [[FI,GE,13],[FI,GE,14],[FI,GE,20],[SA,GP,22],[CO,GT,12],[CE,CR,14]].forEach(([id,k,r])=>["masa","salud"].forEach(g=>{
        [[ses(id,k,2,r)],[ses(id,k,9,r),ses(id,k,2,r)]].forEach(logs=>{limpio(app,con(g,{[id]:logs}));
          const c=g+" "+id+" "+r+" x"+logs.length;
          expect({[c]:tt(app,id,k)}).toEqual({[c]:g==="salud"&&logs.length===1&&r<app.w.repRange(id)[1]+2?logro(r):id===CE?indic(r):calent(r)});});}));
      /* con reserva 3+ dentro del rango, +2 sin pasar del tope, como todos */
      limpio(app,con("masa",{[FI]:[regR(2,GE,[[0,9,3]])]}));expect(tt(app,FI,GE)).toEqual(mas(9,11,true));
      limpio(app,con("masa",{[FI]:[regR(2,GE,[[0,11,3]])]}));expect(tt(app,FI,GE)).toEqual(mas(11,12,true));
      limpio(app,con("masa",{[FI]:[regR(2,GE,[[0,12,3]])]}));expect(tt(app,FI,GE)).toEqual(calent(12));
      /* series de menos en el tope: completarlas, sin «antes de ir a más» */
      expect(app.w.dose(CR,CE).sets).toBe(2);
      limpio(app,con("masa",{[CE]:[reg(2,CR,[[0,12]])]}));expect(tt(app,CE,CR)).toEqual(completaYa(12,2));
      limpio(app,con("salud",{[CE]:[reg(2,CR,[[0,14]])]}));expect(tt(app,CE,CR)).toEqual(completaYa(14,2));
      /* y suggestLoad dice lo mismo */
      limpio(app,con("masa",{[SA]:[ses(SA,GP,2,20)]}));
      expect(sug(app,SA,GP)).toEqual({w:0,reps:20,why:calent(20).why});});
    test("indicacion: ningun porque sin carga contradice la indicacion de su ejercicio (barrido de todos los load:false de las rutinas)",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),W=app.w.warmIds(),porId={};
      Object.keys(R).forEach(k=>{const r=R[k],ids=[].concat(r.list||[],r.warm||[],r.secondary||[],r.extras||[]);
        Object.keys(r.swaps||{}).forEach(o=>{ids.push(o);ids.push.apply(ids,r.swaps[o]);});
        ids.forEach(id=>{if(EX[id]&&EX[id].load===false)(porId[id]=porId[id]||[]).indexOf(k)<0&&porId[id].push(k);});});
      /* el porque solo se ve en los de repeticiones (mewing, de mantener, va
         con temporizador y no lo muestra) */
      const ids=Object.keys(porId).filter(id=>EX[id].type==="reps"||EX[id].type==="reps_side"),
        fijo=id=>!!W[id]||!!EX[id].sinPasarTope;
      expect(ids.length).toBeGreaterThan(15);
      /* se quedan en el tope los tres calentamientos y la extension de cuello */
      expect(ids.filter(fijo).sort()).toEqual([CO,CE,FI,SA].sort());
      /* una indicacion que pide no subir repeticiones o no cansarse tiene que
         estar marcada: la app no lee el texto, lo vigila esta prueba. Las
         flexiones dicen «Calentamiento suave, sin llegar al fallo. Si sustituye
         al press: 4 series duras con pies elevados» y solo salen como cambio de
         un principal (press, flexiones en la pared): ahi manda lo segundo */
      const PIDE=/no las repeticiones|no busques fallar|no cansancio|^calentamiento:|sin llegar al fallo/i;
      expect(ids.filter(id=>PIDE.test(EX[id].coach||"")&&!fijo(id))).toEqual(["flexiones"]);
      expect(Object.keys(R).filter(k=>[].concat(R[k].list||[],R[k].warm||[],R[k].secondary||[],R[k].extras||[]).indexOf("flexiones")>=0)).toEqual([]);
      /* reps de 1 a tope+6, masa y salud: una sesion, dos, con reserva 3+ y a medias */
      const MAS=/más difícil|más exigente|más lento|ir a más/i,malos=[],techo={};let n=0;
      ids.forEach(id=>porId[id].forEach(k=>{const t_=app.w.repRange(id)[1],ns=app.w.dose(k,id).sets||1,
          c=(d,r,rir)=>regR(d,k,Array.from({length:ns},(x,i)=>[0,r,i===0?rir:null]));
        for(let r=1;r<=t_+6;r++)["masa","salud"].forEach(g=>[
            ["una",[c(2,r)]],["dos",[c(9,r),c(2,r)]],["reserva 3+",[c(2,r,3)]],["a medias",[regR(2,k,[[0,r]])]]].forEach(([nombre,logs])=>{
          limpio(app,con(g,{[id]:logs}));const t=tt(app,id,k),s=sug(app,id,k);n++;
          const caso=k+" "+id+" "+g+" "+nombre+" "+r+" → "+JSON.stringify(t);
          if(s.reps!==t.reps||s.why!==t.why)malos.push("suggestLoad distinto: "+caso);
          if(PESO.test(t.why))malos.push("habla de peso: "+caso);
          if(t.reps<r)malos.push("baja: "+caso);
          if(fijo(id)){if(t.masDificil||MAS.test(t.why)||t.reps>Math.max(t_,r))malos.push("contradice su indicacion: "+caso);}
          /* los demas, con la sesion entera en tope+2 o mas, el techo: en
             masa y en salud, tambien la primera vez que llegan */
          else if(nombre!=="a medias"&&r>=t_+2&&!t.masDificil)malos.push("sin el techo: "+caso);
          if(t.masDificil)techo[id]=1;}));}));
      expect(malos.slice(0,10)).toEqual([]);
      expect(n).toBeGreaterThan(1500);
      /* llegan al techo todos menos los que se quedan en el tope */
      expect(ids.filter(id=>!techo[id]).sort()).toEqual([CO,CE,FI,SA].sort());});
    test("criterio 1: nunca menos reps que la ultima vez salvo tras un paron (barrido de reps 1-25, masa y salud, cada rama)",app=>{
      /* lo que baja las reps tiene su propia regla: solo el paron (vuelve al
         minimo del rango). Molestia, reserva 0-1 en salud y la regla del
         objetivo repiten las de la ultima vez; dos sesiones por debajo del
         minimo piden el minimo, que es mas */
      const casos=[[FP,FA],[RI,GT],[SA,GP],[CL,CR],[CE,CR],[FI,GE]],
        /* [nombre, sesiones, dias con molestia] */
        sit=(r,n,k)=>{const ses=(d,reps,rir)=>regR(d,k,Array.from({length:n},(x,i)=>[0,reps,i===0?rir:null])),pain=(...d)=>d;
          return [
            ["una completa",[ses(2,r)]],
            ["una a medias",[regR(2,k,[[0,r]])]],
            ["series que bajan",[regR(2,k,Array.from({length:n},(x,i)=>[0,Math.max(1,r-2*i)]))]],
            ["dos iguales",[ses(9,r),ses(2,r)]],
            ["antes una menos",[ses(9,Math.max(1,r-1)),ses(2,r)]],
            ["antes tres mas",[ses(9,r+3),ses(2,r)]],
            ["antes a medias",[regR(9,k,[[0,r]]),ses(2,r)]],
            ["reserva 0",[ses(2,r,0)]],["reserva 1",[ses(2,r,1)]],["reserva 2",[ses(2,r,2)]],["reserva 3+",[ses(2,r,3)]],
            ["reserva 1 dos veces",[ses(9,r,1),ses(2,r,1)]],
            ["reps como texto",[{date:F.fecha(2),k:k,t:1,sets:Array.from({length:n},()=>({w:"0",reps:String(r)}))}]],
            ["sin peso guardado",[{date:F.fecha(2),k:k,t:1,sets:Array.from({length:n},()=>({reps:r}))}]],
            ["molestia",[ses(2,r)],pain(2)],
            ["molestia repetida",[ses(9,r),ses(2,r)],pain(9,2)],
            ["molestia en la penultima",[ses(9,r),ses(2,r)],pain(9)],
            ["paron",[ses(30,r)]],["paron largo",[ses(50,r)]],
            ["molestia y paron",[ses(30,r)],pain(30)],
            ["un visto despues de un paron",[ses(30,r),{date:F.fecha(2),sets:[],k:"otra",t:2,checked:true}]]];};
      const malos=[],vistos={},baja=[];let n=0;
      casos.forEach(([id,k])=>{const ns=app.w.dose(k,id).sets||1;
        for(let r=1;r<=25;r++)sit(r,ns,k).forEach(([nombre,logs,dolor])=>["masa","salud"].forEach(g=>{
          limpio(app,con(g,{[id]:logs},dolor?{rp_pain:{[id]:dolor.map(F.fecha)}}:null));const t=tt(app,id,k),s=sug(app,id,k);n++;
          const c=id+" "+g+" "+nombre+" "+r+" → "+JSON.stringify(t);
          if(!t||!(t.reps>=1)||Math.round(t.reps)!==t.reps||t.w!==0||s.reps!==t.reps||s.why!==t.why){malos.push("roto: "+c);return;}
          /* en masa, la primera serie al limite pide una menos, y solo una, sin bajar del minimo (HU-116) */
          const una=t.frena&&g==="masa"&&nombre==="reserva 0"&&t.reps===r-1&&t.reps>=app.w.repRange(id)[0];
          if(t.reps<r&&!t.vuelta&&!una)malos.push("baja sin motivo: "+c);
          if(PESO.test(t.why))malos.push("habla de peso: "+c);
          if(t.reps<r&&!una)baja.push(nombre);
          const marcas=["dolor","vuelta","fallos","mantiene","masDificil"].filter(f=>t[f]);
          (marcas.length?marcas:[t.reps>r?"mas":"igual"]).forEach(f=>{vistos[f]=(vistos[f]||0)+1;});}));});
      expect(malos.slice(0,10)).toEqual([]);
      expect(n).toBeGreaterThan(3000);
      /* el barrido pasa por cada rama, y lo que baja es siempre un paron */
      ["dolor","vuelta","fallos","mantiene","masDificil","mas"].forEach(f=>expect({[f]:vistos[f]>0}).toEqual({[f]:true}));
      expect(baja.length).toBeGreaterThan(0);
      expect(baja.filter(x=>x.indexOf("paron")<0)).toEqual([]);});
    test("criterio 3: el porque de un ejercicio sin carga nunca habla de peso (todas las rutinas, todas las ramas; con carga a 0 kg, las ramas nuevas)",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),W=app.w.warmIds(),malos=[],faltan=[],porId={};let n=0;
      Object.keys(R).forEach(k=>{const r=R[k],ids=[].concat(r.list||[],r.warm||[],r.secondary||[],r.extras||[]);
        Object.keys(r.swaps||{}).forEach(o=>{ids.push(o);ids.push.apply(ids,r.swaps[o]);});
        ids.forEach(id=>{if(EX[id]&&(EX[id].load===false||EX[id].load===true))(porId[id]=porId[id]||[]).indexOf(k)<0&&porId[id].push(k);});});
      /* cada situacion lleva a una rama; «nueva» marca las de este sprint, que
         tambien a 0 kg con carga hablan sin peso. Las de antes (primera vez,
         molestia, la progresion con carga) conservan su texto con carga. «fijo»:
         un calentamiento o lo marcado sinPasarTope, que se queda en el tope */
      const SIT=[
        {n:"primera vez",logs:()=>[],es:t=>t.nuevo},
        {n:"molestia",logs:(k,c,m)=>[c(2,m+1)],pain:[2],es:t=>t.dolor&&!t.vuelta},
        {n:"molestia repetida",logs:(k,c,m)=>[c(9,m+1),c(2,m+1)],pain:[9,2],es:t=>t.dolor&&/repetida/.test(t.why)},
        {n:"molestia y paron",nueva:true,logs:(k,c,m)=>[c(30,m+1)],pain:[30],es:t=>t.dolor&&t.vuelta},
        {n:"paron",nueva:true,logs:(k,c,m)=>[c(30,m+1)],es:t=>t.vuelta&&!t.dolor},
        {n:"paron largo",nueva:true,logs:(k,c,m)=>[c(50,m+1)],es:t=>t.vuelta},
        {n:"dos fallos",nueva:true,logs:(k,c,m)=>[c(9,m-1),c(2,m-1)],es:t=>t.fallos},
        {n:"dos fallos con molestia en la penultima",nueva:true,logs:(k,c,m)=>[c(9,m-1),c(2,m-1)],pain:[9],es:t=>t.dolor&&/dos entrenos/.test(t.why)},
        {n:"reserva 0",nueva:true,goal:"salud",logs:(k,c,m)=>[c(2,m+1,0)],es:t=>t.mantiene&&/reserva/.test(t.why)},
        {n:"reserva 1",nueva:true,goal:"salud",logs:(k,c,m)=>[c(2,m+1,1)],es:t=>t.mantiene&&/reserva/.test(t.why)},
        {n:"regla del objetivo",nueva:true,goal:"salud",logs:(k,c,m,t)=>[c(2,t)],es:t=>t.mantiene&&/logro/.test(t.why)},
        {n:"reserva 3+",nueva:true,logs:(k,c,m)=>[c(2,m,3)],es:t=>/reserva 3\+/.test(t.why)},
        {n:"una mas",logs:(k,c,m)=>[c(2,m)],es:(t,r)=>t.reps===r[0]+1},
        {n:"rango lleno",goal:"masa",logs:(k,c,m,t)=>[c(2,t)],es:(t,r,fijo)=>fijo?t.mantiene&&t.reps===r[1]:t.reps===r[1]+1},
        {n:"a medias en el tope",logs:(k,c,m,t,ses1)=>[ses1(2,t)],dos:true,es:t=>t.mantiene&&/completa/.test(t.why)},
        {n:"tope+2",logs:(k,c,m,t)=>[c(9,t+2),c(2,t+2)],es:(t,r,fijo)=>fijo?t.mantiene&&!t.masDificil&&t.reps===r[1]+2:t.masDificil},
        {n:"tope+2 en salud",goal:"salud",logs:(k,c,m,t)=>[c(9,t+2),c(2,t+2)],
          es:(t,r,fijo)=>fijo?t.mantiene&&!t.masDificil&&t.reps===r[1]+2:t.masDificil&&/logro|ya es el objetivo/.test(t.why)}];
      Object.keys(porId).forEach(id=>porId[id].forEach(k=>{const e=EX[id],rng=app.w.repRange(id),ns=app.w.dose(k,id).sets||1,fijo=!!W[id]||!!e.sinPasarTope;
        const c=(d,reps,rir)=>regR(d,k,Array.from({length:ns},(x,i)=>[0,reps,i===0?rir:null])),ses1=(d,reps)=>regR(d,k,[[0,reps]]);
        SIT.forEach(s=>{if(e.load===true&&!s.nueva)return;if(s.dos&&ns<2)return;
          (s.goal?[s.goal]:["masa","salud"]).forEach(g=>{
            limpio(app,con(g,{[id]:s.logs(k,c,rng[0],rng[1],ses1)},s.pain?{rp_pain:{[id]:s.pain.map(F.fecha)}}:null));
            const t=tt(app,id,k),q=app.w.suggestLoad(id,k),c0=k+" "+id+" "+g+" "+s.n;n++;
            if(!t||!s.es(t,rng,fijo))faltan.push(c0+" → "+JSON.stringify(t));
            else if(PESO.test(t.why)||PESO.test(q.why))malos.push(c0+" → "+t.why+" / "+q.why);});});}));
      expect(malos).toEqual([]);
      expect(faltan).toEqual([]);
      /* todos los ejercicios sin carga de las rutinas, y algunos con carga a 0 kg */
      const sinCarga=Object.keys(porId).filter(id=>EX[id].load===false);
      expect(sinCarga.length).toBeGreaterThan(15);
      expect(n).toBeGreaterThan(600);});
    test("criterio 3: molestia sin carga, «mismas repeticiones»; con carga, tambien a 0 kg, el texto de siempre",app=>{
      limpio(app,con("masa",{[FP]:[reg(2,FA,veces(2,0,10))]},{rp_pain:{[FP]:[F.fecha(2)]}}));
      expect(tt(app,FP,FA)).toEqual({w:0,reps:10,dolor:true,why:"La vez pasada anotaste molestia: mismas repeticiones y sin forzar"});
      limpio(app,con("masa",{sentadilla_silla:[reg(2,FA,veces(2,0,10))]},{rp_pain:{sentadilla_silla:[F.fecha(2)]}}));
      expect(tt(app,"sentadilla_silla",FA)).toEqual({w:0,reps:10,dolor:true,why:"La vez pasada anotaste molestia: mismo peso y sin forzar"});});
    test("criterio 4: suggestLoad con historial dice lo de todayTarget; su respaldo queda para lo que no declara carga, sin ramas muertas",app=>{
      const EX=app.ev("EX");
      [F.dueno,F.madre].forEach(fx=>{limpio(app,fx());const R=app.ev("ROUTINES");let n=0;
        Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{const e=EX[id]||{};if(!app.w.lastLog(id))return;
          const t=app.w.todayTarget(k,id),s=app.w.suggestLoad(id,k);
          if(e.load===true||e.load===false){n++;expect({[k+" "+id]:[s.reps,s.why]}).toEqual({[k+" "+id]:[t.reps,t.why]});}
          else expect({[k+" "+id]:t}).toEqual({[k+" "+id]:null});}));
        expect(n).toBeGreaterThan(10);});
      /* sin tipo de carga, el respaldo de siempre (no habla de peso) */
      limpio(app,{rp_logs:{wall_angels:[reg(2,"gym_empuje",veces(2,0,10))]}});
      expect(app.w.todayTarget("gym_empuje","wall_angels")).toBe(null);
      expect(sug(app,"wall_angels","gym_empuje")).toEqual({w:0,reps:11,why:"La vez pasada llegaste a 10: prueba con 11"});
      /* las dos ramas que nunca se alcanzaban (con carga responde antes todayTarget) ya no estan */
      const src=String(app.w.suggestLoad);
      ["Completaste las","toca subir","Mismo peso que la vez pasada"].forEach(x=>expect(src).not.toContain(x));});
    test("criterio 5: lo que HU-79 cambia en la referencia de v36 es solo de ejercicios sin carga",app=>{
      const EX=app.ev("EX");let n=0;
      Object.keys(CAMBIOS_HU79).forEach(j=>Object.keys(CAMBIOS_HU79[j]).forEach(c=>{const id=c.split(" ")[1];n++;
        expect({[c]:EX[id].load}).toEqual({[c]:false});
        /* HU-40 le suma que sigue a los que llevan dos sesiones llenas, con las mismas reps */
        const c40=CAMBIOS_HU40[j][c];
        if(c40)expect({[c]:c40.reps}).toEqual({[c]:CAMBIOS_HU79[j][c].reps});
        expect(CAMBIOS_OBJETIVOS[j][c]).toEqual(c40||CAMBIOS_HU79[j][c]);
        expect(CAMBIOS_HU79[j][c].why).not.toMatch(PESO);}));
      expect(n).toBeGreaterThan(0);
      /* y ninguno del gimnasio: dueno no cambia */
      expect(CAMBIOS_HU79.dueno).toBe(undefined);});
    test("criterio 6: datos de v36 (y reps guardadas como texto) no rompen nada, no escriben nada y no crean claves",app=>{
      const EX=app.ev("EX");
      [F.dueno,F.madre,()=>{const D=F.madre();delete D.rp_prefs.goal;return D;}].forEach(fx=>{const D=fx();
        /* las series sin carga como texto, como en una copia editada a mano */
        Object.keys(D.rp_logs||{}).forEach(id=>{if((EX[id]||{}).load===false)D.rp_logs[id].forEach(r=>(r.sets||[]).forEach(s=>{s.reps=String(s.reps);}));});
        limpio(app,D);expect(nuevas(app)).toEqual([]);
        const antes=app.foto(),R=app.ev("ROUTINES");let n=0;
        Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{if((EX[id]||{}).load!==false)return;
          const t=app.w.todayTarget(k,id),s=app.w.suggestLoad(id,k),ll=app.w.lastLog(id);n++;
          expect({[k+" "+id]:isFinite(t.w)&&t.w===0&&t.reps>=1&&Math.round(t.reps)===t.reps&&!!t.why&&!PESO.test(t.why)&&!PESO.test(s.why)}).toEqual({[k+" "+id]:true});
          if(ll)expect({[k+" "+id]:s.reps===t.reps&&(t.reps>=(Number(ll.sets[0].reps)||0)||!!t.vuelta)}).toEqual({[k+" "+id]:true});}));
        expect(n).toBeGreaterThan(5);
        expect(app.foto()).toEqual(antes);expect(nuevas(app)).toEqual([]);});});
    test("los porques nuevos sin carga: 80 caracteres o menos con el peor caso (22 reps, 10 series; techo, tope fijo y rango [12,20])",app=>{
      expect(app.w.repRange(SA)).toEqual([12,20]);
      /* 22 reps hechas: en las flexiones en la pared, el techo; en la sentadilla
         al aire (calentamiento) y la extension de cuello (sinPasarTope), el tope */
      const caso=(id,k,goal,logs,doses)=>{limpio(app,Object.assign(con(goal,{[id]:logs}),doses?{rp_doses:{[k]:{[id]:{sets:10}}}}:{}));return tt(app,id,k);},
        n=app.w.dose(FA,FP).sets,ns=app.w.dose(GP,SA).sets,nc=app.w.dose(CR,CE).sets;
      const todos=[
        [caso(FP,FA,"masa",[reg(2,FA,veces(n,0,22))]),dificil(22)],
        [caso(FP,FA,"salud",[reg(9,FA,veces(n,0,22)),reg(2,FA,veces(n,0,22))]),varianteSalud(22)],
        [caso(FP,FA,"salud",[reg(9,FA,veces(n,0,10)),reg(2,FA,veces(n,0,22))]),dificil(22,true)],
        [caso(FP,FA,"masa",[reg(2,FA,[[0,22]])],true),completa(22,10)],
        [caso(SA,GP,"masa",[reg(2,GP,veces(ns,0,19))]),mas(19,20)],
        [caso(SA,GP,"masa",[regR(2,GP,[[0,18,3]])]),mas(18,20,true)],
        [caso(SA,GP,"masa",[reg(2,GP,veces(ns,0,22))]),calent(22)],
        [caso(CE,CR,"salud",[reg(9,CR,veces(nc,0,22)),reg(2,CR,veces(nc,0,22))]),indic(22)],
        [caso(CE,CR,"masa",[reg(2,CR,[[0,22]])],true),completaYa(22,10)]];
      todos.forEach(([t,esperado])=>{expect(t).toEqual(esperado);expect({[t.why]:t.why.length<=80}).toEqual({[t.why]:true});});
      limpio(app,con("masa",{[FP]:[reg(2,FA,veces(n,0,22))]},{rp_pain:{[FP]:[F.fecha(2)]}}));
      const m=tt(app,FP,FA);expect(m.dolor).toBe(true);expect(m.why.length<=80).toBe(true);});
  });

  /* ---------- HU-40: que sigue cuando ya no se puede subir mas ----------
     Dos sesiones con TODAS las series en el tope y nada mas pesado que coger: la
     variante mas dificil que declara la rutina (harder), una banda mas dura o, sin
     mas escalones, mantener (salud) o una serie mas (masa) */
  escenario("Lógica · el techo: qué sigue cuando no se puede subir más (HU-40)",F.vacio,()=>{
    const FP="flexiones_pared",FA="salud_fuerza_a",FB="salud_fuerza_b",RB="remo_banda",SS="sentadilla_silla",RI="remo_invertido",GT="gym_tiron",
      TECHO="Estás en tu techo con este material: mantenerlo ya es el objetivo",
      /* dos sesiones, hace 9 y 2 dias: a y b, las reps de cada serie */
      dos=(k,a,b,w)=>[reg(9,k,a.map(r=>[w||0,r])),reg(2,k,b.map(r=>[w||0,r]))],
      ver=(app,goal,id,k,logs,extra)=>{const x=Object.assign({},extra||{}),pr=Object.assign({goal:goal},x.rp_prefs||{});
        limpio(app,Object.assign({},x,{rp_prefs:pr,rp_logs:{[id]:logs}}));return tt(app,id,k);},
      paso=t=>({alt:t.alt||null,banda:!!t.banda,serie:!!t.serie}),nada={alt:null,banda:false,serie:false};
    test("criterio 1: todas las series en el tope en las dos últimas sesiones activa el techo; con una sola, o con una serie por debajo, no",app=>{
      expect(app.w.repRange(FP)).toEqual([8,12]);expect(app.w.dose(FA,FP).sets).toBe(2);
      ["masa","salud"].forEach(g=>{
        const t=ver(app,g,FP,FA,dos(FA,[12,12],[12,12]));
        expect({[g]:paso(t)}).toEqual({[g]:{alt:"flexiones",banda:false,serie:false}});
        expect(t.why).toMatch(/^Ya dominas este: prueba Flexiones de pecho/);
        /* lo mismo en la otra rutina que lo lleva, que tambien lo declara */
        expect(paso(ver(app,g,FP,"salud_equilibrio",dos("salud_equilibrio",[12,12],[12,12]))).alt).toBe("flexiones");
        /* una sola sesion; una serie corta en la ultima o en la anterior; una
           serie de menos en cualquiera de las dos; con molestia; tras un paron */
        [["una",[reg(2,FA,veces(2,0,12))]],["corta ahora",dos(FA,[12,12],[12,11])],["corta antes",dos(FA,[12,11],[12,12])],
         ["a medias ahora",dos(FA,[12,12],[12])],["a medias antes",dos(FA,[12],[12,12])]].forEach(([n,l])=>{
          expect({[g+" "+n]:paso(ver(app,g,FP,FA,l))}).toEqual({[g+" "+n]:nada});});
        expect(paso(ver(app,g,FP,FA,dos(FA,[12,12],[12,12]),{rp_pain:{[FP]:[F.fecha(2)]}}))).toEqual(nada);
        expect(paso(ver(app,g,FP,FA,[reg(60,FA,veces(2,0,12)),reg(50,FA,veces(2,0,12))]))).toEqual(nada);});
      /* los calentamientos y lo que pide no subir repeticiones no tienen techo que pasar */
      [["flexiones_inclinadas","gym_empuje",12],["cuello_extension_manual","cuello_rostro",12]].forEach(([id,k,r])=>{
        const n=app.w.dose(k,id).sets,s=Array(n).fill(r);
        ["masa","salud"].forEach(g=>{const t=ver(app,g,id,k,dos(k,s,s));expect({[id]:paso(t)}).toEqual({[id]:nada});expect(t.why).not.toBe(TECHO);});});});
    test("en salud no se pide ni una más: se repiten las reps y el porqué dice que mantenerlo vale; en masa se sigue estirando a tope+2",app=>{
      [12,13,14,17].forEach(r=>{const s=ver(app,"salud",FP,FA,dos(FA,[12,12],[r,r])),m=ver(app,"masa",FP,FA,dos(FA,[12,12],[r,r]));
        expect({[r]:[s.reps,s.mantiene,/logro/.test(s.why)]}).toEqual({[r]:[r,true,true]});
        expect({[r]:m.reps}).toEqual({[r]:r>=14?r:r+1});});
      const b=ver(app,"salud",RB,FB,dos(FB,[12,12],[12,12]));
      expect([b.reps,b.mantiene,b.why]).toEqual([12,true,"Usa una banda más dura, o repítelo: mantenerlo es un logro"]);
      /* con reserva 0 o 1 en salud manda el freno: no se propone nada mas dificil */
      const l=dos(FA,[12,12],[12,12]);l[1].sets[1].rir=0;const f=ver(app,"salud",FP,FA,l);
      expect(paso(f)).toEqual(nada);expect(f.why).toMatch(/reserva/);});
    test("harder solo lleva alternativas que la rutina ya declara en swaps, y existen",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX");let n=0;
      Object.keys(R).forEach(k=>Object.keys(R[k].harder||{}).forEach(id=>{n++;const a=R[k].harder[id];
        expect({[k+" "+id]:(R[k].swaps[id]||[]).indexOf(a)>=0&&!!EX[a]&&R[k].list.indexOf(id)>=0}).toEqual({[k+" "+id]:true});}));
      expect(n).toBeGreaterThan(4);
      expect([R[FA].harder[FP],R[FA].harder[SS],R[FB].harder[RB]]).toEqual(["flexiones","sentadilla_goblet","remo_inclinado"]);});
    test("con banda: una banda más dura y, si se puede proponer, también la variante; sentarse solo con la mancuerna más pesada",app=>{
      expect(paso(ver(app,"masa",RB,FB,dos(FB,[12,12],[12,12])))).toEqual({alt:"remo_inclinado",banda:true,serie:false});
      expect(tt(app,RB,FB).why).toBe("Usa una banda más dura, o hoy 13");
      expect(ver(app,"masa",RB,FB,dos(FB,[14,14],[14,14])).why).toBe("Usa una banda más dura");
      expect(paso(ver(app,"masa","puente_gluteo_banda",FB,dos(FB,[12,12],[12,12])))).toEqual({alt:null,banda:true,serie:false});
      const L={rp_prefs:{pesosDB:[1,2,3]}},A={alt:"sentadilla_goblet",banda:false,serie:false};
      ["masa","salud"].forEach(g=>{
        /* a 2 kg hay otra mas pesada: sube por la lista, sin techo; sin lista, tampoco */
        expect({[g]:paso(ver(app,g,SS,FA,dos(FA,[14,14],[14,14],2),L))}).toEqual({[g]:nada});expect(tt(app,SS,FA).w).toBe(3);
        expect({[g]:paso(ver(app,g,SS,FA,dos(FA,[14,14],[14,14],3)))}).toEqual({[g]:nada});
        const t=ver(app,g,SS,FA,dos(FA,[12,12],[12,12],3),L);
        expect({[g]:paso(t)}).toEqual({[g]:A});expect(t.w).toBe(3);
        expect(t.why).toBe(g==="masa"?"Ya dominas este: prueba Sentadilla copa, o estira a 14":"Ya dominas este: prueba Sentadilla copa, o repítelo: mantenerlo es un logro");
        /* la sesion anterior con otro peso no dice nada de este */
        const l=dos(FA,[12,12],[12,12],3);l[0].sets.forEach(s=>{s.w=2;});
        expect({[g]:paso(ver(app,g,SS,FA,l,L))}).toEqual({[g]:nada});});});
    test("criterio 4: una variante que no haces, vetada o con molestias repetidas se salta; queda el escalón siguiente",app=>{
      const doce=k=>dos(k,[12,12],[12,12]),excl=(id,m)=>({rp_excluidos:{[id]:{date:F.fecha(3),motivo:m}}});
      ["gusto","perfil"].forEach(m=>{
        expect({[m]:paso(ver(app,"masa",RB,FB,doce(FB),excl("remo_inclinado",m)))}).toEqual({[m]:{alt:null,banda:true,serie:false}});
        expect({[m]:paso(ver(app,"masa",FP,FA,doce(FA),excl("flexiones",m)))}).toEqual({[m]:{alt:null,banda:false,serie:true}});
        const s=ver(app,"salud",FP,FA,doce(FA),excl("flexiones",m));
        expect({[m]:[paso(s),s.why,s.reps,s.mantiene]}).toEqual({[m]:[nada,TECHO,12,true]});});
      expect(paso(ver(app,"salud",FP,FA,doce(FA),{rp_pain:{flexiones:[F.fecha(9),F.fecha(5)]}}))).toEqual(nada);
      /* la lista de «No proponer» del asistente es la misma */
      expect(paso(ver(app,"masa",RB,FB,doce(FB),{rp_prefs:{evitar:["remo_inclinado"]}})).alt).toBe(null);
      /* ni lo que ya esta en otro hueco de la rutina */
      expect(paso(ver(app,"masa",FP,FA,doce(FA),{rp_extras:{[FA]:["flexiones"]}})).alt).toBe(null);});
    test("criterio 5: sin más escalones, en salud el porqué es el logro; en masa, las reps de siempre y una serie más, una sola vez",app=>{
      const tres=[12,12,12];expect(app.w.dose(GT,RI).sets).toBe(3);
      const s=ver(app,"salud",RI,GT,dos(GT,tres,tres));
      expect(s).toEqual({w:0,reps:12,mantiene:true,masDificil:true,why:TECHO});
      const m=ver(app,"masa",RI,GT,dos(GT,tres,tres));
      expect(m).toEqual({w:0,reps:13,serie:true,why:"La vez pasada 12: hoy 13"});
      expect(paso(ver(app,"masa",RI,GT,dos(GT,[14,14,14],[14,14,14])))).toEqual({alt:null,banda:false,serie:true});
      /* con la mancuerna mas pesada, igual */
      const PM="peso_muerto_rumano_db",L={rp_prefs:{pesosDB:[1,2,3]}};
      expect(ver(app,"salud",PM,FB,dos(FB,[12,12],[12,12],3),L)).toEqual({w:3,reps:12,mantiene:true,masDificil:true,why:TECHO});
      expect(paso(ver(app,"masa",PM,FB,dos(FB,[12,12],[12,12],3),L))).toEqual({alt:null,banda:false,serie:true});
      /* con la serie de mas ya puesta no se ofrece otra */
      expect(paso(ver(app,"masa",RI,GT,dos(GT,[12,12,12,12],[12,12,12,12]),{rp_doses:{[GT]:{[RI]:{sets:4}}}}))).toEqual(nada);
      /* el cuello y la postura van por frecuencia: ahi no se piden mas series */
      expect(paso(ver(app,"masa","cuello_lateral_manual","cuello_rostro",dos("cuello_rostro",[12,12],[12,12])))).toEqual(nada);});
    test("criterio 3: con la fecha de la banda nueva, la sugerencia vuelve al mínimo e ignora lo de antes; desde ahí, la progresión de siempre",app=>{
      const conBanda=(f,logs,goal)=>ver(app,goal||"masa",RB,FB,logs,{rp_prefs:{banda:{[RB]:f}}}),doce=dos(FB,[12,12],[14,14]);
      ["masa","salud"].forEach(g=>{
        expect({[g]:conBanda(F.fecha(0),doce,g)}).toEqual({[g]:{w:0,reps:8,why:"Banda nueva: empieza en 8 repeticiones y sube desde ahí"}});
        expect(sug(app,RB,FB)).toEqual({w:0,reps:8,why:"Banda nueva: empieza en 8 repeticiones y sube desde ahí"});});
      /* la sesion del dia del cambio ya cuenta; la de la vispera, no */
      expect(conBanda(F.fecha(2),dos(FB,[12,12],[9,9])).reps).toBe(10);
      expect(conBanda(F.fecha(1),dos(FB,[12,12],[9,9])).reps).toBe(8);
      /* dos llenas, pero una con la banda de antes: no es el techo */
      expect(paso(conBanda(F.fecha(5),dos(FB,[12,12],[12,12])))).toEqual(nada);
      expect(paso(conBanda(F.fecha(9),dos(FB,[12,12],[12,12]))).banda).toBe(true);
      /* mucho despues tampoco es un paron con la banda de antes */
      expect(conBanda(F.fecha(40),[reg(60,FB,veces(2,0,12))]).reps).toBe(8);
      /* sin haberlo hecho nunca, la primera vez de siempre */
      expect(conBanda(F.fecha(3),[]).nuevo).toBe(true);
      /* otro ejercicio no cambia */
      expect(ver(app,"masa","abduccion_banda",FA,dos(FA,[12,12],[12,12]),{rp_prefs:{banda:{[RB]:F.fecha(0)}}}).reps).toBe(13);});
    test("criterio 7: sin rp_prefs.banda, o con algo que no es una fecha, todo como siempre y sin escribir nada",app=>{
      const doce=dos(FB,[12,12],[12,12]),bien=JSON.stringify(ver(app,"masa",RB,FB,doce));
      [null,"x",7,[],["a"],{},{[RB]:null},{[RB]:5},{[RB]:"ayer"},{[RB]:{}},{[RB]:"9999-12-31"},{[RB]:F.fecha(-30)}].forEach(b=>{
        const t=ver(app,"masa",RB,FB,doce,{rp_prefs:{banda:b}}),antes=app.foto();
        expect({[JSON.stringify(b)]:JSON.stringify(t)}).toEqual({[JSON.stringify(b)]:bien});
        app.w.stalled();app.w.overloadIndex();expect(app.foto()).toEqual(antes);});});
    test("Progreso: tras cambiar de banda, las reps de antes no son la marca que batir ni un retroceso",app=>{
      const l=[reg(23,FB,veces(2,0,14)),reg(16,FB,veces(2,0,8)),reg(9,FB,veces(2,0,8)),reg(2,FB,veces(2,0,9))],
        mira=b=>{limpio(app,{rp_prefs:Object.assign({goal:"masa"},b?{banda:{[RB]:F.fecha(b)}}:{}),rp_logs:{[RB]:l}});
          return {e:app.w.stalled().map(x=>x.id),n:app.w.overloadIndex(28).total};};
      expect(mira(0).e).toEqual([RB]);expect(mira(16).e).toEqual([]);
      /* de la ultima con la vieja a la primera con la nueva no se compara */
      const dosS=l.slice(0,2).map((r,i)=>Object.assign({},r,{date:F.fecha(i?2:9)}));
      [[0,1],[2,0]].forEach(([b,n])=>{limpio(app,{rp_prefs:Object.assign({goal:"masa"},b?{banda:{[RB]:F.fecha(b)}}:{}),rp_logs:{[RB]:dosS}});
        expect({[b]:app.w.overloadIndex(7).total}).toEqual({[b]:n});});});
    test("los porqués del techo: 80 caracteres o menos, y sin hablar de peso si no lo lleva",app=>{
      const R=app.ev("ROUTINES"),EX=app.ev("EX"),vistos={};
      Object.keys(R).filter(k=>R[k].group==="Casa").forEach(k=>R[k].list.forEach(id=>{const e=EX[id];if(e.load!==true&&e.load!==false||e.type==="hold")return;
        const t=app.w.repRange(id)[1],s=Array(app.w.dose(k,id).sets).fill(t);
        ["masa","salud"].forEach(g=>{const x=ver(app,g,id,k,dos(k,s,s,e.load?3:0),{rp_prefs:{pesosDB:[1,2,3]}});
          if(x.alt||x.banda||x.serie||x.why===TECHO){vistos[x.why]=1;if(e.load===false)expect(x.why).not.toMatch(/peso|kg|pesad/i);}});}));
      expect(Object.keys(vistos).length).toBeGreaterThan(5);
      expect(Object.keys(vistos).filter(w=>w.length>80)).toEqual([]);});
  });

  /* datos de v35 tras un paron: las sesiones y molestias de los juegos, un
     mes atras. Nada se rompe, nada se escribe y no hay claves nuevas */
  const unMesAtras=fx=>()=>{const D=fx(),atras=f=>{const d=new Date(f+"T12:00:00");d.setDate(d.getDate()-30);
      return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");},
    /* los instantes, 30 dias de calendario como las fechas: 30×24 h se van
       una hora si en medio hay un cambio de hora */
    atrasT=t=>{const d=new Date(t);d.setDate(d.getDate()-30);return d.getTime();};
    Object.keys(D.rp_logs||{}).forEach(id=>D.rp_logs[id].forEach(r=>{r.date=atras(r.date);if(r.t)r.t=atrasT(r.t);
      (r.sets||[]).forEach(s=>{if(s.t)s.t=atrasT(s.t);});}));
    Object.keys(D.rp_pain||{}).forEach(id=>{D.rp_pain[id]=D.rp_pain[id].map(atras);});
    return D;};
  [["gimnasio",F.dueno],["casa",F.madre]].forEach(([nombre,fx])=>{
    escenario("Lógica · progresión con los datos de v35 de "+nombre+" tras un mes sin entrenar (HU-15)",unMesAtras(fx),()=>{
      test("todas las rutinas: objetivos validos, sin escribir nada ni crear claves",sinEscribir);
      test("todo lo que se hacia vuelve mas suave: el minimo del rango, nunca mas peso que la ultima vez",app=>{
        app.reiniciarMemoria();const R=app.ev("ROUTINES"),malos=[];let n=0;
        Object.keys(R).forEach(k=>app.w.effList(k).forEach(id=>{const t=app.w.todayTarget(k,id),ll=app.w.lastLog(id);
          if(!t||!ll)return;n++;
          if(!t.vuelta||t.reps>app.w.repRange(id)[0]||t.subeCarga||t.extiende||t.w>(Number(ll.sets[0].w)||0))malos.push(k+" "+id+" "+JSON.stringify(t));}));
        expect(malos).toEqual([]);expect(n).toBeGreaterThan(10);});
    });});

  /* ---------- pendientes al final del guiado (v36) ----------
     Empezar por el 4.º ejercicio y llegar al final cerraba la sesion como
     "Completada" con los tres primeros sin hacer. */
  const R="gym_empuje";
  function empezarPorElCuarto(app,datos){app.reiniciarMemoria();app.sembrar(datos||F.dueno);
    const l=app.w.effList(R);app.w.openRoutine(R);app.w.startRoutine(l[3]);return l;}
  /* avanza paso a paso, como quien termina cada serie, hasta que el guiado
     deja de mostrar pasos (aviso o pantalla de fin). Devuelve los ejercicios
     por los que paso, en orden */
  function hastaElFinal(app){const vistos=[];
    for(let n=0;n<300&&!app.$("#guided .done");n++){const id=app.ev("steps[stepi].id");
      if(vistos[vistos.length-1]!==id)vistos.push(id);app.w.advance();}
    return vistos;}
  function avanzarHasta(app,id){for(let n=0;n<300&&app.ev("steps[stepi].id")!==id;n++)app.w.advance();
    expect(app.ev("steps[stepi].id")).toBe(id);}
  /* cuenta las llamadas a finishSession sin cambiar lo que hace */
  function contarCierres(app){const orig=app.w.finishSession,c={n:0,soltar:()=>{app.w.finishSession=orig;}};
    app.w.finishSession=function(){c.n++;return orig.apply(this,arguments);};return c;}
  const enAviso=app=>app.$$("#guided .finlist [data-ex]").map(e=>e.dataset.ex);
  /* lo que escribe cerrar una sesion, sin las marcas de tiempo */
  function loGuardado(app){const hoy=F.fecha(0),logs=app.leer("rp_logs")||{},out={};
    Object.keys(logs).forEach(id=>{const a=logs[id].filter(r=>r.date===hoy);
      if(a.length)out[id]=a.map(r=>({k:r.k,checked:!!r.checked,sets:(r.sets||[]).map(x=>[x.w,x.reps])}));});
    const h=Object.assign({},app.leer("rp_history")[0]);["iso","day","date","time","dur"].forEach(c=>delete h[c]);
    return {logs:out,logged:(app.leer("rp_logged")||{})[hoy],streak:app.leer("rp_streak"),ultima:h,n:app.leer("rp_history").length};}
  /* una serie real en el press de pecho: registrar, dejar pasar el gesto y saltar el descanso */
  async function unaSerie(app){avanzarHasta(app,"press_banca_db");app.w.logSet();await app.espera(400);app.w.skipRest();}

  escenario("Pendientes al final del guiado (dueño)",Fixtures.largo(F.dueno),()=>{
    test("empezar por el 4.º y llegar al final: avisa de los 3 sin series ni visto y no cierra",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);const antes=app.leer("rp_history").length;
      const c=contarCierres(app);let l;
      try{l=empezarPorElCuarto(app);
        expect(app.ev("steps[stepi].id")).toBe(l[3]);
        hastaElFinal(app);}finally{c.soltar();}
      expect(c.n).toBe(0);
      expect(enAviso(app)).toEqual(l.slice(0,3));
      expect(enAviso(app)).toEqual(["caminadora","circulos_brazos","wall_angels"]);
      expect(app.texto("#guided h2")).toBe("Te faltan 3 ejercicios");
      expect([app.texto("#guided .gbtn.go"),app.texto("#guided .gbtn.sec")]).toEqual(["Hacerlos ahora","Terminar así"]);
      expect(app.texto("#guided")).not.toContain("Completada");
      expect(app.leer("rp_history").length).toBe(antes);
      expect(app.leer("rp_session").key).toBe(R);
      app.reiniciarMemoria();});
    test("'Hacerlos ahora' lleva al primer paso del primer pendiente y de uno al siguiente; al acabar, Completada 14 de 14",app=>{
      const l=empezarPorElCuarto(app);hastaElFinal(app);
      app.$("#guided .gbtn.go").click();
      expect(app.ev("steps[stepi].id")).toBe(l[0]);
      expect(app.ev("stepi")).toBe(app.ev("steps.findIndex(x=>x.id==='"+l[0]+"')"));
      expect(app.leer("rp_session").repaso).toEqual(l.slice(0,3));
      const c=contarCierres(app);let vistos;
      try{vistos=hastaElFinal(app);}finally{c.soltar();}
      /* solo los tres pendientes: ninguno de los once ya hechos se repite */
      expect(vistos).toEqual(l.slice(0,3));
      expect(c.n).toBe(1);
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada/);
      expect(app.texto("#guided")).not.toContain("Guardada");
      const h=app.leer("rp_history")[0];
      expect([h.key,h.exDone,h.exTotal]).toEqual([R,14,14]);
      expect(app.texto("#guided .donesum b")).toBe("14");
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
    test("'Hacerlos ahora' salta los ya hechos que hay entre dos pendientes",app=>{
      /* el 2.º ya marcado con visto desde la lista: faltan el 1.º y el 3.º */
      const datos=F.dueno();datos.rp_checks={[F.fecha(0)]:{[R]:{circulos_brazos:true}}};
      const l=empezarPorElCuarto(app,datos);hastaElFinal(app);
      expect(enAviso(app)).toEqual([l[0],l[2]]);
      app.$("#guided .gbtn.go").click();
      expect(hastaElFinal(app)).toEqual([l[0],l[2]]);
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada/);
      app.reiniciarMemoria();});
    test("con un solo pendiente el aviso habla en singular",app=>{
      const datos=F.dueno();datos.rp_checks={[F.fecha(0)]:{[R]:{circulos_brazos:true,wall_angels:true}}};
      const l=empezarPorElCuarto(app,datos);hastaElFinal(app);
      expect(enAviso(app)).toEqual([l[0]]);
      expect(app.texto("#guided h2")).toBe("Te falta 1 ejercicio");
      expect(app.texto("#guided .done .mut")).toContain("sin hacer este.");
      expect(app.texto("#guided .gbtn.go")).toBe("Hacerlo ahora");
      app.reiniciarMemoria();});
    test("salir del aviso sin elegir y 'Continuar' lleva a lo que falta, no al último paso",async app=>{
      const l=empezarPorElCuarto(app);hastaElFinal(app);
      /* el boton atras del telefono: el popstate pinta la rutina */
      app.w.history.back();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.leer("rp_session").repaso).toEqual(l.slice(0,3));
      app.$("#routCta .btn:not(.sec)").click();
      expect(app.activa()).toBe("guided");
      expect(app.ev("stepi")).toBe(app.ev("steps.findIndex(x=>x.id==='"+l[0]+"')"));
      expect(hastaElFinal(app)).toEqual(l.slice(0,3));
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada/);
      app.reiniciarMemoria();});
    /* sin el atras del sistema (app instalada en iOS) el aviso necesita su
       propio Salir; y el foco va al aviso, no se queda en BODY */
    test("el aviso tiene su Salir: deja la sesión abierta y 'Continuar' lleva a lo que falta",async app=>{
      const l=empezarPorElCuarto(app);hastaElFinal(app);
      /* HU-66: con la palabra «Salir» a la vista, y un boton de verdad */
      const antes=app.leer("rp_history").length,x=app.$('#guided .gtop .gsalir');
      expect(!!x).toBe(true);
      expect([x.tagName,x.textContent.trim()]).toEqual(["BUTTON","Salir"]);
      expect(app.doc.activeElement).toBe(app.$("#guided h2"));
      x.click();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.leer("rp_history").length).toBe(antes);
      const s=app.leer("rp_session");
      expect(s.key).toBe(R);
      expect(s.repaso).toEqual(l.slice(0,3));
      expect(s.stepi).toBe(app.ev("buildSteps('"+R+"').findIndex(x=>x.id==='"+l[0]+"')"));
      app.$("#routCta .btn:not(.sec)").click();
      expect(app.activa()).toBe("guided");
      expect(app.ev("steps[stepi].id")).toBe(l[0]);
      app.reiniciarMemoria();});
    test("marcar con visto desde la lista el primer pendiente y 'Continuar' lleva al siguiente que falta",async app=>{
      const l=empezarPorElCuarto(app);hastaElFinal(app);
      app.w.history.back();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      app.$('#routine .ex[data-ex="'+l[0]+'"] .exck').click();
      expect(app.w.pendientes(R)).toEqual(l.slice(1,3));
      app.$("#routCta .btn:not(.sec)").click();
      expect(app.activa()).toBe("guided");
      expect(app.ev("steps[stepi].id")).toBe(l[1]);
      expect(app.ev("stepi")).toBe(app.ev("steps.findIndex(x=>x.id==='"+l[1]+"')"));
      /* y saltarlo no apunta como saltado el que ya tiene visto */
      app.w.guidedSkipExercise();
      expect(app.ev("steps[stepi].id")).toBe(l[2]);
      expect(app.leer("rp_session").saltados||[]).toEqual([l[1]]);
      app.reiniciarMemoria();});
    test("con pendientes y nada hecho, 'Terminar así' no guarda nada ni dice 'Completada'",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);const antes=app.leer("rp_history").length,l=app.w.effList(R);
      app.w.openRoutine(R);app.w.startRoutine(l[l.length-1]);app.w.guidedSkipExercise();
      expect(enAviso(app)).toEqual(l.slice(0,-1));
      app.$("#guided .gbtn.sec").click();
      expect(app.texto("#guided .done .mut")).toContain("Nada nuevo que guardar");
      expect(app.texto("#guided")).not.toContain("Completada");
      expect(app.leer("rp_history").length).toBe(antes);
      app.reiniciarMemoria();});
    test("lo saltado a propósito se dice al final: 'Completada · N ejercicios saltados'; uno saltado con series no es saltado",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(R);const l=app.w.effList(R);app.w.startRoutine("press_banca_db");
      app.w.apuntaSerie("press_banca_db",26,8,null,null);app.w.guidedSkipExercise();
      l.filter(id=>["press_banca_db",l[0],l[1]].indexOf(id)<0).forEach(id=>app.w.markCheck(R,id,true));
      const fin=()=>{for(let n=0;n<50&&app.$("#guided #masBtn");n++)app.w.guidedSkipExercise();return app.texto("#guided .done .mut");};
      fin();if(app.$("#guided .finlist")){app.$("#guided .gbtn.go").click();fin();}
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada.* · 2 ejercicios saltados$/);
      app.reiniciarMemoria();});
    test("saltar todos los ejercicios: no guarda nada ni dice 'Completada'",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);
      const antes=app.leer("rp_history").length,racha=app.leer("rp_streak"),logs=JSON.stringify(app.leer("rp_logs"));
      app.w.openRoutine(R);app.w.startRoutine();
      for(let n=0;n<50&&app.$("#guided #masBtn");n++)app.w.guidedSkipExercise();
      expect(app.$("#guided .finlist")).toBe(null);
      expect(app.texto("#guided .done .mut")).toContain("Nada nuevo que guardar");
      expect(app.texto("#guided")).not.toContain("Completada");
      expect(app.leer("rp_history").length).toBe(antes);
      expect(app.leer("rp_streak")).toEqual(racha);
      expect(JSON.stringify(app.leer("rp_logs"))).toBe(logs);
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
    test("'Terminar así' guarda igual que antes y dice 'Guardada · 11 de 14 ejercicios', nunca 'Completada'",async app=>{
      /* lo que guardaba cerrar en el guiado hasta v35: finishSession tal cual */
      empezarPorElCuarto(app);await unaSerie(app);hastaElFinal(app);
      app.w.finishSession(R,"guided");const comoAntes=loGuardado(app);
      /* lo mismo, cerrado con el boton del aviso */
      const antes=(empezarPorElCuarto(app),app.leer("rp_history").length),racha=app.leer("rp_streak");
      await unaSerie(app);hastaElFinal(app);
      expect(app.texto("#guided .gbtn.sec")).toBe("Terminar así");
      app.$("#guided .gbtn.sec").click();
      const g=loGuardado(app);
      expect(g).toEqual(comoAntes);
      expect(g.n).toBe(antes+1);
      expect([g.ultima.key,g.ultima.exDone,g.ultima.exTotal,g.ultima.sets]).toEqual([R,11,14,1]);
      expect(g.logs.press_banca_db.length).toBe(1);
      expect(g.logs.press_banca_db[0].sets.length).toBe(1);
      expect(g.logs.caminadora).toBe(undefined);
      expect(Object.keys(g.logged[R]).length).toBe(11);
      expect(g.streak.last).toBe(F.fecha(0));
      expect(g.streak.total).toBe(racha.total+1);
      expect(app.leer("rp_session")).toBe(null);
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 11 de 14 ejercicios");
      expect(app.texto("#guided")).not.toContain("Completada");
      /* el anillo se queda en lo hecho */
      expect(app.$("#guided .hero").getAttribute("style")).toContain("--fin:");
      app.reiniciarMemoria();});
    test("un ejercicio saltado con 'Saltar ejercicio' no sale como pendiente ni cuenta como hecho",async app=>{
      const l=empezarPorElCuarto(app);avanzarHasta(app,"press_banca_db");
      app.abreMas().querySelector('[onclick*="guidedSkipExercise"]').click();
      expect(app.ev("steps[stepi].id")).not.toBe("press_banca_db");
      expect(app.leer("rp_session").saltados).toEqual(["press_banca_db"]);
      hastaElFinal(app);
      expect(enAviso(app)).toEqual(l.slice(0,3));
      /* el toque siguiente, ya fuera de la guarda de toque doble (HU-66): la del boton fijo
         al irse una hoja (DOBLE_MS), porque «Saltar» esta en «Más» */
      await app.espera(750);
      app.$("#guided .gbtn.sec").click();
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 10 de 14 ejercicios");
      const h=app.leer("rp_history")[0];
      expect([h.exDone,h.exTotal]).toEqual([10,14]);
      expect(h.ids.indexOf("press_banca_db")).toBe(-1);
      expect((app.leer("rp_logs").press_banca_db||[]).filter(r=>r.date===F.fecha(0))).toEqual([]);
      app.reiniciarMemoria();});
    test("saltado y sin pendientes: cierra sin aviso, y el saltado tampoco cuenta como hecho",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(R);app.w.startRoutine();
      avanzarHasta(app,"press_banca_db");app.w.guidedSkipExercise();
      hastaElFinal(app);
      expect(app.$("#guided .finlist")).toBe(null);
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada/);
      const h=app.leer("rp_history")[0];
      expect([h.exDone,h.exTotal]).toEqual([13,14]);
      expect(h.ids.indexOf("press_banca_db")).toBe(-1);
      app.reiniciarMemoria();});
    test("sin pendientes, el final es el de siempre: 'Completada en N min'",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(R);app.w.startRoutine();
      expect(app.ev("stepi")).toBe(0);
      /* HU-63: entrar no crea la sesion; nace con el visto del primer
         ejercicio. Desde ahi, la sesion empezo hace 25 minutos */
      expect(app.leer("rp_session")).toBe(null);
      const l=app.w.effList(R),c=contarCierres(app);let vistos=[l[0]];
      try{for(let n=0;n<300&&app.ev("steps[stepi].id")===l[0];n++)app.w.advance();
        const s=app.leer("rp_session");expect(s.key).toBe(R);
        s.startedAt=Date.now()-25*60000;localStorage.setItem("rp_session",JSON.stringify(s));
        vistos=vistos.concat(hastaElFinal(app));}finally{c.soltar();}
      expect(vistos).toEqual(app.w.effList(R));
      expect(c.n).toBe(1);
      expect(app.$("#guided .finlist")).toBe(null);
      expect(app.texto("#guided .done .mut")).toBe("Completada en 25 min");
      expect(app.texto("#guided")).not.toContain("Guardada");
      expect(app.texto("#guided .donesum b")).toBe("14");
      expect(app.$("#guided .hero").getAttribute("style")).not.toContain("--fin");
      app.reiniciarMemoria();});
  });

  /* HU-10: el record se ve en la propia serie, dice que se supero y se limpia
     si la serie se borra o se corrige. Por el guiado real: openRoutine,
     startRoutine, logSet, delSet, editSet y finish. */
  const PECHO="press_banca_db";
  /* hace 3 dias: 30 x 8 (e1RM 38) y 25 x 10 */
  const base=()=>({rp_logs:{[PECHO]:[reg(3,"gym_empuje",[[30,8],[30,8],[25,10]])]}});
  async function anotar(app,series){app.w.openRoutine("gym_empuje");app.w.startRoutine(PECHO);
    for(const [w,r] of series){app.ev("curW="+w+";curReps="+r);app.w.logSet();
      await app.espera(400);   /* el visto de 300 ms antes del descanso */
      if(app.$("#guided .gbtn.rest"))app.w.skipRest();}}
  const prs=app=>((app.leer("rp_session")||{}).pr||[]).map(p=>[p.w,p.reps,p.i,p.kind]);
  const lineas=app=>app.$$("#guided .setline").map(l=>[l.id.replace("sl_"+PECHO+"_",""),l.classList.contains("pr"),
    l.querySelector(".prtag")?l.querySelector(".prtag").getAttribute("aria-label"):""]);
  const sinAviso=app=>{app.$("#toast").innerHTML="";};

  escenario("Récord en la propia serie",Fixtures.largo(F.vacio),()=>{
    test("dos series iguales que baten la marca: solo la primera lleva la clase pr",async app=>{limpio(app,base());
      await anotar(app,[[32.5,8],[32.5,8]]);
      expect(prs(app)).toEqual([[32.5,8,0,"Peso máximo"]]);
      expect(lineas(app)).toEqual([["0",true,"Peso máximo"],["1",false,""]]);
      app.reiniciarMemoria();});
    test("cada record dice que se supero, en la serie y en la pantalla de fin",async app=>{limpio(app,base());
      await anotar(app,[[32.5,6],[30,10],[25,11]]);
      const tipos=["Peso máximo","Mejor 1RM est.","Más reps con 25 kg"],dichos=["Peso máximo","Más fuerza","Más reps con 25 kg"];   /* HU-125: lo guardado no cambia, lo que se lee si */
      expect(prs(app)).toEqual([[32.5,6,0,tipos[0]],[30,10,1,tipos[1]],[25,11,2,tipos[2]]]);
      expect(lineas(app).map(l=>l[2])).toEqual(dichos);
      app.w.finish();
      /* con HU-09 terminar con ejercicios sin hacer guarda lo hecho y dice
         "Guardada · X de Y", nunca "Completada": aqui solo se hizo el pecho */
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 1 de 14 ejercicios");
      expect(app.$$("#guided .doneprs .r .k").map(k=>k.textContent)).toEqual(dichos);expect(app.texto("#guided")).not.toContain("1RM");
      expect(app.texto("#guided .doneprs")).toContain("32,5 kg c/u × 6");
      expect(app.leer("rp_history")[0].pr.map(p=>[p.i,p.kind])).toEqual([[0,tipos[0]],[1,tipos[1]],[2,tipos[2]]]);
      app.reiniciarMemoria();});
    test("a quien entrena por salud el 1RM se le dice «Tu mejor marca», en la serie y en la pantalla de fin; lo guardado no cambia (HU-98)",async app=>{
      limpio(app,Object.assign(base(),{rp_prefs:{goal:"salud"}}));await anotar(app,[[30,10],[32.5,6]]);
      expect(prs(app).map(p=>p[3])).toEqual(["Mejor 1RM est.","Peso máximo"]);
      expect(lineas(app).map(l=>l[2])).toEqual(["Tu mejor marca","Peso máximo"]);app.w.finish();
      expect(app.$$("#guided .doneprs .r .k").map(k=>k.textContent)).toEqual(["Tu mejor marca","Peso máximo"]);
      expect(app.texto("#guided")).not.toContain("1RM");expect(app.leer("rp_history")[0].pr[0].kind).toBe("Mejor 1RM est.");
      app.reiniciarMemoria();});
    test("borrar la serie record (delSet) quita su record de la sesión y de la pantalla de fin",async app=>{limpio(app,base());
      await anotar(app,[[35,8],[30,8]]);
      expect(prs(app)).toEqual([[35,8,0,"Peso máximo"]]);
      app.w.delSet(PECHO,"s",-1,0,-1);
      expect(prs(app)).toEqual([]);
      expect(lineas(app)).toEqual([["0",false,""]]);
      app.w.finish();
      /* con HU-09 terminar con ejercicios sin hacer guarda lo hecho y dice
         "Guardada · X de Y", nunca "Completada": aqui solo se hizo el pecho */
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 1 de 14 ejercicios");
      expect(app.$("#guided .doneprs")).toBe(null);
      expect(app.leer("rp_history")[0].pr).toBe(undefined);
      app.reiniciarMemoria();});
    test("corregir la serie record (editSet) quita su record si deja de serlo",async app=>{limpio(app,base());
      await anotar(app,[[35,8]]);
      expect(prs(app)).toEqual([[35,8,0,"Peso máximo"]]);
      app.w.editSet(PECHO,"s",-1,0,-1,0);
      app.$("#se_w").value="30";app.$("#se_r").value="7";app.$("#sl_"+PECHO+"_0 .setok").click();
      expect(app.leer("rp_session").log[PECHO].map(x=>[x.w,x.reps])).toEqual([[30,7]]);
      expect(prs(app)).toEqual([]);
      expect(lineas(app)).toEqual([["0",false,""]]);
      app.w.finish();
      expect(app.$("#guided .doneprs")).toBe(null);
      app.reiniciarMemoria();});
    test("corregir una errata deja el record en su serie; borrar una anterior lo cambia de número",async app=>{limpio(app,base());
      await anotar(app,[[30,8],[35,8]]);
      expect(prs(app)).toEqual([[35,8,1,"Peso máximo"]]);
      app.w.editSet(PECHO,"s",-1,1,-1,1);
      app.$("#se_w").value="37.5";app.$("#sl_"+PECHO+"_1 .setok").click();
      expect(prs(app)).toEqual([[37.5,8,1,"Peso máximo"]]);
      app.w.delSet(PECHO,"s",-1,0,-1);
      expect(prs(app)).toEqual([[37.5,8,0,"Peso máximo"]]);
      expect(lineas(app)).toEqual([["0",true,"Peso máximo"]]);
      app.reiniciarMemoria();});
    test("corregida la última serie, la siguiente parte de lo corregido; lo que ya se había cambiado a mano se respeta (HU-131)",async app=>{
      const pon=(i,w,r)=>{app.w.editSet(PECHO,"s",-1,i,-1,i);app.$("#se_w").value=String(w);app.$("#se_r").value=String(r);app.$("#sl_"+PECHO+"_"+i+" .setok").click();},va=()=>[app.ev("curW"),app.ev("curReps")];
      limpio(app,base());await anotar(app,[[90,1]]);expect(va()).toEqual([90,1]);
      pon(0,30,10);expect(va()).toEqual([30,10]);expect(app.$("#lw").textContent).toBe("30");
      /* solo lo que seguia igual que la errata: el peso puesto para la siguiente no se pisa */
      app.ev("curW=32.5;pintaW()");pon(0,27.5,9);expect(va()).toEqual([32.5,9]);
      /* corregir una de antes no dice nada de la que viene */
      limpio(app,base());await anotar(app,[[30,8],[35,8]]);pon(0,25,12);expect(va()).toEqual([35,8]);
      /* y si la corrige el entrenador con la guia abierta, igual */
      limpio(app,base());await anotar(app,[[90,8]]);app.ev("sessionLog["+JSON.stringify(PECHO)+"][0].w=30;touchSess();renderStep(true)");expect(va()).toEqual([30,8]);
      app.reiniciarMemoria();});
    test("un record de nivel 1 no lanza aviso flotante; el de nivel 2 sí",async app=>{limpio(app,base());
      app.w.openRoutine("gym_empuje");app.w.startRoutine(PECHO);
      /* 25 x 11: mas reps que nunca con 25 kg, pero el e1RM no mejora */
      sinAviso(app);app.ev("curW=25;curReps=11");app.w.logSet();
      const p1=app.leer("rp_session").pr;
      expect(p1.map(p=>[p.lvl,p.kind])).toEqual([[1,"Más reps con 25 kg"]]);
      expect(app.texto("#toast")).toBe("");
      await app.espera(400);app.w.skipRest();
      expect(lineas(app)).toEqual([["0",true,"Más reps con 25 kg"]]);
      /* 32.5 x 8: nuevo maximo de e1RM */
      sinAviso(app);app.ev("curW=32.5;curReps=8");app.w.logSet();
      expect(app.leer("rp_session").pr.map(p=>p.lvl)).toEqual([1,2]);
      expect(app.texto("#toast")).toBe("Récord de peso: 32,5 kg c/u × 8");
      await app.espera(400);
      app.reiniciarMemoria();});
    /* el nivel se mide contra lo mismo que la etiqueta: historial y las
       series de hoy antes de esta. 30 x 10 (e1RM 40) bate el historial (38)
       pero no a la 32.5 x 8 de hoy (41,2): mas reps, nivel 1, sin aviso */
    test("una serie ligera tras otra fuerte que bate el historial es nivel 1, sin aviso flotante",async app=>{limpio(app,base());
      app.w.openRoutine("gym_empuje");app.w.startRoutine(PECHO);
      sinAviso(app);app.ev("curW=32.5;curReps=8");app.w.logSet();
      expect(app.texto("#toast")).toBe("Récord de peso: 32,5 kg c/u × 8");
      await app.espera(400);app.w.skipRest();
      sinAviso(app);app.ev("curW=30;curReps=10");app.w.logSet();
      const lvls=()=>app.leer("rp_session").pr.map(p=>[p.w,p.reps,p.i,p.lvl,p.kind]);
      expect(lvls()).toEqual([[32.5,8,0,2,"Peso máximo"],[30,10,1,1,"Más reps con 30 kg"]]);
      expect(app.texto("#toast")).toBe("");
      await app.espera(400);app.w.skipRest();
      /* sin la fuerte (borrada), los records rehechos la suben a nivel 2 */
      app.w.delSet(PECHO,"s",-1,0,-1);
      expect(lvls()).toEqual([[30,10,0,2,"Mejor 1RM est."]]);
      app.reiniciarMemoria();});
  });

  /* ---------- progreso en reps cuando no hay peso (HU-17) ----------
     Sobrecarga y estancamiento median cada sesion por el e1RM de su mejor
     serie, que con 0 kg es 0: bandas y peso corporal no contaban nunca.
     perfE mide en e1RM si alguna serie lleva peso y, si ninguna, en reps */
  const det=(o,id)=>o.detalle.find(d=>d.id===id);
  /* las filas del radar de Progreso: [nombre, lo que dice a la derecha] */
  function radar(app){const t=app.bloqueProg("pgAhora");
    return t?Array.from(t.querySelectorAll(".prrow")).map(r=>[r.querySelector(".prn").textContent,r.querySelector(".prd").textContent]):[];}
  const series=a=>({sets:a.map(([w,reps])=>({w:w,reps:reps}))});

  escenario("Lógica · progreso en reps cuando no hay peso",F.vacio,()=>{
    test("perfE: con peso, el e1RM de la mejor serie (bestE1); sin peso, las reps de la mejor",app=>{limpio(app);
      const S=series([[30,8],[25,10]]);
      expect(app.w.perfE("press_banca_db",S)).toEqual({m:"e1",v:app.w.bestE1("press_banca_db",S)});
      expect(app.w.perfE("press_banca_db",S).v).toBeCloseTo(38,6);
      expect(app.w.perfE("flexiones_pared",series([[0,10],[0,12],[0,11]]))).toEqual({m:"reps",v:12});
      expect(app.w.perfE("remo_banda",series([[0,12],[0,12]]))).toEqual({m:"reps",v:12});
      /* basta una serie con peso para medir en e1RM: la sesion lleva carga */
      const mezcla=series([[0,12],[1,10]]);
      expect(app.w.perfE("sentadilla_silla",mezcla)).toEqual({m:"e1",v:app.w.e1rm(1,10)});
      expect(app.w.perfE("flexiones_pared",{sets:[]})).toEqual({m:"reps",v:0});
      expect(app.w.perfE("flexiones_pared",{})).toEqual({m:"reps",v:0});});
    test("perfE: las series por debajo del minimo del rango no cuentan, con peso y sin peso",app=>{limpio(app);
      expect(app.w.repRange("flexiones_pared")).toEqual([8,12]);
      expect(app.w.repRange("press_banca_db")).toEqual([6,10]);
      const p=(id,a)=>app.w.perfE(id,series(a));
      expect(p("flexiones_pared",[[0,7],[0,6]])).toEqual({m:"reps",v:0});
      expect(p("flexiones_pared",[[0,7],[0,9],[0,5]])).toEqual({m:"reps",v:9});
      expect(p("flexiones_pared",[[0,8]])).toEqual({m:"reps",v:8});
      /* 40 x 5 da mas e1RM que 30 x 8, pero 5 esta por debajo de 6 */
      expect(app.w.e1rm(40,5)).toBeGreaterThan(app.w.e1rm(30,8)*1.005);
      expect(p("press_banca_db",[[40,5],[30,8]])).toEqual({m:"e1",v:app.w.e1rm(30,8)});
      expect(p("press_banca_db",[[40,5]])).toEqual({m:"e1",v:0});
      /* en la sobrecarga: de 6 a 7 reps, las dos por debajo del rango, ni cuenta */
      app.sembrar({rp_logs:{flexiones_pared:[reg(6,"salud_fuerza_a",[[0,6],[0,6]]),reg(2,"salud_fuerza_a",[[0,7],[0,7]])]}});
      expect(app.w.overloadIndex(9)).toEqual({prog:0,total:0,pct:0,detalle:[],sostiene:0});
      /* y de 10 a 7 cuenta, pero no como progreso */
      app.sembrar({rp_logs:{flexiones_pared:[reg(6,"salud_fuerza_a",[[0,10]]),reg(2,"salud_fuerza_a",[[0,7],[0,7]])]}});
      expect(app.w.overloadIndex(9)).toEqual({prog:0,total:1,pct:0,detalle:[{id:"flexiones_pared",ok:false,hoy:0,antes:10,m:"reps"}],sostiene:0});
      /* en el radar: sesiones con todas las series por debajo del rango no
         tienen marca, ni que batir ni sin batir */
      app.sembrar({rp_logs:{flexiones_pared:[reg(40,"salud_fuerza_a",[[0,7]]),reg(30,"salud_fuerza_a",[[0,7]]),
        reg(20,"salud_fuerza_a",[[0,7]]),reg(10,"salud_fuerza_a",[[0,7]])]}});
      expect(app.w.stalled()).toEqual([]);});

    test("overloadIndex cuenta flexiones_pared de 10 a 12 reps como progreso, con bandas y peso corporal en el total",app=>{
      limpio(app,{rp_logs:{
        flexiones_pared:[reg(6,"salud_fuerza_a",veces(2,0,10)),reg(2,"salud_fuerza_a",veces(2,0,12))],
        remo_banda:[reg(5,"salud_fuerza_b",veces(2,0,12)),reg(1,"salud_fuerza_b",veces(2,0,12))],
        press_hombro_db:[reg(6,"salud_fuerza_a",veces(2,2,10)),reg(2,"salud_fuerza_a",veces(2,2,11))]}});
      const o=app.w.overloadIndex(9);
      expect(det(o,"flexiones_pared")).toEqual({id:"flexiones_pared",ok:true,hoy:12,antes:10,m:"reps"});
      expect(det(o,"remo_banda")).toEqual({id:"remo_banda",ok:false,hoy:12,antes:12,m:"reps"});
      expect([det(o,"press_hombro_db").ok,det(o,"press_hombro_db").m]).toEqual([true,"e1"]);
      expect([o.prog,o.total,o.pct]).toEqual([2,3,67]);
      /* hasta v35 solo contaba el de mancuerna: en e1RM las de 0 kg son 0 */
      expect(app.w.bestE1("flexiones_pared",reg(2,"salud_fuerza_a",veces(2,0,12)))).toBe(0);
      /* y Progreso dice la misma cifra */
      app.progreso("ejercicios");
      const ct=app.$$("#progBody .cthead").find(x=>x.textContent.indexOf("Progresaste")>=0);
      expect(ct&&[ct.querySelector(".ct").textContent,ct.querySelector(".delta").textContent]).toEqual(["Progresaste en 2 de 3","67 %"]);});
    test("con los datos de casa el total suma bandas y peso corporal a las mancuernas: 7 de 9 en masa, 7 de 7 en salud",app=>{
      /* lunes y miercoles cada semana: la ultima de cada una cae siempre en
         los 9 dias, y la anterior lleva una rep menos en todo menos en las dos
         de banda, que se quedan en 12 (su tope). En masa, como en HU-17 */
      const D=F.madre();D.rp_prefs.goal="masa";limpio(app,D);
      let o=app.w.overloadIndex(9);const m={};o.detalle.forEach(d=>{m[d.id]=d.m;});
      expect(m).toEqual({sentadilla_silla:"reps",zancada_estatica:"reps",flexiones_pared:"reps",press_hombro_db:"e1",
        abduccion_banda:"reps",remo_banda:"reps",peso_muerto_rumano_db:"e1",remo_db:"e1",elevaciones_laterales:"e1"});
      expect([o.prog,o.total,o.sostiene]).toEqual([7,9,0]);
      app.progreso("ejercicios");
      expect(app.texto("#progBody")).toContain("Progresaste en 7 de 9");
      expect(app.texto("#progBody")).not.toContain("Mantienes");
      /* con su objetivo, salud: mantenerse en el tope es sostener, ni progreso
         ni en el total (revision del Sprint 2, M5), y Progreso lo dice */
      limpio(app,F.madre());
      o=app.w.overloadIndex(9);
      expect([o.prog,o.total,o.sostiene]).toEqual([7,7,2]);
      expect(o.detalle.filter(d=>d.m==="reps").map(d=>d.id).sort()).toEqual(["flexiones_pared","sentadilla_silla","zancada_estatica"]);
      app.progreso("ejercicios");
      expect(app.texto("#progBody")).toContain("Progresaste en 7 de 7");
      expect(app.texto("#progBody")).toContain("Mantienes 2 ejercicios en el tope del rango.");});

    test("stalled marca remo_banda: 4 sesiones en 8 semanas y las 3 ultimas sin superar su mejor marca en reps",app=>{
      const S=[[40,[[0,12],[0,11]]],[30,[[0,11],[0,11]]],[20,[[0,12],[0,10]]],[10,[[0,10],[0,10]]]],
        logs=a=>({rp_logs:{remo_banda:a.map(([n,x])=>reg(n,"salud_fuerza_b",x))}});
      limpio(app,logs(S));
      expect(app.w.stalled()).toEqual([{id:"remo_banda",name:"Remo con banda",sesiones:4,m:"reps",mejor:12}]);
      /* hasta v35 no lo veia: en e1RM las cuatro valen 0 */
      expect(app.leer("rp_logs").remo_banda.map(r=>app.w.bestE1("remo_banda",r))).toEqual([0,0,0,0]);
      /* superar la marca en la ultima lo saca del radar */
      app.sembrar(logs(S.slice(0,3).concat([[10,[[0,13]]]])));
      expect(app.w.stalled()).toEqual([]);
      /* con la primera fuera de las 8 semanas quedan 3: aun no hay radar */
      app.sembrar(logs([[60,S[0][1]]].concat(S.slice(1))));
      expect(app.w.stalled()).toEqual([]);});
    test("la fila del radar de un ejercicio sin peso dice su marca en reps; la de uno con peso, no",app=>{
      const n=[40,30,20,10];
      limpio(app,{rp_logs:{
        remo_banda:[[[0,12]],[[0,11]],[[0,12]],[[0,10]]].map((x,i)=>reg(n[i],"salud_fuerza_b",x)),
        remo_db:[[[2,12]],[[2,11]],[[2,12]],[[2,10]]].map((x,i)=>reg(n[i],"salud_fuerza_b",x))}});
      expect(app.w.stalled().map(x=>[x.id,x.m])).toEqual([["remo_banda","reps"],["remo_db","e1"]]);
      expect(radar(app)).toEqual([["Remo con banda","12 reps · 4 entrenos"],["Remo con mancuerna","4 entrenos"]]);});

    test("de 0 a 1 kg (sentadilla_silla) la sobrecarga no lo cuenta ni como progreso ni como retroceso",app=>{
      const L=(a,b)=>({rp_logs:{sentadilla_silla:[reg(6,"salud_fuerza_a",a),reg(2,"salud_fuerza_a",b)],
        flexiones_pared:[reg(6,"salud_fuerza_a",veces(2,0,10)),reg(2,"salud_fuerza_a",veces(2,0,11))]}});
      limpio(app,L(veces(2,0,12),veces(2,1,10)));
      let o=app.w.overloadIndex(9);
      expect(o.detalle.map(d=>d.id)).toEqual(["flexiones_pared"]);
      expect([o.prog,o.total]).toEqual([1,1]);
      /* en e1RM, como hasta v35, pasar de 0 a 1 kg salia progreso: de 0 a algo */
      expect(app.w.bestE1("sentadilla_silla",series(veces(2,0,12)))).toBe(0);
      expect(app.w.bestE1("sentadilla_silla",series(veces(2,1,10)))).toBeGreaterThan(0);
      /* y volver a 0 kg tampoco cuenta como no haber progresado */
      app.sembrar(L(veces(2,1,10),veces(2,0,12)));
      o=app.w.overloadIndex(9);
      expect(o.detalle.map(d=>d.id)).toEqual(["flexiones_pared"]);
      expect([o.prog,o.total]).toEqual([1,1]);});
    test("en el radar, las sesiones de la otra medida no son marca que batir ni sesion sin batirla",app=>{
      const L=a=>({rp_logs:{sentadilla_silla:a.map(([n,w,r])=>reg(n,"salud_fuerza_a",veces(2,w,r)))}});
      /* dos con 1 kg y tres sin peso: en e1RM las tres sin peso valian 0 y
         «no superaban» la marca. Sin peso solo hay tres: aun no hay radar */
      limpio(app,L([[38,1,12],[31,1,12],[24,0,12],[17,0,12],[10,0,12]]));
      expect(app.w.stalled()).toEqual([]);
      /* cuatro sin peso que no superan su marca (14), con una de 1 kg en medio:
         estancado en reps, y las sesiones que cuenta son esas cuatro */
      app.sembrar(L([[38,0,14],[31,1,10],[24,0,12],[17,0,12],[10,0,13]]));
      expect(app.w.stalled()).toEqual([{id:"sentadilla_silla",name:"Sentarse y levantarse",sesiones:4,m:"reps",mejor:14}]);
      /* la ultima con peso: se mide en e1RM y solo hay una sesion asi */
      app.sembrar(L([[38,0,14],[31,0,12],[24,0,12],[17,0,13],[10,1,10]]));
      expect(app.w.stalled()).toEqual([]);});
  });

  /* ---------- el peso corporal en los fondos con lastre (HU-51) ----------
     Lo que mide fuerza suma al lastre el ultimo pesaje hasta ese dia; los kg
     levantados y la propuesta de peso, no. Sin pesajes, todo como antes. */
  escenario("Lógica · el peso corporal cuenta en los fondos (HU-51)",F.vacio,()=>{
    const FP="fondos_paralelas",PB="press_banca_db",f=F.fecha,K="gym_empuje",
      pesos=l=>l.map(([n,kg])=>({date:f(n),kg:kg})),e1=(kg,r)=>kg*(1+r/30),
      pon=(app,L,bw,goal)=>{limpio(app,Object.assign({rp_logs:L,rp_prefs:{goal:goal||"masa"}},bw?{rp_bw:pesos(bw)}:{}));app.ev("curRoutine="+JSON.stringify(K));},
      fondos=(...l)=>({[FP]:l.map(([n,...s])=>reg(n,K,s))}),
      /* lo mismo como si los fondos no contaran el cuerpo: lo de antes */
      sinCuerpo=(app,fn)=>{const e=app.ev("EX")[FP];expect(e.bw).toBe(true);delete e.bw;try{return fn();}finally{e.bw=true;}};

    test("pesoEn: el último pesaje hasta ese día; antes del primero, el primero; sin pesajes, 0",app=>{
      pon(app,{},[[3,74],[20,72.4],[40,70]]);const p=n=>app.w.pesoEn(f(n));
      expect([p(41),p(90),p(40),p(39),p(21),p(20),p(4),p(3),p(0)]).toEqual([70,70,70,70,70,72.4,72.4,74,74]);
      /* un pesaje nuevo cuenta desde ya */
      app.w.jset("rp_bw",pesos([[3,74],[0,80]]));expect([p(1),p(0)]).toEqual([74,80]);
      app.w.jset("rp_bw",[null,7,{date:"ayer",kg:99},{date:f(2)},{date:f(2),kg:"x"},{date:f(2),kg:-4},{kg:60},{date:f(5),kg:71}]);expect([p(9),p(0)]).toEqual([71,71]);
      [{},"x",7,null].forEach(x=>{app.w.jset("rp_bw",x);expect(p(0)).toBe(0);});
      localStorage.removeItem("rp_bw");expect([p(9),p(0)]).toEqual([0,0]);
      /* solo en lo que lleva bw */
      pon(app,{},[[3,74]]);expect([app.w.cargaEf(FP,5,f(0)),app.w.cargaEf(FP,0,f(0)),app.w.cargaEf(PB,20,f(0)),app.w.cargaEf("no_existe",5,f(0))]).toEqual([79,74,20,5]);});
    test("exSeries y bestE1: el lastre más el pesaje de esa fecha; volumen y reps, como siempre",app=>{
      pon(app,fondos([30,[0,8],[0,10]],[10,[5,8],[2.5,12]],[1,[5,8]]),[[40,70],[20,72.4],[3,74]]);
      const v=m=>app.w.exSeries(FP,m).data.map(x=>x.v),r1=x=>Math.round(x*10)/10,L=app.leer("rp_logs")[FP];
      expect(v("w")).toEqual([70,77.4,79]);
      expect(v("e1rm")).toEqual([e1(70,10),Math.max(e1(77.4,8),e1(74.9,12)),e1(79,8)].map(r1));
      expect(v("vol")).toEqual([0,70,40]);expect(v("reps")).toEqual([10,12,8]);
      expect(L.map(r=>r1(app.w.bestE1(FP,r)))).toEqual(v("e1rm"));
      /* de 0 a 5 kg no hay salto: lo que cambia es el lastre */
      expect(v("w")[1]/v("w")[0]).toBeLessThan(1.2);
      /* con menos reps que el minimo del rango no cuenta, como en los demas */
      expect(app.w.bestE1(FP,{date:f(1),sets:[{w:20,reps:app.w.repRange(FP)[0]-1}]})).toBe(0);});
    test("strengthIdx: los fondos sin lastre entran en el índice, y pasar a 5 kg no lo dispara",app=>{
      const L=fondos([40,[0,9]],[30,[0,10]],[20,[0,11]],[2,[5,10],[0,30]]);
      pon(app,L);expect(app.w.strengthIdx()).toBe(null);
      pon(app,L,[[50,70],[10,72]]);const i=app.w.strengthIdx();
      expect(i.n).toBe(1);expect(i.idx).toBeCloseTo(100*e1(77,10)/e1(70,10),6);
      /* solo se pesó al final: las de antes, con ese pesaje, y no con cero */
      pon(app,L,[[1,72]]);expect(app.w.strengthIdx().idx).toBeCloseTo(100*e1(77,10)/e1(72,10),6);});
    test("isPR, prLevel y prKind miden con el lastre más el pesaje",app=>{
      const tres=(w,r,i)=>[app.w.isPR(FP,w,r,i),app.w.prLevel(FP,w,r,i),app.w.prKind(FP,w,r,i)],min=app.w.repRange(FP)[0];
      const L=fondos([5,[0,10]]);
      /* 5 × 8 con 74 kg estima mas que 0 × 10 (79 × 1,267 y 74 × 1,333) */
      pon(app,L,[[9,74]]);expect(min).toBe(8);
      expect([tres(5,8),tres(0,11),tres(0,10),tres(5,7)]).toEqual([[true,2,"Peso máximo"],[true,2,"Más reps"],[false,1,"Más reps"],[true,1,"Peso máximo"]]);
      /* sin pesajes, lo de siempre: a 0 kg no hay 1RM que superar */
      pon(app,L);expect([tres(5,8),tres(0,11)]).toEqual([[true,2,"Peso máximo"],[true,1,"Más reps"]]);
      /* con 10 kg menos, 5 kg de lastre es menos carga que sin el */
      pon(app,L,[[5,80],[0,70]]);expect(tres(5,9)[0]).toBe(false);expect(tres(5,11)).toEqual([true,1,"Peso máximo"]);
      sinCuerpo(app,()=>expect(tres(5,9)).toEqual([true,2,"Peso máximo"]));
      /* «Mejor 1RM est.» tambien: 5 × 12 con 74 kg contra 20 × 8 con 60 */
      pon(app,fondos([5,[20,8]]),[[5,60],[0,74]]);expect(tres(5,12)).toEqual([true,2,"Mejor 1RM est."]);
      sinCuerpo(app,()=>expect(tres(5,12)).toEqual([true,1,"Más reps con 5 kg"]));});
    test("repetir la misma serie pesando más no es un récord, ni en la serie ni en Progreso",app=>{
      const L=fondos([20,[5,8]],[10,[5,8]],[4,[5,8]],[2,[5,9]]);pon(app,L,[[20,70],[10,73],[4,76],[2,76],[0,77]]);
      expect([app.w.isPR(FP,5,8),app.w.isPR(FP,5,9),app.w.isPR(FP,5,10)]).toEqual([false,false,true]);
      const p=app.w.prFeed(30).map(x=>[x.date,x.txt,x.lvl]);expect(p).toEqual([[f(2),"+1 rep a 5 kg",2]]);
      /* y prFeed dice lo mismo que dijo la serie al registrarla */
      pon(app,fondos([5,[0,10]],[0,[0,11]]),[[9,74]]);expect(app.w.prFeed(30).map(x=>[x.txt,x.lvl])).toEqual([["11 reps",2]]);
      pon(app,fondos([5,[0,10]],[0,[5,9]]),[[5,80],[0,70]]);expect(app.w.prFeed(30)).toEqual([]);});
    test("en la propia sesión: la serie de antes cuenta con el peso de hoy, y el récord queda con el lastre",app=>{
      const t=Date.now();limpio(app,{rp_logs:fondos([5,[0,10]]),rp_bw:pesos([[9,74]]),rp_session:{v:1,key:K,date:f(0),startedAt:t,lastAt:t,stepi:0,src:"guided",
        log:{[FP]:[{w:5,reps:8,t:t},{w:5,reps:8,t:t},{w:0,reps:11,t:t}]}}});app.ev("curRoutine="+JSON.stringify(K));app.w.prRecalc(FP);
      expect(app.leer("rp_session").pr).toEqual([{id:FP,w:5,reps:8,lvl:2,i:0,kind:"Peso máximo"},{id:FP,w:0,reps:11,lvl:2,i:2,kind:"Más reps"}]);app.reiniciarMemoria();});
    test("stalled: en masa cuenta el peso que mueves; en salud, bajar de peso con lo mismo no es estancarse",app=>{
      const igual=fondos([40,[5,9]],[30,[5,9]],[20,[5,9]],[10,[5,9]],[3,[5,9]]),st=()=>app.w.stalled().map(x=>[x.id,x.m,x.sesiones]);
      pon(app,igual);expect(st()).toEqual([[FP,"e1",5]]);
      pon(app,igual,[[50,75]]);expect(st()).toEqual([[FP,"e1",5]]);
      pon(app,igual,[[50,72],[15,73],[5,76]]);expect(st()).toEqual([]);
      /* sin lastre y con lastre es la misma medida: no se parte en dos */
      const quita=fondos([40,[5,12]],[30,[5,12]],[20,[0,12]],[10,[0,12]],[3,[0,12]]);
      pon(app,quita);expect(st()).toEqual([]);pon(app,quita,[[50,75]]);expect(st()).toEqual([[FP,"e1",5]]);
      /* HU-113: llenar el rango y poner lastre es lo que pide la app, no estancarse, aunque el 1RM estimado baje un punto */
      const paso=fondos([40,[0,12]],[30,[0,12]],[20,[5,9]],[10,[5,9]],[3,[5,9]]);
      pon(app,paso);expect(st()).toEqual([]);pon(app,paso,[[50,75]]);expect(st()).toEqual([]);
      pon(app,igual,[[50,80],[25,78],[5,76]],"salud");expect(st()).toEqual([]);
      const baja=fondos([40,[5,11]],[30,[5,11]],[20,[5,9]],[10,[5,9]],[3,[5,9]]);
      pon(app,baja,[[50,76],[5,80]],"salud");expect(st()).toEqual([[FP,"e1",5]]);
      pon(app,baja,null,"salud");expect(st()).toEqual([[FP,"e1",5]]);});
    test("la sobrecarga compara las dos sesiones con el mismo peso corporal",app=>{
      const ov=()=>{const o=app.w.overloadIndex(7);return [o.prog,o.total];};
      pon(app,fondos([5,[5,9]],[2,[5,9]]),[[5,74],[2,75]]);expect(ov()).toEqual([0,1]);
      pon(app,fondos([5,[5,9]],[2,[5,10]]),[[5,75],[2,73]]);expect(ov()).toEqual([1,1]);
      pon(app,fondos([5,[0,10]],[2,[5,9]]),[[5,74]]);expect(ov()).toEqual([1,1]);
      pon(app,fondos([5,[0,10]],[2,[5,9]]));expect(ov()).toEqual([0,0]);});

    /* todo lo que mide fuerza, de todos los ejercicios de un juego de datos */
    const mide=app=>{const w=app.w,L=w.loadLogs(),o={idx:[null,7,28,60].map(n=>w.strengthIdx(n==null?null:f(n))),spark:w.strengthSpark(),st:w.stalled(),ov:w.overloadIndex(9),pr:w.prFeed(70)};
      Object.keys(L).forEach(id=>{o[id]=[["w","e1rm","vol","reps"].map(m=>w.exSeries(id,m)),L[id].map(r=>[w.bestE1(id,r),w.perfE(id,r)]),
        [[0,8],[0,14],[2.5,9],[5,8],[60,3]].map(([a,b])=>[w.isPR(id,a,b),w.prLevel(id,a,b),w.prKind(id,a,b)])];});return o;},
      JUEGOS=[["dueño",F.dueno],["madre",F.madre],["dos años",F.dosAnos]];
    JUEGOS.forEach(([nombre,juego])=>{
      test("sin ningún pesaje, exactamente lo mismo que antes ("+nombre+")",app=>{
        const D=juego();delete D.rp_bw;limpio(app,D);const a=mide(app);expect(Object.keys(a).length).toBeGreaterThan(8);
        expect(a).toEqual(sinCuerpo(app,()=>mide(app)));
        limpio(app,Object.assign(D,{rp_bw:[]}));expect(mide(app)).toEqual(a);});
      test("con pesajes, los kg levantados y las propuestas no cambian, y de lo demás solo los fondos ("+nombre+")",app=>{
        limpio(app,juego());const w=app.w,R=app.ev("ROUTINES"),L=w.loadLogs();
        const fijo=()=>({mes:w.monthSummary(w.histRows(),L).match(/<b>[^<]*<\/b><span>levantado<\/span>(<i[^>]*>[^<]*<\/i>)?/)[0],suma:w.sumaSeries(L,()=>true),dias:w.volumeByDate(),
            hoy:Object.keys(R).map(k=>w.effList(k).map(id=>[k,id,w.todayTarget(k,id),w.suggestLoad(id,k)]))}),
          otros=o=>{const x=Object.assign({},o,{ov:o.ov.detalle.filter(d=>d.id!==FP),st:o.st.filter(d=>d.id!==FP),pr:o.pr.filter(p=>p.id!==FP)});["idx","spark",FP].forEach(k=>delete x[k]);return x;};
        const a=fijo(),m=mide(app);let b,n;sinCuerpo(app,()=>{b=fijo();n=mide(app);});
        expect(a).toEqual(b);expect(a.suma.vol).toBeGreaterThan(0);expect(otros(m)).toEqual(otros(n));
        if(L[FP]){expect(JSON.stringify(m[FP])===JSON.stringify(n[FP])).toBe(false);expect(m[FP][0].slice(2)).toEqual(n[FP][0].slice(2));expect(m.idx[0].n).toBe(n.idx[0].n+1);}
        else expect(m).toEqual(n);
        limpio(app);});});

    test("la ficha: se lee el lastre, y dice que la fuerza cuenta el peso corporal",async app=>{
      const L=fondos([9,[0,10]],[2,[5,8]]),cs=()=>app.$("#planBody .exprog .cs").textContent.replace(/\u00a0/g," "),cuerpo=()=>app.$("#planBody").textContent.replace(/\s+/g," ");
      const abre=(bw,m)=>{pon(app,L,bw);if(m)app.w.prefSet("chartMetric",m);app.$('.nav .tab[data-v="progress"]').click();app.progreso("ejercicios");
          Array.from(app.$$("#ejHechos .prrow")).find(x=>x.dataset.ex===FP).click();},cierra=async()=>{app.w.closePlan();await app.hasta(()=>!app.$("#planov").classList.contains("show"),2000,"cerrar la ficha");await app.calma();};
      abre([[20,74]]);expect(cs()).toBe("Récord 79 kg con tu peso corporal · última 5 kg × 8 · 2 entrenos");
      expect(cuerpo()).toContain("Aquí cuenta tu peso corporal más el lastre.");expect(cuerpo()).toContain("5 kgPeso máximo");expect(app.$("#planBody .fses").textContent).toContain("5\u00a0kg\u00a0×\u00a08");await cierra();
      abre([[20,74]],"vol");expect(cs()).toBe("Récord 40 kg · última 5 kg × 8 · 2 entrenos");await cierra();
      abre();expect(cs()).toBe("Récord 5 kg · última 5 kg × 8 · 2 entrenos");expect(cuerpo()).not.toContain("peso corporal");await cierra();limpio(app);});
  });

  /* ---------- records iguales que en v36 (HU-17) ----------
     HU-17 cambia en que se miden la sobrecarga y el estancamiento (perfE), no
     los records: isPR, prLevel y prKind no usan perfE. Que prKind y prLevel
     midan contra todas las series anteriores (e1Previo, revision del Sprint 2)
     no cambia ninguna de estas sondas con dueno y madre. Lo prueba
     una referencia guardada (referencia_records_v36.js): lo que devolvian en
     v36 para cada serie distinta registrada en dueno y madre y para unas
     cuantas alrededor de la ultima marca de cada ejercicio, sin sesion abierta
     y, en madre, con su sesion de hoy (remo_db, tambien por numero de serie).
     Los juegos se generan con el reloj parado, como la referencia de Progreso
     (Pruebas.conReloj y app.enZona), asi que nada depende del dia. Se genero
     una vez con el index.html de v36 (git show 85b4cbe:index.html): en una
     copia del repo con ese index.html, Pruebas.fotoRecords() desde la consola
     del arnes servido (--servir) da el objeto que se guarda. Los fondos se miden
     aqui como entonces, sin el peso corporal: lo que HU-51 les cambia lo
     prueba su escenario, y que a los demas no les cambia nada, tambien. */
  const ZONA_R="Europe/Madrid",AHORA_R="2026-10-14T10:30:00Z";
  /* [id, peso, reps] que se miden: las series registradas y, alrededor de la
     mejor de la ultima sesion, una rep mas y una menos, un salto mas con el
     minimo del rango y con una menos, el tope+2, un salto menos con dos mas
     y sin peso con una mas. A los que solo tienen vistos, sin series, 0 x 10 */
  function sondas(w){const logs=w.loadLogs(),out=[];
    Object.keys(logs).sort().forEach(id=>{const visto={};
      const pon=(kg,r)=>{kg=Math.round(kg*100)/100;if(kg<0||r<1||visto[kg+"x"+r])return;visto[kg+"x"+r]=1;out.push([id,kg,r]);};
      logs[id].forEach(rec=>(rec.sets||[]).forEach(x=>pon(x.w||0,x.reps||0)));
      const ult=logs[id].filter(r=>r.sets&&r.sets.length).pop();
      if(!ult){pon(0,10);return;}
      const top=ult.sets.reduce((a,b)=>((b.w||0)>(a.w||0)||((b.w||0)===(a.w||0)&&(b.reps||0)>(a.reps||0)))?b:a);
      const kg=top.w||0,r=top.reps||0,st=kg>0?w.loadStep(kg):1,rng=w.repRange(id);
      [[kg,r+1],[kg,r-1],[kg+st,rng[0]],[kg+st,rng[0]-1],[kg,rng[1]+2],[kg-st,r+2],[0,r+1]].forEach(([a,b])=>pon(a,b));});
    return out;}
  function tablaRecords(w,rutina,ids,porNumero){const o={};
    sondas(w).forEach(([id,kg,r])=>{if(ids&&ids.indexOf(id)<0)return;
      (porNumero||[undefined]).forEach(i=>{o[id+" "+kg+"x"+r+(i==null?"":" #"+i)+(rutina?" @"+rutina:"")]=
        [w.isPR(id,kg,r,i),w.prLevel(id,kg,r,i),w.prKind(id,kg,r,i)];});});
    return o;}
  async function fotoRecords(app,juego,sesion){let r;
    const fp=app.ev("EX").fondos_paralelas,bw=fp.bw;delete fp.bw;
    try{await app.enZona(ZONA_R,()=>{app.reiniciarMemoria();app.sembrar(Pruebas.conReloj(ZONA_R,AHORA_R,juego));
      const w=app.w;r={hoy:w.today(),sin:tablaRecords(w,null)};
      if(sesion){app.ev("curRoutine="+JSON.stringify(sesion.k));
        r.con=Object.assign(tablaRecords(w,sesion.k),tablaRecords(w,sesion.k,sesion.ids,[0,1,2]));}
      app.reiniciarMemoria();},AHORA_R);}finally{if(bw)fp.bw=bw;}
    return r;}
  const JUEGOS_R=[["dueno",F.dueno],["madre",F.madre,{k:"salud_fuerza_b",ids:["remo_db"]}]];
  Pruebas.fotoRecords=async()=>{const o={};for(const [n,j,s] of JUEGOS_R)o[n]=await fotoRecords(Pruebas.app,j,s);return JSON.stringify(o);};
  escenario("Lógica · récords iguales que en v36 (referencia guardada)",F.vacio,()=>{
    JUEGOS_R.forEach(([nombre,juego,sesion])=>{
      test("isPR, prLevel y prKind devuelven lo mismo que en v36 ("+nombre+")",async app=>{
        /* HU-122: la referencia, entera, sin la regla del dia ligero. Con ella, lo unico que cambia es lo que deja de
           celebrarse: «mas reps» (nivel 1) con menos kilos que en la otra rutina */
        const ref=REFERENCIA_RECORDS_V36[nombre],w=app.w,nota=await fotoRecords(app,juego,sesion),orig=w.floja;let r;
        w.floja=()=>false;try{r=await fotoRecords(app,juego,sesion);}finally{w.floja=orig;}
        ["sin"].concat(sesion?["con"]:[]).forEach(c=>Object.keys(ref[c]).filter(x=>JSON.stringify(nota[c][x])!==JSON.stringify(ref[c][x])).forEach(x=>{
          expect({[x]:nota[c][x]}).toEqual({[x]:[false].concat(ref[c][x].slice(1))});expect([x,ref[c][x][1],/^Más reps( con|$)/.test(ref[c][x][2])]).toEqual([x,1,true]);}));
        expect(r.hoy).toBe("2026-10-14");
        ["sin"].concat(sesion?["con"]:[]).forEach(c=>{const k=Object.keys(ref[c]);
          /* que la comparacion no sea entre vacios: hay records y no records, y de los dos niveles */
          const v=k.map(x=>ref[c][x]);
          expect(v.filter(x=>x[0]).length).toBeGreaterThan(5);expect(v.filter(x=>!x[0]).length).toBeGreaterThan(5);
          expect(v.filter(x=>x[1]===2).length).toBeGreaterThan(0);
          k.forEach(x=>expect({[x]:r[c][x]}).toEqual({[x]:ref[c][x]}));
          expect(Object.keys(r[c]).sort()).toEqual(k.sort());});
        app.sembrar(F.vacio);});});
  });

  /* ---------- compartir la sesion como texto (HU-32) ---------- */
  escenario("Lógica · el texto de la sesión para compartir (HU-32)",F.vacio,()=>{
    const K="salud_fuerza_a",T=F.momento(0,18,30),t=T.getTime(),HOY=F.fecha(0);
    const EMOJI=/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
    const rec=(sets,o)=>[Object.assign({date:HOY,sets:sets,k:K,t:t},o||{})];
    /* sentarse y levantarse, sin peso; press con peso de coma; dos solo con visto */
    const datos=()=>({rp_logs:{
      press_hombro_db:rec([{w:2.5,reps:12,t:t+9e5},{w:2.5,reps:11,t:t+1e6}],{note:"molestaba el hombro"}),
      sentadilla_silla:rec([{w:0,reps:12,t:t+3e5},{w:0,reps:10,t:t+4e5}]),
      marcha_sitio:rec([],{checked:true}),respiracion_diafragmatica:rec([],{checked:true})},
      rp_bw:[{date:HOY,kg:71.3}],rp_notes:{press_hombro_db:"codos a 45 grados"}});
    const hist=o=>Object.assign({key:K,name:"Casa — Fuerza A",iso:T.toISOString(),day:"lunes",date:HOY.split("-").reverse().join("/"),time:"18:30",
      sets:4,vol:58,exDone:4,exTotal:12,dur:28,ids:["press_hombro_db","sentadilla_silla","marcha_sitio","respiracion_diafragmatica"],
      pr:[{id:"press_hombro_db",w:2.5,reps:12,kind:"Peso máximo"}]},o||{});
    const LINEAS=["Marcha en el sitio: hecho","Sentarse y levantarse: 12 reps, 10 reps",
      "Press de hombro con mancuernas: 2,5 kg c/u × 12, 2,5 kg c/u × 11 · récord","Respiración diafragmática: hecho"];
    test("sessionShareText: rutina, minutos, ejercicios y series, y una línea por ejercicio en el orden de la rutina",app=>{limpio(app,datos());
      const N=app.ev("EX");expect([N.marcha_sitio.name,N.respiracion_diafragmatica.name].map(x=>x+": hecho")).toEqual([LINEAS[0],LINEAS[3]]);
      expect(app.w.sessionShareText(hist()).split("\n")).toEqual(["Casa — Fuerza A · 28 min · 4 ejercicios · 4 series"].concat(LINEAS));});
    test("es texto plano: sin HTML, emojis, notas ni peso corporal, y un nombre con saltos no parte la línea",app=>{limpio(app,datos());
      const x=app.w.sessionShareText(hist({name:"Casa\n —\tFuerza  A"}));
      expect(x.split("\n")[0]).toBe("Casa — Fuerza A · 28 min · 4 ejercicios · 4 series");
      expect(x).not.toMatch(EMOJI);expect(x).not.toMatch(/[<>]|&\w+;|svg/);
      expect(x).not.toMatch(/hombro\b(?! con mancuernas)|45 grados|71/);});
    test("en singular y sin lo que no hay: una sesión de solo vistos, y un ejercicio",app=>{
      limpio(app,{rp_logs:{marcha_sitio:rec([],{checked:true})}});
      expect(app.w.sessionShareText(hist({sets:0,vol:0,exDone:1,dur:0,pr:[]}))).toBe("Casa — Fuerza A · 1 ejercicio\nMarcha en el sitio: hecho");
      limpio(app,{rp_logs:{press_hombro_db:rec([{w:2,reps:12}])}});
      expect(app.w.sessionShareText(hist({sets:1,exDone:1,dur:9,pr:[]}))).toBe("Casa — Fuerza A · 9 min · 1 ejercicio · 1 serie\nPress de hombro con mancuernas: 2 kg c/u × 12");});
    test("con sesiones de v35 o más viejas (sin dur, sin pr, sin series ni ejercicios contados) y con datos raros no sale undefined ni NaN",app=>{limpio(app,datos());
      const sinPr=LINEAS.map(x=>x.replace(" · récord","")),quita=(...k)=>{const e=hist();k.forEach(x=>delete e[x]);return e;};
      expect(app.w.sessionShareText(quita("dur","pr")).split("\n")).toEqual(["Casa — Fuerza A · 4 ejercicios · 4 series"].concat(sinPr));
      expect(app.w.sessionShareText(quita("dur","pr","sets","vol","exDone","exTotal","ids")).split("\n")).toEqual(["Casa — Fuerza A · 4 ejercicios · 4 series"].concat(sinPr));
      [hist({pr:"x",dur:"nada",sets:"muchas",exDone:null}),hist({pr:[null,{}],name:null}),hist({date:null}),hist({iso:null})].forEach(e=>
        expect(app.w.sessionShareText(e)).not.toMatch(/undefined|NaN|null/));
      expect(app.w.sessionShareText(null)).toBe("");});
    [["dueno",F.dueno],["madre",F.madre]].forEach(([n,f])=>test("todo el historial de v35 de "+n+": texto limpio, con las cifras guardadas y las series de ese día",app=>{
      const D=f();limpio(app,D);const antes=app.foto();expect(D.rp_history.length).toBeGreaterThan(10);
      D.rp_history.forEach(e=>{const l=app.w.sessionShareText(e).split("\n");
        expect(l[0]).toBe([e.name,e.dur+" min",e.exDone+" ejercicios",e.sets?e.sets+" series":""].filter(Boolean).join(" · "));
        expect(l.length-1).toBe(e.exDone);
        expect(l.slice(1).join("\n").split(/ × | reps/).length-1).toBe(e.sets);
        expect(l.join("\n")).not.toMatch(/undefined|NaN|null|[<>]/);});
      expect(app.foto()).toEqual(antes);limpio(app);}));
  });

  /* HU-144: una hora, tres dias por semana o cuatro. Los minutos son los de la app (minutosDe) */
  /* con una de mas de una hora: a la de la app, a 60 minutos no le sobra nada (HU-144) */
  escenario("Lógica central · el recorte de una larga, paso a paso (HU-47)",Fixtures.largo(Fixtures.vacio),()=>{
    test("calculaRecorte: los pasos de Empuje, uno a uno, y las series desde el final",app=>{limpio(app);
      const K="gym_empuje",pasos=n=>app.w.calculaRecorte(K,n),SEC=["elevacion_pantorrilla","remo_maquina"];
      /* basta el bloque secundario: el paso siguiente no se da */
      expect(pasos(60)).toEqual({min:60,quitar:SEC.slice().reverse(),series:{}});
      /* la caminadora y lo que no prepara el press ni los fondos, del ultimo al primero, antes de tocar una serie */
      const c=pasos(55);expect([c.quitar.sort(),c.series,c.cardioMin]).toEqual([SEC.concat("rotacion_externa_db").sort(),{},3]);
      /* los circulos se quedan: sin ellos serian menos de 5 minutos. Las flexiones inclinadas preparan el press */
      const d=pasos(49);expect([d.quitar.sort(),d.cardioMin]).toEqual([SEC.concat("rotacion_externa_db","wall_angels").sort(),3]);
      /* cabe antes de llegar al tercero: los del final van con una menos y los de delante, enteros */
      const orden=["cruce_poleas","press_hombro_db","elevaciones_laterales","extension_triceps_sobrecabeza_polea","extension_triceps_polea"],con=orden.filter(id=>d.series[id]);
      expect(con.length>0&&con.length<orden.length).toBe(true);expect(con).toEqual(orden.slice(-con.length));con.forEach(id=>expect(d.series[id]).toBe(app.w.dose(K,id).sets-1));
      /* a 30: fuera los dos de triceps y el cruce, que repiten lo del press y los fondos. El hombro, frontal y lateral, se queda */
      const e=pasos(30);orden.forEach(id=>expect([id,e.quitar.indexOf(id)>=0]).toEqual([id,/cruce|triceps/.test(id)]));
      /* a 20 no caben los dos: sale el frontal, que en el press y en los fondos trabaja de rebote mas que el lateral en ninguno */
      const f=pasos(20);expect([f.quitar.indexOf("press_hombro_db")>=0,f.quitar.indexOf("elevaciones_laterales")]).toEqual([true,-1]);
      /* sin que haga falta, nada */
      expect(app.w.calculaRecorte("postura_movilidad",20)).toEqual({min:20,quitar:[],series:{}});});
  });

  escenario("Las tres del gimnasio, en una hora (HU-144)",Fixtures.vacio,()=>{
    const G=["gym_empuje","gym_pierna","gym_tiron"];
    test("ninguna pasa de 60 minutos ni se queda corta",app=>{
      G.forEach(k=>{const m=app.w.estMinutes(k,null);expect([k,m<=60,m>=50]).toEqual([k,true,true]);});});
    test("en tres dias, 10 series o mas para lo grande y 6 para el resto",app=>{
      const M=app.ev("MUSC"),v={};
      G.forEach(k=>{const r=app.ev("ROUTINES."+k);r.list.filter(x=>r.warm.indexOf(x)<0).forEach(x=>
        Object.keys(M[x]).forEach(z=>{v[z]=(v[z]||0)+M[x][z]*app.w.dose(k,x).sets;}));});
      ["pecho","espalda","cuadriceps","biceps"].forEach(z=>expect([z,v[z]>=10]).toEqual([z,true]));
      ["triceps","delt_lateral","delt_posterior","gluteo","isquios","gemelo"].forEach(z=>expect([z,v[z]>=6]).toEqual([z,true]));});
    test("lo que salio sigue a mano en los extras, y ninguno esta dos veces",app=>{
      const E={gym_empuje:["extension_triceps_polea","elevacion_pantorrilla"],gym_pierna:["curl_femoral","elevaciones_laterales","pec_deck_inverso"],gym_tiron:["curl_predicador"]};
      G.forEach(k=>{const r=app.ev("ROUTINES."+k);E[k].forEach(x=>expect([x,r.extras.indexOf(x)>=0]).toEqual([x,true]));
        expect(r.extras.filter(x=>r.list.indexOf(x)>=0)).toEqual([]);});});
    test("un cambio «Siempre» de un puesto que salió no se cuela al volver a agregarlo",app=>{
      app.sembrar({rp_swaps:{gym_empuje:{extension_triceps_polea:"press_frances",press_banca_db:"flexiones"}}});app.w.mergeCustom();
      expect(app.w.effList("gym_empuje").indexOf("press_frances")).toBe(-1);
      expect(app.w.ponEnRutina("gym_empuje","extension_triceps_polea").ok).toBe(true);
      const l=app.w.effList("gym_empuje");
      expect([l.includes("extension_triceps_polea"),l.includes("press_frances"),l.includes("flexiones"),l.includes("press_banca_db")]).toEqual([true,false,true,false]);
      /* ni uno de «solo hoy» */
      app.sembrar({rp_session:{v:1,key:"gym_empuje",date:Fixtures.fecha(0),startedAt:Date.now()-6e5,lastAt:Date.now()-6e4,src:"routine",log:{press_banca_db:[{w:20,reps:8}]},swapHoy:{extension_triceps_polea:"press_frances"}}});app.w.mergeCustom();
      expect(app.w.ponEnRutina("gym_empuje","extension_triceps_polea").ok).toBe(true);const h=app.w.effList("gym_empuje");
      expect([h.includes("extension_triceps_polea"),h.includes("press_frances")]).toEqual([true,false]);
      app.sembrar({});app.w.mergeCustom();});
    test("lo que se pregunta de un ejercicio que salió se contesta con lo suyo",async app=>{
      const s=[{w:40,reps:13}];app.sembrar({rp_logs:{curl_femoral:[{date:Fixtures.fecha(3),k:"gym_pierna",t:1,sets:s}],curl_barra:[{date:Fixtures.fecha(3),k:"gym_tiron",t:1,sets:s}]}});app.w.mergeCustom();await app.w.entCarga();
      const q="¿cuánto llevo de curl femoral?";expect(app.w.entBusca(q,[])).toEqual(["curl_femoral"]);
      /* con Pierna delante gana el de su lista, que no tiene registros: los dos */
      app.w.openRoutine("gym_pierna");expect(app.w.entBusca(q,[]).sort()).toEqual(["curl_femoral","curl_femoral_sentado"]);
      /* con una sola palabra no se salta a otro musculo por tenerlos */
      expect(app.w.entBusca("¿cuánto pongo en el curl?",[])).toEqual(["curl_femoral_sentado"]);
      expect(app.w.entBusca("¿cuánto llevo de curl femoral sentado?",[])).toEqual(["curl_femoral_sentado"]);app.sembrar({});});
  });
  /* quien actualiza con el entreno a medias: lo hecho de lo que salio de la lista (HU-144) */
  escenario("La lista de la app cambia con un entreno a medias (HU-144)",()=>{const h=Fixtures.fecha(0);
    return {rp_session:{v:1,key:"gym_empuje",date:h,startedAt:Date.now()-18e5,lastAt:Date.now()-6e4,src:"routine",log:{press_banca_db:[{w:20,reps:8},{w:20,reps:8}],extension_triceps_polea:[{w:15,reps:12},{w:15,reps:12}]}},rp_checks:{[h]:{gym_empuje:{elevacion_pantorrilla:1}}}};},()=>{
    test("lo ya hecho sigue a la vista y cuenta, y no hay más hechos que ejercicios",app=>{
      const l=app.w.effList("gym_empuje"),st=app.w.sessStats("gym_empuje");
      expect([l.includes("extension_triceps_polea"),l.includes("elevacion_pantorrilla"),l.length]).toEqual([true,true,14]);
      expect([st.sets,st.exDone,st.exTotal]).toEqual([4,3,14]);
      app.w.openRoutine("gym_empuje");expect(app.texto("#view-routine")||app.doc.body.textContent).toContain(app.ev("EX.extension_triceps_polea.name"));});
  });
})();
