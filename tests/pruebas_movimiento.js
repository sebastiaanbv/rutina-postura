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
        /* con el reloj virtual no se pinta, y requestAnimationFrame no llega. En un equipo cargado los dos
           fotogramas tardan segundos de ese reloj (en GitHub, de 55 ms a mas de 3 s): solo es margen */
        await Pruebas.tiempoReal(async()=>{app.ev("Mov.tras(__tras)");expect(an).toBe(null);await app.hasta(()=>an,15000,"Mov.tras");});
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
        /* igual en las dos pasadas (HU-71): con menos movimiento tambien se confirma */
        expect(pasos).toBe(0);expect(espera).toHaveLength(1);expect(espera[0].t<=300).toBe(true);await app.hasta(()=>pasos,3000,"afterAction");expect(pasos).toBe(1);
        expect(app.ev("sessionLog").press_banca_db).toHaveLength(1);expect(!!app.$("#guided .ring.rest")).toBe(true);
      }finally{w.setTimeout=st;w.afterAction=af;delete w.navigator.vibrate;app.reiniciarMemoria();app.sembrar({});tab(app,"home");}});
    test("la vibración y el menos movimiento se preguntan en un solo sitio",async()=>{
      const s=await fuente();expect(s.match(/navigator\.vibrate\(/g)).toHaveLength(1);
      expect(s.match(/matchMedia\(["'`]\(prefers-reduced-motion/g)).toHaveLength(1);
      expect(s.match(/@media \(prefers-reduced-motion/g)).toHaveLength(1);});
  });

  /* ---- registrar una serie y volver del descanso ---- */
  /* los fotogramas de una @keyframes: las propiedades que mueve */
  function mueve(app,nombre){const l=new Set();let hay=false;
    const mira=rs=>{for(const r of rs){if(r instanceof app.w.CSSKeyframesRule&&r.name===nombre){hay=true;for(const f of r.cssRules)for(const p of f.style)l.add(p);}
      else if(r.cssRules)mira(r.cssRules);}};
    for(const h of app.doc.styleSheets)mira(h.cssRules);expect(nombre+" "+hay).toBe(nombre+" true");return [...l].sort();}
  const PB="press_banca_db",limpia=app=>{app.w.toastFuera();app.reiniciarMemoria();app.sembrar({});tab(app,"home");};
  const lineas=app=>app.$$("#guided .sets .setline");

  escenario("Movimiento · registrar una serie y volver del descanso (HU-71)",F.vacio,()=>{
    test("dos toques seguidos: una serie, un solo paso, y el siguiente toque de verdad sí cuenta",async app=>{
      const w=app.w,af=w.afterAction;let pasos=0;
      try{serie(app,{},20,8);const i=app.ev("stepi");w.afterAction=()=>{pasos++;return af();};
        w.logSet();w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
        w.logSet();await app.espera(400);
        expect([pasos,app.ev("sessionLog")[PB].length,app.ev("stepi")]).toEqual([1,1,i]);
        w.afterAction=af;w.skipRest();w.logSet();expect(app.ev("sessionLog")[PB]).toHaveLength(2);
      }finally{w.afterAction=af;limpia(app);}});
    test("«Serie registrada» se ve igual en las dos pasadas; con menos movimiento el botón no encoge",app=>{
      try{serie(app,{},20,8);const b=app.$("#guided .gbtn.go"),r=b.getBoundingClientRect();b.click();
        expect(app.$("#guided .gbtn.go")).toBe(b);expect(app.texto("#guided .gbtn.go")).toBe("Serie registrada");expect(!!b.querySelector("svg.ic")).toBe(true);
        expect(b.disabled).toBe(true);expect(app.w.getComputedStyle(b).pointerEvents).toBe("none");
        b.getAnimations().forEach(a=>a.finish());
        expect(app.w.getComputedStyle(b).transform).toBe(Pruebas.reducido?"none":"matrix(0.985, 0, 0, 0.985, 0, 0)");
        /* ni se mueve de sitio al entrar la linea de la serie */
        const c=b.getBoundingClientRect();expect(Math.abs((c.top+c.bottom)-(r.top+r.bottom))/2).toBeLessThan(1);
      }finally{limpia(app);}});
    test("la línea de la serie entra con su gesto al registrarla, y solo ella; al volver del descanso ya no",async app=>{
      /* el descanso llega justo a los 300 ms, el mismo tope que separa dos series: un momento mas */
      const alDescanso=async()=>{await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");await app.espera(30);};
      try{serie(app,{},20,8);expect(lineas(app)).toHaveLength(0);
        const entra=(n,i,txt)=>{const l=lineas(app);expect(l).toHaveLength(n);
          expect(l.map(x=>x.classList.contains("pop"))).toEqual(l.map((x,j)=>j===i));expect(l[i].textContent).toContain(txt);
          const cs=app.w.getComputedStyle(l[i]);expect(cs.animationName).toBe("pop");
          if(Pruebas.reducido){expect([cs.opacity,cs.transform]).toEqual(["1","none"]);expect(cs.animationDuration).toBe("0s");}
          else expect(lista(cs.animationDuration)).toEqual([240]);};
        app.w.logSet();entra(1,0,"20 kg × 8");
        await alDescanso();app.w.skipRest();
        expect(lineas(app).map(x=>x.classList.contains("pop"))).toEqual([false]);
        const primera=lineas(app)[0];app.ev("curW=22.5;curReps=6");app.w.logSet();entra(2,1,"22,5 kg × 6");
        /* las que ya estaban no se vuelven a pintar */
        expect(lineas(app)[0]).toBe(primera);
        /* corregir una (HU-66): el gesto va en la suya, que sigue en su sitio */
        await alDescanso();
        app.w.guidedBack();app.w.guidedBack();expect(app.ev("corrige&&corrige.i")).toBe(0);
        app.ev("curW=25");app.w.logSet();entra(2,0,"25 kg × 8");
        /* borrarla mientras confirma la quita, y no pasa al descanso */
        lineas(app)[0].querySelector(".del").click();await app.espera(400);
        expect(app.ev("sessionLog")[PB].map(x=>x.w)).toEqual([22.5]);expect(lineas(app)).toHaveLength(1);expect(app.$("#guided .ring.rest")).toBe(null);
        expect(mueve(app,"pop")).toEqual(["opacity","transform"]);
      }finally{limpia(app);}});
    test("el anillo late cinco veces como mucho y para, y solo cambia de opacidad",async app=>{
      try{serie(app,{},20,8);app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
        const an=app.$("#guided .ring.rest"),svg=an.querySelector("svg"),cs=()=>app.w.getComputedStyle(svg),a=s=>app.ev("restEnds=Date.now()+"+s+";tickFn()");
        a(5600);expect([an.classList.contains("last"),cs().animationName]).toEqual([false,"none"]);
        a(4900);expect([an.classList.contains("last"),cs().animationName]).toEqual([true,"pulso"]);
        const n=+cs().animationIterationCount;expect(n>=1&&n<=5).toBe(true);
        /* cada latido va y vuelve: al parar no queda a medias */
        expect(cs().animationDirection).toBe("normal");
        expect(mueve(app,"pulso")).toEqual(["opacity"]);
        if(!Pruebas.reducido){expect(n*lista(cs().animationDuration)[0]).toBeLessThan(5000);svg.getAnimations().forEach(x=>x.finish());}
        expect(cs().opacity).toBe("1");
        /* y no vuelve a empezar en cada paso de la cuenta */
        a(3900);a(900);if(!Pruebas.reducido)expect(svg.getAnimations().filter(x=>x.playState==="running")).toEqual([]);
      }finally{limpia(app);}});
    test("al llegar a cero el anillo destella una vez, en 300 ms como mucho, y la serie entra a su hora",async app=>{
      const w=app.w,adv=w.advance;
      try{serie(app,{},20,8);app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
        const i=app.ev("stepi");let an=app.$("#guided .ring.rest");const cs=()=>app.w.getComputedStyle(an.querySelector("svg"));
        app.ev("restEnds=Date.now()+500;tickFn()");expect(an.classList.contains("end")).toBe(false);
        app.ev("restEnds=Date.now()+250;tickFn()");expect(an.classList.contains("end")).toBe(true);
        expect([cs().animationName,cs().animationIterationCount]).toEqual(["destello","1"]);expect(mueve(app,"destello")).toEqual(["opacity"]);
        expect(lista(cs().animationDuration)[0]).toBe(Pruebas.reducido?0:250);
        /* a cero, la serie: sin esperar a que acabe nada */
        app.ev("restEnds=Date.now();tickFn()");expect(app.ev("stepi")).toBe(i+1);expect(app.$("#guided .ring.rest")).toBe(null);
        /* y contando sola: destella antes de pasar, y pasa en el primer paso de la cuenta tras cero */
        let visto=0,tarde=null;w.renderRest(1);an=app.$("#guided .ring.rest");const ob=new w.MutationObserver(()=>{if(an.classList.contains("end"))visto++;});
        ob.observe(an,{attributes:true});w.advance=t=>{tarde=w.Date.now()-app.ev("restEnds");return adv(t);};
        await app.hasta(()=>tarde!==null,4000,"que acabe el descanso");await app.espera(0);ob.disconnect();
        expect(visto).toBeGreaterThan(0);expect(tarde>=0&&tarde<=500).toBe(true);
      }finally{w.advance=adv;limpia(app);}});
  });

  /* ---- el record ---- */
  /* lo que se ve y se siente al registrar w x reps: vibraciones, aviso y la
     linea de la serie, con lo que anima su capa de luz */
  const aviso=app=>{const t=app.$("#toast");return t.classList.contains("show")?t:null;};
  const luz=(app,l)=>app.w.getComputedStyle(l,"::after");
  /* mejor marca de 40 kg x 8, y con 20 kg solo ocho repeticiones: 20 x 9 es un record menor */
  const dos=[{date:F.fecha(3),k:"gym_empuje",sets:[{w:40,reps:8},{w:20,reps:8}]}];

  escenario("Movimiento · el récord (HU-74)",F.vacio,()=>{
    test("la primera vez que se hace un ejercicio no hay récord: ni aviso, ni luz, ni su vibración, tampoco en la serie siguiente",async app=>{
      const l=motor(app);
      try{serie(app,{},20,8);
        for(const [w,reps] of [[20,8],[60,12]]){app.ev("curW="+w+";curReps="+reps);
          expect(app.w.isPR(PB,w,reps)).toBe(false);l.length=0;app.w.logSet();
          expect(l).toEqual([15]);expect(aviso(app)).toBe(null);expect(app.$("#guided .setline.pr")).toBe(null);
          const u=lineas(app).pop();expect(u.classList.contains("pop")).toBe(true);expect(luz(app,u).content).toBe("none");
          expect(app.leer("rp_session").pr||[]).toEqual([]);
          await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");await app.espera(30);app.w.skipRest();}
        expect(app.ev("sessionLog")[PB]).toHaveLength(2);
      }finally{delete app.w.navigator.vibrate;limpia(app);}});
    test("el trofeo salta solo en el aviso de un récord; los demás avisos no cambian",app=>{
      const ms=el=>animado(app.w.getComputedStyle(el)).reduce((m,a)=>Math.max(m,a.ms),0);
      try{serie(app,{rp_logs:{[PB]:marca}},40,8);app.w.logSet();
        const t=aviso(app),i=t.querySelector(".ic"),cs=app.w.getComputedStyle(i);
        expect(t.classList.contains("pr")).toBe(true);expect(t.textContent).toContain("Récord en");
        expect([cs.animationName,cs.animationIterationCount]).toEqual(["prpop","1"]);expect(mueve(app,"prpop")).toEqual(["transform"]);
        const c=app.doc.createElement("i");c.style.animationTimingFunction="var(--ease-spring)";t.appendChild(c);
        expect(cs.animationTimingFunction).toBe(app.w.getComputedStyle(c).animationTimingFunction);c.remove();
        /* aviso y trofeo entran a la vez: el conjunto dura lo que el mas largo */
        expect(Math.max(ms(t),ms(i))<=400).toBe(true);
        if(Pruebas.reducido){expect(ms(i)).toBe(0);expect(cs.transform).toBe("none");}
        /* un aviso cualquiera detras, con icono o sin el, no lo hereda */
        for(const h of ["Sesión borrada",app.w.ic("check","sm")+" Datos importados"]){app.w.toast(h);
          expect(t.classList.contains("pr")).toBe(false);t.querySelectorAll(".ic").forEach(x=>expect(app.w.getComputedStyle(x).animationName).toBe("none"));}
      }finally{limpia(app);}});
    test("la serie que es récord se ilumina al registrarla, sea menor o de fuerza, y solo entonces; el menor va sin aviso",async app=>{
      try{for(const [w,reps,nivel] of [[20,9,1],[50,8,2]]){serie(app,{rp_logs:{[PB]:dos}},w,reps);
          expect(app.w.isPR(PB,w,reps)).toBe(true);expect(app.w.prLevel(PB,w,reps)).toBe(nivel);
          app.w.toastFuera();app.$("#toast").classList.remove("show");app.w.logSet();expect(!!aviso(app)).toBe(nivel===2);
          const l=lineas(app).pop(),cs=luz(app,l);expect([l.classList.contains("pr"),l.classList.contains("pop")]).toEqual([true,true]);
          expect(!!l.querySelector(".prtag svg.ic")).toBe(true);
          expect([cs.animationName,cs.animationIterationCount,cs.pointerEvents]).toEqual(["prluz","1","none"]);
          /* cabe en la confirmacion, y al acabar no queda nada encima */
          expect(lista(cs.animationDuration)[0]).toBe(Pruebas.reducido?0:240);
          l.getAnimations({subtree:true}).forEach(a=>a.finish());expect(luz(app,l).opacity).toBe("0");
          await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");app.w.skipRest();
          const d=lineas(app)[0];expect(d.classList.contains("pr")).toBe(true);expect(luz(app,d).content).toBe("none");}
        expect(mueve(app,"prluz")).toEqual(["opacity"]);
      }finally{limpia(app);}});
    test("el récord ya está guardado cuando sale su aviso, y llega al resumen aunque el aviso falle",app=>{
      const w=app.w,av=w.toast;let en=null;
      try{serie(app,{rp_logs:{[PB]:marca}},40,8);
        w.toast=()=>{en=app.leer("rp_session").pr.map(p=>[p.id,p.w,p.reps]);throw new Error("sin aviso");};
        try{w.logSet();}catch(e){expect(e.message).toBe("sin aviso");}
        expect(en).toEqual([[PB,40,8]]);w.toast=av;
        w.finish();if(!app.$("#guided .done svg.hero"))app.$$("#guided .gbtn").find(b=>/Terminar/.test(b.textContent)).click();
        expect(app.leer("rp_history")[0].pr.map(p=>[p.id,p.w,p.reps])).toEqual([[PB,40,8]]);expect(app.texto("#guided .done")).toContain("40 kg");
      }finally{w.toast=av;limpia(app);}});
    test("registrar un récord tarda lo mismo que una serie cualquiera",app=>{
      const w=app.w,st=w.setTimeout,tarda=[];
      try{for(const peso of [30,20,40]){serie(app,{rp_logs:{[PB]:marca}},peso,8);
          w.setTimeout=(f,t,...a)=>{if(/afterAction/.test(String(f)))tarda.push(t);return st.call(w,f,t,...a);};w.logSet();w.setTimeout=st;}
        expect(tarda).toEqual([300,300,300]);
      }finally{w.setTimeout=st;limpia(app);}});
  });

  /* ---- sonido y vibracion a eleccion ---- */
  /* un AudioContext de mentira: cada oscilador que arranca {f, en, r}, con su
     frecuencia, cuando suena y lo que faltaba de la cuenta en marcha */
  function altavoz(app,estado){const w=app.w,l=[],de=[w.AudioContext,w.webkitAudioContext];
    const curva=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});l.creados=l.despierta=0;
    w.AudioContext=w.webkitAudioContext=class{constructor(){l.creados++;l.ctx=this;this.state=estado||"running";this.destination={};}
      get currentTime(){return w.performance.now()/1000;}
      resume(){l.despierta++;return Promise.resolve();}
      createGain(){return {gain:curva(),connect(){}};}
      createOscillator(){const o={frequency:curva(),connect(){},stop(){},start:t=>{l.push({f:o.frequency.value,en:t-this.currentTime,r:app.ev("(steps[stepi]&&steps[stepi].kind==='timer'&&!document.querySelector('#guided .ring.rest')?tEnds:restEnds)-Date.now()")});}};return o;}};
    app.ev("actx=null");l.fin=()=>{[w.AudioContext,w.webkitAudioContext]=de;app.ev("actx=null");};
    l.vacia=()=>{l.length=0;l.despierta=0;};return l;}
  const TIC=660,FINAL=[880,1175],tics=l=>l.filter(x=>x.f===TIC),notas=l=>l.map(x=>x.f);
  /* un sosten de un lado, en su izquierdo */
  function sosten(app,datos){app.w.toastFuera();app.reiniciarMemoria();app.sembrar(datos||{});
    app.w.openRoutine("postura_movilidad");app.w.startRoutine("elevador_escapula");expect(app.ev("steps[stepi].side")).toBe("izq");}
  const con=(sound,mas)=>Object.assign({rp_prefs:Object.assign({goal:"masa"},sound===undefined?{}:{sound:sound})},mas);
  function callado(app,s,v){s.fin();delete app.w.navigator.vibrate;limpia(app);}

  escenario("Sonido y vibración · a elección (HU-31)",F.vacio,()=>{
    test("sin elegir nada (datos de v35), o con un valor raro, suena y vibra como siempre",app=>{
      const s=altavoz(app),v=motor(app);
      try{expect("sound" in F.dueno().rp_prefs).toBe(false);
        for(const x of [undefined,"todo","otra cosa",null,7,{a:1},"toString"]){app.sembrar(con(x));s.vacia();v.length=0;
          app.w.beep();expect(notas(s)).toEqual(FINAL);expect(s[0].en).toBeCloseTo(0,1);expect(s[1].en).toBeCloseTo(.42,1);expect(v).toEqual([DESC]);}
        /* tambien sin rp_prefs */
        app.sembrar({});s.vacia();app.w.beep();expect(notas(s)).toEqual(FINAL);
      }finally{callado(app,s);}});
    test("con «Nada» no se crea audio ni se llama al motor en toda la sesión; con «Solo vibración», vibra sin sonar",async app=>{
      for(const x of ["nada","vibra"]){const s=altavoz(app),v=motor(app);
        try{/* una serie que es record, su descanso y el final */
          serie(app,con(x,{rp_logs:{press_banca_db:marca}}),40,8);app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
          for(const ms of [2900,1900,900,0])app.ev("restEnds=Date.now()+"+ms+";tickFn()");
          /* un sosten: sus tics y el cambio de lado */
          sosten(app,con(x));app.$("#startT").click();for(const ms of [2900,0])app.ev("tEnds=Date.now()+"+ms+";tickFn()");
          expect(app.ev("steps[stepi].side")).toBe("der");app.w.beep();app.w.prime();
          expect([x,s.length,s.creados]).toEqual([x,0,0]);expect(v).toEqual(x==="nada"?[]:[15,REC,DESC,200,DESC]);
        }finally{callado(app,s);}}});
    test("un descanso de 10 s da tres tics, a los 3, 2 y 1 s, y el final; el siguiente, otros tres",async app=>{
      const s=altavoz(app);
      try{serie(app,con(),20,8);
        for(const seg of [10,4]){s.vacia();const i=app.ev("stepi");app.w.renderRest(seg);await app.hasta(()=>app.ev("stepi")===i+1,14000,"que acabe el descanso");
          expect(notas(s)).toEqual([TIC,TIC,TIC].concat(FINAL));
          /* cada uno en su segundo, y no mas tarde de un paso de la cuenta (con margen) */
          tics(s).forEach((t,j)=>{const debe=(3-j)*1000;expect(t.r<=debe&&t.r>=debe-400).toBe(true);});}
      }finally{callado(app,s);}});
    test("los sostenes también cuentan: tres tics antes de acabar",async app=>{
      const s=altavoz(app);
      try{sosten(app,con());app.$("#startT").click();expect(tics(s)).toEqual([]);app.ev("tEnds=Date.now()+4100");
        await app.hasta(()=>app.ev("steps[stepi].side")==="der",8000,"el lado derecho");
        expect(tics(s)).toHaveLength(3);tics(s).forEach((t,j)=>{const debe=(3-j)*1000;expect(t.r<=debe&&t.r>=debe-400).toBe(true);});
      }finally{callado(app,s);}});
    test("si el teléfono duerme la página, la cuenta no suena doble ni atrasada",async app=>{
      const s=altavoz(app),pon=ms=>app.ev("restEnds=Date.now()+"+ms+";tickFn()");
      try{serie(app,con(),20,8);app.w.renderRest(60);
        /* despierta a segundo y medio del final: el 3 y el 2 ya pasaron, y no suenan */
        pon(1500);expect(s).toHaveLength(0);
        /* al volver se recalcula varias veces seguidas: el 1 suena una */
        pon(990);pon(985);app.doc.dispatchEvent(new app.w.Event("visibilitychange"));pon(700);expect(notas(s)).toEqual([TIC]);
        /* despierta con el descanso acabado: el final, y ningun tic */
        s.vacia();app.w.renderRest(60);const i=app.ev("stepi");pon(-5000);expect(notas(s)).toEqual(FINAL);expect(app.ev("stepi")).toBe(i+1);
        /* el audio dormido no se guarda los tics para luego: se despierta, y suena el siguiente */
        s.vacia();app.w.renderRest(60);s.ctx.state="suspended";pon(2950);expect(s).toHaveLength(0);expect(s.despierta).toBeGreaterThan(0);
        s.ctx.state="running";pon(2800);expect(s).toHaveLength(0);pon(1950);expect(notas(s)).toEqual([TIC]);
      }finally{callado(app,s);}});
    test("al acabar el lado izquierdo suena el cambio, distinto del final, y el anillo dice «Cambia de lado» unos segundos",async app=>{
      const s=altavoz(app),v=motor(app),rotulo=()=>app.texto("#guided .ring .val span");
      try{sosten(app,con());const u=rotulo();expect(u).toBe("segundos");app.$("#startT").click();expect(rotulo()).toBe(u);
        app.ev("tEnds=Date.now();tickFn()");expect([app.ev("steps[stepi].side"),app.ev("tId")!==null]).toEqual(["der",true]);
        expect(s).toHaveLength(1);expect(FINAL.concat(TIC).indexOf(s[0].f)).toBe(-1);expect(v).toHaveLength(1);expect(JSON.stringify(v[0])).not.toBe(JSON.stringify(DESC));
        expect(rotulo()).toBe("Cambia de lado");
        app.ev("tEnds=Date.now()+(steps[stepi].seconds-2)*1000;tickFn()");expect(rotulo()).toBe("Cambia de lado");
        app.ev("tEnds=Date.now()+(steps[stepi].seconds-6)*1000;tickFn()");expect(rotulo()).toBe(u);
        /* el derecho acaba como cualquier cuenta */
        s.vacia();v.length=0;app.ev("tEnds=Date.now();tickFn()");expect(notas(s)).toEqual(FINAL);expect(v).toEqual([DESC]);
        /* y empezar por el derecho a mano no manda cambiar */
        app.w.clearTimer();app.ev("stepi=steps.findIndex(x=>x.side==='der')");app.w.renderStep();app.$("#startT").click();expect(rotulo()).toBe(u);
      }finally{callado(app,s);}});
    test("«Cambia de lado» cabe dentro del anillo a 320 px y con la letra al 200 %",async app=>{
      const s=altavoz(app),raiz=app.doc.documentElement.style;
      try{for(const [ancho,pct] of [[400,100],[320,130],[320,145],[320,160],[320,200]]){app.frame.style.width=ancho+"px";raiz.fontSize=pct===100?"":pct+"%";
          sosten(app,con());app.$("#startT").click();app.ev("tEnds=Date.now();tickFn()");await app.espera(30);
          const t=app.$("#guided .ring .val span"),n=app.$("#guided .ring .val b"),a=app.$("#guided .ring svg").getBoundingClientRect(),g=app.doc.createRange();g.selectNodeContents(t);
          expect(t.textContent).toBe("Cambia de lado");const cx=a.left+a.width/2,cy=a.top+a.height/2,R=a.width/2*(90-6.5)/100;
          /* cada esquina de cada linea, dentro del trazo */
          [...g.getClientRects()].forEach(r=>[r.left,r.right].forEach(x=>{const y=Math.max(Math.abs(r.top-cy),Math.abs(r.bottom-cy));
            expect([ancho,pct,Math.hypot(x-cx,y)<=R+1]).toEqual([ancho,pct,true]);}));
          expect(n.getBoundingClientRect().bottom<=t.getBoundingClientRect().top+1).toBe(true);}
      }finally{app.frame.style.width="400px";raiz.fontSize="";callado(app,s);}});
    test("en Ajustes, «Sonido y vibración» sale marcado sin haber elegido; lo que se elige queda guardado y no toca el resto",app=>{
      const s=altavoz(app),v=motor(app),ops=()=>app.$$("#setSonido button"),marcado=()=>ops().filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.textContent);
      try{app.reiniciarMemoria();app.sembrar(F.dueno);const antes=app.leer("rp_prefs");tab(app,"settings");
        expect(ops().map(b=>b.textContent)).toEqual(["Sonido y vibración","Solo vibración","Nada"]);expect(marcado()).toEqual(["Sonido y vibración"]);
        expect(app.leer("rp_prefs")).toEqual(antes);
        /* va en «Durante el entreno» */
        const t=app.$$("#settings .grouptitle, #setSonido"),i=t.findIndex(e=>e.id==="setSonido");expect(t[i-1].textContent).toBe("Durante el entreno");
        for(const [n,val] of [["Nada","nada"],["Solo vibración","vibra"],["Sonido y vibración","todo"]]){s.vacia();v.length=0;
          ops().find(b=>b.textContent===n).click();expect(marcado()).toEqual([n]);expect(ops().filter(b=>b.classList.contains("on"))).toHaveLength(1);
          expect(app.leer("rp_prefs")).toEqual(Object.assign({},antes,{sound:val}));
          /* lo elegido se nota al momento */
          expect([n,s.length>0,v.length>0]).toEqual([n,val==="todo",val!=="nada"]);}
        /* sin motor de vibracion se dice */
        expect(app.texto("#setSonido")).not.toContain("no deja que la app vibre");
        Object.defineProperty(app.w.navigator,"vibrate",{configurable:true,value:undefined});app.w.renderSettings();expect(app.texto("#setSonido")).toContain("no deja que la app vibre");
      }finally{callado(app,s);}});
    test("con «Nada», el aviso de fin de descanso en otra app sale callado; si no, vibra como siempre",app=>{
      const w=app.w,sn=w.showNotif,rp=w.remPermitido,l=[];
      try{w.showNotif=(t,b,o)=>l.push([t,o]);w.remPermitido=()=>true;Object.defineProperty(app.doc,"hidden",{configurable:true,value:true});
        for(const x of ["nada","vibra",undefined]){l.length=0;const d=con(x);d.rp_prefs.restNotify=true;app.sembrar(d);w.restDone();
          expect(l).toHaveLength(1);expect(l[0][0]).toBe("Descanso terminado");expect(l[0][1].tag).toBe("rp-rest");
          expect([x,!!l[0][1].silent,"vibrate" in l[0][1]]).toEqual([x,x==="nada",x!=="nada"]);}
      }finally{delete app.doc.hidden;w.showNotif=sn;w.remPermitido=rp;limpia(app);}});
  });
})();
