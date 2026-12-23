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
      app.abreMas();await ve("«Más» de la serie","#masov");await app.cierraMas();
      app.w.logSet();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");await ve("Descanso");
      app.w.skipRest();app.calma();await ve("Guiado, con una serie hecha");
      app.$("#guided .setline .v").click();await ve("Guiado, corrigiendo una serie");app.w.renderStep();
      app.w.openFinish();await ve("Hoja de finalizar","#finov");cierra("finov");
      app.w.finish();await ve("Fin de la rutina");
      tab(app,"history");app.w.calPick(app.w.today());app.$$("#histBody .hitem").slice(0,1).forEach(h=>h.click());await ve("Calendario");
      tab(app,"progress");for(const v of ["resumen","cuerpo","ejercicios"]){app.progreso(v);await ve("Progreso, "+v);}
      const f=app.$("#ejHechos .prrow");if(f){app.w.openFicha(f);await ve("Ficha de un ejercicio","#planov");cierra("planov");}
      for(const t of app.ajustes()){app.ajuste(t);await ve("Ajustes · "+t);}app.ajuste();await ve("Ajustes");
    }finally{["planov","swapov","finov","iaov","masov"].forEach(i=>app.$("#"+i).classList.remove("show","sale"));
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
    test("tampoco las letras de dentro de un dibujo: los ejes de las curvas, tambien sobre la tarjeta oscura",async app=>{
      const mal=new Set();let vistos=0,oscura=0;
      await temas(app,async t=>{await pantallas(app,(n,raiz)=>{raiz.querySelectorAll("svg text").forEach(el=>{
        if(!visible(app,el))return;vistos++;if(el.closest(".heroP"))oscura++;
        const c=rgba(app.w.getComputedStyle(el).fill),r=Math.min(...fondos(app,el).map(b=>razon(sobre(c,b),b)));
        if(r<4.5)mal.add(t+" · "+n+" «"+el.textContent.trim().slice(0,24)+"»: "+red(r));});});});
      expect([vistos>0,oscura>0]).toEqual([true,true]);expect([...mal]).toEqual([]);});
    test("el interruptor se distingue de la tarjeta y su bola del carril, encendido y apagado",async app=>{
      const mal=[];let si=0,no=0;for(const a of [null,"grupos"]){app.ajuste(a);if(a)app.$("#setGrupos .toggle").click();
      await temas(app,t=>{app.$$("#setBody .toggle").forEach(b=>{b.style.transition=b.firstElementChild.style.transition="none";
        const c=rgba(app.w.getComputedStyle(b).backgroundColor),bola=rgba(app.w.getComputedStyle(b.querySelector("i")).backgroundColor),
          r=[razon(c,fondos(app,b.parentElement)[0]),razon(bola,c)];if(Math.min(...r)<3)mal.push(t+" · "+(b.className)+": "+r.map(red).join(" y "));});});
      si+=app.$$("#setBody .toggle.on").length;no+=app.$$("#setBody .toggle:not(.on)").length;if(a)app.$("#setGrupos .toggle").click();}
      expect(si>0&&no>0).toBe(true);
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
  const HOJAS=["planov","swapov","finov","iaov","masov"],hojaDe=app=>(app.$(".hoja.show")||{}).id||null,
    listo=app=>{app.calma();app.ev("hojaT=-Infinity");},foco=app=>app.doc.activeElement,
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
    "«Más» de la serie":[app=>{app.w.openRoutine(K);app.w.startRoutine(E);},app=>app.$("#masBtn"),"masov"],
    "cómo se hace, desde la figura":[app=>{app.w.openRoutine(K);app.w.startRoutine(E);},app=>app.$("#guided .gvl"),"masov"],
    "la ficha":[app=>{tab(app,"progress");app.progreso("ejercicios");},app=>app.$("#ejHechos .prrow"),"planov"]};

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
    /* los pasos a la vista, en el guiado, abren «Cómo se hace» al tocarlos y no cogen el foco. Leyendola se suelta el
       del titulo, y con el atras del telefono no quedaba nadie con el (HU-109) */
    test("abierta desde algo que no coge el foco y cerrada con el atrás, no se queda al principio de la página",async app=>{
      try{app.w.openRoutine(K);app.w.startRoutine(E);await app.espera(30);foco(app).blur();listo(app);app.$("#guided .gver").click();await app.espera(30);
        expect(hojaDe(app)).toBe("masov");foco(app).blur();expect(foco(app)===app.doc.body).toBe(true);
        app.w.history.back();await cerrada(app,"masov");await app.espera(60);expect([app.$("#guided").contains(foco(app)),visible(app,foco(app))]).toEqual([true,true]);}
      finally{recoge(app);}});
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
        const o=app.$$("#swapBody button").find(b=>/^Siempre en/.test(b.textContent));pulsa(app,o);await app.espera(30);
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
    test("llevar el foco al título no cambia lo pintado: enfocado o recién pintado, el encabezado es el mismo",app=>{
      const mal=[],mira=(n,q,pinta)=>{pinta();const h=app.$(q),antes=h.outerHTML;app.w.enfocaTitulo(h.parentElement);
        if(foco(app)!==h||h.outerHTML!==antes)mal.push(n+": "+antes+" -> "+h.outerHTML);};
      try{mira("rutina","#routine h1",()=>app.w.openRoutine(K));
        mira("guiado","#guided h1",()=>app.w.startRoutine(E));mira("descanso","#guided h1",()=>app.w.renderRest(90));}
      finally{recoge(app);}
      expect(mal).toEqual([]);});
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
    test("registrar una serie e iniciar un tiempo con el foco en su botón no lo pierden: ni al confirmar, ni en el descanso, ni con la cuenta en marcha",async app=>{
      const va=()=>{const f=foco(app);return [f!==app.doc.body&&app.$("#guided").contains(f),visible(app,f)];};
      try{app.w.openRoutine(K);app.w.startRoutine(E);app.calma();
        const b=app.$("#guided .gbtn.go");pulsa(app,b);await app.espera(40);
        expect(foco(app)===b).toBe(true);expect(b.disabled).toBe(false);expect(b.getAttribute("aria-disabled")).toBe("true");
        /* y otro Intro mientras confirma no anota otra */
        b.click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");await app.espera(40);expect(va()).toEqual([true,true]);
        expect(app.ev("sessionLog["+JSON.stringify(E)+"].length")).toBe(1);
        app.w.skipRest();await app.espera(40);expect(va()).toEqual([true,true]);
        app.w.startRoutine("caminadora");app.calma();pulsa(app,app.$("#startT"));await app.espera(40);
        expect(app.ev("!!tId")).toBe(true);expect(va()).toEqual([true,true]);}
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

  /* ---- nombres: lo que se lee dice lo mismo que lo que se ve ---- */
  /* la lista entera de lo que falla, y no los 400 primeros caracteres */
  const nada=mal=>{if([...mal].length)throw new Error([...mal].length+" fallos: "+[...mal].join(" | "));};
  /* el nombre de un control, sin contar el placeholder: se borra al escribir */
  function nombre(app,el){const l=el.getAttribute("aria-label"),por=el.getAttribute("aria-labelledby");
    if(l&&l.trim())return l.trim();if(por)return por.split(" ").map(i=>app.texto("#"+i)).join(" ").trim();
    if(el.labels&&el.labels.length)return [...el.labels].map(x=>x.textContent).join(" ").trim();
    return el.matches("input,select,textarea,iframe")?(el.title||"").trim():el.textContent.trim();}
  escenario("Accesibilidad · nombres que no tapan el dato (HU-59)",F.dueno,()=>{
    const cifras=t=>(String(t).match(/\d+(?:[.,]\d+)?/g)||[]).map(x=>x.replace(".",","));
    test("todo control y campo tiene nombre, y ninguna etiqueta tapa una cifra que se ve",async app=>{
      const mal=new Set();
      await pantallas(app,(n,raiz)=>{raiz.querySelectorAll("button,a[href],input:not([type=file]),select,textarea,iframe,summary,[role=button],[role=img],[role=progressbar]").forEach(el=>{
          if(!visible(app,el)&&el.tagName!=="IFRAME")return;const q=n+" · "+(el.id||el.className.baseVal||el.className||el.tagName);
          if(!nombre(app,el))mal.add(q+": sin nombre");});
        raiz.querySelectorAll("[aria-label]").forEach(el=>{if(!visible(app,el)||el.closest("svg"))return;const l=el.getAttribute("aria-label"),q=n+" · "+(el.id||el.className)+" «"+l+"»";
          /* en un div o un span sin papel, la etiqueta no la lee nadie */
          if(/^(DIV|SPAN|B|P|I)$/.test(el.tagName)&&!el.getAttribute("role")){mal.add(q+": sin papel");return;}
          /* solo estos papeles cambian lo de dentro por la etiqueta; un grupo no */
          if(!el.matches("button,a,[role=button],[role=img],[role=checkbox],[role=switch]"))return;
          const faltan=cifras(el.textContent).filter(x=>cifras(l).indexOf(x)<0);if(faltan.length)mal.add(q+": no dice "+faltan.join(", "));});});
      nada(mal);});
    test("los campos que se abren también: corregir una serie, escribir el peso, registrar una actividad y corregir otro día",async app=>{
      const mal=[],mira=(q,raiz)=>{const l=[...raiz.querySelectorAll("input:not([type=file]),select,textarea,button")].filter(x=>visible(app,x));expect([q,l.length>0]).toEqual([q,true]);
        l.forEach(x=>{if(!nombre(app,x))mal.push(q+": "+(x.id||x.className));});};
      try{app.w.openRoutine(K);app.w.startRoutine(E);app.w.apuntaSerie(E,20,8,null,0);app.w.renderStep();
        app.$("#guided .setline .v").click();mira("corregir una serie",app.$("#guided .setline"));app.w.renderStep();
        for(const id of ["lw","lr"]){app.$("#"+id).click();mira("escribir #"+id,app.$("#guided .logrow"));app.w.renderStep();}
        tab(app,"history");app.w.openActLog();mira("actividad",app.$("#planov"));app.w.cierraHoja("planov");app.quieto();
        const id=Object.keys(app.leer("rp_logs"))[0];app.w.openSetEdit(id,0);mira("corregir otro día",app.$("#planov"));app.w.cierraHoja("planov");app.quieto();
        nada(mal);}
      finally{recoge(app);}});
    test("el peso y las repeticiones se leen con su valor, y cambiarlos con − y + se oye",async app=>{
      try{app.w.openRoutine(K);app.w.startRoutine(E);const l=id=>app.$("#"+id).getAttribute("aria-label"),pon=(id,q)=>app.$$("#guided .stepper .sq").find(b=>b.getAttribute("aria-label")===q).click(),
          cifra=id=>app.texto("#"+id);
        const ok=()=>{expect(l("lw")).toContain(cifra("lw")+" kg");expect(l("lr")).toContain(cifra("lr"));};ok();
        const w=cifra("lw"),r=cifra("lr");pon("lw","Subir peso");expect(cifra("lw")===w).toBe(false);ok();expect(app.texto("#dice")).toContain(cifra("lw")+" kg");
        pon("lr","Más reps");expect(cifra("lr")===r).toBe(false);ok();expect(app.texto("#dice")).toContain(cifra("lr")+" rep");
        app.$("#lw").click();app.$("#numin").value="37.5";tecla(app,"Enter");expect(cifra("lw")).toBe("37,5");ok();
        const p=app.$("#guided .previo");if(p){p.click();ok();}}
      finally{recoge(app);}});
    test("la semana dice qué toca cada día y cuál es hoy; el calendario, la fecha y lo que hubo; el tema, cuál está puesto",async app=>{
      try{tab(app,"home");const d=app.$$("#weekCard .day"),D=app.ev("DOWLONG"),p=app.w.planDias([0,1,2,3,4,5,6].map(i=>app.w.dOffset(app.w.todayDow()-i)));
        d.forEach((x,i)=>{const l=x.getAttribute("aria-label").toLowerCase(),v=p[i];expect(l).toContain(D[i]);
          expect(l).toContain(v==="rest"?"descanso":v?app.w.planShort(v).toLowerCase():"sin asignar");});
        expect(d.map(x=>x.getAttribute("aria-current"))).toEqual(d.map((x,i)=>i===app.w.todayDow()?"date":null));
        tab(app,"history");app.w.calPick(app.w.today());const cel=app.$$("#histBody .calcell:not(.empty)");
        expect(cel.filter(c=>c.getAttribute("aria-current")==="date").map(c=>c.className.indexOf("istoday")>=0)).toEqual([true]);
        expect(cel.filter(c=>c.getAttribute("aria-pressed")==="true").map(c=>c.className.indexOf("sel")>=0)).toEqual([true]);
        cel.forEach(c=>{const l=c.getAttribute("aria-label");expect([l,/\d+ de [a-z]+/.test(l),/entreno|actividad/.test(l)]).toEqual([l,true,c.classList.contains("has")]);});
        app.ajuste();const T=()=>app.$$("#themeSeg button").map(b=>[b.dataset.th,b.getAttribute("aria-pressed")]);
        for(const t of ["dark","auto"]){app.$('#themeSeg [data-th="'+t+'"]').click();expect(T().filter(x=>x[1]==="true").map(x=>x[0])).toEqual([t]);}}
      finally{recoge(app);}});
    test("lo que se despliega dice si está abierto, y una sesión del calendario se lee entera",async app=>{
      const S=app.leer("rp_history")[0],k=app.w.ds(new Date(S.iso));tab(app,"history");
      app.w.calPick(k);const h=()=>app.$("#calDay .hitem");
      expect(nombre(app,h())).toContain(app.$("#calDay .hitem .nm").textContent.trim());
      expect(h().getAttribute("aria-expanded")).toBe("false");h().click();expect(h().getAttribute("aria-expanded")).toBe("true");h().click();expect(h().getAttribute("aria-expanded")).toBe("false");
      tab(app,"home");});
    test("una curva se lee con su primer valor, el último, el más alto y sus fechas; el anillo de la rutina, con sus dos cifras",async app=>{
      const c=(l,u,o)=>{const d=app.doc.createElement("div");d.innerHTML=app.w.chart(l,u,o);return d.querySelector("svg").getAttribute("aria-label");};
      const a=c([{date:"2026-01-03",v:20},{date:"2026-01-10",v:27.5},{date:"2026-02-05",v:25}],"kg",{fmt:app.ev("fmtC")});
      ["20 kg","25 kg","27,5 kg","3/1","5/2"].forEach(x=>expect(a).toContain(x));
      expect(c([4,6],"cm")).toMatch(/4 cm.*6 cm/);expect(c([5],"kg")).toContain("5 kg");expect(c([3,5],"",{goal:10})).toContain("10");
      expect(c([1,2],"kg")).not.toMatch(/undefined|NaN|null/);
      try{app.w.openRoutine(K);const r=app.$("#routProg"),n=()=>app.texto("#routProg").split("/");
        expect(r.getAttribute("role")).toBe("img");expect(r.getAttribute("aria-label")).toContain(n()[0]+" de "+n()[1]);
        app.w.toggleCheck(E,0);expect(n()[0]).toBe("1");expect(r.getAttribute("aria-label")).toContain("1 de "+n()[1]);expect(app.texto("#dice")).toContain("1 de "+n()[1]);}
      finally{recoge(app);}});
  });

  escenario("Accesibilidad · tamaño de toque y controles anidados (HU-59)",F.dueno,()=>{
    test("ningún control lleva otro dentro: el lector puede llegar a todos",async app=>{
      const mal=new Set(),C="button,a[href],input,select,textarea,summary,[role=button]";
      await pantallas(app,(n,raiz)=>{raiz.querySelectorAll(C).forEach(el=>{const d=el.querySelector(C+',[tabindex="0"]');
        if(d&&visible(app,d))mal.add(n+" · "+(el.className||el.id||el.tagName)+" lleva dentro "+(d.className||d.id||d.tagName));});});
      nada(mal);});
    test("la fila de un ejercicio se empieza tocando en cualquier sitio, y su nombre es el botón",async app=>{
      try{app.w.openRoutine(K);const f=()=>app.$('#routine .ex[data-ex="'+E+'"]')||app.$$("#routine .ex").find(x=>x.innerHTML.indexOf("startRoutine('"+E+"')")>=0),b=f().querySelector(".nm");
        expect([b.getAttribute("role")||b.tagName,b.tabIndex]).toEqual(["button",0]);
        pulsa(app,b);expect([app.activa(),app.ev("steps[stepi].id")]).toEqual(["guided",E]);
        app.w.openRoutine(K);listo(app);const m=f().querySelector(".meta");m.click();expect([app.activa(),app.ev("steps[stepi].id")]).toEqual(["guided",E]);}
      finally{recoge(app);}});
    test("todo lo que se toca mide 44 px o los gana con su zona, sin pisar la del de al lado",async app=>{
      const mal=new Set(),C='button,a[href],input:not([type=file]):not([type=checkbox]),select,textarea,summary,[role=button]';
      /* el sitio de toque: la caja de lo que atiende el toque y, si la tiene, la
         zona que añade :after */
      const zona=el=>{const c=(el.closest("[onclick]")||el).getBoundingClientRect(),s=app.w.getComputedStyle(el,":after");let w=c.width,h=c.height;
        if(s.content!=="none"&&s.position==="absolute"){w=Math.max(w,parseFloat(s.width)||0);h=Math.max(h,parseFloat(s.height)||0);}return [w,h];};
      await pantallas(app,(n,raiz)=>{raiz.querySelectorAll(C).forEach(el=>{if(!visible(app,el)||el.disabled)return;
        const [w,h]=zona(el);if(w<43.5||h<43.5)mal.add(n+" · "+(el.className||el.id||el.tagName)+": "+Math.round(w)+"×"+Math.round(h));});});
      nada(mal);});
    test("la zona de 44 px es suya: arriba y abajo de cada control pequeño contesta él, no el vecino",async app=>{
      const mal=new Set(),y0=app.w.scrollY,C=".rirb,.ddfix,.ytlink,.stepper .row b,.setline .v,.chip[role],.exnote,.last.tap,.mdel,.minibtn";
      const mira=(n,raiz)=>raiz.querySelectorAll(C).forEach(el=>{if(!visible(app,el)||el.closest(".fh")||!nombre(app,el))return;
        const suyo=x=>x.closest("[onclick],a[href]");el.scrollIntoView({block:"center",behavior:"instant"});const c=el.getBoundingClientRect(),x=c.left+c.width/2,y=c.top+c.height/2;
        [-20,20].forEach(d=>{const q=app.doc.elementFromPoint(x,y+d);if(!q||suyo(q)!==suyo(el))mal.add(n+" · "+el.className+" «"+nombre(app,el).slice(0,40)+"» a "+d+": "+(q?q.id||q.className||q.tagName:"nada"));});});
      await pantallas(app,mira);
      /* lo que pantallas() no abre: los pesajes, el video y su enlace en la ficha */
      try{tab(app,"progress");app.progreso("cuerpo");const b=app.$(".bwlist");b.open=true;mira("Pesajes",app.$(".view.active"));
        /* y los plegados de cada vista, abiertos (HU-81) */
        ["resumen","ejercicios","cuerpo"].forEach(v=>{app.progreso(v).querySelectorAll("details").forEach(d=>{d.open=true;});mira("Progreso abierto, "+v,app.$(".view.active"));});
        const v=Object.keys(app.ev("EX")).find(i=>app.w.vidInfo(i)),e=app.doc.createElement("div");e.dataset.ex=v;app.w.openFicha(e,K);app.quieto();
        expect(!!app.$("#planBody .ytlink")).toBe(true);mira("Ficha con video",app.$("#planov"));app.w.cierraHoja("planov");app.quieto();}
      finally{app.w.scrollTo(0,y0);recoge(app);}
      nada(mal);});
  });
})();
