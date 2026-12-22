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
  /* fotogramas a mano: con el reloj virtual de run.py llegan cuando quieren, o no
     llegan. pasa(n) corre n de los pedidos; Mov.tras necesita dos. fn(pasa) */
  async function cuadros(app,fn){const w=app.w,raf=w.requestAnimationFrame;let cola=[];w.requestAnimationFrame=f=>cola.push(f);
    const pasa=n=>{for(let i=0;i<(n||2);i++){const c=cola;cola=[];c.forEach(f=>f(w.performance.now()));}};
    try{return await fn(pasa);}finally{w.requestAnimationFrame=raf;pasa(4);}}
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
      const v={"--dur-tap":150,"--dur-pop":240,"--dur-screen":220,"--dur-sheet-in":240,"--dur-sheet-out":180,"--dur-bar":350,"--dur-ring":450,"--dur-tick":250,"--dur-step":60};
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

  /* ---- HU-72: el avance se mueve desde donde estaba ---- */
  escenario("Movimiento · el progreso se rellena desde donde estaba (HU-72)",F.dueno,()=>{
    const K="gym_tiron",ID="jalon_pecho";
    const cero=app=>{app.w.toastFuera();app.reiniciarMemoria();app.sembrar(F.dueno);};
    const fin=app=>{cero(app);tab(app,"home");};
    const barra=app=>app.$("#guided .pbar>i"),p=el=>+el.style.getPropertyValue("--p");
    /* lo que anima un elemento ahora mismo: {propiedad: ms} */
    const mueve=el=>{const o={};el.getAnimations().forEach(a=>{o[a.transitionProperty]=a.effect.getTiming().duration;});return o;};
    test("al marcar un visto, el círculo del anillo es el mismo nodo y gira hasta su nuevo punto; la cifra, en el acto",async app=>{
      try{cero(app);app.w.openRoutine(K);await app.espera(20);
        const caja=app.$("#routProg"),arc=caja.querySelector(".arc"),b=caja.querySelector("b"),l=app.w.effList(K),
          off=()=>parseFloat(app.w.getComputedStyle(arc).strokeDashoffset),C=parseFloat(arc.getAttribute("stroke-dasharray"));
        expect(off()).toBeCloseTo(C,0);
        app.$('#routine .ex[data-ex="'+l[0]+'"] .exck').click();
        expect(caja.querySelector(".arc")===arc&&caja.querySelector("b")===b&&caja===app.$("#routProg")).toBe(true);
        expect(caja.getAttribute("aria-live")).toBe("polite");expect(b.textContent).toBe("1/"+l.length);
        /* con movimiento parte de donde estaba; sin el, ya esta en su sitio */
        const meta=C*(1-1/l.length),ya=off();
        expect(mueve(arc)).toEqual(Pruebas.reducido?{}:{"stroke-dashoffset":450});
        expect(Math.abs(ya-(Pruebas.reducido?meta:C))).toBeLessThan(.2);
        arc.getAnimations().forEach(a=>a.finish());expect(Math.abs(off()-meta)).toBeLessThan(.2);
        /* y de vuelta al quitarlo, con el mismo dibujo que si se pintara de cero */
        app.$('#routine .ex[data-ex="'+l[0]+'"] .exck').click();arc.getAnimations().forEach(a=>a.finish());
        expect(b.textContent).toBe("0/"+l.length);expect(off()).toBeCloseTo(C,0);
        app.w.toggleCheck(l[1],1);app.w.toggleCheck(l[2],2);arc.getAnimations().forEach(a=>a.finish());const v=off();app.w.openRoutine(K,true);
        expect(parseFloat(app.w.getComputedStyle(app.$("#routProg .arc")).strokeDashoffset)).toBeCloseTo(v,1);
      }finally{fin(app);}});
    test("la barra del guiado sale donde estaba y avanza al paso de ahora; el valor para el lector, desde el primer fotograma",async app=>{
      try{cero(app);app.w.openRoutine(K);app.w.startRoutine(ID);
        /* al entrar no hay antes: sale ya en su sitio */
        const n=app.ev("steps.length"),i0=app.ev("stepi"),pct=i=>Math.round(i/n*100);expect(i0).toBeGreaterThan(0);
        expect(p(barra(app))).toBe(pct(i0)/100);
        const lee=()=>{const b=app.$("#guided .pbar");return [b.getAttribute("role"),!!b.getAttribute("aria-label"),b.getAttribute("aria-valuemin"),b.getAttribute("aria-valuemax"),b.getAttribute("aria-valuenow")];};
        expect(lee()).toEqual(["progressbar",true,"0","100",""+pct(i0)]);
        await cuadros(app,async pasa=>{const w=app.w;
          for(const [paso,sig] of [[()=>w.advance(),i0+1],[()=>w.guidedBack(),i0]]){const antes=app.ev("stepi");
            paso();app.ev("clearTimer()");expect(app.ev("stepi")).toBe(sig);
            expect([p(barra(app)),lee()[4]]).toEqual([pct(Pruebas.reducido?sig:antes)/100,""+pct(sig)]);
            w.getComputedStyle(barra(app)).transform;pasa();
            expect(mueve(barra(app))).toEqual(Pruebas.reducido?{}:{transform:350});expect(p(barra(app))).toBe(pct(sig)/100);}
          /* el mismo paso repintado no la mueve */
          w.renderStep(true);expect(p(barra(app))).toBe(pct(i0)/100);pasa();expect(mueve(barra(app))).toEqual({});});
        /* salir y volver a entrar mas adelante: otra vez sin recorrido */
        app.w.openRoutine(K);app.w.startRoutine(app.w.effList(K).slice(-1)[0]);expect(p(barra(app))).toBe(pct(app.ev("stepi"))/100);expect(app.ev("stepi")).toBeGreaterThan(i0);
      }finally{fin(app);}});
    test("nadie espera a la barra: sin un solo fotograma, la serie se registra y se pasa a lo siguiente",async app=>{
      const w=app.w,raf=w.requestAnimationFrame;
      try{cero(app);w.openRoutine(K);w.startRoutine(ID);w.requestAnimationFrame=()=>0;const i0=app.ev("stepi");
        app.$("#guided .gbtn.go").click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
        app.calma();app.$("#guided .gbtn.rest").click();expect(app.ev("stepi")).toBe(i0+1);
        expect(app.$("#guided .pbar").getAttribute("aria-valuenow")).toBe(""+Math.round((i0+1)/app.ev("steps.length")*100));
      }finally{w.requestAnimationFrame=raf;fin(app);}});
    test("el anillo del sostén va como el del descanso: los colores de la app en los dos temas y el mismo paso lineal",async app=>{
      try{cero(app);const R=app.ev("ROUTINES"),
          kk=Object.keys(R).find(x=>app.w.buildSteps(x).some(s=>s.kind==="timer"&&s.restAfter>0)),s=app.w.buildSteps(kk).find(x=>x.kind==="timer"&&x.restAfter>0);
        app.w.openRoutine(kk);app.w.startRoutine(s.id);await app.espera(20);
        const svg=app.$("#guided .ring svg"),arc=app.$("#arc"),fondo=svg.querySelector("circle");
        expect(svg.outerHTML).not.toMatch(/#[0-9a-f]{3,8}\b/i);
        const color=v=>{const x=app.doc.createElement("i");x.style.color="var("+v+")";app.doc.body.appendChild(x);const c=app.w.getComputedStyle(x).color;x.remove();return c;};
        const tema=app.doc.documentElement.getAttribute("data-theme");
        ["light","dark"].forEach(t=>{app.doc.documentElement.setAttribute("data-theme",t);
          expect([t,app.w.getComputedStyle(arc).stroke,app.w.getComputedStyle(fondo).stroke]).toEqual([t,color("--primary"),color("--ring-track")]);});
        app.doc.documentElement.setAttribute("data-theme",tema);
        const tr=el=>{const c=app.w.getComputedStyle(el);return [c.transitionProperty,c.transitionDuration,c.transitionTimingFunction];},t=tr(arc);
        expect(t).toEqual(["stroke-dashoffset",Pruebas.reducido?"0s":"0.25s","linear"]);
        /* se vacia con el tiempo exacto: a mitad de un segundo, a mitad de su paso */
        const C=2*Math.PI*90,off=el=>parseFloat(el.style.strokeDashoffset);
        app.w.startTimer();const S=app.ev("steps[stepi].seconds");
        [S-1,S-1.5,S-1.75,.2].forEach(q=>{app.ev("tEnds=Date.now()+"+q*1000+";tickFn()");
          expect(Math.abs(off(arc)-C*(1-q/S))).toBeLessThan(C*.05/S+.1);expect(app.texto("#tv")).toBe(app.w.fmtDur(Math.ceil(q),S));});
        app.ev("tEnds=Date.now();tickFn()");const r=app.$("#rarc");expect(!!r).toBe(true);expect(tr(r)).toEqual(t);
        const D=app.ev("steps[stepi].restAfter");
        [D-1.5,.2].forEach(q=>{app.ev("restEnds=Date.now()+"+q*1000+";tickFn()");expect(Math.abs(off(r)-C*(1-q/D))).toBeLessThan(C*.05/D+.1);});
      }finally{fin(app);}});
    test("ninguna transición mueve el ancho",async()=>{const s=await fuente();
      expect(s.match(/transition[a-zA-Z-]*\s*(?::|=\s*["'`])[^;}"'`]*\bwidth\b/g)).toBe(null);});
  });

  /* ---- HU-73: marcar un ejercicio ---- */
  escenario("Movimiento · un ejercicio hecho (HU-73)",F.dueno,()=>{
    const K="gym_empuje",R=Pruebas.reducido;
    const abre=app=>{app.w.toastFuera();app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine(K);app.w.scrollTo(0,0);return app.w.effList(K);};
    const fin=app=>{app.w.toastFuera();app.$("#planov").classList.remove("show");app.frame.style.width="400px";app.doc.documentElement.style.fontSize="";app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"home");};
    const fila=(app,id)=>app.$('#routine .ex[data-ex="'+id+'"]'),marca=(app,id)=>fila(app,id).querySelector(".exck").click();
    const quien=e=>e.dataset.ex||(e.querySelector(".btit")||e).textContent.trim();
    /* donde se ve cada pieza de la lista: filas, bloques y el boton de agregar */
    const donde=app=>new Map(app.$$("#routine .exgroup,#routine .exgroup~*,#routine .exgroup>.ex").map(e=>[quien(e),e.getBoundingClientRect().top]));
    /* las que no se ven donde estaban, a un pixel */
    const saltan=(a,b)=>[...b].filter(([q,y])=>a.has(q)&&Math.abs(y-a.get(q))>1).map(([q,y])=>q+" "+Math.round(y-a.get(q)));
    const restos=app=>app.$$("#routine,#routine *").filter(e=>e.style.transform||/(^| )(flip|va|sobre|justdone|filo)( |$)/.test(e.getAttribute("class")||"")).map(e=>e.className);
    const desliza=app=>app.$$("#routine .exgroup,#routine .exgroup~*,#routine .exgroup>.ex").flatMap(e=>e.getAnimations()).filter(a=>a.transitionProperty==="transform");
    /* lleva lo que se desliza hasta el final y deja correr lo que espera a que acabe */
    const llega=async(app,pasa)=>{pasa();desliza(app).forEach(a=>a.finish());await app.espera(0);
      app.$$("#routine .ex.justdone,#routine .ex.filo").forEach(e=>e.getAnimations({subtree:true}).filter(a=>/^(flash|filo)$/.test(a.animationName)).forEach(a=>
        e.dispatchEvent(new app.w.AnimationEvent("animationend",{animationName:a.animationName,bubbles:true}))));};
    /* cada llamada a la vista, [fila, block, behavior], anotada y hecha en seco */
    const vistas=async(app,fn)=>{const P=app.w.Element.prototype,s=P.scrollIntoView,l=[];
      P.scrollIntoView=function(o){l.push([this.dataset&&this.dataset.ex,o&&o.block,o&&o.behavior]);return s.call(this,{block:o.block,behavior:"instant"});};
      try{await fn(l);}finally{P.scrollIntoView=s;}return l;};
    const aLaVista=(app,id)=>{const q=fila(app,id).getBoundingClientRect(),c=app.$("#routCta").getBoundingClientRect();return q.top>=0&&q.bottom<=c.top+1;};

    test("el destello va detrás del texto y solo se apaga; el visto rebota solo en la recién marcada, y nada queda puesto",async app=>{
      try{const l=abre(app),de=(e,pseudo)=>e.getAnimations({subtree:true}).filter(a=>a.animationName&&!/fig/.test(a.animationName)&&(a.effect.pseudoElement||null)===(pseudo||null));
        await cuadros(app,async pasa=>{marca(app,l[0]);const f=fila(app,l[0]),sig=fila(app,l[1]);
          expect([f.classList.contains("checked"),f.querySelector(".exck").getAttribute("aria-checked")]).toEqual([true,"true"]);
          if(R){/* directamente hecha, con el visto en su tamaño */
            expect(f.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().duration>0).length).toBe(0);
            const c=app.w.getComputedStyle(f.querySelector(".exck .ic"));expect([c.opacity,c.transform]).toEqual(["1","none"]);expect(restos(app)).toEqual([]);return;}
          const d=de(f,"::after"),r=de(sig,"::before"),b=de(f);
          expect([d,r,b].map(x=>x.map(a=>a.animationName+" "+a.effect.getTiming().duration))).toEqual([["flash 450"],["filo 450"],["ckpop 240"]]);
          /* solo opacity: nada de repintar el fondo en cada fotograma */
          [d[0],r[0]].forEach(a=>{const k=a.effect.getKeyframes();expect(k.map(x=>+x.opacity)).toEqual([a===d[0]?.3:1,0]);
            k.forEach(x=>expect(Object.keys(x).filter(p=>["offset","computedOffset","easing","composite","opacity"].indexOf(p)<0)).toEqual([]));});
          expect(+app.w.getComputedStyle(f,"::after").zIndex).toBeLessThan(0);
          await llega(app,pasa);expect(restos(app)).toEqual([]);});
        /* pintar la lista otra vez no vuelve a celebrar lo ya hecho */
        app.w.openRoutine(K,true);
        expect(app.$$("#routine .ex.checked").length).toBe(1);expect(app.$$("#routine .ex .exck").flatMap(e=>e.getAnimations({subtree:true})).length).toBe(0);
      }finally{fin(app);}});
    test("las filas de debajo salen de donde se veían y se deslizan a su sitio; a los 500 ms no queda ni un transform",async app=>{
      try{const l=abre(app);let movidas=0;
        for(const id of [l[0],l[1],l[1],l[2]]){
          await cuadros(app,async pasa=>{const a=donde(app);marca(app,id);const b=donde(app);
            if(R){expect([restos(app),desliza(app).length]).toEqual([[],0]);if(saltan(a,b).length)movidas++;return;}
            expect(saltan(a,b)).toEqual([]);
            const corridas=app.$$("#routine .ex,#routine .exgroup").filter(e=>e.style.transform);if(!corridas.length){await llega(app,pasa);return;}
            movidas++;corridas.forEach(e=>expect(e.style.transform).toMatch(/^translateY\(-?[\d.]+px\)$/));
            pasa();const curva=app.w.getComputedStyle(app.$("#routine .exgroup")).transitionTimingFunction;expect(curva).toMatch(/^cubic-bezier/);
            const va=desliza(app);expect(va.length).toBeGreaterThan(0);
            va.forEach(x=>{const t=x.effect.getTiming();expect([t.duration,t.easing]).toEqual([220,curva]);});
            /* recien soltadas siguen donde estaban */
            va.forEach(x=>{x.pause();x.currentTime=0;});expect(saltan(a,donde(app))).toEqual([]);
            await llega(app,pasa);expect(restos(app)).toEqual([]);
            expect(app.$$("#routine .ex,#routine .exgroup").filter(e=>app.w.getComputedStyle(e).transform!=="none").length).toBe(0);});
          /* y es el sitio que tendria pintada de cero */
          const y=donde(app);app.w.openRoutine(K,true);expect(saltan(y,donde(app))).toEqual([]);}
        expect(movidas).toBeGreaterThan(1);
      }finally{fin(app);}});
    test("marcar y desmarcar deprisa, también a mitad del camino: ninguna fila salta y no queda nada colgado",async app=>{
      try{const l=abre(app);marca(app,l[0]);
        /* null: antes de un fotograma; -1: con uno; un numero: a esos ms del recorrido */
        await cuadros(app,async pasa=>{await llega(app,pasa);
          for(const t of [null,0,110,-1,40,200,null]){const a=donde(app);marca(app,l[1]);if(!R)expect([t,saltan(a,donde(app))]).toEqual([t,[]]);
            if(t===-1)pasa(1);else if(t!=null){pasa();desliza(app).forEach(x=>{x.pause();x.currentTime=t;});}}
          await llega(app,pasa);});
        expect(restos(app)).toEqual([]);
        const f=fila(app,l[1]);expect([f.classList.contains("checked"),!!app.leer("rp_checks")[app.w.today()][K][l[1]],f.querySelector(".exck").getAttribute("aria-checked")]).toEqual([true,true,"true"]);
        expect(app.$$("#routine .ex.next").map(quien)).toEqual([l[2]]);
        const y=donde(app);app.w.openRoutine(K,true);expect(saltan(y,donde(app))).toEqual([]);
      }finally{fin(app);}});
    test("un opcional sube a su bloque desde donde estaba, sin que la página se vaya arriba; y al quitarlo, de vuelta",async app=>{
      try{abre(app);const id=quien(app.$$("#routine .ex.off").pop());
        const va=async pulsa=>{fila(app,id).scrollIntoView({block:"center"});await cuadros(app,async pasa=>{const y=app.w.scrollY,a=donde(app),g=fila(app,id).parentNode.querySelector(".btit").textContent;
            expect(y).toBeGreaterThan(300);pulsa(fila(app,id));const f=fila(app,id);
            expect(f.parentNode.querySelector(".btit").textContent===g).toBe(false);expect(app.w.scrollY).toBe(y);
            if(R){expect(restos(app)).toEqual([]);return;}
            expect(saltan(a,donde(app))).toEqual([]);expect(f.style.transform).toMatch(/translateY/);
            /* se ve por encima de lo que cruza */
            const r=f.getBoundingClientRect(),en=app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);expect(!!en&&f.contains(en)).toBe(true);
            pasa();expect(desliza(app).length).toBeGreaterThan(1);await llega(app,pasa);});
          expect(restos(app)).toEqual([]);};
        await va(f=>f.querySelector(".exadd").click());expect(app.leer("rp_extras")[K]).toContain(id);
        await va(f=>[...f.querySelectorAll(".chip")].filter(c=>/Quitar/.test(c.textContent))[0].click());expect(app.leer("rp_extras")[K]).not.toContain(id);
      }finally{fin(app);}});
    test("la siguiente se lleva a la vista solo si no lo estaba, con un único desplazamiento y sin quedar bajo el botón fijo",async app=>{
      try{for(const [ancho,letra] of [["400px",""],["320px","130%"]]){app.frame.style.width=ancho;app.doc.documentElement.style.fontSize=letra;
          const l=abre(app);await app.espera(60);
          /* a la vista: nada */
          const v=await vistas(app,()=>marca(app,l[0]));if(!letra){expect(v).toEqual([]);expect(app.w.scrollY).toBe(0);}
          const caso=async(id,sig,y)=>{await cuadros(app,async pasa=>{app.w.scrollTo({top:y,behavior:"instant"});expect(aLaVista(app,sig)).toBe(false);
              expect(await vistas(app,()=>marca(app,id))).toEqual([[sig,"nearest",R?"auto":"smooth"]]);
              await llega(app,pasa);expect([restos(app),aLaVista(app,sig)]).toEqual([[],true]);});};
          /* fuera por arriba, y por abajo con las de en medio hechas */
          await caso(l[1],l[2],app.doc.documentElement.scrollHeight);
          l.slice(3,9).forEach(x=>app.w.markCheck(K,x));app.w.openRoutine(K,true);await caso(l[2],l[9],0);
          /* hecho fuera de orden, o quitar un visto: la lista no se va a otra parte */
          app.w.scrollTo({top:0,behavior:"instant"});expect(await vistas(app,()=>{marca(app,l[11]);marca(app,l[2]);})).toEqual([]);expect(app.w.scrollY).toBe(0);app.w.openRoutine(K,true);}
      }finally{fin(app);}});
    test("al volver del guiado la lista queda donde estaba; si la siguiente ya es otra, con ella a la vista, en un solo desplazamiento",async app=>{
      try{const w=app.w,l=abre(app);
        const vuelve=async(id,y,hace)=>{w.scrollTo({top:y,behavior:"instant"});await app.espera(40);w.startRoutine(id);expect(app.activa()).toBe("guided");if(hace)hace();
          let ya=null;w.addEventListener("popstate",()=>{ya=w.scrollY;},{once:true});
          await cuadros(app,async pasa=>{w.history.back();await app.hasta(()=>app.activa()==="routine",3000,"volver a la rutina");await app.espera(150);
            /* lo demas de la rutina se sigue dejando al navegador */
            expect(w.history.scrollRestoration).toBe("manual");pasa();expect(w.history.scrollRestoration).toBe("auto");await app.espera(60);});
          /* ya colocada antes de pintarse: el navegador no la mueve despues */
          expect(w.scrollY).toBe(ya);};
        /* solo mirar, o hacer otra fuera de orden: el mismo sitio */
        await vuelve(l[0],700);expect(w.scrollY).toBe(700);
        await vuelve(l[7],500,()=>w.markCheck(K,l[7],true));expect(w.scrollY).toBe(500);
        /* hecha la siguiente, desde abajo y con la nueva por debajo */
        await vuelve(l[0],900,()=>w.markCheck(K,l[0],true));expect(aLaVista(app,l[1])).toBe(true);expect(w.scrollY).toBeLessThan(900);
        l.slice(2,8).forEach(x=>w.markCheck(K,x));w.openRoutine(K,true);
        await vuelve(null,0,()=>w.markCheck(K,l[1],true));expect(aLaVista(app,l[8])).toBe(true);expect(w.scrollY).toBeGreaterThan(0);
      }finally{fin(app);}});
    test("si el visto pasa por la hoja de otra rutina a medias, la siguiente se busca al cerrarla; y entrar al guiado por ella vuelve igual",async app=>{
      try{const w=app.w;
        for(const visto of [true,false]){const l=abre(app);
          w.openRoutine("gym_tiron");w.toggleCheck(w.effList("gym_tiron")[0],0);w.openRoutine(K);
          const v=await vistas(app,()=>cuadros(app,async pasa=>{w.scrollTo({top:900,behavior:"instant"});await app.espera(60);
            if(visto)marca(app,l[0]);else w.startRoutine(l[0]);
            expect(app.$("#planov").classList.contains("show")).toBe(true);await app.espera(60);w.conflictSave();
            if(!visto){expect(app.activa()).toBe("guided");w.markCheck(K,l[0],true);w.history.back();}
            await app.hasta(()=>!app.$("#planov").classList.contains("show")&&app.activa()==="routine",3000,"volver a la rutina");
            await app.espera(150);if(visto)expect(w.scrollY).toBe(900);pasa();await llega(app,pasa);await app.espera(60);}));
          expect(v).toEqual([[l[1],"nearest",visto&&!R?"smooth":"auto"]]);expect(restos(app)).toEqual([]);
          expect([aLaVista(app,l[1]),w.history.scrollRestoration]).toEqual([true,"auto"]);expect(fila(app,l[0]).classList.contains("checked")).toBe(true);}
      }finally{fin(app);}});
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
