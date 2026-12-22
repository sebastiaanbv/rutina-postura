/* El asistente con Claude (HU-06a, HU-06b, HU-06i). Ninguna prueba toca la
   red: el SDK se simula con un cliente falso en __iaFalsa (iaCliente lo usa
   antes de cargar nada) y el preludio veta cualquier peticion a
   api.anthropic.com o al archivo vendor/anthropic-sdk-*: si una se escapa, la
   prueba falla. La unica que carga el SDK de verdad lo hace en la pagina del
   arnes, no en la app, y con un fetch de mentira que nunca sale. Datos
   inventados: ni la clave ni los textos son de nadie. */
(function(){
  const F=Fixtures;
  /* clave de mentira, sin la forma de una de verdad (ver la prueba del repo) */
  const CLAVE="prueba-0000-no-es-una-clave-abcd";
  const HOY_CONSENT={v:1,fecha:"2026-12-01"};
  /* un juego de datos con el asistente listo: clave, permiso vigente y lo demas */
  function conIA(base,aj,extra){const d=typeof base==="function"?base():Object.assign({},base||{});
    d.__crudo=Object.assign({},d.__crudo||{},{ia_clave:CLAVE});
    d.ia_ajustes=Object.assign({consentimiento:HOY_CONSENT},aj||{});
    return Object.assign(d,extra||{});}
  function mes(n){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-(n||0));
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");}
  const iaClaves=()=>Object.keys(localStorage).filter(k=>k.indexOf("ia_")===0).sort();
  const sinRed=(app,off)=>{const n=app.w.navigator;
    if(off)Object.defineProperty(n,"onLine",{configurable:true,get:()=>false});else delete n.onLine;
    app.w.dispatchEvent(new app.w.Event(off?"offline":"online"));};
  /* las clases de error del SDK, con sus mismos nombres y su misma herencia:
     la conexion caida y la cancelacion tambien son APIError */
  function errores(){
    class APIError extends Error{constructor(st,m){super(m||"error de prueba");this.status=st;}}
    const sub=(n,st)=>{const C=class extends APIError{constructor(m){super(st,m);}};Object.defineProperty(C,"name",{value:n});return C;};
    return {APIError:APIError,AuthenticationError:sub("AuthenticationError",401),PermissionDeniedError:sub("PermissionDeniedError",403),
      PaymentRequiredError:sub("PaymentRequiredError",402),RateLimitError:sub("RateLimitError",429),
      InternalServerError:sub("InternalServerError",500),APIConnectionError:sub("APIConnectionError",undefined),
      APIUserAbortError:sub("APIUserAbortError",undefined)};}
  /* el cliente falso con la forma del de verdad: messages.create,
     beta.messages.create y models.list. resp es la respuesta o una funcion
     (A, cuerpo, opciones) que la da; un Error se lanza */
  function falsa(app,resp){const A=errores(),f={llamadas:[],listas:0,Anthropic:A,resp:resp};
    const crea=via=>async(b,o)=>{f.llamadas.push({via:via,b:JSON.parse(JSON.stringify(b)),senal:!!(o&&o.signal)});
      const r=typeof f.resp==="function"?await f.resp(A,b,o):f.resp;if(r instanceof Error)throw r;return r;};
    f.cliente={messages:{create:crea("messages")},beta:{messages:{create:crea("beta")}},
      models:{list:async()=>{f.listas++;if(f.lista instanceof Error)throw f.lista;return {data:[]};}}};
    app.w.__iaFalsa=f;return f;}
  /* una respuesta de la API: por defecto con un bloque de razonamiento vacio
     antes del texto, como llegan de Opus */
  const resp=(json,o)=>{o=o||{};return {id:"msg_prueba",type:"message",role:"assistant",model:"claude-opus-5-6",
    content:(o.antes||[{type:"thinking",thinking:"",signature:"x"}])
      .concat(json===undefined?[]:[{type:"text",text:typeof json==="string"?json:JSON.stringify(json)}]),
    stop_reason:o.stop||"end_turn",stop_details:o.detalles||null,usage:o.usage||{input_tokens:1200,output_tokens:300}};};
  const tab=(app,v)=>app.$('.nav .tab[data-v="'+v+'"]').click();
  const boton=(app,txt,sel)=>app.$$((sel||"#setBody")+" button").find(b=>b.textContent.replace(/\s+/g," ").trim().indexOf(txt)>=0);
  const ultimoToast=app=>app.texto("#toast");
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    return app.w.__descargas[n];}
  function importar(app,texto){app.w.__respuestaConfirm=true;
    const f=new app.w.File([texto],"copia.json",{type:"application/json"}),input={files:[f],value:"copia.json"};
    app.w.importData(input);return input;}
  /* sondeo de lo que lanza iaPedir: el tipo del IaError, o "ok" */
  async function tipo(p){try{await p;return "ok";}catch(e){return e&&e.tipo||String(e);}}
  const pedido=o=>Object.assign({sistema:"Sistema fijo de prueba.",estable:"Catalogo estable.",variable:"Texto variable.",
    esquema:{type:"object",properties:{a:{type:"integer"}},required:["a"],additionalProperties:false},esfuerzo:"low",maxTokens:1000},o||{});

  escenario("Asistente · base: clave, permiso, modelo y gasto (HU-06a)",F.dueno,()=>{
    test("apagado de fábrica: sin clave no está disponible, Ajustes pide la clave y no se crea ninguna clave ia_",async app=>{
      expect(app.w.iaDisponible()).toBe(false);
      tab(app,"settings");
      expect(!!app.$("#iaClaveIn")).toBe(true);
      expect(app.texto("#iaEstado")).toBe("Apagado: falta la clave.");
      ["Clave de la API","Qué se envía","Modelo","Tope de gasto del mes"].forEach(t=>expect(app.texto("#setBody")).toContain(t));
      expect(iaClaves()).toEqual([]);});

    test("disponible solo con clave, permiso vigente, tope sin gastar y conexión",async app=>{
      const d=ajustes=>{app.sembrar(Object.assign(F.dueno(),ajustes));return app.w.iaDisponible();};
      expect(d(conIA({}))).toBe(true);
      expect(d({__crudo:{ia_clave:CLAVE}})).toBe(false);
      /* un permiso de otra version no vale: lo que se envia pudo cambiar */
      expect(d(conIA({},{consentimiento:{v:0,fecha:"2026-01-01"}}))).toBe(false);
      expect(d(conIA({},{tope_usd:5},{ia_gasto:{mes:mes(0),usd:5,llamadas:40,por_funcion:{}}}))).toBe(false);
      expect(d(conIA({},{tope_usd:0}))).toBe(false);
      /* el gasto de otro mes no cuenta */
      expect(d(conIA({},{tope_usd:5},{ia_gasto:{mes:mes(1),usd:9,llamadas:40,por_funcion:{}}}))).toBe(true);
      app.sembrar(conIA(F.dueno));sinRed(app,true);
      try{expect(app.w.iaDisponible()).toBe(false);}finally{sinRed(app,false);}
      expect(app.w.iaDisponible()).toBe(true);});

    test("la clave se guarda solo en ia_clave y después solo se ven sus 4 últimos caracteres",async app=>{
      app.sembrar(F.dueno());tab(app,"settings");
      app.$("#iaClaveIn").value="  "+CLAVE+" ";boton(app,"Guardar",".field:has(#iaClaveIn)").click();
      expect(localStorage.getItem("ia_clave")).toBe(CLAVE);
      expect(app.$("#setBody").innerHTML).not.toContain(CLAVE.slice(0,-4));
      expect(app.texto("#setBody")).toContain("····abcd");
      expect(!!app.$("#iaClaveIn")).toBe(false);
      expect(app.claves().some(k=>localStorage.getItem(k).indexOf(CLAVE)>=0)).toBe(false);});

    test("algo que no parece una clave no se guarda",async app=>{
      app.sembrar(F.dueno());tab(app,"settings");
      app.$("#iaClaveIn").value="hola que tal";boton(app,"Guardar",".field:has(#iaClaveIn)").click();
      expect(localStorage.getItem("ia_clave")).toBe(null);
      expect(ultimoToast(app)).toContain("no parece una clave");});

    test("«Probar clave» usa models.list y no gasta nada; con la clave revocada lo dice",async app=>{
      app.sembrar(conIA(F.dueno));tab(app,"settings");const f=falsa(app,resp({a:1}));
      boton(app,"Probar clave").click();
      await app.hasta(()=>ultimoToast(app).indexOf("La clave funciona")>=0,3000,"el aviso de la prueba");
      expect(f.listas).toBe(1);expect(f.llamadas).toHaveLength(0);
      expect(localStorage.getItem("ia_gasto")).toBe(null);
      f.lista=new f.Anthropic.AuthenticationError("revocada");
      boton(app,"Probar clave").click();
      await app.hasta(()=>ultimoToast(app).indexOf("La clave no funciona")>=0,3000,"el aviso de clave mala");
      expect(f.listas).toBe(2);expect(localStorage.getItem("ia_gasto")).toBe(null);
      delete app.w.__iaFalsa;});

    test("«Quitar clave» la borra de este teléfono y el asistente se apaga",async app=>{
      app.sembrar(conIA(F.dueno));tab(app,"settings");
      app.w.__respuestaConfirm=true;boton(app,"Quitar clave").click();app.w.__respuestaConfirm=false;
      expect(localStorage.getItem("ia_clave")).toBe(null);
      expect(app.w.iaDisponible()).toBe(false);
      expect(app.texto("#iaEstado")).toBe("Apagado: falta la clave.");
      expect(app.w.__dialogos.pop().msg).toContain("Consola");});

    test("el permiso: «Acepto» guarda versión y fecha, y retirarlo apaga el asistente",async app=>{
      app.sembrar(Object.assign(F.dueno(),{__crudo:{ia_clave:CLAVE}}));tab(app,"settings");
      expect(app.texto("#iaEstado")).toBe("Apagado: falta que aceptes lo que se envía.");
      /* lo que dice que se envia, en claro */
      ["el texto que dictas o escribes","la lista de ejercicios","la unidad de peso","ni tu historial","no es un profesional de la salud"]
        .forEach(t=>expect(app.texto("#setBody")).toContain(t));
      boton(app,"Acepto").click();
      const a=app.leer("ia_ajustes");
      expect(a.consentimiento.v).toBe(app.ev("IA_CONSENT"));expect(a.consentimiento.fecha).toBe(app.w.today());
      expect(app.w.iaDisponible()).toBe(true);
      boton(app,"Retirar el permiso").click();
      expect(app.w.iaDisponible()).toBe(false);expect(!!boton(app,"Acepto")).toBe(true);});

    test("el modelo: Opus 5.6 por defecto, los tres con su precio, y la elección se guarda por teléfono",async app=>{
      app.sembrar(conIA(F.dueno));tab(app,"settings");
      expect(app.w.iaModelo()).toBe("claude-opus-5-6");
      ["Opus 5.6 $4 / $20","Sonnet 5.6 $2 / $10","Haiku 5.5 $0,10 / $0,50"].forEach(t=>expect(app.texto("#setBody")).toContain(t));
      expect(boton(app,"Opus 5.6").getAttribute("aria-pressed")).toBe("true");
      boton(app,"Haiku 5.5").click();
      expect(app.leer("ia_ajustes").modelo).toBe("claude-haiku-5-5");
      expect(boton(app,"Haiku 5.5").getAttribute("aria-pressed")).toBe("true");
      /* uno que ya no existe vuelve al de defecto, sin romper nada */
      app.sembrar(conIA(F.dueno,{modelo:"claude-que-no-existe"}));
      expect(app.w.iaModelo()).toBe("claude-opus-5-6");});

    test("el tope: se escribe con coma decimal, lo que no es un número no se guarda, y se ve lo gastado",async app=>{
      app.sembrar(conIA(F.dueno,{},{ia_gasto:{mes:mes(0),usd:1.234,llamadas:3,por_funcion:{}}}));tab(app,"settings");
      expect(app.texto("#setBody")).toContain("Este mes: $1,23 de $10,00 · 3 llamadas");
      app.$("#iaTopeIn").value="5,5";boton(app,"Guardar",".field:has(#iaTopeIn)").click();
      expect(app.leer("ia_ajustes").tope_usd).toBe(5.5);
      app.$("#iaTopeIn").value="cinco";boton(app,"Guardar",".field:has(#iaTopeIn)").click();
      expect(app.leer("ia_ajustes").tope_usd).toBe(5.5);
      expect(ultimoToast(app)).toContain("Escribe el tope en dólares");});

    test("el contador suma con y sin caché, por función, y empieza de cero cada mes",async app=>{
      app.sembrar(conIA(F.dueno,{},{ia_gasto:{mes:mes(1),usd:7,llamadas:9,por_funcion:{}}}));
      expect(app.w.iaGasto().usd).toBe(0);
      app.w.iaSumarGasto("dictar","claude-opus-5-6",{input_tokens:1000,output_tokens:500});
      expect(app.w.iaGasto().usd).toBeCloseTo((1000*4+500*20)/1e6,9);
      app.w.iaSumarGasto("dictar","claude-opus-5-6",{input_tokens:100,output_tokens:500,cache_creation_input_tokens:2000,cache_read_input_tokens:0});
      app.w.iaSumarGasto("otra","claude-haiku-5-5",{input_tokens:100,output_tokens:100,cache_read_input_tokens:2000});
      const g=app.w.iaGasto(),esperado=(1000*4+500*20+100*4+500*20+2000*5)/1e6+(100*0.1+100*0.5+2000*0.01)/1e6;
      expect(g.usd).toBeCloseTo(esperado,9);expect(g.llamadas).toBe(3);expect(g.mes).toBe(mes(0));
      expect(g.por_funcion.dictar.llamadas).toBe(2);expect(g.por_funcion.otra.usd).toBeCloseTo(80/1e6,9);
      /* importes y llamadas, nada mas */
      expect(Object.keys(g).sort()).toEqual(["llamadas","mes","por_funcion","usd"]);});

    test("la copia de seguridad no lleva ia_*, importar no los toca, ni al deshacer un error, y borrarlo todo sí",async app=>{
      await app.arrancar(conIA(F.dueno,{},{ia_gasto:{mes:mes(0),usd:1,llamadas:1,por_funcion:{}}}));
      const antes=iaClaves().map(k=>[k,localStorage.getItem(k)]);
      expect(antes.map(x=>x[0])).toEqual(["ia_ajustes","ia_clave","ia_gasto"]);
      const d=await exportar(app),store=JSON.parse(d.texto).store;
      expect(Object.keys(store).some(k=>k.indexOf("ia_")===0)).toBe(false);
      expect(d.texto).not.toContain(CLAVE);
      /* restaurar falla a mitad (telefono lleno en rp_logs) y se vuelve atras */
      const S=app.w.Storage.prototype,orig=S.setItem;
      S.setItem=function(k,v){if(String(k)==="rp_logs")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{importar(app,d.texto);
        await app.hasta(()=>ultimoToast(app).indexOf("No cupo")>=0,5000,"el aviso de no cupo");}
      finally{S.setItem=orig;}
      expect(iaClaves().map(k=>[k,localStorage.getItem(k)])).toEqual(antes);
      importar(app,d.texto);
      await app.hasta(()=>ultimoToast(app).indexOf("Datos importados")>=0,5000,"el aviso de importado");
      expect(iaClaves().map(k=>[k,localStorage.getItem(k)])).toEqual(antes);
      await app.arrancar(conIA(F.dueno,{},{ia_gasto:{mes:mes(0),usd:1,llamadas:1,por_funcion:{}}}));
      app.w.__respuestaConfirm=true;app.w.wipe();app.w.__respuestaConfirm=false;
      expect(iaClaves()).toEqual([]);
      expect(app.w.__dialogos.find(x=>x.msg.indexOf("Esto borra TODO")===0).msg).toContain("la clave del asistente");});

    test("iaPedir: esfuerzo explícito, salida estructurada, caché del bloque estable y respaldo en Opus 5.6",async app=>{
      await app.arrancar(conIA(F.dueno));const f=falsa(app,resp({a:7}));
      expect(await app.w.iaPedir("dictar",pedido())).toEqual({a:7});
      const b=f.llamadas[0].b;
      expect(f.llamadas[0].via).toBe("beta");
      expect(b.model).toBe("claude-opus-5-6");
      expect(b.betas).toEqual(["server-side-fallback-2026-07-01"]);expect(b.fallbacks).toBe("default");
      expect(b.output_config).toEqual({effort:"low",format:{type:"json_schema",schema:pedido().esquema}});
      expect(b.thinking).toBe(undefined);
      expect(b.system).toEqual([{type:"text",text:"Sistema fijo de prueba."}]);
      /* lo estable primero y con cache_control; lo que cambia, al final y sin ella */
      expect(b.messages).toEqual([{role:"user",content:[{type:"text",text:"Catalogo estable.",cache_control:{type:"ephemeral"}},
        {type:"text",text:"Texto variable."}]}]);
      expect(b.max_tokens).toBe(1000);expect(f.llamadas[0].senal).toBe(false);
      expect(app.w.iaGasto().llamadas).toBe(1);});

    test("iaPedir con Sonnet 5.6 también lleva respaldo; con Haiku 5.5 va sin él",async app=>{
      await app.arrancar(conIA(F.dueno,{modelo:"claude-sonnet-5-6"}));let f=falsa(app,resp({a:1}));
      await app.w.iaPedir("dictar",pedido());
      expect(f.llamadas[0].via).toBe("beta");expect(f.llamadas[0].b.fallbacks).toBe("default");
      app.sembrar(conIA(F.dueno,{modelo:"claude-haiku-5-5"}));f=falsa(app,resp({a:1}));
      await app.w.iaPedir("dictar",pedido());
      const b=f.llamadas[0].b;
      expect(f.llamadas[0].via).toBe("messages");expect(b.model).toBe("claude-haiku-5-5");
      expect(b.fallbacks).toBe(undefined);expect(b.betas).toBe(undefined);
      expect(b.output_config.effort).toBe("low");});

    test("iaPedir: refusal, max_tokens, schema_enforcement_failed y JSON roto dan su error, se cobran y no escriben nada más",async app=>{
      await app.arrancar(conIA(F.dueno));const antes=JSON.stringify(app.foto());
      const casos=[[resp(undefined,{stop:"refusal",detalles:{category:null,explanation:"x"}}),"rechazo"],
        [resp('{"a":',{stop:"max_tokens"}),"cortada"],[resp('{"a":',{stop:"schema_enforcement_failed"}),"esquema"],
        [resp("{esto no es json"),"esquema"],[resp(undefined),"esquema"]];
      for(const [r,t] of casos){falsa(app,r);expect([t,await tipo(app.w.iaPedir("dictar",pedido()))]).toEqual([t,t]);}
      expect(app.w.iaGasto().llamadas).toBe(casos.length);
      expect(JSON.stringify(app.foto())).toBe(antes);});

    test("iaPedir lee el último bloque de texto: un bloque de respaldo antes no estorba",async app=>{
      await app.arrancar(conIA(F.dueno));
      falsa(app,resp({a:3},{antes:[{type:"thinking",thinking:""},{type:"fallback",from:{model:"claude-opus-5-6"},to:{model:"claude-opus-5-5"}},
        {type:"text",text:"no es json"}]}));
      expect(await app.w.iaPedir("dictar",pedido())).toEqual({a:3});});

    test("iaPedir: 401, 403, 402, 429, sin red, cancelado y 500 tienen cada uno su mensaje, sin el contenido del error",async app=>{
      await app.arrancar(conIA(F.dueno));const antes=JSON.stringify(app.foto());
      const f=falsa(app,null),A=f.Anthropic;
      const casos=[[new A.AuthenticationError("secreto"),"clave"],[new A.PermissionDeniedError("secreto"),"clave"],
        [new A.PaymentRequiredError("secreto"),"saldo"],[new A.APIError(402,"secreto"),"saldo"],
        [new A.RateLimitError("secreto"),"limite"],[new A.APIConnectionError("secreto"),"sinred"],
        [new A.APIUserAbortError("secreto"),"cancelado"],[new A.InternalServerError("secreto"),"servicio"]];
      for(const [e,t] of casos){f.resp=e;
        let err=null;try{await app.w.iaPedir("dictar",pedido());}catch(x){err=x;}
        expect([t,err&&err.tipo]).toEqual([t,t]);
        const m=app.w.iaMensaje(err);expect(m).not.toContain("secreto");expect(m).not.toContain("!");
        expect(m.charAt(0)).toBe(m.charAt(0).toUpperCase());}
      expect(new Set(["clave","saldo","limite","sinred","cancelado","servicio"].map(t=>app.ev("IA_MSG")[t])).size).toBe(6);
      expect(JSON.stringify(app.foto())).toBe(antes);expect(localStorage.getItem("ia_gasto")).toBe(null);});

    test("iaPedir no llama si no cabe en el tope, sin red, sin clave o sin permiso",async app=>{
      await app.arrancar(conIA(F.dueno,{tope_usd:0.05}));const f=falsa(app,resp({a:1}));
      /* 4000 de salida con Opus son 0,08 $: el peor caso no cabe en 0,05 */
      expect(await tipo(app.w.iaPedir("dictar",pedido({maxTokens:4000})))).toBe("tope");
      expect(await tipo(app.w.iaPedir("dictar",pedido({maxTokens:1000})))).toBe("ok");
      sinRed(app,true);
      try{expect(await tipo(app.w.iaPedir("dictar",pedido()))).toBe("sinred");}finally{sinRed(app,false);}
      app.sembrar(Object.assign(F.dueno(),{__crudo:{ia_clave:CLAVE}}));
      expect(await tipo(app.w.iaPedir("dictar",pedido()))).toBe("apagado");
      app.sembrar(F.dueno());
      expect(await tipo(app.w.iaPedir("dictar",pedido()))).toBe("apagado");
      expect(f.llamadas).toHaveLength(1);});

    test("al irse y volver la conexión, el estado de Ajustes se pone al día solo",async app=>{
      await app.arrancar(conIA(F.dueno));tab(app,"settings");
      expect(app.texto("#iaEstado")).toContain("Listo");
      sinRed(app,true);
      try{expect(app.texto("#iaEstado")).toBe("Sin conexión: vuelve solo cuando haya internet.");}finally{sinRed(app,false);}
      expect(app.texto("#iaEstado")).toContain("Listo");});

    test("el arnés veta la red: una petición a la API o al SDK se anota como error y no sale",async app=>{
      const n=app.w.__errores.length;
      let fallo=null;try{await app.w.fetch("https://api.anthropic.com/v1/messages",{method:"POST"});}catch(e){fallo=e;}
      expect(!!fallo).toBe(true);
      let fallo2=null;try{const x=new app.w.XMLHttpRequest();x.open("GET","vendor/anthropic-sdk-1.24.0.js");}catch(e){fallo2=e;}
      expect(!!fallo2).toBe(true);
      expect(app.w.__errores.slice(n).map(e=>e.tipo)).toEqual(["red","red"]);
      /* son los que esta prueba provoca a proposito: vistos, no cuentan como fallo */
      app.erroresNuevos();app.marcarErrores();});

    /* el SDK de vendor/ de verdad, cargado en la pagina del arnes (no en la
       app) y con un fetch de mentira: nada sale a la red. Comprueba que lo que
       arma iaPedir es lo que el SDK sabe mandar, y que sus errores se leen */
    test("con el SDK de verdad y un fetch de mentira: la petición sale como pide la API y sus errores se entienden",async app=>{
      await app.arrancar(conIA(F.dueno));
      const Anthropic=(await import("../vendor/anthropic-sdk-1.24.0.js")).default,vistas=[];
      let modo="ok";
      const falsoFetch=async(url,init)=>{vistas.push({url:String(url),h:Object.fromEntries(new Headers(init.headers)),b:JSON.parse(init.body)});
        if(modo==="red")throw new TypeError("Failed to fetch");
        if(modo==="401")return new Response(JSON.stringify({type:"error",error:{type:"authentication_error",message:"x"}}),{status:401,headers:{"content-type":"application/json"}});
        return new Response(JSON.stringify(resp({a:5})),{status:200,headers:{"content-type":"application/json"}});};
      app.w.__iaFalsa={Anthropic:Anthropic,cliente:new Anthropic({apiKey:app.w.iaClave(),dangerouslyAllowBrowser:true,fetch:falsoFetch,maxRetries:0})};
      expect(await app.w.iaPedir("dictar",pedido())).toEqual({a:5});
      const v=vistas[0];
      expect(v.url).toBe("https://api.anthropic.com/v1/messages");
      /* el SDK 1.24 manda la clave como Bearer, no en x-api-key */
      expect(v.h.authorization).toBe("Bearer "+CLAVE);
      expect(v.h["anthropic-beta"]).toBe("server-side-fallback-2026-07-01");
      expect(v.h["anthropic-dangerous-direct-browser-access"]).toBe("true");
      expect(v.b.fallbacks).toBe("default");expect(v.b.betas).toBe(undefined);
      expect(v.b.output_config.effort).toBe("low");expect(v.b.output_config.format.type).toBe("json_schema");
      expect(app.w.iaGasto().llamadas).toBe(1);
      modo="401";expect(await tipo(app.w.iaPedir("dictar",pedido()))).toBe("clave");
      modo="red";expect(await tipo(app.w.iaPedir("dictar",pedido()))).toBe("sinred");
      delete app.w.__iaFalsa;});

    test("ningún archivo del repositorio contiene una cadena con forma de clave de Anthropic",async()=>{
      const re=new RegExp("sk-"+"ant-[A-Za-z0-9_-]{20,}");
      const archivos=["index.html","sw.js","figuras.js","manifest.webmanifest","DISENO.md","LICENSE","docs/ia-claude.md","docs/benchmark.md",
        "vendor/anthropic-sdk-1.24.0.js","vendor/LICENCIAS-anthropic-sdk-1.24.0.txt",".github/workflows/pruebas.yml",".gitignore",
        "tests/README.md","tests/run.py","tests/harness.html","tests/lib.js","tests/prelude.js","tests/fixtures.js",
        "tests/pruebas_logica.js","tests/pruebas_datos.js","tests/pruebas_pantallas.js","tests/pruebas_sw.js","tests/pruebas_avisos.js",
        "tests/pruebas_progreso.js","tests/pruebas_letra.js","tests/pruebas_primera.js","tests/pruebas_asistente.js",
        "tests/referencia_objetivos_v36.js","tests/referencia_progreso_v35.js","tests/referencia_records_v36.js"];
      for(const a of archivos){const r=await fetch("../"+a,{cache:"no-store"});
        expect([a,r.ok]).toEqual([a,true]);
        expect([a,re.test(await r.text())]).toEqual([a,false]);}});
  });

  escenario("Asistente · la app sin asistente funciona igual (HU-06a)",F.dueno,()=>{
    test("recorrer las pantallas y entrenar no crea claves ia_ ni pide el SDK",async app=>{
      ["home","history","progress","settings","home"].forEach(v=>tab(app,v));
      app.w.openRoutine("gym_empuje");app.w.startRoutine();
      await app.hasta(()=>app.activa()==="guided",2000,"el guiado");
      app.w.logSet();
      await app.hasta(()=>(app.leer("rp_session")||{}).log,3000,"la serie guardada");
      expect(iaClaves()).toEqual([]);
      expect(app.w.performance.getEntriesByType("resource").some(e=>/vendor\//.test(e.name))).toBe(false);
      expect(app.ev("typeof iaSDKp")).toBe("object");expect(app.ev("iaSDKp")).toBe(null);
      app.reiniciarMemoria();});
  });
})();
