/* Accesibilidad (HU-59, DISENO 10): contraste, foco, lector, tamaño de toque y
   avisos, mirados en las pantallas pintadas y no en el codigo. Lo que barre
   todas las pantallas usa pantallas(): una nueva entra añadiendola alli. */
(function(){
  const F=Fixtures,E="press_banca_db",K="gym_empuje";
  const tab=(app,v)=>{app.ev("sordoT=hojaT=-Infinity");app.$('#nav .tab[data-v="'+v+'"]').click();};
  const visible=(app,el)=>el.checkVisibility({visibilityProperty:true})&&el.getBoundingClientRect().width>0;
  /* recorre las pantallas y las hojas; mira(nombre, raiz) en cada una */
  async function pantallas(app,mira){
    const D=app.foto(),ve=async(n,s)=>{await app.espera(30);app.quieto();const r=app.$(s||".view.active");if(!r)throw new Error("no se ve "+n);await mira(n,r);},
      cierra=id=>{app.w.cierraHoja(id);app.quieto();app.ev("sordoT=hojaT=-Infinity");};
    try{
      app.reiniciarMemoria();
      tab(app,"home");await ve("Inicio");await ve("Barra inferior","#nav");
      app.w.openRoutine(K);await ve("Rutina");
      app.w.openPlan(0);await ve("Hoja del plan","#planov");cierra("planov");
      app.w.openSwap(K,E);await ve("Hoja de cambiar","#swapov");cierra("swapov");
      app.w.startRoutine(E);await ve("Guiado");
      app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");await ve("Descanso");
      app.w.skipRest();app.calma();await ve("Guiado, con una serie hecha");
      app.$("#guided .setline .v").click();await ve("Guiado, corrigiendo una serie");app.w.renderStep();
      app.w.openFinish();await ve("Hoja de finalizar","#finov");cierra("finov");
      app.w.finish();await ve("Fin de la rutina");
      tab(app,"history");app.w.calPick(app.w.today());app.$$("#histBody .hitem").slice(0,1).forEach(h=>h.click());await ve("Calendario");
      tab(app,"progress");await ve("Progreso");
      const f=app.$("#ejHechos .prrow");if(f){app.w.openFicha(f);await ve("Ficha de un ejercicio","#planov");cierra("planov");}
      tab(app,"settings");await ve("Ajustes");
    }finally{["planov","swapov","finov","iaov"].forEach(i=>app.$("#"+i).classList.remove("show","sale"));
      app.w.toastFuera();app.reiniciarMemoria();app.sembrar({__crudo:D});tab(app,"home");}}
  async function temas(app,fn){const r=app.doc.documentElement,t0=r.getAttribute("data-theme");
    try{for(const t of ["light","dark"]){r.setAttribute("data-theme",t);await fn(t==="light"?"claro":"oscuro");}}
    finally{if(t0)r.setAttribute("data-theme",t0);else r.removeAttribute("data-theme");}}

  /* ---- contraste (WCAG) ---- */
  const rgba=c=>{const m=String(c).match(/rgba?\(([^)]+)\)/);if(!m)return [0,0,0,0];const n=m[1].split(/[,\s/]+/).filter(Boolean).map(Number);return [n[0],n[1],n[2],n.length>3?n[3]:1];};
  const sobre=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
  const luz=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*f[0]+.7152*f[1]+.0722*f[2];};
  const razon=(a,b)=>{const x=luz(a),y=luz(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const red=n=>Math.round(n*100)/100;
  /* el color de un token en el tema puesto, resuelto por el navegador */
  function token(app,t){const i=app.doc.createElement("i");i.style.color="var("+t+")";app.doc.body.appendChild(i);
    const c=rgba(app.w.getComputedStyle(i).color);i.remove();return c;}
  /* los fondos que hay detras de un elemento: uno, o las paradas del degradado */
  function fondos(app,el){const capas=[];let f=null;
    for(let e=el;e&&!f;e=e.parentElement){const s=app.w.getComputedStyle(e),g=(s.backgroundImage.match(/rgba?\([^)]+\)/g)||[]).map(rgba),c=rgba(s.backgroundColor);
      if(g.length&&g.every(x=>x[3]===1))f=g;else if(c[3]===1)f=[c];else if(c[3]>0)capas.unshift(c);}
    return (f||[token(app,"--bg")]).map(b=>capas.reduce((x,c)=>sobre(c,x),b));}

  escenario("Accesibilidad · contraste (HU-59)",F.dueno,()=>{
    test("los colores de texto y de borde de control cumplen sobre los fondos en los que se usan, en los dos temas",async app=>{
      const TEXTO=[["--tx","--bg --card --card2 --sunk"],["--tx2","--bg --card --card2 --sunk"],["--mut","--bg --card --card2 --sunk --primary-tint"],
        ["--primary-ink","--card --sunk --primary-tint"],["--accent-ink","--card --accent-tint"],["--on-primary","--primary"],
        ["--energy-ink","--card --energy-tint"],["--energy-on","--energy-strong"],["--rest-ink","--rest-tint"],
        ["--load-ink","--card --load-tint"],["--danger-ink","--card --danger-tint"],["--move-ink","--move-tint"]],
        FORMA=[["--ctl-line","--card --sunk --bg"],["--primary","--card --sunk --bg"],["--move","--card --sunk"],["--foco","--card --card2 --sunk --bg"]],mal=[];
      [...TEXTO,...FORMA].forEach(l=>l.join(" ").split(" ").forEach(k=>expect([k,app.w.getComputedStyle(app.doc.documentElement).getPropertyValue(k)!==""]).toEqual([k,true])));
      await temas(app,t=>{[[TEXTO,4.5],[FORMA,3]].forEach(([l,min])=>l.forEach(([a,bs])=>bs.split(" ").forEach(b=>{
        const r=razon(token(app,a),token(app,b));if(r<min)mal.push(t+" · "+a+" sobre "+b+": "+red(r));})));});
      expect(mal).toEqual([]);});
    test("ningun texto de las pantallas baja de 4,5:1 (3:1 si es grande), en los dos temas",async app=>{
      const mal=new Set();
      await temas(app,async t=>{await pantallas(app,(n,raiz)=>{raiz.querySelectorAll("*").forEach(el=>{
        if(el.closest("svg,option,[disabled]")||!visible(app,el)||![...el.childNodes].some(x=>x.nodeType===3&&x.textContent.trim()))return;
        const s=app.w.getComputedStyle(el),px=parseFloat(s.fontSize),min=px>=24||(px>=18.66&&+s.fontWeight>=700)?3:4.5,
          r=Math.min(...fondos(app,el).map(b=>razon(sobre(rgba(s.color),b),b)));
        if(r<min)mal.add(t+" · "+n+" · "+(el.className||el.tagName)+" «"+el.textContent.trim().slice(0,24)+"»: "+red(r));});});});
      expect([...mal]).toEqual([]);});
    test("el interruptor se distingue de la tarjeta y su bola del carril, encendido y apagado",async app=>{
      const mal=[];tab(app,"settings");
      await temas(app,t=>{app.$$("#setBody .toggle").forEach(b=>{b.style.transition=b.firstElementChild.style.transition="none";
        const c=rgba(app.w.getComputedStyle(b).backgroundColor),bola=rgba(app.w.getComputedStyle(b.querySelector("i")).backgroundColor),
          r=[razon(c,fondos(app,b.parentElement)[0]),razon(bola,c)];if(Math.min(...r)<3)mal.push(t+" · "+(b.className)+": "+r.map(red).join(" y "));});});
      expect(app.$$("#setBody .toggle.on").length>0&&app.$$("#setBody .toggle:not(.on)").length>0).toBe(true);
      expect(mal).toEqual([]);});
    test("el borde de todo campo de escribir se ve: 3:1 contra lo que tiene detras",async app=>{
      const mal=new Set();
      await temas(app,async t=>{await pantallas(app,(n,raiz)=>{raiz.querySelectorAll("input:not([type=checkbox]):not([type=file]):not([type=range]),textarea,select").forEach(el=>{
        if(!visible(app,el))return;const s=app.w.getComputedStyle(el),som=/inset/.test(s.boxShadow)?rgba(s.boxShadow):null,
          c=parseFloat(s.borderTopWidth)>0?rgba(s.borderTopColor):som||rgba(s.borderTopColor),r=Math.min(...fondos(app,el.parentElement).map(b=>razon(sobre(c,b),b)));
        if(r<3)mal.add(t+" · "+n+" · "+(el.id||el.className||el.tagName)+": "+red(r));});});});
      expect([...mal]).toEqual([]);});
  });

  escenario("Accesibilidad · foco que se ve (HU-59)",F.dueno,()=>{
    const FOCO='button,a[href],input:not([type=file]),select,textarea,summary,[tabindex="0"]';
    test("todo lo que se enfoca con el teclado lleva un contorno de 3:1 que no se corta, en los dos temas",async app=>{
      const mal=new Set();let n0=0;
      await temas(app,async t=>{await pantallas(app,(n,raiz)=>{
        const barra=raiz.id==="nav";
        raiz.querySelectorAll(FOCO).forEach(el=>{if(el.disabled||!visible(app,el)||(!barra&&el.closest("[inert]")))return;
          el.focus({preventScroll:true});if(app.doc.activeElement!==el||!el.matches(":focus-visible"))return;n0++;
          const s=app.w.getComputedStyle(el),q=t+" · "+n+" · "+(el.className||el.id||el.tagName),an=parseFloat(s.outlineWidth)||0,des=parseFloat(s.outlineOffset)||0;
          if(s.outlineStyle!=="solid"||an<2){mal.add(q+": sin contorno");return;}
          const r=Math.min(...fondos(app,des<0?el:el.parentElement).map(b=>razon(rgba(s.outlineColor),b)));if(r<3)mal.add(q+": "+red(r));
          const c=el.getBoundingClientRect(),m=an+des-.5;
          for(let p=el.parentElement;p&&p!==app.doc.body;p=p.parentElement){const ps=app.w.getComputedStyle(p);
            if(ps.overflowX==="visible"&&ps.overflowY==="visible")continue;const k=p.getBoundingClientRect();
            if(c.left-m<k.left||c.right+m>k.right||(!/auto|scroll/.test(ps.overflowY)&&(c.top-m<k.top||c.bottom+m>k.bottom))){mal.add(q+": lo corta ."+p.className);break;}}});});});
      expect(n0).toBeGreaterThan(100);expect([...mal]).toEqual([]);});
  });

  escenario("Accesibilidad · mapa de 12 semanas (HU-59)",F.dueno,()=>{
    const mapa=(app,ts)=>{const d=app.doc.createElement("div");d.style.width="300px";d.innerHTML=app.w.heatmap(ts.map((t,i)=>({d:"2026-01-0"+(i+1),t:t})));return d;};
    test("cada clase de dia se distingue del hueco y de las otras sin mirar solo el tono",async app=>{
      tab(app,"progress");const caja=app.$("#progBody .chartcard"),m=mapa(app,["g","c","b","a",""]);caja.appendChild(m);
      try{await temas(app,t=>{const card=fondos(app,caja)[0],est=x=>app.w.getComputedStyle(m.querySelector(".h-"+x)),
          borde=s=>s.boxShadow==="none"?null:rgba(s.boxShadow),lleno=s=>rgba(s.backgroundColor);
        /* lleno, hueco con borde, mitad y mitad: tres formas */
        expect([t,razon(lleno(est("g")),card)>=3]).toEqual([t,true]);
        expect([t,!!borde(est("c"))&&razon(borde(est("c")),card)>=3,razon(borde(est("c"))||card,lleno(est("c")))>=3]).toEqual([t,true,true]);
        expect([t,/gradient/.test(est("b").backgroundImage),/gradient/.test(est("g").backgroundImage+est("c").backgroundImage)]).toEqual([t,true,false]);});}
      finally{m.remove();}});
    test("el lector oye el mapa en una frase con las cuentas, y la leyenda nombra las dos cosas el mismo dia solo si las hay",async app=>{
      tab(app,"progress");const h=app.$("#progBody .heat"),cel=app.w.heatCells(),con=cel.filter(c=>c.t&&c.t!=="a").length;
      expect(h.getAttribute("role")).toBe("img");expect(h.getAttribute("aria-label")).toContain("12 semanas");
      expect(h.getAttribute("aria-label").match(/\d+/g).map(Number)).toContain(con);
      const una=mapa(app,["b","g",""]).querySelector(".heat").getAttribute("aria-label");expect(una).toContain("2 días");
      expect(/fuerza y postura/.test(app.$("#progBody .heat").nextElementSibling.textContent)).toBe(cel.some(c=>c.t==="b"));});
  });

  /* ---- las hojas y el foco ---- */
  const HOJAS=["planov","swapov","finov","iaov"],hojaDe=app=>(app.$(".hoja.show")||{}).id||null,
    listo=app=>app.ev("sordoT=hojaT=-Infinity"),foco=app=>app.doc.activeElement,
    tecla=(app,k,o)=>foco(app).dispatchEvent(new app.w.KeyboardEvent("keydown",Object.assign({key:k,bubbles:true,cancelable:true},o))),
    cerrada=(app,id)=>app.hasta(()=>!app.$("#"+id).classList.contains("show"),3000,"que se cierre #"+id),
    dice=el=>el.id||el.className||el.tagName;
  /* toca un control como con el teclado: con el foco puesto en el */
  const pulsa=(app,el)=>{if(!el)throw new Error("no esta el control");el.focus({preventScroll:true});listo(app);el.click();listo(app);};
  const inerte=app=>({app:app.$(".app").inert,nav:app.$("#nav").inert,hojas:HOJAS.filter(i=>!app.$("#"+i).inert)});
  const recoge=app=>{HOJAS.forEach(i=>app.$("#"+i).classList.remove("show","sale"));app.w.fondoHojas();app.reiniciarMemoria();app.sembrar(F.dueno);tab(app,"home");};
  /* las aperturas de verdad: donde, y con que se abre */
  const ABRE={
    "la hoja del plan":[app=>tab(app,"home"),app=>app.$("#weekCard .day"),"planov"],
    "cambiar un ejercicio":[app=>app.w.openRoutine(K),app=>app.$$("#routine .ex .chip").find(c=>/Cambiar/.test(c.textContent)),"swapov"],
    "agregar un ejercicio":[app=>app.w.openRoutine(K),app=>app.$("#routine .addexbtn"),"swapov"],
    "finalizar":[app=>{app.w.openRoutine(K);app.w.toggleCheck(E,0);},app=>app.$('#routine [onclick="openFinish()"]'),"finov"],
    "registrar en el calendario":[app=>tab(app,"history"),app=>app.$('#histBody [onclick^="openCalLog"]'),"planov"],
    "lo que queda":[app=>{app.w.openRoutine(K);app.w.startRoutine(E);},app=>app.$("#guided .gcount"),"planov"],
    "la ficha":[app=>tab(app,"progress"),app=>app.$("#ejHechos .prrow"),"planov"]};

  escenario("Accesibilidad · las hojas se quedan el foco (HU-59)",F.dueno,()=>{
    Object.keys(ABRE).forEach(q=>test(q+": el foco entra en el título, lo de debajo no se alcanza y al cerrar vuelve a donde estaba",async app=>{
      const [va,con,id]=ABRE[q];
      try{for(const cierra of ["Escape","la X"]){
        app.reiniciarMemoria();app.sembrar(F.dueno);va(app);await app.espera(30);
        const b=con(app),k=b.getAttribute("onclick");pulsa(app,b);await app.espera(30);listo(app);
        expect(hojaDe(app)).toBe(id);const h=app.$("#"+id);
        expect(foco(app)===h.querySelector(".ovhead .t")).toBe(true);
        expect(inerte(app)).toEqual({app:true,nav:true,hojas:[id]});
        if(cierra==="Escape")tecla(app,"Escape");else h.querySelector(".ovhead .x").click();
        await cerrada(app,id);await app.espera(60);
        expect(inerte(app)).toEqual({app:false,nav:false,hojas:[]});
        expect([cierra,foco(app).getAttribute("onclick"),visible(app,foco(app))]).toEqual([cierra,k,true]);listo(app);}}
      finally{recoge(app);}}));
    test("Escape cierra una sola hoja, la de encima, también si se repite; y sin hojas no hace nada",async app=>{
      const H=app.w.history,atras=H.back;let n=0;
      try{app.w.openRoutine(K);pulsa(app,app.$("#routine .addexbtn"));await app.espera(30);
        const f=app.$('#swapBody [onclick*="openFicha"]');pulsa(app,f);await app.espera(30);listo(app);
        expect([hojaDe(app),inerte(app).hojas]).toEqual(["planov",["planov"]]);
        H.back=function(){n++;return atras.apply(H,arguments);};
        tecla(app,"Escape");tecla(app,"Escape");tecla(app,"Escape",{repeat:true});await cerrada(app,"planov");await app.espera(60);
        expect([n,hojaDe(app),inerte(app).hojas]).toEqual([1,"swapov",["swapov"]]);expect(foco(app)===f).toBe(true);
        listo(app);tecla(app,"Escape");await cerrada(app,"swapov");await app.espera(60);
        expect([n,app.activa()]).toEqual([2,"routine"]);
        listo(app);tecla(app,"Escape");await app.espera(80);expect([n,app.activa()]).toEqual([2,"routine"]);}
      finally{H.back=atras;recoge(app);}});
    test("«Volver a la de siempre» no manda el foco al principio de la página ni la mueve",async app=>{
      try{expect(app.w.adaptaHoy(K,{a:"series",id:E,series:2})).toBe(true);app.w.openRoutine(K);
        const y=app.w.scrollY;pulsa(app,app.$("#routine .adaptada button"));await app.espera(30);
        expect([!!app.$("#routine .adaptada"),app.$("#routine").contains(foco(app)),app.w.scrollY]).toEqual([false,true,y]);}
      finally{app.w.toastFuera();recoge(app);}});
    test("lo que se repinta dentro de una hoja no manda el foco al principio de la página",async app=>{
      const mal=[];
      try{app.w.openRoutine(K);pulsa(app,app.$$("#routine .ex .chip").find(c=>/Cambiar/.test(c.textContent)));await app.espera(30);
        const o=app.$('#swapBody [onclick*="pideCambio"]');pulsa(app,o);await app.espera(30);
        if(!app.$("#swapov").contains(foco(app)))mal.push("hoy o siempre: "+dice(foco(app)));
        app.w.closeSwap();await cerrada(app,"swapov");tab(app,"history");
        pulsa(app,app.$('#histBody [onclick^="openActLog"]'));await app.espera(30);
        const ks=app.$$("#planBody button").map(b=>b.getAttribute("onclick")).filter(k=>/actElige/.test(k||"")).slice(0,6);expect(ks.length>1).toBe(true);
        for(const k of ks){pulsa(app,app.$$("#planBody button").find(x=>x.getAttribute("onclick")===k));await app.espera(30);
          if(foco(app).getAttribute("onclick")!==k)mal.push(k+": "+dice(foco(app)));}
        app.w.closePlan();await cerrada(app,"planov");expect(mal).toEqual([]);}
      finally{recoge(app);}});
  });

  escenario("Accesibilidad · pantallas con título y encabezados (HU-59)",F.dueno,()=>{
    test("cada pestaña pone su título en la ventana y lleva el foco a su encabezado",async app=>{
      for(const [v,n] of [["history","Calendario"],["progress","Progreso"],["settings","Ajustes"],["home",""]]){
        const t=app.$('#nav .tab[data-v="'+v+'"]');t.focus();listo(app);t.click();await app.espera(30);
        expect([v,app.doc.title]).toEqual([v,(n?n+" · ":"")+"Mi Rutina"]);
        const f=foco(app);expect([v,f.tagName,app.$("#"+v).contains(f),f.textContent.trim()]).toEqual([v,"H1",true,n||"Mi Rutina"]);
        expect(app.w.scrollY).toBe(0);
        /* la misma pestaña otra vez no se lleva el foco */
        t.focus();t.click();await app.espera(30);expect(foco(app)===t).toBe(true);}});
    test("la rutina, el guiado y el final también: el foco nunca se queda en una pantalla que ya no se ve",async app=>{
      const ok=(q,t)=>{const f=foco(app);expect([q,app.$(".view.active").contains(f),visible(app,f)]).toEqual([q,true,true]);if(t)expect(app.doc.title).toContain(t);};
      try{tab(app,"home");pulsa(app,app.$("#routines .rcard"));await app.espera(30);ok("rutina",app.$("#routine h1").textContent);
        expect(foco(app)===app.$("#routine h1")).toBe(true);
        app.w.startRoutine();await app.espera(30);ok("guiado");expect(foco(app).tagName).toBe("H1");
        app.w.finish();await app.espera(30);tab(app,"home");await app.espera(30);ok("inicio","Mi Rutina");}
      finally{recoge(app);}});
    test("en cada pantalla y cada hoja hay un encabezado y las secciones lo son; los iconos de la barra no se leen",async app=>{
      const mal=[];
      await pantallas(app,(n,raiz)=>{if(raiz.id==="nav"){raiz.querySelectorAll("svg").forEach(s=>{if(s.getAttribute("aria-hidden")!=="true")mal.push("icono de la barra");});return;}
        const hs=[...raiz.querySelectorAll("h1,h2,h3")].filter(h=>visible(app,h)),uno=hs.filter(h=>h.tagName==="H1").length;
        if(!hs.length||uno>1)mal.push(n+": "+uno+" h1 y "+hs.length+" en total");
        raiz.querySelectorAll(".grouptitle,.blockt,.wkhead .t,.ovhead .t").forEach(x=>{if(!x.matches("h1,h2,h3")&&!x.querySelector("h2,h3"))mal.push(n+": «"+x.textContent.trim().slice(0,30)+"» no es un encabezado");});});
      expect(mal).toEqual([]);});
  });

  /* ---- lo que se dice en voz alta (#dice) ---- */
  escenario("Accesibilidad · temporizadores y avisos que se oyen (HU-59)",F.dueno,()=>{
    const voz=app=>app.texto("#dice"),reloj=(app,v,ms)=>app.ev(v+"=Date.now()+"+ms+";tickFn()");
    test("el descanso no se lee segundo a segundo: se anuncia al empezar, a los 10 s y al acabar, con lo que sigue",async app=>{
      try{app.w.openRoutine(K);app.w.startRoutine(E);app.w.renderRest(90);
        expect(app.$("#guided .ring").querySelectorAll("[aria-live],[role=status],[role=timer]").length).toBe(0);
        expect(app.$("#guided").closest("[aria-live]")).toBe(null);
        expect(voz(app)).toContain("Descanso de 90 segundos");expect(voz(app)).toContain("Serie 2 de");
        const v0=voz(app);reloj(app,"restEnds",60000);reloj(app,"restEnds",11500);expect(voz(app)).toBe(v0);
        reloj(app,"restEnds",9900);expect(voz(app)).toBe("Quedan 10 segundos");
        reloj(app,"restEnds",4000);expect(voz(app)).toBe("Quedan 10 segundos");
        reloj(app,"restEnds",-10);const nom=app.texto("#guided .exname");
        expect(voz(app)).toContain("Descanso terminado");expect(voz(app)).toContain("Serie 2 de");expect(voz(app)).toContain(nom);
        /* uno corto no avisa a los 10: se pisaria con el del principio */
        app.w.renderRest(12);reloj(app,"restEnds",9000);expect(voz(app)).toContain("Descanso de 12 segundos");
        /* saltado: ya se sabe que acabo, pero no que serie toca */
        app.w.skipRest();expect(voz(app)).toContain("Serie 3 de");
        /* salir no deja nada escrito */
        app.w.clearTimer();expect(voz(app)).toBe("");}
      finally{recoge(app);}});
    test("un sostén se anuncia al empezar y al acabar, y su botón no se lleva el foco",async app=>{
      try{/* la primera rutina con un sosten de dos lados y algo detras */
        const r=Object.keys(app.ev("ROUTINES")).find(k=>{app.w.openRoutine(k);app.w.startRoutine();return app.ev("stepi=steps.findIndex((x,i)=>x.side==='izq'&&!!steps[i+2])")>=0;});
        expect(!!r).toBe(true);app.w.renderStep();
        expect(app.$("#guided .ring").querySelectorAll("[aria-live],[role=status],[role=timer]").length).toBe(0);
        const seg=app.ev("steps[stepi].seconds");pulsa(app,app.$("#startT"));await app.espera(30);
        expect(voz(app)).toContain("Cuenta en marcha: "+seg+" segundos");
        const f=foco(app);expect([app.$("#guided").contains(f),visible(app,f)]).toEqual([true,true]);
        reloj(app,"tEnds",-10);expect(voz(app)).toBe("Cambia de lado");
        reloj(app,"tEnds",-10);expect(voz(app)).toMatch(/Descanso de \d+ segundos|Serie \d+ de/);
        /* una cuenta larga se dice en minutos */
        app.ev("stepi=steps.findIndex(x=>x.kind==='timer');steps[stepi].seconds=300");app.w.renderStep();app.w.startTimer();
        expect(voz(app)).toContain("5 minutos");}
      finally{recoge(app);}});
    test("al corregir una serie o escribir una cifra, el foco vuelve a esa serie o a esa cifra",async app=>{
      try{app.w.openRoutine(K);app.w.startRoutine(E);app.w.apuntaSerie(E,20,8,null,0);app.w.apuntaSerie(E,22.5,8,null,1);app.w.renderStep();
        const v=()=>app.$$("#guided .setline .v")[1];pulsa(app,v());expect(foco(app).id).toBe("se_w");
        tecla(app,"Enter");await app.espera(30);expect(foco(app)===v()).toBe(true);
        for(const id of ["lw","lr"]){pulsa(app,app.$("#"+id));expect(foco(app).id).toBe("numin");
          tecla(app,"Enter");await app.espera(30);expect(foco(app).id).toBe(id);}}
      finally{recoge(app);}});
    test("un aviso se queda lo que cuesta leerlo: 4 s o más, y más cuanto más largo",async app=>{
      const t=app.$("#toast"),T=app.w.setTimeout,ms=[];
      try{app.w.setTimeout=function(f,n){ms.push(n);return T.apply(app.w,arguments);};
        const dura=x=>{ms.length=0;app.w.toast(x);return Math.max(...ms);};
        const corto=dura("Listo"),largo=dura("<b>Una</b> "+"palabra ".repeat(20)),mas=dura("palabra ".repeat(30));
        expect(corto>=4000).toBe(true);expect(largo>corto&&mas>largo).toBe(true);
        /* el codigo del icono no es texto: no alarga */
        expect(dura(app.ev('ic("check","sm")')+" Listo")).toBe(corto);}
      finally{app.w.setTimeout=T;app.w.toastFuera();t.classList.remove("show");}});
  });
})();
