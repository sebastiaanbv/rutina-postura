/* El mono (HU-109): toca lo que se ve, en un orden al azar pero siempre el mismo, y mira
   tras cada toque si algo se rompio. «Editar rutina» dejo la pantalla en blanco en tres
   rutinas durante varias versiones y ninguna prueba lo vio, porque todas van por caminos
   conocidos. Esta no sabe que hace cada boton: solo lo que nunca puede pasar.
   Cada pantalla se agota (una vez cada cosa distinta que ofrece) antes de pasar a la
   siguiente, y las de una rutina, en cada rutina: las de fabrica se reparten entre las tres
   personas. El dia es siempre el mismo: el recorrido de hoy es el de marzo, y un fallo se
   repite tal cual */
(function(){
  const F=Fixtures,AHORA="2026-10-14T12:00:00Z";
  const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const texto=el=>String(el?el.innerText:"").replace(/\s+/g," ").trim();
  const TOCA='button,a[href],summary,[onclick],[role=button],[role=checkbox],[role=switch],[role=tab],input[type=text],input[type=search],textarea';
  /* lo que se sale de la app o la vuelve a cargar */
  const FUERA=/forceUpdate|location\.|\.click\(\)|share|comparte/i;
  const ROTO=/\b(undefined|NaN|null|Infinity)\b|\[object/;
  const hoja=app=>app.$(".hoja.show"),
    donde=app=>{const h=hoja(app);return h?h.id:app.$("#bienvenida").classList.contains("show")?"bienvenida":app.activa();},
    capa=app=>{const h=hoja(app);return h||(donde(app)==="bienvenida"?app.$("#bienvenida"):app.$(".view.active"));},
    hace=el=>el.getAttribute("onclick")||el.id||el.getAttribute("onkeydown")||String(el.className)||el.tagName,
    /* dos filas que hacen lo mismo con otro ejercicio son la misma cosa; en una rutina o su editor, cada rutina es otra */
    sitio=app=>{const d=donde(app);return (/^(routine|editor)$/.test(d)?d+" "+app.ev("curRoutine"):d)+" | ";},
    clave=(s,el)=>s+hace(el).replace(/\([^)]*\)/g,"()")+" | "+(el.dataset.t||""),
    /* checkVisibility y no el tamaño: lo plegado (hidden=until-found) lo tiene, y no se puede tocar */
    sale=app=>Array.from(capa(app).querySelectorAll(TOCA)).filter(e=>e.checkVisibility()&&!e.disabled&&!(e.tagName==="A"&&e.target==="_blank")&&!FUERA.test(hace(e)));

  /* lo que nunca puede pasar. a: como estaba antes del toque; mirar: ese toque no guarda nada */
  function mal(app,a,mirar){const l=[],h=hoja(app),c=capa(app),t=texto(c),d=app.doc.documentElement;
    if(window.__erroresApp.length>a.errores)l.push(window.__erroresApp[a.errores].msg.split("\n")[0]);
    if(app.$$(".view.active").length!==1||texto(h?h.querySelector(".ovcard"):c).length<20)l.push("en blanco: «"+t+"»");
    const r=ROTO.exec(t+" "+app.texto("#toast")+" "+Array.from(c.querySelectorAll("[aria-label]")).map(e=>e.getAttribute("aria-label")).join(" "));if(r)l.push("se lee «"+r[0]+"»");
    if(d.scrollWidth>d.clientWidth+1)l.push("se sale de ancho: "+d.scrollWidth);
    if(!h&&donde(app)!=="bienvenida"&&app.$(".app").inert)l.push("la app no recibe toques");
    if(a.hoja&&!h&&app.doc.activeElement===app.doc.body)l.push("al cerrar "+a.hoja+" el foco se pierde");
    if(mirar){const f=app.foto(),k=Object.keys(Object.assign({},f,a.foto)).filter(k=>f[k]!==a.foto[k]&&k!=="rp_weekgoal"&&k!=="rp_schema"&&!(k==="rp_prefs"&&a.vista));if(k.length)l.push("solo mirar cambia "+k.map(k=>k+": "+String(a.foto[k]).slice(0,160)+" → "+String(f[k]).slice(0,160)));}
    return l;}
  /* el historial, en memoria: Chrome deja de atender pushState y back() cuando pasan de unos 200
     en 10 s, y aqui van mas deprisa que cualquier dedo. Se porta como el de verdad: el aviso llega
     despues, y atras del todo no pasa nada */
  function historial(app){const w=app.w,H=w.history,l=[H.state];let i=0,van=0;
    const copia=s=>s==null?null:JSON.parse(JSON.stringify(s)),
      ve=n=>{van++;w.setTimeout(()=>{van--;if(!n||!(i+n in l))return;i+=n;w.dispatchEvent(new w.PopStateEvent("popstate",{state:copia(l[i])}));},0);};
    const yo={state:{get:()=>l[i]},length:{get:()=>l.length},pushState:{value:s=>{l.length=++i;l.push(copia(s));}},replaceState:{value:s=>{l[i]=copia(s);}},
      back:{value:()=>ve(-1)},forward:{value:()=>ve(1)},go:{value:ve}};
    Object.keys(yo).forEach(k=>Object.defineProperty(H,k,Object.assign({configurable:true},yo[k])));
    return {asienta:async()=>{do await app.espera(2);while(van||app.ev("focoT"));},
      suelta:()=>{const s=l[i];Object.keys(yo).forEach(k=>{delete H[k];});H.replaceState(s,"");}};}
  const suelta=app=>{app.calma();app.ev("hojaT=-Infinity;typeof entToque==='undefined'||(entToque=-Infinity)");};

  /* desde lo que abre va(), toca lo que aun no se toco. Sin nada nuevo a la vista, cierra la hoja o vuelve
     al principio, hasta que recien abierta ya no ofrezca nada, o tope toques */
  async function recorre(app,r,vistas,va,tope,asienta){let n=0,hondo=0,camino=[];
    const mira=(a,mirar)=>{const l=mal(app,a,mirar);if(l.length)throw new Error(l.join("; ")+"\n          toques: "+camino.join(" > "));},
      antes=()=>({hoja:(hoja(app)||{}).id,errores:window.__erroresApp.length,foto:app.foto()}),
      empieza=async()=>{for(let i=0;hoja(app)&&i<4;i++){suelta(app);app.w.history.back();await asienta();}
        camino=[];hondo=0;suelta(app);const a=antes();a.vista=va.vista;va();await asienta();mira(a,true);};
    await empieza();
    while(n<tope){const s=sitio(app),l=sale(app).filter(e=>!vistas.has(clave(s,e))),h=hoja(app);
      if(!l.length||hondo>25){
        if(h){/* cerrar una hoja nunca la deja abierta, ni guarda */
          const a=antes();suelta(app);camino.push("Escape");app.doc.activeElement.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}));await asienta();
          if(hoja(app)===h)throw new Error(h.id+" no se cierra\n          toques: "+camino.join(" > "));mira(a,true);hondo=Math.min(hondo,25);continue;}
        if(!camino.length)return n;
        await empieza();continue;}
      const el=l[Math.floor(r()*l.length)],k=clave(s,el),a=antes();vistas.add(k);camino.push(k+" «"+texto(el).slice(0,24)+"»");n++;hondo++;suelta(app);el.focus({preventScroll:true});
      if(/^(INPUT|TEXTAREA)$/.test(el.tagName)){el.value=["12","<i>x</i> \"y\"","a".repeat(80),""][Math.floor(r()*4)];["input","change"].forEach(t=>el.dispatchEvent(new app.w.Event(t,{bubbles:true})));}
      else el.click();
      await asienta();mira(a);}
    return n;}

  const PERSONA={"la del gimnasio":F.dueno,"la de casa, con un entreno a medias":F.madre,"quien acaba de llegar":F.vacio};
  Object.keys(PERSONA).forEach((q,i)=>escenario("El mono · "+q+" (HU-109)",()=>Pruebas.conReloj("UTC",AHORA,PERSONA[q]),()=>{
    test("toca una vez todo lo que ve, en cada pantalla y en su parte de las rutinas: nada se rompe",async app=>{let n=0;
      if(Pruebas.reducido)test.omitir("con una pasada basta: son unos 8 s, y sin movimiento hay lo mismo para tocar");
      const W=app.w,vistas=new Set(),r=azar(109+i),at=historial(app),embed=W.embed,Aviso=W.Notification,Base=W.Date,falta=Date.parse(AHORA)-Base.now(),
        pest=v=>()=>{app.$('#nav .tab[data-v="'+v+'"]').click();};
      /* sin red ni la pregunta del navegador, que se contesta cuando quiere: el recorrido seria otro cada vez */
      await W.entCarga();await W.bibCarga();W.embed=()=>"about:blank";
      W.Notification=Object.assign(function(){},{permission:"denied",requestPermission:()=>Promise.resolve("denied")});
      /* un desfase y no enZona, que aqui se llevaba la cuarta parte del tiempo */
      W.Date=class extends Base{constructor(...a){if(a.length)super(...a);else super(Base.now()+falta);}static now(){return Base.now()+falta;}};
      try{const va=Object.keys(app.ev("FABRICA")).filter((k,j)=>j%3===i).map(k=>()=>W.openRoutine(k)).concat(pest("home"),pest("history"),pest("settings"),/* Progreso recuerda la vista elegida */
          ["resumen","ejercicios","cuerpo"].map(v=>Object.assign(()=>{pest("progress")();app.progreso(v);},{vista:true})));
        for(const v of va)n+=await recorre(app,r,vistas,v,60,at.asienta);
      }finally{at.suelta();W.embed=embed;W.Notification=Aviso;W.Date=Base;app.reiniciarMemoria();}
      expect(n).toBeGreaterThan(100);});
  }));
})();
