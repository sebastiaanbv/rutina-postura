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
})();
