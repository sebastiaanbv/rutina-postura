/* El cierre de la sesion (Sprint 4, DISENO 7 y 12): la pantalla de fin, que
   llega en orden y sin hacer esperar (HU-76). Corre en las dos pasadas. */
(function(){
  const F=Fixtures,K="gym_empuje",E="press_banca_db",FIN=[40,60,80];
  const boton=(app,sel,txt)=>app.$$(sel).find(b=>b.textContent.indexOf(txt)>=0);
  /* anota lo que se le pide al motor */
  function motor(app){const l=[];Object.defineProperty(app.w.navigator,"vibrate",{configurable:true,
    value(p){l.push(JSON.parse(JSON.stringify(p)));return true;}});return l;}
  const deFin=l=>l.filter(p=>JSON.stringify(p)===JSON.stringify(FIN)).length;
  /* un record (200 kg) y al final, por donde lo hace la persona */
  const serie=app=>{app.w.openRoutine(K);app.w.startRoutine(E);app.ev("curW=200;curReps=8");app.w.logSet();app.ev("clearTimer()");};
  const CAMINOS={
    guiado:app=>{serie(app);app.w.finish();},
    hoja:app=>{serie(app);app.w.show("routine");app.w.openRoutine(K,true);app.w.openFinish();boton(app,"#finBody .btn","Finalizar y guardar").click();}};
  /* sin la guardia del segundo toque de uno doble (DOBLE_MS), que es de HU-25 y va
     aparte: aqui se toca una vez */
  const vuelve=app=>{app.calma();boton(app,"#guided .donepie button","Volver al inicio").click();};
  const asienta=async app=>{await app.hasta(()=>!app.$("#finov.show,#planov.show"),3000,"que se cierre la hoja");await app.espera(30);};
  async function fuera(app){delete app.w.navigator.vibrate;await asienta(app);app.w.toastFuera();app.reiniciarMemoria();app.sembrar(F.dueno);app.w.show("home");}

  escenario("Cierre · la pantalla de fin llega en orden (HU-76)",F.dueno,()=>{
    for(const c of Object.keys(CAMINOS))test("desde "+c+": cifras, récords y racha, una tras otra y en menos de 500 ms; con menos movimiento, un solo fundido",async app=>{
      try{await app.arrancar(F.dueno);CAMINOS[c](app);expect(app.activa()).toBe("guided");
        const l=app.$$("#guided .done .finin"),q=l.map(e=>e.classList.contains("doneprs")?"récords":e.querySelector(".donest")?"racha":e.parentElement.classList.contains("donesum")?"cifra":"?");
        expect(q).toEqual(["cifra","cifra","cifra","récords","racha"]);
        /* el orden en que llegan es el orden en que se leen */
        const y=l.map(e=>e.getBoundingClientRect().top);expect(y[3]).toBeGreaterThan(y[0]);expect(y[4]).toBeGreaterThan(y[3]);
        const an=l.map(e=>e.getAnimations()),t=a=>a.effect.getComputedTiming(),hero=app.$("#guided .done svg.hero").getAnimations({subtree:true});
        an.forEach(a=>expect(a).toHaveLength(1));
        if(Pruebas.reducido){an.forEach(([a])=>expect([a.transitionProperty,a.animationName,t(a).delay,t(a).endTime]).toEqual(["opacity",undefined,0,150]));
          /* la ilustracion, completa ya */
          expect(hero.filter(a=>a.playState!=="finished")).toEqual([]);
          const arco=app.$("#guided .done svg.hero [style*=drawring]"),cs=app.w.getComputedStyle(arco);
          expect(parseFloat(cs.strokeDashoffset)).toBeCloseTo(parseFloat(cs.getPropertyValue("--fin"))||0,1);}
        else{an.forEach(([a],i)=>{expect([a.animationName,t(a).delay,t(a).duration,t(a).iterations]).toEqual(["stageIn",i*60,240,1]);
            const ks=a.effect.getKeyframes(),que=new Set();ks.forEach(k=>Object.keys(k).forEach(p=>que.add(p)));
            ["offset","computedOffset","easing","composite"].forEach(p=>que.delete(p));expect([...que].sort()).toEqual(["opacity","transform"]);
            const d=(ks[0].transform.match(/translateY\((-?[\d.]+)px\)/)||[])[1];expect(Math.abs(d)>0&&Math.abs(d)<=8).toBe(true);});
          expect(hero.map(a=>a.animationName)).toContain("drawring");hero.forEach(a=>expect(t(a).endTime<=450).toBe(true));
          expect(Math.max(...an.map(([a])=>t(a).endTime))<500).toBe(true);}
      }finally{await fuera(app);}});
    test("el récord está escrito y a la vista aunque ninguna animación corra",async app=>{
      try{await app.arrancar(F.dueno);CAMINOS.guiado(app);const r=app.$("#guided .doneprs");
        expect(app.leer("rp_history")[0].pr.map(p=>p.id)).toEqual([E]);
        const dice=()=>{expect(r.textContent).toContain("Récord personal");expect(r.textContent).toContain("200 kg × 8");};
        dice();app.doc.getAnimations().forEach(a=>a.cancel());dice();
        app.$$("#guided .finin").forEach(e=>{const cs=app.w.getComputedStyle(e);expect([cs.opacity,cs.transform]).toEqual(["1","none"]);});
        expect(r.getBoundingClientRect().height).toBeGreaterThan(30);
      }finally{await fuera(app);}});
    test("«Volver al inicio» se puede pulsar desde el primer fotograma: nada de la entrada para los toques",async app=>{
      try{await app.arrancar(F.dueno);CAMINOS.guiado(app);
        const b=boton(app,"#guided .donepie button","Volver al inicio"),r=b.getBoundingClientRect(),cs=e=>app.w.getComputedStyle(e);
        expect(b.getAnimations()).toEqual([]);expect(cs(b.parentElement).opacity).toBe("1");
        expect(app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b).toBe(true);
        app.$$("#guided .done,#guided .done *").forEach(e=>expect(cs(e).pointerEvents).not.toBe("none"));
        vuelve(app);expect(app.activa()).toBe("home");
        await app.hasta(()=>(app.w.history.state||{}).v==="home",3000,"la entrada de Inicio");await app.espera(50);expect(app.activa()).toBe("home");
      }finally{await fuera(app);}});
    test("la vibración de cierre, una sola vez por sesión y al llegar al final, venga del guiado o de la hoja",async app=>{
      try{for(const c of Object.keys(CAMINOS)){await app.arrancar(F.dueno);const l=motor(app);
          CAMINOS[c](app);expect([c,deFin(l),l[l.length-1]]).toEqual([c,1,FIN]);
          await asienta(app);vuelve(app);await app.espera(80);
          app.w.renderHome();app.w.openRoutine(K);await app.espera(20);expect([c,deFin(l)]).toEqual([c,1]);await fuera(app);}
      }finally{await fuera(app);}});
    test("sin nada que guardar o con el teléfono lleno no hay cierre que celebrar: ni vibra ni entra nada",async app=>{
      const P=app.w.Storage.prototype,orig=P.setItem;
      try{app.sembrar(F.vacio);const l=motor(app);app.w.openRoutine(K);app.w.startRoutine();app.w.finish();
        expect(app.texto("#guided .done")).toContain("Nada nuevo que guardar");expect([l,app.$$("#guided .finin").length]).toEqual([[],0]);
        app.reiniciarMemoria();app.sembrar(F.vacio);app.w.openRoutine(K);app.w.startRoutine(E);app.ev("curW=20;curReps=8");app.w.logSet();app.ev("clearTimer()");
        P.setItem=function(k,v){if(k==="rp_history")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
        l.length=0;app.w.finish();expect(app.texto("#guided")).toContain("Intentar de nuevo");expect(deFin(l)).toBe(0);
        /* al volver a intentarlo, si */
        P.setItem=orig;app.calma();boton(app,"#guided button","Intentar de nuevo").click();expect(!!app.$("#guided .donesum")).toBe(true);expect(deFin(l)).toBe(1);
      }finally{P.setItem=orig;await fuera(app);}});
  });
  [["vacio",F.vacio,K],["dueno",F.dueno,K],["madre",F.madre,"salud_fuerza_b"],["aMedias",F.aMedias,K]].forEach(([n,datos,k])=>
    escenario("Cierre · humo del resumen y del final con "+n+" (HU-76)",datos,()=>{
      test("abrir el resumen, guardar y volver al inicio",async app=>{
        const l=motor(app);
        try{app.w.openRoutine(k);const id=app.w.effList(k)[0];if(!app.w.isChecked(k,id))app.w.toggleCheck(id,0);
          app.w.openFinish();expect(app.$("#finov").classList.contains("show")).toBe(true);expect(app.texto("#finBody")).toContain("Finalizar y guardar");expect(deFin(l)).toBe(0);
          boton(app,"#finBody .btn","Finalizar y guardar").click();expect(app.$$("#guided .donesum>div")).toHaveLength(3);
          const f=app.$$("#guided .finin");expect(f.length).toBe(app.$("#guided .doneprs")?5:4);
          app.quieto();f.forEach(e=>{const cs=app.w.getComputedStyle(e);expect(cs.opacity).toBe("1");expect(cs.transform).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);});
          expect(deFin(l)).toBe(1);await asienta(app);vuelve(app);await app.espera(80);expect(app.activa()).toBe("home");
        }finally{delete app.w.navigator.vibrate;app.reiniciarMemoria();}});}));
})();
