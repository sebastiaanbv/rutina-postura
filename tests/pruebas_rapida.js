/* Lo que la app lee y repite en cada toque (HU-118). En cuentas y no en milisegundos: valen
   igual en cualquier maquina, y dicen cual de las causas de una lentitud volvio. */
(function(){
  const F=Fixtures,K="gym_empuje";
  const limpio=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);app.ev("mergeCustom();sordoT=hojaT=-Infinity");};
  /* {clave: veces que fn la lee del telefono} */
  const lee=(app,fn)=>{const P=app.w.Storage.prototype,g=P.getItem,n={};
    P.getItem=function(k){n[k]=(n[k]||0)+1;return g.apply(this,arguments);};try{fn();}finally{P.getItem=g;}return n;};
  /* cuantas veces llama fn a una funcion de la app */
  const llama=(app,f,fn)=>{const w=app.w,de=w[f];let n=0;w[f]=function(){n++;return de.apply(this,arguments);};
    try{fn();}finally{w[f]=de;}return n;};
  /* las ultimas ocho semanas de unos datos: la misma persona, con menos historial */
  const corto=D=>{const d=F.fecha(56);Object.keys(D.rp_logs).forEach(id=>{D.rp_logs[id]=D.rp_logs[id].filter(r=>r.date>=d);});
    D.rp_history=D.rp_history.filter(h=>h.date.split("/").reverse().join("-")>=d);D.rp_bw=D.rp_bw.filter(x=>x.date>=d);return D;};
  const PANTALLAS={"La rutina":app=>app.w.openRoutine(K),Inicio:app=>app.w.renderHome(),"Progreso, Resumen":app=>app.progreso("resumen"),
    "Progreso, Ejercicios":app=>app.progreso("ejercicios"),"Progreso, Cuerpo":app=>app.progreso("cuerpo"),Calendario:app=>app.w.renderHistory()};

  escenario("Rápida · agregar un ejercicio (HU-118)",F.dueno,()=>{
    const abre=app=>{limpio(app,F.dueno());app.w.openRoutine(K);app.ev("sordoT=-Infinity");app.w.openAddEx(K);},
      cierra=app=>{app.w.history.back();return app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre");};
    test("abrir la hoja con la biblioteca ya cargada pinta la lista una sola vez",async app=>{
      await app.w.bibCarga();abre(app);const f=app.$("#addList .planopt");expect(!!f).toBe(true);await app.w.bibCarga();await null;await null;
      expect(app.$("#addList .planopt")===f).toBe(true);await cierra(app);});
  });

  /* cada fila volvia a leer lo anotado, y la lista entera otras tres veces */
  escenario("Rápida · lo que duele, en la hoja de agregar (HU-118)",()=>{const D=F.dueno();D.rp_pain={press_banca_db:[F.fecha(2),F.fecha(0)]};return D;},()=>{
    test("las molestias se leen una vez por lista y no una por fila",async app=>{
      await app.w.bibCarga();app.reiniciarMemoria();app.w.openRoutine(K);app.ev("sordoT=-Infinity");const n=lee(app,()=>app.w.openAddEx(K));
      expect(app.$$("#addList .mol").length).toBeGreaterThan(3);expect(app.$$("#addList .planopt").length).toBeGreaterThan(40);
      expect(n.rp_pain).toBeLessThan(app.$$("#addList .planopt").length/2);
      app.w.history.back();await app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre");});
  });

  /* de cero: el buscador se prepara con la primera letra */
  escenario("Rápida · la primera letra del buscador (HU-118)",F.dueno,()=>{
    test("se prepara sin repasar todas las frases en cada nombre",async app=>{
      await app.w.bibCarga();limpio(app,F.dueno());app.w.openRoutine(K);app.ev("sordoT=-Infinity");app.w.openAddEx(K);
      const S=app.w.String.prototype,r=S.replace,c=app.$("#addq");let n=0;S.replace=function(){n++;return r.apply(this,arguments);};
      c.value="p";try{c.dispatchEvent(new app.w.Event("input",{bubbles:true}));}finally{S.replace=r;}
      const fichas=app.w.eval("bibTodas()").length;expect(app.$$("#addList .planopt").length).toBeGreaterThan(5);
      expect(fichas).toBeGreaterThan(250);/* con las frases una a una eran 455 */ expect(n/fichas).toBeLessThan(110);
      app.w.history.back();await app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre");});
  });
})();
