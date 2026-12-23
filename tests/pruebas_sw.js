/* El service worker y la senal mala. El preludio lo desactiva en la app (para
   que ninguna cache se meta entre corridas), asi que aqui sw.js se evalua tal
   cual en una caja: self, caches, fetch y el reloj son de mentira y los maneja
   la prueba; Request/Response/ReadableStream son los del navegador. Se le
   lanzan peticiones como las de abrir la app con red buena, lenta y caida, en
   milisegundos y sin depender de la red de verdad.
   Ojo con el tiempo virtual de run.py (--virtual-time-budget, el de la CI):
   - mientras se lee el cuerpo de un ReadableStream que sigue abierto, Chrome
     congela los temporizadores y los mensajes. Si la prueba espera uno, el
     arnes no termina y la CI no devuelve nada. Por eso asentar() solo deja
     correr microtareas, y el cuerpo atascado se cierra en un finally.
   - lo que habla con el proceso del navegador (CacheStorage, los registros
     del service worker) tarda tiempo real, y mientras tanto el reloj virtual
     salta al siguiente temporizador: el tope de 20 s de la prueba. En la app
     se usan dobles. */
(function(){
  const F=Fixtures;
  const ORIGEN="https://app.prueba",SW=ORIGEN+"/rutina/sw.js";
  const dir=r=>typeof r==="string"?new URL(r,SW).href:r.url;
  /* la red, la cache y el reloj de mentira responden en microtareas: con 200
     vueltas sobra (la copia tras el plazo llega en menos de 10) */
  const asentar=async()=>{for(let i=0;i<200;i++)await null;};
  let fuente=null;

  /* reloj: setTimeout no corre solo, lo adelanta la prueba */
  function reloj(){let ahora=0,sig=1;const pend=new Map();
    return {setTimeout:(f,ms)=>{pend.set(sig,{f:f,en:ahora+(ms||0)});return sig++;},
      clearTimeout:id=>{pend.delete(id);},
      plazos:()=>Array.from(pend.values()).map(t=>t.en-ahora),
      async avanzar(ms){ahora+=ms;Array.from(pend).filter(x=>x[1].en<=ahora).sort((a,b)=>a[1].en-b[1].en)
        .forEach(x=>{pend.delete(x[0]);x[1].f();});await asentar();}};}

  /* red: cada fetch queda pendiente hasta que la prueba lo resuelve o lo
     tumba; con modo, se responde solo. Como la de verdad, se corta si se
     cancela la senal de la peticion (la del navegador lleva la suya) */
  function red(){const n={pedidas:[],modo:null};
    n.fetch=(req,init)=>new Promise((ok,no)=>{const d={url:dir(req),req:req,init:init||{},ok:ok,no:no};n.pedidas.push(d);
      const sig=d.init.signal||req.signal;
      if(sig)sig.addEventListener("abort",()=>no(new DOMException("cancelada","AbortError")));
      if(n.modo)n.modo(d);});
    n.ultima=()=>n.pedidas[n.pedidas.length-1];
    /* la ultima peticion de esa ruta: una apertura sin copia tambien pide,
       detras, lo que le falte a la cache (completa) */
    n.de=ruta=>n.pedidas.filter(d=>d.url===dir(ruta)).pop();
    return n;}

  /* CacheStorage en memoria. put lee el cuerpo, como la de verdad: no guarda
     una respuesta ya leida, y la que guarda ya no se puede entregar */
  function almacen(net){const cajas=new Map();
    function caja(){const m=new Map();const c={
      async put(req,res){if(res.bodyUsed)throw new TypeError("put: respuesta ya leida");
        m.set(dir(req),{cuerpo:await res.text(),status:res.status});},
      async match(req){const g=m.get(dir(req));return g?new Response(g.cuerpo,{status:g.status}):undefined;},
      async add(u){const r=await net.fetch(u);if(!r.ok)throw new TypeError("add: "+r.status);await c.put(u,r);},
      async addAll(us){const rs=await Promise.all(us.map(u=>net.fetch(u)));
        if(rs.some(r=>!r.ok))throw new TypeError("addAll: alguna fallo");await Promise.all(rs.map((r,i)=>c.put(us[i],r)));},
      /* lo que usa «Buscar actualización» en la app */
      async keys(){return Array.from(m.keys()).map(u=>({url:u}));},
      async delete(req){return m.delete(dir(req));}};
      return c;}
    return {async open(n){if(!cajas.has(n))cajas.set(n,caja());return cajas.get(n);},
      async match(req){for(const c of cajas.values()){const r=await c.match(req);if(r)return r;}},
      async keys(){return Array.from(cajas.keys());},
      async delete(n){return cajas.delete(n);},
      /* para mirar desde la prueba */
      async lee(ruta){const r=await this.match(ruta);return r?r.text():null;}};}

  /* sw.js cargado en la caja e instalado con la red respondiendo "v35 <ruta>":
     un telefono que ya tiene la app guardada. {sinCopia:true} lo deja con la
     cache vacia, como en la primera visita o si el navegador la desaloja */
  async function montar(o){o=o||{};
    if(fuente==null)fuente=await fetch("../sw.js",{cache:"no-store"}).then(r=>r.text());
    const h={},rel=reloj(),net=red(),cs=almacen(net);
    const self={addEventListener:(t,f)=>{h[t]=f;},skipWaiting:()=>Promise.resolve(),clients:{claim:()=>Promise.resolve()},registration:{installing:null,waiting:null}};
    /* devuelve tambien su ASSETS, para no copiar la lista aqui */
    const dentro=new Function("self","caches","fetch","location","setTimeout","clearTimeout",fuente+"\n;return {assets:ASSETS,figuras:FIGURAS};")
      (self,cs,net.fetch,{origin:ORIGEN,href:SW},rel.setTimeout,rel.clearTimeout);
    net.modo=d=>d.ok(new Response("v35 "+new URL(d.url).pathname));
    const corre=async q=>{const esp=[];h[q]({waitUntil:p=>{esp.push(p);}});await Promise.all(esp);};
    await corre("install");
    /* lo que pidio la instalacion, y con que cache HTTP */
    const alInstalar=net.pedidas.map(d=>({url:d.url,cache:d.init.cache||d.req.cache||"default"}));
    net.modo=null;net.pedidas.length=0;
    if(o.sinCopia)for(const k of await cs.keys())await cs.delete(k);
    /* una peticion como la del navegador; respondWith y waitUntil solo valen
       durante el despacho, como en el de verdad. La navegacion no sigue
       redirecciones (las sigue el navegador) y su peticion va atada a la
       pagina: ev.cancela() es el navegador soltandola */
    function pedir(ruta,modo){let vivo=true;const ac=new AbortController();modo=modo||"navigate";
      const ev={request:{url:dir(ruta),mode:modo,redirect:modo==="navigate"?"manual":"follow",signal:ac.signal},
        cancela:()=>ac.abort(),esperas:[],respondio:false,listo:false,r:null,err:null};
      const fuera=q=>new DOMException(q+" fuera del despacho","InvalidStateError");
      ev.respondWith=p=>{if(!vivo)throw fuera("respondWith");ev.respondio=true;
        Promise.resolve(p).then(r=>{ev.r=r;ev.listo=true;},e=>{ev.err=e;ev.listo=true;});};
      ev.waitUntil=p=>{if(!vivo)throw fuera("waitUntil");ev.esperas.push(Promise.resolve(p));};
      h.fetch(ev);vivo=false;return ev;}
    return {rel:rel,net:net,cs:cs,pedir:pedir,assets:dentro.assets,figuras:dentro.figuras,alInstalar:alInstalar,reg:self.registration,activar:()=>corre("activate")};}
  /* lo que recibe el navegador; para lo que NO debe haber llegado se mira ev.listo */
  const llega=ev=>Pruebas.hasta(()=>ev.listo,2000,"la respuesta del service worker");
  const texto=async ev=>{await llega(ev);return ev.r?ev.r.text():null;};
  const fin=ev=>Promise.all(ev.esperas);

  escenario("Service worker · abrir con señal mala",F.vacio,()=>{

    test("red buena: llega la versión nueva aunque haya copia, y se guarda para la próxima",async()=>{
      const s=await montar();s.net.modo=d=>d.ok(new Response("v36"));
      const ev=s.pedir("./");
      expect(await texto(ev)).toBe("v36");
      await fin(ev);expect(await s.cs.lee("./")).toBe("v36");
      /* entrar por index.html o con algo detras (?go=...) va igual a la red */
      const ev2=s.pedir("index.html?go=1");
      expect(await texto(ev2)).toBe("v36");});

    test("red buena pero sin prisa: dentro del plazo se espera a la red, no a la copia",async()=>{
      const s=await montar(),ev=s.pedir("./"),plazo=s.rel.plazos()[0];
      await s.rel.avanzar(plazo-100);
      expect(ev.listo).toBe(false);
      s.net.ultima().ok(new Response("v36"));
      expect(await texto(ev)).toBe("v36");});

    test("red lenta: a los ~3 s sale la copia y la descarga sigue detrás",async()=>{
      const s=await montar(),ev=s.pedir("./");
      /* "unos 3 s": ni tan corto que corte una red normal ni tan largo que se vea en blanco */
      expect(s.rel.plazos()).toHaveLength(1);
      const plazo=s.rel.plazos()[0];
      expect(plazo).toBeGreaterThan(1999);expect(plazo).toBeLessThan(4001);
      await s.rel.avanzar(plazo-1);
      expect(ev.listo).toBe(false);
      await s.rel.avanzar(1);
      expect(await texto(ev)).toBe("v35 /rutina/");
      /* la red termina tarde: no cambia lo que ya se ve, pero queda guardada */
      s.net.ultima().ok(new Response("v36"));await fin(ev);
      expect(await s.cs.lee("./")).toBe("v36");
      /* y la siguiente apertura, aun sin red, ya abre la nueva */
      const ev2=s.pedir("./");s.net.ultima().no(new TypeError("Failed to fetch"));
      expect(await texto(ev2)).toBe("v36");});

    /* la descarga de la navegacion no puede ir atada a la peticion del
       navegador: con la copia ya en pantalla, el navegador da la navegacion
       por servida y puede soltar su peticion, y con ella la descarga. Con
       mala senal la version nueva no llegaba nunca a la cache. Y sin la
       cache HTTP: GitHub Pages la da por buena 10 minutos */
    test("red lenta: la descarga sigue aunque el navegador suelte su petición al recibir la copia, y no sale de la caché HTTP",async()=>{
      const s=await montar(),ev=s.pedir("./"),d=s.net.ultima();
      await s.rel.avanzar(s.rel.plazos()[0]);
      expect(await texto(ev)).toBe("v35 /rutina/");
      ev.cancela();await asentar();
      d.ok(new Response("v36"));await fin(ev);
      expect(await s.cs.lee("./")).toBe("v36");
      expect([d.req,d.init.cache,d.init.redirect]).toEqual([dir("./"),"no-cache","manual"]);
      /* y la siguiente apertura, aun sin red, ya abre la nueva */
      const ev2=s.pedir("./");s.net.ultima().no(new TypeError("Failed to fetch"));
      expect(await texto(ev2)).toBe("v36");});

    test("red lenta: si llegan las cabeceras pero el cuerpo se atasca, también sale la copia",async()=>{
      const s=await montar(),ev=s.pedir("./"),plazo=s.rel.plazos()[0],enc=new TextEncoder();
      let ctl;const cuerpo=new ReadableStream({start(c){ctl=c;}});
      ctl.enqueue(enc.encode("v36 "));
      /* hasta cerrar el cuerpo nada de temporizadores (ni texto(), que espera
         con uno): con el tiempo virtual de la CI no saltarian nunca. Si algo
         falla antes, el finally lo cierra y la prueba falla en vez de colgarse */
      try{
        s.net.ultima().ok(new Response(cuerpo,{status:200}));
        await asentar();
        expect(ev.listo).toBe(false);
        await s.rel.avanzar(plazo);
        expect(ev.listo).toBe(true);
        expect(await ev.r.text()).toBe("v35 /rutina/");
      }finally{ctl.enqueue(enc.encode("entera"));ctl.close();}
      await fin(ev);
      expect(await s.cs.lee("./")).toBe("v36 entera");});

    /* HU-94: la pagina de una version nueva y su codigo, app-<version>.js, van juntos */
    const PAG='<!doctype html><script src="app-v50.js"></script>',COD="app-v50.js",responde=(s,codigo)=>{s.net.modo=d=>d.url===dir(COD)?codigo(d):d.ok(new Response(PAG));};

    test("una página con su código aparte llega y se guarda con él, y sin red salen los dos",async()=>{
      const s=await montar();responde(s,d=>d.ok(new Response("codigo 50")));
      const ev=s.pedir("./");expect(await texto(ev)).toBe(PAG);await fin(ev);
      expect([await s.cs.lee("./"),await s.cs.lee(COD)]).toEqual([PAG,"codigo 50"]);expect(s.net.de(COD).req.cache).toBe("reload");
      const n=s.net.pedidas.length;await fin(s.pedir("./"));expect(s.net.pedidas.slice(n).filter(d=>d.url===dir(COD))).toHaveLength(0);
      s.net.modo=d=>d.no(new TypeError("Failed to fetch"));
      const a=s.pedir("./"),b=s.pedir(COD,"no-cors");expect([await texto(a),await texto(b)]).toEqual([PAG,"codigo 50"]);await fin(a);await fin(b);});

    test("si el código no llega (se cae la red, 404 o 500), sale la copia de antes, y la página nueva no se guarda sola",async()=>{
      for(const falla of [d=>d.no(new TypeError("Failed to fetch")),d=>d.ok(new Response("",{status:404})),d=>d.ok(new Response("",{status:500}))]){
        const s=await montar();responde(s,falla);const ev=s.pedir("./");
        expect(await texto(ev)).toBe("v35 /rutina/");await fin(ev);expect([await s.cs.lee("./"),await s.cs.lee(COD)]).toEqual(["v35 /rutina/",null]);}});

    test("si el código tarda más que el plazo, sale la copia; al terminar, se guardan los dos para la próxima",async()=>{
      const s=await montar();let suelta=null;responde(s,d=>{suelta=()=>d.ok(new Response("codigo 50"));});
      const ev=s.pedir("./");await Pruebas.hasta(()=>!!suelta,2000,"que se pida el código");expect(ev.listo).toBe(false);await s.rel.avanzar(3000);
      expect(await texto(ev)).toBe("v35 /rutina/");expect(await s.cs.lee("./")).toBe("v35 /rutina/");
      suelta();await fin(ev);expect([await s.cs.lee("./"),await s.cs.lee(COD)]).toEqual([PAG,"codigo 50"]);});

    test("con el teléfono lleno, el código que no cabe no impide abrir la versión nueva, pero su página no se guarda sin él",async()=>{
      const s=await montar();responde(s,d=>d.ok(new Response("codigo 50")));
      for(const k of await s.cs.keys()){const c=await s.cs.open(k),put=c.put;c.put=(q,r)=>dir(q)===dir(COD)?Promise.reject(new DOMException("lleno","QuotaExceededError")):put(q,r);}
      const ev=s.pedir("./");expect(await texto(ev)).toBe(PAG);await fin(ev);expect([await s.cs.lee("./"),await s.cs.lee(COD)]).toEqual(["v35 /rutina/",null]);});

    test("red caída: la copia sale en el acto, sin esperar el plazo",async()=>{
      /* el reloj de mentira no avanza: si llega, no vino del plazo */
      const s=await montar(),ev=s.pedir("./");
      s.net.ultima().no(new TypeError("Failed to fetch"));
      expect(await texto(ev)).toBe("v35 /rutina/");
      /* una direccion que no esta guardada tal cual (?go=...) cae a la de "./" */
      const ev2=s.pedir("index.html?go=1");s.net.ultima().no(new TypeError("Failed to fetch"));
      expect(await texto(ev2)).toBe("v35 /rutina/");
      /* y lo guardado sigue sano */
      expect(await s.cs.lee("./")).toBe("v35 /rutina/");});

    test("una dirección sin copia propia (?go=…) recibe la copia más nueva, la de ./, no la de la instalación",async()=>{
      /* "./" se renueva en cada apertura con buena red; "index.html" se quedo
         en la de la instalacion */
      const s=await montar();s.net.modo=d=>d.ok(new Response("v36"));
      const ev=s.pedir("./");await fin(ev);
      expect(await s.cs.lee("./")).toBe("v36");
      expect(await s.cs.lee("index.html")).toBe("v35 /rutina/index.html");
      s.net.modo=null;
      /* con red lenta, al vencer el plazo */
      const ev2=s.pedir("index.html?go=1"),plazo=s.rel.plazos()[0];
      await s.rel.avanzar(plazo);
      expect(await texto(ev2)).toBe("v36");
      /* con la red caida */
      const ev3=s.pedir("./?go=2");s.net.ultima().no(new TypeError("Failed to fetch"));
      expect(await texto(ev3)).toBe("v36");
      /* sin "./" (otra cache a medias) queda index.html como ultimo recurso */
      const t=await montar({sinCopia:true});
      await (await t.cs.open("otra")).put("index.html",new Response("v35 /rutina/index.html"));
      const ev4=t.pedir("index.html?go=3");t.net.ultima().no(new TypeError("Failed to fetch"));
      expect(await texto(ev4)).toBe("v35 /rutina/index.html");});

    test("con el servidor caído (500 o 503) sale la copia; un 404 se entrega tal cual; ninguno pisa la copia",async()=>{
      for(const st of [500,503]){const s=await montar(),ev=s.pedir("./");
        s.net.ultima().ok(new Response("caido",{status:st}));
        expect([st,await texto(ev),ev.r.status]).toEqual([st,"v35 /rutina/",200]);
        await fin(ev);expect(await s.cs.lee("./")).toBe("v35 /rutina/");}
      const s=await montar(),ev=s.pedir("./");
      s.net.ultima().ok(new Response("no esta",{status:404}));
      expect(await texto(ev)).toBe("no esta");expect(ev.r.status).toBe(404);
      await fin(ev);expect(await s.cs.lee("./")).toBe("v35 /rutina/");});

    test("con el servidor caído y sin copia se entrega su respuesta",async()=>{
      const s=await montar({sinCopia:true}),ev=s.pedir("./");
      s.net.de("./").ok(new Response("caido",{status:503}));
      expect(await texto(ev)).toBe("caido");expect(ev.r.status).toBe(503);});

    test("sin copia (primera visita o tras «Buscar actualización»): se espera a la red aunque pase el plazo",async()=>{
      const s=await montar({sinCopia:true}),ev=s.pedir("./");
      await s.rel.avanzar(60000);
      expect(ev.listo).toBe(false);
      s.net.de("./").ok(new Response("v36"));
      expect(await texto(ev)).toBe("v36");
      /* la red acaba trayendo tambien lo que la apertura pidio para la cache */
      s.net.pedidas.filter(d=>d.url!==dir("./")).forEach(d=>d.ok(new Response("v36 "+new URL(d.url).pathname)));
      await fin(ev);expect(await s.cs.lee("./")).toBe("v36");});

    test("sin copia y sin red: no se inventa una respuesta, el navegador da su error de red",async()=>{
      const s=await montar({sinCopia:true}),ev=s.pedir("./");
      s.net.ultima().no(new TypeError("Failed to fetch"));
      await llega(ev);
      expect(ev.r).toBeFalsy();});

    test("el manifest: con red lenta sale su copia; si no la hay, no se le sirve index.html",async()=>{
      const s=await montar(),ev=s.pedir("manifest.webmanifest","cors"),plazo=s.rel.plazos()[0];
      await s.rel.avanzar(plazo);
      expect(await texto(ev)).toBe("v35 /rutina/manifest.webmanifest");
      const t=await montar({sinCopia:true});
      await (await t.cs.open("otra")).put("index.html",new Response("v35 /rutina/index.html"));
      const ev2=t.pedir("manifest.webmanifest","cors");
      await t.rel.avanzar(plazo);
      expect(ev2.listo).toBe(false);
      t.net.ultima().ok(new Response("{}"));
      expect(await texto(ev2)).toBe("{}");});

    /* HU-89: es codigo que se carga al usarlo; con otra version que index.html, no valdria */
    test("entrenador.js se guarda al instalar y va red primero, como index.html; sin red, sale su copia",async()=>{
      const s=await montar(),ev=s.pedir("entrenador.js","no-cors"),plazo=s.rel.plazos()[0];
      expect(s.assets).toContain("entrenador.js");s.net.ultima().ok(new Response("v36 entrenador"));
      expect(await texto(ev)).toBe("v36 entrenador");await fin(ev);expect(await s.cs.lee("entrenador.js")).toBe("v36 entrenador");
      const ev2=s.pedir("entrenador.js","no-cors");s.net.ultima().no(new TypeError("Failed to fetch"));expect(await texto(ev2)).toBe("v36 entrenador");
      const ev3=s.pedir("entrenador.js","no-cors");await s.rel.avanzar(plazo);expect(await texto(ev3)).toBe("v36 entrenador");});

    test("figuras e iconos siguen saliendo de la caché sin tocar la red, y lo de fuera no se toca",async()=>{
      const s=await montar();await (await s.cs.open(s.figuras)).put("figs/dip.js",new Response("v35 /rutina/figs/dip.js"));
      const ev=s.pedir("figs/dip.js","no-cors"),ev2=s.pedir("icon-192-v25.png","no-cors");
      expect(await texto(ev)).toBe("v35 /rutina/figs/dip.js");
      expect(await texto(ev2)).toBe("v35 /rutina/icon-192-v25.png");
      expect(s.net.pedidas).toHaveLength(0);
      expect(s.rel.plazos()).toHaveLength(0);
      expect(s.pedir("https://www.youtube.com/embed/x","navigate").respondio).toBe(false);});

    /* «Buscar actualización» vacia las caches y, si sw.js no cambio, no hay
       install que las llene: solo se volvia a guardar ./ (y las figuras al
       pedirlas la app). El manifest y los iconos se quedaban sin copia y la
       siguiente apertura sin red los echaba en falta. Aqui, con la cache
       vacia del todo (y la app pidiendo sus figuras al worker): lo que pasa
       en la primera visita o si el navegador desaloja la cache */
    const modoDe=a=>a==="./"||a==="index.html"?"navigate":a.endsWith(".webmanifest")?"cors":"no-cors";
    test("todo guion propio que carga la página está en ASSETS: sin conexión no puede faltar el cuerpo ni la biblioteca",async()=>{
      const s=await montar({sinCopia:true}),h=await Pruebas.fuente(),l=[...h.matchAll(/\.src="([\w-]+\.js)"/g)].map(x=>x[1]);
      expect(l).toContain("anatomia.js");expect(l).toContain("biblioteca.js");expect(l.filter(x=>s.assets.indexOf(x)<0)).toEqual([]);});
    /* HU-94: el codigo va en app-<version>.js. El nombre cambia en cada version: asi una
       pagina nueva no arranca nunca con el codigo de la anterior guardado en el telefono */
    test("la página pide su código por el nombre de su versión, y ese archivo se guarda al instalar",async app=>{
      const s=await montar({sinCopia:true}),h=await (await fetch("../index.html",{cache:"no-store"})).text(),l=[...h.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
      expect(l).toEqual(["app-"+app.ev("VERSION").split(" ")[0]+".js"]);expect(s.assets).toContain(l[0]);expect(s.assets.filter(a=>/^app-/.test(a))).toEqual(l);});
    test("si el código no llega, la página lo dice y deja reintentar, en vez de quedarse muda",app=>{
      const g=app.doc.querySelector('script[src^="app-"]');expect(g.getAttribute("onerror")).toBe("faltaCodigo()");
      expect(g.getAttribute("onload")).toBe("hayCodigo()");
      app.w.faltaCodigo();const d=app.$(".sincod"),r=d.getBoundingClientRect(),pide=app.w.fetch,st=app.w.setTimeout,p=[];
      try{expect(d.getAttribute("role")).toBe("alert");expect(d.textContent).toContain("Tus datos siguen guardados");
        expect(d.querySelector("button").textContent).toBe("Reintentar");expect(d.querySelector("button").getBoundingClientRect().height>=44).toBe(true);
        expect([r.top,r.left,r.width,r.height]).toEqual([0,0,app.doc.documentElement.clientWidth,app.w.innerHeight]);
        /* recargar no basta: si el navegador guardo el error, lo repite. Antes, el archivo sin su cache */
        app.w.setTimeout=()=>0;app.w.fetch=(u,o)=>{p.push([u,o]);return new Promise(()=>{});};d.querySelector("button").click();
        expect(p).toEqual([[g.src,{cache:"reload"}]]);}finally{app.w.fetch=pide;app.w.setTimeout=st;app.w.hayCodigo();}
      expect(!!app.$(".sincod")).toBe(false);});
    test("si el código tarda, lo dice sin dar nada por perdido; si luego falla, lo cambia; y si llega, el aviso se va",async app=>{
      app.ev("esperaCod=setTimeout(()=>{window.__tarde=1;},30)");app.w.faltaCodigo();await app.espera(60);expect(app.w.__tarde).toBe(undefined);
      app.w.faltaCodigo(true);expect(app.texto(".sincod")).toContain("está tardando en descargarse");expect(app.texto(".sincod")).toContain("Tus datos siguen guardados");
      app.w.faltaCodigo();expect(app.$$(".sincod").length).toBe(1);expect(app.texto(".sincod")).toContain("no terminó de descargarse");
      app.w.hayCodigo();expect(app.$$(".sincod").length).toBe(0);app.w.hayCodigo();});
    test("con la caché vacía, la primera apertura con red vuelve a guardar todo ASSETS, y la siguiente sin red lo tiene",async()=>{
      const s=await montar({sinCopia:true});
      expect(s.assets).toContain("manifest.webmanifest");expect(s.assets).toContain("icon-192-v25.png");
      s.net.modo=d=>d.ok(new Response("v36 "+new URL(d.url).pathname));
      const ev=s.pedir("./");
      expect(await texto(ev)).toBe("v36 /rutina/");await fin(ev);
      /* la app pide la figura de lo que se ve */
      const evf=s.pedir("figs/dip.js","no-cors"),todo=s.assets.concat(["figs/dip.js"]);
      expect(await texto(evf)).toBe("v36 /rutina/figs/dip.js");await fin(evf);
      const faltan=[];
      for(const a of todo)if(await s.cs.lee(a)==null)faltan.push(a);
      expect(faltan).toEqual([]);
      /* la figura, en su caja: la de la version se borra con la siguiente */
      expect(await (await s.cs.open(s.figuras)).match("figs/dip.js")).toBeTruthy();
      /* cada cosa una sola vez: ni la app ni la figura se piden dos veces */
      const veces={};s.net.pedidas.forEach(d=>{veces[d.url]=(veces[d.url]||0)+1;});
      expect(Object.keys(veces).filter(u=>veces[u]>1)).toEqual([]);
      expect(Object.keys(veces).sort()).toEqual(todo.map(dir).sort());
      /* la siguiente apertura, sin red */
      s.net.modo=d=>d.no(new TypeError("Failed to fetch"));
      const ev2=s.pedir("./");expect(await texto(ev2)).toBe("v36 /rutina/");await fin(ev2);
      for(const a of todo){
        const e=s.pedir(a,modoDe(a));
        expect([a,await texto(e)]).toEqual([a,"v36 "+new URL(dir(a)).pathname]);}});

    test("con la caché entera, abrir la app no pide nada más que la app",async()=>{
      const s=await montar();s.net.modo=d=>d.ok(new Response("v36"));
      const ev=s.pedir("./");expect(await texto(ev)).toBe("v36");await fin(ev);
      expect(s.net.pedidas.map(d=>d.url)).toEqual([dir("./")]);});

    test("lo que falte se trae aparte: si un icono no llega, lo demás se guarda y se reintenta en la apertura siguiente",async()=>{
      const s=await montar({sinCopia:true});
      s.net.modo=d=>/icon-192/.test(d.url)?d.ok(new Response("caido",{status:503})):d.ok(new Response("v36 "+new URL(d.url).pathname));
      const ev=s.pedir("./");await texto(ev);await fin(ev);
      expect(await s.cs.lee("icon-192-v25.png")).toBe(null);
      expect(await s.cs.lee("manifest.webmanifest")).toBe("v36 /rutina/manifest.webmanifest");
      s.net.modo=d=>d.ok(new Response("v36 "+new URL(d.url).pathname));
      const ev2=s.pedir("./");await texto(ev2);await fin(ev2);
      expect(await s.cs.lee("icon-192-v25.png")).toBe("v36 /rutina/icon-192-v25.png");});

    /* lo que va cache primero (iconos, figuras): sin copia y sin red, la
       promesa rechazada salia como «Uncaught (in promise) TypeError: Failed
       to fetch»; el navegador tiene que recibir un error de red limpio */
    test("sin copia y sin red, un icono o las figuras reciben un error de red limpio",async()=>{
      const s=await montar({sinCopia:true});s.net.modo=d=>d.no(new TypeError("Failed to fetch"));
      for(const a of ["icon-192-v25.png","figs/dip.js","favicon.ico"]){
        const ev=s.pedir(a,"no-cors");await llega(ev);
        expect([a,ev.err]).toEqual([a,null]);
        expect([a,ev.r&&ev.r.type]).toEqual([a,"error"]);
        await fin(ev);}});

    /* HU-60: GitHub Pages da por bueno cada archivo 10 minutos. Recien publicada
       una version, la instalacion guardaba en la caja nueva el index.html de
       antes */
    test("instalar, completar la caché y pedir la app o el manifest no se fían de la caché HTTP",async()=>{
      const s=await montar(),con=d=>d.init.cache||d.req.cache;
      s.assets.forEach(a=>expect([a,(s.alInstalar.find(d=>d.url===dir(a))||{}).cache]).toEqual([a,"reload"]));
      for(const a of ["index.html","manifest.webmanifest"]){
        const ev=s.pedir(a,"cors"),d=s.net.ultima();
        expect([a,d.init.cache]).toEqual([a,"no-cache"]);
        d.ok(new Response("v36"));expect(await texto(ev)).toBe("v36");await fin(ev);}
      const t=await montar({sinCopia:true});t.net.modo=d=>d.ok(new Response("v36"));
      const ev=t.pedir("./");await texto(ev);await fin(ev);
      expect(t.net.pedidas).toHaveLength(t.assets.length);
      t.net.pedidas.filter(d=>d.url!==dir("./")).forEach(d=>expect([d.url,con(d)]).toEqual([d.url,"reload"]));});

    /* HU-60: en github.io el origen lo comparten todos los repos del usuario */
    test("al activarse quita las cajas viejas de la app y ninguna de otra app del mismo origen",async()=>{
      const s=await montar(),mia=(await s.cs.keys())[0];
      for(const k of ["mi-rutina-v1","otra-app-v3"])await (await s.cs.open(k)).put("x",new Response("x"));
      await s.activar();
      expect(await s.cs.keys()).toEqual([mia,"otra-app-v3"]);});

    /* v47: el boton de v46 vaciaba tambien la caja que se estaba instalando; al
       activarse se iba la ultima y sin red la app no abria */
    test("si la caja de la versión nueva no está entera, la vieja se queda y la app abre sin red; al completarse, se va",async()=>{
      const s=await montar(),mia=(await s.cs.keys())[0],vieja=await s.cs.open("mi-rutina-v1"),sin=d=>d.no(new TypeError("Failed to fetch"));
      for(const a of s.assets.concat("figuras.js"))await vieja.put(a,new Response("v34 "+a));
      await (await s.cs.open(s.figuras)).put("figs/dip.js",new Response("figura"));await s.cs.delete(mia);await s.activar();
      expect(await s.cs.keys()).toContain("mi-rutina-v1");
      s.net.modo=sin;const ev=s.pedir("./");expect(await texto(ev)).toBe("v34 ./");await fin(ev);
      expect(await s.cs.keys()).toContain("mi-rutina-v1");
      /* con red se completa la nueva y sobra la vieja (con los 2 MB de figuras.js de
         hasta v47); las figuras que ya habia siguen, sin bajarlas */
      s.net.modo=d=>d.ok(new Response("v35 "+new URL(d.url).pathname));s.net.pedidas.length=0;
      await fin(s.pedir("./"));await fin(s.pedir("./"));
      expect((await s.cs.keys()).sort()).toEqual([s.figuras,mia].sort());expect(await s.cs.lee("figuras.js")).toBe(null);
      s.net.pedidas.length=0;const ef=s.pedir("figs/dip.js","no-cors");expect(await texto(ef)).toBe("figura");await fin(ef);
      expect(s.net.pedidas).toHaveLength(0);
      s.net.modo=sin;const e2=s.pedir("./");expect(await texto(e2)).toBe("v35 /rutina/");await fin(e2);});
    test("mientras se instala otra versión no se quita ninguna caja, tampoco la suya",async()=>{
      const s=await montar(),mia=(await s.cs.keys())[0],pon=async k=>(await s.cs.open(k)).put("x",new Response("x"));
      await pon("mi-rutina-v1");await pon("mi-rutina-v99");s.net.modo=d=>d.ok(new Response("v35 "+new URL(d.url).pathname));
      for(const q of ["installing","waiting"]){s.reg[q]={};await fin(s.pedir("./"));expect([q,(await s.cs.keys()).length]).toEqual([q,3]);s.reg[q]=null;}
      await fin(s.pedir("./"));expect(await s.cs.keys()).toEqual([mia]);});
    test("las figuras guardadas no se van con la caja vieja, esté la nueva entera o a medias; las de una numeración anterior, sí",async()=>{
      const s=await montar(),mia=(await s.cs.keys())[0],pon=async(k,a)=>(await s.cs.open(k)).put(a,new Response(k+" "+a));
      await pon(s.figuras,"figs/dip.js");await pon("mi-rutina-v1","index.html");await pon("figuras-mi-rutina-0","figs/dip.js");
      await (await s.cs.open(mia)).delete("favicon.ico");await s.activar();
      expect((await s.cs.keys()).sort()).toEqual(["figuras-mi-rutina-0",s.figuras,"mi-rutina-v1",mia].sort());
      s.net.modo=d=>d.ok(new Response("v35 "+new URL(d.url).pathname));await fin(s.pedir("./"));
      expect((await s.cs.keys()).sort()).toEqual([s.figuras,mia].sort());expect(await s.cs.lee("figs/dip.js")).toBe(s.figuras+" figs/dip.js");});
    test("con dos cajas, la copia que sale es la de esta versión",async()=>{
      const s=await montar(),mia=(await s.cs.keys())[0],guardado={};
      for(const a of s.assets)guardado[a]=await s.cs.lee(a);
      /* la vieja, la primera de la lista */
      await s.cs.delete(mia);const vieja=await s.cs.open("mi-rutina-v1");for(const a of s.assets)await vieja.put(a,new Response("v34"));
      const nueva=await s.cs.open(mia);for(const a of s.assets)await nueva.put(a,new Response(guardado[a]));
      s.net.modo=d=>d.no(new TypeError("Failed to fetch"));
      const ev=s.pedir("./");expect(await texto(ev)).toBe("v35 /rutina/");await fin(ev);
      const ic=s.pedir("favicon.ico","no-cors");expect(await texto(ic)).toBe("v35 /rutina/favicon.ico");});

    /* HU-06a: el SDK del asistente va fuera de ASSETS (si su
       descarga fallara en install, el worker no se instalaria) y guardado en
       su primera descarga buena; despues sale de la cache, tambien sin red */
    test("el SDK del asistente (vendor/) no está en ASSETS, se guarda en su primera descarga buena y luego sale sin red",async()=>{
      const sdk="vendor/anthropic-sdk-1.24.0.js",s=await montar();
      expect(s.assets.some(a=>a.indexOf("vendor/")>=0)).toBe(false);
      expect(await s.cs.lee(sdk)).toBe(null);
      s.net.modo=d=>d.ok(new Response("sdk "+new URL(d.url).pathname));
      const ev=s.pedir(sdk,"cors");
      expect(await texto(ev)).toBe("sdk /rutina/"+sdk);await fin(ev);
      expect(await s.cs.lee(sdk)).toBe("sdk /rutina/"+sdk);
      s.net.modo=d=>d.no(new TypeError("Failed to fetch"));s.net.pedidas.length=0;
      const ev2=s.pedir(sdk,"cors");
      expect(await texto(ev2)).toBe("sdk /rutina/"+sdk);await fin(ev2);
      expect(s.net.pedidas).toHaveLength(0);
      /* una descarga mala (404) no se guarda */
      const s2=await montar({sinCopia:true});s2.net.modo=d=>d.ok(new Response("no",{status:404}));
      const ev3=s2.pedir(sdk,"cors");await llega(ev3);await fin(ev3);
      expect(await s2.cs.lee(sdk)).toBe(null);});

    test("si guardar las figuras falla (teléfono lleno), se entregan igual y no queda una promesa rechazada sin capturar",async()=>{
      const rech=[],h=e=>{rech.push(String(e.reason));e.preventDefault();};
      addEventListener("unhandledrejection",h);
      try{const s=await montar({sinCopia:true});
        s.cs.open=async()=>({put:async()=>{throw new DOMException("lleno","QuotaExceededError");}});
        s.net.modo=d=>d.ok(new Response("v36 figuras"));
        const ev=s.pedir("figs/dip.js","no-cors");
        expect(await texto(ev)).toBe("v36 figuras");await fin(ev);
        /* el aviso de promesa sin capturar llega en una tarea aparte */
        await new Promise(r=>setTimeout(r,50));}
      finally{removeEventListener("unhandledrejection",h);}
      expect(rech).toEqual([]);});

    /* HU-60: sin red no hay nada que buscar: se dice y no se recarga */
    [["sin red",()=>Promise.reject(new TypeError("Failed to fetch"))],
     ["con el servidor caído",()=>Promise.resolve(new Response("caido",{status:503}))],
     ["con una wifi que responde su propia página",()=>Promise.resolve(new Response("<html>Acepta las condiciones</html>"))]]
    .forEach(c=>test("«Buscar actualización» "+c[0]+" no quita nada, no recarga y lo dice",async app=>{
      const w=app.w,quitadas=[],pedidas=[],f0=w.fetch;
      w.caches.keys=()=>Promise.resolve(["mi-rutina-v34"]);
      w.caches.delete=k=>{quitadas.push(k);return Promise.resolve(true);};
      w.caches.open=()=>Promise.resolve({keys:()=>Promise.resolve([{url:"x"}]),
        delete:r=>{quitadas.push(r);return Promise.resolve(true);}});
      w.navigator.serviceWorker.getRegistration=()=>Promise.resolve(undefined);
      /* aqui no hay recarga que se lleve el doble: lo quita la prueba */
      w.fetch=(u,o)=>{pedidas.push([String(u),(o||{}).cache]);return c[1]();};
      app.ajuste("acerca");
      const b=app.$$("#settings button").find(x=>x.textContent.indexOf("Buscar actualización")>=0),antes=b.innerHTML;
      w.__antes=true;
      try{await w.forceUpdate(b);}finally{w.fetch=f0;}
      expect(app.$("#toast").classList.contains("show")).toBe(true);
      expect(app.$("#toast").textContent).toContain("Sin conexión");
      expect(b.innerHTML).toBe(antes);
      /* la recarga del boton tarda 300 ms */
      await new Promise(r=>setTimeout(r,500));
      expect(app.w.__antes).toBe(true);
      expect(quitadas).toEqual([]);
      /* sw.js no se guarda en ninguna caja: si llega, llego de la red */
      expect(pedidas).toEqual([["sw.js","no-store"]]);}));

    test("«Buscar actualización» no quita ninguna copia, espera a que la versión nueva termine de instalarse y recarga",async app=>{
      /* CacheStorage y los registros son dobles dentro de la app (ver arriba
         el tiempo virtual); se van solos con la recarga */
      const w=app.w,cajas=new Set(["mi-rutina-v33","otra-app-v3"]),buscadas=[];let quitadas=0;
      w.caches.keys=()=>Promise.resolve(Array.from(cajas));
      w.caches.delete=()=>{quitadas++;return Promise.resolve(true);};
      w.caches.open=()=>Promise.resolve({keys:()=>Promise.resolve([{url:"x"}]),delete:()=>{quitadas++;return Promise.resolve(true);}});
      const sw=new EventTarget();sw.state="installing";
      w.navigator.serviceWorker.getRegistration=()=>Promise.resolve({installing:sw,update:()=>{buscadas.push(1);return Promise.resolve();}});
      /* otra app del mismo origen, con una version esperando: ni se mira */
      w.navigator.serviceWorker.getRegistrations=()=>Promise.resolve([{waiting:Object.assign(new EventTarget(),{state:"installed"}),update:()=>{buscadas.push("ajena");return Promise.resolve();}}]);
      app.ajuste("acerca");
      const b=app.$$("#settings button").find(x=>x.textContent.indexOf("Buscar actualización")>=0);
      expect(b).toBeTruthy();
      w.__antes=true;const recarga=app.cargo();b.click();
      await app.espera(1500);expect(app.w.__antes).toBe(true);expect(b.textContent).toBe("Actualizando…");
      sw.state="activated";sw.dispatchEvent(new Event("statechange"));
      await recarga;await app.listo();
      expect(quitadas).toBe(0);
      /* tambien pidio al navegador que mire si hay un sw.js nuevo */
      expect(buscadas).toHaveLength(1);
      expect(app.w.__antes).toBe(undefined);});

    test("esperar a la versión nueva acaba también si no se puede instalar, y nunca pasa de 20 s",async app=>{
      const w=app.w,st=w.setTimeout,plazos=[],sigue=async p=>{let ya=false;p.then(()=>{ya=true;});await asentar();return ya;};
      const sw=()=>Object.assign(new EventTarget(),{state:"installing"}),falla=sw(),colgada=sw();
      w.setTimeout=(f,ms)=>{plazos.push({f:f,ms:ms});return 0;};
      try{expect(w.instalada({})).toBe(null);
        const a=w.instalada({installing:falla});expect(await sigue(a)).toBe(false);
        falla.state="redundant";falla.dispatchEvent(new Event("statechange"));expect(await sigue(a)).toBe(true);
        const b=w.instalada({waiting:colgada});expect(await sigue(b)).toBe(false);
        expect(plazos.map(x=>x.ms)).toEqual([20000,20000]);plazos[1].f();expect(await sigue(b)).toBe(true);
      }finally{w.setTimeout=st;}});
  });
})();
