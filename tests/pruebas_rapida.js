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
