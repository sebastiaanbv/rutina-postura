/* Volver a la app desde una notificacion (HU-12), por los dos extremos:
   - sw.js con dobles: se evalua tal cual con self, caches, clients, location y
     fetch de mentira, y se le disparan install, activate y notificationclick
     como lo haria el navegador. No se registra nada de verdad: el preludio
     desactiva el service worker en las pruebas.
   - el arranque de index.html con #retomar, que es lo que abre el aviso de
     fin de descanso cuando no hay ninguna ventana de la app. */
(function(){
  const F=Fixtures;
  const BASE="https://app.example/rutina/";
  let fuente=null;
  async function codigoSW(){if(fuente==null){const r=await fetch("../sw.js",{cache:"no-store"});fuente=await r.text();}return fuente;}
  const abs=k=>new URL(typeof k==="string"?k:k.url,BASE).href;
  /* ruta relativa a la app: "./" queda como "" */
  const ruta=u=>u.slice(BASE.length);
  const rutas=l=>l.map(r=>ruta(abs(r)));

  /* o.caches: {nombre:{ruta:texto}} lo que ya habia guardado de antes
     o.sinRed: rutas cuya descarga falla (red caida); o.error404: rutas que dan 404
     o.ventanas: url de cada ventana abierta de este origen */
  async function sw(o){o=o||{};
    const d={pedidos:[],abiertas:[],enfocadas:[],mensajes:[],saltos:0,matchAll:null};
    const oyentes={},almacen=new Map();
    const resp=(r,texto,status)=>({url:abs(r),ok:(status||200)<300,status:status||200,texto:texto,
      clone(){return Object.assign({},this);}});
    const red=req=>{const r=ruta(abs(req));d.pedidos.push(r);
      if((o.sinRed||[]).indexOf(r)>=0)return Promise.reject(new TypeError("Failed to fetch"));
      return Promise.resolve(resp(r,"red:"+r,(o.error404||[]).indexOf(r)>=0?404:200));};
    function cache(n){if(!almacen.has(n))almacen.set(n,new Map());const m=almacen.get(n);
      return {
        match:k=>Promise.resolve(m.get(abs(k))),
        put:(k,r)=>{m.set(abs(k),r);return Promise.resolve();},
        /* como el de verdad: una respuesta que no es ok rechaza */
        add:k=>red(k).then(r=>{if(!r.ok)throw new TypeError("respuesta "+r.status);m.set(abs(k),r);}),
        /* atomico: si una falla no se guarda ninguna */
        addAll:ks=>Promise.all(ks.map(red)).then(rs=>{if(rs.some(r=>!r.ok))throw new TypeError("addAll");
          rs.forEach((r,i)=>m.set(abs(ks[i]),r));}),
        m:m};}
    Object.keys(o.caches||{}).forEach(n=>{const c=cache(n);
      Object.keys(o.caches[n]).forEach(r=>c.m.set(abs(r),resp(r,o.caches[n][r])));});
    const caches={
      open:n=>Promise.resolve(cache(n)),
      /* busca en todas, como caches.match del navegador */
      match:k=>{for(const m of almacen.values())if(m.has(abs(k)))return Promise.resolve(m.get(abs(k)));
        return Promise.resolve(undefined);},
      keys:()=>Promise.resolve([...almacen.keys()]),
      delete:n=>Promise.resolve(almacen.delete(n))};
    const clients={
      matchAll:op=>{d.matchAll=op;return Promise.resolve((o.ventanas||[]).map(u=>({url:u,
        postMessage(m){d.mensajes.push([u,m]);if(o.recibe)o.recibe(m);},
        focus(){d.enfocadas.push(u);return Promise.resolve(this);}})));},
      openWindow:u=>{d.abiertas.push(u);return Promise.resolve(null);},
      claim:()=>Promise.resolve()};
    const self={addEventListener:(t,f)=>{oyentes[t]=f;},skipWaiting:()=>{d.saltos++;return Promise.resolve();},
      clients:clients,registration:{scope:BASE}};
    d.expone=new Function("self","caches","clients","location","fetch",
      (await codigoSW())+"\n;return {CACHE:CACHE,ASSETS:ASSETS,FIGURAS:FIGURAS};")(self,caches,clients,new URL(BASE),red);
    /* lo guardado en una cache, como {ruta:texto} */
    d.en=n=>{const m=almacen.get(n),out={};if(m)m.forEach((v,k)=>{out[ruta(k)]=v.texto;});return out;};
    d.nombres=()=>[...almacen.keys()];
    /* dispara un evento y espera su waitUntil */
    d.disparar=async(tipo,extra)=>{let p=null;const ev=Object.assign({waitUntil(x){p=x;}},extra||{});
      oyentes[tipo](ev);if(p)await p;return ev;};
    /* tocar un aviso con ese tag; accion: el boton tocado, vacio si es el aviso */
    d.tocar=async(tag,accion,data)=>{const n={tag:tag||"",data:data,cerrada:0,close(){this.cerrada++;}};
      await d.disparar("notificationclick",{notification:n,action:accion||""});return n;};
    return d;}

  escenario("Service worker · install con dobles",F.vacio,()=>{
    /* HU-85: las figuras van sueltas y en una caja suya. Las baja la app, en
       marcha, con un mensaje: ni install ni un cambio de version las tocan */
    const pide=(s,l)=>s.disparar("message",{data:{tipo:"figuras",lista:l}});
    test("las figuras guardadas sobreviven a una versión nueva y no se vuelven a descargar",async app=>{
      const F1=(await sw()).expone.FIGURAS;
      const s=await sw({caches:{"mi-rutina-v1":{"index.html":"antes"},[F1]:{"figs/dip.js":"figura de antes"},"figuras-mi-rutina-0":{"figs/dip.js":"otra"}}});
      const CACHE=s.expone.CACHE;expect(CACHE).not.toBe("mi-rutina-v1");
      await s.disparar("install");
      expect(s.pedidos.slice().sort()).toEqual(rutas(s.expone.ASSETS).sort());
      expect(s.saltos).toBe(1);
      /* activate borra la app vieja, y unas figuras rehechas (otro numero), las viejas */
      await s.disparar("activate");
      expect(s.nombres().sort()).toEqual([F1,CACHE].sort());
      s.pedidos.length=0;await pide(s,["dip","squat"]);
      expect(s.pedidos).toEqual(["figs/squat.js"]);
      expect(s.en(F1)).toEqual({"figs/dip.js":"figura de antes","figs/squat.js":"red:figs/squat.js"});});
    test("reinstalar sin subir CACHE tampoco las descarga",async app=>{
      const {CACHE,FIGURAS}=(await sw()).expone;
      const s=await sw({caches:{[CACHE]:{"index.html":"ya"},[FIGURAS]:{"figs/dip.js":"ya guardada"}}});
      await s.disparar("install");await s.disparar("activate");await pide(s,["dip"]);
      expect(s.pedidos.filter(r=>/^figs/.test(r))).toEqual([]);
      expect(s.en(FIGURAS)["figs/dip.js"]).toBe("ya guardada");});
    test("instalar no baja figuras; al pedirlas la app, cada una una vez, y solo nombres de figura",async app=>{
      const s=await sw();await s.disparar("install");
      expect(s.pedidos.slice().sort()).toEqual(rutas(s.expone.ASSETS).sort());
      s.pedidos.length=0;
      await Promise.all([pide(s,["dip","squat","plank","push-up"]),pide(s,["squat","crunch"]),pide(s,null),pide(s,["../index","https://x.y/z",7,""])]);
      expect(s.pedidos).toEqual(["figs/dip.js","figs/squat.js","figs/plank.js","figs/push-up.js","figs/crunch.js"]);
      expect(Object.keys(s.en(s.expone.FIGURAS))).toHaveLength(5);
      /* un mensaje que no es de esto no hace nada */
      await s.disparar("message",{data:{tipo:"otro"}});await s.disparar("message",{data:null});expect(s.pedidos).toHaveLength(5);});
    test("si una figura no llega, el service worker se instala igual y las demás se guardan",async app=>{
      for(const o of [{sinRed:["figs/dip.js"]},{error404:["figs/dip.js"]}]){
        const s=await sw(o);await s.disparar("install");expect(s.saltos).toBe(1);
        rutas(s.expone.ASSETS).forEach(r=>expect(s.en(s.expone.CACHE)[r]).toBe("red:"+r));
        await pide(s,["dip","squat","plank","push-up","crunch"]);
        expect(Object.keys(s.en(s.expone.FIGURAS)).sort()).toEqual(["figs/crunch.js","figs/plank.js","figs/push-up.js","figs/squat.js"]);
        /* y la siguiente vez se intenta solo la que falta */
        s.pedidos.length=0;o.sinRed=o.error404=[];await pide(s,["dip","squat"]);
        expect(s.pedidos).toEqual(["figs/dip.js"]);expect(s.en(s.expone.FIGURAS)["figs/dip.js"]).toBe("red:figs/dip.js");}});
    test("si falta index.html la instalacion falla",async app=>{
      const s=await sw({sinRed:["index.html"]});let fallo=null;
      try{await s.disparar("install");}catch(e){fallo=e;}
      expect(!!fallo).toBe(true);
      expect(s.saltos).toBe(0);
      expect(s.en(s.expone.CACHE)).toEqual({});});
  });

  escenario("Service worker · tocar un aviso",F.vacio,()=>{
    test("aviso de descanso sin ventana abierta: lo cierra y abre la app con #retomar",async app=>{
      const s=await sw(),n=await s.tocar("rp-rest");
      expect(n.cerrada).toBe(1);
      expect(s.matchAll).toEqual({type:"window",includeUncontrolled:true});
      expect(s.abiertas).toEqual(["./#retomar"]);
      expect(s.enfocadas).toEqual([]);
      /* openWindow resuelve contra la URL de sw.js: cae dentro de la app */
      expect(new URL(s.abiertas[0],BASE+"sw.js").href).toBe(BASE+"#retomar");});
    test("con la app ya abierta: enfoca esa ventana y no abre otra",async app=>{
      for(const tag of ["rp-rest","rp-07:00",""]){
        const s=await sw({ventanas:[BASE+"index.html"]}),n=await s.tocar(tag);
        expect(n.cerrada).toBe(1);
        expect(s.enfocadas).toEqual([BASE+"index.html"]);
        expect(s.abiertas).toEqual([]);}});
    test("recordatorio sin ventana abierta: abre Inicio, sin retomar",async app=>{
      for(const tag of ["rp-07:00",""]){
        const s=await sw(),n=await s.tocar(tag);
        expect(n.cerrada).toBe(1);
        expect(s.abiertas).toEqual(["./"]);}});
    test("una ventana de otra app del mismo origen no cuenta: se abre la nuestra",async app=>{
      const s=await sw({ventanas:["https://app.example/otra/"]});await s.tocar("rp-rest");
      expect(s.enfocadas).toEqual([]);
      expect(s.abiertas).toEqual(["./#retomar"]);});
    /* HU-49: el aviso que se ve durante el descanso */
    test("aviso de descanso en curso: tocarlo enfoca la app o la abre con #retomar, y no le manda nada",async app=>{
      const s=await sw(),n=await s.tocar("rp-live","",{fin:7});
      expect([n.cerrada,s.abiertas,s.mensajes]).toEqual([1,["./#retomar"],[]]);
      const v=await sw({ventanas:[BASE]});await v.tocar("rp-live","",{fin:7});
      expect([v.enfocadas,v.abiertas,v.mensajes]).toEqual([[BASE],[],[]]);});
    test("«Saltar descanso» avisa a las ventanas de la app sin traerlas al frente; sin ninguna, la abre donde sigue",async app=>{
      const ajena="https://app.example/otra/",s=await sw({ventanas:[ajena,BASE,BASE+"index.html"]}),n=await s.tocar("rp-live","saltar",{fin:7}),m={tipo:"saltar-descanso",fin:7};
      expect(n.cerrada).toBe(1);
      expect(s.mensajes).toEqual([[BASE,m],[BASE+"index.html",m]]);
      expect([s.enfocadas,s.abiertas]).toEqual([[],[]]);
      const c=await sw({ventanas:[ajena]});await c.tocar("rp-live","saltar",{fin:7});
      expect([c.mensajes,c.enfocadas,c.abiertas]).toEqual([[],[],["./#retomar"]]);});
    /* por que #retomar y no ?retomar=1: con la cache de verdad del navegador.
       Tarda tiempo real: con el reloj virtual de la CI va en tiempoReal */
    test("la cache casa ./#retomar con la copia de la app; ?retomar=1 seria otra entrada",async app=>{
      const n="prueba-retomar-"+Date.now(),base=new URL("../",location.href).href;
      await Pruebas.tiempoReal(async()=>{
        const c=await caches.open(n);
        try{await c.put(base,new Response("la app de hoy"));
          const r=await caches.match(base+"#retomar",{cacheName:n});
          expect(r?await r.text():null).toBe("la app de hoy");
          expect(await caches.match(base+"?retomar=1",{cacheName:n})).toBe(undefined);}
        finally{await caches.delete(n);}});});
  });

  /* ---- el otro extremo: index.html abierto con #retomar ---- */
  escenario("Volver desde el aviso · sesión de hoy a medias",F.madre,()=>{
    test("abre el guiado en el paso guardado (rp_session.stepi) sin escribir nada",async app=>{
      const s=app.leer("rp_session"),st=app.w.buildSteps(s.key);
      expect(app.activa()).toBe("home");
      expect(s.date).toBe(app.w.today());
      /* guardado como lo hace la app desde v49, con su ejercicio y su serie: el numero solo
         era de antes de que Casa B llevara el equilibrio (HU-93) */
      expect(st.length).toBeGreaterThan(s.stepi);s.stepi=st.findIndex(x=>x.id==="peso_muerto_rumano_db");expect(s.stepi).toBe(10);
      s.paso={id:st[s.stepi].id,setNo:1};app.w.localStorage.setItem("rp_session",JSON.stringify(s));const antes=app.foto();
      await app.arrancar({__crudo:antes},"#retomar");
      expect(app.activa()).toBe("guided");
      expect(app.ev("curRoutine")).toBe(s.key);
      expect(app.ev("stepi")).toBe(s.stepi);
      expect(app.texto("#guided .setlab")).toBe(app.ev("steps[stepi].label"));
      expect(app.texto("#guided .exname")).toBe(app.ev("steps[stepi].name"));
      /* lo anotado antes de cerrar la app sigue en la sesion */
      expect(app.ev("sessionLog").remo_db.length).toBe(1);
      expect(app.foto()).toEqual(antes);
      /* la marca se va de la URL; la consulta se queda */
      expect(app.w.location.hash).toBe("");
      expect(app.w.location.search).toBe("?__pruebas=1");
      expect(app.w.history.state).toEqual({v:"guided",k:s.key});
      app.reiniciarMemoria();});
    test("salir lleva a la rutina y despues a Inicio, sin salir de la app",async app=>{
      const s=app.leer("rp_session");
      await app.arrancar({__crudo:app.foto()},"#retomar");
      expect(app.activa()).toBe("guided");
      app.w.guidedExit();
      await app.hasta(()=>app.activa()==="routine",3000,"la pantalla de la rutina");
      expect(app.ev("curRoutine")).toBe(s.key);
      app.w.history.back();
      await app.hasta(()=>app.activa()==="home",3000,"Inicio");
      expect(app.texto("#todayCard")).toContain("En curso");
      app.reiniciarMemoria();});
    test("recargar despues de volver sigue en el mismo paso",async app=>{
      const s=app.leer("rp_session");
      await app.arrancar({__crudo:app.foto()},"#retomar");
      await app.recargar();
      expect(app.activa()).toBe("guided");
      expect(app.ev("stepi")).toBe(s.stepi);
      expect(app.w.location.hash).toBe("");
      app.reiniciarMemoria();});
  });

  /* el aviso suena durante o al final de un descanso: la serie ya esta
     registrada y el paso guardado tiene que ser el que viene. Antes volvia a
     «Serie 1 de 4» con la serie 1 anotada debajo */
  escenario("Volver desde el aviso · desde un descanso de verdad",F.vacio,()=>{
    async function aLDescanso(app){await app.arrancar(F.dueno);
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
      expect(app.ev("steps[stepi].setNo")).toBe(1);const i0=app.ev("stepi");
      app.ev("curW=30;curReps=8");app.w.logSet();
      await app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el descanso");
      return i0;}
    async function retoma(app,i0){await app.arrancar({__crudo:app.foto()},"#retomar");
      expect(app.activa()).toBe("guided");
      expect(app.ev("stepi")).toBe(i0+1);
      expect(app.ev("steps[stepi].id")).toBe("press_banca_db");
      expect(app.ev("steps[stepi].setNo")).toBe(2);
      expect(app.texto("#guided .setlab")).toBe(app.ev("steps[stepi].label"));
      expect(app.ev("sessionLog").press_banca_db.map(x=>x.w+"x"+x.reps)).toEqual(["30x8"]);
      app.reiniciarMemoria();}
    test("con la app cerrada en pleno descanso, vuelve a la serie 2",async app=>{
      const i0=await aLDescanso(app);
      expect(app.leer("rp_session").stepi).toBe(i0+1);
      await retoma(app,i0);});
    test("saliendo del guiado durante el descanso, también",async app=>{
      const i0=await aLDescanso(app);
      app.w.guidedExit();
      await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.leer("rp_session").stepi).toBe(i0+1);
      await retoma(app,i0);});
  });

  /* ==== HU-49: el descanso, desde fuera de la app ====
     El permiso concedido y una bandeja de mentira, que el navegador sin
     interfaz no da. Poner un aviso tarda o.demora ms, como el de verdad, que
     antes carga su icono. canal: el serviceWorker de verdad, por el que llega
     el mensaje de sw.js */
  function bandeja(app,o){o=o||{};const w=app.w,l=[],N=function(){},canal=w.navigator.serviceWorker;
    N.permission=o.permiso||"granted";w.Notification=N;
    const reg={showNotification:(t,op)=>app.espera(o.demora||0).then(()=>{const i=l.findIndex(n=>n.tag===op.tag);if(i>=0)l.splice(i,1);
        const n=Object.assign({title:t,close:()=>{const j=l.indexOf(n);if(j>=0)l.splice(j,1);}},op);l.push(n);}),
      getNotifications:f=>Promise.resolve(l.filter(n=>!(f&&f.tag)||n.tag===f.tag))};
    Object.defineProperty(w.navigator,"serviceWorker",{value:{ready:Promise.resolve(reg)},configurable:true});
    return {l:l,reg:reg,recibe:m=>canal.dispatchEvent(new w.MessageEvent("message",{data:m})),
      ve:async()=>{await app.espera(60+(o.demora||0));return l.map(n=>n.tag+": "+n.title);}};}
  function oculta(app,si){if(si)Object.defineProperty(app.doc,"hidden",{value:true,configurable:true});else delete app.doc.hidden;
    app.doc.dispatchEvent(new app.w.Event("visibilitychange"));}
  const masa=n=>Object.assign(F.dueno(),{rp_prefs:Object.assign(F.dueno().rp_prefs,n===undefined?{}:{restNotify:n})});
  /* registra la primera serie del press y espera al descanso */
  async function enDescanso(app,w,r){app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
    app.ev("curW="+(w||32.5)+";curReps="+(r||9));app.w.logSet();
    await app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el descanso");}
  const hora=(app,ms)=>app.ev("horaDe(new Date("+ms+"))");
  async function limpia(app){oculta(app,false);app.ev("clearTimer()");app.reiniciarMemoria();}

  escenario("Descanso desde fuera de la app (HU-49)",()=>masa(true),()=>{
    test("al ocultarla en pleno descanso sale rp-live con la hora de fin y la serie que sigue; al volver se cierra",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app);await enDescanso(app);
      expect(await B.ve()).toEqual([]);
      const antes=app.foto();oculta(app,true);
      const fin=app.ev("restEnds");expect(await B.ve()).toEqual(["rp-live: Descanso hasta "+hora(app,fin)]);
      const n=B.l[0],d=app.ev("steps[stepi+1]");
      expect(n.title).toMatch(/^Descanso hasta ([01]\d|2[0-3]):[0-5]\d$/);
      expect(n.body).toBe("Sigue: "+d.label+" · "+app.w.shortName("press_banca_db")+" 32,5 kg c/u × 9");
      expect(n.body).toMatch(/^Sigue: Serie 2 de \d+ · /);
      expect(n.silent).toBe(true);expect(n.data).toEqual({fin:fin});
      expect(n.actions).toEqual([{action:"saltar",title:"Saltar descanso"}]);
      oculta(app,false);expect(await B.ve()).toEqual([]);
      expect(!!app.$("#guided .gbtn.rest")).toBe(true);
      expect(app.foto()).toEqual(antes);
      await limpia(app);});
    test("volver antes de que el aviso llegue a pintarse no lo deja puesto",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app,{demora:200});await enDescanso(app);
      oculta(app,true);await app.espera(20);oculta(app,false);
      expect(await B.ve()).toEqual([]);await app.espera(300);expect(await B.ve()).toEqual([]);
      /* y una segunda salida lo vuelve a poner */
      oculta(app,true);expect(await B.ve()).toHaveLength(1);await limpia(app);});
    test("al agotarse el descanso con la app fuera se cierra y queda solo el de fin",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app);await enDescanso(app);oculta(app,true);expect(await B.ve()).toHaveLength(1);
      app.ev("restEnds=Date.now()-1;tickFn()");
      expect(await B.ve()).toEqual(["rp-rest: Descanso terminado"]);
      expect(app.ev("steps[stepi].setNo")).toBe(2);
      await limpia(app);});
    test("un sostén que acaba con la app fuera también lo pone, con los segundos de la serie que sigue",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app);
      const k=Object.keys(app.ev("ROUTINES")).find(k=>app.w.buildSteps(k).some(s=>s.kind==="timer"&&s.restAfter>0));
      app.w.openRoutine(k);app.w.startRoutine(app.w.buildSteps(k).find(s=>s.kind==="timer"&&s.restAfter>0).id);
      app.ev("stepi=steps.findIndex(s=>s.kind==='timer'&&s.restAfter>0);renderStep()");
      app.w.startTimer();oculta(app,true);expect(await B.ve()).toEqual([]);
      app.ev("tEnds=Date.now()-1;tickFn()");expect(await B.ve()).toEqual(["rp-live: Descanso hasta "+hora(app,app.ev("restEnds"))]);
      const s=app.ev("steps[stepi+1]");
      expect(B.l[0].body).toBe("Sigue: "+s.label+" · "+app.w.shortName(s.id)+" "+(s.seconds>=120?app.w.fmtDur(s.seconds)+" min":s.seconds+" s"));
      await limpia(app);});
    test("corrigiendo la serie 1 con la 2 ya hecha, dice lo que la 2 tiene anotado",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app);await enDescanso(app,30,8);
      app.w.skipRest();app.ev("curW=35;curReps=6");app.calma();await app.espera(320);app.w.logSet();
      await app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el segundo descanso");
      app.w.guidedBack();app.w.guidedBack();expect(app.ev("corrige.i")).toBe(0);
      app.ev("curReps=10");await app.espera(320);app.calma();app.w.logSet();
      await app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el descanso de la corregida");
      oculta(app,true);await B.ve();
      expect(B.l[0].body).toMatch(/^Sigue: Serie 2 de /);expect(B.l[0].body).toContain("35 kg c/u × 6");
      await limpia(app);});
    test("fuera del descanso, con la serie en pantalla, no sale nada",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app);
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
      oculta(app,true);expect(await B.ve()).toEqual([]);oculta(app,false);
      app.w.show("home");oculta(app,true);expect(await B.ve()).toEqual([]);await limpia(app);});
    test("la que quedó puesta al cerrarse la app se quita al abrirla",async app=>{
      /* el arranque la busca en el serviceWorker de verdad: aqui se mira que pregunte por ella */
      const B=bandeja(app);await B.reg.showNotification("Descanso hasta 10:00",{tag:"rp-live"});
      app.w.avisoVivo();expect(await B.ve()).toEqual([]);
      expect(await Pruebas.fuente()).toMatch(/\nresumeSessionCheck\(\);[^]*\navisoVivo\(\);/);});
  });

  escenario("Saltar el descanso desde la notificación (HU-49)",()=>masa(true),()=>{
    /* de punta a punta: el aviso que pone la app, el sw.js de verdad y su
       mensaje de vuelta. n: el aviso tal como estaba */
    async function toca(app,B,n){const s=await sw({ventanas:[BASE],recibe:B.recibe});await s.tocar(n.tag,n.actions[0].action,n.data);return s;}
    test("avanza al paso siguiente, se cierra y rp_session.log queda igual",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app);await enDescanso(app);oculta(app,true);await B.ve();
      const antes=app.leer("rp_session"),i=app.ev("stepi"),mem=JSON.stringify(app.ev("sessionLog"));
      expect(antes.log.press_banca_db).toHaveLength(1);
      const s=await toca(app,B,B.l[0]);expect(s.enfocadas).toEqual([]);
      expect(await B.ve()).toEqual([]);
      expect(app.ev("stepi")).toBe(i+1);expect(app.texto("#guided .setlab")).toMatch(/^Serie 2 de /);
      expect(app.leer("rp_session").log).toEqual(antes.log);expect(JSON.stringify(app.ev("sessionLog"))).toBe(mem);
      expect(app.leer("rp_session").stepi).toBe(antes.stepi);expect(app.leer("rp_session").lastAt).toBe(antes.lastAt);
      /* lo que se pinta solo no recoge un toque que ya venia en camino */
      app.$("#guided .gbtn.go").click();await app.espera(350);
      expect(app.leer("rp_session").log).toEqual(antes.log);
      await limpia(app);});
    test("repetido, tarde o de otro descanso, el mensaje no hace nada",async app=>{
      await app.arrancar(masa(true));const B=bandeja(app);await enDescanso(app);oculta(app,true);await B.ve();
      const n=B.l[0],log=()=>app.leer("rp_session").log,l1=log();
      await toca(app,B,n);const i=app.ev("stepi");
      await toca(app,B,n);expect([app.ev("stepi"),log()]).toEqual([i,l1]);
      oculta(app,false);app.calma();await app.espera(320);app.ev("curReps=8");app.w.logSet();
      await app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el segundo descanso");
      const l2=log(),j=app.ev("stepi");expect(l2.press_banca_db).toHaveLength(2);
      /* el de antes, que llega ahora porque la app estaba congelada */
      await toca(app,B,n);expect([app.ev("stepi"),log(),!!app.$("#guided .gbtn.rest")]).toEqual([j,l2,true]);
      [null,"saltar-descanso",{},{tipo:"otra",fin:app.ev("restEnds")},{tipo:"saltar-descanso"}].forEach(m=>B.recibe(m));
      expect([app.ev("stepi"),log(),!!app.$("#guided .gbtn.rest")]).toEqual([j,l2,true]);
      /* y fuera del guiado tampoco */
      const f=app.ev("restEnds");app.w.renderState({v:"home"});B.recibe({tipo:"saltar-descanso",fin:f});
      expect([app.activa(),log()]).toEqual(["home",l2]);
      await limpia(app);});
  });

  escenario("Descanso desde fuera de la app · sin activarlo (HU-49)",()=>masa(),()=>{
    test("con restNotify ausente (v35), en false o sin permiso no sale nada, el descanso sigue igual y no hay datos nuevos",async app=>{
      for(const [n,permiso] of [[undefined,"granted"],[false,"granted"],[true,"denied"]]){
        await app.arrancar(masa(n));const claves=app.claves(),B=bandeja(app,{permiso:permiso});await enDescanso(app);
        const prefs=app.leer("rp_prefs");
        oculta(app,true);expect([n,await B.ve()]).toEqual([n,[]]);
        app.ev("restEnds=Date.now()-1;tickFn()");expect([n,await B.ve()]).toEqual([n,[]]);
        expect(app.texto("#guided .setlab")).toMatch(/^Serie 2 de /);
        expect(app.leer("rp_prefs")).toEqual(prefs);
        expect(app.claves().filter(k=>claves.indexOf(k)<0&&k!=="rp_session")).toEqual([]);
        await limpia(app);}});
  });

  escenario("Volver desde el aviso · sin sesión viva",F.vacio,()=>{
    test("sin sesion: Inicio, sin errores y sin datos nuevos",async app=>{
      const antes=app.foto();
      await app.arrancar({__crudo:antes},"#retomar");
      expect(app.activa()).toBe("home");
      expect(app.foto()).toEqual(antes);
      expect(app.w.location.hash).toBe("");
      expect(app.w.history.state).toEqual({v:"home"});});
    test("sesion guardada de una rutina que ya no existe: Inicio y no se toca",async app=>{
      const sesion={v:1,key:"no_existe",date:F.fecha(0),startedAt:F.inicio(1),lastAt:Date.now(),stepi:3,src:"guided",log:{}};
      await app.arrancar({__crudo:Object.assign(app.foto(),{rp_session:JSON.stringify(sesion)})},"#retomar");
      expect(app.activa()).toBe("home");
      expect(app.leer("rp_session")).toEqual(sesion);});
  });

  escenario("Volver desde el aviso · sesión de ayer sin cerrar",F.sinCerrar,()=>{
    test("no abre el guiado de ayer: Inicio con la oferta de cerrarla, como siempre",async app=>{
      const antes=app.foto();
      await app.arrancar({__crudo:antes},"#retomar");
      expect(app.activa()).toBe("home");
      expect(app.$("#finov").classList.contains("show")).toBe(true);
      expect(app.texto("#finTitle")).toBe("Entreno sin cerrar");
      expect(app.foto()).toEqual(antes);});
  });

  escenario("Volver desde el aviso · datos de v35",F.vacio,()=>{
    test("con y sin #retomar: Inicio igual, sin errores y sin claves nuevas",async app=>{
      /* F.dueno no trae rp_schema, como un telefono de v35 */
      await app.arrancar(F.dueno,"#retomar");
      expect(app.activa()).toBe("home");
      const con=app.foto();
      await app.arrancar(F.dueno);
      expect(app.activa()).toBe("home");
      expect(app.foto()).toEqual(con);
      /* solo aparecen la del esquema, que pone el arranque de v36, y desde cuando esta la semana puesta (HU-133) */
      const v35=Object.keys(F.dueno());
      expect(Object.keys(con).filter(k=>v35.indexOf(k)<0).sort()).toEqual(["rp_planes","rp_schema"]);});
  });
})();
