/* El cierre de la sesion (Sprint 4, DISENO 7 y 12): la pantalla de fin, que
   llega en orden y sin hacer esperar (HU-76), y la racha que sube al volver a
   Inicio (HU-77). Corre en las dos pasadas. */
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
        const dice=()=>{expect(r.textContent).toContain("Récord personal");expect(r.textContent.replace(/\s/g," ")).toContain("200 kg c/u × 8");};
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

  /* ---- la racha que sube, en Inicio (HU-77) ---- */
  const UI="rp_ui_racha",AYER=F.fecha(1);
  const hoy=app=>app.w.today(),late=app=>app.$("#home .streak").classList.contains("sube"),tab=(app,v)=>{app.ev("sordoT=-Infinity");app.$('.nav .tab[data-v="'+v+'"]').click();};
  /* tres semanas cumplidas y la de ahora a una sesion de cumplirse, sea el dia
     que sea: la que se termina en la prueba sube la racha de 3 a 4 */
  function alBorde(){const D=F.vacio(),h=[],lunes=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7-7*n);return d;};
    [1,2,3].forEach(n=>[0,1,2].forEach(i=>{const d=lunes(n);d.setDate(d.getDate()+i);
      h.push({key:["gym_empuje","gym_tiron","gym_pierna"][i],name:"Rutina",iso:d.toISOString(),day:"Lun",date:"01/01/2026",time:"12:00",sets:3,vol:0,exDone:5,exTotal:5});}));
    D.rp_history=h.sort((a,b)=>a.iso<b.iso?1:-1);D.rp_weekgoal={};[1,2,3].forEach(n=>{D.rp_weekgoal[F.ds(lunes(n))]=3;});
    /* un solo dia de fuerza en el plan: la meta de esta semana es 1 */
    D.rp_plan=["gym_empuje",null,null,null,null,null,null];return D;}
  /* Inicio con la racha r ya en los datos y v como la ultima vista */
  const con=(app,ui)=>{const D=alBorde();if(ui!==undefined)D[UI]=ui;app.sembrar(D);app.reiniciarMemoria();
    /* leer el estilo cierra el gesto de la prueba anterior: quitar y poner la clase sin
       que se calcule entre medias no lo vuelve a empezar */
    const s=app.$("#home .streak");s.classList.remove("sube");app.w.getComputedStyle(s.querySelector(".n")).animationName;app.w.getComputedStyle(s.querySelector(".fl .ic")).animationName;
    if(app.activa()!=="home")app.w.show("home");};

  escenario("Cierre · la racha que sube, un solo gesto (HU-77)",alBorde,()=>{
    test("sube respecto a la última vista: .sube al pintar Inicio, y al volver a pintarlo ya no",app=>{
      con(app,{v:2,d:AYER});expect(app.w.weekStats().racha).toBe(3);
      app.w.renderHome();expect([app.texto("#stCount"),late(app)]).toEqual(["3",true]);expect(app.leer(UI)).toEqual({v:3,d:hoy(app)});
      app.w.renderHome();expect([app.texto("#stCount"),late(app)]).toEqual(["3",false]);expect(app.leer(UI)).toEqual({v:3,d:hoy(app)});});
    test("como mucho una vez al día, aunque vuelva a subir; al día siguiente, otra vez",app=>{
      con(app,{v:2,d:hoy(app)});app.w.renderHome();expect(late(app)).toBe(false);expect(app.leer(UI)).toEqual({v:3,d:hoy(app)});
      /* la fecha es la del ultimo gesto y no la de la ultima visita: haber abierto Inicio hoy no lo gasta */
      con(app,{v:2,d:""});app.w.renderHome();expect(late(app)).toBe(true);
      con(app,{v:2,d:AYER});app.w.renderHome();expect(late(app)).toBe(true);});
    test("si baja o se reinicia, la cifra cambia sin clase, sin animación y sin ningún texto nuevo",app=>{
      con(app,{v:3,d:AYER});app.w.renderHome();const quieto=app.texto("#home");expect(late(app)).toBe(false);
      for(const v of [4,12]){con(app,{v:v,d:AYER});app.w.renderHome();expect([late(app),app.texto("#home")]).toEqual([false,quieto]);
        expect(app.$(".streak").getAnimations({subtree:true})).toEqual([]);expect(app.leer(UI)).toEqual({v:3,d:AYER});}
      /* desde cero vuelve a contar */
      app.sembrar(Object.assign(F.vacio(),{[UI]:{v:3,d:AYER}}));app.w.renderHome();expect([app.texto("#stCount"),late(app),app.leer(UI).v]).toEqual(["0",false,0]);
      app.sembrar(Object.assign(alBorde(),{[UI]:app.leer(UI)}));app.w.renderHome();expect(late(app)).toBe(true);});
    test("late la llama y la cifra entra desde abajo: solo transform y opacity, una vez y en 400 ms como mucho; con menos movimiento, quieta",app=>{
      con(app,{v:2,d:AYER});app.w.renderHome();const s=app.$("#home .streak"),t=a=>a.effect.getComputedTiming();
      const an=s.getAnimations({subtree:true}).filter(a=>a.playState!=="finished");
      if(Pruebas.reducido)expect(an.map(a=>a.animationName)).toEqual([]);
      else{expect(an.map(a=>a.animationName).sort()).toEqual(["latido","stageIn"]);
        an.forEach(a=>{expect(t(a).endTime<=400).toBe(true);expect(t(a).iterations).toBe(1);
          const que=new Set();a.effect.getKeyframes().forEach(k=>Object.keys(k).forEach(p=>que.add(p)));["offset","computedOffset","easing","composite"].forEach(p=>que.delete(p));
          expect([...que].filter(p=>p!=="transform"&&p!=="opacity")).toEqual([]);});}
      app.quieto();[s.querySelector(".fl .ic"),app.$("#stCount")].forEach(e=>{const cs=app.w.getComputedStyle(e);expect(cs.opacity).toBe("1");expect(cs.transform).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);});});
    test("sin la clave se apunta sin gesto, y con la clave rota tampoco falla",app=>{
      con(app);app.w.renderHome();expect(late(app)).toBe(false);expect(app.leer(UI)).toEqual({v:3,d:""});
      for(const x of [null,[],"x",5,{},{v:"dos"},{v:null,d:7}]){con(app,x);app.w.renderHome();expect([JSON.stringify(x),app.texto("#stCount"),app.leer(UI).v]).toEqual([JSON.stringify(x),"3",3]);}
      con(app);localStorage.setItem(UI,"{roto");app.w.renderHome();expect([app.texto("#stCount"),late(app)]).toEqual(["3",false]);});
    test("si el almacenamiento falla, Inicio se pinta igual y el gesto no se repite cada vez",app=>{
      const P=app.w.Storage.prototype,pon=P.setItem,lee=P.getItem;con(app,{v:2,d:AYER});
      try{P.setItem=function(k,v){if(k===UI)throw new app.w.DOMException("sin espacio","QuotaExceededError");return pon.call(this,k,v);};
        app.w.renderHome();expect([app.texto("#stCount"),late(app),app.$$(".rcard").length>0]).toEqual(["3",false,true]);
        P.getItem=function(k){if(k===UI)throw new Error("bloqueado");return lee.call(this,k);};
        app.w.renderHome();expect([app.texto("#stCount"),late(app),app.$$(".rcard").length>0]).toEqual(["3",false,true]);
      }finally{P.setItem=pon;P.getItem=lee;}});
    test("si Inicio no está a la vista, el gesto espera a que lo esté",app=>{
      con(app,{v:2,d:AYER});tab(app,"settings");app.w.renderHome();expect(late(app)).toBe(false);expect(app.leer(UI)).toEqual({v:2,d:AYER});
      tab(app,"home");expect(late(app)).toBe(true);tab(app,"progress");tab(app,"home");expect(late(app)).toBe(false);});
    for(const c of Object.keys(CAMINOS))test("terminar la sesión que cumple la semana y «Volver al inicio» lo enseña, aunque hoy ya se hubiera abierto Inicio (desde "+c+")",async app=>{
      try{await app.arrancar(alBorde);expect([app.texto("#stCount"),late(app)]).toEqual(["3",false]);expect(app.leer(UI)).toEqual({v:3,d:""});
        app.w.openRoutine(K);app.w.effList(K).forEach(id=>app.w.markCheck(K,id,true));CAMINOS[c](app);await asienta(app);
        expect(app.leer(UI).v).toBe(3);vuelve(app);
        expect([app.activa(),app.texto("#stCount"),late(app)]).toEqual(["home","4",true]);
        /* el atras que lleva de verdad a Inicio llega despues y lo pinta otra vez */
        await app.hasta(()=>!app.ev("aInicio")&&(app.w.history.state||{}).v==="home",3000,"la entrada de Inicio");await app.espera(50);
        expect([app.activa(),app.texto("#stCount"),late(app)]).toEqual(["home","4",true]);expect(app.leer(UI)).toEqual({v:4,d:hoy(app)});
        tab(app,"history");tab(app,"home");expect([app.texto("#stCount"),late(app)]).toEqual(["4",false]);
        await app.recargar();expect([app.texto("#stCount"),late(app)]).toEqual(["4",false]);
      }finally{await fuera(app);}});
  });

  escenario("Cierre · rp_ui_racha es de la pantalla y no de la persona (HU-77)",alBorde,()=>{
    test("no va en la copia, no entra con ella y se borra con todo",async app=>{
      con(app,{v:3,d:AYER});const n=app.w.__descargas.length;app.w.exportData();
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      const d=JSON.parse(app.w.__descargas[n].texto);expect(Object.keys(d.store).filter(k=>k.indexOf("rp_ui_")===0)).toEqual([]);expect(!!d.store.rp_history).toBe(true);
      /* una copia hecha a mano que la traiga: se ignora, tambien si viene rota */
      const importa=async store=>{const r=app.cargo();app.sembrar({});app.w.importData({files:[new app.w.File([JSON.stringify({store:store})],"copia.json")],value:"copia.json"});await r;await app.listo();};
      await importa(Object.assign({},d.store,{[UI]:'{"v":1,"d":"2020-01-01"}'}));
      expect([app.texto("#stCount"),late(app)]).toEqual(["3",false]);expect(app.leer(UI)).toEqual({v:3,d:""});
      app.w.__respuestaConfirm=true;tab(app,"settings");app.w.wipe();app.w.__respuestaConfirm=false;
      expect(localStorage.getItem(UI)).toBe(null);tab(app,"home");expect([app.texto("#stCount"),late(app)]).toEqual(["0",false]);});
    test("un teléfono con solo esa clave sigue siendo la primera vez, y una copia con solo ella no es una copia",async app=>{
      app.sembrar({[UI]:{v:0,d:""}});expect(app.w.primeraVez()).toBe(true);
      app.sembrar({[UI]:{v:0,d:""},rp_bw:[{date:AYER,kg:70}]});expect(app.w.primeraVez()).toBe(false);
      app.w.toastFuera();app.$("#toast").innerHTML="";app.w.importData({files:[new app.w.File([JSON.stringify({store:{[UI]:'{"v":9}'}})],"copia.json")],value:"copia.json"});
      await app.hasta(()=>app.texto("#toast"),3000,"el aviso");expect(app.texto("#toast")).toContain("no es una copia válida");expect(app.leer(UI)).toEqual({v:0,d:""});});
  });
  [["vacio",F.vacio],["dueno",F.dueno],["madre",F.madre]].forEach(([n,datos])=>
    escenario("Cierre · humo de Inicio con "+n+" (HU-77)",datos,()=>{
      test("se pinta al abrir y al volver, sin gesto que no toque",app=>{
        expect(app.texto("#stCount")).toBe(String(app.w.weekStats().racha));expect(late(app)).toBe(false);expect(app.leer(UI)).toEqual({v:app.w.weekStats().racha,d:""});
        ["history","home","progress","home","settings","home"].forEach(v=>tab(app,v));
        expect(app.activa()).toBe("home");expect(late(app)).toBe(false);expect(app.texto("#home").length).toBeGreaterThan(100);});}));
})();
