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
  const fuente=async()=>(await Pruebas.fuente()).replace(/\/\*[\s\S]*?\*\//g,"");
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
      app.w.startRoutine(id);await ver("Guiado");
      const f=app.abreMas().querySelector("details.exinfo");expect(!!f).toBe(true);f.open=true;await ver("«Más» de la serie");await app.cierraMas();
      app.calma();app.$("#guided .gbtn.go").click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
      app.$("#guided .ring.rest").classList.add("last");await ver("Descanso, los últimos segundos");
      app.w.toast("Aviso");await ver("Aviso");
      app.w.finish();expect(!!app.$("#guided .done svg.hero")).toBe(true);await ver("Fin de la rutina");
      tab(app,"history");await ver("Calendario");
      app.ev("sordoT=-Infinity");tab(app,"progress");expect(app.activa()).toBe("progress");await ver("Progreso");
      for(const q of ["ejercicios","cuerpo"]){app.progreso("resumen");app.$("#pv-"+q).click();await ver("Progreso, "+q);}
      for(const t of app.ajustes()){app.ajuste(t);await ver("Ajustes · "+t);}app.ajuste();await ver("Ajustes");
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
      expect(mal.slice(0,12)).toEqual([]);expect(pantallas).toBe(13+app.ajustes().length);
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
        [".view.active",".view.active .stage",".done svg.hero","#toast.show","#planov.show","#masov.show"].forEach(s=>{const el=app.$(s);if(!el)return;const cs=app.w.getComputedStyle(el);
          if(cs.opacity!=="1"||!/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(cs.transform))mal.push(n+": "+s+" "+cs.opacity+" "+cs.transform);});
        const v=app.$(".view.active");if(v.textContent.trim().length<20||v.getBoundingClientRect().height<100)mal.push(n+": vacía");});
      expect(mal).toEqual([]);});
    test("con menos movimiento un cambio de estilo se ve y se mide en el acto; la flecha de «Cómo se hace» no gira",async app=>{
      app.w.openRoutine("gym_tiron");app.w.startRoutine("jalon_pecho");await app.espera(20);
      try{const d=app.abreMas().querySelector("details.exinfo"),s=d.querySelector("summary"),t=()=>app.w.getComputedStyle(s,"::after").transform,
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
        app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"progress");app.progreso("ejercicios");await app.espera(20);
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
        expect(app.texto("#dice")).toBe("1 de "+l.length+" ejercicios hechos");expect(b.textContent).toBe("1/"+l.length);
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
    test("el anillo del sostén va como el del descanso: los colores de la app en los dos temas y el mismo paso, a saltos de medio punto",async app=>{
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
        /* HU-118: en marcha, ni un fotograma de mas; el sosten y el descanso, con la misma cuenta */
        const saltos=(el,sec)=>expect(tr(el)).toEqual([t[0],t[1],"steps("+Math.ceil(2*Math.PI*90*.5/sec)+")"]);
        /* se vacia con el tiempo exacto: a mitad de un segundo, a mitad de su paso */
        const C=2*Math.PI*90,off=el=>parseFloat(el.style.strokeDashoffset);
        app.w.startTimer();const S=app.ev("steps[stepi].seconds");saltos(arc,S);
        [S-1,S-1.5,S-1.75,.2].forEach(q=>{app.ev("tEnds=Date.now()+"+q*1000+";tickFn()");
          expect(Math.abs(off(arc)-C*(1-q/S))).toBeLessThan(C*.05/S+.1);expect(app.texto("#tv")).toBe(app.w.fmtDur(Math.ceil(q),S));});
        app.ev("tEnds=Date.now();tickFn()");const r=app.$("#rarc");expect(!!r).toBe(true);
        const D=app.ev("steps[stepi].restAfter");saltos(r,D);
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
            expect(y).toBeGreaterThan(300);app.ev("sordoT=-Infinity");/* cada toque es aparte: el de antes ensordece (HU-115) */pulsa(fila(app,id));const f=fila(app,id);
            /* al final de la pagina, la fila puede medir menos en su bloque nuevo: la pagina
               encoge por abajo y el navegador se queda en su tope */
            const tope=app.doc.documentElement.scrollHeight-app.w.innerHeight;expect(y-tope).toBeLessThan(f.offsetHeight/2);
            expect(f.parentNode.querySelector(".btit").textContent===g).toBe(false);expect(Math.abs(app.w.scrollY-Math.min(y,tope))).toBeLessThan(1);
            if(R){expect(restos(app)).toEqual([]);return;}
            expect(saltan(a,donde(app))).toEqual([]);expect(f.style.transform).toMatch(/translateY/);
            /* se ve por encima de lo que cruza */
            const r=f.getBoundingClientRect(),en=app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);expect(!!en&&f.contains(en)).toBe(true);
            pasa();expect(desliza(app).length).toBeGreaterThan(1);await llega(app,pasa);});
          expect(restos(app)).toEqual([]);};
        await va(f=>f.querySelector(".exadd").click());expect(app.w.puestosFijos(K).some(x=>x.id===id)).toBe(true);
        await va(f=>[...f.querySelectorAll(".chip")].filter(c=>/Quitar/.test(c.textContent))[0].click());expect(app.w.puestosFijos(K).some(x=>x.id===id)).toBe(false);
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
          /* la otra a medias, con los cuadros ya en la mano: si no, lo que desliza
             ese visto se queda a medias y mueve lo que aqui se mide */
          const v=await cuadros(app,async pasa=>{w.openRoutine("gym_tiron");w.toggleCheck(w.effList("gym_tiron")[0],0);await llega(app,pasa);await app.espera(60);
            expect(restos(app)).toEqual([]);w.openRoutine(K);
          return await vistas(app,async()=>{w.scrollTo({top:900,behavior:"instant"});await app.espera(60);
            if(visto)marca(app,l[0]);else w.startRoutine(l[0]);
            expect(app.$("#planov").classList.contains("show")).toBe(true);await app.espera(60);w.conflictSave();
            if(!visto){expect(app.activa()).toBe("guided");w.markCheck(K,l[0],true);w.history.back();}
            await app.hasta(()=>!app.$("#planov").classList.contains("show")&&app.activa()==="routine",3000,"volver a la rutina");
            await app.espera(150);if(visto)expect(w.scrollY).toBe(900);pasa();await llega(app,pasa);await app.espera(60);});});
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
        expect(b.getAttribute("aria-disabled")).toBe("true");expect(app.w.getComputedStyle(b).pointerEvents).toBe("none");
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
          expect(l.map(x=>x.classList.contains("pop"))).toEqual(l.map((x,j)=>j===i));expect(l[i].textContent.replace(/\u00a0/g," ")).toContain(txt);
          const cs=app.w.getComputedStyle(l[i]);expect(cs.animationName).toBe("pop");
          if(Pruebas.reducido){expect([cs.opacity,cs.transform]).toEqual(["1","none"]);expect(cs.animationDuration).toBe("0s");}
          else expect(lista(cs.animationDuration)).toEqual([240]);};
        app.w.logSet();entra(1,0,"20 kg c/u × 8");
        await alDescanso();app.w.skipRest();
        expect(lineas(app).map(x=>x.classList.contains("pop"))).toEqual([false]);
        const primera=lineas(app)[0];app.ev("curW=22.5;curReps=6");app.w.logSet();entra(2,1,"22,5 kg c/u × 6");
        /* las que ya estaban no se vuelven a pintar */
        expect(lineas(app)[0]).toBe(primera);
        /* corregir una (HU-66): el gesto va en la suya, que sigue en su sitio */
        await alDescanso();
        app.w.guidedBack();app.w.guidedBack();expect(app.ev("corrige&&corrige.i")).toBe(0);
        app.ev("curW=25");app.w.logSet();entra(2,0,"25 kg c/u × 8");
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
        expect(t.classList.contains("pr")).toBe(true);expect(t.textContent).toContain("Récord de peso: ");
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
        /* y se le dice a quien no mira la pantalla, una vez y sin leerle la cuenta */
        expect([app.texto("#dice"),app.$("#dice").getAttribute("aria-live")]).toEqual(["Cambia de lado","polite"]);
        app.ev("tEnds=Date.now()+(steps[stepi].seconds-2)*1000;tickFn()");expect(rotulo()).toBe("Cambia de lado");
        app.ev("tEnds=Date.now()+(steps[stepi].seconds-6)*1000;tickFn()");expect([rotulo(),app.texto("#dice")]).toEqual([u,""]);
        /* el derecho acaba como cualquier cuenta */
        s.vacia();v.length=0;app.ev("tEnds=Date.now();tickFn()");expect(notas(s)).toEqual(FINAL);expect(v).toEqual([DESC]);
        /* salir antes de los 5 s no deja el aviso escrito para quien recorre la página con lector */
        app.ev("stepi=steps.findIndex(x=>x.side==='izq')");app.w.renderStep();app.w.startTimer();app.ev("tEnds=Date.now();tickFn()");
        expect(app.texto("#dice")).toBe("Cambia de lado");app.w.clearTimer();expect(app.texto("#dice")).toBe("");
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
      const s=altavoz(app),v=motor(app),ops=()=>app.$$("#setSonido button"),nom=b=>b.querySelector(".bvn").textContent,marcado=()=>ops().filter(b=>b.getAttribute("aria-pressed")==="true").map(nom);
      try{app.reiniciarMemoria();app.sembrar(F.dueno);const antes=app.leer("rp_prefs");
        /* va en «Durante el entreno» */
        app.ajuste();const s0=app.$('#setBody [data-t="sonido"]').closest("section");expect(s0.querySelector(".grouptitle").textContent).toBe("Durante el entreno");
        app.ajuste("sonido");expect(ops().map(nom)).toEqual(["Sonido y vibración","Solo vibración","Nada"]);expect(marcado()).toEqual(["Sonido y vibración"]);
        expect(app.leer("rp_prefs")).toEqual(antes);
        for(const [n,val] of [["Nada","nada"],["Solo vibración","vibra"],["Sonido y vibración","todo"]]){s.vacia();v.length=0;
          ops().find(b=>nom(b)===n).click();expect(marcado()).toEqual([n]);expect(ops().filter(b=>b.classList.contains("on"))).toHaveLength(1);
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
