/* HU-47 · «¿Menos tiempo?»: la rutina recortada solo para hoy.
   rp_session.recorte {min, quitar, series, cardioMin} se calcula al elegirlo y
   vive en la sesion: el programa no se toca y mañana la rutina vuelve entera.
   El orden del recorte se comprueba en pruebas_logica.js y la copia en
   pruebas_datos.js; aqui, con que se combina, como se cierra y la pantalla. */
(function(){
  const F=Fixtures,HOY=F.fecha(0),AYER=F.fecha(1);
  const E="gym_empuje",T="gym_tiron",Q="salud_equilibrio",B="salud_fuerza_b";
  const PB="press_banca_db",FP="fondos_paralelas",EL="elevaciones_laterales",EP="extension_triceps_polea",ES="extension_triceps_sobrecabeza_polea";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const ids=(app,k,t)=>app.w.effList(k,t),rec=app=>(app.leer("rp_session")||{}).recorte;
  const siembra=(app,D)=>{app.reiniciarMemoria();app.sembrar(typeof D==="function"?D():D||{});app.w.mergeCustom();};
  /* una sesion de hoy de k con las series de log y los vistos de ck */
  const sesion=(k,log,extra)=>{const t=F.inicio(20),o={};Object.keys(log||{}).forEach(id=>{o[id]=log[id].map((x,i)=>({w:x[0],reps:x[1],t:t+60000*(i+1)}));});
    return Object.assign({v:1,key:k,date:HOY,startedAt:t,lastAt:t+300000,stepi:0,src:"guided",log:o},extra||{});};
  const sinHoy=D=>{delete D.rp_session;delete D.rp_checks;return D;};
  const hoja=app=>app.$("#planov").classList.contains("show"),sinHoja=app=>app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
  const fila=(app,t)=>app.$$("#planBody .planopt").find(x=>txt(x).indexOf(t)===0);
  /* el chip, la fila t y la hoja cerrada, como con el dedo */
  const elige=async(app,t)=>{app.$("#menosT").click();expect(hoja(app)).toBe(true);await app.espera(320);const f=fila(app,t);if(!f)throw new Error("no se ofrece «"+t+"»: "+txt(app.$("#planBody")));
    f.click();await sinHoja(app);await app.espera(620);app.calma();};
  const sinSitio=async(app,fn)=>{const S=app.w.Storage.prototype,orig=S.setItem;S.setItem=function(){throw new app.w.DOMException("sin espacio","QuotaExceededError");};
    try{await fn();}finally{S.setItem=orig;}};
  const claves=(app,l)=>l.map(k=>localStorage.getItem(k));
  const PROGRAMA=["rp_doses","rp_swaps","rp_extras","rp_rutinas","rp_excluidos"];

  escenario("¿Menos tiempo? · con lo que ya cambia la lista de hoy (HU-47)",F.dueno,()=>{
    test("en Casa nunca se quitan el equilibrio a una pierna ni la caminata del granjero, ni con su sitio ocupado hoy por otro",app=>{
      const N=["equilibrio_unipodal","caminata_granjero"];
      siembra(app,()=>sinHoy(F.madre()));expect(app.w.opcionesRecorte(Q).map(x=>x.min)).toEqual([20]);
      expect(app.w.ponRecorte(Q,20)).toBe(true);N.forEach(id=>expect(ids(app,Q)).toContain(id));expect(app.w.estMinutes(Q)<=20).toBe(true);
      /* con mas series y agregados, el recorte tiene que ir mucho mas lejos: tampoco */
      const L=app.ev("ROUTINES")[Q].list,dosis=Object.fromEntries(L.map(id=>[id,{sets:3}]));
      const larga=()=>Object.assign(sinHoy(F.madre()),{rp_doses:{[Q]:dosis},rp_extras:{[Q]:["curl_biceps_db","remo_db"]}});siembra(app,larga);
      expect(app.w.estMinutes(Q)).toBeGreaterThan(45);
      [45,30,20].forEach(n=>{const rc=app.w.calculaRecorte(Q,n);if(rc)N.forEach(id=>expect([n,rc.quitar.indexOf(id)]).toEqual([n,-1]));});
      expect(app.w.calculaRecorte(Q,30).quitar.length).toBeGreaterThan(0);
      /* hoy se hace otro en su sitio: el hueco sigue siendo el suyo */
      siembra(app,larga);app.ev("curRoutine='"+Q+"'");
      const otro="encogimientos_db";expect(!!app.ev("EX")[otro]).toBe(true);
      expect(app.w.cambiaEj(Q,"caminata_granjero",otro,true)).toBe(true);expect(app.w.ponRecorte(Q,30)).toBe(true);expect(ids(app,Q)).toContain(otro);expect(rec(app).quitar.indexOf("caminata_granjero")).toBe(-1);
      app.reiniciarMemoria();});
    test("vive en rp_session: el programa no cambia, y al día siguiente la rutina vuelve entera",app=>{
      siembra(app,()=>sinHoy(F.dueno()));const l=ids(app,E),m=app.w.estMinutes(E),p=claves(app,PROGRAMA);
      expect(app.w.ponRecorte(E,30)).toBe(true);
      expect(rec(app).min).toBe(30);expect(app.leer("rp_session").date).toBe(HOY);expect(ids(app,E).length<l.length).toBe(true);
      expect(claves(app,PROGRAMA)).toEqual(p);
      /* − y + en una recortada: solo hoy, en la primera y en una con series de menos */
      expect(app.w.ponRecorte(E,45)).toBe(true);app.w.openRoutine(E);const menos=ids(app,E).filter(id=>rec(app).series[id])[0];expect(!!menos).toBe(true);[PB,menos].forEach(id=>{
        app.w.startRoutine(id);const n=app.w.doseHoy(E,id).sets;app.w.gAdjSets(1);expect([id,app.w.doseHoy(E,id).sets]).toEqual([id,n+1]);});
      expect(claves(app,PROGRAMA)).toEqual(p);
      /* otra rutina no se entera */
      expect(app.w.recorteDe(app.w.sesionDe(T))).toBe(null);expect(app.w.estMinutes(T,null)).toBe(app.w.estMinutes(T));
      /* mañana: la misma sesion guardada, con la fecha de ayer */
      const s=app.leer("rp_session");s.date=AYER;app.reiniciarMemoria();localStorage.setItem("rp_session",JSON.stringify(s));
      expect(ids(app,E)).toEqual(l);expect(app.w.estMinutes(E)).toBe(m);
      expect(l.map(id=>app.w.doseHoy(E,id).sets)).toEqual(l.map(id=>app.w.dose(E,id).sets-(id==="press_hombro_db"?1:0)));
      app.reiniciarMemoria();});
    test("con un ejercicio que no haces: parte de la lista ya filtrada, y volver a incluirlo o excluir otro sigue valiendo",app=>{
      /* sin el cruce de poleas ni sus alternativas: queda oculto */
      const X=["cruce_poleas","aperturas_db","pec_deck"],no=l=>Object.fromEntries(l.map(id=>[id,{date:AYER,motivo:"gusto"}]));
      siembra(app,()=>Object.assign(sinHoy(F.dueno()),{rp_excluidos:no(X)}));
      expect(app.w.ponRecorte(E,45)).toBe(true);const l=ids(app,E);
      X.forEach(id=>{expect(l.indexOf(id)).toBe(-1);expect(rec(app).quitar.indexOf(id)).toBe(-1);});
      expect(app.w.estMinutes(E)<=45).toBe(true);
      /* excluir uno que se hace hoy: entra su alternativa, con las series recortadas */
      siembra(app,()=>sinHoy(F.dueno()));expect(app.w.ponRecorte(E,45)).toBe(true);
      const n=rec(app).series[ES],a=ids(app,E);expect(n).toBe(app.w.dose(E,ES).sets-1);
      expect(app.w.excluir([ES],"gusto")).toBe(true);
      expect(ids(app,E)).toEqual(a.map(id=>id===ES?"extension_triceps_db":id));expect(app.w.doseHoy(E,"extension_triceps_db").sets).toBe(n);
      /* excluir uno que hoy ya estaba fuera no lo trae de vuelta */
      const f=app.w.listaEntera(E).filter(id=>ids(app,E).indexOf(id)<0),h=ids(app,E);expect(f.length).toBeGreaterThan(0);
      expect(app.w.excluir([f[0]],"gusto")).toBe(true);expect(ids(app,E)).toEqual(h);
      app.reiniciarMemoria();});
    test("con un cambio de «Solo hoy»: el recorte cuenta el de hoy, y cambiar después hereda sus series",app=>{
      const PD="pec_deck";siembra(app,()=>sinHoy(F.dueno()));app.ev("curRoutine='"+E+"'");
      expect(app.w.cambiaEj(E,PB,PD,true)).toBe(true);expect(app.w.ponRecorte(E,30)).toBe(true);
      expect(ids(app,E)).toContain(PD);expect(app.leer("rp_session").swapHoy).toEqual({[PB]:PD});expect(app.w.estMinutes(E)<=30).toBe(true);
      /* el cambio no se pierde al volver a la completa */
      expect(app.w.ponRecorte(E)).toBe(true);expect(app.w.ocupa(E,PB)).toBe(PD);expect(app.leer("rp_session").swapHoy).toEqual({[PB]:PD});
      /* recortada, cambiar uno con una serie menos: el nuevo va con las mismas */
      siembra(app,()=>sinHoy(F.dueno()));app.ev("curRoutine='"+E+"'");expect(app.w.ponRecorte(E,45)).toBe(true);
      const o=EL,n=rec(app).series[o],c=app.w.candidatosCambio(E,o)[0];expect(n).toBeGreaterThan(1);
      expect(app.w.cambiaEj(E,o,c,true)).toBe(true);expect(app.w.doseHoy(E,c).sets).toBe(Math.min(n,app.w.dose(E,c).sets));
      app.reiniciarMemoria();});
    test("con uno saltado y con la molestia de la última vez: lo saltado sigue saltado y las series son las que menos",app=>{
      const o="press_hombro_db";
      siembra(app,()=>Object.assign(sinHoy(F.dueno()),{rp_session:sesion(E,{[PB]:[[30,8]]},{saltados:[FP]})}));
      app.w.openRoutine(E);const d=app.w.dose(E,o).sets;expect(app.w.doseHoy(E,o).sets).toBe(d-1);   /* molestia */
      expect(app.w.ponRecorte(E,45)).toBe(true);
      expect(app.leer("rp_session").saltados).toEqual([FP]);expect(ids(app,E)).toContain(FP);expect(app.w.pendientes(E).indexOf(FP)).toBe(-1);
      expect(app.w.doseHoy(E,o).sets).toBe(Math.max(2,d-1));expect(app.w.estMinutes(E)<=45).toBe(true);
      /* lo que la molestia tenia ajustado hoy a mano no se pierde si el recorte no toca ese ejercicio */
      expect(app.w.ponRecorte(E)).toBe(true);expect(app.leer("rp_session").saltados).toEqual([FP]);expect(app.w.doseHoy(E,o).sets).toBe(d-1);
      app.reiniciarMemoria();});
    test("en semana de descarga (HU-44): se recorta desde la mitad de series, nunca se sube, y lo tocado hoy a mano no se pierde",app=>{
      const D=()=>Object.assign(sinHoy(F.dueno()),{rp_deload:{from:AYER,to:F.fecha(-5)}});
      siembra(app,D);app.w.openRoutine(E);const l=ids(app,E),dosis=()=>Object.fromEntries(ids(app,E).map(id=>[id,app.w.doseHoy(E,id)])),antes=dosis();
      expect(app.w.descargaHoy(E)).toBe(true);expect(antes[PB].sets).toBe(Math.ceil(app.w.dose(E,PB,true).sets/2));
      const M=app.w.opcionesRecorte(E).map(x=>x.min);expect(M.length).toBeGreaterThan(0);
      M.forEach(n=>{expect(app.w.ponRecorte(E,n)).toBe(true);expect(app.w.estMinutes(E)<=n).toBe(true);const d=dosis();
        Object.keys(d).forEach(id=>expect([n,id,d[id].sets<=antes[id].sets,d[id].descarga,d[id].siempre]).toEqual([n,id,true,true,app.w.dose(E,id,true).sets]));
        expect(app.w.ponRecorte(E)).toBe(true);expect(dosis()).toEqual(antes);});
      /* una serie mas en el primero, y luego el recorte, que no lo toca: sigue */
      app.w.startRoutine(PB);app.w.gAdjSets(1);const mas=antes[PB].sets+1;expect(app.w.doseHoy(E,PB).sets).toBe(mas);
      expect(app.masTexto(".serpie")).toContain("Solo por hoy. Siempre: "+antes[PB].siempre+" series");
      const n=M.find(x=>{const rc=app.w.calculaRecorte(E,x);return rc&&!rc.series[PB]&&rc.quitar.indexOf(PB)<0;});expect(!!n).toBe(true);
      expect(app.w.ponRecorte(E,n)).toBe(true);expect([app.w.doseHoy(E,PB).sets,app.w.doseHoy(E,PB).ajustada]).toEqual([mas,true]);
      app.w.ponRecorte(E);expect(ids(app,E)).toEqual(l);app.reiniciarMemoria();});
    test("con la máquina ocupada (dejado para después): el primero de la rutina sigue siendo de los que no se quitan, y el orden vuelve",app=>{
      siembra(app,()=>sinHoy(F.dueno()));app.w.openRoutine(E);app.w.startRoutine(PB);app.w.guidedDejar();
      const l=ids(app,E),sig=app.ev("steps[stepi].id");expect(l.indexOf(PB)).toBe(l.indexOf(sig)+1);
      expect(app.w.ponRecorte(E,20)).toBe(true);const r=ids(app,E);
      expect(r.indexOf(PB)).toBe(r.indexOf(sig)+1);expect(rec(app).quitar.indexOf(PB)).toBe(-1);expect(app.w.estMinutes(E)<=20).toBe(true);
      expect(app.w.ponRecorte(E)).toBe(true);expect(ids(app,E)).toEqual(l);
      /* y al reves: recortada y despues uno para despues */
      siembra(app,()=>sinHoy(F.dueno()));const orden=ids(app,E);app.w.ponRecorte(E,45);app.w.openRoutine(E);app.w.startRoutine(FP);app.w.guidedDejar();
      const q=ids(app,E),va=app.ev("steps[stepi].id");expect(q.indexOf(FP)).toBe(q.indexOf(va)+1);
      app.w.ponRecorte(E);const v=orden.filter(id=>id!==FP);v.splice(v.indexOf(va)+1,0,FP);expect(ids(app,E)).toEqual(v);
      app.reiniciarMemoria();});
    test("un agregado es lo primero de lo suelto que sale, y agregar otro con la rutina recortada se respeta",app=>{
      siembra(app,()=>Object.assign(sinHoy(F.dueno()),{rp_extras:{[E]:["curl_martillo_cruzado"]}}));
      const rc=app.w.calculaRecorte(E,30);expect(rc.quitar).toContain("curl_martillo_cruzado");
      app.w.openRoutine(E);app.w.ponRecorte(E,45);const l=ids(app,E);
      app.w.agregaYPinta(E,"curl_concentrado");const q=ids(app,E);expect(q).toContain("curl_concentrado");
      /* lo demas sigue igual y en el mismo orden */
      expect(q.filter(x=>x!=="curl_concentrado")).toEqual(l);expect(rec(app).min).toBe(45);
      /* en «Agregar ejercicio» no sale lo que hoy quedo fuera: ya es de la rutina */
      const f=app.w.listaEntera(E).filter(id=>ids(app,E).indexOf(id)<0);expect(f.length).toBeGreaterThan(0);
      app.w.openAddEx(E);f.forEach(id=>expect(app.$$("#addList .planopt").some(x=>(x.getAttribute("onclick")||"").indexOf("'"+id+"'")>=0)).toBe(false));
      app.w.closeSwap();app.reiniciarMemoria();});
  });

  escenario("¿Menos tiempo? · a mitad de la sesión y al cerrarla (HU-47)",F.dueno,()=>{
    test("recortar y volver a la completa a mitad: ninguna serie se pierde, lo hecho no se esconde y el guiado sigue donde iba",app=>{
      /* ya hechos: el ultimo aislamiento, y dos de cuatro del press */
      const D=()=>Object.assign(sinHoy(F.dueno()),{rp_session:sesion(E,{[PB]:[[30,8],[30,8]],[EP]:[[25,12]]},{paso:{id:PB,setNo:3},stepi:9}),
        rp_checks:{[HOY]:{[E]:{caminadora:true,circulos_brazos:true,remo_maquina:true}}}});
      siembra(app,D);const l=ids(app,E),log=app.leer("rp_session").log,ck=localStorage.getItem("rp_checks");
      app.w.openRoutine(E);expect(app.w.ponRecorte(E,45)).toBe(true);
      const H=[PB,EP,"remo_maquina","caminadora"];H.forEach(id=>{expect(ids(app,E)).toContain(id);expect(rec(app).quitar.indexOf(id)).toBe(-1);});
      /* ni yendo mas lejos: lo hecho cuenta en los minutos y no se quita */
      const mas=app.w.calculaRecorte(E,30);if(mas)H.forEach(id=>expect(mas.quitar.indexOf(id)).toBe(-1));
      expect(app.leer("rp_session").log).toEqual(log);expect(localStorage.getItem("rp_checks")).toBe(ck);
      expect(app.w.doseHoy(E,EP).sets).toBeGreaterThan(1);expect(app.w.doseHoy(E,"caminadora").holdSec).toBe(app.w.dose(E,"caminadora").holdSec);
      app.w.startRoutine();expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([PB,3]);
      app.w.renderState({v:"routine",k:E});
      expect(app.w.ponRecorte(E)).toBe(true);expect(rec(app)).toBe(undefined);expect(ids(app,E)).toEqual(l);
      expect(app.leer("rp_session").log).toEqual(log);expect(localStorage.getItem("rp_checks")).toBe(ck);
      app.w.startRoutine();expect([app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")]).toEqual([PB,3]);
      app.reiniciarMemoria();});
    test("si iba por un ejercicio que hoy sale, el guiado sigue en el siguiente que queda",app=>{
      siembra(app,()=>sinHoy(F.dueno()));app.w.openRoutine(E);
      const q=app.w.calculaRecorte(E,30).quitar.filter(id=>app.w.listaEntera(E).indexOf(id)>=0);expect(q.length).toBeGreaterThan(1);
      const st=app.w.buildSteps(E),i=st.findIndex(x=>x.id===q[q.length-1]);
      app.sembrar(Object.assign(sinHoy(F.dueno()),{rp_session:sesion(E,{[PB]:[[30,8],[30,8],[30,8],[30,8]]},{stepi:i,paso:{id:st[i].id,setNo:1}})}));
      expect(app.w.ponRecorte(E,30)).toBe(true);const s=app.leer("rp_session"),n=app.w.buildSteps(E);
      expect(ids(app,E)).toContain(s.paso.id);expect([n[s.stepi].id,n[s.stepi].setNo||1]).toEqual([s.paso.id,s.paso.setNo]);
      app.w.startRoutine();expect(ids(app,E)).toContain(app.ev("steps[stepi].id"));expect(app.w.hechosHoy(E).indexOf(app.ev("steps[stepi].id"))).toBe(-1);
      app.reiniciarMemoria();});
    test("lo dictado de un ejercicio que hoy quedó fuera vuelve a la lista, sin agregarlo a la rutina para siempre",app=>{
      siembra(app,()=>sinHoy(F.dueno()));app.w.openRoutine(E);app.w.ponRecorte(E,30);
      const id=rec(app).quitar.filter(x=>app.ev("EX")[x].load===true)[0];expect(ids(app,E).indexOf(id)).toBe(-1);
      app.ev("iaD={k:'"+E+"',fase:'confirmar',filas:[{ejercicio_id:'"+id+"',peso_kg:20,reps:12,rir:null}],perm:iaCandidatos('"+E+"'),noEnt:[],texto:'',error:''}");
      expect(app.w.iaFilaHTML(app.ev("iaD.filas[0]"),0).indexOf("se agrega")).toBe(-1);
      app.w.iaGuardar();expect((app.leer("rp_session").log[id]||[]).length).toBe(1);
      expect(ids(app,E)).toContain(id);expect((app.leer("rp_extras")||{})[E]).toBe(undefined);expect(app.leer("rp_rutinas")).toBe(null);
      app.reiniciarMemoria();});
    test("hecha entera, la recortada cumple el 60 %: rp_history guarda recorte y exTotal de la lista recortada",app=>{
      siembra(app,()=>sinHoy(F.dueno()));app.w.openRoutine(E);const M=ids(app,E).length;app.w.ponRecorte(E,30);
      const l=ids(app,E),sem=app.w.gymSessionsByWeek()[app.w.wkKey(new app.w.Date())]||0;expect(l.length<M*0.8).toBe(true);
      l.forEach(id=>app.w.markCheck(E,id,true));
      expect(app.w.pendientes(E)).toEqual([]);app.w.finish();
      const h=app.leer("rp_history")[0];expect([h.key,h.recorte,h.exTotal,h.exDone]).toEqual([E,30,l.length,l.length]);
      expect(h.exBase).toBe(h.exBaseDone);expect(app.w.aMedias(h)).toBe(false);
      expect(app.w.gymSessionsByWeek()[app.w.wkKey(new app.w.Date())]).toBe(sem+1);
      expect(txt(app.$("#guided .done"))).toContain("Versión de 30 min");expect(txt(app.$("#guided .done"))).toContain("Completada");
      /* cerrada, la rutina se ve entera otra vez, dice como se hizo y no ofrece recortar */
      expect(ids(app,E).length).toBe(M);app.w.openRoutine(E,true);expect(txt(app.$("#routCta .ctanote"))).toContain("versión de 30 min");expect(!!app.$("#menosT")).toBe(false);
      app.reiniciarMemoria();});
    test("la recortada en dos ratos del mismo día cuenta igual que de una vez",app=>{
      siembra(app,()=>sinHoy(F.vacio()));app.w.openRoutine(E);app.w.ponRecorte(E,45);
      const b=app.w.routineBuckets(E),l=b.ent.map(x=>x.id),k=app.w.wkKey(new app.w.Date());expect(l.length).toBeGreaterThan(2);
      const uno=l.slice(0,1),dos=l.slice(1,app.w.minimoSemana(l.length));
      uno.forEach(id=>app.w.markCheck(E,id,true));app.w.finishSession(E,"sheet");expect(app.w.gymSessionsByWeek()[k]||0).toBe(0);
      dos.forEach(id=>app.w.markCheck(E,id,true));expect(app.w.avisoSemana(E,app.w.sessStats(E).ids)).toBe("");
      app.w.finishSession(E,"sheet");expect(app.leer("rp_history").map(x=>x.recorte)).toEqual([undefined,45]);
      expect(app.w.gymSessionsByWeek()[k]).toBe(1);
      app.reiniciarMemoria();});
    test("la de ayer sin cerrar se guarda con su lista recortada",app=>{
      const t=F.momento(1,19,0).getTime();
      siembra(app,()=>sinHoy(F.dueno()));app.w.ponRecorte(E,30);const rc=rec(app),l=ids(app,E);
      siembra(app,()=>Object.assign(F.sinCerrar(),{rp_checks:{[AYER]:{[E]:Object.fromEntries(l.map(id=>[id,true]))}}}));
      const s=app.leer("rp_session");s.recorte=rc;localStorage.setItem("rp_session",JSON.stringify(s));
      const res=app.w.finishSession(E,"auto");expect([res.summary.recorte,res.summary.exTotal,res.summary.exDone]).toEqual([30,l.length,l.length]);
      const h=app.leer("rp_history")[0];expect([h.recorte,app.w.ds(new Date(h.iso)),app.w.aMedias(h)]).toEqual([30,AYER,false]);
      app.reiniciarMemoria();});
    test("con datos de v35 (sin recorte) la sesión se reanuda y se cierra como siempre, y uno raro no rompe nada",app=>{
      siembra(app,F.sinCerrar);const l=ids(app,E,AYER);expect(l).toEqual(app.w.listaEntera(E));
      const res=app.w.finishSession(E,"auto");expect([res.summary.recorte,res.summary.exTotal]).toEqual([undefined,l.length]);
      expect("recorte" in app.leer("rp_history")[0]).toBe(false);
      siembra(app,F.aMedias);app.w.openRoutine(E);app.w.startRoutine();expect(app.w.recorteDe(app.w.loadSess())).toBe(null);expect("recorte" in app.leer("rp_session")).toBe(false);
      app.w.finish();expect("recorte" in app.leer("rp_history")[0]).toBe(false);expect(txt(app.$("#guided"))).not.toContain("Versión de");
      const m=(siembra(app,F.aMedias),app.w.estMinutes(E));
      [null,7,"30",[],{min:"30"},{min:33,quitar:[PB]},{min:30},{min:30,quitar:"x",series:[3],cardioMin:"?"},{min:30,quitar:[null,{},PB,"<b>x</b>"],series:{[FP]:"muchas",[EL]:-2,no:3},cardioMin:-3}].forEach(x=>{
        siembra(app,()=>{const D=F.aMedias();D.rp_session.recorte=x;return D;});
        app.w.openRoutine(E);expect(ids(app,E)).toContain(PB);expect(app.w.estMinutes(E)>0).toBe(true);
        expect(app.w.doseHoy(E,FP).sets).toBe(app.w.dose(E,FP).sets);expect(app.w.doseHoy(E,"caminadora").holdSec).toBe(300);
        app.w.startRoutine();app.w.renderHome();
        expect(app.w.ponRecorte(E)).toBe(true);expect(app.w.estMinutes(E)).toBe(m);});
      app.reiniciarMemoria();});
    test("el aviso de mañana dice los minutos de la completa; el de hoy, los de hoy",app=>{
      siembra(app,()=>F.conHoy(F.dueno(),{plan:E}));const D=app.leer("rp_plan"),man=F.fecha(-1),i=(new Date(man+"T12:00").getDay()+6)%7;
      D[i]=E;localStorage.setItem("rp_plan",JSON.stringify(D));localStorage.setItem("rp_rem",JSON.stringify({enabled:true,times:["08:00"],mode:"plan"}));
      const m=app.w.estMinutes(E);app.w.ponRecorte(E,30);
      expect(app.w.remText(HOY)).toContain("~"+app.w.estMinutes(E)+" min");expect(app.w.estMinutes(E)<=30).toBe(true);expect(app.w.remText(man)).toContain("~"+m+" min");
      app.reiniciarMemoria();});
  });

  escenario("¿Menos tiempo? · la pantalla (HU-47)",F.dueno,()=>{
    test("el chip, la hoja con lo que cabe, y volver a la completa",async app=>{
      siembra(app,()=>sinHoy(F.dueno()));app.w.renderHome();const m=app.w.estMinutes(E),M=ids(app,E).length;app.w.openRoutine(E);
      const sub=()=>txt(app.$("#routine .subttl"));
      expect(txt(app.$("#menosT"))).toBe("¿Menos tiempo?");expect(sub()).not.toContain("Recortado");expect(app.leer("rp_session")).toBeFalsy();
      app.$("#menosT").click();await app.espera(320);
      expect(app.$$("#planBody .planopt").map(txt).map(t=>t.split(" min")[0])).toEqual(["45","30","20"]);
      /* mirar no crea nada */
      expect(app.leer("rp_session")).toBeFalsy();app.w.closePlan();await sinHoja(app);await app.espera(320);
      await elige(app,"30 min");
      const n=app.w.estMinutes(E);expect(n<=30).toBe(true);expect(sub()).toContain("~"+n+" min · Recortado hoy");
      expect(app.doc.activeElement).toBe(app.$("#menosT"));
      expect(app.$$("#routine .ex:not(.off)").map(x=>x.dataset.ex)).toEqual(ids(app,E));
      expect(txt(app.$("#routProg"))).toBe("0/"+ids(app,E).length);
      expect(txt(app.$("#fueraHoy"))).toContain("fuera, por tiempo:");
      app.w.listaEntera(E).filter(id=>ids(app,E).indexOf(id)<0).forEach(id=>expect(txt(app.$("#fueraHoy"))).toContain(app.w.shortName(id)));
      /* en la hoja, la elegida va marcada y dice lo mismo que la cabecera */
      app.$("#menosT").click();await app.espera(320);const sel=app.$("#planBody .planopt.sel");expect(txt(sel)).toContain("30 min");expect(txt(sel)).toContain("~"+n+" min · "+ids(app,E).length+" de "+M);
      fila(app,"Volver a la completa").click();await sinHoja(app);await app.espera(620);
      expect(sub()).toContain("~"+m+" min");expect(sub()).not.toContain("Recortado");expect(rec(app)).toBe(undefined);expect(!!app.$("#fueraHoy")).toBe(false);
      app.reiniciarMemoria();});
    test("un toque doble en la hoja no toca lo de debajo, y no se ofrece en una rutina que ya cabe",async app=>{
      siembra(app,()=>sinHoy(F.dueno()));app.w.openRoutine(E);app.$("#menosT").click();await app.espera(320);
      const f=fila(app,"30 min"),r=f.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;f.click();await sinHoja(app);
      const e=app.doc.elementFromPoint(x,y);if(e)e.click();
      expect([app.activa(),rec(app).min,Object.keys((app.leer("rp_checks")||{})[HOY]||{}).length]).toEqual(["routine",30,0]);
      app.w.openRoutine("postura_movilidad",true);expect(!!app.$("#menosT")).toBe(false);
      app.w.openRoutine(B,true);app.w.openRecorte(B);expect(app.$$("#planBody .planopt").map(txt).map(t=>t.split(" min")[0])).toEqual(["20"]);
      app.reiniciarMemoria();});
    test("con otra rutina a medias lo dice y no toca su sesión; sin sitio en el teléfono, todo queda como estaba",async app=>{
      siembra(app,F.aMedias);const s=app.leer("rp_session");app.w.openRoutine(T);app.$("#menosT").click();await app.espera(320);
      expect(txt(app.$("#planBody"))).toContain("Empuje a medias");expect(app.$$("#planBody .planopt").length).toBe(0);
      expect(app.w.ponRecorte(T,30)).toBe(false);expect(app.leer("rp_session")).toEqual(s);
      app.w.closePlan();await sinHoja(app);await app.espera(320);
      app.w.openRoutine(E);const l=ids(app,E);app.$("#menosT").click();await app.espera(320);
      await sinSitio(app,async()=>{fila(app,"45 min").click();await sinHoja(app);});
      expect(txt(app.$("#toast"))).toContain("No cupo");expect(app.leer("rp_session")).toEqual(s);expect(ids(app,E)).toEqual(l);
      app.reiniciarMemoria();});
    test("en el guiado, el ejercicio con una serie de menos dice por qué, y sus series son las del recorte",app=>{
      siembra(app,()=>sinHoy(F.dueno()));app.w.openRoutine(E);app.w.ponRecorte(E,45);const id=ids(app,E).filter(x=>rec(app).series[x])[0],n=app.w.dose(E,id).sets-1;
      app.w.startRoutine(id);expect(app.ev("steps").filter(x=>x.id===id).length).toBe(n);
      expect(app.texto("#guided")).toContain("Serie 1 de "+n);
      expect(txt(app.abreMas())).toContain("Hoy, una serie menos por la versión de 45 min");
      app.$('#masBody [aria-label="Una serie más"]').click();expect(txt(app.$("#masBody"))).toContain("Solo por hoy. Siempre: "+(n+1)+" series");
      app.reiniciarMemoria();});
  });
})();
