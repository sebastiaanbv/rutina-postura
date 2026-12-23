/* Mini marco de pruebas de Mi Rutina. Sin dependencias.

   escenario(nombre, semilla, () => { test(...); ... })
     semilla: objeto {clave rp_*: valor} o funcion que lo devuelve. Antes de
     las pruebas del escenario se vacia localStorage, se siembra y se carga la
     app de cero en un iframe del mismo origen.
   test(nombre, async app => { ... })      prueba normal (async permitido)
   test.skip(nombre, motivo, fn)           conocida: se reporta, no corre
   test.pintado(nombre, fn)                necesita que el navegador pinte de verdad
     (desplazamiento suave, requestAnimationFrame): run.py la corre con el reloj real
   test.omitir(motivo)                     dentro de una prueba: este entorno no
     puede medir lo que mide (el reloj virtual de run.py); sale omitida con su motivo
   await app.enZona("Europe/Madrid", fn, "2026-11-04T12:30:00Z")
     corre fn con la app en esa zona horaria (y ese reloj, opcional)
   Pruebas.conReloj("UTC", "2026-10-01T10:00:00Z", Fixtures.dueno)
     genera un juego de datos como si hoy fuera ese dia (en esa zona)
   await Pruebas.tiempoReal(async () => { ... })
     corre fn sin que el reloj virtual de la CI salte (CacheStorage de verdad)
   expect(x).toBe / toEqual / toBeCloseTo / toBeTruthy / toBeFalsy / toContain /
     toBeGreaterThan / toBeLessThan / toMatch / toHaveLength, y .not delante.

   Toda prueba falla tambien si la app registro un error (excepcion, promesa
   rechazada sin capturar, console.error, recurso que no carga) mientras corria. */
(function(G){
  "use strict";
  const escenarios=[];let actual=null;
  function escenario(nombre,semilla,cuerpo){const e={nombre:nombre,semilla:semilla,pruebas:[]};
    escenarios.push(e);const prev=actual;actual=e;try{cuerpo();}finally{actual=prev;}}
  function test(nombre,fn){if(!actual)throw new Error("test() fuera de un escenario: "+nombre);
    actual.pruebas.push({nombre:nombre,fn:fn});}
  test.skip=function(nombre,motivo,fn){if(!actual)throw new Error("test.skip() fuera de un escenario: "+nombre);
    actual.pruebas.push({nombre:nombre,fn:fn,omitida:motivo||"sin motivo"});};
  test.pintado=function(nombre,fn){test(nombre,fn);actual.pruebas[actual.pruebas.length-1].pintado=true;};
  test.omitir=function(motivo){const e=new Error(motivo||"sin motivo");e.omitir=true;throw e;};

  /* ---- aserciones ---- */
  /* comparacion estructural que no depende del "realm": los objetos que vienen
     del iframe no son instanceof Array/Object del arnes */
  function canon(v){
    if(Array.isArray(v))return v.map(canon);
    if(v&&typeof v==="object"){const o={};Object.keys(v).sort().forEach(k=>{if(v[k]!==undefined)o[k]=canon(v[k]);});return o;}
    return v;}
  function fmt(v){if(v===undefined)return "undefined";if(typeof v==="number"&&!isFinite(v))return String(v);
    try{const s=JSON.stringify(canon(v));return s.length>400?s.slice(0,400)+"…":s;}catch(e){return String(v);}}
  function expect(real){
    const api=neg=>{const ok=(cond,msg)=>{if(!!cond===neg)throw new Error((neg?"[not] ":"")+msg);};
      return {
        toBe:esp=>ok(Object.is(real,esp),"esperaba "+fmt(esp)+", llego "+fmt(real)),
        toEqual:esp=>ok(JSON.stringify(canon(real))===JSON.stringify(canon(esp)),"esperaba "+fmt(esp)+"\n          llego    "+fmt(real)),
        toBeCloseTo:(esp,dec)=>{const d=dec==null?2:dec;ok(typeof real==="number"&&Math.abs(real-esp)<Math.pow(10,-d)/2,
          "esperaba ~"+esp+" ("+d+" decimales), llego "+fmt(real));},
        toBeTruthy:()=>ok(!!real,"esperaba algo verdadero, llego "+fmt(real)),
        toBeFalsy:()=>ok(!real,"esperaba algo falso, llego "+fmt(real)),
        toContain:x=>ok(real!=null&&real.indexOf(x)>=0,fmt(real)+" no contiene "+fmt(x)),
        toBeGreaterThan:x=>ok(real>x,"esperaba > "+x+", llego "+fmt(real)),
        toBeLessThan:x=>ok(real<x,"esperaba < "+x+", llego "+fmt(real)),
        toMatch:re=>ok(re.test(String(real)),fmt(real)+" no casa con "+re),
        toHaveLength:n=>ok(real!=null&&real.length===n,"esperaba largo "+n+", llego "+(real==null?real:real.length)+": "+fmt(real))};};
    const o=api(false);o.not=api(true);return o;}

  /* ---- reloj anclado ----
     El arnes y la app (prelude.js toma de aqui el mismo desfase) marcan hoy a
     las 12:00 locales y avanzan desde ahi, sea la hora que sea al correr: una
     prueba no puede pasar de dia ni caer en ayer por la hora de la corrida.
     La que necesita otra hora la pone ella (app.enZona, Pruebas.conReloj) */
  const desfaseReloj=(()=>{const d=new Date(),t=d.getTime();d.setHours(12,0,0,0);return d.getTime()-t;})();
  G.Date=(Base=>class extends Base{constructor(...a){if(a.length)super(...a);else super(Base.now()+desfaseReloj);}
    static now(){return Base.now()+desfaseReloj;}})(G.Date);

  /* ---- utilidades de tiempo ---- */
  const espera=ms=>new Promise(r=>setTimeout(r,ms||0));
  async function hasta(cond,ms,que){const fin=Date.now()+(ms||5000);
    for(;;){let v;try{v=cond();}catch(e){v=false;}if(v)return v;
      if(Date.now()>fin)throw new Error("tiempo agotado esperando "+(que||"una condicion"));await espera(25);}}
  function conTope(p,ms,que){let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error("tiempo agotado ("+ms+" ms): "+que)),ms);})])
    .finally(()=>clearTimeout(t));}
  /* con el tiempo virtual de run.py (--virtual-time-budget), en cuanto la
     pagina no tiene nada que hacer el reloj salta al siguiente temporizador.
     Lo que habla con el proceso del navegador sin pasar por la red (la
     CacheStorage de verdad) tarda tiempo real, y el salto llega antes: al tope
     de 20 s de la prueba. Retenerlo con una peticion pendiente, como hace
     prelude.js con FileReader, aqui no sirve: mientras la red retiene el reloj,
     Chrome tampoco entrega las respuestas de la cache. Lo que si sirve es no
     dejar la pagina ociosa: un bucle de mensajes mientras corre fn. Asi el
     reloj avanza a unas pocas veces el tiempo real, sin saltos, y la cache
     contesta en unos ms. El bucle para al terminar fn, o al pasar el tope de
     la prueba si fn no termina nunca. Con tiempo real (Playwright) no cambia
     nada. */
  async function tiempoReal(fn){const ch=new MessageChannel(),t0=performance.now();let vivo=true;
    ch.port1.onmessage=()=>{if(vivo&&performance.now()-t0<21000)ch.port2.postMessage(0);};
    ch.port2.postMessage(0);
    try{return await fn();}finally{vivo=false;ch.port1.close();}}

  /* ---- zona horaria emulada ----
     El navegador corre en la zona del equipo (UTC en CI, sin cambios de
     hora), y un fallo que solo sale con horario de verano pasaria siempre.
     fechaEnZona devuelve un Date cuyo instante es el de siempre (getTime,
     toISOString, restas) pero cuyas cuentas locales (getDate, setHours,
     new Date(a,m,d), "AAAA-MM-DDTHH:MM", Date.parse) se hacen en la zona IANA
     indicada, con Intl. ahora (ms, opcional) fija el reloj. */
  function fechaEnZona(Base,zona,ahora){
    const f=new Intl.DateTimeFormat("en-US",{timeZone:zona,hourCycle:"h23",year:"numeric",month:"numeric",
      day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"});
    const P=Base.prototype,tv=d=>P.getTime.call(d);
    /* hora local menos UTC, en ms, en el instante t */
    function desfase(t){if(!isFinite(t))return 0;const s=t-((t%1000)+1000)%1000,p={};
      f.formatToParts(new Base(s)).forEach(x=>{p[x.type]=+x.value;});
      return Base.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-s;}
    /* instante de una hora local L (los campos locales leidos como UTC). Si
       esa hora se repite gana la primera; si se salta, avanza con el desfase
       de antes del cambio, como hace Date */
    function instante(L){if(!isFinite(L))return NaN;
      const a=L-desfase(L-864e5),b=L-desfase(L+864e5),ok=t=>t+desfase(t)===L;
      if(ok(a)&&ok(b))return Math.min(a,b);
      return ok(b)?b:a;}
    function valor(a){if(!a.length)return ahora!=null?ahora:Base.now();
      if(a.length>1)return instante(Base.UTC.apply(null,a));
      const v=a[0];if(typeof v!=="string")return +v;
      const m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.(\d+))?)?$/.exec(v);
      return m?instante(Base.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0),+(m[7]||"0").padEnd(3,"0").slice(0,3)))
        :Base.parse(v);}
    /* los campos locales, como un Date que se lee con getUTC* */
    const loc=d=>new Base(tv(d)+desfase(tv(d)));
    const fijar=(d,cambio)=>{const l=loc(d);cambio(l);return P.setTime.call(d,instante(tv(l)));};
    class FechaZona extends Base{
      constructor(...a){super(valor(a));}
      static now(){return ahora!=null?ahora:Base.now();}
      static parse(s){return valor([String(s)]);}
      getFullYear(){return loc(this).getUTCFullYear();}
      getMonth(){return loc(this).getUTCMonth();}
      getDate(){return loc(this).getUTCDate();}
      getDay(){return loc(this).getUTCDay();}
      getHours(){return loc(this).getUTCHours();}
      getMinutes(){return loc(this).getUTCMinutes();}
      getSeconds(){return loc(this).getUTCSeconds();}
      getMilliseconds(){return loc(this).getUTCMilliseconds();}
      getTimezoneOffset(){return -desfase(tv(this))/6e4;}
      setFullYear(...a){return fijar(this,l=>l.setUTCFullYear(...a));}
      setMonth(...a){return fijar(this,l=>l.setUTCMonth(...a));}
      setDate(...a){return fijar(this,l=>l.setUTCDate(...a));}
      setHours(...a){return fijar(this,l=>l.setUTCHours(...a));}
      setMinutes(...a){return fijar(this,l=>l.setUTCMinutes(...a));}
      setSeconds(...a){return fijar(this,l=>l.setUTCSeconds(...a));}
      setMilliseconds(...a){return fijar(this,l=>l.setUTCMilliseconds(...a));}
      toLocaleString(l,o){return P.toLocaleString.call(this,l,Object.assign({timeZone:zona},o));}
      toLocaleDateString(l,o){return P.toLocaleDateString.call(this,l,Object.assign({timeZone:zona},o));}
      toLocaleTimeString(l,o){return P.toLocaleTimeString.call(this,l,Object.assign({timeZone:zona},o));}}
    return FechaZona;}

  /* corre fn (sincrona) con el Date del arnes en esa zona y con el reloj
     parado en ahora ("2026-10-01T10:00:00Z"): un juego de Fixtures, que cuenta
     sus fechas desde hoy, sale como si hoy fuera ese dia. Al terminar vuelve
     el Date de siempre */
  function conReloj(zona,ahora,fn){const Base=G.Date;G.Date=fechaEnZona(Base,zona,Base.parse(ahora));
    try{return fn();}finally{G.Date=Base;}}

  /* ---- la app en su iframe ---- */
  G.__erroresApp=[];
  const SRC="../index.html?__pruebas=1";
  const app={
    frame:null,marca:0,largo:false,sinDib:false,
    get w(){return this.frame&&this.frame.contentWindow;},
    get doc(){return this.frame&&this.frame.contentDocument;},
    /* const/let de la app no cuelgan de window: se leen y escriben con eval
       dentro del iframe (curRoutine, EX, ROUTINES, SECDOSE, VERSION...) */
    ev(expr){return this.w.eval(expr);},
    $(sel){return this.doc.querySelector(sel);},
    $$(sel){return Array.from(this.doc.querySelectorAll(sel));},
    texto(sel){const el=this.$(sel);return el?el.textContent.replace(/\s+/g," ").trim():"";},
    activa(){const v=this.$(".view.active");return v?v.id:null;},
    /* claves rp_* de este origen: el arnes y la app comparten localStorage */
    /* sin las rp_ui_*, que son de la pantalla y no de la persona (HU-77): ni van
       en la copia ni cuentan como datos */
    claves(){return Object.keys(localStorage).filter(k=>k.indexOf("rp_")===0&&k.indexOf("rp_ui_")!==0).sort();},
    foto(){const o={};this.claves().forEach(k=>{o[k]=localStorage.getItem(k);});return o;},
    leer(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return undefined;}},
    /* __largo y __sinDibujo: con el programa de antes de HU-144 y con 25 ejercicios
       sin dibujo (Fixtures.largo, Fixtures.sinDibujo), tambien al recargar
       y si la prueba la arranca otra vez.
       __crudo: {clave:"texto tal cual"} para sembrar valores que no son JSON */
    sembrar(datos){localStorage.clear();const d=typeof datos==="function"?datos():(datos||{});
      Object.keys(d).forEach(k=>{if(k==="__largo"||k==="__sinDibujo")return;if(k==="__crudo")Object.keys(d[k]).forEach(c=>localStorage.setItem(c,d[k][c]));
        else localStorage.setItem(k,JSON.stringify(d[k]));});},
    /* deja la memoria de la app como recien arrancada sin recargar. Tambien
       el candado de "Registrar serie" (HU-78): sin esto, el primer toque tras
       reiniciar caia en los 300 ms de la serie de antes y no contaba */
    /* como si la persona hubiera esperado a que el guiado vuelva a oir
       (DOBLE_MS, HU-25; y la app entera, al irse «Más» por uno de sus botones): para las pruebas que registran series seguidas y no
       tratan de toques repetidos. Las que si, esperan de verdad */
    calma(){this.ev("barraT=pintadoT=dolorT=sordoT=avisoT=-Infinity");},
    /* como si la animacion en curso (la hoja que sube) ya hubiera acabado: para
       las pruebas que miden donde queda, en el mismo turno. Lo que no tiene
       fin se deja como esta */
    quieto(){this.doc.getAnimations().forEach(a=>{if(isFinite(a.effect.getComputedTiming().endTime))a.finish();});},
    /* «Más» de la serie (HU-83). mas(): lo que pinta la hoja para el paso de ahora,
       sin abrirla, para lo que solo se lee; mas(sel), eso dentro. abreMas(): la
       abre como la persona y devuelve su cuerpo, para tocar o escribir en ella */
    mas(sel){const d=this.doc.createElement("div");d.innerHTML=this.ev("masHTML(steps[stepi])");return sel?d.querySelector(sel):d;},
    masTexto(sel){const el=this.mas(sel||"");return el?el.textContent.replace(/\s+/g," ").trim():"";},
    abreMas(){if(!this.$("#masov.show")){this.calma();this.$("#masBtn").click();this.calma();}return this.$("#masBody");},
    async cierraMas(){this.calma();this.$("#masov .ovpie button").click();
      await hasta(()=>!this.$("#masov.show"),3000,"que se cierre «Más»");this.calma();},
    reiniciarMemoria(){if(this.$("#masov.show"))this.w.cierraHoja("masov");
      this.ev("sessionLog={};sessionLogKey=null;curRoutine=null;sessCommitted=0;curRir=null;clearTimer();serieT=-Infinity;pintadoT=-Infinity;barraT=-Infinity;dolorT=-Infinity");this.ev("typeof sordoT!=='undefined'&&(sordoT=-Infinity)");
      /* Progreso: la vista elegida y lo que se desplego (HU-81) */
      this.ev("progV=null;ejTodos=false;document.querySelectorAll('#progBody details').forEach(d=>{d.open=false;});Object.keys(progAb).forEach(k=>delete progAb[k])");},
    /* Progreso son tres vistas y solo se pinta la elegida (HU-81). Pinta esa y
       da su #progBody */
    progreso(v){this.ev('progV="'+v+'"');this.w.renderProgress();return this.$("#progBody");},
    /* un bloque, en la vista que lo lleve, o null si no sale: quien prueba lo
       que dice no tiene que saber donde esta. Lo de donde va cada uno tiene su
       prueba en pruebas_progreso.js */
    bloqueProg(id){for(const v of ["resumen","ejercicios","cuerpo"]){const e=this.progreso(v).querySelector("#"+id);if(e)return e;}
      this.progreso("resumen");return null;},
    /* las tres, una tras otra, en una copia suelta: para lo que vale en toda la
       pantalla. Deja pintada Resumen */
    progresoEntero(){const d=this.doc.createElement("div");
      ["cuerpo","ejercicios","resumen"].forEach(v=>{const c=this.progreso(v).cloneNode(true);c.removeAttribute("id");d.prepend(c);});return d;},
    cargo(){const f=this.frame;return new Promise(r=>f.addEventListener("load",r,{once:true}));},
    /* extra: lo que se anade a la URL, p. ej. "#retomar" (con lo que sw.js
       abre la app al tocar el aviso de fin de descanso) */
    async arrancar(semilla,extra){this.destruir();const d=(typeof semilla==="function"?semilla():semilla)||{};if(d.__largo)this.largo=true;if(d.__sinDibujo)this.sinDib=true;this.sembrar(d);
      const f=document.createElement("iframe");f.id="app";f.title="Mi Rutina";
      f.style.cssText="width:400px;height:800px;border:1px solid #ccc";
      this.frame=f;const c=this.cargo();f.src=SRC+(this.largo?"&largo=1":"")+(this.sinDib?"&sindibujo=1":"")+(extra||"");document.getElementById("zona").appendChild(f);
      await conTope(c,30000,"carga de index.html");await this.listo();},
    async recargar(){const c=this.cargo();this.w.location.reload();await conTope(c,30000,"recarga");await this.listo();},
    async listo(){if(!this.w.__errores)throw new Error("la app cargo sin tests/prelude.js: corre las pruebas con python tests/run.py");
      await hasta(()=>this.doc.readyState==="complete"&&typeof this.w.renderHome==="function",10000,"que la app arranque");
      this.sinGuardaAlEntrar();await espera(50);},
    /* entrar en el guiado no recibe toques 300 ms (el segundo de un toque
       doble; 700 en el boton fijo, HU-25). Las pruebas que entran por codigo y no tocando un boton no son
       un toque doble: para ellas se suelta. Con un toque (event en curso) la
       guarda queda como en la app */
    sinGuardaAlEntrar(){const w=this.w;if(w.__sinGuarda||typeof w.enterGuided!=="function")return;w.__sinGuarda=true;
      const entra=w.enterGuided,ev=c=>this.ev(c);
      w.enterGuided=function(from){const r=entra(from);if(!w.event)ev("pintadoT=-Infinity;barraT=-Infinity;dolorT=-Infinity");return r;};},
    /* Ajustes por la lista y, con t, por la fila de ese tema (HU-80), como con el
       dedo. ajustes(): los temas que la lista ofrece ahora */
    ajuste(t){this.ev("sordoT=hojaT=-Infinity");
      if(this.activa()==="settings"&&this.ev("ajTema"))this.ev("history.replaceState({v:'settings'},'');verAjuste(null,true)");
      else this.$('#nav .tab[data-v="settings"]').click();
      if(!t)return;const f=this.$('#setBody .ajfila[data-t="'+t+'"]');if(!f)throw new Error("Ajustes no ofrece «"+t+"»");
      f.click();this.ev("sordoT=-Infinity");},
    ajustes(){this.ajuste();return this.$$("#setBody .ajfila[data-t]").map(f=>f.dataset.t);},
    destruir(){if(this.frame){try{this.ev("clearTimer()");}catch(e){}this.frame.remove();this.frame=null;}},
    /* corre fn con la app en otra zona horaria (y el reloj en ahora, si se da:
       "2026-11-04T12:30:00Z"); al terminar vuelve el Date de siempre */
    async enZona(zona,fn,ahora){const w=this.w,Base=w.Date;
      w.Date=fechaEnZona(Base,zona,ahora==null?null:Base.parse(ahora));
      try{return await fn();}finally{w.Date=Base;}},
    marcarErrores(){this.marca=G.__erroresApp.length;},
    /* los que se entregan quedan vistos; los que caen entre pruebas (al
       destruir un iframe, un temporizador tardio) salen al final como sueltos */
    erroresNuevos(){const n=G.__erroresApp.slice(this.marca);n.forEach(e=>{e.visto=true;});return n;},
    espera:espera,hasta:hasta};

  /* ---- ejecucion y publicacion ---- */
  const res={terminado:false,inicio:new Date().toISOString(),agente:navigator.userAgent,pruebas:[],errores_arnes:[]};
  G.addEventListener("error",e=>{res.errores_arnes.push(String(e.message)+" @ "+(e.filename||"").split("/").pop()+":"+e.lineno);publicar();});
  G.addEventListener("unhandledrejection",e=>{const r=e.reason;res.errores_arnes.push("promesa: "+(r&&r.message||r));publicar();});
  /* reloj_ms: el reloj (virtual en run.py) que lleva gastado el arnes, para
     ver si se acerca al presupuesto aunque no termine */
  function publicar(){res.reloj_ms=Math.round(performance.now());let el=document.getElementById("results");
    if(!el){el=document.createElement("script");el.type="application/json";el.id="results";document.body.appendChild(el);}
    el.textContent=JSON.stringify(res).replace(/</g,"\\u003c");
    const ul=document.getElementById("lista");if(!ul)return;
    ul.innerHTML=res.pruebas.map(p=>`<li class="${p.estado}"><b>${p.estado}</b> ${esc(p.escenario)} › ${esc(p.nombre)}`
      +(p.error?`<pre>${esc(p.error)}</pre>`:"")+(p.motivo?`<pre>${esc(p.motivo)}</pre>`:"")+`</li>`).join("");
    const st=document.getElementById("estado");
    if(st){const f=res.pruebas.filter(p=>p.estado==="falla").length;
      st.textContent=(res.terminado?"Terminado":"Corriendo…")+" · "+res.pruebas.length+" pruebas · "+f+" fallan";}}
  function esc(s){return String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));}
  function describeErr(errs){return errs.map(e=>e.tipo+": "+e.msg.split("\n").slice(0,4).join("\n    ")).join("\n");}

  async function correr(){const t0=performance.now();
    const filtro=(new URLSearchParams(location.search).get("filtro")||"").toLowerCase();
    /* ?pintado=no|solo (run.py): las test.pintado van aparte, sin reloj virtual.
       Sin el parametro (a mano, Playwright) corren todas */
    const pintado=new URLSearchParams(location.search).get("pintado");
    const coincide=e=>e.pruebas.filter(p=>(!pintado||!!p.pintado===(pintado==="solo"))
      &&(!filtro||(e.nombre+" › "+p.nombre).toLowerCase().indexOf(filtro)>=0));
    /* sin reloj virtual, --dump-dom vuelca la pagina al cargar: una imagen que
       no contesta retiene la carga hasta que terminan las pruebas */
    let reten=null;
    const retiene=()=>{if(res.terminado)return;reten=new Image();reten.onerror=retiene;reten.src="/__retener?"+Date.now();};
    if(pintado==="solo")retiene();
    /* ?parte=i/n (run.py --partes n): cada escenario arranca la app de cero, asi
       que se reparten enteros, cada uno a la parte que lleva menos pruebas.
       total son las de todas las partes: run.py comprueba que no falte ninguna */
    const [parte,partes]=(new URLSearchParams(location.search).get("parte")||"1/1").split("/").map(Number);
    const carga=Array(partes).fill(0),mias=new Set();res.total=0;
    escenarios.forEach(e=>{const n=coincide(e).length;if(!n)return;const i=carga.indexOf(Math.min(...carga));
      carga[i]+=n;res.total+=n;if(i===parte-1)mias.add(e);});
    const elige=e=>mias.has(e)?coincide(e):[];
    /* lo que va a correr: si el arnes no termina, run.py lista lo que falto */
    res.plan=[];escenarios.forEach(e=>elige(e).forEach(p=>res.plan.push(e.nombre+" › "+p.nombre)));
    publicar();
    for(const e of escenarios){
      const sel=elige(e);
      if(!sel.length)continue;
      let fallo=null;app.marcarErrores();const ta=performance.now();
      app.largo=app.sinDib=false;try{await app.arrancar(e.semilla);await espera(150);}catch(err){fallo=err;}
      const errs=app.erroresNuevos();
      if(fallo||errs.length)res.pruebas.push({escenario:e.nombre,nombre:"(arranque de la app)",estado:"falla",
        ms:Math.round(performance.now()-ta),error:(fallo?String(fallo.stack||fallo):"")+(errs.length?"\nerrores en la app:\n"+describeErr(errs):"")});
      for(const p of sel){
        const r={escenario:e.nombre,nombre:p.nombre,estado:"ok",ms:0};
        /* una conocida se corre igual, sin contar: su fallo queda como evidencia
           del bug, y si un dia pasa es que se arreglo y toca quitarle el skip */
        if(p.omitida){r.estado="omitida";r.motivo=p.omitida;
          if(!fallo&&p.fn){app.marcarErrores();
            try{await conTope(Promise.resolve().then(()=>p.fn(app)),20000,p.nombre);await espera(30);
              const ne=app.erroresNuevos();r.evidencia=ne.length?"errores en la app:\n"+describeErr(ne):"YA PASA: quita test.skip";}
            catch(err){const ne=app.erroresNuevos();
              r.evidencia=String(err&&err.message||err)+(ne.length?"\nerrores en la app:\n"+describeErr(ne):"");}}
          res.pruebas.push(r);publicar();continue;}
        if(fallo){r.estado="falla";r.error="la app no arranco en este escenario";res.pruebas.push(r);publicar();continue;}
        app.marcarErrores();const t=performance.now();
        try{await conTope(Promise.resolve().then(()=>p.fn(app)),20000,p.nombre);await espera(30);}
        catch(err){if(err&&err.omitir){r.estado="omitida";r.motivo=err.message;}
          else{r.estado="falla";r.error=String(err&&err.stack?err.message+"\n"+err.stack.split("\n").filter(l=>/^\s+at /.test(l)).slice(1,4).join("\n"):err);}
          /* si fallo con un «atras» a medias, destruir la app sin que acabe cuelga Chrome y no se ve ningun resultado */
          await espera(30);}
        const ne=app.erroresNuevos();
        if(ne.length){r.estado="falla";r.error=(r.error?r.error+"\n":"")+"errores en la app:\n"+describeErr(ne);}
        r.ms=Math.round(performance.now()-t);res.pruebas.push(r);publicar();}
      app.destruir();}
    await espera(100);
    res.errores_sueltos=G.__erroresApp.filter(e=>!e.visto).map(e=>e.tipo+": "+e.msg.split("\n")[0]);
    res.terminado=true;res.duracion_ms=Math.round(performance.now()-t0);publicar();
    if(reten)reten.src="data:,";}

  /* la pasada con menos movimiento (run.py, HU-70): el navegador va con
     --force-prefers-reduced-motion y la URL lo dice */
  const reducido=new URLSearchParams(location.search).get("reducido")==="1";
  /* el codigo de la app tal como lo ve quien lo lee: index.html con su app-<version>.js
     puesto en su sitio. Para las pruebas que miran el texto del programa */
  async function fuente(){
    const lee=a=>fetch("../"+a,{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(a+": "+r.status);return r.text();});
    const h=await lee("index.html"),m=/<script src="(app-[\w.-]+\.js)"[^>]*><\/script>/.exec(h);if(!m)return h;
    const c=await lee(m[1]);return h.replace(m[0],()=>"<script>\n"+c+"</script>");}

  G.Pruebas={reducido:reducido,fuente:fuente,escenario:escenario,test:test,expect:expect,app:app,correr:correr,espera:espera,hasta:hasta,tiempoReal:tiempoReal,conReloj:conReloj,desfaseReloj:desfaseReloj};
  G.escenario=escenario;G.test=test;G.expect=expect;
})(window);
