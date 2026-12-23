/* Robustez y velocidad (HU-60): lo que no se puede leer se aparta en vez de
   perderse, una sesion que no se deja cerrar no se borra, la copia llega aunque
   falle el menu de compartir, y el historial avisa antes de llenarse. El
   service worker y «Buscar actualización» estan en pruebas_sw.js. */
(function(){
  const F=Fixtures,K="gym_empuje",PB="press_banca_db";
  const aviso=app=>app.texto("#toast"),sinAviso=app=>{app.$("#toast").innerHTML="";};
  /* exporta e importa con las funciones reales, como en pruebas_datos.js */
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    return JSON.parse(app.w.__descargas[n].texto);}
  /* la hoja la puede contestar tambien el importar() de una prueba de antes
     (pruebas_datos.js), que sigue mirando 3 s: vale la recarga, la pida quien la pida */
  async function restaurar(app,copia){let ya=false;const recarga=app.cargo().then(()=>{ya=true;}),b=()=>app.$$("#planBody button").find(x=>/Reemplazar/.test(x.textContent));
    app.w.importData({files:[new app.w.File([JSON.stringify(copia)],"copia.json",{type:"application/json"})],value:"copia.json"});
    await app.hasta(()=>ya||(app.$("#planov").classList.contains("show")&&b()&&(b().click(),true)),5000,"la hoja de restaurar");
    await recarga;await app.listo();}
  /* telefono lleno solo para esas claves */
  function sinSitio(app,claves){const S=app.w.Storage.prototype,orig=S.setItem;
    S.setItem=function(k,v){if(claves.indexOf(String(k))>=0)throw new app.w.DOMException("sin espacio","QuotaExceededError");
      return orig.call(this,k,v);};
    return ()=>{S.setItem=orig;};}
  const guardado=k=>localStorage.getItem(k);
  /* por su puerta: cerrarlas suelta tambien lo que dejan inerte debajo (HU-59) */
  const cierra=app=>app.$$(".hoja.show").forEach(h=>app.w.cierraHoja(h.id));

  /* ---- HU04-12: un dato que no se puede leer ---- */
  const TROCEADO=()=>{const D=F.dueno(),t=JSON.stringify(D.rp_logs);delete D.rp_logs;
    D.__crudo={rp_logs:t.slice(0,-40)};return D;};
  /* v59: dos ramas estrenaron a la vez una vezDe(); git las une sin decir nada y la segunda pisa a la
     primera. Y entCarga() era en la app «trae el entrenador» y dentro de el «carga la zona que duele» */
  escenario("Calendario · borrar un entreno se deshace (HU-135)",F.dueno,()=>{
    const VAN=["rp_logs","rp_history","rp_streak"],foto=app=>JSON.stringify(VAN.map(k=>app.leer(k))),si=(app,f)=>{const n=app.w.__dialogos.length;app.w.__respuestaConfirm=true;try{f();}finally{app.w.__respuestaConfirm=false;}return app.w.__dialogos[n].msg;},
      va=(app,d)=>{app.w.show("history");app.ev("calSel='"+d+"'");app.w.renderHistory();};
    test("«Borrar entreno» quita la sesión y sus series, y «Deshacer» lo deja todo como estaba",async app=>{
      const e=app.w.loadHist().find(x=>x.iso&&/^gym/.test(x.key)),d=app.w.ds(new Date(e.iso));va(app,d);const antes=foto(app),m=si(app,()=>app.$$("#history .mdel").find(b=>b.getAttribute("onclick").indexOf(e.iso)>=0).click());
      expect(m).toMatch(/^¿Borrar este entreno de .* y sus \d+ series\?$/);expect(app.leer("rp_logs")).not.toEqual(JSON.parse(antes)[0]);expect(m).not.toContain("No se puede deshacer");expect(app.w.loadHist().some(x=>x.iso===e.iso)).toBe(false);expect(foto(app)===antes).toBe(false);
      expect(app.texto("#toast")).toContain("Entreno borrado");app.calma();app.$("#toast .tact").click();expect(foto(app)).toBe(antes);expect(!!app.$("#history .mdel")).toBe(true);expect(app.texto("#toast")).toContain("El entreno vuelve");app.reiniciarMemoria();});
    test("quitar una rutina puesta a mano en el calendario también se deshace",async app=>{
      const d=F.fecha(-2),D=F.dueno();D.rp_history=[{date:d,name:"Gimnasio — Empuje",key:"gym_empuje",manual:true,mid:77}].concat(D.rp_history);app.sembrar(D);app.reiniciarMemoria();va(app,d);
      const antes=JSON.stringify(app.leer("rp_history"));si(app,()=>app.w.calLogDel(77));expect(app.w.loadHist().some(x=>x.mid===77)).toBe(false);app.calma();app.$("#toast .tact").click();expect(JSON.stringify(app.leer("rp_history"))).toBe(antes);app.reiniciarMemoria();});
    test("si no cabe lo que queda, no se borra a medias y se dice",async app=>{
      const e=app.w.loadHist().find(x=>x.iso&&!x.manual);va(app,app.w.ds(new Date(e.iso)));const antes=foto(app),j=app.w.jset;let n=0;app.w.jset=(k,v)=>k==="rp_history"&&!n++?false:j(k,v);
      try{si(app,()=>app.w.calSessDel(e.iso,e.key));}finally{app.w.jset=j;}expect(foto(app)).toBe(antes);expect(app.texto("#toast")).not.toContain("Entreno borrado");app.reiniciarMemoria();});
  });

  /* HU-137: borrado el entreno de hoy, sus vistos y su marca de volcado se quedaban, y al repetirlo lo hecho solo con visto no se guardaba */
  escenario("Calendario · borrar el entreno de hoy lo deja sin hacer (HU-137)",F.dueno,()=>{
    const EQ="salud_equilibrio",MV="postura_movilidad",T="gym_tiron",VAN=["rp_logs","rp_history","rp_streak","rp_checks","rp_logged"],foto=app=>JSON.stringify(VAN.map(k=>app.leer(k))),
      limpia=(app,o)=>{app.reiniciarMemoria();const d=F.dueno(),h=F.fecha(0),dm=h.split("-").reverse().join("/");delete d.rp_session;d.rp_checks={};delete d.rp_logged[h];d.rp_history=d.rp_history.filter(x=>x.date!==dm);
        Object.keys(d.rp_logs).forEach(id=>{d.rp_logs[id]=d.rp_logs[id].filter(r=>r.date!==h);});app.sembrar(Object.assign(d,o));app.w.mergeCustom();},
      /* l: los que se marcan; sin el, todos */
      haz=(app,k,l)=>{app.w.openRoutine(k);(l||app.w.effList(k)).forEach(id=>app.w.markCheck(k,id,true));const r=app.w.finishSession(k,"check");return r&&r.summary;},
      de=(app,k)=>(app.w.histIndex()[F.fecha(0)]||[]).filter(x=>x.key===k),
      borra=(app,x)=>{app.w.show("history");app.ev("calSel='"+app.w.ds(new Date(x.iso))+"'");app.w.renderHistory();app.w.__respuestaConfirm=true;try{app.w.calSessDel(x.iso,x.key);}finally{app.w.__respuestaConfirm=false;}},
      marcas=(app,k,d)=>["rp_checks","rp_logged"].map(c=>Object.keys(((app.leer(c)||{})[d||F.fecha(0)]||{})[k]||{}).sort());
    test("borrado queda sin ningún hecho, y al repetirlo se guarda entero: Equilibrio, Movilidad y Tirón",async app=>{
      for(const k of [EQ,MV,T]){limpia(app);const n=app.w.effList(k).length,a=haz(app,k);expect([k,a.exDone]).toEqual([k,n]);borra(app,de(app,k)[0]);
        expect([k,app.w.hechosVista(k),app.w.sessStats(k).exDone,marcas(app,k)]).toEqual([k,[],0,[[],[]]]);
        const b=haz(app,k);expect([k,b&&b.exDone,b&&b.exBaseDone]).toEqual([k,n,a.exBaseDone]);expect(de(app,k)).toHaveLength(1);expect(app.w.quedaMedia(de(app,k)[0])).toBe(false);}
      app.reiniciarMemoria();});
    test("«Deshacer» lo devuelve todo idéntico, también los vistos y lo ya guardado",async app=>{
      limpia(app);haz(app,EQ);const antes=foto(app);borra(app,de(app,EQ)[0]);expect(foto(app)===antes).toBe(false);app.calma();app.$("#toast .tact").click();
      expect(foto(app)).toBe(antes);expect(app.w.hechosVista(EQ)).toHaveLength(app.w.effList(EQ).length);app.reiniciarMemoria();});
    test("borrar el registro de un solo ejercicio de hoy, a mano o con el entrenador, lo deja sin hacer, y repetido solo con el visto se guarda; «Deshacer» lo devuelve",async app=>{
      for(const como of ["mano","entrenador"]){limpia(app);await app.w.entCarga();const h=F.fecha(0),id=app.w.effList(T).find(i=>app.ev("EX")[i].load===true),L=()=>(app.leer("rp_logs")[id]||[]).filter(r=>r.date===h);
        app.w.openRoutine(T);app.w.enterGuided();app.w.apuntaSerie(id,20,10,null,null);app.w.markCheck(T,id,true);const n=haz(app,T).exDone;app.w.show("history");app.ev("calSel='"+h+"'");app.w.renderHistory();const antes=foto(app);
        if(como==="mano"){app.w.openSetEdit(id,app.leer("rp_logs")[id].findIndex(r=>r.date===h));app.w.__respuestaConfirm=true;try{app.w.saveSetEdit(id,app.leer("rp_logs")[id].findIndex(r=>r.date===h),true);}finally{app.w.__respuestaConfirm=false;}}
        else expect(app.ev("entAplica")([{tipo:"corregir_series",dia:h,rutina:T,ejercicio_id:id,series:[],hora:null}],["x"]).e).toBe(undefined);
        expect([como,L().length,app.w.hechosVista(T).indexOf(id),app.w.hechosVista(T).length]).toEqual([como,0,-1,n-1]);
        if(como==="mano"){app.calma();app.$("#toast .tact").click();expect(foto(app)).toBe(antes);app.w.saveSetEdit(id,app.leer("rp_logs")[id].findIndex(r=>r.date===h),(app.w.__respuestaConfirm=true));app.w.__respuestaConfirm=false;}
        expect([como,(haz(app,T,[id])||{}).ids,L().length]).toEqual([como,[id],1]);}
      app.reiniciarMemoria();});
    /* HU-139: el puesto en que se hizo estaba guardado, y el dia se leia siempre en el orden de la rutina */
    test("el día se lee en el orden en que se hizo: en el Calendario, al compartir y para el entrenador; lo hecho sin series sigue en su sitio",async app=>{
      limpia(app);await app.w.entCarga();const h=F.fecha(0),E=app.ev("EX"),l=app.w.effList(T).filter(i=>E[i].load===true).slice(0,3),al=l.slice().reverse(),cal=app.w.effList(T)[0],ROT=x=>x.map(id=>app.w.nombreEj(id));
      app.w.openRoutine(T);app.w.enterGuided();app.w.markCheck(T,cal,true);const R=app.w.Date.now;let t=R.call(app.w.Date)-3e6;
      try{app.w.Date.now=()=>(t+=60000);al.concat(al[0]).forEach(id=>app.w.apuntaSerie(id,20,10,null,null));}finally{app.w.Date.now=R;}
      app.w.finishSession(T,"check");const x=de(app,T)[0],filas=app.w.dayRows(h,T,Date.parse(x.iso)).map(r=>r.id);expect(filas).toEqual([cal].concat(al));
      const en=t=>ROT(al).map(n=>t.indexOf(n)),sube=v=>v.every((n,i)=>n>=0&&(!i||n>v[i-1]));app.w.show("history");app.ev("calSel='"+h+"'");app.w.renderHistory();
      expect([sube(en(app.texto("#calDay"))),sube(en(app.w.sessionShareText(app.w.loadHist().find(y=>y.iso===x.iso))))]).toEqual([true,true]);
      const c=app.w.entDiaTxt(h,x);expect(sube(al.map(id=>c.indexOf("- "+id+":")))).toBe(true);expect(c).toContain("en el orden en que se apuntó");
      /* contado al entrenador, el orden en que se conto; sin horas guardadas, el de la rutina */
      limpia(app);expect(app.ev("entAplica")([{tipo:"registrar_sesion",dia:F.fecha(1),rutina:T,ejercicios:al.map(id=>({ejercicio_id:id,series:[{peso_kg:20,reps:10,rir:null}]})),hora:null,minutos:null,otra_vez:true,completa:null}],["x"]).e).toBe(undefined);
      const y=(app.w.histIndex()[F.fecha(1)]||[]).filter(z=>z.key===T)[0],st=Date.parse(y.iso);expect(app.w.dayRows(F.fecha(1),T,st).map(r=>r.id)).toEqual(al);
      const L=app.leer("rp_logs");al.forEach(id=>L[id].forEach(r=>{if(r.date===F.fecha(1))r.sets.forEach(s=>{delete s.t;});}));app.w.jset("rp_logs",L);expect(app.w.dayRows(F.fecha(1),T,st).map(r=>r.id)).toEqual(l);
      app.reiniciarMemoria();});
    test("lo de otra rutina ese día, lo del otro rato de la misma y lo de otro día no se toca",async app=>{
      limpia(app);const l=app.w.effList(EQ),m=marcas;haz(app,MV);haz(app,EQ,l.slice(0,2));haz(app,EQ,l.slice(2));const mv=m(app,MV),[b,a]=de(app,EQ);expect([a.ids.length,b.ids.length]).toEqual([2,l.length-2]);
      borra(app,a);const q=l.slice(2).sort();expect(m(app,EQ)).toEqual([q,q]);expect(m(app,MV)).toEqual(mv);
      expect(haz(app,EQ,l.slice(0,2)).ids).toEqual(l.slice(0,2));
      /* el de otro dia: los de hoy, como estaban */
      const hoy=[m(app,EQ),m(app,MV)],e=app.w.loadHist().find(x=>x.iso&&!x.manual&&app.w.ds(new Date(x.iso))<F.fecha(0)),d=app.w.ds(new Date(e.iso));expect(m(app,e.key,d)[1].length>0).toBe(true);borra(app,e);
      expect([m(app,EQ),m(app,MV)]).toEqual(hoy);expect(m(app,e.key,d)).toEqual([[],[]]);app.reiniciarMemoria();});
    test("con otro rato de la misma todavía abierto, lo marcado en él sigue marcado y se guarda",async app=>{
      limpia(app);const l=app.w.effList(EQ);haz(app,EQ,l.slice(0,2));app.w.openRoutine(EQ);app.w.markCheck(EQ,l[3],true);borra(app,de(app,EQ)[0]);
      expect(marcas(app,EQ)).toEqual([[l[3]],[]]);expect(app.w.finishSession(EQ,"check").summary.ids).toEqual([l[3]]);app.reiniciarMemoria();});
    test("el entrenador, igual: borrar uno de dos ratos o llevar el de hoy a otro día deja repetirlo, y no toca lo abierto",async app=>{
      await app.w.entCarga();const T0=app.ev("ENT_TIPOS"),l=(limpia(app),app.w.effList(EQ)),D=F.fecha(0),A=F.fecha(1),q=l.slice(2).sort();
      /* dos ratos: se dice cual por su hora */
      haz(app,EQ,l.slice(0,2));haz(app,EQ,l.slice(2));const h=app.leer("rp_history");h[0].time="11:00";h[1].time="09:00";app.w.jset("rp_history",h);
      expect(T0.borrar_sesion.h({dia:D,rutina:EQ,hora:"09:00"})).toBe(true);expect(marcas(app,EQ)).toEqual([q,q]);
      /* con otro rato abierto */
      limpia(app);haz(app,EQ,l.slice(0,2));app.w.openRoutine(EQ);app.w.markCheck(EQ,l[3],true);expect(T0.borrar_sesion.h({dia:D,rutina:EQ,hora:null})).toBe(true);expect(marcas(app,EQ)).toEqual([[l[3]],[]]);
      /* a otro dia: lo suyo se va con el y hoy se puede repetir */
      limpia(app);haz(app,EQ);const o=l.slice().sort();expect(T0.mover_sesion.h({dia:D,rutina:EQ,a_dia:A,hora:null})).toBe(true);expect([marcas(app,EQ),marcas(app,EQ,A)]).toEqual([[[],[]],[o,o]]);
      expect(haz(app,EQ).exDone).toBe(l.length);app.reiniciarMemoria();});
  });

  escenario("Un nombre, una sola función",F.vacio,()=>{
    test("ningún nombre de primer nivel se repite en la app, el entrenador y la biblioteca",async app=>{
      const base=app.w.location.href,cod=[...app.w.document.scripts].map(x=>x.src).find(x=>/\/app-v\d+\.js/.test(x)),n={};
      for(const u of [cod,new URL("entrenador.js",base).href,new URL("biblioteca.js",base).href]){const t=await(await fetch(u)).text();
        expect(t.length).toBeGreaterThan(20000);
        t.split("\n").forEach(l=>{const m=/^(?:async )?function ?([\w$]+)|^(?:const|let|var) ([\w$]+)/.exec(l);if(m){const k=m[1]||m[2];(n[k]=n[k]||[]).push(u.split("/").pop());}});}
      expect(Object.keys(n).length).toBeGreaterThan(1500);
      expect(Object.keys(n).filter(k=>n[k].length>1)).toEqual([]);});
  });

  escenario("Robustez · un dato que no se puede leer",F.dueno,()=>{
    test("un rp_logs cortado se aparta entero, se avisa una vez y lo que se registre después no lo pisa",async app=>{
      const roto=TROCEADO().__crudo.rp_logs;await app.arrancar(TROCEADO);
      expect(app.leer("rp_corrupto_rp_logs")).toBe(roto);
      /* leer no toca el original */
      expect(guardado("rp_logs")).toBe(roto);
      expect(aviso(app)).toContain("no se pudo leer");expect(aviso(app)).toContain("copia de seguridad");
      sinAviso(app);app.w.renderHome();app.progresoEntero();expect(aviso(app)).toBe("");
      app.w.openRoutine(K);app.w.apuntaSerie(PB,20,8,null,null);expect(!!app.w.finishSession(K,"check").summary).toBe(true);
      expect(app.leer("rp_logs")[PB]).toHaveLength(1);
      expect(app.leer("rp_corrupto_rp_logs")).toBe(roto);
      /* al volver a abrir ya esta apartado: no se repite el aviso */
      await app.recargar();expect(aviso(app)).toBe("");expect(app.leer("rp_corrupto_rp_logs")).toBe(roto);});
    test("con otra forma, también; si está vacío no hay nada que apartar",async app=>{
      const h=JSON.stringify({a:F.dueno().rp_history[0]});
      await app.arrancar(()=>{const D=F.dueno();delete D.rp_history;D.rp_plan={};D.rp_notes=[];D.__crudo={rp_history:h};return D;});
      expect(app.leer("rp_corrupto_rp_history")).toBe(h);expect(guardado("rp_history")).toBe(h);
      ["rp_plan","rp_notes"].forEach(k=>expect([k,guardado("rp_corrupto_"+k)]).toEqual([k,null]));});
    test("un segundo daño en la misma clave no se pierde: se aparta al lado, se avisa y va en la copia",async app=>{
      const uno=TROCEADO().__crudo.rp_logs,dos='{"press_banca_db":[{"date":"2026';await app.arrancar(TROCEADO);
      localStorage.setItem("rp_logs",dos);
      await app.recargar();expect(aviso(app)).toContain("no se pudo leer");
      expect([app.leer("rp_corrupto_rp_logs"),app.leer("rp_corrupto_rp_logs_2")]).toEqual([uno,dos]);
      await app.recargar();expect([aviso(app),guardado("rp_corrupto_rp_logs_3")]).toEqual(["",null]);
      /* y uno que aun no se ha leido tambien va en la copia */
      localStorage.setItem("rp_logs","[tres");const c=await exportar(app),l=["","_2","_3"].map(n=>c.store["rp_corrupto_rp_logs"+n]);
      expect(l.map(x=>x&&JSON.parse(x))).toEqual([uno,dos,"[tres"]);});
    test("restaurar una copia no borra lo que este teléfono tenía apartado, ni pisa lo que trae ella",async app=>{
      const roto=TROCEADO().__crudo.rp_logs,h=n=>[{v:1,key:"gym_tiron",date:F.fecha(n),startedAt:n,lastAt:n,log:{}}];
      await app.arrancar(()=>{const D=F.dueno();D.rp_corrupto_rp_logs="de la copia";D.rp_session_huerfana=h(9);return D;});
      const copia=await exportar(app);
      await app.arrancar(()=>{const D=TROCEADO();D.rp_session_huerfana=h(1);return D;});
      await restaurar(app,copia);
      expect(app.leer("rp_corrupto_rp_logs")).toBe("de la copia");expect(app.leer("rp_corrupto_rp_logs_2")).toBe(roto);
      expect(app.leer("rp_session_huerfana").map(x=>x.startedAt)).toEqual([9,1]);
      expect(Object.keys(app.leer("rp_logs")).length).toBeGreaterThan(5);});
    test("restaurar aparta antes lo que aquí estaba dañado y nadie había leído, y si no cabe lo dice",async app=>{
      await app.arrancar(F.dueno);const copia=await exportar(app),R={rp_notes:'{"remo_db":"asiento 4',rp_holds:"[roto",rp_session_huerfana:'[{"v":1,'};
      await app.arrancar(F.dueno);Object.keys(R).forEach(k=>localStorage.setItem(k,R[k]));
      await restaurar(app,copia);Object.keys(R).forEach(k=>expect([k,app.leer("rp_corrupto_"+k)]).toEqual([k,R[k]]));
      expect(app.w.loadHist().length).toBeGreaterThan(5);
      await app.arrancar(F.dueno);localStorage.setItem("rp_notes",R.rp_notes);sinSitio(app,["rp_corrupto_rp_notes"]);sinAviso(app);
      const p=restaurar(app,copia);await app.hasta(()=>/Copia restaurada/.test(aviso(app)),5000,"el aviso de restaurar");
      const dicho=aviso(app);await p;expect(dicho).toContain("No cupo lo que estaba apartado");});
    test("sin sitio para apartarlo, la app abre igual, el original sigue ahí y se pide una copia",async app=>{
      await app.arrancar(F.dueno);const roto='{"press_banca_db":[{"da';localStorage.setItem("rp_logs",roto);
      const libera=sinSitio(app,["rp_corrupto_rp_logs"]);
      try{sinAviso(app);app.w.renderProgress();}finally{libera();}
      expect(guardado("rp_logs")).toBe(roto);expect(guardado("rp_corrupto_rp_logs")).toBe(null);
      expect(aviso(app)).toContain("Haz una copia de seguridad ahora");});
    test("la copia de un teléfono con un dato dañado se puede restaurar, y el dato vuelve letra por letra",async app=>{
      /* antes, una sola clave danada hacia que la copia entera se rechazara */
      const roto='{"press_banca_db":[{"note":"<b>x</b> \\"a\\" & \'b\' \\\\ `c`","da';
      await app.arrancar(()=>{const D=F.dueno();delete D.rp_logs;D.__crudo={rp_logs:roto};return D;});
      const antes=app.foto(),copia=await exportar(app);
      expect(copia.store.rp_logs).toBe(undefined);expect(JSON.parse(copia.store.rp_corrupto_rp_logs)).toBe(roto);
      localStorage.clear();localStorage.setItem("rp_theme",'"light"');
      await restaurar(app,copia);
      expect(app.leer("rp_corrupto_rp_logs")).toBe(roto);
      delete antes.rp_logs;const ahora=app.foto();["rp_lastexport"].forEach(k=>{delete antes[k];delete ahora[k];});
      expect(ahora).toEqual(antes);
      ["history","progress","settings","home"].forEach(v=>{app.w.renderState({v:v});if(v==="progress")app.progresoEntero();});
      expect(app.$$("b").some(b=>b.textContent==="x")).toBe(false);});
    test("un dato dañado que no cupo apartar va igual en la copia",async app=>{
      await app.arrancar(F.dueno);const roto='{"a":1';localStorage.setItem("rp_notes",roto);
      const libera=sinSitio(app,["rp_corrupto_rp_notes"]);let c;try{c=await exportar(app);}finally{libera();}
      expect(c.store.rp_notes).toBe(undefined);expect(JSON.parse(c.store.rp_corrupto_rp_notes)).toBe(roto);});
    test("con todo sano, recorrer la app y cerrar una rutina no aparta nada",async app=>{
      for(const D of [F.vacio,F.dueno,F.madre,F.sinCerrar,F.aMedias,F.dosAnos]){await app.arrancar(D);
        ["history","progress","settings","home"].forEach(v=>{app.w.renderState({v:v});if(v==="progress")app.progresoEntero();});
        app.w.openRoutine(K);app.w.apuntaSerie(PB,20,8,null,null);app.w.finishSession(K,"check");
        expect(app.claves().filter(k=>/corrupto|huerfana/.test(k))).toEqual([]);}});
  });

  /* el cruce con LIMPIA: lo raro por dentro de una clave sana se limpia al leer, y
     lo primero que se guarde despues ya no lo lleva */
  escenario("Robustez · lo que la limpieza quita también se aparta",F.vacio,()=>{
    const a=F.fecha(3),ms=F.momento(3,18,30).getTime(),D0=F.dueno(),con=(k,v)=>Object.assign(F.dueno(),{[k]:v});
    const QUITA=[["registros sin fecha","rp_logs",Object.assign({},D0.rp_logs,{pec_deck:[{sets:[{w:40,reps:12}]}]})],
      ["las series con otra forma","rp_logs",Object.assign({},D0.rp_logs,{pec_deck:[{date:a,k:K,t:ms,sets:{0:{w:40,reps:12}}}]})],
      ["una sesión sin fecha que se entienda","rp_history",[{key:K,name:"Empuje",date:"ayer",iso:"x"}].concat(D0.rp_history)],
      ["un pesaje sin número","rp_bw",[{date:a,kg:"x"},{date:F.fecha(1),kg:72}]],
      ["una nota de la sesión","rp_session",Object.assign({},F.aMedias().rp_session,{notes:{[PB]:{a:1}}})]];
    const ARREGLA=[["la fecha en número","rp_history",[Object.assign({},D0.rp_history[0],{date:ms})]],
      ["los kilos como texto","rp_bw",[{date:a,kg:"71.5"}]],["los pasos como texto","rp_custom",{u_a:{name:"Remo",type:"reps",sets:3,reps:10,rest:60,steps:"Uno\nDos"}}],
      ["las horas como objeto","rp_rem",{enabled:false,times:{0:"07:00",1:"19:30"}}],["huecos en una lista","rp_medidas",[null,{date:a,brazo:36}]]];
    test("el original queda apartado, letra por letra, y ahí sigue cuando la clave se vuelve a guardar",async app=>{
      for(const [n,k,v] of QUITA){await app.arrancar(con(k,v));const crudo=JSON.stringify(v);
        app.w.jget(k,Array.isArray(v)?[]:{});expect([n,app.leer("rp_corrupto_"+k)===crudo]).toEqual([n,true]);
        const limpio=app.w.jget(k,Array.isArray(v)?[]:{});app.w.jset(k,limpio);app.w.jget(k,Array.isArray(v)?[]:{});
        expect([n,guardado(k)===crudo,app.leer("rp_corrupto_"+k)===crudo]).toEqual([n,false,true]);
        expect(app.claves().filter(x=>/corrupto/.test(x))).toEqual(["rp_corrupto_"+k]);}});
    test("lo que solo se arregla no se aparta ni se avisa",async app=>{
      for(const [n,k,v] of ARREGLA){await app.arrancar(con(k,v));app.w.jget(k,Array.isArray(v)?[]:{});
        ["history","progress","settings","home"].forEach(x=>{app.w.renderState({v:x});if(x==="progress")app.progresoEntero();});
        expect([n,app.claves().filter(x=>/corrupto/.test(x)),/no se pudo leer/.test(aviso(app))]).toEqual([n,[],false]);}});
    test("va en la copia, y al volver no se limpia ni se aparta otra vez",async app=>{
      const [,k,v]=QUITA[0];await app.arrancar(con(k,v));app.w.loadLogs();const copia=await exportar(app);
      localStorage.clear();localStorage.setItem("rp_theme",'"light"');await restaurar(app,copia);
      const limpio=app.leer(k);expect(app.w.loadLogs()).toEqual(limpio);expect("pec_deck" in limpio&&limpio.pec_deck.length>0).toBe(false);
      expect(app.leer("rp_corrupto_"+k)===JSON.stringify(v)).toBe(true);
      expect(app.claves().filter(x=>/corrupto/.test(x))).toEqual(["rp_corrupto_"+k]);});
  });

  /* ---- HU04-10: una sesion que no se deja cerrar ---- */
  const AYER=()=>{const D=F.dueno(),t=F.momento(1,18,0).getTime();
    D.rp_history=D.rp_history.slice(1);
    D.rp_session={v:1,key:"gym_tiron",date:F.fecha(1),startedAt:t,lastAt:t+6e5,stepi:0,src:"guided",
      log:{jalon_pecho:[{w:50,reps:9,t:t+6e4},{w:50,reps:8,t:t+18e4}]},notes:{jalon_pecho:"<b>x</b> & «y»"}};return D;};
  const falla=(app,f)=>{const orig=app.w[f];app.w[f]=()=>{throw new Error("dato raro");};return ()=>{app.w[f]=orig;};};
  const PARTES=["rp_logs","rp_logged","rp_streak","rp_history"];
  escenario("Robustez · una sesión que no se deja cerrar",AYER,()=>{
    const entra=async app=>{await app.arrancar(AYER);cierra(app);app.reiniciarMemoria();sinAviso(app);return app.leer("rp_session");};
    test("si guardarla falla a mitad no queda media sesión escrita: se aparta entera, se dice y la nueva empieza",async app=>{
      const s=await entra(app),antes=app.foto(),suelta=falla(app,"recordSession");
      try{app.w.openRoutine(K);app.w.apuntaSerie(PB,20,8,null,null);}finally{suelta();}
      PARTES.forEach(k=>expect([k,guardado(k)]).toEqual([k,antes[k]]));
      expect(app.leer("rp_session_huerfana")).toEqual([s]);
      expect(app.leer("rp_session").key).toBe(K);expect(app.leer("rp_session").log[PB]).toHaveLength(1);
      expect(aviso(app)).toContain("Tirón");expect(aviso(app)).toContain("copia de seguridad");});
    test("una rutina hecha solo con vistos se aparta con ellos",async app=>{
      const ck={jalon_pecho:true};
      await app.arrancar(()=>{const D=AYER();D.rp_session.log={};D.rp_checks={[F.fecha(1)]:{gym_tiron:ck}};return D;});
      cierra(app);app.reiniciarMemoria();const suelta=falla(app,"recordSession");
      try{expect(app.w.closeSess()).toBe(true);}finally{suelta();}
      expect(app.leer("rp_session_huerfana")[0].checks).toEqual(ck);});
    test("una segunda no pisa la primera",async app=>{
      const s=await entra(app),suelta=falla(app,"recordSession");
      try{expect(app.w.closeSess()).toBe(true);
        localStorage.setItem("rp_session",JSON.stringify(Object.assign({},s,{startedAt:s.startedAt+1})));
        expect(app.w.closeSess()).toBe(true);}finally{suelta();}
      expect(app.leer("rp_session_huerfana").map(x=>x.startedAt)).toEqual([s.startedAt,s.startedAt+1]);
      expect(guardado("rp_session")).toBe(null);});
    test("sin sitio para apartarla se queda donde está y no se empieza otra encima",async app=>{
      const s=await entra(app),suelta=falla(app,"recordSession"),libera=sinSitio(app,["rp_session_huerfana"]);
      try{expect(app.w.closeSess()).toBe(false);}finally{suelta();libera();}
      expect(app.leer("rp_session")).toEqual(s);expect(aviso(app)).toContain("sigue abierto");});
    test("si falla después de quedar guardada, no se aparta: ya está en el historial",async app=>{
      const s=await entra(app),n=app.leer("rp_history").length,suelta=falla(app,"scheduleRem");
      try{expect(app.w.closeSess()).toBe(true);}finally{suelta();}
      expect(app.leer("rp_history")).toHaveLength(n+1);
      expect(app.leer("rp_logs").jalon_pecho.filter(r=>r.t===s.startedAt)).toHaveLength(1);
      expect(guardado("rp_session_huerfana")).toBe(null);expect(guardado("rp_session")).toBe(null);});
    test("lo normal: se guarda con su fecha y no se aparta nada",async app=>{
      const s=await entra(app);expect(app.w.closeSess()).toBe(true);
      const r=app.leer("rp_logs").jalon_pecho.filter(r=>r.t===s.startedAt);
      expect(r.map(x=>[x.date,x.sets])).toEqual([[F.fecha(1),s.log.jalon_pecho]]);
      expect(guardado("rp_session_huerfana")).toBe(null);});
    test("la apartada va en la copia y vuelve igual, con su nota escrita tal cual",async app=>{
      const s=await entra(app),suelta=falla(app,"recordSession");try{app.w.closeSess();}finally{suelta();}
      const copia=await exportar(app);await restaurar(app,copia);
      expect(app.leer("rp_session_huerfana")).toEqual([s]);});
    test("una copia con las apartadas en otra forma se rechaza",async app=>{
      await entra(app);const antes=app.foto();
      app.w.importData({files:[new app.w.File(['{"store":{"rp_session_huerfana":{}}}'],"c.json")],value:"c"});
      await app.hasta(()=>/no es una copia válida/.test(aviso(app)),5000,"el rechazo");expect(app.foto()).toEqual(antes);});
    test("si el rescate de ayer no se puede abrir, se dice y la sesión sigue guardada",async app=>{
      const s=await entra(app),suelta=falla(app,"openFinish");try{app.w.resumeSessionCheck();}finally{suelta();}
      expect(app.leer("rp_session")).toEqual(s);expect(aviso(app)).toContain("sin cerrar");});
  });

  /* ---- HU04-11: el menu de compartir falla ---- */
  escenario("Robustez · la copia cuando falla el menú de compartir",F.dueno,()=>{
    function movil(app,dice){const w=app.w,n=w.navigator,mm=w.matchMedia,manda=[];
      w.matchMedia=function(q){return /pointer/.test(q)?{matches:true,media:q}:mm.call(w,q);};
      Object.defineProperty(n,"canShare",{value:()=>true,configurable:true});
      Object.defineProperty(n,"share",{value:o=>{manda.push(o.files.map(f=>f.name));return Promise.reject(new w.DOMException("no",dice));},configurable:true});
      return {manda:manda,fin:()=>{w.matchMedia=mm;delete n.canShare;delete n.share;}};}
    ["NotAllowedError","DataError"].forEach(e=>test("la copia ("+e+"): se descarga, lo dice y es la misma",async app=>{
      app.sembrar(F.dueno);sinAviso(app);const store=app.foto(),n=app.w.__descargas.length,m=movil(app,e);
      try{app.w.exportData();await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"la descarga");
        await app.hasta(()=>/tus descargas/.test(aviso(app)),3000,"el aviso");}finally{m.fin();}
      expect(m.manda).toHaveLength(1);expect(app.w.__descargas).toHaveLength(n+1);
      expect(app.w.__descargas[n].nombre).toBe(m.manda[0][0]);
      expect(JSON.parse(app.w.__descargas[n].texto).store).toEqual(Object.assign(store,{rp_lastexport:JSON.stringify(app.w.today())}));   /* con su fecha (HU-137) */
      expect(app.leer("rp_lastexport")).toBe(app.w.today());}));
    test("los archivos para la hoja de cálculo, igual",async app=>{
      app.sembrar(F.dueno);sinAviso(app);const antes=app.foto(),n=app.w.__descargas.length,m=movil(app,"NotAllowedError");
      try{app.w.aHoja();await app.hasta(()=>/tus descargas/.test(aviso(app)),3000,"el aviso");
        await app.hasta(()=>app.w.__descargas.slice(n).every(d=>d.texto!=null),5000,"los archivos");}finally{m.fin();}
      expect(app.w.__descargas.slice(n).map(d=>d.nombre)).toEqual(m.manda[0]);expect(app.foto()).toEqual(antes);});
    test("cancelar sigue siendo cancelar: ni descarga ni cuenta como copia",async app=>{
      app.sembrar(F.dueno);sinAviso(app);const antes=app.leer("rp_lastexport"),n=app.w.__descargas.length,m=movil(app,"AbortError");
      try{app.w.exportData();await app.hasta(()=>aviso(app)==="No se guardó la copia",3000,"el aviso");}finally{m.fin();}
      expect(app.w.__descargas).toHaveLength(n);expect(app.leer("rp_lastexport")).toBe(antes);});
  });

  /* ---- HU04-09: el historial se llena ---- */
  escenario("Robustez · el historial avisa antes de llenarse",F.dueno,()=>{
    const con=(ses,veces)=>()=>{const D=F.dueno(),e=D.rp_history[0];
      while(D.rp_history.length<ses)D.rp_history.push(Object.assign({},e,{iso:new Date(Date.parse(e.iso)-D.rp_history.length*864e5).toISOString()}));
      if(veces)D.rp_logs.wall_angels=Array.from({length:veces},(_,i)=>({date:F.fecha(veces-i),sets:[],k:"postura_movilidad",t:i+1,checked:true}));
      delete D.rp_lastexport;return D;};
    const cinta=app=>app.texto("#copiaCard .bknag"),tope=app=>[app.ev("HISTMAX"),app.ev("LOGMAX")];
    test("lejos del tope, el recordatorio de siempre",app=>{
      app.sembrar(con(300,300));app.w.renderHome();
      expect(cinta(app)).toContain("Aún no tienes copia de seguridad");expect(cinta(app)).not.toContain("más antiguo");});
    test("cerca del tope de sesiones o de veces de un ejercicio, dice que lo más antiguo se va y que guarde la copia",app=>{
      const [H,L]=tope(app);
      [[H-60,0],[H,0],[60,L-30],[60,L]].forEach(([a,b])=>{app.sembrar(con(a,b));app.w.renderHome();
        expect([a,b,/lo más antiguo/.test(cinta(app)),/guarda aparte la copia/i.test(cinta(app))]).toEqual([a,b,true,true]);
        app.ajuste();expect(app.texto('#setBody [data-t="datos"] .v.av')).toBe("Historial casi lleno");
        app.ajuste("datos");expect(app.texto("#setBody")).toContain("lo más antiguo");});
      app.sembrar(con(300,300));app.ajuste("datos");expect(app.texto("#setBody")).not.toContain("lo más antiguo");});
    test("con una copia reciente no insiste en Inicio",app=>{
      app.sembrar(Object.assign(con(tope(app)[0],0)(),{rp_lastexport:F.fecha(2)}));app.w.renderHome();expect(cinta(app)).toBe("");});
    test("una copia con todo lleno vuelve entera",async app=>{
      const [H,L]=tope(app);app.sembrar(con(H,L));const antes=app.foto(),copia=await exportar(app);await restaurar(app,copia);
      ["rp_history","rp_logs"].forEach(k=>expect(guardado(k)===antes[k]).toBe(true));});
  });

  /* ---- HU04-05: rp_logs y rp_history se leen una vez ----
     Lo recordado tiene que ser siempre lo guardado, letra por letra: si una
     pantalla lo cambiara sin guardarlo, o un guardado fallara, se veria aqui */
  const GRANDES=["rp_logs","rp_history"];
  escenario("Robustez · lo guardado se lee una vez y es lo que se ve",F.dosAnos,()=>{
    const igual=(app,donde)=>{const v={rp_logs:app.w.loadLogs(),rp_history:app.w.loadHist()};
      GRANDES.forEach(k=>expect([donde,k,JSON.stringify(v[k])===(guardado(k)||(k==="rp_logs"?"{}":"[]"))]).toEqual([donde,k,true]));};
    /* cuantas veces se analiza el texto de cada una mientras corre fn */
    const lecturas=(app,fn)=>{const J=app.w.JSON,jp=J.parse,n=[0,0],t=GRANDES.map(guardado);
      J.parse=function(x){t.forEach((y,i)=>{if(x===y)n[i]++;});return jp.apply(this,arguments);};
      try{fn();}finally{J.parse=jp;}return n;};
    const pasos=app=>{const w=app.w,ver=v=>()=>w.renderState({v:v});return [["Inicio",ver("home")],["abrir la rutina",()=>w.openRoutine(K)],
      ["marcar un visto",()=>w.markCheck(K,"caminadora",true)],["entrar a un paso",()=>w.startRoutine(PB)],["pintar el paso",()=>w.renderStep()],
      ["registrar una serie",()=>{app.calma();w.logSet();}],["saltar el descanso",()=>{app.calma();w.skipRest();}],
      ["Historial",ver("history")],["Progreso",ver("progress")],["Progreso, ejercicios",()=>app.progreso("ejercicios")],["Progreso, cuerpo",()=>app.progreso("cuerpo")],["Ajustes",ver("settings")],["otro día",()=>w.calPick(F.fecha(9))],
      ["corregir una serie",()=>w.openSetEdit(PB,0)],["la hoja de cierre",()=>w.openFinish(K)]];};
    test("cada pantalla y cada toque del guiado leen cada una como mucho una vez",app=>{
      app.sembrar(F.dosAnos);app.reiniciarMemoria();
      pasos(app).forEach(([donde,fn])=>{const n=lecturas(app,fn);expect([donde,n[0]<=1,n[1]<=1]).toEqual([donde,true,true]);});
      /* y sin nada nuevo guardado, ninguna mas */
      app.w.renderProgress();expect(lecturas(app,()=>{app.w.renderStep();app.w.renderHome();app.w.renderProgress();})).toEqual([0,0]);
      cierra(app);app.reiniciarMemoria();});
    [["dueno",F.dueno],["madre",F.madre],["dosAnos",F.dosAnos],["sinCerrar",F.sinCerrar]].forEach(([nombre,D])=>
      test("recorrer la app no cambia lo recordado ("+nombre+")",app=>{
        app.sembrar(D);app.reiniciarMemoria();igual(app,"al empezar");
        pasos(app).forEach(([donde,fn])=>{fn();igual(app,donde);});
        const antes=guardado("rp_history");app.w.finishSession(K,"check");igual(app,"cerrada");
        expect(guardado("rp_history")===antes).toBe(false);
        ["home","history","progress"].forEach(v=>{app.w.renderState({v:v});igual(app,v);});cierra(app);app.reiniciarMemoria();}));
    test("lo que escribe otra pestaña se ve en la siguiente lectura",app=>{
      app.sembrar(F.dueno);app.w.loadLogs();app.w.loadHist();
      const L=app.leer("rp_logs");L[PB].push({date:app.w.today(),sets:[{w:99,reps:1}],k:K,t:1});
      localStorage.setItem("rp_logs",JSON.stringify(L));localStorage.setItem("rp_history","[]");
      expect(app.w.loadLogs()).toEqual(L);expect(app.w.loadHist()).toEqual([]);
      localStorage.removeItem("rp_logs");expect(app.w.loadLogs()).toEqual({});igual(app,"sin rp_logs");});
    test("si un guardado no cabe, lo recordado sigue siendo lo guardado",app=>{
      const casos=[["cerrar la rutina","rp_logs",()=>app.w.finishSession(K,"check")],["cerrar la rutina","rp_history",()=>app.w.finishSession(K,"check")],
        ["registrar un día","rp_history",()=>{app.w.calPick(F.fecha(9));app.w.calLogPick(K);}],
        ["borrar una sesión","rp_logs",()=>{const e=app.w.loadHist().find(x=>x.key===K&&x.iso);app.w.__respuestaConfirm=true;try{app.w.calSessDel(e.iso,K);}finally{app.w.__respuestaConfirm=false;}}],
        ["quitar un registro","rp_logs",()=>app.w.logsWrite(l=>{delete l[PB];})],
        ["corregir una serie","rp_logs",()=>{app.w.openSetEdit(PB,0);app.$("#sefix input").value="1";app.$("#sefNota").value="nota";app.w.saveSetEdit(PB,0);}]];
      casos.forEach(([donde,k,fn])=>{app.sembrar(F.dueno);app.reiniciarMemoria();app.w.openRoutine(K);app.w.apuntaSerie(PB,20,8,null,null);
        const antes=guardado(k);igual(app,donde);const libera=sinSitio(app,[k]);try{fn();}finally{libera();}
        try{expect([donde,k,guardado(k)===antes]).toEqual([donde,k,true]);igual(app,donde+" sin sitio en "+k);}
        finally{cierra(app);app.reiniciarMemoria();}});
      app.reiniciarMemoria();});
  });

  escenario("Robustez · las medias sesiones que cuentan juntas",F.dueno,()=>{
    test("si no cabe guardar que contaban juntas, el historial recordado sigue siendo el guardado",app=>{
      const D=F.dueno(),x=Object.assign(D.rp_history[0],{exBase:7,exBaseDone:2,ids:[PB]});app.sembrar(D);app.reiniciarMemoria();
      app.w.loadHist();const antes=guardado("rp_history"),libera=sinSitio(app,["rp_history"]);
      try{expect(app.w.guardaJuntas({[x.key+"|"+x.date]:"x"})).toBe(false);}finally{libera();}
      expect(guardado("rp_history")===antes).toBe(true);expect(JSON.stringify(app.w.loadHist())===antes).toBe(true);
      expect(app.w.guardaJuntas({[x.key+"|"+x.date]:"x"})).toBe(true);expect(app.leer("rp_history")[0].juntas>0).toBe(true);
      app.reiniciarMemoria();});
  });

  /* ---- HU04-06: los vistos de hace meses ---- */
  const VISTOS=n=>()=>{const D=F.dueno();D.rp_checks={};
    for(let i=1;i<=n;i++)D.rp_checks[F.fecha(i)]={gym_empuje:{caminadora:true,press_banca_db:true}};return D;};
  escenario("Robustez · los vistos viejos no se arrastran",F.dueno,()=>{
    test("al marcar quedan los últimos 14 días, enteros, contando hoy",app=>{
      app.sembrar(VISTOS(200));app.reiniciarMemoria();const antes=app.leer("rp_checks");
      app.w.markCheck(K,"caminadora",true);const c=app.leer("rp_checks"),d=Object.keys(c).sort();
      expect(d).toEqual(Object.keys(antes).concat(app.w.today()).sort().slice(-14));
      d.slice(0,-1).forEach(x=>expect(c[x]).toEqual(antes[x]));expect(c[app.w.today()]).toEqual({gym_empuje:{caminadora:true}});});
    test("los de una sesión sin cerrar no se van, tenga los días que tenga",app=>{
      const viejo=F.fecha(60),D=VISTOS(200)(),t=F.momento(60,18,0).getTime();
      D.rp_session={v:1,key:K,date:viejo,startedAt:t,lastAt:t,stepi:0,src:"check",log:{}};
      app.sembrar(D);app.reiniciarMemoria();app.w.podaVistos(D.rp_checks);
      expect(Object.keys(D.rp_checks)).toHaveLength(15);expect(D.rp_checks[viejo]).toEqual({gym_empuje:{caminadora:true,press_banca_db:true}});});
    test("los días de antes se ven igual sin sus vistos: salen de los registros",app=>{
      const D=F.dueno(),dias=[3,9,20,40].map(n=>F.fecha(n));D.rp_checks=VISTOS(200)().rp_checks;
      const pinta=()=>dias.map(d=>{app.w.calPick(d);return app.$("#history").innerHTML;})
        .concat(["home","progress"].map(v=>{app.w.renderState({v:v});return v==="progress"?app.progresoEntero().innerHTML:app.$("#"+v).innerHTML;}));
      app.sembrar(D);app.reiniciarMemoria();const con=pinta();
      const c=app.leer("rp_checks");app.w.podaVistos(c);localStorage.setItem("rp_checks",JSON.stringify(c));
      expect(Object.keys(c)).toHaveLength(14);pinta().forEach((h,i)=>expect([i,h===con[i]]).toEqual([i,true]));});
  });

  /* ---- HU04-04 y HU-85: cada figura se pide cuando se va a ver ---- */
  escenario("Robustez · las figuras llegan una a una",F.dueno,()=>{
    /* la peticion, en manos de la prueba: guiones son los <script> pedidos. Un
       404 de verdad contaria como fallo de la app */
    const aMano=(app,fn)=>{const h=app.doc.head,guiones=[],w=app.w,FIG=w.FIGS;
      h.appendChild=x=>{if(x.tagName==="SCRIPT"){guiones.push(x);return x;}return Node.prototype.appendChild.call(h,x);};
      const olvida=()=>app.ev("[figPide,figTarde].forEach(o=>Object.keys(o).forEach(k=>delete o[k]))");
      w.FIGS={};olvida();
      const slug=g=>/^figs\/(.+)\.js$/.exec(g.getAttribute("src"))[1];
      return Promise.resolve(fn({guiones:guiones,slugs:()=>guiones.map(slug),
        llega:g=>{w.FIGS[slug(g)]=FIG[slug(g)];g.onload();},falla:g=>g.onerror()}))
        .finally(()=>{delete h.appendChild;w.FIGS=FIG;olvida();app.reiniciarMemoria();});};
    const lugares=app=>[["la lista","#routine",()=>app.w.openRoutine(K)],["el paso","#guided",()=>{app.w.openRoutine(K);app.w.startRoutine(PB);}],
      ["la ficha","#planBody",()=>{app.w.renderState({v:"progress"});app.progreso("ejercicios");app.w.openFicha(app.$$("#ejHechos .prrow").find(x=>app.w.figuraDe(x.dataset.ex)),K);}]];
    const todos=(app,sel)=>app.$$(sel+" .diag,"+sel+" .gdiag,"+sel+" .gver");
    /* mzN: el id del recorte de cada mapa, un contador */
    const dibujos=(app,sel)=>todos(app,sel).map(x=>x.outerHTML.replace(/mz\d+/g,"mz"));
    const pedidas=app=>[...new Set(app.w.performance.getEntriesByType("resource").map(e=>(/figs\/(.+)\.js/.exec(e.name)||[])[1]).filter(Boolean))].sort();

    test("Inicio no pide ninguna; abrir la rutina pide las suyas y solo esas, y salen al llegar",async app=>{
      expect(pedidas(app)).toEqual([]);expect(app.$$('script[src^="figs"]')).toHaveLength(0);
      app.w.openRoutine(K);
      const ids=app.$$("#routine .ex").map(e=>e.dataset.ex),con=ids.filter(id=>app.w.figuraDe(id));
      expect(con.length).toBeGreaterThan(5);
      await app.hasta(()=>app.$$("#routine .diag .figmov").length===con.length,8000,"las figuras de la rutina");
      expect(pedidas(app)).toEqual([...new Set(con.map(app.w.figuraDe))].sort());
      /* ya cargadas, no hay hueco que esperar */
      app.w.openRoutine(K);expect(app.$$("#routine .fighueco")).toHaveLength(0);});
    test("mientras llegan queda su hueco, sin el mapa ni saltos de tamaño; al llegar acaban igual que siempre y lo escrito no se toca",async app=>{
      const caja=sel=>todos(app,sel).map(x=>{const r=x.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round).join();});
      for(const [donde,sel,abre] of lugares(app)){
        abre();await Promise.all(todos(app,sel).map(x=>app.w.figuraDe(x.dataset.ex||x.closest(".ex").dataset.ex)).filter(Boolean).map(s=>app.w.figuraLista(s)));
        app.quieto();const con=dibujos(app,sel),cajas=caja(sel);
        expect([donde,/figmov/.test(con.join())]).toEqual([donde,true]);if(donde==="la ficha")app.w.closePlan();
        await aMano(app,m=>{abre();app.quieto();
          expect([donde,m.guiones.length>0]).toEqual([donde,true]);
          app.$$(sel+" .fighueco").forEach(h=>expect(h.innerHTML).toBe(""));
          app.$$(sel+" .gdiag.espera>*").forEach(x=>expect(app.w.getComputedStyle(x).visibility).toBe("hidden"));
          expect([donde,app.$$(sel+" .fighueco,"+sel+" .gdiag.espera").length>0,caja(sel)]).toEqual([donde,true,cajas]);
          const campo=app.doc.createElement("input");campo.value="a medias";app.$(sel).appendChild(campo);
          m.guiones.slice().forEach(m.llega);expect(dibujos(app,sel)).toEqual(con);
          expect(app.$(sel).lastElementChild===campo).toBe(true);expect(campo.value).toBe("a medias");campo.remove();
          if(donde==="la ficha")app.w.closePlan();});}});
    test("si una no llega sale el mapa, sin pedirla en cada pintado, y al rato se vuelve a intentar",app=>aMano(app,async m=>{
      const enMapa=()=>expect(app.$$("#routine .diag svg.mapa")).toHaveLength(app.$$("#routine .diag").length);
      app.w.openRoutine(K);const n=m.guiones.length;m.guiones.slice().forEach(m.falla);enMapa();
      app.w.openRoutine(K);expect(m.guiones).toHaveLength(n);enMapa();
      await app.espera(app.ev("FIG_MS")+50);
      /* se vuelve a pedir con el mapa puesto: no parpadea. Y si llega, sale */
      app.w.openRoutine(K);expect(m.guiones).toHaveLength(2*n);enMapa();
      m.guiones.slice(n).forEach(m.llega);expect(new Set(m.slugs()).size).toBe(n);
      expect(app.$$("#routine .diag .figmov").length).toBe(app.$$("#routine .ex").filter(e=>app.w.figuraDe(e.dataset.ex)).length);}));
    test("con la red atascada sale el mapa a los pocos segundos, y la figura si acaba llegando",app=>aMano(app,async m=>{
      app.w.openRoutine(K);app.w.startRoutine(PB);app.w.openMas("como");
      const paso=()=>app.$("#guided .gver"),ficha=()=>app.$("#masBody .gdiag");
      expect([paso().textContent.trim(),!!paso().querySelector("svg.mapa,.figmov"),ficha().className]).toEqual(["Cómo se hace",false,"gdiag solomapa espera"]);
      await app.espera(app.ev("FIG_MS")+50);
      expect(ficha().className).toBe("gdiag solomapa");expect([paso(),ficha()].map(g=>!!g.querySelector("svg.mapa"))).toEqual([true,true]);
      m.guiones.slice().forEach(m.llega);expect([paso(),ficha()].map(g=>!!g.querySelector(".figmov"))).toEqual([true,true]);app.w.cierraHoja("masov");}));
    test("el dibujo rehecho del hack squat se pide por su archivo nuevo y llega con el nombre de siempre (HU-140)",async app=>{
      const w=app.w,s="hack-squat",antes=w.FIGS&&w.FIGS[s];if(antes)delete w.FIGS[s];
      expect(await w.figuraLista(s)).toBe(true);expect(pedidas(app)).toContain("hack-squat-2");expect(pedidas(app)).not.toContain(s);
      /* tres cuadros enteros: la plataforma empieza en el mismo sitio y el riel llega a la derecha en los tres */
      const c=app.doc.createElement("div");app.doc.body.appendChild(c);try{c.innerHTML=w.figuraSVG(s,true);const l=[...c.querySelectorAll("path")].map(p=>p.getBBox());expect(l).toHaveLength(3);
        l.forEach(b=>{expect(Math.abs(b.x-l[0].x)<1).toBe(true);expect(b.width>440).toBe(true);});}finally{c.remove();}});
    test("al service worker se le piden las de las rutinas de fábrica y las de los ejercicios propios",async app=>{
      const w=app.w,D=F.dueno(),msj=[];D.rp_custom={u_a:{name:"El mío",type:"reps",fig:"goblet-squat"},u_b:{name:"Borrado",del:true,fig:"kettlebell-swing"},
        u_c:{name:"Otro",fig:"landmine-press"},u_d:{name:"Raro",fig:"../sw"}};
      app.sembrar(D);w.mergeCustom();
      /* el de verdad esta en el prototipo: quitar el doble lo deja como estaba */
      Object.defineProperty(w.navigator,"serviceWorker",{configurable:true,value:{ready:Promise.resolve({active:{postMessage:m=>msj.push(m)}})}});
      try{w.figurasSinRed();await app.espera(20);}finally{delete w.navigator.serviceWorker;}
      expect(msj).toHaveLength(1);expect(msj[0].tipo).toBe("figuras");const l=msj[0].lista;
      const R=app.ev("ROUTINES"),FS=app.ev("FIGSLUG"),A=app.ev("figArchivo");
      Object.keys(R).forEach(k=>R[k].list.concat(R[k].extras||[],...Object.values(R[k].swaps||{})).forEach(id=>{if(FS[id])expect([id,l.indexOf(A(FS[id]))>=0]).toEqual([id,true]);}));
      /* el rehecho (HU-140), por su archivo de ahora y no por el de antes */
      expect([l.indexOf("hack-squat-2")>=0,l.indexOf("hack-squat")]).toEqual([true,-1]);
      expect(l).toContain("goblet-squat");expect(l).toContain("landmine-press");expect(l.indexOf("kettlebell-swing")).toBe(-1);
      expect(l.every(s=>/^[a-z][a-z0-9-]*$/.test(s))).toBe(true);expect(new Set(l).size).toBe(l.length);
      app.ev("['u_a','u_b','u_c','u_d'].forEach(id=>{delete EX[id];delete ZONAS[id];})");app.sembrar(F.dueno);});
  });

  /* ---- HU-109: lo que escribe la persona puede ser una sola palabra muy larga ---- */
  const LARGO=()=>{const D=F.dueno(),a="a".repeat(60),link="https://www.youtube.com/watch?v=abcdefghijk&list=PLabcdefghijklmnopqrstuvwxyz0123456789";
    D.rp_custom=Object.assign(D.rp_custom||{},{u_largo:{name:a,type:"reps",sets:2,reps:"10",rest:60,load:false,zona:"core",eq:"ninguno",steps:[link]}});
    /* el que ya tiene agregado en Tiron, fuera de su sitio: sale «… iría mejor en otro sitio», con «Ordenar» */
    D.rp_custom.u_l8k2x1.name="g".repeat(60);
    D.rp_rutinas={v:1,r:{r_larga:{name:"m".repeat(40),desc:"",group:"Gimnasio",list:["u_largo",PB],warm:[],alt:{},propia:true}}};
    D.rp_notes={u_largo:link,press_banca_db:link};D.rp_history.slice(0,2).forEach(h=>{h.key="r_larga";h.name="m".repeat(40);});return D;};
  escenario("Robustez · un nombre o un enlace sin espacios (HU-109)",LARGO,()=>{
    test("se parte: ninguna pantalla ni hoja se sale de ancho, de 360 a 820 px y con la letra al 130 %",async app=>{const w=app.w,mal=[],tab=v=>app.$('#nav .tab[data-v="'+v+'"]').click();
      const mide=q=>{const d=app.doc.documentElement,c=app.$(".hoja.show .ovcard");[["pagina",d],["hoja",c]].forEach(x=>{if(x[1]&&x[1].scrollWidth>x[1].clientWidth+1)mal.push([app.frame.style.width,q,x[0],x[1].scrollWidth]);});};
      const hoja=async(q,abre)=>{app.calma();app.ev("sordoT=-Infinity");abre();mide(q);w.history.back();await app.hasta(()=>!app.$(".hoja.show"),3000,"que se cierre "+q);};
      try{for(const [px,pct] of [[360,100],[360,130],[820,130]]){app.frame.style.width=px+"px";app.doc.documentElement.style.fontSize=pct+"%";
        tab("home");mide("Inicio");await hoja("Otra rutina hoy",()=>w.openHoy());tab("history");mide("Calendario");tab("progress");app.progreso("ejercicios");mide("Progreso");
        await hoja("la ficha",()=>app.$('#progress [data-ex="'+PB+'"]').click());
        w.openRoutine("gym_tiron");expect(app.texto("#routine .ordena")).toContain("ggg");mide("Ordenar");w.openRoutine("r_larga");mide("la rutina");w.openEditor("r_larga");mide("Editar rutina");w.openRoutine("r_larga");
        w.startRoutine("u_largo");mide("el guiado");await hoja("Más",()=>app.$("#masBtn").click());w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"salir del guiado");}
      }finally{app.frame.style.width="400px";app.doc.documentElement.style.fontSize="";app.reiniciarMemoria();}
      expect(mal).toEqual([]);});
  });
})();
