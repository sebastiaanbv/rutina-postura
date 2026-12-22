/* Sistema de movimiento (HU-70, DISENO 7): los tokens de duracion y curva, el
   objeto Mov, lo que se ve con menos movimiento y la vibracion. Corre en las
   dos pasadas de run.py: Pruebas.reducido dice en cual (el navegador va con
   --force-prefers-reduced-motion). La figura (.figmov, --fdur) va aparte: su
   ritmo es el del ejercicio y no el de la interfaz (DISENO 15). */
(function(){
  const F=Fixtures,TOPE=500;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const lee=async a=>fetch("../"+a,{cache:"no-store"}).then(r=>r.text());
  /* sin comentarios: hablan de duraciones viejas */
  const fuente=async()=>(await lee("index.html")).replace(/\/\*[\s\S]*?\*\//g,"");
  /* "0.22s, 1ms" en ms, con el retraso sumado: es lo que se tarda en ver el final */
  const lista=t=>String(t).split(",").map(x=>/ms\s*$/.test(x)?parseFloat(x):parseFloat(x)*1000);
  const ms=(durs,rets)=>{const d=lista(durs),r=lista(rets);return d.map((x,i)=>x+Math.max(0,r[i%r.length]));};
  /* lo que anima un estilo calculado: [{que, ms}], sin lo que dura 0 */
  function animado(cs){const l=[];
    if(cs.animationName!=="none"){const t=ms(cs.animationDuration,cs.animationDelay);cs.animationName.split(",").forEach((n,i)=>l.push({que:"@"+n.trim(),ms:t[i%t.length]}));}
    const t=ms(cs.transitionDuration,cs.transitionDelay);cs.transitionProperty.split(",").forEach((p,i)=>l.push({que:p.trim(),ms:t[i%t.length]}));
    return l.filter(x=>x.ms>0);}
  /* cada regla de las hojas de estilo con una transicion o una animacion, sin
     las de la figura, con sus tokens ya resueltos: se calculan sobre un
     elemento de prueba, y asi entra tambien lo que ninguna pantalla pinta hoy */
  function reglas(app){const out=[],sonda=app.doc.createElement("div");app.doc.body.appendChild(sonda);
    const mira=rs=>{for(const r of rs){if(r.style&&r.selectorText&&!/\.figmov/.test(r.selectorText)){
        const d=(r.cssText.replace(/^[^{]*\{/,"").match(/(?:transition|animation)[a-z-]*\s*:[^;}]*/g)||[]).filter(x=>!/!important/.test(x));
        if(d.length){sonda.style.cssText=d.join(";");const cs=app.w.getComputedStyle(sonda);
          out.push({sel:r.selectorText,prop:cs.transitionProperty,anima:animado(cs)});}}
      if(r.cssRules)mira(r.cssRules);}};
    try{for(const h of app.doc.styleSheets)mira(h.cssRules);}finally{sonda.remove();}
    return out;}
  /* las pantallas de siempre y las capas que se abren encima. mira(nombre) */
  async function recorre(app,mira){const k="gym_tiron",id="jalon_pecho";
    app.w.toastFuera();app.reiniciarMemoria();app.sembrar(F.dueno);
    const ver=async n=>{await app.espera(20);await mira(n);};
    try{tab(app,"home");await ver("Inicio");
      app.w.openRoutine(k);app.w.toggleCheck(app.w.effList(k)[0],0);await ver("Rutina, con uno recién marcado");
      app.w.startRoutine(id);const f=app.$("#guided details.exinfo");expect(!!f).toBe(true);f.open=true;await ver("Guiado");
      app.calma();app.$("#guided .gbtn.go").click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
      app.$("#guided .ring.rest").classList.add("last");await ver("Descanso, los últimos segundos");
      app.w.toast("Aviso");await ver("Aviso");
      app.w.finish();expect(!!app.$("#guided .done svg.hero")).toBe(true);await ver("Fin de la rutina");
      tab(app,"history");await ver("Calendario");
      app.ev("sordoT=-Infinity");tab(app,"progress");expect(app.activa()).toBe("progress");await ver("Progreso");
      tab(app,"settings");await ver("Ajustes");
      tab(app,"home");app.w.openPlan(0);await ver("Hoja del plan");app.$("#planov").classList.remove("show");
    }finally{app.$("#planov").classList.remove("show");app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"home");}}

  escenario("Movimiento · tokens y reglas (HU-70)",F.dueno,()=>{
    test("cada duración y cada curva sale de un token de :root que existe; a mano no hay ninguna",async app=>{
      const s=await fuente(),mal=[],usados=new Set();let n=0;
      const raiz=app.w.getComputedStyle(app.doc.documentElement);
      /* las del CSS, las de un style="" y las que ponga el JS (el.style.transition="…") */
      const re=/\b(?:transition|animation)[a-zA-Z-]*\s*(?::|=\s*["'`])\s*([^;}"'`]*)/g;let m;
      while((m=re.exec(s))){n++;(m[1].match(/var\(--(?:dur|ease)-[\w-]+/g)||[]).forEach(v=>usados.add(v.slice(4)));
        const v=m[1].replace("var(--fdur,2.4s)","").replace(/var\(--[\w-]+\)/g,"").replace(/(^|[\s,])0m?s\b/g,"");
        if(/(\d*\.)?\d+m?s\b|\b(ease(-in|-out|-in-out)?|cubic-bezier)\b/.test(v))mal.push(m[0].slice(0,120));}
      expect(mal).toEqual([]);expect(n).toBeGreaterThan(15);expect(usados.size).toBeGreaterThan(7);
      usados.forEach(t=>{if(!raiz.getPropertyValue(t).trim())mal.push("sin definir: "+t);});expect(mal).toEqual([]);
      /* nada de animaciones llevadas por JS: apagarlas es una sola regla */
      expect(s).not.toMatch(/\.animate\(/);});
    test("los tokens valen lo acordado y DISENO §7 dice lo mismo",async app=>{
      const raiz=app.w.getComputedStyle(app.doc.documentElement),doc=await lee("DISENO.md"),i=doc.search(/^## 7\. /m),p=doc.slice(i,i+3+doc.slice(i+3).search(/^## /m));
      const v={"--dur-tap":150,"--dur-pop":240,"--dur-screen":220,"--dur-sheet-in":240,"--dur-sheet-out":180,"--dur-bar":350,"--dur-ring":450,"--dur-tick":250};
      Object.keys(v).forEach(t=>{expect(t+" "+lista(raiz.getPropertyValue(t))[0]).toBe(t+" "+v[t]);
        expect(p).toMatch(new RegExp("`"+t+"`[^|]*\\| "+v[t]+" ms \\|"));});
      ["std","enter","exit","spring"].forEach(c=>{expect(raiz.getPropertyValue("--ease-"+c)).toMatch(/^\s*cubic-bezier\(/);expect(p).toContain("`--ease-"+c+"`");});
      expect(v["--dur-sheet-out"]<v["--dur-sheet-in"]).toBe(true);});
    test("ninguna regla dura más de 500 ms, y las transiciones nombran lo que mueven: transform, opacity o el trazo de un anillo",app=>{
      const l=reglas(app),lentas=[],raras=[];
      /* las reglas de siempre siguen ahi: si un cambio las deja sin mirar, esto no pasa en vacio */
      [".toggle i",".rcard",".toast",".stage",".setline.pop"].forEach(s=>expect(l.map(x=>x.sel)).toContain(s));
      l.forEach(x=>{x.anima.forEach(a=>{if(a.ms>TOPE)lentas.push(x.sel+" "+a.que+" "+a.ms);
          if(a.que[0]!=="@"&&!(a.que==="transform"||a.que==="opacity"||a.que==="stroke-dashoffset"&&/\.ring|\.arc/.test(x.sel)))raras.push(x.sel+" "+a.que);});});
      if(!Pruebas.reducido)expect(l.filter(x=>x.anima.length).length).toBeGreaterThan(10);
      expect(lentas).toEqual([]);expect(raras).toEqual([]);});
    test("en cada pantalla, nada dura más de 500 ms; con menos movimiento no se mueve nada",async app=>{
      const mal=[],vistos=new Set();let pantallas=0;
      await recorre(app,n=>{pantallas++;app.$$("body *").forEach(el=>{if(el.closest(".figmov")||!el.getClientRects().length)return;
        [null,"::before","::after"].forEach(ps=>{const cs=app.w.getComputedStyle(el,ps);if(ps&&cs.content==="none")return;
          animado(cs).forEach(a=>{const q=el.tagName.toLowerCase()+(el.getAttribute("class")?"."+el.getAttribute("class").replace(/ /g,"."):"")+(ps||"")+" "+a.que+" "+a.ms+" ms";
            vistos.add(a.que);
            if(a.ms>TOPE||a.que==="all")mal.push(n+": "+q);
            /* lo unico que se admite es un fundido, y corto */
            if(Pruebas.reducido&&!(a.que==="opacity"&&a.ms<=150))mal.push(n+", con menos movimiento: "+q);});});});});
      expect(mal.slice(0,12)).toEqual([]);expect(pantallas).toBe(10);
      if(!Pruebas.reducido)["transform","opacity","stroke-dashoffset","@fade","@stageIn","@pulso","@drawring"].forEach(q=>expect([...vistos]).toContain(q));});
  });

  escenario("Movimiento · las dos pasadas (HU-70)",F.dueno,()=>{
    test("Mov.quieto dice lo que pide el teléfono en esta pasada, y cambia con él",app=>{
      expect(app.ev("Mov.quieto")).toBe(Pruebas.reducido);
      expect(app.w.matchMedia("(prefers-reduced-motion:reduce)").matches).toBe(Pruebas.reducido);
      const mm=app.w.matchMedia;
      try{app.w.matchMedia=q=>/reduced-motion/.test(q)?{matches:!Pruebas.reducido}:mm.call(app.w,q);
        expect(app.ev("Mov.quieto")).toBe(!Pruebas.reducido);}
      finally{app.w.matchMedia=mm;}
      expect(app.ev("Mov.quieto")).toBe(Pruebas.reducido);});
    test("cada pantalla queda a la vista en su sitio, y con menos movimiento en el acto",async app=>{
      const mal=[];
      await recorre(app,async n=>{
        if(!Pruebas.reducido)app.doc.getAnimations().forEach(a=>{if(isFinite(a.effect.getComputedTiming().endTime))a.finish();});
        [".view.active",".view.active .stage",".done svg.hero","#toast.show","#planov.show"].forEach(s=>{const el=app.$(s);if(!el)return;const cs=app.w.getComputedStyle(el);
          if(cs.opacity!=="1"||!/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(cs.transform))mal.push(n+": "+s+" "+cs.opacity+" "+cs.transform);});
        const v=app.$(".view.active");if(v.textContent.trim().length<20||v.getBoundingClientRect().height<100)mal.push(n+": vacía");});
      expect(mal).toEqual([]);});
    test("con menos movimiento un cambio de estilo se ve y se mide en el acto; la flecha de «Cómo se hace» no gira",async app=>{
      app.w.openRoutine("gym_tiron");app.w.startRoutine("jalon_pecho");await app.espera(20);
      try{const d=app.$("#guided details.exinfo"),s=d.querySelector("summary"),t=()=>app.w.getComputedStyle(s,"::after").transform,
          acaba=()=>app.doc.getAnimations().filter(a=>a.effect.target===s).forEach(a=>a.finish());
        d.open=false;t();acaba();const cerrada=t();
        d.open=true;const primera=t();acaba();const abierta=t();
        expect(abierta).not.toBe(cerrada);
        /* con movimiento, el primer fotograma es el de partida */
        expect(primera).toBe(Pruebas.reducido?abierta:cerrada);
        /* y lo que no declara transicion no la tiene: con .01ms y transition-property:all, el relleno salia con el valor viejo */
        const b=app.$("#guided .gbtn.go"),a0=app.w.getComputedStyle(b).paddingTop;b.style.paddingTop="33px";
        expect(app.w.getComputedStyle(b).paddingTop).toBe("33px");expect(a0).not.toBe("33px");
      }finally{app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"home");}});
    test("Mov.tras espera a que lo pintado esté en pantalla: lo que cambia dentro sí se anima",async app=>{
      const caja=app.doc.createElement("div");caja.className="pbar";caja.innerHTML='<i style="--p:.2"></i>';app.$(".view.active").appendChild(caja);
      try{const i=caja.firstChild;let an=null;
        /* las animaciones se miran dentro: fuera, el reloj de run.py puede haberlas acabado ya */
        app.w.__tras=()=>{i.style.setProperty("--p",.8);app.w.getComputedStyle(i).transform;an=i.getAnimations();};
        /* cada fotograma, como el navegador: corre lo pedido y despues pinta. Con uno
           solo, __tras cambiaria antes de que el valor de partida se hubiera pintado */
        await cuadros(app,pasa=>{const pinta=()=>{pasa(1);app.w.getComputedStyle(i).transform;};
          app.ev("Mov.tras(__tras)");expect(an).toBe(null);pinta();expect(an).toBe(null);pinta();expect(an===null).toBe(false);});
        expect(an.map(a=>a.transitionProperty)).toEqual(Pruebas.reducido?[]:["transform"]);
        an.forEach(a=>a.finish());expect(app.w.getComputedStyle(i).transform).toBe("matrix(0.8, 0, 0, 1, 0, 0)");
      }finally{caja.remove();delete app.w.__tras;}});
    test("el interruptor de Ajustes desliza su círculo con transform y cambia de color en el acto",async app=>{
      tab(app,"settings");await app.espera(20);const t=app.$("#wakeTog"),i=t.querySelector("i"),x=()=>i.getBoundingClientRect().left-t.getBoundingClientRect().left;
      const antes=t.classList.contains("on"),fondo=app.w.getComputedStyle(t).backgroundColor;app.doc.getAnimations().forEach(a=>a.finish());
      const x0=x();
      try{t.click();expect(t.classList.contains("on")).toBe(!antes);
        expect(app.w.getComputedStyle(t).backgroundColor).not.toBe(fondo);
        const an=t.getAnimations({subtree:true});expect(an.map(a=>a.transitionProperty)).toEqual(Pruebas.reducido?[]:["transform"]);
        expect(x()).toBeCloseTo(Pruebas.reducido?x0+(antes?-20:20):x0,0);
        an.forEach(a=>a.finish());expect(x()-x0).toBeCloseTo(antes?-20:20,1);
        /* el circulo, a 3 px del borde por los dos lados */
        const r=t.getBoundingClientRect(),c=i.getBoundingClientRect();expect(Math.min(c.left-r.left,r.right-c.right)).toBeCloseTo(3,1);
      }finally{t.click();expect(t.classList.contains("on")).toBe(antes);tab(app,"home");}});
    test("las barras se llenan justo hasta su cifra: la del guiado y la de la sobrecarga",async app=>{
      const llena=s=>{const c=app.$(s),i=c.querySelector("i");i.getAnimations().forEach(a=>a.finish());
        const a=c.getBoundingClientRect(),b=i.getBoundingClientRect();expect(b.left).toBeCloseTo(a.left,1);return b.width/a.width;};
      try{app.w.openRoutine("gym_tiron");app.w.startRoutine("jalon_pecho");await app.espera(20);
        const p=app.ev("stepi/steps.length");expect(p).toBeGreaterThan(0);expect(Math.abs(llena("#guided .pbar")-p)).toBeLessThan(.006);
        app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"progress");await app.espera(20);
        const ov=app.w.overloadIndex(9);expect(ov.pct).toBeGreaterThan(0);expect(llena("#progBody .ovbar")).toBeCloseTo(Math.min(100,ov.pct)/100,2);
      }finally{app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"home");}});
  });

  /* ---- la vibracion y el tiempo de registrar ---- */
  const REC=[30,40,30],DESC=[120,60,120];
  /* anota lo que se le pide al motor; rompe: como un navegador que lo niega */
  function motor(app,rompe){const l=[];Object.defineProperty(app.w.navigator,"vibrate",{configurable:true,
    value(p){l.push(JSON.parse(JSON.stringify(p)));if(rompe)throw new Error("sin motor");return true;}});return l;}
  function serie(app,datos,w,reps){app.w.toastFuera();app.reiniciarMemoria();app.sembrar(datos);
    app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");expect(app.ev("steps[stepi].id")).toBe("press_banca_db");app.ev("curW="+w+";curReps="+reps);}
  const marca=[{date:F.fecha(3),k:"gym_empuje",sets:[{w:30,reps:8}]}];

  escenario("Movimiento · una vibración por significado (HU-70)",F.vacio,()=>{
    test("la serie, el récord y el fin del descanso vibran distinto, también con menos movimiento",async app=>{
      const l=motor(app);
      try{serie(app,{rp_logs:{press_banca_db:marca}},30,8);app.w.logSet();expect(l).toEqual([15]);
        await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");l.length=0;
        app.ev("restEnds=Date.now();tickFn()");expect(l).toEqual([DESC]);
        /* un record de verdad: el suyo va despues y es el que se siente */
        l.length=0;serie(app,{rp_logs:{press_banca_db:marca}},40,8);app.w.logSet();
        expect(app.ev("sessionLog").press_banca_db).toHaveLength(1);expect(l).toEqual([15,REC]);
        /* uno menor (mas reps con ese peso, sin subir la fuerza estimada) no: se ve en su serie */
        l.length=0;serie(app,{rp_logs:{press_banca_db:[{date:F.fecha(3),k:"gym_empuje",sets:[{w:40,reps:8},{w:20,reps:8}]}]}},20,9);
        expect(app.w.isPR("press_banca_db",20,9)).toBe(true);app.w.logSet();expect(l).toEqual([15]);
        /* ni la primera vez que se hace el ejercicio */
        l.length=0;serie(app,{},40,8);app.w.logSet();expect(l).toEqual([15]);
      }finally{delete app.w.navigator.vibrate;app.reiniciarMemoria();app.sembrar({});tab(app,"home");}});
    test("con el aviso de Deshacer a la vista el récord no lo tapa, pero se siente",app=>{
      const l=motor(app);
      try{serie(app,{rp_logs:{press_banca_db:marca}},40,8);app.w.toast('<span class="tmsg">x</span><button class="tact">Deshacer</button>',7000,()=>{});
        app.w.logSet();expect(l).toEqual([15,REC]);expect(app.texto("#toast")).toContain("Deshacer");
      }finally{delete app.w.navigator.vibrate;app.w.toastFuera();app.reiniciarMemoria();app.sembrar({});tab(app,"home");}});
    test("registrar pasa a lo siguiente en 300 ms como mucho, aunque el motor falle",async app=>{
      const l=motor(app,true),w=app.w,st=w.setTimeout,af=w.afterAction,pedidos=[];let pasos=0;
      try{serie(app,{rp_logs:{press_banca_db:marca}},40,8);
        w.setTimeout=(f,t,...a)=>{pedidos.push({f:String(f),t:t});return st.call(w,f,t,...a);};w.afterAction=()=>{pasos++;return af();};
        w.logSet();w.setTimeout=st;expect(l.length).toBe(2);
        const espera=pedidos.filter(p=>/afterAction/.test(p.f));
        if(Pruebas.reducido){expect(pasos).toBe(1);expect(espera).toEqual([]);}
        else{expect(pasos).toBe(0);expect(espera).toHaveLength(1);expect(espera[0].t<=300).toBe(true);await app.hasta(()=>pasos,3000,"afterAction");expect(pasos).toBe(1);}
        expect(app.ev("sessionLog").press_banca_db).toHaveLength(1);expect(!!app.$("#guided .ring.rest")).toBe(true);
      }finally{w.setTimeout=st;w.afterAction=af;delete w.navigator.vibrate;app.reiniciarMemoria();app.sembrar({});tab(app,"home");}});
    test("la vibración y el menos movimiento se preguntan en un solo sitio",async()=>{
      const s=await fuente();expect(s.match(/navigator\.vibrate\(/g)).toHaveLength(1);
      expect(s.match(/matchMedia\(["'`]\(prefers-reduced-motion/g)).toHaveLength(1);
      expect(s.match(/@media \(prefers-reduced-motion/g)).toHaveLength(1);});
  });
})();
