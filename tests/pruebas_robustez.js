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

  /* ---- HU04-12: un dato que no se puede leer ---- */
  const TROCEADO=()=>{const D=F.dueno(),t=JSON.stringify(D.rp_logs);delete D.rp_logs;
    D.__crudo={rp_logs:t.slice(0,-40)};return D;};
  escenario("Robustez · un dato que no se puede leer",F.dueno,()=>{
    test("un rp_logs cortado se aparta entero, se avisa una vez y lo que se registre después no lo pisa",async app=>{
      const roto=TROCEADO().__crudo.rp_logs;await app.arrancar(TROCEADO);
      expect(app.leer("rp_corrupto_rp_logs")).toBe(roto);
      /* leer no toca el original */
      expect(guardado("rp_logs")).toBe(roto);
      expect(aviso(app)).toContain("no se pudo leer");expect(aviso(app)).toContain("copia de seguridad");
      sinAviso(app);app.w.renderHome();app.w.renderProgress();expect(aviso(app)).toBe("");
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
      ["history","progress","settings","home"].forEach(v=>app.w.renderState({v:v}));
      expect(app.$$("b").some(b=>b.textContent==="x")).toBe(false);});
    test("un dato dañado que no cupo apartar va igual en la copia",async app=>{
      await app.arrancar(F.dueno);const roto='{"a":1';localStorage.setItem("rp_notes",roto);
      const libera=sinSitio(app,["rp_corrupto_rp_notes"]);let c;try{c=await exportar(app);}finally{libera();}
      expect(c.store.rp_notes).toBe(undefined);expect(JSON.parse(c.store.rp_corrupto_rp_notes)).toBe(roto);});
    test("con todo sano, recorrer la app y cerrar una rutina no aparta nada",async app=>{
      for(const D of [F.vacio,F.dueno,F.madre,F.sinCerrar]){await app.arrancar(D);
        ["history","progress","settings","home"].forEach(v=>app.w.renderState({v:v}));
        app.w.openRoutine(K);app.w.apuntaSerie(PB,20,8,null,null);app.w.finishSession(K,"check");
        expect(app.claves().filter(k=>/corrupto|huerfana/.test(k))).toEqual([]);}});
  });

  /* ---- HU04-10: una sesion que no se deja cerrar ---- */
  const AYER=()=>{const D=F.dueno(),t=F.momento(1,18,0).getTime();
    D.rp_history=D.rp_history.slice(1);
    D.rp_session={v:1,key:"gym_tiron",date:F.fecha(1),startedAt:t,lastAt:t+6e5,stepi:0,src:"guided",
      log:{jalon_pecho:[{w:50,reps:9,t:t+6e4},{w:50,reps:8,t:t+18e4}]},notes:{jalon_pecho:"<b>x</b> & «y»"}};return D;};
  const falla=(app,f)=>{const orig=app.w[f];app.w[f]=()=>{throw new Error("dato raro");};return ()=>{app.w[f]=orig;};};
  const PARTES=["rp_logs","rp_logged","rp_streak","rp_history"];
  escenario("Robustez · una sesión que no se deja cerrar",AYER,()=>{
    const entra=async app=>{await app.arrancar(AYER);if(app.$("#finov").classList.contains("show"))app.$("#finov").classList.remove("show");
      app.reiniciarMemoria();sinAviso(app);return app.leer("rp_session");};
    test("si guardarla falla a mitad no queda media sesión escrita: se aparta entera, se dice y la nueva empieza",async app=>{
      const s=await entra(app),antes=app.foto(),suelta=falla(app,"recordSession");
      try{app.w.openRoutine(K);app.w.apuntaSerie(PB,20,8,null,null);}finally{suelta();}
      PARTES.forEach(k=>expect([k,guardado(k)]).toEqual([k,antes[k]]));
      expect(app.leer("rp_session_huerfana")).toEqual([s]);
      expect(app.leer("rp_session").key).toBe(K);expect(app.leer("rp_session").log[PB]).toHaveLength(1);
      expect(aviso(app)).toContain("Tirón");expect(aviso(app)).toContain("copia de seguridad");});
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
      expect(app.leer("rp_session")).toEqual(s);expect(aviso(app)).toContain("sigue abierta");});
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
      expect(JSON.parse(app.w.__descargas[n].texto).store).toEqual(store);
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
    const cinta=app=>app.texto("#routines .bknag"),tope=app=>[app.ev("HISTMAX"),app.ev("LOGMAX")];
    test("lejos del tope, el recordatorio de siempre",app=>{
      app.sembrar(con(300,300));app.w.renderHome();
      expect(cinta(app)).toContain("Aún no tienes copia de seguridad.");expect(cinta(app)).not.toContain("más antiguo");});
    test("cerca del tope de sesiones o de veces de un ejercicio, dice que lo más antiguo se va y que guarde la copia",app=>{
      const [H,L]=tope(app);
      [[H-60,0],[H,0],[60,L-30],[60,L]].forEach(([a,b])=>{app.sembrar(con(a,b));app.w.renderHome();
        expect([a,b,/lo más antiguo/.test(cinta(app)),/guarda aparte la copia/i.test(cinta(app))]).toEqual([a,b,true,true]);
        app.w.renderSettings();expect(app.texto("#setBody")).toContain("lo más antiguo");});
      app.sembrar(con(300,300));app.w.renderSettings();expect(app.texto("#setBody")).not.toContain("lo más antiguo");});
    test("con una copia reciente no insiste en Inicio",app=>{
      app.sembrar(Object.assign(con(tope(app)[0],0)(),{rp_lastexport:F.fecha(2)}));app.w.renderHome();expect(cinta(app)).toBe("");});
    test("una copia con todo lleno vuelve entera",async app=>{
      const [H,L]=tope(app);app.sembrar(con(H,L));const antes=app.foto(),copia=await exportar(app);await restaurar(app,copia);
      ["rp_history","rp_logs"].forEach(k=>expect(guardado(k)===antes[k]).toBe(true));});
  });
})();
