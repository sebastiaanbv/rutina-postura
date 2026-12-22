/* Compartir como texto (HU-32): el boton de la pantalla de fin y el de la tarjeta
   de la semana pasada. Con el menu del telefono, con el portapapeles y sin
   ninguno; cancelar; y que compartir no escribe nada. Los textos, con cifras
   puestas a mano, estan en tests/pruebas_logica.js (la sesion) y en
   tests/pruebas_semana.js (la semana). */
(function(){
  const F=Fixtures,K="gym_empuje",PB="press_banca_db";
  /* las guardas de toque doble cuentan en tiempo real; aqui cada toque es aparte */
  const suelta=app=>app.ev("sordoT=barraT=pintadoT=-Infinity");
  const boton=(app,raiz)=>app.$$(raiz+" button").find(b=>b.textContent.trim()==="Compartir");
  const aviso=app=>app.$("#toast").classList.contains("show")?app.texto("#toast"):"";
  const callado=app=>{app.ev("clearTimeout(toastT)");app.$("#toast").classList.remove("show");};
  const lunesPasado=app=>app.w.masDias(app.w.wkKey(new Date()),-7);
  /* deja a la prueba contestar por el telefono: cada llamada se apunta en l.
     share o copia sin pasar: ese telefono no lo tiene */
  async function telefono(app,o,fn){const n=app.w.navigator,l={share:[],copia:[]},pon=(k,v)=>Object.defineProperty(n,k,{value:v,configurable:true});
    pon("share",o.share?d=>{l.share.push(d);return o.share(d);}:undefined);
    pon("clipboard",o.copia?{writeText:t=>{l.copia.push(t);return o.copia(t);}}:undefined);
    try{suelta(app);callado(app);return await fn(l);}finally{delete n.share;delete n.clipboard;callado(app);}}
  const bien=()=>Promise.resolve(),mal=nombre=>()=>Promise.reject(new DOMException("no",nombre));
  /* termina una sesion con dos series y una nota, y deja la pantalla de fin */
  function termina(app){app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);app.w.startRoutine(PB);
    app.w.apuntaSerie(PB,31,9,null,app.ev("stepi"));app.w.apuntaSerie(PB,30,8,null,app.ev("stepi"));
    app.w.guardaNotaHoy(PB,Object.assign(app.doc.createElement("textarea"),{value:"molestaba el hombro"}));
    app.w.finish();expect(!!app.$("#guided .donesum")).toBe(true);
    return app.w.sessionShareText(app.leer("rp_history")[0]);}
  function inicio(app){app.reiniciarMemoria();app.sembrar(F.dueno);app.w.show("home");app.w.renderHome();
    return app.w.weekShareText(lunesPasado(app));}
  const SITIOS=[["la pantalla de fin","#guided .done",termina],["la semana pasada","#recapCard",inicio]];

  escenario("Compartir · el menú, el portapapeles o a mano (HU-32)",F.dueno,()=>{
    SITIOS.forEach(([donde,raiz,abre])=>{
      test(donde+": pasa el texto, y solo el texto, al menú del teléfono; no escribe ninguna clave ni dice nada",async app=>{
        const t=abre(app);expect(t.split("\n").length).toBeGreaterThan(1);
        const antes=app.foto(),pinta=app.$(raiz).innerHTML;
        await telefono(app,{share:bien,copia:bien},async l=>{boton(app,raiz).click();await app.espera(20);
          expect(l.share).toEqual([{text:t}]);expect(l.copia).toEqual([]);expect(aviso(app)).toBe("");});
        expect(app.foto()).toEqual(antes);expect(app.$(raiz).innerHTML).toBe(pinta);
        expect(t).not.toContain("hombro");expect(t).not.toMatch(/peso medio|undefined|NaN|null|<|>/);});

      test(donde+": sin menú, o si el menú falla, copia el mismo texto y lo dice",async app=>{
        const t=abre(app),antes=app.foto();
        for(const share of [undefined,mal("NotAllowedError")])await telefono(app,{share:share,copia:bien},async l=>{
          boton(app,raiz).click();await app.hasta(()=>aviso(app),2000,"el aviso");
          expect(l.copia).toEqual([t]);expect(aviso(app)).toMatch(/^Copiado/);});
        expect(app.foto()).toEqual(antes);});

      test(donde+": cancelar el menú no dice nada, no copia y no escribe nada",async app=>{
        abre(app);const antes=app.foto();
        await telefono(app,{share:mal("AbortError"),copia:bien},async l=>{boton(app,raiz).click();await app.espera(50);
          expect([l.share.length,l.copia.length,aviso(app),app.$("#planov").classList.contains("show")]).toEqual([1,0,"",false]);});
        expect(app.foto()).toEqual(antes);});

      test(donde+": sin menú ni portapapeles, el texto sale seleccionado en una hoja y al cerrarla se sigue donde se estaba",async app=>{
        const t=abre(app),antes=app.foto(),vista=app.activa();
        for(const copia of [undefined,mal("NotAllowedError")])await telefono(app,{copia:copia},async()=>{
          boton(app,raiz).click();await app.hasta(()=>app.$("#planov").classList.contains("show"),2000,"la hoja");
          const c=app.$("#planBody textarea");
          expect([c.value,c.readOnly,c.selectionStart,c.selectionEnd]).toEqual([t,true,0,t.length]);
          expect(aviso(app)).toBe("");suelta(app);app.$("#planov .ovpie button").click();
          await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"que se cierre la hoja");
          expect([app.activa(),!!boton(app,raiz)]).toEqual([vista,true]);});
        expect(app.foto()).toEqual(antes);});

      test(donde+": un toque doble pide un solo menú",async app=>{
        abre(app);await telefono(app,{share:()=>new Promise(()=>{}),copia:bien},async l=>{
          const b=boton(app,raiz);b.click();b.click();b.click();await app.espera(20);
          expect([l.share.length,l.copia.length]).toEqual([1,0]);});});
    });

    test("el toque doble de «Finalizar» no comparte, y después «Volver al inicio» lleva a Inicio",async app=>{
      termina(app);await telefono(app,{share:bien,copia:bien},async l=>{
        app.ev("barraSorda(DOBLE_MS)");boton(app,"#guided .done").click();await app.espera(20);
        expect([l.share.length,l.copia.length]).toEqual([0,0]);
        suelta(app);app.$("#guided .donepie .gbtn").click();
        await app.hasta(()=>app.activa()==="home",3000,"Inicio");});
      app.reiniciarMemoria();});

    test("sin nada que guardar no hay qué compartir",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);app.w.startRoutine(PB);app.w.finish();
      expect(app.texto("#guided .done")).toContain("Nada nuevo que guardar");
      expect(!!boton(app,"#guided")).toBe(false);app.reiniciarMemoria();});

    test("la sesión de ayer que se rescata comparte la suya, no la de hoy",async app=>{
      const D=F.sinCerrar(),k=D.rp_session.key;app.reiniciarMemoria();app.sembrar(D);
      app.w.doneScreen(app.w.cierraSesion(k,"check",true),k);app.w.show("guided");
      const e=app.leer("rp_history")[0],n=Object.keys(D.rp_session.log).filter(id=>D.rp_session.log[id].length).length;
      await telefono(app,{share:bien},async l=>{boton(app,"#guided .done").click();await app.espera(20);
        const x=l.share[0].text.split("\n");
        expect(x[0].indexOf(app.ev("ROUTINES")[k].name+" · ")).toBe(0);
        expect(x.length-1).toBe(e.exDone);expect(x.filter(s=>/ × |\d reps/.test(s)).length).toBe(n);});
      app.reiniciarMemoria();});
  });
})();
