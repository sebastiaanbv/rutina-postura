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
  const HOY_CONSENT={v:3,fecha:"2026-12-01"};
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
    const con=sub("APIConnectionError",undefined),lento=class extends con{};Object.defineProperty(lento,"name",{value:"APIConnectionTimeoutError"});
    return {APIError:APIError,AuthenticationError:sub("AuthenticationError",401),PermissionDeniedError:sub("PermissionDeniedError",403),
      PaymentRequiredError:sub("PaymentRequiredError",402),RateLimitError:sub("RateLimitError",429),
      InternalServerError:sub("InternalServerError",500),APIConnectionError:con,
      APIConnectionTimeoutError:lento,BadRequestError:sub("BadRequestError",400),NotFoundError:sub("NotFoundError",404),
      APIUserAbortError:sub("APIUserAbortError",undefined)};}
  /* lo que dice la API en dos 400 de verdad: la app los distingue por el
     texto y nunca lo ensena */
  const RETENCION="In order to access this model, your organization or workspace must have data retention enabled.",
    SIN_SALDO="Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.";
  /* el cliente falso con la forma del de verdad: messages.create,
     beta.messages.create y models.list. resp es la respuesta o una funcion
     (A, cuerpo, opciones) que la da; un Error se lanza */
  function falsa(app,resp){const A=errores(),f={llamadas:[],listas:0,Anthropic:A,resp:resp};
    const crea=via=>async(b,o)=>{f.llamadas.push({via:via,b:JSON.parse(JSON.stringify(b)),senal:!!(o&&o.signal)});
      const r=typeof f.resp==="function"?await f.resp(A,b,o):f.resp;if(r instanceof Error)throw r;return r;};
    f.cliente={messages:{create:crea("messages")},beta:{messages:{create:crea("beta")}},
      models:{list:async()=>{f.listas++;if(f.lista instanceof Error)throw f.lista;return f.lista||{data:[],has_more:false};}}};
    app.w.__iaFalsa=f;return f;}
  /* una respuesta de la API: por defecto con un bloque de razonamiento vacio
     antes del texto, como llegan de Opus */
  const resp=(json,o)=>{o=o||{};return {id:"msg_prueba",type:"message",role:"assistant",model:"claude-opus-5-6",
    content:(o.antes||[{type:"thinking",thinking:"",signature:"x"}])
      .concat(json===undefined?[]:[{type:"text",text:typeof json==="string"?json:JSON.stringify(json)}]),
    stop_reason:o.stop||"end_turn",stop_details:o.detalles||null,usage:o.usage||{input_tokens:1200,output_tokens:300}};};
  const tab=(app,v)=>app.$('.nav .tab[data-v="'+v+'"]').click();
  /* como con el teclado: con el foco en el boton que se toca */
  const enfocaYtoca=b=>{b.focus({preventScroll:true});b.click();};
  const boton=(app,txt,sel)=>app.$$((sel||"#setBody")+" button").find(b=>b.textContent.replace(/\s+/g," ").trim().indexOf(txt)>=0);
  const ultimoToast=app=>app.texto("#toast");
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    return app.w.__descargas[n];}
  /* con datos en el telefono, la app pregunta en su hoja (HU-67): Reemplazar */
  function importar(app,texto){
    const f=new app.w.File([texto],"copia.json",{type:"application/json"}),input={files:[f],value:"copia.json"};
    app.w.importData(input);
    (async()=>{await app.hasta(()=>app.texto("#planTitle")==="Restaurar una copia"&&app.$("#planov").classList.contains("show"),4000,"la hoja de importar");
      app.$$("#planBody button").find(b=>b.textContent.indexOf("Reemplazar")>=0).click();})();
    return input;}
  /* sondeo de lo que lanza iaPedir: el tipo del IaError, o "ok" */
  async function tipo(p){try{await p;return "ok";}catch(e){return e&&e.tipo||String(e);}}
  const pedido=o=>Object.assign({sistema:"Sistema fijo de prueba.",estable:"Catalogo estable.",variable:"Texto variable.",
    esquema:{type:"object",properties:{a:{type:"integer"}},required:["a"],additionalProperties:false},esfuerzo:"low",maxTokens:1000},o||{});

  escenario("Asistente · base: clave, permiso, modelo y gasto (HU-06a)",F.dueno,()=>{
    test("apagado de fábrica: sin clave no está disponible, Ajustes pide la clave y no se crea ninguna clave ia_",async app=>{
      expect(app.w.iaDisponible()).toBe(false);
      app.ajuste("asistente");
      expect(!!app.$("#iaClaveIn")).toBe(true);
      expect(app.texto("#iaEstado")).toBe("Apagado: falta la clave.");
      ["Actívalo en tres pasos","Qué se envía","Modelo","Tope de gasto del mes"].forEach(t=>expect(app.texto("#setBody")).toContain(t));
      /* en palabras de la app: ni tokens ni RIR */
      expect(app.w.iaAjustesHTML().replace(/<[^>]*>/g," ")).not.toMatch(/token|\bRIR\b/i);
      expect(iaClaves()).toEqual([]);});

    /* HU-102: decia «créala en la Consola de Anthropic, en un espacio de trabajo con límite de gasto», sin enlace ni pasos */
    test("activarlo son tres pasos cortos, con el enlace a las claves fuera de la app, el límite de gasto, dónde se guarda y lo que cuesta una conversación",async app=>{
      app.sembrar(F.dueno());app.ajuste("asistente");const li=app.$$("#setBody ol.iapasos>li"),t=li.map(x=>x.textContent.replace(/\s+/g," ").trim()),a=app.$$("#setBody ol.iapasos a");
      expect(li).toHaveLength(3);t.forEach(x=>expect([x,x.length<190]).toEqual([x,true]));
      expect(a.map(x=>[x.getAttribute("href"),x.target,x.rel])).toEqual([["https://platform.claude.com/settings/keys","_blank","noopener"],["https://platform.claude.com/spending/spend-limits","_blank","noopener"]]);
      a.forEach(x=>expect([x.textContent,x.getBoundingClientRect().height>=44]).toEqual([x.textContent,true]));
      expect(t[0]).toContain("solo se ve una vez");expect(t[1]).toContain("límite de gasto");expect(t[2]).toContain("Pégala aquí");expect(t[2]).toContain("solo en este teléfono");expect(li[2].contains(app.$("#iaClaveIn"))).toBe(true);
      expect(app.texto("#setBody")).toContain("unos 20 centavos de dólar");expect(app.texto("#setBody")).not.toMatch(/espacio de trabajo/);
      /* con la clave puesta, los pasos sobran */
      app.sembrar(conIA(F.dueno));app.ajuste("asistente");expect(app.$$("#setBody ol.iapasos")).toHaveLength(0);expect(app.texto("#setBody")).toContain("Clave de la API");});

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
      app.sembrar(F.dueno());app.ajuste("asistente");
      app.$("#iaClaveIn").value="  "+CLAVE+" ";boton(app,"Guardar",".field:has(#iaClaveIn)").click();
      expect(localStorage.getItem("ia_clave")).toBe(CLAVE);
      expect(app.$("#setBody").innerHTML).not.toContain(CLAVE.slice(0,-4));
      expect(app.texto("#setBody")).toContain("····abcd");
      expect(!!app.$("#iaClaveIn")).toBe(false);
      expect(app.claves().some(k=>localStorage.getItem(k).indexOf(CLAVE)>=0)).toBe(false);});

    test("«Probar clave» dice si el modelo elegido está entre los de la clave, sin prometer lo que no sabe",async app=>{
      app.sembrar(conIA(F.dueno));app.ajuste("asistente");const f=falsa(app,null);
      const prueba=async(l,txt)=>{app.$("#toast").innerHTML="";f.lista=l;boton(app,"Probar clave").click();
        await app.hasta(()=>ultimoToast(app).indexOf(txt)>=0,3000,"el aviso «"+txt+"»");return ultimoToast(app);};
      expect(await prueba({data:[{id:"claude-haiku-5-5"},{id:"claude-opus-5-6"}],has_more:false},"Opus 5.6 está entre sus modelos"))
        .toContain("Probarla no gasta nada");
      expect(await prueba({data:[{id:"claude-haiku-5-5"}],has_more:false},"no está entre sus modelos")).toContain("elige otro");
      /* la lista sigue en otra pagina: no se sabe, y no se dice */
      expect(await prueba({data:[{id:"claude-haiku-5-5"}],has_more:true},"La clave funciona")).toBe("La clave funciona. Probarla no gasta nada.");
      expect(f.llamadas).toHaveLength(0);expect(localStorage.getItem("ia_gasto")).toBe(null);
      app.w.__iaFalsa=undefined;});

    test("iaPedir: el 400 según lo que dice (retención con Opus 5.6, saldo, otro), 404, tope de la cuenta y tiempo agotado, cada uno con su mensaje",async app=>{
      const f=falsa(app,null);const casos=[["claude-opus-5-6",A=>new A.BadRequestError("400 "+RETENCION),"retencion"],
        ["claude-opus-5-6",A=>{const e=new A.BadRequestError("400 error");e.apiMessage=RETENCION;return e;},"retencion"],
        ["claude-opus-5-6",A=>new A.BadRequestError("x"),"peticion"],["claude-opus-5-6",A=>new A.BadRequestError(SIN_SALDO),"saldo"],
        ["claude-sonnet-5-6",A=>new A.BadRequestError(SIN_SALDO),"saldo"],["claude-sonnet-5-6",A=>new A.BadRequestError(RETENCION),"peticion"],
        ["claude-sonnet-5-6",A=>new A.BadRequestError("x"),"peticion"],["claude-haiku-5-5",A=>new A.BadRequestError("x"),"peticion"],
        ["claude-opus-5-6",A=>new A.NotFoundError("x"),"modelo"],
        ["claude-opus-5-6",A=>{const e=new A.RateLimitError("x");e.errorCode="enforced_spend_limit_reached";return e;},"gastocuenta"],
        /* el limite que pone la persona (HU-102: se le aconseja) llega como un 400, no como un 429 */
        ["claude-opus-5-6",A=>new A.BadRequestError("You have reached your specified API usage limits. You will regain access on 2026-09-01 at 00:00 UTC."),"gastocuenta"],
        ["claude-haiku-5-5",A=>new A.BadRequestError("You have reached your specified workspace API usage limits."),"gastocuenta"],
        ["claude-opus-5-6",A=>new A.RateLimitError("x"),"limite"],["claude-opus-5-6",A=>new A.APIConnectionTimeoutError("x"),"lento"]];
      for(const [m,e,t] of casos){app.sembrar(conIA(F.dueno,{modelo:m}));f.resp=e;
        expect([m,t,await tipo(app.w.iaPedir("prueba",pedido()))]).toEqual([m,t,t]);}
      /* el de retencion nombra los dos que no la piden; ningun mensaje habla de tokens */
      expect(app.ev("IA_MSG.retencion")).toContain("Sonnet 5.6");expect(app.ev("IA_MSG.retencion")).toContain("Haiku 5.5");
      expect(Object.values(app.ev("IA_MSG")).join(" ")).not.toMatch(/token|RIR/i);
      app.w.__iaFalsa=undefined;});

    test("algo que no parece una clave no se guarda",async app=>{
      app.sembrar(F.dueno());app.ajuste("asistente");
      app.$("#iaClaveIn").value="hola que tal";boton(app,"Guardar",".field:has(#iaClaveIn)").click();
      expect(localStorage.getItem("ia_clave")).toBe(null);
      expect(ultimoToast(app)).toContain("no parece una clave");});

    test("«Probar clave» usa models.list y no gasta nada; con la clave revocada lo dice",async app=>{
      app.sembrar(conIA(F.dueno));app.ajuste("asistente");const f=falsa(app,resp({a:1}));
      boton(app,"Probar clave").click();
      await app.hasta(()=>ultimoToast(app).indexOf("La clave funciona")>=0,3000,"el aviso de la prueba");
      expect(f.listas).toBe(1);expect(f.llamadas).toHaveLength(0);
      expect(localStorage.getItem("ia_gasto")).toBe(null);
      f.lista=new f.Anthropic.AuthenticationError("revocada");
      boton(app,"Probar clave").click();
      await app.hasta(()=>ultimoToast(app).indexOf("La clave no funciona")>=0,3000,"el aviso de clave mala");
      expect(f.listas).toBe(2);expect(localStorage.getItem("ia_gasto")).toBe(null);
      delete app.w.__iaFalsa;});

    test("un solo nombre, «Entrenador», y Ajustes dice en pocas líneas dónde está y con qué más ayuda (HU-100)",async app=>{
      for(const [j,rev] of [[F.dueno,true],[F.madre,false]]){await app.arrancar(conIA(j));app.ajuste("asistente");const t=app.texto("#iaEstado");
        expect(t.length).toBeLessThan(230);["«Entrenador» es el botón redondo del menú","«Dictar series»","«Adaptar el entreno de hoy»","«Preguntar una duda»","al terminar"].forEach(x=>expect(t).toContain(x));
        expect(t.indexOf("«Revisión de la semana»")>0).toBe(rev);}
      await app.arrancar(F.dueno());});

    test("«Quitar clave» la borra de este teléfono y el asistente se apaga",async app=>{
      app.sembrar(conIA(F.dueno));app.ajuste("asistente");
      app.w.__respuestaConfirm=true;boton(app,"Quitar clave").click();app.w.__respuestaConfirm=false;
      expect(localStorage.getItem("ia_clave")).toBe(null);
      expect(app.w.iaDisponible()).toBe(false);
      expect(app.texto("#iaEstado")).toBe("Apagado: falta la clave.");
      expect(app.w.__dialogos.pop().msg).toContain("Consola");});

    test("el permiso: «Acepto» guarda versión y fecha, y retirarlo apaga el asistente",async app=>{
      app.sembrar(Object.assign(F.dueno(),{__crudo:{ia_clave:CLAVE}}));app.ajuste("asistente");
      expect(app.texto("#iaEstado")).toBe("Apagado: falta que aceptes lo que se envía.");
      /* lo que dice que se envia, en claro */
      ["el texto que dictas o escribes","la lista de ejercicios","la unidad de peso","Salvo al hablar con el entrenador, nunca va tu historial completo, ni las fechas, ni tu peso o tus medidas, ni tus notas","no es un profesional de la salud"]
        .forEach(t=>expect(app.texto("#setBody")).toContain(t));
      /* HU-80: entero en la misma tarjeta que «Acepto» y antes que el; plegado, con el resumen a la vista */
      const d=app.$("#iaDetalle"),caja=d.closest(".field"),ac=boton(app,"Acepto");
      expect([d.open,caja.contains(ac),!!(d.compareDocumentPosition(ac)&4)]).toEqual([false,true,true]);
      app.ev("IA_ENVIA").forEach(([n,t])=>{expect(d.textContent).toContain(n+":");expect(d.textContent).toContain(t.replace(/<[^>]*>/g,""));});
      /* HU-89: el entrenador puede mirar mas, y el resumen a la vista lo dice */
      ["El entrenador","tu historial","tu calendario","tu peso","tus medidas","tus notas","tus ajustes","Anthropic","30 días","profesional de la salud"].forEach(t=>expect(caja.querySelector(".fh").textContent).toContain(t));
      /* las fotos, solo si las usa (HU-52) */
      expect(app.texto("#setBody")).not.toContain("fotos");app.w.jset("rp_fotos",[{id:"uno",date:F.fecha(3),pose:app.ev("POSES[0][0]")}]);app.w.renderSettings();
      expect(app.texto("#setBody")).toContain("Nunca tus fotos.");localStorage.removeItem("rp_fotos");app.w.renderSettings();
      expect(app.w.iaDisponible()).toBe(false);
      /* lo desplegado sigue asi al repintar */
      app.$("#iaDetalle").open=true;app.w.renderSettings();expect(app.$("#iaDetalle").open).toBe(true);
      boton(app,"Acepto").click();
      const a=app.leer("ia_ajustes");
      expect(a.consentimiento.v).toBe(app.ev("IA_CONSENT"));expect(a.consentimiento.fecha).toBe(app.w.today());
      expect(app.w.iaDisponible()).toBe(true);
      boton(app,"Retirar el permiso").click();
      expect(app.w.iaDisponible()).toBe(false);expect(!!boton(app,"Acepto")).toBe(true);});

    test("el modelo: Opus 5.6 por defecto, los tres con lo que cuesta una conversación, y la elección se guarda por teléfono",async app=>{
      app.sembrar(conIA(F.dueno));app.ajuste("asistente");
      expect(app.w.iaModelo()).toBe("claude-opus-5-6");
      [["Opus 5.6","unos 20 centavos"],["Sonnet 5.6","unos 10 centavos"],["Haiku 5.5","menos de 1 centavo"]].forEach(([m,p])=>expect(boton(app,m).textContent).toContain(p));
      expect(app.texto("#setBody")).toContain("Centavos de dólar por una conversación de tres mensajes");
      /* los precios de donde sale, plegados y no en la lista */
      const d=app.$("#iaPrecios");expect(d.open).toBe(false);["Opus 5.6: $4 y $20","Sonnet 5.6: $2 y $10","Haiku 5.5: $0,10 y $0,50"].forEach(t=>expect(d.textContent).toContain(t));
      app.$$("#setBody .bvopt").forEach(b=>expect(b.textContent).not.toContain("$"));
      expect(boton(app,"Opus 5.6").getAttribute("aria-pressed")).toBe("true");
      boton(app,"Haiku 5.5").click();
      expect(app.leer("ia_ajustes").modelo).toBe("claude-haiku-5-5");
      expect(boton(app,"Haiku 5.5").getAttribute("aria-pressed")).toBe("true");
      /* uno que ya no existe vuelve al de defecto, sin romper nada */
      app.sembrar(conIA(F.dueno,{modelo:"claude-que-no-existe"}));
      expect(app.w.iaModelo()).toBe("claude-opus-5-6");});

    test("el tope: se escribe con coma decimal, lo que no es un número no se guarda, y se ve lo gastado",async app=>{
      app.sembrar(conIA(F.dueno,{},{ia_gasto:{mes:mes(0),usd:1.234,llamadas:3,por_funcion:{}}}));app.ajuste("asistente");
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
      await app.hasta(()=>!app.$("#planov").classList.contains("show"),2000,"que se cierre la hoja");
      const recarga=app.cargo();importar(app,d.texto);
      await app.hasta(()=>ultimoToast(app).indexOf("Copia restaurada")>=0,5000,"el aviso de restaurada");
      await recarga;await app.listo();
      expect(iaClaves().map(k=>[k,localStorage.getItem(k)])).toEqual(antes);
      await app.arrancar(conIA(F.dueno,{},{ia_gasto:{mes:mes(0),usd:1,llamadas:1,por_funcion:{}}}));
      app.w.__respuestaConfirm=true;app.w.wipe();app.w.__respuestaConfirm=false;
      expect(iaClaves()).toEqual([]);
      expect(app.w.__dialogos.find(x=>x.msg.indexOf("Esto borra TODO")===0).msg).toContain("la clave del entrenador");});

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
      await app.arrancar(conIA(F.dueno));app.ajuste("asistente");
      expect(app.texto("#iaEstado")).toContain("Listo");
      sinRed(app,true);
      try{expect(app.texto("#iaEstado")).toBe("Sin conexión: vuelve solo cuando haya internet.");}finally{sinRed(app,false);}
      /* en negrita, solo como esta: lo demas es donde encontrarlo */
      expect([app.texto("#iaEstado b"),app.texto("#iaEstado")===app.w.iaEstadoTexto()]).toEqual(["Listo.",true]);
      /* y en la lista, el valor de su fila */
      app.ajuste();const v=()=>app.texto('#setBody [data-t="asistente"] .v');expect(v()).toBe("Listo");sinRed(app,true);
      try{expect(v()).toBe("Sin conexión");}finally{sinRed(app,false);}expect(v()).toBe("Listo");});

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

    test("ningún archivo del repositorio contiene una cadena con forma de clave de Anthropic",async app=>{
      const re=new RegExp("sk-"+"ant-[A-Za-z0-9_-]{20,}");
      const archivos=["index.html","entrenador.js","sw.js","figs/dip.js","biblioteca.js","anatomia.js","tools/figuras.py","manifest.webmanifest","DISENO.md","LICENSE","docs/ia-claude.md","docs/benchmark.md",
        "vendor/anthropic-sdk-1.24.0.js","vendor/LICENCIAS-anthropic-sdk-1.24.0.txt",".github/workflows/pruebas.yml",".gitignore",
        "tests/README.md","tests/run.py","tests/harness.html","tests/lib.js","tests/prelude.js","tests/fixtures.js",
        "tests/pruebas_logica.js","tests/pruebas_datos.js","tests/pruebas_pantallas.js","tests/pruebas_sw.js","tests/pruebas_avisos.js",
        "tests/pruebas_progreso.js","tests/pruebas_letra.js","tests/pruebas_primera.js","tests/pruebas_asistente.js","tests/pruebas_entrenador.js","tests/pruebas_crear.js","tests/pruebas_armar.js","tests/pruebas_casos.js","tests/pruebas_guiado.js","tests/pruebas_biblioteca.js","tests/pruebas_agregar.js",
        "tests/referencia_objetivos_v36.js","tests/referencia_progreso_v35.js","tests/referencia_records_v36.js"].concat(app.$$('script[src^="app-"]').map(x=>x.getAttribute("src")));
      for(const a of archivos){const r=await fetch("../"+a,{cache:"no-store"});
        expect([a,r.ok]).toEqual([a,true]);
        expect([a,re.test(await r.text())]).toEqual([a,false]);}});
  });

  escenario("Asistente · ejercicios permitidos y validadores (HU-06b)",F.dueno,()=>{
    const ev=(app,e)=>app.ev(e);
    test("permitidos: solo ids del catálogo de las rutinas de este teléfono, con sus cambios, opcionales y agregados",async app=>{
      const ks=app.w.rutinasDelTelefono(),p=app.w.iaCandidatos(),EX=ev(app,"EX"),R=ev(app,"ROUTINES");
      /* dueno: las del plan (empuje, tiron, pierna y movilidad), nada de casa */
      ["gym_empuje","gym_tiron","gym_pierna","postura_movilidad"].forEach(k=>expect(ks).toContain(k));
      ev(app,"IA_CASA").forEach(k=>expect(ks).not.toContain(k));
      expect(p.every(id=>!!EX[id])).toBe(true);
      expect(new Set(p).size).toBe(p.length);
      ks.forEach(k=>{app.w.effList(k).forEach(id=>expect([k,id,p.indexOf(id)>=0]).toEqual([k,id,true]));
        Object.keys(R[k].swaps||{}).forEach(o=>(R[k].swaps[o]||[]).forEach(id=>expect([k,id,p.indexOf(id)>=0]).toEqual([k,id,true])));
        (R[k].extras||[]).forEach(id=>expect([k,id,p.indexOf(id)>=0]).toEqual([k,id,true]));});
      /* uno que solo esta en las de casa no se puede nombrar */
      const soloCasa=app.w.iaEjerciciosDe(ev(app,"IA_CASA")).find(id=>app.w.iaEjerciciosDe(ks).indexOf(id)<0);
      expect(!!soloCasa).toBe(true);expect(p).not.toContain(soloCasa);
      /* lo agregado por la persona tambien cuenta */
      app.sembrar(Object.assign(F.dueno(),{rp_extras:{gym_empuje:[soloCasa]}}));
      expect(app.w.iaCandidatos()).toContain(soloCasa);});

    test("permitidos: lo guardado en «No proponer» y las molestias repetidas no quitan nada, porque se registra lo ya hecho",async app=>{
      app.sembrar(F.dueno());const base=app.w.iaCandidatos(),[a,b]=base;
      app.sembrar(Object.assign(F.dueno(),{rp_prefs:Object.assign(F.dueno().rp_prefs,{evitar:[a]}),rp_pain:{[b]:[F.fecha(3),F.fecha(10)]}}));
      expect(app.w.iaCandidatos()).toEqual(base);});

    test("sin plan ni sesiones recientes, las rutinas del objetivo: salud, casa; masa, el resto",async app=>{
      app.sembrar({rp_prefs:{goal:"salud"}});
      expect(app.w.rutinasDelTelefono()).toEqual(ev(app,"IA_CASA"));
      app.sembrar({rp_prefs:{goal:"masa"}});
      const m=app.w.rutinasDelTelefono();
      expect(m.length).toBeGreaterThan(0);ev(app,"IA_CASA").forEach(k=>expect(m).not.toContain(k));
      expect(m).toContain("gym_empuje");expect(m).toContain("cuello_rostro");});

    test("los de la rutina de hoy van primero",async app=>{
      const p=app.w.iaCandidatos("gym_pierna"),l=app.w.effList("gym_pierna");
      expect(p.slice(0,l.length)).toEqual(l);});

    test("un id fuera del catálogo o de las rutinas se descarta con su motivo; el de «No proponer» vale",async app=>{
      app.sembrar(F.dueno());const ks=app.w.rutinasDelTelefono();
      const fuera=app.w.iaEjerciciosDe(ev(app,"IA_CASA")).find(id=>app.w.iaEjerciciosDe(ks).indexOf(id)<0);
      const uno=app.w.effList("gym_empuje").find(id=>app.w.iaMedida(id)==="peso");
      const s=id=>({ejercicio_id:id,peso_kg:20,reps:10,segundos:null,rir:null});
      expect(app.w.iaValidaSerie(s("press_inventado")).motivo).toBe("no está en el catálogo");
      expect(app.w.iaValidaSerie(s(fuera)).motivo).toContain("no está en tus rutinas");
      app.sembrar(Object.assign(F.dueno(),{rp_prefs:Object.assign(F.dueno().rp_prefs,{evitar:[uno]})}));
      expect(app.w.iaValidaSerie(s(uno))).toEqual({serie:s(uno)});
      expect(app.w.iaValidaSerie(null).motivo).toBe("no es una serie");
      expect(app.w.iaValidaSerie(s(123)).motivo).toBe("no está en el catálogo");});

    test("rangos de peso, reps, segundos y reserva; lo que no aplica sale a null y la reserva se guarda hasta 3",async app=>{
      const l=app.w.iaCandidatos(),V=x=>app.w.iaValidaSerie(x,l);
      const peso=l.find(id=>app.w.iaMedida(id)==="peso"),reps=l.find(id=>app.w.iaMedida(id)==="reps"),
        tiempo=l.find(id=>app.w.iaMedida(id)==="tiempo");
      expect(!!(peso&&reps&&tiempo)).toBe(true);
      const S=(id,o)=>Object.assign({ejercicio_id:id,peso_kg:null,reps:null,segundos:null,rir:null},o);
      expect(V(S(peso,{peso_kg:40,reps:10,rir:1}))).toEqual({serie:S(peso,{peso_kg:40,reps:10,rir:1})});
      expect(V(S(peso,{peso_kg:22.555,reps:8})).serie.peso_kg).toBe(22.56);
      expect(V(S(peso,{peso_kg:40,reps:10,rir:5})).serie.rir).toBe(3);
      expect(V(S(peso,{reps:10})).motivo).toBe("falta el peso");
      [900,-5,NaN,"40"].forEach(w=>expect([w,V(S(peso,{peso_kg:w,reps:10})).motivo]).toEqual([w,"el peso no cuadra"]));
      /* «sin peso» es 0 kg, como a mano */
      expect(V(S(peso,{peso_kg:0,reps:10}))).toEqual({serie:S(peso,{peso_kg:0,reps:10})});
      [0,10.5,101,"10"].forEach(r=>expect([r,V(S(peso,{peso_kg:40,reps:r})).motivo]).toEqual([r,"las repeticiones no cuadran"]));
      expect(V(S(peso,{peso_kg:40})).motivo).toBe("faltan las repeticiones");
      [-1,11,1.5].forEach(r=>expect([r,V(S(peso,{peso_kg:40,reps:8,rir:r})).motivo]).toEqual([r,"lo de cuántas más podías no cuadra"]));
      /* sin carga: el peso que venga no cuenta */
      expect(V(S(reps,{peso_kg:30,reps:12}))).toEqual({serie:S(reps,{reps:12})});
      expect(V(S(tiempo,{segundos:45,reps:3}))).toEqual({serie:S(tiempo,{segundos:45})});
      [0,99999,12.5].forEach(t=>expect([t,V(S(tiempo,{segundos:t})).motivo]).toEqual([t,"el tiempo no cuadra"]));
      expect(V(S(tiempo,{})).motivo).toBe("falta el tiempo");});

    test("registrar lo ya hecho: «No proponer» y las molestias no lo impiden, y con huecos lo que falta queda en blanco",async app=>{
      const base=app.w.iaCandidatos(),[a,b]=base.filter(id=>app.w.iaMedida(id)==="peso");
      app.sembrar(Object.assign(F.dueno(),{rp_prefs:Object.assign(F.dueno().rp_prefs,{evitar:[a]}),rp_pain:{[b]:[F.fecha(3),F.fecha(10)]}}));
      const c=app.w.iaCandidatos(),S=(id,o)=>Object.assign({ejercicio_id:id,peso_kg:null,reps:null,segundos:null,rir:null},o);
      expect(c).toContain(a);expect(c).toContain(b);
      expect(app.w.iaValidaSerie(S(a,{peso_kg:20,reps:10}),c)).toEqual({serie:S(a,{peso_kg:20,reps:10})});
      expect(app.w.iaValidaSerie(S(b,{peso_kg:20,reps:10}),c).serie.ejercicio_id).toBe(b);
      expect(app.w.iaValidaSerie(S("press_inventado",{peso_kg:20,reps:10}),c).motivo).toBe("no está en el catálogo");
      expect(app.w.iaValidaSerie(S(a,{reps:10}),c,{huecos:true})).toEqual({serie:S(a,{reps:10}),falta:["falta el peso"]});
      /* con huecos, lo que no cuadra sigue fuera */
      expect(app.w.iaValidaSerie(S(a,{reps:0}),c,{huecos:true}).motivo).toBe("las repeticiones no cuadran");});

    test("negar un dolor no es tenerlo; lo dudoso, sí",app=>{
      /* la respuesta normal a «¿te duele algo?» bloqueaba todos los ejercicios. Y al reves:
         la mitad de estas frases, de la revision, se escapaban con una lista de excepciones */
      const NO=["no me duele nada","no, no me duele nada","No nada de dolores","ninguna lesión","ninguna lesion ni dolor","no tengo dolores ni lesiones","sin dolores","sin molestias ni lesiones","no tengo ningún dolor",
        "no no me duele es que me siento todo encorvado","ya no me duele el hombro","no me ha dolido nada","nada me duele","dolores no","lesiones ninguna","dolores no tengo","no, lesiones no, solo tengo 45 minutos",
        "no me duele nada, pero quiero entrenar más el pecho","no me molesta nada","quiero entrenar sin lesionarme","para evitar lesiones","no quiero lesionarme","nunca me he lesionado","no estoy lesionada","no me duele, gracias",
        "cero dolores","no hay molestias","no me duele nada ni tengo lesiones","no me duele ninguna parte","no tengo nada de dolor","no he tenido lesiones","sí, no me duele nada","no tengo dolor en ninguna parte",
        "no me duele nada, gracias","no tengo dolor","ningún dolor","sin dolor","sin lesiones","cero dolor","no tengo ninguna molestia","quiero evitar lesiones","para no lesionarme","ya no me duele","no siento dolor","no hay lesiones",
        "3 días, 45 minutos, gimnasio, sin lesiones","tres días y no tengo nada de dolor","ni dolor ni molestias","no tengo ni dolor ni lesiones","ninguna molestia","dolores ninguno","no presento dolores","nunca he tenido lesiones",
        "tranquilo, no me duele nada, sube una serie al press","no he tenido molestias","gimnasio completo, 4 días, nada de dolor","el hombro ya no me duele","no tengo ningún dolor ni lesión","no, ninguna","todo bien, sin molestias",
        "me siento bien sin dolores","hice todo sin dolor","no no me duele nada quiero ganar musculo","no tengo dolores tengo una hora","no me duele nada tengo 45 minutos","nada de dolores tres dias en el gimnasio",
        "no me duele nada pero no puedo los jueves","no tengo ningun dolor quiero trabajar mas la espalda","no tengo lesiones y puedo ir cuatro dias","no me duele nada, ¿cómo voy?","no me duele nada, armame algo corto",
        "no me duele nada, agrega face pull a tiron","no, sin lesiones, voy a un gimnasio completo","cero lesiones, 3 días, una hora","no me duele nada y quiero hacer pecho y espalda","la verdad no me duele nada",
        "no tengo dolores ni lesiones ni nada","no, ninguna lesión, dale","no me duele nada gracias a Dios","dolor no tengo","no tengo ni dolores ni molestias, martes y viernes","no me duele nada, me siento muy bien",
        "no me duele nada, dale con el plan"];
      const SI=["no, me duele el hombro","no me duele el hombro","no me duele nada pero me molesta la rodilla","no me duele nada, solo un poco el hombro","no me duele nada, menos la rodilla","no me duele mucho","ya no me duele tanto",
        "no puedo hacerlo sin dolor","no hay día sin dolor","no me duele cuando caliento","cuando caliento no me duele","tengo dolor","me duele","no sé si es dolor","no tengo un dolor fuerte","no aguanto el dolor","el dolor no se me quita",
        "el dolor no se va","no es dolor, es un pinchazo","dolor en la espalda, lesiones no","no me duele la espalda pero sí el cuello me molesta","casi nada me duele","me lesioné la rodilla","tengo una lesión","estoy lesionado",
        "no tengo lesiones pero me duele la espalda","sin dolor al empezar pero después me molesta","no me duele nada a veces la rodilla","no se me quita la molestia","no dejo de tener dolores",
        "no me duele al bajar pero al subir la rodilla sí","no me duele nada más que la rodilla","no me duele nada fuera de la rodilla","no tengo dolor en el hombro izquierdo, en el derecho sí","no me duele nada más",
        "aparte de la rodilla no me duele nada","no me duele nada si no corro","no me duele nada mientras no lo mueva","no tengo dolor de espalda pero de rodilla sí","antes no me dolía","no es que me duela, me molesta",
        "ya no me duele la rodilla, ahora el hombro","ya no me duele como antes","ya no me duele ni la mitad pero sigue","nunca me dolió así","nunca me dolió así la espalda","nunca me duele y hoy me duele","no es un dolor normal",
        "no es dolor muscular, es otra cosa","no es un dolor cualquiera","no es una molestia normal en el hombro","no es dolor de agujetas","sin dolor no puedo doblar la rodilla","me cuesta hacer press sin dolor",
        "¿cómo hago press sin dolor en el hombro?","quiero volver a hacer sentadilla sin dolor","ojalá pudiera entrenar sin dolor","hace meses que quiero hacer remo sin molestias en la espalda","no me duele nada, bueno, el hombro un poco",
        "no me duele nada, bueno el hombro","no me duele nada raro, el hombro como siempre","no me duele nada más, el hombro","ningún dolor nuevo, el de siempre en la rodilla","no tengo más molestias que la rodilla",
        "no tengo dolor constante, va y viene","no tengo dolor en reposo","no tengo dolor permanente en la rodilla","no hay dolor al empezar, luego sí","nada me duele tanto como la rodilla","nada me duele más que esto",
        "nunca me duele hasta hoy","no tengo dolor pero siento algo raro en el hombro","no es dolor pero siento algo raro en la rodilla","no es dolor, es como un corrientazo en la pierna","ya no me duele cuando camino, corriendo sí",
        "ya no me duele la espalda, me pasó a la pierna","no tengo lesión nueva, es la misma del hombro","no tengo ninguna lesión nueva, la del hombro sigue","nunca me he lesionado así","no me duele solo el hombro",
        "no solo me duele el hombro","no me deja dormir el dolor","no se me va la molestia","no puedo con el dolor de espalda","ya no aguanto el dolor","no tengo fuerza por el dolor","no hay día que no me duela",
        "ni sentado se me quita el dolor","no me duele poco","claro que me duele","el hombro no me duele pero cruje y se hincha","me duele y no es nada","no me duele la espalda, me duele la cadera","no sé si es lesión",
        "no creo que sea lesión pero me molesta","no quiero que me duela más","tengo menos dolor","con menos molestias que ayer","tampoco me duele tanto","no me duele tanto","casi no me duele","ya casi no me duele","apenas me duele",
        "ya no tengo tanto dolor","no tengo tanto dolor","la rodilla no me duele, el codo un poco","no me duele nada en el hombro, en el codo sí","no me duele el hombro sino el codo","evitar lesiones: ya tuve una en la rodilla y me duele",
        "hoy cero dolor de espalda, ayer mucho","no tengo dolor gracias a la pastilla","con la pastilla no me duele","si me tomo algo no me duele","no me duele si no lo muevo","mientras no lo mueva no me duele",
        "no me duele nada solo cuando subo escaleras la rodilla","no tengo lesiones solo una tendinitis vieja en el codo y duele","no me duele nada pero el hombro izquierdo ahi va","no me duele nada gracias a que tomo ibuprofeno",
        "no tengo dolor y no puedo levantar el brazo","ninguna lesion pero la espalda la tengo fastidiada","no me duele nada pero siento la lumbar rara","no me duele nada pero hoy me crujio la rodilla al agacharme",
        "sin dolor pero con la rodilla inflamada","no tengo dolores fuertes","no tengo dolor todavia","ya no me duele nada hasta que levanto peso","no me duele nada en la mañana","no tengo ninguna lesion diagnosticada",
        "no me duele nada cuando descanso","no tengo molestias en la pierna derecha","no me duele nada es la rodilla la que molesta","nada me duele excepto el cuello","ninguna molestia excepto en la muñeca",
        "no tengo lesiones, me operaron la rodilla en marzo","no me duele nada pero tengo un nudo en la espalda","no me duele nada, la espalda ahí","no tengo dolor, tengo pinchazos en el codo","dolores no, pinchazos en la rodilla",
        "dolores no muchos","lesiones no recientes","no me duele nada pero prefiero cuidar el hombro porque antes me dolia","el hombro ya no me duele, la muñeca sí","no me duele nada la espalda pero la cadera un poquito",
        "no hay molestias graves","no me duele nada pero el codo me da guerra","no me duele nada pero mi rodilla no está bien","no tengo dolor pero la rodilla se me va","no me duele nada pero cuando hago press el hombro me molesta",
        "no me duele nada y quiero hacer press pero el hombro me truena","no tengo dolores pero no puedo doblar bien la rodilla"];
      expect(NO.filter(t=>app.w.detectarDolor(t))).toEqual([]);expect(SI.filter(t=>!app.w.detectarDolor(t))).toEqual([]);});
    test("detectarDolor: en código, sin tildes y por exceso",async app=>{
      ["me duele el hombro","Molestia en la rodilla","me dolió la espalda","noté un pinchazo","un tirón","esguince","está hinchado","DOLOR"]
        .forEach(t=>expect([t,app.w.detectarDolor(t)]).toEqual([t,true]));
      ["press de banca, tres series de 10 con 40 kilos","sentadilla 5x5","",null].forEach(t=>expect([t,app.w.detectarDolor(t)]).toEqual([t,false]));});
    /* «Tirón» es una rutina de la app; y también lo que se siente en la espalda */
    test("«tirón» es dolor cuando se lee como lesión, y no cuando es el nombre de la rutina",app=>{
      const mal=[],mira=(l,v)=>l.forEach(t=>{if(app.w.detectarDolor(t)!==v)mal.push(t);});
      mira(["un tirón","me dio un tirón","sentí un tirón en la espalda","siento tirón en el hombro","tengo tirones en el cuello","me dio tirón","el tirón del hombro sigue ahí","me quedó el tirón de ayer",
        "tirón muscular","noté un pequeño tirón","me pegó un tirón haciendo remo","me dio un tirón el día de tirón","tirón en la espalda","ayer, en tirón, me dio un tirón","se me hizo un tirón","el tirón no se me quita","hice tirón en el hombro",
        "tuve un tirón","con un tirón en el gemelo","el día de tirón me duele el codo"],true);
      mira(["agrega face pull al día de tirón","hoy hice tirón: jalón 4 de 10 con 50","ayer tirón","cambia tirón al martes","pasa tirón para el jueves","me toca tirón","en tirón pon remo en T","tirón en la mañana","pon tirón en el jueves",
        "empuje, tirón y pierna","hazme la de tirón más corta","una rutina de tirón de espalda y bíceps","el tirón del jueves","quiero dos días de tirón","me salté tirón","me salté el tirón","hice el tirón completo","quita el curl de tirón",
        "la rutina Tirón está muy larga","ayer hice tirón y el jalón fue 4 de 10 con 55","mueve la rutina de tirón al viernes","sube el peso en el día de tirón","¿por qué el día de tirón lleva tanto bíceps?"],false);
      expect(mal).toEqual([]);});

    test("«No proponer» ya no sale en Ajustes, pero lo guardado no se pierde: entra en la copia y vuelve igual al importarla",async app=>{
      await app.arrancar(conIA(F.dueno));const id=app.w.iaCandidatos()[0];
      app.sembrar(conIA(F.dueno,null,{rp_prefs:Object.assign(F.dueno().rp_prefs,{evitar:[id]})}));
      for(const t of app.ajustes().concat(null)){app.ajuste(t);expect([t,app.texto("#setBody").indexOf("No proponer")]).toEqual([t,-1]);expect(boton(app,"Elegir ejercicios")).toBe(undefined);}
      expect(app.texto("#setBody")).toContain("Entrenador con Claude");
      /* otra preferencia de Ajustes reescribe rp_prefs y lo deja */
      app.$("#wakeTog").click();expect(app.leer("rp_prefs").keepAwake).toBe(false);expect(app.leer("rp_prefs").evitar).toEqual([id]);
      const d=await exportar(app);
      expect(JSON.parse(JSON.parse(d.texto).store.rp_prefs).evitar).toEqual([id]);
      /* en un telefono sin el dato; abrir y cerrar otra hoja no lo trae */
      const sin=app.leer("rp_prefs");delete sin.evitar;localStorage.setItem("rp_prefs",JSON.stringify(sin));app.w.openPlan(0);app.ev("sordoT=-Infinity");
      expect("evitar" in app.leer("rp_prefs")).toBe(false);
      app.w.closePlan();await app.hasta(()=>!app.$("#planov").classList.contains("show"),2000,"que se cierre la hoja");
      const recarga=app.cargo();importar(app,d.texto);
      await app.hasta(()=>ultimoToast(app).indexOf("Copia restaurada")>=0,5000,"el aviso de restaurada");
      await recarga;await app.listo();
      expect(app.leer("rp_prefs").evitar).toEqual([id]);});
  });

  /* ---- HU-06i: dictar series ----
     Cada prueba arranca la app de cero con el asistente listo en Empuje: la
     hoja y la sesion no pasan de una prueba a otra. */
  const K="gym_empuje";
  async function enEmpuje(app,extra,respuesta){await app.arrancar(conIA(F.dueno,null,extra));
    const f=falsa(app,respuesta);app.w.openRoutine(K);return f;}
  /* los ejercicios de las pruebas, elegidos de lo permitido: uno con peso y
     series anteriores (para el record), otro con peso, uno de reps sin carga,
     uno que el guiado solo da por hecho y uno por tiempo */
  function ejercicios(app){const p=app.w.iaCandidatos(K),m=id=>app.w.iaMedida(id),logs=app.w.loadLogs();
    const pesos=p.filter(id=>m(id)==="peso"&&app.w.iaRegistrable(id)),
      o={peso:pesos.find(id=>(logs[id]||[]).length)||pesos[0],sinCarga:p.find(id=>m(id)==="reps"&&app.w.iaRegistrable(id)),
        soloVisto:p.find(id=>m(id)==="reps"&&!app.w.iaRegistrable(id)),tiempo:p.find(id=>m(id)==="tiempo")};
    o.peso2=pesos.find(id=>id!==o.peso);
    Object.keys(o).forEach(k=>{if(!o[k])throw new Error("sin ejercicio "+k+" en lo permitido");});
    return o;}
  const S=(id,o)=>Object.assign({ejercicio_id:id,peso_kg:null,reps:null,segundos:null,rir:null},o);
  const dictado=(series,noEnt)=>resp({series:series,no_entendi:noEnt||[]});
  /* la prueba vuelve a abrir enseguida de cerrar; una persona tarda mas que
     SERIE_MS, el instante en que la rutina no recibe toques (ver el doble toque) */
  const abrir=app=>{const b=app.$("#iaDictarBox button");if(!b)throw new Error("no está el botón de dictar");app.ev("iaCierreT=-Infinity");b.click();
    expect(app.$("#iaov").classList.contains("show")).toBe(true);};
  const escribe=(app,t)=>{const x=app.$("#iaTexto");x.value=t;x.dispatchEvent(new app.w.Event("input"));};
  const enIA=(app,txt)=>boton(app,txt,"#iaBody");
  async function entender(app){enIA(app,"Entender lo dictado").click();
    await app.hasta(()=>app.ev("iaD&&iaD.fase")!=="pensando",3000,"la respuesta del asistente");}
  async function dicta(app,t){abrir(app);escribe(app,t);await entender(app);}
  const filas=app=>app.$$("#iaBody .iafila").map(f=>({id:f.dataset.id,nombre:f.querySelector(".iaej").textContent,
    cifras:[...f.querySelectorAll("input")].map(i=>i.value),texto:f.querySelector(".iafila2").textContent.replace(/\s+/g," ").trim()}));
  const aviso=app=>app.texto("#iaBody .caveatbox[role=alert]");
  /* lo que guarda la app, sin las horas, que cambian de una vez a otra */
  const sinHora=v=>JSON.parse(JSON.stringify(v===undefined?null:v,(k,x)=>(k==="t"||k==="lastAt"||k==="startedAt")?undefined:x));
  async function cerrada(app){await app.hasta(()=>!app.$("#iaov").classList.contains("show"),3000,"que se cierre la hoja");}
  /* reconocimiento de voz de mentira: nunca escucha nada, la prueba le dicta */
  function vozFalsa(app){const v={inst:[]};
    app.w.SpeechRecognition=class{constructor(){v.inst.push(this);}start(){this.empezo=true;}
      stop(){this.paro=true;if(this.onend)this.onend();}abort(){this.aborto=true;}};
    v.oye=t=>v.inst[v.inst.length-1].onresult({results:[[{transcript:t}]]});
    return v;}

  escenario("Asistente · dictar series (HU-06i)",F.dueno,()=>{
    test("«Dictar series» solo sale con el asistente disponible, y se va y vuelve con la red",async app=>{
      await app.arrancar(F.dueno);app.w.openRoutine(K);
      expect(app.$("#iaDictarBox").innerHTML).toBe("");
      const sale=async extra=>{app.sembrar(extra);app.w.openRoutine(K);return !!app.$("#iaDictarBox button");};
      expect(await sale(conIA(F.dueno,{consentimiento:{v:0,fecha:"2026-01-01"}}))).toBe(false);
      expect(await sale(conIA(F.dueno,{tope_usd:1},{ia_gasto:{mes:mes(0),usd:1,llamadas:9,por_funcion:{}}}))).toBe(false);
      expect(await sale(conIA(F.dueno))).toBe(true);
      expect(app.texto("#iaDictarBox")).toContain("Dictar");
      sinRed(app,true);
      try{expect(app.$("#iaDictarBox button")).toBeFalsy();}finally{sinRed(app,false);}
      expect(!!app.$("#iaDictarBox button")).toBe(true);});

    test("envía solo el texto, la lista de permitidos (los de hoy primero) y la unidad, con el modelo y el esfuerzo bajo",async app=>{
      const E={elevaciones_laterales:1},dos=[F.fecha(2),F.fecha(9)];
      const f=await enEmpuje(app,{rp_prefs:Object.assign(F.dueno().rp_prefs,{evitar:Object.keys(E)}),
        rp_pain:{fondos_paralelas:dos}},dictado([]));
      const texto="press de banca, tres series de 10 con 40 kilos, la última a RIR 1";
      await dicta(app,texto);
      expect(f.llamadas).toHaveLength(1);
      const b=f.llamadas[0].b,perm=app.w.iaCandidatos(K),EX=app.ev("EX"),med={peso:"peso y repeticiones",reps:"repeticiones",tiempo:"tiempo"};
      expect(Object.keys(b).sort()).toEqual(["betas","fallbacks","max_tokens","messages","model","output_config","system"]);
      expect(b.max_tokens).toBe(8000);
      ["por lado","Sin peso"].forEach(t=>expect(app.ev("IA_SIS_DICTAR")).toContain(t));
      expect(b.model).toBe("claude-opus-5-6");expect(b.output_config.effort).toBe("low");
      expect(b.system).toEqual([{type:"text",text:app.ev("IA_SIS_DICTAR")}]);
      expect(b.messages).toEqual([{role:"user",content:[
        {type:"text",text:"Ejercicios que se pueden registrar (id | nombre | se mide en):\n"+perm.map(id=>id+" | "+EX[id].name+" | "+med[app.w.iaMedida(id)]+(/_side$/.test(EX[id].type)?" por lado":"")).join("\n"),cache_control:{type:"ephemeral"}},
        {type:"text",text:"Unidad de peso: kg.\nLo que dijo la persona:\n"+texto}]}]);
      /* los ids van como enum, en el mismo orden: primero la rutina de hoy */
      const it=b.output_config.format.schema.properties.series.items;
      expect(it.properties.ejercicio_id).toEqual({type:"string",enum:perm});
      const l=app.w.effList(K).filter(id=>perm.indexOf(id)>=0);expect(perm.slice(0,l.length)).toEqual(l);
      expect(it.required).toEqual(["ejercicio_id","peso_kg","reps","segundos","rir"]);
      expect(it.additionalProperties).toBe(false);
      /* sin min ni max, que la salida estructurada no admite */
      expect(JSON.stringify(b.output_config.format.schema)).not.toMatch(/minimum|maximum|minLength|nullable/);
      /* lo vetado y lo que tiene molestias tambien se registra, y la peticion no
         dice por que esta cada uno; ni fechas, ni el objetivo (la fecha de la
         beta va en betas, fuera de lo que se dice) */
      ["elevaciones_laterales","fondos_paralelas"].forEach(x=>expect(perm).toContain(x));
      const todo=JSON.stringify(b),dicho=JSON.stringify([b.system,b.messages]);
      ["masa","rp_","No proponer","molestia"].forEach(x=>expect(todo).not.toContain(x));
      expect(app.w.iaCatalogo(perm).split("\n").some(l=>/_side$/.test((EX[l.split(" | ")[0]]||{}).type||"")&&/ por lado$/.test(l))).toBe(true);
      expect(dicho).not.toMatch(/\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/);
      expect(f.llamadas[0].senal).toBe(true);});

    test("lo entendido se enseña para revisar, editable y en azul de información; nada se guarda hasta «Guardar»",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app),antes=app.foto();
      falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10}),S(E.peso,{peso_kg:40,reps:10}),S(E.peso,{peso_kg:40,reps:10,rir:1})]));
      app.w.openRoutine(K);await dicta(app,"tres de diez con cuarenta, la última a RIR 1");
      expect(filas(app).map(x=>[x.id,x.cifras])).toEqual([[E.peso,["40","10"]],[E.peso,["40","10"]],[E.peso,["40","10"]]]);
      expect(filas(app)[2].texto).toContain("podías 1 más");
      /* a 320 px la linea parte antes de «podías»: sin un punto suelto delante */
      expect(app.$$("#iaBody .iafila")[2].querySelector(".iafila2").textContent).not.toContain("·");
      expect(app.texto("#iaTitle")).toBe("Revisa y guarda");
      expect(app.texto("#iaBody")).not.toMatch(/RIR|token/i);
      expect(app.texto("#iaBody .qwhy")).toContain("Sugerencia del entrenador");
      expect(enIA(app,"Guardar 3 series")).toBeTruthy();expect(enIA(app,"Cancelar")).toBeTruthy();
      expect(filas(app)[0].nombre).toBe(app.ev("EX")[E.peso].name);
      /* para cambiar el ejercicio, solo lo permitido; «Volver» lo deja igual */
      app.$$("#iaBody .iafila")[0].querySelector(".minibtn").click();
      expect(app.$$("#iaBody .planopt").map(o=>o.dataset.id)).toEqual(app.w.iaCandidatos(K));
      expect(app.$("#iaBody .planopt.sel").dataset.id).toBe(E.peso);
      enIA(app,"Volver").click();expect(filas(app)[0].id).toBe(E.peso);
      expect(app.foto()).toEqual(antes);
      enIA(app,"Cancelar").click();await cerrada(app);
      expect(app.foto()).toEqual(antes);
      expect(app.ev("iaD")).toBe(null);});

    test("«Guardar» apunta por el mismo camino que el guiado: sesión, reserva, récord y el ejercicio hecho",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      const f=falsa(app,dictado([S(E.peso,{peso_kg:150,reps:10}),S(E.peso,{peso_kg:150,reps:10,rir:1}),
        S(E.sinCarga,{reps:12,peso_kg:30}),S(E.soloVisto,{reps:20}),S(E.tiempo,{segundos:45})]));
      app.w.openRoutine(K);await dicta(app,"lo de hoy");
      expect(filas(app).map(x=>x.cifras)).toEqual([["150","10"],["150","10"],["12"],[],[]]);
      expect(filas(app)[1].texto).toContain("podías 1 más");
      expect(filas(app).map(x=>/se marca como hecho/.test(x.texto))).toEqual([false,false,false,true,true]);
      expect(filas(app)[3].texto).toContain("20 reps");expect(filas(app)[4].texto).toContain("45 s");
      enIA(app,"Guardar 5 series").click();await cerrada(app);
      expect(app.activa()).toBe("routine");expect(ultimoToast(app)).toContain("5 series guardadas");
      const s=app.leer("rp_session");
      expect(s.key).toBe(K);expect(s.date).toBe(app.w.today());
      expect(sinHora(s.log)).toEqual({[E.peso]:[{w:150,reps:10},{w:150,reps:10,rir:1}],[E.sinCarga]:[{w:0,reps:12}]});
      /* 150 kg supera lo de antes: record, como desde el guiado */
      expect((s.pr||[]).some(p=>p.id===E.peso&&p.i===0)).toBe(true);
      /* hecho al llegar a las series previstas, como en el guiado; lo que el
         guiado no apunta con cifras queda hecho, que es lo unico que se guarda */
      const ch=(app.leer("rp_checks")||{})[app.w.today()][K],prev=id=>app.w.dose(K,id).sets||1;
      expect([E.peso,!!ch[E.peso]]).toEqual([E.peso,2>=prev(E.peso)]);
      expect([E.sinCarga,!!ch[E.sinCarga]]).toEqual([E.sinCarga,1>=prev(E.sinCarga)]);
      [E.soloVisto,E.tiempo].forEach(id=>expect([id,ch[id]]).toEqual([id,true]));
      expect(f.llamadas).toHaveLength(1);});

    test("lo dictado queda igual que lo registrado a mano en el guiado, también al finalizar",async app=>{
      const una=async dictar=>{await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
        if(dictar){falsa(app,dictado([S(E.peso,{peso_kg:150,reps:10}),S(E.peso,{peso_kg:150,reps:9,rir:1})]));
          app.w.openRoutine(K);await dicta(app,"dos series");enIA(app,"Guardar 2 series").click();await cerrada(app);}
        else{app.w.openRoutine(K);app.w.startRoutine(E.peso);await app.hasta(()=>app.activa()==="guided",2000,"el guiado");
          app.ev("curW=150;curReps=10");app.w.logSet();
          await app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el descanso");app.w.skipRest();
          /* el descanso entra a los SERIE_MS justos y a veces el reloj marca 299,9:
             sin esperar al candado del doble toque, esta serie no entraba */
          await app.hasta(()=>app.ev("performance.now()-serieT>=SERIE_MS"),3000,"el candado del doble toque");
          app.ev("curW=150;curReps=9");app.w.setRir(1);app.w.logSet();
          await app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el descanso");
          /* el guiado lo da por hecho al pasar al siguiente tras la ultima serie prevista */
          if(2>=(app.w.dose(K,E.peso).sets||1))app.w.markCheck(K,E.peso,true);
          app.w.guidedExit();
          /* que el atras termine antes de cambiar de app: si no, va a la pagina del arnes */
          await app.hasta(()=>app.activa()==="routine",3000,"la rutina");}
        const s=app.leer("rp_session"),ses={log:sinHora(s.log),pr:sinHora(s.pr),check:app.leer("rp_checks")};
        app.w.finishSession(K,"check");
        return {ses:ses,logs:sinHora(app.leer("rp_logs")[E.peso]),prs:sinHora(app.leer("rp_history")[0].prs||null)};};
      const mano=await una(false),voz=await una(true);
      expect(voz.ses).toEqual(mano.ses);expect(voz.logs).toEqual(mano.logs);expect(voz.prs).toEqual(mano.prs);
      expect(mano.ses.log[Object.keys(mano.ses.log)[0]]).toHaveLength(2);});

    test("las notas de los ejercicios no se envían nunca, y dictar conserva la de hoy hasta el historial (HU-33)",async app=>{
      const D=conIA(F.dueno);Object.keys(D.rp_logs).forEach(id=>D.rp_logs[id].forEach(r=>{r.note="nota secreta de otro día";}));
      await app.arrancar(D);const E=ejercicios(app),f=falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10})]));
      app.w.openRoutine(K);app.w.startRoutine(E.peso);await app.hasta(()=>app.activa()==="guided",2000,"el guiado");
      app.abreMas();const c=app.$("#masBody #notaHoy");c.value="nota secreta de hoy";c.dispatchEvent(new app.w.Event("input"));
      await app.cierraMas();app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      await dicta(app,"una de diez con cuarenta");enIA(app,"Guardar 1 serie").click();await cerrada(app);
      expect(f.llamadas).toHaveLength(1);expect(JSON.stringify(f.llamadas[0].b)).not.toContain("secreta");
      const s=app.leer("rp_session");expect(s.log[E.peso]).toHaveLength(1);expect(s.notes).toEqual({[E.peso]:"nota secreta de hoy"});
      app.w.finishSession(K,"check");expect(app.leer("rp_logs")[E.peso].slice(-1)[0].note).toBe("nota secreta de hoy");});

    test("una serie dictada se borra y se deshace en el guiado como una a mano",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10}),S(E.peso,{peso_kg:42.5,reps:8})]));
      app.w.openRoutine(K);await dicta(app,"dos");enIA(app,"Guardar 2 series").click();await cerrada(app);
      app.w.startRoutine(E.peso);await app.hasta(()=>app.activa()==="guided",2000,"el guiado");
      expect(app.$$("#guided .setline").length).toBe(2);
      app.$("#guided .setline .del").click();
      expect(sinHora(app.leer("rp_session").log[E.peso])).toEqual([{w:42.5,reps:8}]);
      app.$("#toast .tact").click();
      expect(sinHora(app.leer("rp_session").log[E.peso])).toEqual([{w:40,reps:10},{w:42.5,reps:8}]);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");});

    test("las series que ya había hoy se conservan y lo dictado se añade detrás",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app),t0=Date.now()-60000;
      app.sembrar(conIA(F.dueno,null,{rp_session:{v:1,key:K,date:app.w.today(),startedAt:t0,lastAt:t0,stepi:0,src:"guided",
        log:{[E.peso]:[{w:30,reps:8,t:t0}]}}}));
      falsa(app,dictado([S(E.peso,{peso_kg:32.5,reps:8}),S(E.peso2,{peso_kg:20,reps:12})]));
      app.w.openRoutine(K);await dicta(app,"dos más");enIA(app,"Guardar 2 series").click();await cerrada(app);
      const s=app.leer("rp_session");
      expect(s.startedAt).toBe(t0);
      expect(sinHora(s.log)).toEqual({[E.peso]:[{w:30,reps:8},{w:32.5,reps:8}],[E.peso2]:[{w:20,reps:12}]});});

    test("lo corregido a mano manda, y una serie que no vale no deja guardar nada",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10}),S(E.peso,{peso_kg:40,reps:10}),S(E.peso,{peso_kg:40,reps:10})]));
      app.w.openRoutine(K);await dicta(app,"tres");const antes=app.foto();
      const fila=i=>app.$$("#iaBody .iafila")[i],pon=(i,j,v)=>{const x=fila(i).querySelectorAll("input")[j];x.value=v;x.dispatchEvent(new app.w.Event("input"));};
      pon(0,0,"42,5");
      fila(1).querySelector(".minibtn").click();app.$('#iaBody .planopt[data-id="'+E.peso2+'"]').click();
      expect(filas(app).map(x=>x.id)).toEqual([E.peso,E.peso2,E.peso]);
      expect(filas(app)[0].cifras).toEqual(["42,5","10"]);
      fila(2).querySelector(".del").click();
      expect(enIA(app,"Guardar 2 series")).toBeTruthy();
      pon(1,1,"");enIA(app,"Guardar 2 series").click();
      expect(aviso(app)).toBe("Revisa la serie 2: faltan las repeticiones.");
      pon(1,1,"diez");enIA(app,"Guardar 2 series").click();
      expect(aviso(app)).toBe("Revisa la serie 2: las repeticiones no cuadran.");
      expect(app.foto()).toEqual(antes);
      /* cambiada a uno por tiempo, la serie solo lo da por hecho: no pide cifras */
      fila(0).querySelector(".minibtn").click();app.$('#iaBody .planopt[data-id="'+E.tiempo+'"]').click();
      expect(filas(app)[0].cifras).toEqual([]);expect(filas(app)[0].texto).toContain("se marca como hecho");
      pon(1,1,"12");enIA(app,"Guardar 2 series").click();await cerrada(app);
      expect(sinHora(app.leer("rp_session").log)).toEqual({[E.peso2]:[{w:40,reps:12}]});
      expect(app.leer("rp_checks")[app.w.today()][K][E.tiempo]).toBe(true);});

    test("con otra rutina a medias hoy no se guarda nada y la hoja sigue abierta",async app=>{
      /* Empuje a medias: se dicta en Pierna */
      await app.arrancar(conIA(F.aMedias));const P="gym_pierna";
      expect(app.leer("rp_session").key).not.toBe(P);
      const id=app.w.iaCandidatos(P).find(x=>app.w.iaMedida(x)==="peso");
      falsa(app,dictado([S(id,{peso_kg:40,reps:10})]));
      app.w.openRoutine(P);const antes=app.foto();await dicta(app,"una");
      enIA(app,"Guardar 1 serie").click();
      expect(aviso(app)).toContain("a medias");expect(aviso(app)).toContain("No se ha guardado nada");
      expect(app.foto()).toEqual(antes);expect(app.$("#iaov").classList.contains("show")).toBe(true);});

    test("ids inventados o de fuera de las rutinas y cifras imposibles van a «No entendí» con su motivo; lo de «No proponer» se registra igual",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app),casa=app.w.iaEjerciciosDe(app.ev("IA_CASA"))
        .find(id=>app.w.iaCandidatos().indexOf(id)<0);
      app.sembrar(conIA(F.dueno,null,{rp_prefs:Object.assign(F.dueno().rp_prefs,{evitar:[E.peso2]})}));
      falsa(app,dictado([S("press_inventado",{peso_kg:40,reps:10}),S(casa,{reps:10}),S(E.peso2,{peso_kg:20,reps:10}),
        S(E.peso,{peso_kg:900,reps:10}),S(E.peso,{peso_kg:40,reps:0}),S(E.tiempo,{}),S(E.peso,{peso_kg:40,reps:10,rir:12}),
        S(E.peso,{peso_kg:40,reps:10})],["y luego estiré un poco"]));
      app.w.openRoutine(K);await dicta(app,"de todo un poco");
      /* el de «No proponer» se registra; el de tiempo sin tiempo sale para completarlo */
      expect(filas(app).map(x=>x.id)).toEqual([E.peso2,E.tiempo,E.peso]);
      const n=app.$$("#iaBody .ianoent li").map(li=>li.textContent);
      expect(n).toHaveLength(6);
      expect(n[0]).toBe("Un ejercicio que no está en tu lista (40 kg × 10 reps): no está en el catálogo");
      expect(n[1]).toContain("no está en tus rutinas");
      expect(n[2]).toContain("el peso no cuadra");expect(n[3]).toContain("las repeticiones no cuadran");
      expect(n[4]).toContain("lo de cuántas más podías no cuadra");
      expect(n[5]).toBe("y luego estiré un poco");
      expect(app.texto("#iaBody")).toContain("No entendí");
      expect(enIA(app,"Guardar 3 series")).toBeTruthy();});

    test("si falta un dato, la fila sale con el campo vacío para completarlo; «sin peso» es 0 kg",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      falsa(app,dictado([S(E.peso,{reps:10}),S(E.peso,{peso_kg:0,reps:8})]));
      app.w.openRoutine(K);await dicta(app,"diez y luego ocho sin peso");const antes=app.foto();
      expect(filas(app).map(x=>x.cifras)).toEqual([["","10"],["0","8"]]);expect(app.$("#iaBody .ianoent")).toBeFalsy();
      enIA(app,"Guardar 2 series").click();
      expect(aviso(app)).toBe("Revisa la serie 1: falta el peso.");
      /* el aviso queda a la vista y con el foco */
      expect(app.doc.activeElement).toBe(app.$("#iaBody [role=alert]"));
      expect(app.foto()).toEqual(antes);
      const x=app.$$("#iaBody .iafila")[0].querySelector("input");x.value="40";x.dispatchEvent(new app.w.Event("input"));
      enIA(app,"Guardar 2 series").click();await cerrada(app);
      expect(sinHora(app.leer("rp_session").log[E.peso])).toEqual([{w:40,reps:10},{w:0,reps:8}]);});

    test("un doble toque en «Guardar» guarda una sola vez, y el toque tardío no cae en la rutina",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10})]));
      app.w.openRoutine(K);await dicta(app,"una");
      const g=enIA(app,"Guardar 1 serie");g.click();g.click();await cerrada(app);
      expect(sinHora(app.leer("rp_session").log[E.peso])).toEqual([{w:40,reps:10}]);
      const cta=()=>app.$$("#routine button").find(b=>/startRoutine\(/.test(b.getAttribute("onclick")||""));
      cta().click();expect(app.activa()).toBe("routine");
      /* pasado el instante de la confirmacion, la rutina responde como siempre */
      await app.espera(400);cta().click();expect(app.activa()).toBe("guided");
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");});

    test("uno de otra rutina se avisa y se agrega al guardar; al finalizar está en la lista, en rp_logs y en el historial",async app=>{
      await app.arrancar(conIA(F.dueno));
      const fuera=app.w.iaCandidatos(K).find(id=>app.w.effList(K).indexOf(id)<0&&app.w.iaMedida(id)==="peso"&&app.w.iaRegistrable(id));
      expect(!!fuera).toBe(true);
      falsa(app,dictado([S(fuera,{peso_kg:20,reps:10})]));
      app.w.openRoutine(K);await dicta(app,"una de otra");
      expect(app.texto("#iaBody .iafila")).toContain("No está en esta rutina: al guardar se agrega.");
      enIA(app,"Guardar 1 serie").click();await cerrada(app);
      expect(app.w.puestosFijos(K).some(x=>x.id===fuera)).toBe(true);expect(app.w.effList(K)).toContain(fuera);
      expect(ultimoToast(app)).toContain("agregado a la rutina");
      /* la fila lleva el nombre entero (HU-62) */
      expect(app.texto("#routine")).toContain(app.ev("EX."+fuera+".name"));
      app.w.finishSession(K,"check");
      expect(sinHora(app.leer("rp_logs")[fuera].slice(-1)[0].sets)).toEqual([{w:20,reps:10}]);
      const h=JSON.stringify(app.leer("rp_history")[0]),EX=app.ev("EX");
      expect(h.indexOf(fuera)>=0||h.indexOf(EX[fuera].name)>=0).toBe(true);});

    test("con el teléfono lleno no dice «guardadas»: queda a la vista el aviso de que no cupo",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10})]));
      app.w.openRoutine(K);await dicta(app,"una");
      const P=app.w.Storage.prototype,orig=P.setItem;
      P.setItem=function(k,v){if(k==="rp_session"||k==="rp_checks")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{enIA(app,"Guardar 1 serie").click();await cerrada(app);}finally{P.setItem=orig;}
      expect(ultimoToast(app)).toContain("No cupo");expect(ultimoToast(app)).not.toContain("guardada");
      /* la serie sigue en memoria, como con el guiado */
      expect(sinHora(app.ev("sessionLog")[E.peso])).toEqual([{w:40,reps:10}]);});

    test("sin sitio para las series, el de fuera no se agrega; si solo no cabe agregarlo, el aviso dice que las series sí se guardaron",async app=>{
      async function guarda(falla){await app.arrancar(conIA(F.dueno));
        const fuera=app.w.iaCandidatos(K).find(id=>app.w.effList(K).indexOf(id)<0&&app.w.iaMedida(id)==="peso"&&app.w.iaRegistrable(id));
        falsa(app,dictado([S(fuera,{peso_kg:20,reps:10})]));
        app.w.openRoutine(K);await dicta(app,"una de otra");
        const P=app.w.Storage.prototype,orig=P.setItem;
        P.setItem=function(k,v){if(k===falla)throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
        try{enIA(app,"Guardar 1 serie").click();await cerrada(app);}finally{P.setItem=orig;}
        return fuera;}
      const agregados=()=>app.w.puestosFijos(K).map(x=>x.id);
      let fuera=await guarda("rp_session");
      expect(ultimoToast(app)).toContain("No cupo");expect(agregados()).not.toContain(fuera);expect(app.w.effList(K)).not.toContain(fuera);
      fuera=await guarda("rp_rutinas");
      expect(ultimoToast(app)).toContain("Las series se guardaron");expect(ultimoToast(app)).toContain(app.w.shortName(fuera));
      expect(ultimoToast(app)).not.toContain("No cupo en el teléfono");
      expect(sinHora(app.leer("rp_session").log[fuera])).toEqual([{w:20,reps:10}]);expect(agregados()).not.toContain(fuera);});

    test("400 de Opus 5.6 ofrece pasar a Sonnet o a Haiku desde la hoja, con el texto intacto",async app=>{
      const f=await enEmpuje(app,null,A=>new A.BadRequestError("400 "+RETENCION));abrir(app);escribe(app,"press 40 por 10");
      await entender(app);
      expect(aviso(app)).toBe(app.ev("IA_MSG.retencion"));expect(app.texto("#iaov")).not.toContain("retention");expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      enIA(app,"Usar Sonnet 5.6").click();
      expect(app.leer("ia_ajustes").modelo).toBe("claude-sonnet-5-6");
      expect(aviso(app)).toContain("Ahora usa Sonnet 5.6");expect(enIA(app,"Usar Haiku 5.5")).toBeFalsy();
      /* con Sonnet el 400 ya no habla de retencion ni ofrece cambiar */
      await entender(app);expect(aviso(app)).toBe(app.ev("IA_MSG.peticion"));expect(enIA(app,"Usar Haiku 5.5")).toBeFalsy();
      expect(f.llamadas.map(x=>x.b.model)).toEqual(["claude-opus-5-6","claude-sonnet-5-6"]);});

    test("un 400 de Opus 5.6 por saldo o por otra cosa no culpa a la retención ni enseña el texto del error",async app=>{
      const f=await enEmpuje(app,null,A=>new A.BadRequestError("400 "+SIN_SALDO));abrir(app);escribe(app,"press 40 por 10");
      await entender(app);
      expect(aviso(app)).toBe(app.ev("IA_MSG.saldo"));expect(enIA(app,"Usar Sonnet 5.6")).toBeFalsy();
      f.resp=A=>new A.BadRequestError("400 messages: text content blocks must be non-empty");
      await entender(app);expect(aviso(app)).toBe(app.ev("IA_MSG.peticion"));expect(enIA(app,"Usar Sonnet 5.6")).toBeFalsy();
      expect(app.texto("#iaov")).not.toMatch(/credit|non-empty/i);expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      expect(f.llamadas.map(x=>x.b.model)).toEqual(["claude-opus-5-6","claude-opus-5-6"]);});

    test("al cambiar de fase la hoja vuelve arriba: la revisión y la lista para elegir no abren desplazadas",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      falsa(app,dictado(Array.from({length:15},(x,i)=>S(E.peso,{peso_kg:40,reps:i+1}))));
      app.w.openRoutine(K);await dicta(app,"quince series");
      const c=app.$("#iaov .ovcard"),abajo=()=>{c.scrollTop=c.scrollHeight;expect(c.scrollTop).toBeGreaterThan(0);};
      expect(c.scrollTop).toBe(0);abajo();
      app.$$("#iaBody .iafila")[14].querySelector("button.minibtn").click();
      expect(app.texto("#iaTitle")).toBe("Ejercicio de la serie 15");expect(c.scrollTop).toBe(0);
      abajo();app.$$("#iaBody .planopt").find(o=>o.dataset.id===E.peso2).click();
      expect(app.texto("#iaTitle")).toBe("Revisa y guarda");expect(c.scrollTop).toBe(0);expect(filas(app)[14].id).toBe(E.peso2);
      /* y al volver al texto y otra vez a la revision */
      abajo();enIA(app,"Corregir el texto").click();expect(c.scrollTop).toBe(0);
      await entender(app);expect(app.texto("#iaTitle")).toBe("Revisa y guarda");expect(c.scrollTop).toBe(0);});

    test("«Borrar todos mis datos» también olvida lo escrito sin guardar",async app=>{
      await enEmpuje(app,null,dictado([]));abrir(app);escribe(app,"press 40 por 10");
      app.w.iaCerrar();await cerrada(app);
      expect(app.ev("iaBorrador&&iaBorrador.texto")).toBe("press 40 por 10");
      app.w.__respuestaConfirm=true;app.w.wipe();
      expect(app.ev("iaBorrador")).toBe(null);});

    test("lo que dice el modelo se pinta escapado, nunca como HTML",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app),malo='<img src=x onerror="window.__xss=1">';
      falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10})],[malo,"<b>negrita</b>"]));
      app.w.openRoutine(K);await dicta(app,malo);
      await app.espera(50);
      expect(app.$("#iaBody img")).toBeFalsy();expect(app.$("#iaBody .ianoent b")).toBeFalsy();
      expect(app.w.__xss).toBe(undefined);
      expect(app.texto("#iaBody .ianoent")).toContain(malo);});

    test("sin ninguna serie entendida no hay «Guardar»: se corrige el texto y se vuelve a probar",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      const f=falsa(app,dictado([],["algo que no es una serie"]));
      app.w.openRoutine(K);await dicta(app,"hola");
      expect(app.texto("#iaBody")).toContain("No entendió ninguna serie");
      expect(app.$$("#iaBody button").some(b=>/Guardar/.test(b.textContent))).toBe(false);
      enIA(app,"Corregir el texto").click();
      expect(app.$("#iaTexto").value).toBe("hola");
      escribe(app,"press 40 por 10");f.resp=dictado([S(E.peso,{peso_kg:40,reps:10})]);
      await entender(app);
      expect(filas(app).map(x=>x.id)).toEqual([E.peso]);
      expect(f.llamadas[1].b.messages[0].content[1].text).toContain("press 40 por 10");});

    test("rechazo, salida no válida, respuesta cortada o sin la forma pedida: su mensaje, el texto sigue y se cobra",async app=>{
      const f=await enEmpuje(app,null,null),antes=app.foto();
      abrir(app);escribe(app,"mi texto dictado");
      const casos=[[resp(undefined,{stop:"refusal"}),"rechazo"],[resp({series:[],no_entendi:[]},{stop:"schema_enforcement_failed"}),"esquema"],
        [resp('{"series":[',{stop:"max_tokens"}),"cortada"],[resp("esto no es JSON"),"esquema"],[resp({otra:"cosa"}),"esquema"],
        [resp({series:"no",no_entendi:[]}),"esquema"]];
      for(let i=0;i<casos.length;i++){f.resp=casos[i][0];await entender(app);
        expect([i,aviso(app)]).toEqual([i,app.ev("IA_MSG."+casos[i][1])]);
        expect([i,app.$("#iaTexto").value]).toEqual([i,"mi texto dictado"]);
        expect(app.leer("ia_gasto").llamadas).toBe(i+1);}
      expect(app.foto()).toEqual(antes);});

    test("sin red o con la API caída el texto no se pierde, y al volver se reintenta",async app=>{
      const f=await enEmpuje(app,null,null);const E=ejercicios(app);
      abrir(app);escribe(app,"press 40 por 10");
      f.resp=(A)=>new A.APIConnectionError("sin conexión");await entender(app);
      expect(aviso(app)).toBe(app.ev("IA_MSG.sinred"));expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      f.resp=(A)=>new A.InternalServerError("caída");await entender(app);
      expect(aviso(app)).toBe(app.ev("IA_MSG.servicio"));expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      /* sin conexion ni se llama; la hoja sigue abierta con el texto */
      sinRed(app,true);
      try{await entender(app);expect(f.llamadas).toHaveLength(2);expect(aviso(app)).toBe(app.ev("IA_MSG.sinred"));
        expect(app.$("#iaTexto").value).toBe("press 40 por 10");}
      finally{sinRed(app,false);}
      f.resp=dictado([S(E.peso,{peso_kg:40,reps:10})]);await entender(app);
      expect(filas(app).map(x=>x.id)).toEqual([E.peso]);});

    test("«Cancelar» mientras piensa corta la petición, deja el texto y la respuesta tardía no cuenta",async app=>{
      let suelta=null;
      const f=await enEmpuje(app,null,(A,b,o)=>new Promise((res,rej)=>{suelta=res;
        o.signal.addEventListener("abort",()=>rej(new A.APIUserAbortError("cancelada")));}));
      abrir(app);escribe(app,"press 40 por 10");
      enIA(app,"Entender lo dictado").click();
      await app.hasta(()=>app.texto("#iaBody").indexOf("Pensando")>=0,2000,"el «Pensando…»");
      expect(app.$("#iaTexto").disabled).toBe(true);
      enIA(app,"Cancelar").click();
      expect(aviso(app)).toBe(app.ev("IA_MSG.cancelado"));expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      await app.espera(50);
      expect(app.ev("iaD.fase")).toBe("texto");expect(f.llamadas).toHaveLength(1);
      /* cerrar la hoja mientras piensa tampoco deja nada detras */
      f.resp=()=>new Promise(res=>{suelta=res;});
      enIA(app,"Entender lo dictado").click();
      await app.hasta(()=>app.texto("#iaBody").indexOf("Pensando")>=0,2000,"el «Pensando…»");
      app.w.iaCerrar();await cerrada(app);
      const antes=app.foto();
      suelta(dictado([S(ejercicios(app).peso,{peso_kg:40,reps:10})]));await app.espera(80);
      expect(app.ev("iaD")).toBe(null);expect(app.foto()).toEqual(antes);
      expect(app.$("#iaov").classList.contains("show")).toBe(false);});

    test("el gasto real se suma en ia_gasto y, al llegar al tope, no se llama y el botón se va",async app=>{
      const u={input_tokens:4000,output_tokens:2000,cache_read_input_tokens:3000,cache_creation_input_tokens:0};
      const f=await enEmpuje(app,null,resp({series:[],no_entendi:[]},{usage:u}));
      await dicta(app,"hola");
      const g=app.leer("ia_gasto"),usd=app.w.iaCostoUSD("claude-opus-5-6",u);
      expect(g.mes).toBe(mes(0));expect(g.llamadas).toBe(1);
      expect(g.por_funcion.dictar.llamadas).toBe(1);expect(Math.abs(g.por_funcion.dictar.usd-usd)).toBeLessThan(1e-9);
      app.w.iaCerrar();await cerrada(app);
      /* tope casi gastado: el peor caso de la llamada ya no cabe */
      app.sembrar(conIA(F.dueno,{tope_usd:1},{ia_gasto:{mes:mes(0),usd:0.99,llamadas:30,por_funcion:{}}}));
      app.w.openRoutine(K);abrir(app);escribe(app,"press 40 por 10");await entender(app);
      expect(f.llamadas).toHaveLength(1);expect(aviso(app)).toBe(app.ev("IA_MSG.tope"));
      expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      app.w.iaCerrar();await cerrada(app);
      app.sembrar(conIA(F.dueno,{tope_usd:1},{ia_gasto:{mes:mes(0),usd:1,llamadas:31,por_funcion:{}}}));
      app.w.openRoutine(K);expect(app.$("#iaDictarBox button")).toBeFalsy();});

    test("si el texto habla de dolor, la línea de consulta sale arriba, antes que lo del asistente",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);
      falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10})],["me molesta el hombro"]));
      app.w.openRoutine(K);await dicta(app,"press 40 por 10, me molesta el hombro");
      const c=app.$("#iaBody").firstElementChild;
      expect(c.classList.contains("caveatbox")).toBe(true);
      expect(c.textContent.trim()).toBe(app.ev("IA_CONSULTA"));
      app.w.iaVolverTexto();escribe(app,"press 40 por 10");await entender(app);
      expect(app.texto("#iaBody")).not.toContain(app.ev("IA_CONSULTA"));});

    test("con reconocimiento de voz: es-CO, el texto aparece en el campo y se puede corregir antes de enviar",async app=>{
      const f=await enEmpuje(app,null,dictado([]));const v=vozFalsa(app);
      abrir(app);escribe(app,"press 40 por 10.");
      /* con voz, «Hablar» es el boton principal */
      expect(enIA(app,"Hablar").className).toBe("btn");expect(enIA(app,"Entender lo dictado").className).toBe("btn sec");
      enIA(app,"Hablar").click();
      expect(v.inst).toHaveLength(1);expect(v.inst[0].lang).toBe("es-CO");expect(v.inst[0].empezo).toBe(true);
      expect(enIA(app,"Escuchando")).toBeTruthy();
      v.oye("remo con 50 por 12");
      expect(app.$("#iaTexto").value).toBe("press 40 por 10. remo con 50 por 12");
      v.inst[0].stop();expect(enIA(app,"Hablar")).toBeTruthy();
      escribe(app,"press 40 por 10. remo con 55 por 12");
      await entender(app);
      expect(f.llamadas[0].b.messages[0].content[1].text).toBe("Unidad de peso: kg.\nLo que dijo la persona:\npress 40 por 10. remo con 55 por 12");});

    test("sin reconocimiento de voz, o si falla, queda el campo de texto con lo escrito y el micrófono del teclado",async app=>{
      await enEmpuje(app,null,dictado([]));
      app.w.SpeechRecognition=undefined;app.w.webkitSpeechRecognition=undefined;
      abrir(app);
      expect(app.$$("#iaBody button").some(b=>/Hablar/.test(b.textContent))).toBe(false);
      expect(app.texto("#iaBody")).toContain("micrófono del teclado");
      expect(enIA(app,"Entender lo dictado").className).toBe("btn");
      app.w.iaCerrar();await cerrada(app);
      const v=vozFalsa(app);abrir(app);escribe(app,"lo que llevo");
      enIA(app,"Hablar").click();v.inst[0].onerror({error:"not-allowed"});
      expect(aviso(app)).toBe("No se pudo usar el micrófono. Escribe aquí o usa el micrófono del teclado.");
      expect(app.$("#iaTexto").value).toBe("lo que llevo");
      expect(app.$$("#iaBody button").some(b=>/Hablar/.test(b.textContent))).toBe(false);});

    test("cerrar sin guardar no pierde lo escrito: al volver a abrir sigue ahí; guardado, la hoja vuelve vacía",async app=>{
      await app.arrancar(conIA(F.dueno));const E=ejercicios(app);falsa(app,dictado([S(E.peso,{peso_kg:40,reps:10})]));
      app.w.openRoutine(K);abrir(app);escribe(app,"press 40 por 10");
      app.w.iaCerrar();await cerrada(app);
      abrir(app);expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      await entender(app);enIA(app,"Cancelar").click();await cerrada(app);
      abrir(app);expect(app.$("#iaTexto").value).toBe("press 40 por 10");
      /* en otra rutina no aparece */
      app.w.iaCerrar();await cerrada(app);app.w.openRoutine("gym_pierna");abrir(app);expect(app.$("#iaTexto").value).toBe("");
      app.w.iaCerrar();await cerrada(app);app.w.openRoutine(K);abrir(app);
      await entender(app);enIA(app,"Guardar 1 serie").click();await cerrada(app);
      abrir(app);expect(app.$("#iaTexto").value).toBe("");
      expect(iaClaves().filter(k=>k!=="ia_clave"&&k!=="ia_ajustes"&&k!=="ia_gasto")).toEqual([]);
      expect(Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).indexOf("press 40 por 10")>=0)).toBe(false);});

    test("el botón atrás cierra la hoja sin guardar, y vacía no se envía",async app=>{
      const f=await enEmpuje(app,null,dictado([]));const antes=app.foto();
      abrir(app);enIA(app,"Entender lo dictado").click();
      expect(aviso(app)).toBe("Escribe o dicta lo que hiciste.");expect(f.llamadas).toHaveLength(0);
      app.w.history.back();await cerrada(app);
      expect(app.activa()).toBe("routine");expect(app.foto()).toEqual(antes);});
  });

  /* ---- HU-06c: comentario al terminar ----
     Una sesion de verdad hasta la pantalla de fin: 26 y 28,5 kg hoy en el
     press; la vez anterior la traen los datos del dueño */
  const PB="press_banca_db",EL="elevaciones_laterales",PH="press_hombro_db";
  const cajaFin=app=>app.$("#iaFinBox"),botonFin=app=>app.$("#iaFinBox button");
  async function hastaFin(app,D,series){await app.arrancar(D);app.w.openRoutine(K);app.w.startRoutine();
    (series||[[PB,26,8],[PB,28.5,8,2],[EL,8,14]]).forEach(x=>app.w.apuntaSerie(x[0],x[1],x[2],x[3],null));
    app.w.finish();app.ev("iaF&&(iaF.t0=-Infinity)");app.calma();}
  const com=(o)=>resp(Object.assign({titular:"Buena sesión de empuje",puntos:[{tipo:"logro",texto:"Moviste 28,5 kg en el press de pecho.",ejercicio_id:PB}],consultar_profesional:false},o||{}));
  async function comenta(app){botonFin(app).click();await app.hasta(()=>app.ev("iaF&&iaF.fase")!=="pensando",3000,"el comentario");}
  const puntosFin=app=>app.$$("#iaFinBox .iapts li").map(l=>l.textContent.trim());
  const ptos=(...l)=>({puntos:l.map(x=>({tipo:x[1]||"logro",texto:x[0],ejercicio_id:x[2]===undefined?PB:x[2]}))});

  escenario("Asistente · comentario al terminar (HU-06c)",F.dueno,()=>{
    test("el botón sale solo en la pantalla de fin con algo guardado, y sin clave, permiso, tope o red no hay nada",async app=>{
      await hastaFin(app,F.dueno());
      expect(cajaFin(app).innerHTML).toBe("");
      await hastaFin(app,conIA(F.dueno,{consentimiento:{v:1,fecha:"2026-01-01"}}));expect(cajaFin(app).innerHTML).toBe("");
      await hastaFin(app,conIA(F.dueno,{tope_usd:0}));expect(cajaFin(app).innerHTML).toBe("");
      await hastaFin(app,conIA(F.dueno));
      expect(app.texto("#iaFinBox")).toBe("Comentario del entrenador");
      expect(app.leer("rp_logs")[PB].slice(-1)[0].sets).toHaveLength(2);expect(app.leer("rp_session")).toBe(null);
      sinRed(app,true);try{expect(cajaFin(app).innerHTML).toBe("");}finally{sinRed(app,false);}
      expect(!!botonFin(app)).toBe(true);
      /* sin nada guardado no hay sesion que comentar */
      await hastaFin(app,conIA(F.dueno),[]);
      expect(app.texto("#guided")).toContain("Nada nuevo que guardar");expect(!!cajaFin(app)).toBe(false);});

    test("el guardado no espera a la IA: se pide solo al tocar, y con la petición en camino se vuelve al inicio con todo guardado",async app=>{
      await app.arrancar(conIA(F.dueno));let suelta;const f=falsa(app,()=>new Promise(r=>{suelta=r;}));
      app.w.openRoutine(K);app.w.startRoutine();app.w.apuntaSerie(PB,26,8,null,null);app.w.finish();
      expect(f.llamadas).toHaveLength(0);
      /* el segundo toque de «Finalizar» no pide nada */
      app.calma();botonFin(app).click();expect(f.llamadas).toHaveLength(0);expect(app.ev("iaF.fase")).toBe("boton");
      app.ev("iaF.t0=-Infinity");botonFin(app).click();
      await app.hasta(()=>f.llamadas.length===1,3000,"la petición");
      expect(app.texto("#iaFinBox [role=status]")).toBe("Pensando…");
      const antes=app.foto();expect(app.leer("rp_logs")[PB].slice(-1)[0].sets).toHaveLength(1);
      app.calma();app.$("#guided .donepie .gbtn").click();
      await app.hasta(()=>app.activa()==="home",3000,"Inicio");
      expect(app.ev("iaF")).toBe(null);
      suelta(com());await app.espera(50);
      expect(app.foto()).toEqual(antes);expect(app.activa()).toBe("home");});

    test("envía la rutina, el objetivo y lo hecho hoy con la primera serie de la vez anterior; ni peso corporal, ni medidas, ni notas, ni fechas",async app=>{
      const D=conIA(F.dueno);D.rp_notes[PB]="nota-secreta";D.rp_bw=[{date:F.fecha(1),kg:77.7}];
      D.rp_medidas=[{date:F.fecha(1),cintura:83.3,brazo:36.6}];D.rp_pain={[PH]:[F.fecha(0)]};
      const ant=D.rp_logs[PB].slice(-1)[0].sets[0];
      await hastaFin(app,D,[[PB,26,8],[PB,200,8,2],[EL,8,14],[PH,14,9,3]]);const f=falsa(app,com());await comenta(app);
      expect(f.llamadas).toHaveLength(1);const b=f.llamadas[0].b,EX=app.ev("EX"),t=b.messages[0].content[0].text,l=t.split("\n");
      expect(b.messages[0].content).toHaveLength(1);
      expect(b.max_tokens).toBe(4000);expect(b.output_config.effort).toBe("low");expect(b.model).toBe("claude-opus-5-6");
      expect(b.system).toEqual([{type:"text",text:app.ev("IA_SIS_FIN")}]);
      expect(l[0]).toBe("Rutina: Empuje.");expect(l[1]).toBe("Objetivo: ganar músculo.");
      const de=id=>l.find(x=>x.indexOf(id+" | ")===0);
      expect(de(PB)).toBe([PB,EX[PB].name,"26 kg c/u × 8; 200 kg c/u × 8 (podía hacer 2 más)",app.w.fmtSet(ant,PB),"sí","no"].join(" | "));
      expect(de(PH)).toContain("14 kg c/u × 9 (podía hacer 3 o más)");expect(de(PH).split(" | ").slice(-1)[0]).toBe("sí");
      expect(l).toHaveLength(6);
      const todo=JSON.stringify(b);
      ["nota-secreta","77.7","77,7","83.3","83,3","36.6","36,6"].forEach(x=>expect(todo).not.toContain(x));
      expect(JSON.stringify([b.system,b.messages])).not.toMatch(/\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/);
      const it=b.output_config.format.schema.properties.puntos.items.properties;
      expect(it.ejercicio_id.anyOf[0].enum.slice().sort()).toEqual([PB,EL,PH].sort());
      expect(JSON.stringify(b.output_config.format.schema)).not.toMatch(/minimum|maximum|minLength|maxLength|maxItems|nullable/);
      /* con otro objetivo, el sistema es el mismo y lo dice la parte que cambia */
      app.sembrar(Object.assign(conIA(F.madre)));expect(app.ev("iaObjetivo()")).toBe("Objetivo: salud y mantenimiento.");});

    test("como mucho 3 puntos de 160 caracteres, y ninguno sobre un ejercicio que no es de la sesión",async app=>{
      await hastaFin(app,conIA(F.dueno));const largo="Una frase corta. "+"palabra ".repeat(40);
      falsa(app,com(Object.assign({titular:"t".repeat(20)+" "+"u ".repeat(80)},ptos([largo],["Uno."],["No es de hoy.","logro","hack_squat"],["No existe.","logro","inventado_x"],
        ["La prensa inclinada te vendría bien.","proxima_vez",null],["Tipo raro.","receta"],[7],["Dos."],["Tres."]))));
      await comenta(app);const p=puntosFin(app);
      expect(p).toHaveLength(3);p.forEach(x=>expect(x.length<=160).toBe(true));
      expect(p[0]).toContain("…");expect(p.slice(1)).toEqual(["Uno.","Dos."]);
      expect(app.texto("#iaFinBox .qwhy b").length<=90).toBe(true);
      expect(app.texto("#iaFinBox")).toContain("Sugerencia del entrenador");});

    test("un peso que no está en la sesión de hoy ni en la anterior descarta el punto; los que sí están, con coma",async app=>{
      const D=conIA(F.dueno),ant=D.rp_logs[PB].slice(-1)[0].sets[0].w;
      await hastaFin(app,D);falsa(app,null);
      const v=t=>{const r=app.w.iaValidaFin({titular:"",puntos:[{tipo:"logro",texto:t,ejercicio_id:PB}],consultar_profesional:false},app.w.iaSesionFin(K,[PB,EL]));
        return r&&r.puntos[0].texto;};
      expect(v("Pasaste de "+ant+" kg a 28.5 kg.")).toBe("Pasaste de "+String(ant).replace(".",",")+" kg a 28,5 kg.");
      expect(v("Hiciste 26 kg × 8, 28,5 kg × 8.")).toBe("Hiciste 26 kg × 8, 28,5 kg × 8.");
      expect(v("Hiciste 8 × 26 kg.")).toBe("Hiciste 8 × 26 kg.");
      ["La próxima, 33 kg.","Entre 26 y 33 kg.","De 21 a 26 kg.","Sube a treinta kilos.","Moviste 60 libras.","26,3kg es poco.","Pasa de 26-33 kilos.","8 kg de elevaciones."]
        .forEach(t=>expect([t,v(t)]).toEqual([t,null]));
      /* sin ejercicio, valen los de toda la sesion */
      const g=app.w.iaValidaFin({titular:"99 kg",puntos:[{tipo:"logro",texto:"De 8 kg a 28,5 kg en la misma tarde.",ejercicio_id:null}],consultar_profesional:false},app.w.iaSesionFin(K,[PB,EL]));
      expect(g.puntos).toHaveLength(1);expect(g.titular).toBe("");});

    test("la voz: como mucho una exclamación y en el titular, sin emojis ni marcas, y con objetivo salud sin jerga",async app=>{
      await hastaFin(app,conIA(F.dueno));
      falsa(app,com(Object.assign({titular:"¡¡Buen trabajo!! ¡Sigue así! 💪"},ptos(["**Bien**, ¡mantuviste el ritmo! con `press_banca_db`."],["Buen volumen hoy."]))));await comenta(app);
      const t=app.texto("#iaFinBox .qwhy b");
      expect(t).toBe("¡Buen trabajo! Sigue así.");
      expect(puntosFin(app)).toEqual(["Bien, mantuviste el ritmo. con "+app.ev("EX."+PB+".name")+".","Buen volumen hoy."]);
      /* en salud, el mismo punto con jerga se cae y el sencillo se queda */
      const D=conIA(F.dueno);D.rp_prefs.goal="salud";await hastaFin(app,D);
      falsa(app,com(Object.assign({titular:"Buena reserva"},ptos(["Buen volumen hoy."],["Te quedó hipertrofia."],["Hiciste todo con calma."]))));await comenta(app);
      expect(puntosFin(app)).toEqual(["Hiciste todo con calma."]);expect(app.texto("#iaFinBox")).not.toMatch(/reserva|volumen|hipertrofia/);
      expect(app.ev("IA_SIS_FIN")).toContain("nada de jerga");});

    test("con molestia anotada hoy o si el modelo lo pide, la línea de consulta va primero, y nada para la próxima vez de lo que duele",async app=>{
      const linea=()=>{const c=cajaFin(app).firstElementChild;return c.classList.contains("caveatbox")?c.textContent.trim():"";};
      await hastaFin(app,conIA(F.dueno));falsa(app,com());await comenta(app);expect(linea()).toBe("");
      await hastaFin(app,conIA(F.dueno));falsa(app,com({consultar_profesional:true}));await comenta(app);
      expect(linea()).toBe(app.ev("IA_CONSULTA"));expect(puntosFin(app)).toHaveLength(1);
      await hastaFin(app,conIA(F.dueno,null,{rp_pain:{[PB]:[F.fecha(0)]}}));
      falsa(app,com(ptos(["Añade una serie.","proxima_vez"],["Añade una serie al press.","proxima_vez",null],["Ojo con el press.","atencion"],["Repite igual.","proxima_vez",EL])));
      await comenta(app);
      expect(linea()).toBe(app.ev("IA_CONSULTA"));expect(puntosFin(app)).toEqual(["Ojo con el press.","Repite igual."]);
      /* la molestia de otro dia no es de esta sesion */
      await hastaFin(app,conIA(F.dueno,null,{rp_pain:{[PB]:[F.fecha(9)]}}));falsa(app,com());await comenta(app);expect(linea()).toBe("");});

    test("lo que devuelve el modelo se pinta escapado, y no se escribe ningún dato: ni la respuesta",async app=>{
      await hastaFin(app,conIA(F.dueno));const antes=app.foto();
      falsa(app,com(Object.assign({titular:"<img src=x onerror=alert(1)>"},ptos(["<b>x</b> sin peligro"]))));await comenta(app);
      expect(app.$("#iaFinBox img")).toBe(null);expect(puntosFin(app)).toEqual(["<b>x</b> sin peligro"]);
      expect(app.foto()).toEqual(antes);expect(iaClaves()).toEqual(["ia_ajustes","ia_clave","ia_gasto"]);
      expect(Object.keys(localStorage).some(k=>localStorage.getItem(k).indexOf("sin peligro")>=0)).toBe(false);
      expect(app.leer("ia_gasto").por_funcion.comentario.llamadas).toBe(1);});

    test("cancelar vuelve al botón y lo que llegue después se ignora; un error se dice y se puede repetir",async app=>{
      await hastaFin(app,conIA(F.dueno));let suelta;const f=falsa(app,()=>new Promise(r=>{suelta=r;}));
      botonFin(app).click();await app.hasta(()=>f.llamadas.length===1,3000,"la petición");
      boton(app,"Cancelar","#iaFinBox").click();expect(app.texto("#iaFinBox")).toBe("Comentario del entrenador");
      suelta(com());await app.espera(50);expect(app.texto("#iaFinBox")).toBe("Comentario del entrenador");
      const casos=[[A=>new A.APIConnectionTimeoutError("x"),"lento"],[resp({}, {stop:"refusal"}),"rechazo"],[resp({}, {stop:"max_tokens"}),"cortada"]];
      for(const [r,t] of casos){f.resp=r;await comenta(app);
        expect([t,app.texto("#iaFinBox [role=alert]")]).toEqual([t,app.ev("IA_MSG_SIN."+t)]);
        /* aqui no se escribio nada: el mensaje no habla de lo escrito ni de series */
        expect(app.texto("#iaFinBox")).not.toMatch(/escribiste|series/);expect(!!boton(app,"Comentario del entrenador","#iaFinBox")).toBe(true);}
      /* vacia, o sin nada que pase los validadores */
      for(const r of [resp("no es json"),resp({}),com({titular:"",puntos:[]}),com({titular:"Con 999 kg",puntos:null})]){f.resp=r;await comenta(app);
        expect(app.texto("#iaFinBox [role=alert]")).toBe(app.ev("IA_MSG.esquema"));}
      f.resp=A=>new A.BadRequestError("400 "+RETENCION);await comenta(app);
      boton(app,"Usar Sonnet 5.6","#iaFinBox").click();expect(app.leer("ia_ajustes").modelo).toBe("claude-sonnet-5-6");
      expect(app.texto("#iaFinBox [role=alert]")).toContain("Ahora usa Sonnet 5.6");
      f.resp=com();await comenta(app);expect(puntosFin(app)).toHaveLength(1);expect(!!app.$("#iaFinBox [role=alert]")).toBe(false);
      /* sin red, lo ya dicho se queda */
      sinRed(app,true);try{expect(puntosFin(app)).toHaveLength(1);}finally{sinRed(app,false);}});

    test("al pedirlo, cancelarlo y llegar, el foco se queda en su bloque (HU-59)",async app=>{
      await hastaFin(app,conIA(F.dueno));await app.espera(30);const esta=n=>expect([n,cajaFin(app).contains(app.doc.activeElement)]).toEqual([n,true]);
      falsa(app,()=>new Promise(()=>{}));enfocaYtoca(botonFin(app));await app.espera(30);esta("pidiendo");
      enfocaYtoca(boton(app,"Cancelar","#iaFinBox"));await app.espera(30);esta("cancelado");
      falsa(app,com());enfocaYtoca(botonFin(app));await app.hasta(()=>app.ev("iaF.fase")==="listo",3000,"el comentario");await app.espera(30);esta("contestado");});

    test("también al terminar desde la hoja «Finalizar rutina» y al cerrar la de otro día, con los datos de esa sesión",async app=>{
      await app.arrancar(conIA(F.dueno));app.w.openRoutine(K);app.ev("joinSessionLog('"+K+"',null)");app.w.apuntaSerie(PB,26,8,null,null);
      app.w.openFinish();app.w.confirmFinish();
      await app.hasta(()=>app.activa()==="guided"&&!app.ev("hojaCerrando"),3000,"la pantalla de fin");
      app.ev("iaF.t0=-Infinity");app.calma();const f=falsa(app,com(ptos(["Bien."])));await comenta(app);
      expect(puntosFin(app)).toEqual(["Bien."]);expect(f.llamadas[0].b.messages[0].content[0].text.split("\n")).toHaveLength(4);
      /* la de ayer, con la molestia de ayer */
      const t0=F.momento(1,18,0).getTime();
      await app.arrancar(conIA(F.dueno,null,{rp_pain:{[PB]:[F.fecha(1)]},rp_session:{v:1,key:K,date:F.fecha(1),startedAt:t0,lastAt:t0+9e5,stepi:0,src:"guided",log:{[PB]:[{w:31,reps:6,t:t0+6e5}]}}}));
      app.ev("curRoutine='"+K+"'");app.ev("doneScreen(cierraSesion('"+K+"','sheet',true),'"+K+"');show('guided')");app.ev("iaF.t0=-Infinity");app.calma();
      const g=falsa(app,com(ptos(["Llegaste a 31 kg."])));await comenta(app);
      const de=g.llamadas[0].b.messages[0].content[0].text.split("\n").find(x=>x.indexOf(PB)===0);
      expect(de).toContain("31 kg c/u × 6");expect(de).toMatch(/\| sí$/);expect(puntosFin(app)).toEqual(["Llegaste a 31 kg."]);});

    test("el permiso de la versión anterior no vale: Ajustes dice que cambió, lista lo que envía cada función y pide aceptarlo de nuevo",async app=>{
      /* la 2 es la de antes del entrenador (HU-89) */
      for(const v of [1,2]){await app.arrancar(conIA(F.dueno,{consentimiento:{v:v,fecha:"2026-12-01"}}));expect(app.w.iaDisponible()).toBe(false);}
      app.ajuste();expect(app.texto('#setBody [data-t="asistente"] .v.av')).toBe("Falta tu permiso");app.ajuste("asistente");
      expect(app.w.iaDisponible()).toBe(false);expect(app.texto("#iaEstado")).toContain("cambió lo que se envía");
      const t=app.texto("#setBody");
      ["Hablar con el entrenador:","tus molestias, tus notas, tu peso y tus medidas","Dictar series:","Comentario al terminar:","la primera serie de la vez anterior","si anotaste una molestia","ni tu peso o tus medidas","ni tus notas"].forEach(x=>expect(t).toContain(x));
      boton(app,"Acepto").click();expect(app.w.iaDisponible()).toBe(true);expect(app.leer("ia_ajustes").consentimiento.v).toBe(app.ev("IA_CONSENT"));});
  });

  /* ---- HU-06d: revision de la semana ----
     Con los datos del dueño: press_banca_db sube (4 series en Empuje);
     elevaciones_laterales esta estancado, fondos_paralelas tambien si el peso
     corporal no cambia (HU-51), y la molestia va aparte (DR). */
  const GT="gym_tiron",GP="gym_pierna",HS="hack_squat",CB="curl_barra",FP="fondos_paralelas";
  const cajaRev=app=>app.$("#iaRevCaja"),filasRev=app=>app.$$("#iaRevCaja .iaprop"),suelta=app=>app.ev("iaR.t=-Infinity"),
    accion=(app,i,txt)=>Array.from(filasRev(app)[i].querySelectorAll("button")).find(b=>b.textContent.trim().indexOf(txt)===0);
  const prop=(k,id,de,a,motivo)=>({rutina:k,ejercicio_id:id,series_actuales:de,series_nuevas:a,motivo:motivo==null?"Tu marca sube y va por debajo de su meta.":motivo});
  const rev=(l,resumen)=>resp({resumen:resumen||"La semana va cerca de tu meta.",propuestas:l});
  /* si solo se ofrece, va en «Ver más» de «Qué hacer ahora» (HU-81) */
  const verRev=async(app,D)=>{await app.arrancar(D);tab(app,"progress");const m=app.$("#ahoraMas");if(m&&m.contains(cajaRev(app)))m.open=true;};
  async function revisa(app,D,l,resumen){if(D)await verRev(app,D);const f=falsa(app,rev(l,resumen));boton(app,"Revisar mis series","#iaRevCaja").click();
    await app.hasta(()=>app.ev("iaR.fase")!=="pensando",3000,"la revisión");suelta(app);return f;}
  /* todo el almacen, tambien lo del asistente */
  const entero=()=>{const o={};Object.keys(localStorage).forEach(k=>{o[k]=localStorage.getItem(k);});return o;};
  /* solo lo registrado en los ultimos n dias (el de hoy es el 0) */
  const recorta=(D,n)=>{Object.keys(D.rp_logs).forEach(id=>{D.rp_logs[id]=D.rp_logs[id].filter(r=>r.date>=F.fecha(n-1));});return D;};
  const unaSerie=n=>({date:F.fecha(n),k:K,sets:[{w:20,reps:10}]});

  /* los datos del dueño con la molestia en el gemelo, que no la trabaja ningun otro: la del hombro
     tambien frena el press de pecho, y casi todo aqui es sobre subirlo. Y con las aperturas de su Empuje hechas,
     tambien cada vez mejor: asi hace entero lo que su plan pone de pecho, 13 de 14, y sumar le toca (HU-105) */
  const PG="elevacion_pantorrilla",DR=()=>{const D=F.dueno();D.rp_pain={[PG]:Object.values(D.rp_pain)[0]};
    D.rp_logs.aperturas_db=D.rp_logs[PB].map((r,i)=>({date:r.date,k:r.k,t:r.t,sets:Array(3).fill({w:10,reps:8+i,t:r.t})}));return D;};
  escenario("Asistente · revisión de la semana (HU-06d)",Fixtures.largo(F.dueno),()=>{
    test("sale en Progreso con dos semanas de registros; sin clave, permiso, tope, red o registros no hay nada",async app=>{
      const hay=async(D,si)=>{await verRev(app,D);expect(!!boton(app,"Revisar mis series","#iaRevCaja")).toBe(si);if(!si)expect(cajaRev(app).innerHTML).toBe("");};
      await hay(DR(),false);
      await hay(conIA(DR,{consentimiento:{v:1,fecha:"2026-01-01"}}),false);
      await hay(conIA(DR,{tope_usd:0}),false);
      await hay(conIA({}),false);
      /* 13 dias desde el primero no son dos semanas; 14, si */
      await hay(conIA(()=>({rp_logs:{[PB]:[unaSerie(12),unaSerie(0)]}})),false);
      await hay(conIA(()=>({rp_logs:{[PB]:[unaSerie(13),unaSerie(0)]}})),true);
      /* ni una sola sesion hace mucho: hacen falta series en dos semanas de las cuatro ultimas */
      await hay(conIA(()=>({rp_logs:{[PB]:[unaSerie(60),unaSerie(0)]}})),false);
      await hay(conIA(DR),true);
      sinRed(app,true);try{expect(cajaRev(app).innerHTML).toBe("");}finally{sinRed(app,false);}
      expect(!!boton(app,"Revisar mis series","#iaRevCaja")).toBe(true);});

    test("al pedirla, al llegar, con «Aplicar», «Ahora no» y la vuelta atrás, el foco se queda en la revisión y la página no se mueve (HU-59)",async app=>{
      await verRev(app,conIA(DR));await app.espera(30);const d=app.doc.documentElement;let y=0;
      const toca=async(b,n)=>{suelta(app);b.focus({preventScroll:true});y=app.w.scrollY;enfocaYtoca(b);await app.espera(30);expect([n,cajaRev(app).contains(app.doc.activeElement)]).toEqual([n,true]);
        /* abajo del todo, un bloque mas corto si puede recortar el desplazamiento */
        expect([n,Math.abs(app.w.scrollY-Math.min(y,d.scrollHeight-d.clientHeight))<2]).toEqual([n,true]);};
      let llega=null;falsa(app,()=>new Promise(r=>{llega=r;}));await toca(boton(app,"Revisar mis series","#iaRevCaja"),"pedida");
      const s=app.w.dose(GP,HS).sets;llega(rev([prop(K,PB,4,5),prop(GP,HS,s,s+1)]));await app.hasta(()=>filasRev(app).length>0,3000,"las propuestas");await app.espera(30);
      expect(cajaRev(app).contains(app.doc.activeElement)).toBe(true);
      await toca(accion(app,0,"Aplicar"),"aplicada");await toca(accion(app,0,"Volver a las sugeridas"),"vuelta atrás");
      await toca(accion(app,0,"Aplicar"),"aplicada otra vez");while(boton(app,"Ahora no","#iaRevCaja"))await toca(boton(app,"Ahora no","#iaRevCaja"),"ahora no");});

    test("una vez por semana: pedida, no se vuelve a ofrecer hasta la semana siguiente, y se conserva al cerrar la app",async app=>{
      const f=await revisa(app,conIA(DR),[prop(K,PB,4,5)]);
      expect(f.llamadas).toHaveLength(1);expect(filasRev(app)).toHaveLength(1);expect(!!boton(app,"Revisar","#iaRevCaja")).toBe(false);
      await app.recargar();tab(app,"progress");expect(filasRev(app)).toHaveLength(1);expect(app.texto("#iaRevCaja")).toContain("La semana va cerca de tu meta.");
      app.w.iaRevisar();expect(app.ev("iaR.fase")).toBe("boton");
      /* pasa la semana */
      const a=app.leer("ia_ajustes");a.revision.semana=app.w.wkKey(new app.w.Date(F.fecha(7)+"T12:00:00"));localStorage.setItem("ia_ajustes",JSON.stringify(a));
      tab(app,"progress");expect(filasRev(app)).toHaveLength(0);expect(!!boton(app,"Revisar mis series","#iaRevCaja")).toBe(true);
      /* sin propuestas, se dice por que (no hace todo su plan, HU-105) y al volver a abrir ya no ocupa sitio */
      await revisa(app,null,[]);expect(app.texto("#iaRevCaja .expl")).toMatch(/^En las últimas semanas hiciste el \d\d % de las series de tu plan: complétalo antes de sumar\. La próxima revisión, desde el lunes\.$/);
      /* Constancia cuenta entrenos completos y dice «N % de tu plan»: aqui son series, otra cifra, y se llaman asi */
      expect(app.texto("#progress").match(/\d+ % de tu plan/g)||[]).toHaveLength(1);
      await app.recargar();tab(app,"progress");expect(cajaRev(app).innerHTML).toBe("");});

    test("envía el resumen que hace la app y nada más: ni peso corporal, ni medidas, ni notas, ni fechas",async app=>{
      const D=conIA(DR);D.rp_notes[PB]="nota-secreta";D.rp_bw=[{date:F.fecha(1),kg:77.7}];D.rp_medidas=[{date:F.fecha(1),cintura:83.3,brazo:36.6}];
      const f=await revisa(app,D,[]),b=f.llamadas[0].b,t=b.messages[0].content[0].text,l=t.split("\n"),fila=(k,id)=>(l.find(x=>x.indexOf(k+" | "+id+" | ")===0)||"").split(" | ");
      expect(b.messages[0].content).toHaveLength(1);expect(b.max_tokens).toBe(12000);expect(b.output_config.effort).toBe("medium");
      expect(b.system).toEqual([{type:"text",text:app.ev("IA_SIS_REV")}]);
      expect(l[0]).toBe("Objetivo: ganar músculo.");
      const una=x=>app.w.fmtC(Math.round(x*10)/10),m7=app.w.muscleSets(app.w.dOffset(6),app.w.today()),m28=app.w.muscleSets(app.w.dOffset(27),app.w.today());
      expect(l).toContain(["Pecho",una(m7.pecho||0),una(m28.pecho/4),app.ev("MUSCGOAL.pecho"),una(app.w.plannedSets("pecho")),"100 %","sí"].join(" | "));
      expect(fila(K,PB).slice(3)).toEqual(["Pecho 1, Tríceps 0,5, Hombro frontal 0,5","4","1","4","sube","no","no","2"]);
      expect(fila(K,FP)[8]).toBe("sí");expect([fila(GP,PG)[9],fila(K,PH)[9]]).toEqual(["sí","no"]);
      /* ni calentamiento ni postura: no cuentan series por musculo */
      expect(t).not.toContain("caminadora");expect(t).not.toContain("postura_movilidad |");
      const todo=JSON.stringify([b.system,b.messages]);
      ["nota-secreta","77.7","77,7","83.3","83,3","36.6","36,6"].forEach(x=>expect(todo).not.toContain(x));
      expect(todo).not.toMatch(/\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/);expect(t).not.toMatch(/\bkg\b/);
      const it=b.output_config.format.schema.properties.propuestas.items.properties;
      expect(it.rutina.enum.slice().sort()).toEqual([K,GP,GT].sort());expect(it.ejercicio_id.enum).toContain(PB);
      expect(JSON.stringify(b.output_config.format.schema)).not.toMatch(/minimum|maximum|minLength|maxLength|maxItems|nullable/);});

    test("con menos de cuatro semanas de registros, la media es de las que hay",async app=>{
      const corta=D=>recorta(D,14);
      await verRev(app,conIA(()=>corta(DR())));const n=app.w.iaRevDias(app.leer("rp_logs"));
      /* el dueño entrena tres dias por semana: el primero de los 14 puede no serlo */
      if(n){const m=app.w.muscleSets(app.w.dOffset(n-1),app.w.today());expect(n).toBe(14);
        expect(app.w.iaRevDatos().media("pecho")).toBeCloseTo(m.pecho/2,5);}
      app.sembrar(conIA(()=>({rp_logs:{[PB]:[unaSerie(20),unaSerie(0)]}})));
      expect(app.w.iaRevDias(app.leer("rp_logs"))).toBe(21);expect(app.w.iaRevDatos().media("pecho")).toBeCloseTo(2/3,5);
      app.sembrar(conIA(DR));expect(app.w.iaRevDias(app.leer("rp_logs"))).toBe(28);});

    test("cada propuesta se comprueba: ±1 desde las series de verdad, de 1 a 6, y nunca sube con molestia ni estancado",async app=>{
      const D=conIA(DR);D.rp_excluidos={[HS]:{date:F.fecha(3),motivo:"gusto"}};D.rp_doses={[GT]:{[CB]:{sets:6}},[GP]:{curl_femoral:{sets:1},extension_cuadriceps:{sets:8}}};
      const pasa=async p=>{await revisa(app,Object.assign({},D),[p],"Resumen de la semana.");const n=filasRev(app).length;
        /* lo descartado se lleva el resumen, que podria hablar de ello */
        expect(app.texto("#iaRevCaja").indexOf("Resumen de la semana.")>=0).toBe(n===1);return n===1;};
      expect(await pasa(prop(K,PB,4,5))).toBe(true);
      expect(await pasa(prop(K,PB,4,3,"Con menos recuperas mejor."))).toBe(true);
      /* el modelo leyo mal las series */
      expect(await pasa(prop(K,PB,3,4))).toBe(false);
      expect(await pasa(prop(K,PB,4,6))).toBe(false);expect(await pasa(prop(K,PB,4,4))).toBe(false);expect(await pasa(prop(K,PB,4,4.5))).toBe(false);expect(await pasa(prop(K,PB,"4","5"))).toBe(false);
      /* molestia y estancado: solo bajar */
      expect(await pasa(prop(K,PH,3,4))).toBe(false);expect(await pasa(prop(K,PH,3,2))).toBe(true);
      expect(await pasa(prop(K,EL,4,5))).toBe(false);expect(await pasa(prop(K,EL,4,3))).toBe(true);
      /* de 1 a 6, o hasta las que ya hacia */
      expect(await pasa(prop(GT,CB,6,7))).toBe(false);expect(await pasa(prop(GP,"curl_femoral",1,0))).toBe(false);
      expect(await pasa(prop(GP,"extension_cuadriceps",8,9))).toBe(false);expect(await pasa(prop(GP,"extension_cuadriceps",8,7))).toBe(true);
      /* de otra rutina, excluido, calentamiento, desconocido o de una rutina que no es suya */
      expect(await pasa(prop(GP,PB,4,5))).toBe(false);expect(await pasa(prop(GP,HS,4,5))).toBe(false);expect(await pasa(prop(K,"caminadora",1,2))).toBe(false);
      expect(await pasa(prop(K,"inventado_x",3,4))).toBe(false);expect(await pasa(prop("salud_fuerza_a","sentadilla_silla",2,3))).toBe(false);expect(await pasa(null)).toBe(false);
      /* el motivo: sin pesos, sin cifras que no se le dieron y sin otros ejercicios */
      expect(await pasa(prop(K,PB,4,5,"Sube a 40 kg."))).toBe(false);expect(await pasa(prop(K,PB,4,5,"Llevas 77 series de pecho."))).toBe(false);
      expect(await pasa(prop(K,PB,4,5,"Mejor que las flexiones en la pared."))).toBe(false);expect(await pasa(prop(K,PB,4,5,""))).toBe(false);
      expect(await pasa(prop(K,PB,4,5,"Tu meta de pecho son 14 series y con 5 aquí te acercas."))).toBe(true);});

    /* las aperturas releva al cruce de poleas, de 3 series: en ese puesto hacen 3, no sus 4 (HU-101) */
    test("como mucho 4 propuestas, sin repetir, y no más de 2 series por músculo y semana aunque otra baje",async app=>{
      const D=()=>conIA(DR);
      /* pecho: 1 + 1 llega a 2; la tercera se descarta aunque la de fondos baje una */
      await revisa(app,D(),[prop(K,FP,3,2),prop(K,PB,4,5),prop(K,"aperturas_db",3,4),prop(K,PB,4,5),prop(GT,"pec_deck",3,2),prop(GT,"jalon_pecho",4,5)]);
      expect(filasRev(app).map(x=>x.querySelector("b").textContent)).toEqual([FP,PB,"aperturas_db","pec_deck"].map(id=>app.ev("EX")[id].name));
      app.ev("EX.zz_prueba={name:'Prueba',type:'reps',sets:3,reps:10,rest:60,load:true}");
      try{const d=app.w.iaRevDatos(),f=(id,m)=>{app.ev("MUSC")[id]=m;return {k:K,id:id,sets:3,veces:1,n:4,est:false,dolor:false};};
        /* al biceps, como si su plan no llegara: aqui se mira el tope, no a quien le toca (HU-105) */
        const DD=Object.assign({},d,{plan:Object.assign({},d.plan,{biceps:{pide:true}}),filas:[f("aperturas_db",{pecho:1}),f("cruce_poleas",{pecho:1}),f("pec_deck",{pecho:1}),f(CB,{biceps:1})]}),
          v=l=>app.w.iaValidaRev({resumen:"",propuestas:l},DD,"").p.map(x=>x.id),P=id=>prop(K,id,3,4,"Va por debajo de su meta.");
        expect(v([P("aperturas_db"),P("cruce_poleas"),P("pec_deck"),P(CB)])).toEqual(["aperturas_db","cruce_poleas",CB]);
        /* una rutina que toca dos veces por semana suma el doble */
        DD.filas.forEach(x=>{x.veces=2;});expect(v([P("aperturas_db"),P("cruce_poleas"),P(CB)])).toEqual(["aperturas_db",CB]);
      }finally{app.ev("delete EX.zz_prueba");}});

    test("un músculo que ya pasa de 1,25 veces su meta no sube; bajar sí",async app=>{
      const D=conIA(DR),muchas=n=>({date:F.fecha(n),k:K,sets:Array.from({length:18},(_,i)=>({w:20,reps:8+i%3}))});
      D.rp_logs.aperturas_db=[24,17,10,3].map(muchas);
      await revisa(app,D,[prop(K,PB,4,5),prop(K,"aperturas_db",3,2,"Va muy por encima de su meta.")]);
      expect(app.w.iaRevDatos().media("pecho")>1.25*14).toBe(true);
      expect(filasRev(app).map(x=>x.querySelector("b").textContent)).toEqual([app.ev("EX.aperturas_db.name")]);});

    test("dice la duración antes y después, y «Aplicar» cambia solo esa serie con setDose; «Volver a las sugeridas» la deshace",async app=>{
      await revisa(app,conIA(DR),[prop(K,PB,4,5),prop(GT,CB,3,2,"Con una serie menos recuperas mejor.")]);
      const de=app.w.estMinutes(K),antes=app.foto(),t=app.texto("#iaRevCaja .iaprop");
      app.w.setDose(K,PB,{sets:5});const a=app.w.estMinutes(K);app.w.setDose(K,PB,{sets:null});expect(app.foto()).toEqual(antes);
      expect(a).toBeGreaterThan(de);
      expect(t).toContain("Empuje: de 4 a 5 series");expect(t).toContain(`La rutina pasa de unos ${de} min a ${a} min.`);
      expect(filasRev(app)[1].textContent).toContain("Tirón: de 3 a 2 series");
      accion(app,0,"Aplicar").click();
      expect(app.leer("rp_doses")).toEqual({[K]:Object.assign({[PB]:{sets:5}},DR().rp_doses[K])});expect(app.w.dose(K,PB).sets).toBe(5);
      const f=app.foto();delete f.rp_doses;delete antes.rp_doses;expect(f).toEqual(antes);
      expect(filasRev(app)[0].textContent).toContain("Hecho: ahora 5 series en Empuje");
      /* el segundo toque de uno doble cae en «Volver a las sugeridas»: no deshace */
      accion(app,0,"Volver a las sugeridas · 4").click();expect(app.w.dose(K,PB).sets).toBe(5);
      suelta(app);accion(app,0,"Volver a las sugeridas · 4").click();
      expect(app.w.dose(K,PB).sets).toBe(4);expect(app.leer("rp_doses")).toEqual(DR().rp_doses);
      expect(!!accion(app,0,"Aplicar")).toBe(true);
      /* y es el mismo boton del guiado: tambien desde alli */
      suelta(app);accion(app,0,"Aplicar").click();app.w.openRoutine(K);app.w.startRoutine();
      app.ev(`stepi=steps.findIndex(x=>x.id==="${PB}");renderStep()`);app.w.gResetSets();expect(app.w.dose(K,PB).sets).toBe(4);
      app.w.exitToHome();tab(app,"progress");expect(filasRev(app)).toHaveLength(1);});

    test("«Ahora no» no escribe nada, y la que se deja no vuelve hasta abrir otra vez la app",async app=>{
      await revisa(app,conIA(DR),[prop(K,PB,4,5),prop(GT,CB,3,2,"Con una serie menos recuperas mejor.")]);
      const antes=entero();accion(app,0,"Ahora no").click();
      expect(entero()).toEqual(antes);expect(filasRev(app)).toHaveLength(1);expect(app.texto("#iaRevCaja")).toContain(app.ev("EX")[CB].name);
      /* el segundo toque de uno doble cae en la siguiente: no la descarta */
      accion(app,0,"Ahora no").click();expect(filasRev(app)).toHaveLength(1);
      suelta(app);accion(app,0,"Ahora no").click();expect(entero()).toEqual(antes);
      expect(app.texto("#iaRevCaja")).toContain("Tus series se quedan como están.");
      tab(app,"home");tab(app,"progress");expect(filasRev(app)).toHaveLength(0);
      await app.recargar();tab(app,"progress");expect(filasRev(app)).toHaveLength(2);});

    test("se vuelve a comprobar al pintarla y al aplicarla: con otras series, una molestia nueva o el ejercicio fuera, ya no vale",async app=>{
      const l=[prop(K,PB,4,5)],D=()=>conIA(DR);
      await revisa(app,D(),l);app.w.setDose(K,PB,{sets:3});accion(app,0,"Aplicar").click();
      expect(app.w.dose(K,PB).sets).toBe(3);expect(filasRev(app)).toHaveLength(0);
      await revisa(app,D(),l);localStorage.setItem("rp_pain",JSON.stringify({[PB]:[F.fecha(0)]}));accion(app,0,"Aplicar").click();
      expect(app.leer("rp_doses")).toEqual(DR().rp_doses);expect(filasRev(app)).toHaveLength(0);
      await revisa(app,D(),l);localStorage.setItem("rp_excluidos",JSON.stringify({[PB]:{date:F.fecha(0),motivo:"gusto"}}));tab(app,"progress");
      app.w.renderProgress();expect(filasRev(app)).toHaveLength(0);
      /* con otro objetivo, la revision de este ya no es la suya */
      await revisa(app,D(),l);const p=app.leer("rp_prefs");p.goal="salud";localStorage.setItem("rp_prefs",JSON.stringify(p));app.w.renderProgress();
      expect(cajaRev(app).innerHTML).toBe("");});

    test("si duele algo de lo que se propone, la línea de consulta va primero",async app=>{
      await revisa(app,conIA(DR),[prop(K,PH,3,2,"Lo anotaste como molesto: con menos series descansa.")]);
      expect(app.$("#iaRevCaja .chartcard").firstElementChild.textContent.trim()).toBe(app.ev("IA_CONSULTA"));expect(filasRev(app)).toHaveLength(1);
      await revisa(app,conIA(DR),[prop(K,PB,4,5)]);expect(app.texto("#iaRevCaja")).not.toContain(app.ev("IA_CONSULTA"));});

    /* HU-103: la de arriba sale por lo que dice el motivo. Esta, solo por la molestia anotada: ni el motivo
       ni el resumen hablan de dolor, y sin anotarla la linea no esta */
    test("basta la molestia anotada: la línea de consulta va primero aunque el entrenador no la nombre",async app=>{
      const M="Con menos series llegas más fresco a lo demás.",R="Vas bien de volumen esta semana.",C=app.ev("IA_CONSULTA"),primera=()=>app.$("#iaRevCaja .chartcard").firstElementChild.textContent.trim();
      const con=pain=>conIA(()=>Object.assign(F.dueno(),{rp_pain:pain}));
      expect([M,R].map(t=>app.w.detectarDolor(t))).toEqual([false,false]);
      await revisa(app,con({[PH]:[F.fecha(2)]}),[prop(K,PH,3,2,M)],R);
      expect(filasRev(app)).toHaveLength(1);expect(primera()).toBe(C);
      await revisa(app,con({}),[prop(K,PH,3,2,M)],R);
      expect(filasRev(app)).toHaveLength(1);expect(app.texto("#iaRevCaja")).not.toContain(C);});

    test("con objetivo salud viene apagada; encendida, solo suma donde un grupo grande no llega a su mínimo, y sin jerga",async app=>{
      const A="salud_fuerza_a",SS="sentadilla_silla",FP="flexiones_pared",
        /* su plan, con una serie de pecho cada dia, da 2 de 4, y las hace: ahi si le toca sumar (HU-105) */
        D=()=>conIA(F.madre,null,{rp_doses:{[A]:{[FP]:{sets:1}},salud_equilibrio:{[FP]:{sets:1}}}});
      await verRev(app,D());expect(cajaRev(app).innerHTML).toBe("");
      app.ajuste("asistente");expect(app.texto("#iaEstado")).not.toContain("Revisión de la semana");
      expect(app.$("#iaRevTog").getAttribute("aria-checked")).toBe("false");app.$("#iaRevTog").click();
      expect(app.$("#iaRevTog").getAttribute("aria-checked")).toBe("true");expect(app.leer("ia_ajustes").revision_salud).toBe(true);expect(app.texto("#iaEstado")).toContain("Revisión de la semana");
      tab(app,"progress");const d=app.w.iaRevDatos();
      /* pecho, por debajo de su meta de 4; el cuadriceps ya la cumple (HU-100), y el hombro no es un grupo grande */
      expect([d.media("pecho")<4,d.meta.pecho,d.media("cuadriceps")>=4,d.meta.cuadriceps]).toEqual([true,4,true,4]);
      /* ni aunque le tocara */
      const toca=m=>Object.assign({},d,{plan:Object.assign({},d.plan,{[m]:Object.assign({},d.plan[m],{pide:true})})}),mas=(id,m)=>app.w.iaRevVale({k:A,id:id,de:app.w.dose(A,id,true).sets,a:app.w.dose(A,id,true).sets+1},toca(m));
      expect([mas("press_hombro_db","delt_anterior"),mas("press_hombro_db","delt_lateral"),mas(SS,"cuadriceps")]).toEqual([false,false,true]);
      const f=await revisa(app,null,[prop(A,FP,1,2,"Así tu pecho llega a lo recomendado."),prop(A,SS,2,3,"Así tus piernas llegan a lo recomendado."),prop(A,"press_hombro_db",2,3,"Así llegas a lo recomendado."),
        prop("salud_fuerza_b","peso_muerto_rumano_db",2,1,"Con menos basta."),prop("salud_fuerza_b","remo_banda",2,3,"Más volumen para la espalda.")]);
      const dado=f.llamadas[0].b.messages[0].content[0].text;expect(dado).toContain("Objetivo: salud y mantenimiento.");
      /* lo que no tiene meta se dice, no va como un 0 */
      expect(dado).toMatch(/^Pecho \| [\d,]+ \| 2 \| 4 \| 2 \| 100 % \| sí$/m);expect(dado).not.toMatch(/^[^|\n]+(?: \| [\d,]+){2} \| 0(?: \||$)/m);
      expect(filasRev(app).map(x=>x.querySelector("b").textContent)).toEqual([app.ev("EX")[FP].name]);
      app.ajuste("asistente");app.$("#iaRevTog").click();tab(app,"progress");expect(cajaRev(app).innerHTML).toBe("");
      /* el dueño no tiene interruptor: la suya esta siempre */
      await app.arrancar(conIA(DR));app.ajuste("asistente");expect(!!app.$("#iaRevTog")).toBe(false);
      /* y sin permiso, la madre tampoco */
      await app.arrancar(F.madre());app.ajuste("asistente");expect(!!app.$("#iaRevTog")).toBe(false);});

    test("lo que devuelve el modelo se pinta escapado, también tras guardarlo; un registro raro no rompe Progreso",async app=>{
      const malo='<img src=x onerror="window.__xss=1"> una más';
      await revisa(app,conIA(DR),[prop(K,PB,4,5,malo)],"<b>x</b> va bien");
      expect(filasRev(app)).toHaveLength(1);expect(app.$$("#iaRevCaja img").length).toBe(0);expect(app.texto("#iaRevCaja")).toContain("<img src=x");expect(app.texto("#iaRevCaja .qwhy")).toContain("<b>x</b> va bien");
      const sem=app.leer("ia_ajustes").revision.semana;
      for(const r of [7,"x",[],{semana:sem,obj:"masa",p:7},{semana:sem,obj:"masa",resumen:{},p:[null,7,{k:K},{k:"no",id:PB,de:4,a:5},{k:K,id:PB,de:4,a:5,motivo:{}}]}]){
        const a=app.leer("ia_ajustes");a.revision=r;localStorage.setItem("ia_ajustes",JSON.stringify(a));expect(app.progresoEntero().querySelectorAll(".grouptitle").length>5).toBe(true);}
      expect(app.w.__xss).toBe(undefined);expect(app.w.__errores).toHaveLength(0);});

    test("cancelar, un error y salir de Progreso: nada cambia, se dice qué pasó y se puede repetir",async app=>{
      await verRev(app,conIA(DR));let suelto;const f=falsa(app,()=>new Promise(r=>{suelto=r;})),rv=()=>boton(app,"Revisar mis series","#iaRevCaja");
      const antes=app.foto();rv().click();await app.hasta(()=>f.llamadas.length===1,3000,"la petición");
      expect(app.texto("#iaRevCaja [role=status]")).toBe("Pensando…");
      /* el segundo toque de uno doble no la cancela */
      boton(app,"Cancelar","#iaRevCaja").click();expect(app.ev("iaR.fase")).toBe("pensando");
      suelta(app);boton(app,"Cancelar","#iaRevCaja").click();suelto(rev([prop(K,PB,4,5)]));await app.espera(50);
      expect(filasRev(app)).toHaveLength(0);expect(app.leer("ia_ajustes").revision).toBe(undefined);expect(!!rv()).toBe(true);
      f.resp=A=>new A.InternalServerError();suelta(app);rv().click();await app.hasta(()=>app.ev("iaR.fase")==="boton",3000,"el error");
      expect(app.texto("#iaRevCaja [role=alert]")).toBe(app.ev("IA_MSG.servicio"));
      f.resp=resp({resumen:"x"});suelta(app);rv().click();await app.hasta(()=>f.llamadas.length===3&&app.ev("iaR.fase")==="boton",3000,"la respuesta rota");
      expect(app.texto("#iaRevCaja [role=alert]")).toBe(app.ev("IA_MSG.esquema"));
      /* con la petición en camino se puede mirar otra cosa: al volver, está */
      f.resp=()=>new Promise(r=>{suelto=r;});suelta(app);rv().click();await app.hasta(()=>f.llamadas.length===4,3000,"la petición");tab(app,"home");
      suelto(rev([prop(K,PB,4,5)]));await app.hasta(()=>app.ev("iaR.fase")==="boton",3000,"la respuesta");tab(app,"progress");
      expect(filasRev(app)).toHaveLength(1);expect(app.foto()).toEqual(antes);});

    test("la copia de seguridad no lleva la revisión, y «Borrar todos mis datos» se la lleva",async app=>{
      await revisa(app,conIA(DR),[prop(K,PB,4,5,"motivo-de-prueba")]);
      expect((await exportar(app)).texto).not.toContain("motivo-de-prueba");
      app.w.confirm=()=>true;app.w.wipe();expect(localStorage.getItem("ia_ajustes")).toBe(null);tab(app,"progress");expect(cajaRev(app).innerHTML).toBe("");});
  });

  /* ---- HU-105: la revision sabe si la persona completa su plan ----
     hizo: los datos de quien hizo todo lo de su plan en las semanas ns (1, la pasada), con un registro de hace nueve
     para que las cuatro de antes esten enteras. pecho: en vez de lo suyo, esas series de press en cada una de las
     cuatro. Las repeticiones suben cada semana: nada esta estancado */
  const PMASA=[K,null,GT,null,GP,null,null],PSALUD=["salud_fuerza_a",null,"salud_fuerza_b",null,"salud_equilibrio",null,null];
  function hizo(app,ns,o){o=o||{};const salud=o.goal==="salud",W=app.w,L={},pon=(id,n,i,k,sets)=>(L[id]=L[id]||[]).push({date:W.masDias(W.weekStart(n),i),k:k,sets:Array(sets).fill({w:app.ev("EX")[id].load?10:0,reps:20-n})}),
      D=Object.assign({rp_prefs:{goal:o.goal||"masa",material:salud?"casa":"gimnasio"},rp_plan:salud?PSALUD:PMASA},typeof o.mas==="function"?o.mas(W):o.mas);
    app.reiniciarMemoria();app.sembrar(D);W.mergeCustom();
    [9].concat(ns).forEach(n=>D.rp_plan.forEach((k,i)=>{if(k)W.effList(k,app.ev("SIEMPRE")).forEach(id=>{if(app.ev("EX")[id].load!=null&&!(o.pecho&&n<9&&(app.ev("MUSC")[id]||{}).pecho))pon(id,n,i,k,W.dose(k,id,true).sets);});}));
    (o.pecho||[]).forEach((x,i)=>pon(PB,i+1,0,K,x));
    Object.values(L).forEach(l=>l.sort((a,b)=>a.date<b.date?-1:1));return conIA(Object.assign({rp_logs:L},D),{revision_salud:true});}
  const DOCE={rp_doses:{[K]:{cruce_poleas:{sets:2}}}},A79=[9,9,10,10],A81=[9,10,10,10],
    /* lo que Progreso ofrece sumar o completar, musculo a musculo, y a lo que la revision deja sumar */
    ofrece=app=>app.$$("#progress [data-mas]").map(b=>b.dataset.mas),
    deja=(app,D)=>(D=D||app.w.iaRevDatos()).filas.filter(y=>app.w.iaRevVale({k:y.k,id:y.id,de:y.sets,a:y.sets+1},D)).map(y=>y.id),
    filaRev=(f,m)=>(f.llamadas[0].b.messages[0].content[0].text.split("\n").find(x=>x.indexOf(m+" | ")===0)||"").split(" | "),
    MITAD="En las últimas semanas hiciste el 50 % de las series de tu plan: complétalo antes de sumar.",TRAE=m=>"Tu plan ya trae series de "+m+" que aún no haces: complétalo antes de sumar.",LUNES=" La próxima revisión, desde el lunes.",
    sinMas=app=>app.texto("#iaRevCaja .expl"),sube=(app,k,id)=>prop(k,id,app.w.dose(k,id,true).sets,app.w.dose(k,id,true).sets+1,"Va por debajo de su meta.");

  escenario("Asistente · la revisión sabe si completas tu plan (HU-105)",Fixtures.largo(F.vacio),()=>{
    test("a quien hace la mitad de su plan no le suma aunque el entrenador lo proponga: dice cuánto hace y que lo complete, con una sola llamada",async app=>{
      const D=hizo(app,[1,3]);await verRev(app,D);const f=falsa(app,rev([sube(app,K,PB),sube(app,GP,HS),sube(app,GT,CB)],"Sube el volumen."));boton(app,"Revisar mis series","#iaRevCaja").click();
      await app.hasta(()=>app.ev("iaR.fase")!=="pensando",3000,"la revisión");suelta(app);
      expect(filasRev(app)).toHaveLength(0);expect(sinMas(app)).toBe(MITAD+LUNES);
      /* nada de lo descartado, ni como si lo dijera el entrenador */
      expect(app.texto("#iaRevCaja")).not.toMatch(/Sube el volumen|Sugerencia del entrenador/);expect(deja(app)).toEqual([]);
      /* lo mismo que se lee al lado, y sin gastar otra vez */
      expect(app.texto("#debil .cmas")).toContain("Completarlo es lo que más te acerca; sumar viene después.");
      expect(!!boton(app,"Revisar","#iaRevCaja")).toBe(false);app.w.iaRevisar();await app.espera(30);expect([f.llamadas.length,app.leer("ia_gasto").llamadas]).toEqual([1,1]);
      /* quitar una sigue valiendo, y entonces no hace falta decir nada mas */
      await revisa(app,D,[sube(app,K,PB),prop(K,PB,4,3,"Con menos recuperas mejor.")]);expect(filasRev(app)).toHaveLength(1);expect(app.texto("#iaRevCaja")).not.toContain("hiciste el");});

    test("pasarse en un músculo no tapa el que falta: de cada uno cuenta hasta lo que el plan pone",app=>{
      const di=(pe,es)=>app.w.iaRevSinNada({plan:{pecho:{n:10,hace:pe,hacer:true},espalda:{n:10,hace:es}},meta:{pecho:12,espalda:12},media:()=>0});
      expect(di(4,20)).toBe("En las últimas semanas hiciste el 70 % de las series de tu plan: complétalo antes de sumar.");
      expect(di(7,20)).toBe("Tu plan ya trae series de pecho que aún no haces: complétalo antes de sumar.");});

    test("lo que recibe: por músculo, lo que da el plan completo, cuánto de él hace y si toca sumar; y la instrucción de completarlo donde no",async app=>{
      let f=await revisa(app,hizo(app,[1,3]),[]);const t=f.llamadas[0].b.messages[0].content[0].text,W=app.w,una=x=>W.fmtC(Math.round(x*10)/10),N=app.ev("MUSCNAME"),G=W.muscGoal();
      expect(t).toMatch(/\(músculo \| últimos 7 días \| media de las últimas 4 semanas \| meta \| lo que da su plan completo \| cuánto de ese plan hace, en semanas enteras \| sumar\):/);
      const hay=Object.keys(G).filter(m=>filaRev(f,N[m]).length>1);expect(hay.length).toBeGreaterThan(9);
      hay.forEach(m=>expect(filaRev(f,N[m]).slice(3)).toEqual([String(G[m]),una(W.plannedSets(m)),"50 %","no"]));
      const s=f.llamadas[0].b.system[0].text;["columna «sumar»","el plan completo ya llega a la meta","menos del 80 %","completar el plan"].forEach(x=>expect(s).toContain(x));
      /* y a quien lo hace entero: suma solo a los que su plan no llega */
      f=await revisa(app,hizo(app,[1,2,3,4]),[]);
      hay.forEach(m=>expect([m].concat(filaRev(f,N[m]).slice(5))).toEqual([m,"100 %",app.w.plannedSets(m)<G[m]?"sí":"no"]));
      expect(sinMas(app)).toBe("Tus series se quedan como están."+LUNES);});

    test("el corte es el de Progreso: con el 79 % de lo que el plan pone de pecho no suma, con el 81 % sí",async app=>{
      for(const [pecho,dice,si] of [[A79,"79 %",false],[A81,"81 %",true]]){const D=hizo(app,[1,2,3,4],{mas:DOCE,pecho:pecho});await verRev(app,D);
        expect([app.w.plannedSets("pecho"),app.w.sinCompletar(app.w.loadLogs())("pecho",12)]).toEqual([12,!si]);
        const f=await revisa(app,null,[sube(app,K,PB)]);expect(filaRev(f,"Pecho").slice(3)).toEqual(["14","12",dice,si?"sí":"no"]);
        expect([dice,filasRev(app).length,ofrece(app).indexOf("pecho")>=0]).toEqual([dice,si?1:0,si]);
        if(!si)expect(sinMas(app)).toBe(TRAE("pecho")+LUNES);
        else{accion(app,0,"Aplicar").click();expect(app.w.dose(K,PB,true).sets).toBe(5);}}});

    test("donde el plan completo ya llega a la meta no se suma, tampoco a quien hace más del 80 %: lo que falta es hacerlo",async app=>{
      const D=hizo(app,[1,2,3,4],{mas:{rp_doses:{[K]:{[PB]:{sets:5}}}},pecho:[12,12,13,13]});
      const f=await revisa(app,D,[sube(app,K,PB)]);expect(filaRev(f,"Pecho").slice(3)).toEqual(["14","14","89 %","no"]);
      expect(filasRev(app)).toHaveLength(0);expect(sinMas(app)).toBe(TRAE("pecho")+LUNES);
      expect(ofrece(app).length).toBeGreaterThan(0);expect(ofrece(app)).not.toContain("pecho");
      /* el modelo hace caso y no propone nada: su resumen va, y la app dice lo mismo */
      await revisa(app,D,[],"El pecho va por debajo de su meta.");expect(app.texto("#iaRevCaja .qwhy")).toContain("El pecho va por debajo de su meta.");expect(sinMas(app)).toBe(TRAE("pecho")+LUNES);
      /* «Ahora no» a lo unico que habia no es eso */
      await revisa(app,D,[prop(K,PB,5,4,"Con menos recuperas mejor.")]);accion(app,0,"Ahora no").click();expect(sinMas(app)).toBe("Tus series se quedan como están."+LUNES);});

    test("ganando músculo o por salud, y con molestia, descarga o plan de menos: solo deja sumar a lo que Progreso ofrece",async app=>{
      const l=n=>app.w.weekStart(n),poco={rp_doses:{salud_fuerza_a:{flexiones_pared:{sets:1}},salud_equilibrio:{flexiones_pared:{sets:1}},salud_fuerza_b:{remo_banda:{sets:1},remo_db:{sets:1}}}};
      const casos=[["masa, la mitad",[1,3],{},false],["masa, entero",[1,2,3,4],{},true],["masa, tres de cuatro",[1,2,3],{},false],["masa, pecho al 81 %",[1,2,3,4],{mas:DOCE,pecho:A81},true],
        ["salud, la mitad",[1,3],{goal:"salud"},false],["salud, entero",[1,2,3,4],{goal:"salud"},false],["salud, plan de menos a medias",[1,3],{goal:"salud",mas:poco},false],["salud, plan de menos entero",[1,2,3,4],{goal:"salud",mas:poco},true],
        ["molestia",[1,2,3,4],{mas:{rp_pain:{[HS]:[F.fecha(3)]}}},true],["una semana de descarga pasada",[1,3,4],{mas:W=>({rp_deload:{hist:[{from:W.weekStart(2),to:W.masDias(W.weekStart(2),6)}]}})},true],
        ["descarga desde mañana",[1,2,3,4],{mas:W=>({rp_deload:{from:W.dOffset(-1),to:W.dOffset(-7)}})},false]];
      for(const [n,ns,o,hay] of casos){await verRev(app,hizo(app,ns,o));app.progresoEntero();const M=app.ev("MUSC"),of=ofrece(app),v=deja(app);expect([n,v.length>0]).toEqual([n,hay]);
        v.forEach(id=>{const top=Math.max(...Object.values(M[id]));expect([n,id,Object.keys(M[id]).some(m=>M[id][m]===top&&of.indexOf(m)>=0)]).toEqual([n,id,true]);});
        /* y en los textos de Progreso, lo mismo */
        app.$$("#musBloque .mrow.corta").filter(r=>/^Con (tu plan completo|molestia)/.test(r.querySelector(".mplan").textContent.trim())).forEach(r=>{const m=Object.keys(app.ev("MUSCNAME")).find(x=>app.ev("MUSCNAME")[x]===r.querySelector(".mn").textContent.trim());
          expect([n,m,v.filter(id=>M[id][m]===1&&Object.values(M[id]).filter(y=>y===1).length===1)]).toEqual([n,m,[]]);});}
      app.reiniciarMemoria();});

    test("por salud, si a nada se le puede sumar, lo dice sin preguntar al entrenador ni gastar; si el plan da de menos y lo hace, sí pregunta",async app=>{
      const A="salud_fuerza_a",FL="flexiones_pared",ve=async(ns,o)=>{await verRev(app,hizo(app,ns,Object.assign({goal:"salud"},o)));const f=falsa(app,rev([sube(app,A,FL)]));boton(app,"Revisar mis series","#iaRevCaja").click();
        await app.hasta(()=>app.ev("iaR.fase")!=="pensando",3000,"la revisión");suelta(app);return f;};
      let f=await ve([1,3]);expect(f.llamadas).toHaveLength(0);expect(app.leer("ia_gasto")).toBe(null);expect(sinMas(app)).toBe(MITAD+LUNES);expect(app.texto("#iaRevCaja")).not.toContain("Sugerencia del entrenador");
      expect(app.w.document.activeElement===app.doc.body||cajaRev(app).contains(app.doc.activeElement)).toBe(true);
      f=await ve([1,2,3,4]);expect(f.llamadas).toHaveLength(0);expect(sinMas(app)).toBe("Tus series se quedan como están."+LUNES);
      const una={mas:{rp_doses:{[A]:{[FL]:{sets:1}},salud_equilibrio:{[FL]:{sets:1}}}}};
      f=await ve([1,3],una);expect(f.llamadas).toHaveLength(0);
      f=await ve([1,2,3,4],una);expect(f.llamadas).toHaveLength(1);expect(filaRev(f,"Pecho").slice(2)).toEqual(["2","4","2","100 %","sí"]);
      expect(filasRev(app).map(x=>x.querySelector("b").textContent)).toEqual([app.ev("EX")[FL].name]);});

    test("a quien anotó una molestia no se le pide completar lo de ese músculo",async app=>{
      const pide=async(o)=>{await revisa(app,hizo(app,[1,2,3,4],o),[]);return sinMas(app);},cinco={rp_doses:{[K]:{[PB]:{sets:5}}}},mas=x=>({mas:Object.assign({},cinco,x),pecho:[12,12,13,13]});
      expect(await pide(mas())).toBe(TRAE("pecho")+LUNES);expect(await pide(mas({rp_pain:{[PB]:[F.fecha(3)]}}))).toBe("Tus series se quedan como están."+LUNES);});

    test("con menos de dos semanas no hay revisión, y con menos de dos enteras no se juzga: suma donde el plan no llega",async app=>{
      const D=n=>conIA({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:PMASA,rp_logs:{[PB]:[unaSerie(n),unaSerie(0)]}});
      await verRev(app,D(12));expect(cajaRev(app).innerHTML).toBe("");
      const f=await revisa(app,D(13),[sube(app,K,PB)]);expect(filaRev(f,"Pecho").slice(3)).toEqual(["14","13","aún no se sabe","sí"]);expect(filasRev(app)).toHaveLength(1);
      await revisa(app,D(13),[sube(app,GT,"jalon_pecho")]);expect(sinMas(app)).toBe(TRAE("espalda")+LUNES);});

    test("en uno que trabaja dos músculos igual, basta con que le toque a uno, si el otro no pasa mucho de su meta",async app=>{
      await verRev(app,hizo(app,[1,2,3,4]));const D=app.w.iaRevDatos();expect([D.plan.pecho.pide,D.plan.triceps.pide]).toEqual([true,false]);expect(deja(app,D)).toContain(FP);
      const de=x=>Object.assign({},D,{media:m=>m==="triceps"?x*D.meta.triceps:D.media(m)});expect([deja(app,de(1.25)).indexOf(FP)>=0,deja(app,de(1.3)).indexOf(FP)>=0,deja(app,de(1.3)).indexOf(PB)>=0]).toEqual([true,false,true]);});

    test("lo guardado antes de saberlo se vuelve a comprobar: una propuesta de sumar que ya no toca no se pinta ni se aplica",async app=>{
      const D=hizo(app,[1,3]);D.ia_ajustes.revision={semana:app.w.wkKey(new app.w.Date()),obj:"masa",resumen:"",p:[{k:K,id:PB,de:4,a:5,motivo:"Va por debajo de su meta."}]};
      await verRev(app,D);expect(cajaRev(app).innerHTML).toBe("");suelta(app);app.w.iaRevAplica(0);expect(app.w.dose(K,PB,true).sets).toBe(4);});

    test("«Qué se envía» lo dice, y es una cuenta con lo que ya se enviaba: el permiso dado sigue valiendo",app=>{
      const x=app.ev("IA_ENVIA").find(y=>y[0]==="Revisión de la semana")[1];["lo que da tu plan completo","cuánto de él haces"].forEach(t=>expect(x).toContain(t));
      expect(app.ev("IA_CONSENT")).toBe(3);});
  });

  /* ---- HU-06e: adaptar el entreno de hoy ----
     En Empuje del dueño: cruce_poleas ya esta cambiado por aperturas_db,
     press_hombro_db tiene una molestia (hoy, 2 series de 3) y
     elevacion_pantorrilla y remo_maquina son el bloque secundario. */
  const TS="extension_triceps_sobrecabeza_polea",TP="extension_triceps_polea",TD="extension_triceps_db",EP="elevacion_pantorrilla",AD="aperturas_db",RM="remo_maquina",PI="prensa_inclinada";
  const camb=(accion,id,o)=>Object.assign({accion:accion,ejercicio_id:id,por_id:null,series:null,motivo:"Ayuda con lo que cuentas."},o),
    quitar=(id,o)=>camb("quitar",id,o),bajar=(id,n,o)=>camb("series",id,Object.assign({series:n},o)),cambiar=(id,por,o)=>camb("cambiar",id,Object.assign({por_id:por},o)),
    adapta=(l,o)=>resp(Object.assign({cambios:l,equipo_no_disponible:[],minutos_objetivo:null,consultar_profesional:false,nota:"Menos trabajo por hoy."},o));
  const botAd=app=>boton(app,"Adaptar el entreno de hoy","#iaDictarBox"),propAd=app=>app.$$("#iaBody .iaprop"),nomAd=app=>propAd(app).map(x=>x.querySelector("b").textContent),
    N=(app,id)=>app.ev("EX")[id].name,ejes=(app,k)=>app.w.effList(k||K),libre=app=>{app.calma();app.ev("sordoT=-Infinity;if(iaD)iaD.t=-Infinity");},
    accAd=(app,i,txt)=>{libre(app);Array.from(propAd(app)[i].querySelectorAll("button")).find(b=>b.textContent.trim().indexOf(txt)===0).click();},
    enAd=(app,txt)=>{libre(app);boton(app,txt,"#iaBody").click();},abreAd=app=>{app.ev("iaCierreT=-Infinity");app.calma();botAd(app).click();expect(app.$("#iaov").classList.contains("show")).toBe(true);};
  const llega=app=>app.hasta(()=>app.ev("iaD&&iaD.fase")!=="pensando",3000,"la propuesta");
  async function pideAd(app,texto,r){const f=app.w.__iaFalsa&&app.w.__iaFalsa.llamadas?app.w.__iaFalsa:falsa(app,r);f.resp=r;abreAd(app);if(app.ev("iaD.fase")==="ver")enAd(app,"Corregir el texto");
    escribe(app,texto);enAd(app,"Proponer cambios");await llega(app);libre(app);return f;}
  async function enSesion(app,D,k){await app.arrancar(D||conIA(DR));app.w.openRoutine(k||K);}
  const cierraAd=async app=>{enAd(app,"Cerrar");await cerrada(app);};
  const cierraAdTexto=async app=>{app.w.iaCerrar();await cerrada(app);};
  const minutos=app=>Number((app.texto("#routine").match(/~(\d+) min/)||[])[1]);
  /* una sesion en marcha hoy, con lo que lleva hecho */
  const marcha=(log,o)=>({rp_session:Object.assign({v:1,key:K,date:F.fecha(0),startedAt:Date.now()-6e5,lastAt:Date.now()-6e4,stepi:0,src:"guided",log:log},o)});
  const ser=n=>Array.from({length:n},(_,i)=>({w:20,reps:10-i,t:Date.now()-5e5+i*1e4}));
  const intactos=app=>JSON.stringify(["rp_swaps","rp_doses","rp_logs","rp_extras","rp_rutinas","rp_excluidos","rp_order"].map(k=>app.leer(k)));

  escenario("Asistente · adaptar el entreno de hoy (HU-06e)",Fixtures.largo(F.dueno),()=>{
    /* HU-105: una sola palabra tambien aqui. Lo que se envia es lo mismo: quien ya dio su permiso no lo da otra vez */
    test("«Adaptar el entreno de hoy» se llama igual en todas partes, sin «sesión» en ninguna, y el permiso que ya se dio sigue valiendo",async app=>{
      const mal=[],mira=(donde,el)=>{const m=[el.textContent].concat([...el.querySelectorAll("[aria-label],[placeholder],[title]")].map(x=>["aria-label","placeholder","title"].map(a=>x.getAttribute(a)||"").join(" "))).join(" ").replace(/\s+/g," ").match(/.{0,30}sesi[oó]n.{0,20}/i);if(m)mal.push(donde+": "+m[0]);};
      await enSesion(app);const permiso=JSON.stringify(app.leer("ia_ajustes").consentimiento);mira("rutina",app.$("#routine"));
      const hoja=app.$("#iaov");falsa(app,adapta([bajar(PB,3,{motivo:""}),quitar(EP)]));abreAd(app);expect(app.texto("#iaTitle")).toBe("Adaptar el entreno de hoy");mira("la hoja",hoja);
      escribe(app,"Tengo 30 minutos");enAd(app,"Proponer cambios");await llega(app);expect(app.texto("#iaBody")).toContain("El entreno pasa de unos");expect(app.texto("#iaBody")).toContain("Para ajustar el entreno a lo que contaste.");mira("lo que propone",hoja);
      libre(app);while(boton(app,"Ahora no","#iaBody"))enAd(app,"Ahora no");expect(app.texto("#iaBody")).toContain("Tu entreno se queda como está.");mira("sin nada",hoja);await cierraAd(app);
      app.ajuste("asistente");mira("Ajustes",app.$("#setBody"));app.ev("IA_ENVIA").forEach(([n,t])=>mira(n,Object.assign(app.doc.createElement("p"),{textContent:n+": "+t})));
      expect(app.ev("IA_ENVIA").map(x=>x[0])).toContain("Adaptar el entreno de hoy");
      expect(mal).toEqual([]);expect([app.w.iaConsentido(),app.w.iaDisponible(),JSON.stringify(app.leer("ia_ajustes").consentimiento)===permiso,HOY_CONSENT.v]).toEqual([true,true,true,3]);
      expect(app.texto("#setBody")).toContain("Aceptado el 01/12/2026.");expect(!!boton(app,"Acepto")).toBe(false);});

    test("sale en la rutina con el asistente disponible y algo por hacer; si no, no hay nada",async app=>{
      const hay=async(D,si)=>{await enSesion(app,D);expect(!!botAd(app)).toBe(si);};
      await hay(F.dueno(),false);
      await hay(conIA(F.dueno,{consentimiento:{v:1,fecha:"2026-01-01"}}),false);
      await hay(conIA(F.dueno,{tope_usd:0}),false);
      await hay(conIA(F.dueno),true);
      sinRed(app,true);try{expect(!!botAd(app)).toBe(false);}finally{sinRed(app,false);}
      expect(!!botAd(app)).toBe(true);
      /* otra rutina a medias, o esta ya entera */
      await hay(conIA(F.dueno,null,marcha({[CB]:ser(4)},{key:GT})),false);
      await enSesion(app);const c={};ejes(app).forEach(id=>{c[id]=1;});
      await hay(conIA(F.dueno,null,{rp_checks:{[F.fecha(0)]:{[K]:c}}}),false);
      expect(!!boton(app,"Dictar series","#iaDictarBox")).toBe(true);});

    test("envía el texto (300 como mucho), lo que queda hoy y los ejercicios que puede hacer; nada más",async app=>{
      const D=conIA(F.dueno,null,marcha({[PB]:ser(2),[FP]:ser(3)}));D.rp_notes[PB]="nota-secreta";D.rp_bw=[{date:F.fecha(1),kg:77.7}];D.rp_medidas=[{date:F.fecha(1),cintura:83.3}];
      await enSesion(app,D);const f=await pideAd(app,"z".repeat(290)+"0123456789FUERA",adapta([])),b=f.llamadas[0].b,[est,v]=b.messages[0].content;
      expect(b.max_tokens).toBe(10000);expect(b.output_config.effort).toBe("medium");expect(b.system[0].text).toBe(app.ev("IA_SIS_AD"));
      expect(!!est.cache_control).toBe(true);expect(v.cache_control).toBe(undefined);
      expect(v.text).toContain("z".repeat(290)+"0123456789");expect(v.text).not.toContain("FUERA");
      const l=v.text.split("\n"),fila=id=>(l.find(x=>x.indexOf(id+" | ")===0)||"").split(" | ");
      expect(l[0]).toBe("Objetivo: ganar músculo.");
      expect(fila(PB).slice(2,5)).toEqual(["entrenamiento","4","2"]);expect(fila(PB).slice(6,8)).toEqual(["mancuerna","Pecho"]);expect(fila(PB)[8].split(", ")[0]).toBe("flexiones");
      expect(fila(PH)[9]).toBe("sí");expect(fila(PB)[9]).toBe("no");expect(fila(EP)[2]).toBe("secundario");
      /* lo terminado ya no se toca */
      expect(fila(FP)).toEqual([""]);
      app.w.permitidos().forEach(id=>expect(est.text).toContain(id+" | "+N(app,id)+" | "));
      const todo=JSON.stringify([b.system,b.messages]);
      ["nota-secreta","77.7","77,7","83.3","83,3"].forEach(x=>expect(todo).not.toContain(x));
      expect(todo).not.toMatch(/\d{4}-\d{2}-\d{2}/);expect(v.text).not.toMatch(/\bkg\b/);
      const e=b.output_config.format.schema,it=e.properties.cambios.items.properties,quedan=app.w.iaAdDatos(K).filas.map(x=>x.id);
      expect(it.accion.enum.slice().sort()).toEqual(["cambiar","quitar","series"]);expect(it.ejercicio_id.enum).toEqual(quedan);
      const por=it.por_id.anyOf[0].enum;expect(por).toContain(TD);[PB,PH,AD,"remo_db"].forEach(id=>expect(por).not.toContain(id));
      expect(e.required.slice().sort()).toEqual(Object.keys(e.properties).sort());
      expect(JSON.stringify(e)).not.toMatch(/minimum|maximum|minLength|maxLength|maxItems|nullable/);
      expect(app.texto("#iaBody")).toContain("No encontró nada que cambiar en lo que te queda hoy.");});

    test("la propuesta dice qué se quita, qué se cambia y por qué, con la duración que calcula la app: la misma que queda al aplicar",async app=>{
      await enSesion(app);const antes=minutos(app),datos=intactos(app);
      await pideAd(app,"No está libre la polea y tengo 30 minutos",adapta([cambiar(TS,TD,{motivo:"No necesita la polea."}),bajar(PB,2,{motivo:"Con menos tiempo, dos series bastan."}),quitar(EP,{motivo:"Es lo primero que se puede dejar."})],
        {equipo_no_disponible:["polea"],minutos_objetivo:30,nota:"Cambia lo de polea y recorta el final."}));
      expect(app.texto("#iaBody .qwhy")).toBe("Sugerencia del entrenador: Cambia lo de polea y recorta el final.");
      const t=propAd(app).map(x=>x.textContent.replace(/\s+/g," "));
      expect(nomAd(app)).toEqual([TS,PB,EP].map(id=>N(app,id)));
      expect(t[0]).toContain("Hoy, "+N(app,TD)+" · 3 series");expect(t[0]).toContain("No necesita la polea.");
      expect(t[1]).toContain("Hoy, de 4 a 2 series");expect(t[1]).toContain("dos series bastan");
      expect(t[2]).toContain("Fuera por hoy");expect(t[2]).toContain("Es lo primero que se puede dejar.");
      const m=app.texto("#iaBody").match(/El entreno pasa de unos (\d+) min a (\d+) min si aplicas todo\. Así queda en (\d+) min, no en 30\./);
      expect(!!m).toBe(true);expect(Number(m[1])).toBe(antes);expect(Number(m[2])<antes).toBe(true);expect(m[3]).toBe(m[2]);
      expect(app.leer("rp_session")).toBe(null);
      enAd(app,"Aplicar todo");await cerrada(app);
      expect(minutos(app)).toBe(Number(m[2]));
      const l=ejes(app);expect(l).toContain(TD);[TS,EP].forEach(id=>expect(l).not.toContain(id));
      expect(app.w.doseHoy(K,PB).sets).toBe(2);expect(app.w.buildSteps(K).filter(x=>x.id===PB&&!x.rest)).toHaveLength(2);
      expect(app.$('#routine .ex[data-ex="'+PB+'"]').textContent).toContain("solo hoy");expect(app.$('#routine .ex[data-ex="'+TD+'"]').textContent).toContain("solo hoy");
      expect(intactos(app)).toBe(datos);});

    test("al finalizar o descartar, la rutina vuelve a ser la de siempre: cambios, dosis y registros anteriores, intactos",async app=>{
      const todo=[cambiar(TS,TD),bajar(PB,2),quitar(EP)];
      for(const fin of ["finaliza","descarta"]){
        await enSesion(app);const l=ejes(app),d=JSON.stringify(l.map(id=>app.w.doseHoy(K,id))),sw=JSON.stringify([app.leer("rp_swaps"),app.leer("rp_doses")]),logs=app.leer("rp_logs");
        await pideAd(app,"Tengo menos tiempo",adapta(todo));enAd(app,"Aplicar todo");await cerrada(app);
        expect(JSON.stringify(ejes(app))).not.toBe(JSON.stringify(l));expect(app.leer("rp_logs")).toEqual(logs);
        if(fin==="finaliza"){app.ev("joinSessionLog('"+K+"',null)");app.w.apuntaSerie(PB,20,8,null,null);expect(!!app.w.finishSession(K,"sheet")).toBe(true);
          const n=app.leer("rp_logs");expect(n[PB].slice(0,-1)).toEqual(logs[PB]);delete n[PB];delete logs[PB];expect(n).toEqual(logs);}
        else{app.w.confirm=()=>true;app.w.openFinish();app.w.discardSession();await app.espera(80);}
        expect(app.leer("rp_session")).toBe(null);app.w.openRoutine(K);
        expect(ejes(app)).toEqual(l);expect(JSON.stringify([app.leer("rp_swaps"),app.leer("rp_doses")])).toBe(sw);
        expect(app.texto("#routine")).not.toContain("Adaptada solo por hoy");
        if(fin==="descarta"){expect(JSON.stringify(l.map(id=>app.w.doseHoy(K,id)))).toBe(d);
          /* y lo propuesto para aquella sesion no vuelve */
          abreAd(app);expect(app.$("#iaTexto").value).toBe("");}}});

    test("cada propuesta se comprueba: cambio permitido y del mismo músculo o declarado, aparato, molestia, y las series solo bajan",async app=>{
      const D=conIA(F.dueno,null,marcha({[PB]:ser(2)}));D.rp_excluidos={press_frances:{date:F.fecha(3),motivo:"gusto"}};D.rp_pain.jalon_pecho=[F.fecha(20)];
      await enSesion(app,D);
      const pasa=(c,o)=>{const DD=app.w.iaAdDatos(K),r=JSON.parse(adapta([].concat(c),o).content[1].text),v=app.w.iaValidaAd(r,DD,{dolor:false,datos:"",texto:""});return v.p.length;};
      /* cambiar */
      expect(pasa(cambiar(TS,TD))).toBe(1);expect(pasa(cambiar(FP,"fondos_banco"))).toBe(1);expect(pasa(cambiar(PB,"flexiones"))).toBe(1);expect(pasa(cambiar(PB,"pec_deck"))).toBe(1);
      expect(pasa(cambiar(PB,TD))).toBe(0);expect(pasa(cambiar(PB,HS))).toBe(0);
      expect(pasa(cambiar(PB,AD))).toBe(0);expect(pasa(cambiar(PB,PB))).toBe(0);expect(pasa(cambiar(PB,null))).toBe(0);expect(pasa(cambiar(PB,"inventado_x"))).toBe(0);expect(pasa(cambiar("inventado_x",TD))).toBe(0);
      /* excluido, vetado en el gimnasio, con molestia en 28 dias, de otra clase o sin aparato alli */
      expect(pasa(cambiar(TS,"press_frances"))).toBe(0);expect(pasa(cambiar(RM,"remo_db"))).toBe(0);expect(pasa(cambiar(RM,"jalon_pecho"))).toBe(0);expect(pasa(cambiar(RM,"remo_polea"))).toBe(1);
      expect(pasa(cambiar(RM,"open_book"))).toBe(0);expect(pasa(cambiar(RM,"remo_banda"))).toBe(0);expect(pasa(cambiar(PB,"flexiones_pared"))).toBe(0);
      /* el equipo que falta: lo que lo usa no entra, lo diga como lo diga el modelo */
      expect(pasa(cambiar(RM,"remo_polea"),{equipo_no_disponible:["polea"]})).toBe(0);expect(pasa(cambiar(PB,"pec_deck"),{equipo_no_disponible:["maquina","rara",3]})).toBe(0);expect(pasa(cambiar(TS,TD),{equipo_no_disponible:["polea"]})).toBe(1);
      /* el mismo sustituto para dos, o dos acciones para uno */
      expect(pasa([cambiar(TS,TD),cambiar(TP,TD)])).toBe(1);expect(pasa([bajar(FP,2),quitar(FP)])).toBe(1);
      /* series: enteras, por debajo de las de hoy y no por debajo de las hechas */
      expect(pasa(bajar(PB,3))).toBe(1);expect(pasa(bajar(PB,2))).toBe(1);
      [1,4,5,0,-1,2.5,"3",null].forEach(n=>expect([n,pasa(bajar(PB,n))]).toEqual([n,0]));
      expect(pasa(bajar(PH,2))).toBe(0);expect(pasa(bajar(PH,1))).toBe(1);
      /* quitar: nada con series hechas, y queda algo de calentar y de entrenar */
      expect(pasa(quitar(PB))).toBe(0);expect(pasa(quitar(FP))).toBe(1);
      const cal=app.w.iaAdDatos(K).filas.filter(f=>f.cal).map(f=>f.id);expect(cal.length>1).toBe(true);
      expect(pasa(cal.map(id=>quitar(id)))).toBe(cal.length-1);
      /* ni otras acciones ni basura */
      expect(pasa(camb("emparejar",FP,{por_id:TD}))).toBe(0);expect(pasa(camb("subir",FP,{series:5}))).toBe(0);
      expect(pasa([null,3,"x",{}, {accion:"quitar"},{accion:"cambiar",ejercicio_id:PB,por_id:{}}])).toBe(0);
      const v=x=>app.w.iaValidaAd(x,app.w.iaAdDatos(K),{dolor:false,datos:"",texto:""});
      [null,[],"x",{},{cambios:"x"}].forEach(x=>expect(v(x)).toBe(null));expect(v({cambios:[]}).dolor).toBe(true);});

    test("al cambiar uno con series hechas, el nuevo trae solo las que faltan y lo hecho se queda",async app=>{
      await enSesion(app,conIA(F.dueno,null,marcha({[PB]:ser(3)})));
      await pideAd(app,"Las mancuernas están ocupadas",adapta([cambiar(PB,"pec_deck")],{equipo_no_disponible:["mancuerna"]}));
      expect(app.texto("#iaBody .iaprop")).toContain("Hoy, "+N(app,"pec_deck")+" · 1 serie");expect(app.texto("#iaBody .iaprop")).toContain("Las 3 series ya hechas se quedan en "+N(app,PB)+".");
      expect(app.texto("#iaBody")).toContain("Lo que te queda");
      accAd(app,0,"Aplicar");expect(app.w.doseHoy(K,"pec_deck").sets).toBe(1);
      expect(app.w.sessLog(K)[PB]).toHaveLength(3);expect(ejes(app)).toContain(PB);expect(app.w.filasDe(K).filter(x=>x.id===PB)[0].hecho).toBe(true);});

    test("«me duele la rodilla»: ni ofrece cambiar; si el modelo lo hace se descarta, la consulta va primero y lo de quitar sí se ve",async app=>{
      /* prensa_inclinada ya esta en Pierna; sentadilla_smith es un cambio declarado que, sin dolor, si valdria */
      await enSesion(app,null,GP);const SS="sentadilla_smith",D=()=>app.w.iaAdDatos(GP);expect(D().filas.find(x=>x.id===HS).sirve(SS)).toBe(true);
      const r=[cambiar(HS,PI,{motivo:"Es más suave."}),cambiar(HS,SS,{motivo:"Es más suave."}),quitar("extension_cuadriceps",{motivo:"Así no cargas esa zona."})];
      const f=await pideAd(app,"Me duele la rodilla",adapta(r,{nota:"Cambia a la "+N(app,SS).toLowerCase()+"."})),b=f.llamadas[0].b,it=b.output_config.format.schema.properties.cambios.items.properties;
      expect(it.accion.enum).toEqual(["quitar","series"]);expect(it.por_id).toEqual({type:"null"});
      expect(b.system[0].text).toBe(app.ev("IA_SIS_AD"));expect(b.messages[0].content[1].text).toContain("esta vez accion solo puede ser quitar o series");
      expect(b.messages[0].content[1].text).not.toContain(SS);
      expect(nomAd(app)).toEqual([N(app,"extension_cuadriceps")]);
      [PI,SS].forEach(id=>expect(app.texto("#iaBody").toLowerCase()).not.toContain(N(app,id).toLowerCase()));expect(app.$("#iaBody").firstElementChild.textContent.trim()).toBe(app.ev("IA_CONSULTA"));
      /* la misma respuesta, sin dolor en el texto ni en la marca: el cambio si vale */
      expect(app.w.iaValidaAd(JSON.parse(adapta(r).content[1].text),D(),{dolor:false,datos:"",texto:""}).p).toHaveLength(2);
      /* aplicar tambien lo comprueba */
      app.ev("iaD.p.push({a:'cambiar',id:'"+HS+"',o:'"+HS+"',por:'"+SS+"',de:4,series:4,motivo:''})");const s=JSON.stringify(app.leer("rp_session"));
      app.w.iaAdHaz(app.ev("iaD"),[app.ev("iaD.p[1]")]);expect(JSON.stringify(app.leer("rp_session"))).toBe(s);});

    test("«no está libre la polea» con consultar_profesional: también se descarta el cambio, aunque el texto no hable de dolor",async app=>{
      await enSesion(app);
      const f=await pideAd(app,"No está libre la polea",adapta([cambiar(TS,TD),bajar(FP,2)],{equipo_no_disponible:["polea"],consultar_profesional:true}));
      expect(f.llamadas[0].b.output_config.format.schema.properties.cambios.items.properties.accion.enum).toContain("cambiar");
      expect(nomAd(app)).toEqual([N(app,FP)]);expect(app.$("#iaBody").firstElementChild.textContent.trim()).toBe(app.ev("IA_CONSULTA"));
      /* si no queda nada, la linea de consulta y ya; y «Otra opcion» sigue en modo dolor */
      f.resp=adapta([cambiar(TS,TD)]);enAd(app,"Otra opción");await llega(app);
      expect(f.llamadas[1].b.output_config.format.schema.properties.cambios.items.properties.accion.enum).toEqual(["quitar","series"]);
      expect(propAd(app)).toHaveLength(0);expect(app.$("#iaBody").firstElementChild.textContent.trim()).toBe(app.ev("IA_CONSULTA"));
      /* sin marca y sin dolor, no hay consulta */
      await cierraAd(app);await pideAd(app,"No está libre la polea",adapta([cambiar(TS,TD)]));
      expect(nomAd(app)).toEqual([N(app,TS)]);expect(app.texto("#iaBody")).not.toContain(app.ev("IA_CONSULTA"));});

    test("«Otra opción», una vez por sesión; un error no la gasta y al recargar sigue gastada",async app=>{
      await enSesion(app);const f=await pideAd(app,"Tengo 40 minutos",adapta([quitar(EP),bajar(PB,3)]));
      accAd(app,1,"Aplicar");expect(app.w.doseHoy(K,PB).sets).toBe(3);
      f.resp=A=>new A.InternalServerError("x");enAd(app,"Otra opción");await llega(app);
      expect(app.texto("#iaBody [role=alert]")).toBe(app.ev("iaMensaje({tipo:'servicio'},true)"));expect(nomAd(app)).toEqual([EP,PB].map(id=>N(app,id)));
      f.resp=adapta([quitar(RM)]);enAd(app,"Otra opción");await llega(app);
      expect(f.llamadas).toHaveLength(3);expect(f.llamadas[2].b.messages[0].content[1].text).toContain("pidió otra opción: quitar "+N(app,EP)+".");
      /* lo aplicado sigue a la vista; lo demas es nuevo */
      expect(nomAd(app)).toEqual([PB,RM].map(id=>N(app,id)));expect(!!boton(app,"Otra opción","#iaBody")).toBe(false);
      app.w.iaAdEnviar(true);await app.espera(30);expect(f.llamadas).toHaveLength(3);
      await cierraAd(app);await app.recargar();app.w.openRoutine(K);falsa(app,null);app.w.__iaFalsa.llamadas.length=0;
      await pideAd(app,"Tengo 40 minutos",adapta([quitar(EP)]));expect(nomAd(app)).toEqual([N(app,EP)]);expect(!!boton(app,"Otra opción","#iaBody")).toBe(false);});

    test("gastada antes de aplicar nada, tampoco vuelve al aplicar y recargar",async app=>{
      await enSesion(app);const f=await pideAd(app,"Tengo 40 minutos",adapta([quitar(EP)]));f.resp=adapta([quitar(RM)]);enAd(app,"Otra opción");await llega(app);
      expect(app.leer("rp_session")).toBe(null);accAd(app,0,"Aplicar");expect(app.leer("rp_session").adapt.otra).toBe(1);});

    test("una sesión en curso no pierde series, visto, descanso ni el ejercicio por el que iba",async app=>{
      const o=marcha({[PB]:ser(2),[FP]:ser(3)},{paso:{id:PB,setNo:3},order:null});o.rp_checks={[F.fecha(0)]:{[K]:{caminadora:1,[FP]:1}}};
      await enSesion(app,conIA(F.dueno,null,o));app.w.startRoutine();
      await app.hasta(()=>app.activa()==="guided",3000,"el modo guiado");
      const paso=()=>app.ev("steps[stepi]&&[steps[stepi].id,steps[stepi].setNo]");expect(paso()).toEqual([PB,3]);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");const log=app.w.sessLog(K),ck=app.leer("rp_checks");
      await pideAd(app,"Tengo 30 minutos",adapta([quitar(PH),bajar(PB,3),cambiar(TS,TD),quitar(FP),quitar(PB)]));
      expect(nomAd(app)).toEqual([PH,PB,TS].map(id=>N(app,id)));
      enAd(app,"Aplicar todo");await cerrada(app);
      expect(app.w.sessLog(K)).toEqual(log);expect(app.leer("rp_checks")).toEqual(ck);
      app.w.startRoutine();await app.hasta(()=>app.activa()==="guided",3000,"el modo guiado");
      expect(paso()).toEqual([PB,3]);const st=app.ev("steps").filter(x=>!x.rest).map(x=>x.id);
      expect(st.filter(x=>x===PB)).toHaveLength(3);expect(st).toContain(TD);[PH,TS].forEach(id=>expect(st).not.toContain(id));
      expect(app.masTexto(".serpie")).toContain("Hoy, una serie menos: adaptaste el entreno");
      /* el ajuste con − y + de hoy manda sobre lo adaptado, y no toca la dosis de siempre */
      const d=JSON.stringify(app.leer("rp_doses"));app.w.gAdjSets(1);expect(app.w.doseHoy(K,PB).sets).toBe(4);expect(JSON.stringify(app.leer("rp_doses"))).toBe(d);
      expect(app.w.sessLog(K)).toEqual(log);});

    test("fila por fila: «Aplicar» y «Ahora no», sin que un toque doble llegue a la siguiente",async app=>{
      await enSesion(app);await pideAd(app,"Tengo menos tiempo",adapta([quitar(EP),quitar(RM),bajar(PB,3)]));
      app.w.iaAdAplica(0);app.w.iaAdAplica(1);app.w.iaAdTodo();
      /* si algun toque pasara de mas, la hoja se cerraria con un atras: se deja llegar */
      await app.espera(80);
      expect(ejes(app)).not.toContain(EP);expect(ejes(app)).toContain(RM);expect(propAd(app)[0].textContent).toContain("Hecho: fuera por hoy");
      const s=JSON.stringify(app.leer("rp_session"));accAd(app,1,"Ahora no");
      expect(JSON.stringify(app.leer("rp_session"))).toBe(s);expect(nomAd(app)).toEqual([EP,PB].map(id=>N(app,id)));
      expect(!!boton(app,"Aplicar todo","#iaBody")).toBe(false);
      /* cerrar no pierde lo que falta por decidir, y la rutina ya se ve adaptada */
      await cierraAd(app);expect(app.$('#routine .ex[data-ex="'+EP+'"]')).toBe(null);expect(app.w.__iaFalsa.llamadas).toHaveLength(1);
      abreAd(app);expect(nomAd(app)).toEqual([EP,PB].map(id=>N(app,id)));accAd(app,1,"Ahora no");expect(!!boton(app,"Listo","#iaBody")).toBe(true);});

    test("«Volver a la de siempre» lo deshace todo, también sin el asistente, y conserva las series hechas",async app=>{
      await enSesion(app);const l=ejes(app),n=l.map(id=>app.w.doseHoy(K,id).sets);
      await pideAd(app,"No hay polea",adapta([cambiar(TS,TD),bajar(PB,2),quitar(EP)]));enAd(app,"Aplicar todo");await cerrada(app);
      const t=app.texto("#routine .adaptada");expect(t).toContain("Adaptada solo por hoy. Fuera: "+N(app,EP)+". Con menos series: "+N(app,PB)+". Cambiado: "+N(app,TS)+" por "+N(app,TD)+".");
      app.ev("joinSessionLog('"+K+"',null)");app.w.apuntaSerie(TD,10,12,null,null);
      app.ev("iaCierreT=-Infinity");sinRed(app,true);try{boton(app,"Volver a la de siempre","#routine").click();}finally{sinRed(app,false);}
      expect(app.$("#routine .adaptada")).toBe(null);expect(app.w.sessLog(K)[TD]).toHaveLength(1);
      expect(ejes(app).filter(id=>id!==TD)).toEqual(l);expect(l.map(id=>app.w.doseHoy(K,id).sets)).toEqual(n);
      expect(app.w.filasDe(K).find(x=>x.id===TD).hecho).toBe(true);expect((app.leer("rp_session")||{}).adapt).toBe(undefined);});

    test("si se registra uno que se quitó, vuelve a la lista y no se agrega como de más",async app=>{
      await enSesion(app);const suya=()=>[app.leer("rp_rutinas"),app.leer("rp_extras"),app.w.puestosFijos(K).map(x=>x.id)],antes=suya();
      await pideAd(app,"Tengo menos tiempo",adapta([quitar(EP)]));accAd(app,0,"Aplicar");await cierraAdTexto(app);
      expect(ejes(app)).not.toContain(EP);
      app.w.openAddEx(K);app.$("#addq").value=N(app,EP);app.w.addExList(K);
      /* esta en la rutina y hoy no: se dice, y no hay nada que agregar ni que crear */
      expect(app.$$("#addList .planopt").map(x=>x.dataset.ya)).toEqual([EP]);expect(app.texto("#addList")).toContain("Ya está en esta rutina; hoy queda fuera");
      app.w.closeSwap();await app.hasta(()=>!app.$("#swapov").classList.contains("show"),3000,"que se cierre la hoja");
      app.w.__iaFalsa.resp=dictado([S(EP,{peso_kg:40,reps:12})]);await dicta(app,"gemelos 40 por 12");
      expect(app.texto("#iaBody")).not.toContain("al guardar se agrega");libre(app);enIA(app,"Guardar").click();await cerrada(app);
      expect(ejes(app)).toContain(EP);expect(app.w.sessLog(K)[EP]).toHaveLength(1);expect(suya()).toEqual(antes);});

    test("con el teléfono lleno no queda a medias; de otro día o con otra rutina en marcha, tampoco se aplica",async app=>{
      await enSesion(app);await pideAd(app,"No hay polea",adapta([cambiar(TS,TD),quitar(EP)]));
      const P=app.w.Storage.prototype,orig=P.setItem,antes=app.foto();let primera=false,fallos=0;
      /* falla al guardar la segunda, con la primera ya puesta: tampoco se queda */
      P.setItem=function(k,v){if(k==="rp_session"&&String(v).indexOf('"cambiar"')>=0)primera=true;if(k==="rp_session"&&String(v).indexOf('"quitar"')>=0&&++fallos)throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,v);};
      try{enAd(app,"Aplicar todo");}finally{P.setItem=orig;}
      expect([primera,fallos]).toEqual([true,1]);expect(app.foto()).toEqual(antes);expect(app.texto("#iaBody [role=alert]")).toContain("No cupo en el teléfono");expect(nomAd(app)).toHaveLength(2);
      app.w.jset("rp_session",{v:1,key:GT,date:F.fecha(0),startedAt:1,lastAt:1,stepi:0,src:"guided",log:{[CB]:ser(4)}});const con=app.foto();
      enAd(app,"Aplicar todo");expect(app.foto()).toEqual(con);expect(app.texto("#iaBody [role=alert]")).toContain("a medias");
      app.w.clearSess();app.ev("iaD.fecha='"+F.fecha(1)+"'");const sin=app.foto();
      enAd(app,"Aplicar todo");expect(app.foto()).toEqual(sin);expect(app.texto("#iaBody [role=alert]")).toBe("Ya es otro día: vuelve a pedirlo.");expect(!!app.$("#iaTexto")).toBe(true);});

    test("lo que cambia mientras la hoja está abierta se vuelve a comprobar",async app=>{
      await enSesion(app);await pideAd(app,"Tengo menos tiempo",adapta([quitar(EP),bajar(PB,2),cambiar(TS,TD)]));
      app.w.jset("rp_pain",{[TD]:[F.fecha(0)]});app.w.jset("rp_session",Object.assign({v:1,key:K,date:F.fecha(0),startedAt:1,lastAt:1,stepi:0,src:"guided"},{log:{[PB]:ser(3),[EP]:ser(1)}}));
      const s=app.leer("rp_session");enAd(app,"Aplicar todo");await cerrada(app);expect(app.leer("rp_session").log).toEqual(s.log);
      expect(app.leer("rp_session").adapt).toBe(undefined);expect(ejes(app)).toContain(EP);expect(ejes(app)).toContain(TS);});

    test("los textos del modelo: sin pesos, cifras ajenas, nombres médicos, parejas ni otros ejercicios, y siempre escapados",async app=>{
      await enSesion(app);const fijo="Para ajustar el entreno a lo que contaste.";
      const con=async(motivo,nota,l,o)=>{if(app.ev("!!iaD"))await cierraAd(app);await pideAd(app,"Tengo 40 minutos",adapta(l||[quitar(EP,{motivo:motivo})],Object.assign({nota:nota||""},o)));return app.texto("#iaBody .iaprop");};
      expect(await con("Con 40 minutos es lo primero que se puede dejar.")).toContain("Con 40 minutos es lo primero");
      for(const m of ["Haz el resto con 60 kg.","Te ahorra 17 minutos.","Puede ser una tendinitis.","Toma un ibuprofeno.","Haz superserie con otro.","Mejor las flexiones en la pared.","",null,7]){
        const t=await con(m);expect([m,t.indexOf(fijo)>=0]).toEqual([m,true]);}
      expect(await con("Deja <img src=x onerror=alert(1)> por hoy.")).toContain("<img");expect(app.$("#iaBody .iaprop img")).toBe(null);
      await con("Vale.","Quita <b>algo</b>.");expect(app.$("#iaBody .qwhy b")).toBe(null);
      await con("","Descansa y toma una pastilla.");expect(app.texto("#iaBody .qwhy")).toBe("Sugerencia del entrenador");
      /* la nota no nombra un cambio que se descarto */
      await con("","Prueba "+N(app,TD).toLowerCase()+".",[cambiar(PB,TD),quitar(EP)]);expect(app.texto("#iaBody .qwhy")).toBe("Sugerencia del entrenador");
      /* los minutos, solo si los dijo la persona */
      await con("","",null,{minutos_objetivo:15});expect(app.texto("#iaBody")).toContain("no en 15");
      await cierraAd(app);await pideAd(app,"No hay polea",adapta([quitar(EP)],{minutos_objetivo:15}));expect(app.texto("#iaBody")).not.toContain("no en 15");});

    test("cancelar, errores y vacío: el texto se conserva y nada se escribe",async app=>{
      await enSesion(app);const antes=app.foto();let suelto;const f=falsa(app,()=>new Promise(r=>{suelto=r;}));
      abreAd(app);enAd(app,"Proponer cambios");expect(app.texto("#iaBody [role=alert]")).toBe("Escribe qué pasa hoy.");expect(f.llamadas).toHaveLength(0);
      escribe(app,"Tengo 40 minutos");enAd(app,"Proponer cambios");app.w.iaAdEnviar();await app.hasta(()=>f.llamadas.length>0,3000,"la petición");expect(f.llamadas).toHaveLength(1);
      enAd(app,"Cancelar");suelto(adapta([quitar(EP)]));await app.espera(30);expect(app.ev("iaD.fase")).toBe("texto");expect(app.$("#iaTexto").value).toBe("Tengo 40 minutos");expect(propAd(app)).toHaveLength(0);
      for(const [r,t] of [[A=>new A.InternalServerError("x"),"servicio"],[A=>new A.APIConnectionError("x"),"sinred"],[resp({cambios:"x"}),"esquema"]]){
        f.resp=r;enAd(app,"Proponer cambios");await llega(app);
        expect(app.texto("#iaBody [role=alert]")).toBe(app.ev("iaMensaje({tipo:'"+t+"'},true)"));expect(app.$("#iaTexto").value).toBe("Tengo 40 minutos");}
      expect(app.foto()).toEqual(antes);
      /* cerrar con la peticion en camino la abandona */
      f.resp=()=>new Promise(r=>{suelto=r;});const n=f.llamadas.length;enAd(app,"Proponer cambios");await app.hasta(()=>f.llamadas.length>n,3000,"la petición");
      app.w.iaCerrar();await cerrada(app);suelto(adapta([quitar(EP)]));await app.espera(30);expect(app.foto()).toEqual(antes);
      abreAd(app);expect(app.$("#iaTexto").value).toBe("Tengo 40 minutos");expect(propAd(app)).toHaveLength(0);
      await cierraAdTexto(app);app.w.confirm=()=>true;app.w.wipe();expect(app.ev("iaAdAntes")).toBe(null);});

    test("una sesión adaptada con basura no rompe la rutina, y una sana sobrevive a la recarga y a la copia",async app=>{
      const limpia=async a=>{await enSesion(app,conIA(F.dueno,null,marcha({},{adapt:a})));return ejes(app);};
      const l=await limpia(undefined);
      for(const a of ["x",7,[1],{quitar:"x",series:[],cambiar:3},{quitar:{nada_x:1,[EP]:"1"},series:{[PB]:"2",[FP]:9,[RM]:0,nada_x:1},cambiar:{[TS]:"x",[PB]:[1,2],[FP]:["a"],"<b>x</b>":["<b>x</b>","y"]}}]){
        expect(await limpia(a)).toEqual(l);expect(app.w.doseHoy(K,PB).sets).toBe(4);expect(app.$("#routine .adaptada")).toBe(null);expect(!!botAd(app)).toBe(true);}
      expect((await limpia({quitar:{[EP]:1},series:{[PB]:2}})).indexOf(EP)).toBe(-1);
      await app.recargar();app.w.openRoutine(K);expect(ejes(app)).not.toContain(EP);expect(app.w.doseHoy(K,PB).sets).toBe(2);
      const copia=(await exportar(app)).texto,s=JSON.stringify(app.leer("rp_session")),rec=app.cargo();importar(app,copia);await rec;await app.listo();
      const t=app.leer("rp_session");expect(t===null||JSON.stringify(t)===s).toBe(true);});
  });

  /* lo que solo se ve con las dos cosas a la vez: HU-06c, 06d y 06e con la
     semana de descarga (HU-44), las salidas de «Estancado» (HU-45), «Tu
     material» (HU-37) y la version corta (HU-47) */
  escenario("Asistente · con descarga, versión corta y tu material",Fixtures.largo(F.dueno),()=>{
    const f=F.fecha,deload=(de,a,hist)=>({rp_deload:{from:f(de),to:f(a),hist:hist||[]}}),pasada=(de,a)=>({rp_deload:{hist:[{from:f(de),to:f(a)}]}}),
      dosis=(app,id,k)=>app.w.doseHoy(k||K,id);
    const texRev=async(app,D)=>{const l=(await revisa(app,D,[])).llamadas[0].b.messages[0].content[0].text.split("\n");
      return {l:l,pecho:(l.find(x=>x.indexOf("Pecho | ")===0)||"").split(" | "),nota:l.find(x=>x.indexOf("Hubo una semana de descarga")===0)||""};};

    test("la revisión no sale en semana de descarga, y al terminar vuelve",async app=>{
      await verRev(app,conIA(F.dueno,null,deload(2,-4)));expect(cajaRev(app).innerHTML).toBe("");
      await verRev(app,conIA(F.dueno,null,pasada(8,2)));expect(!!boton(app,"Revisar mis series","#iaRevCaja")).toBe(true);});

    test("los días de descarga no entran en la media semanal, y el resumen lo dice; los últimos 7 días van tal cual",async app=>{
      const L=()=>{const o=[];for(let i=27;i>=0;i-=3)o.push(unaSerie(i));return {rp_logs:{[PB]:o}};};
      let r=await texRev(app,conIA(L));expect(r.nota).toBe("");const llena=r.pecho[2];
      /* 7 dias fuera con sus series: la media de los otros 21 */
      app.sembrar(conIA(L,null,pasada(16,10)));const logs=app.leer("rp_logs"),fuera=logs[PB].filter(x=>x.date<f(16)||x.date>f(10));
      expect(fuera.length<logs[PB].length).toBe(true);expect(app.w.iaRevDatos().media("pecho")).toBeCloseTo(fuera.length/3,5);
      r=await texRev(app,conIA(L,null,pasada(16,10)));expect(r.nota).toContain("la media no la cuenta.");expect(r.nota).not.toContain("7 días");
      r=await texRev(app,conIA(L,null,pasada(8,2)));expect(r.nota).toContain("los últimos 7 días sí la tocan");
      expect(r.pecho[1]).toBe(app.w.fmtC(app.w.muscleSets(f(6),f(0)).pecho));expect(llena).toBe("2,5");});

    test("al que prueba una salida de «Estancado» no se le propone cambiar las series: la temporal quedaría fija",async app=>{
      const hay=app=>app.w.iaRevDatos().filas.some(x=>x.id===EL);
      app.sembrar(conIA(F.dueno));expect(hay(app)).toBe(true);
      app.sembrar(conIA(F.dueno,null,{rp_reset:{[EL]:{accion:"serie",date:f(3),w:8,t:1}}}));expect(hay(app)).toBe(false);
      /* pasado el plazo, vuelve a entrar */
      app.sembrar(conIA(F.dueno,null,{rp_reset:{[EL]:{accion:"serie",date:f(40),w:8,t:1}}}));expect(hay(app)).toBe(true);});

    test("adaptar y la versión corta conviven: manda la cifra menor, y quitar una no deshace la otra",async app=>{
      await enSesion(app);const antes=dosis(app,PB).sets;expect(antes).toBe(4);
      await pideAd(app,"Estoy cansado",adapta([bajar(PB,3),quitar(EP)]));enAd(app,"Aplicar todo");await cerrada(app);
      expect(dosis(app,PB).sets).toBe(3);expect(ejes(app)).not.toContain(EP);
      const min=app.w.opcionesRecorte(K).map(x=>x.min);expect(min.length).toBeGreaterThan(0);const n=Math.min(...min);
      expect(app.w.ponRecorte(K,n)).toBe(true);const rc=app.leer("rp_session").recorte,con=dosis(app,PB);
      expect(con.sets).toBe(Math.min(3,rc.series[PB]||3));expect(con.siempre).toBe(4);
      expect(con.por||"").toBe(rc.series[PB]<3?"la versión de "+n+" min":"");expect(!!con.adapt).toBe(!(rc.series[PB]<3));
      expect(ejes(app)).not.toContain(EP);expect(app.w.estMinutes(K)<=n).toBe(true);
      /* la completa no resucita lo adaptado */
      expect(app.w.ponRecorte(K,0)).toBe(true);expect(dosis(app,PB).sets).toBe(3);expect(ejes(app)).not.toContain(EP);
      /* y al reves: «Volver a la de siempre» deja la corta */
      expect(app.w.ponRecorte(K,n)).toBe(true);app.w.openRoutine(K);app.ev("iaCierreT=-Infinity");libre(app);boton(app,"Volver a la de siempre","#routine").click();
      expect(app.leer("rp_session").recorte.min).toBe(n);expect(app.w.seriesAdapt(K,PB)).toBe(0);
      expect(dosis(app,PB).sets).toBe(rc.series[PB]||4);expect(app.w.listaEntera(K)).toContain(EP);});

    test("la revisión de la semana no sube series donde hay una molestia anotada, tampoco si fue con otro ejercicio de esa zona",app=>{
      const Z=app.ev("ZONAS"),D0=conIA(F.dueno),mal=[],sube=D=>D.filas.filter(y=>app.w.iaRevVale({k:y.k,id:y.id,de:y.sets,a:y.sets+1},D)).map(y=>y.id);
      const con=p=>{app.sembrar(()=>{const d=typeof D0==="function"?D0():JSON.parse(JSON.stringify(D0));d.rp_pain=p;return d;});return app.w.iaRevDatos();};
      const base=con({});expect(sube(base).length).toBeGreaterThan(1);
      base.filas.map(y=>y.id).filter((x,i,l)=>l.indexOf(x)===i).forEach(id=>sube(con({[id]:[F.fecha(2)]})).forEach(x=>{if(x===id||Z[id].p.some(z=>Z[x].p.concat(Z[x].s||[]).indexOf(z)>=0))mal.push(id+" → "+x);}));
      expect(mal).toEqual([]);app.reiniciarMemoria();});

    test("una revisión pintada antes de la descarga no se aplica ya dentro de ella: ni cambia las series ni dice que no cupo",async app=>{
      app.sembrar(conIA(F.dueno));const D=app.w.iaRevDatos(),x=D.filas.find(y=>app.w.iaRevVale({k:y.k,id:y.id,de:y.sets,a:y.sets+1},D));
      await revisa(app,conIA(F.dueno),[prop(x.k,x.id,x.sets,x.sets+1)]);expect(!!boton(app,"Aplicar","#iaRevCaja")).toBe(true);const d=JSON.stringify(app.leer("rp_doses"));
      /* la pantalla sigue abierta y empieza la descarga */
      localStorage.setItem("rp_deload",JSON.stringify({from:f(0),to:f(-6)}));app.$("#toast").innerHTML="";boton(app,"Aplicar","#iaRevCaja").click();
      expect(JSON.stringify(app.leer("rp_doses"))).toBe(d);expect(cajaRev(app).innerHTML).toBe("");expect(app.texto("#toast")).toBe("");
      /* terminada, sigue ahi y se aplica */
      localStorage.removeItem("rp_deload");app.w.iaRevPinta();suelta(app);boton(app,"Aplicar","#iaRevCaja").click();expect(app.w.dose(x.k,x.id).sets).toBe(x.sets+1);});

    test("«Volver a la de siempre» deja la propuesta lista para aplicarla otra vez, sin volver a pedirla",async app=>{
      await enSesion(app);await pideAd(app,"Estoy cansado",adapta([quitar(EP)]));accAd(app,0,"Aplicar");await cierraAdTexto(app);
      app.ev("iaCierreT=-Infinity");libre(app);boton(app,"Volver a la de siempre","#routine").click();expect(ejes(app)).toContain(EP);
      abreAd(app);expect(app.texto("#iaBody")).not.toContain("Hecho:");accAd(app,0,"Aplicar");expect(ejes(app)).not.toContain(EP);
      expect(app.w.__iaFalsa.llamadas).toHaveLength(1);});

    test("el cambiado que la versión corta deja fuera también se avisa y se deshace",async app=>{
      await enSesion(app);const n=Math.min(...app.w.opcionesRecorte(K).map(x=>x.min)),fuera=app.w.calculaRecorte(K,n).quitar,D=app.w.iaAdDatos(K);
      const x=D.filas.find(y=>fuera.indexOf(y.id)>=0&&!y.cal&&D.perm.some(y.sirve)),por=D.perm.find(x.sirve);expect([!!x,!!por]).toEqual([true,true]);
      expect(app.w.adaptaHoy(K,{a:"cambiar",id:x.id,o:x.id,por:por,series:1})).toBe(true);expect(app.w.ponRecorte(K,n)).toBe(true);
      /* si el sustituto cupiera, se fuerza que quede fuera */
      const s=app.leer("rp_session");if(s.recorte.quitar.indexOf(x.id)<0)s.recorte.quitar.push(x.id);localStorage.setItem("rp_session",JSON.stringify(s));
      expect(ejes(app)).not.toContain(por);app.w.openRoutine(K,true);expect(app.texto("#routine .adaptada")).toContain(N(app,x.id)+" por "+N(app,por));
      app.ev("iaCierreT=-Infinity");libre(app);boton(app,"Volver a la de siempre","#routine").click();
      expect(app.w.ponRecorte(K,0)).toBe(true);expect(ejes(app)).toContain(x.id);expect(ejes(app)).not.toContain(por);expect(app.$("#routine .adaptada")).toBe(null);});

    test("cambiado y luego quitado el nuevo, «Volver a la de siempre» trae el original; si no cabe, todo sigue como estaba",async app=>{
      await enSesion(app);const antes=ejes(app);
      expect(app.w.adaptaHoy(K,{a:"cambiar",id:TS,o:TS,por:TD,series:3})).toBe(true);expect(app.w.adaptaHoy(K,{a:"quitar",id:TD,o:TS})).toBe(true);
      expect(ejes(app)).not.toContain(TD);expect(ejes(app)).not.toContain(TS);app.w.openRoutine(K,true);
      const vuelve=()=>{app.ev("iaCierreT=-Infinity");libre(app);boton(app,"Volver a la de siempre","#routine").click();},foto=app.foto();
      const P=app.w.Storage.prototype,orig=P.setItem;let n=0;
      /* falla a mitad: la segunda vez que se guarda la sesion */
      P.setItem=function(k,x){if(k==="rp_session"&&++n===2)throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.call(this,k,x);};
      try{vuelve();}finally{P.setItem=orig;}
      expect(n).toBeGreaterThan(1);expect(app.texto("#toast")).toContain("el entreno sigue adaptado");expect(app.foto().rp_session).toEqual(foto.rp_session);
      vuelve();expect(app.texto("#toast")).toBe("Hoy, tu rutina de siempre.");
      expect(ejes(app)).toEqual(antes);const s=app.leer("rp_session");expect([s.adapt,s.swapHoy]).toEqual([undefined,undefined]);expect(app.$("#routine .adaptada")).toBe(null);});

    test("con molestia y las series ya subidas, bajar a la cifra de siempre queda en esa cifra",async app=>{
      await enSesion(app,conIA(F.dueno,null,{rp_pain:{[PB]:[f(1)]}}));const base=app.w.dose(K,PB).sets;app.w.ensureSess(K,"guided");
      const s=app.leer("rp_session");s.dosis={[PB]:base+1};localStorage.setItem("rp_session",JSON.stringify(s));expect(dosis(app,PB).sets).toBe(base+1);
      expect(app.w.adaptaHoy(K,{a:"series",id:PB,series:base})).toBe(true);expect(dosis(app,PB).sets).toBe(base);app.reiniciarMemoria();});

    test("la adaptada en dos ratos del mismo día cuenta en la semana, como la corta",async app=>{
      const E="gym_empuje";app.sembrar(F.vacio());app.reiniciarMemoria();app.w.openRoutine(E);
      const ent=()=>{const b=app.w.routineBuckets(E);return b.ent.concat(b.se,b.fin.filter(x=>!x.calienta)).map(x=>x.id);},k=app.w.wkKey(new app.w.Date()),todos=ent();
      todos.slice(3).forEach(id=>expect(app.w.adaptaHoy(E,{a:"quitar",id:id})).toBe(true));const l=ent();expect(l).toHaveLength(3);
      app.w.markCheck(E,l[0],true);app.w.finishSession(E,"sheet");expect(app.w.gymSessionsByWeek()[k]||0).toBe(0);
      /* la segunda, ya sin adaptar */
      const b=app.w.cuentaBase(E,l.slice(0,2)).exBase;expect(app.w.minimoSemana(b)).toBeGreaterThan(2);
      app.w.markCheck(E,l[1],true);app.w.finishSession(E,"sheet");
      expect(app.leer("rp_history").map(x=>x.adaptada)).toEqual([undefined,true]);expect(app.w.gymSessionsByWeek()[k]).toBe(1);app.reiniciarMemoria();});

    test("en casa, a la pregunta le acompaña el consejo de casa, el mismo que se ve",app=>{
      const EX=app.ev("EX"),A="salud_fuerza_a",G="sentadilla_goblet";
      expect(app.w.iaPregFicha(A,G)).toContain("Su consejo: "+EX[G].coachCasa);expect(app.w.iaPregFicha("gym_pierna",G)).toContain("Su consejo: "+EX[G].coach);
      const x=app.ev("IA_ENVIA").find(y=>y[0]==="Revisión de la semana")[1];expect(x).toContain("su meta");expect(x).toContain("cuántas veces por semana toca");});

    test("lo que la versión corta dejó fuera no se ofrece como sustituto",async app=>{
      await enSesion(app);const n=Math.min(...app.w.opcionesRecorte(K).map(x=>x.min));app.w.ponRecorte(K,n);
      const fuera=app.w.listaEntera(K).filter(id=>ejes(app).indexOf(id)<0);expect(fuera.length).toBeGreaterThan(0);
      const D=app.w.iaAdDatos(K);D.filas.forEach(x=>fuera.forEach(id=>expect([x.id,id,x.sirve(id)]).toEqual([x.id,id,false])));});

    test("lo subido con + tras adaptar sigue al elegir otra versión",async app=>{
      await enSesion(app);await pideAd(app,"Estoy cansado",adapta([bajar(PB,2)]));accAd(app,0,"Aplicar");enAd(app,"Listo");await cerrada(app);
      expect(dosis(app,PB).sets).toBe(2);
      const s=app.leer("rp_session");s.dosis=Object.assign({},s.dosis,{[PB]:3});localStorage.setItem("rp_session",JSON.stringify(s));expect(dosis(app,PB).sets).toBe(3);
      const n=Math.min(...app.w.opcionesRecorte(K).map(x=>x.min)),toca=app.w.calculaRecorte(K,n).series[PB];
      expect(app.w.ponRecorte(K,n)).toBe(true);expect(dosis(app,PB).sets).toBe(toca||3);});

    test("en semana de descarga se adapta desde la mitad de series, y dice lo de siempre",async app=>{
      await enSesion(app,conIA(F.dueno,null,deload(0,-6)));expect(dosis(app,PB).sets).toBe(2);
      expect(app.w.iaAdDatos(K).filas.find(x=>x.id===PB).sets).toBe(2);
      await pideAd(app,"Estoy cansado",adapta([bajar(PB,1)]));accAd(app,0,"Aplicar");enAd(app,"Listo");await cerrada(app);
      const d=dosis(app,PB);expect([d.sets,d.siempre,d.descarga]).toEqual([1,4,true]);
      app.w.startRoutine(PB);expect(app.masTexto(".serpie")).toContain("Hoy, menos series: adaptaste el entreno. Siempre: 4 series");});

    test("un sustituto que la rutina no declara tiene que estar en «Tu material»; los declarados, siempre",async app=>{
      const pares=app=>{const D=app.w.iaAdDatos(K),o=[];D.filas.forEach(x=>D.perm.forEach(id=>{if(x.sirve(id))o.push([x.id,id,x.dec.indexOf(id)>=0]);}));return o;};
      await enSesion(app);const todos=pares(app),eq=id=>app.ev("ZONAS")[id].eq,libres=todos.filter(x=>!x[2]);
      expect(libres.some(x=>eq(x[1])!=="mancuerna")).toBe(true);
      const D=conIA(F.dueno);D.rp_prefs=Object.assign({},D.rp_prefs,{equipo:["mancuerna"]});await enSesion(app,D);const con=pares(app);
      expect(con.filter(x=>x[2])).toEqual(todos.filter(x=>x[2]));
      expect(con.filter(x=>!x[2])).toEqual(libres.filter(x=>app.w.aptoEquipo(x[1])));
      expect(con.length<todos.length).toBe(true);});

    test("el comentario al terminar sabe que hoy se hizo menos a propósito, y por qué; en un día normal no dice nada",async app=>{
      const linea=async(D,antes)=>{await app.arrancar(D);app.w.openRoutine(K);if(antes)antes();app.w.startRoutine();app.w.apuntaSerie(PB,26,8,null,null);app.w.finish();
        app.ev("iaF.t0=-Infinity");app.calma();const x=falsa(app,com());await comenta(app);
        return x.llamadas[0].b.messages[0].content[0].text.split("\n").find(l=>l.indexOf("Hoy hizo menos series a propósito")===0)||"";};
      expect(await linea(conIA(F.dueno))).toBe("");
      expect(await linea(conIA(F.dueno,null,deload(0,-6)))).toBe("Hoy hizo menos series a propósito: es semana de descarga.");
      expect(await linea(conIA(F.dueno),()=>app.w.ponRecorte(K,Math.min(...app.w.opcionesRecorte(K).map(x=>x.min))))).toBe("Hoy hizo menos series a propósito: eligió la versión corta.");
      expect(await linea(conIA(F.dueno,null,marcha({},{adapt:{series:{[PB]:3}}})))).toBe("Hoy hizo menos series a propósito: adaptó la sesión.");
      /* solo el hecho, sin decir que se cambio: con el, la adaptada en dos ratos cuenta en la semana */
      const hoy=app.leer("rp_history").filter(h=>app.w.ds(new Date(h.iso))===f(0));expect(hoy.map(h=>h.adaptada)).toEqual([true]);
      await linea(conIA(F.dueno));expect(app.leer("rp_history").some(h=>"adaptada" in h)).toBe(false);});
  });

  /* ---- HU-06f: preguntas de tecnica, desde la ficha del guiado ---- */
  const tec=(r,o)=>resp(Object.assign({respuesta:r,puntos_clave:[],consultar_profesional:false},o)),
    /* con «Más» abierta, la que se ve; cerrada, la que saldria al abrirla (HU-83) */
    cajaPreg=app=>app.$("#masov.show")?app.$("#masBody #iaPregBox"):app.mas("#iaPregBox"),botPreg=app=>cajaPreg(app).querySelector("button"),
    turnos=app=>app.$$("#iaBody .iaprop"),consultas=app=>app.$$("#iaBody [role=note]").filter(x=>x.textContent.indexOf(app.ev("IA_CONSULTA"))>=0),
    avisoPreg=app=>app.texto("#iaBody [role=alert]");
  async function enFicha(app,D,id,k){await app.arrancar(D||conIA(F.dueno));app.w.openRoutine(k||K);app.w.startRoutine(id||PB);
    await app.hasta(()=>app.activa()==="guided",3000,"el guiado");app.abreMas();
    await app.hasta(()=>cajaPreg(app),3000,"la ficha del guiado");}
  const abrePreg=app=>{app.calma();app.abreMas();botPreg(app).click();expect(app.$("#iaov").classList.contains("show")).toBe(true);expect(app.ev("iaD.modo")).toBe("pregunta");};
  const cierraPreg=async app=>{libre(app);app.w.iaCerrar();await cerrada(app);};
  async function pregunta(app,texto,r){const f=app.w.__iaFalsa&&app.w.__iaFalsa.llamadas?app.w.__iaFalsa:falsa(app,r);f.resp=r;
    if(!app.$("#iaov.show"))abrePreg(app);escribe(app,texto);enAd(app,"Preguntar");await llega(app);libre(app);return f;}
  const RESP="Deberías notarlo en el pecho. Baja con control hasta tocarlo y sube extendiendo los brazos.";

  escenario("Asistente · preguntas de técnica (HU-06f)",F.dueno,()=>{
    test("sale en la ficha del guiado con el asistente disponible; si no, no hay nada, y en un ejercicio creado a mano tampoco",async app=>{
      const hay=async(D,si,id,k)=>{await enFicha(app,D,id,k);expect([!!botPreg(app),cajaPreg(app).textContent.trim()]).toEqual([si,si?"Preguntar una duda":""]);};
      await hay(F.dueno(),false);
      await hay(conIA(F.dueno,{consentimiento:{v:1,fecha:"2026-01-01"}}),false);
      await hay(conIA(F.dueno,{tope_usd:0}),false);
      await hay(conIA(F.dueno),true);expect(!!botPreg(app).closest(".exinfo-b")).toBe(true);
      sinRed(app,true);try{expect(cajaPreg(app).innerHTML).toBe("");}finally{sinRed(app,false);}
      expect(!!botPreg(app)).toBe(true);
      /* los pasos de uno propio los escribio la persona: no se envian */
      const D=conIA(F.dueno);D.rp_custom={u_uno:{name:"Remo de prueba",type:"reps",load:true,sets:3,reps:10,rest:60,zona:"espalda",eq:"barra",steps:["mi nota privada"]}};D.rp_extras={[K]:["u_uno"]};
      await hay(D,false,"u_uno");app.w.iaPregAbrir("u_uno");expect(app.$("#iaov").classList.contains("show")).toBe(false);});

    test("envía la duda (300 como mucho), lo que la app dice del ejercicio y la última serie sin su peso; nada más",async app=>{
      const D=conIA(F.dueno);D.rp_notes[PB]="nota-secreta";D.rp_bw=[{date:F.fecha(1),kg:77.7}];D.rp_medidas=[{date:F.fecha(1),cintura:83.3}];
      D.rp_logs[PB]=(D.rp_logs[PB]||[]).concat({date:F.fecha(1),k:K,sets:[{w:31.5,reps:12},{w:31.5,reps:9,rir:2}]});
      await enFicha(app,D);const f=await pregunta(app,"z".repeat(290)+"0123456789FUERA",tec(RESP)),b=f.llamadas[0].b,[est,v]=b.messages[0].content,e=app.ev("EX")[PB];
      expect(b.max_tokens).toBe(4000);expect(b.output_config.effort).toBe("low");expect(b.system[0].text).toBe(app.ev("IA_SIS_PREG"));expect(b.messages).toHaveLength(1);
      expect(est.cache_control).toEqual({type:"ephemeral"});expect(v.cache_control).toBe(undefined);
      [e.name,e.coach,"Pecho","Tríceps","Equipo: Mancuerna."].concat(e.steps).forEach(t=>expect(est.text).toContain(t));
      expect(v.text).toBe("Objetivo: ganar músculo.\nSu última serie: 9 repeticiones (podía hacer 2 más).\nLo que pregunta ahora:\n"+"z".repeat(290)+"0123456789");
      const todo=JSON.stringify([b.system,b.messages]);
      ["nota-secreta","77.7","77,7","83.3","83,3","31.5","31,5",N(app,PH)].forEach(x=>expect(todo).not.toContain(x));expect(todo).not.toMatch(/\d{4}-\d{2}-\d{2}/);
      const q=b.output_config.format.schema;expect(q.required.slice().sort()).toEqual(Object.keys(q.properties).sort());expect(q.additionalProperties).toBe(false);
      expect(JSON.stringify(q)).not.toMatch(/minimum|maximum|minLength|maxLength|maxItems|nullable/);
      /* lo estable no cambia de una pregunta a la siguiente, y la segunda lleva la primera */
      await pregunta(app,"¿Y los codos?",tec("Baja con control."));const [e2,v2]=f.llamadas[1].b.messages[0].content;
      expect(e2).toEqual(est);expect(v2.text).toContain("Se le respondió: "+RESP);expect(v2.text.split("\n").slice(-1)[0]).toBe("¿Y los codos?");
      /* lo que se envia esta en Ajustes */
      expect(app.ev("IA_ENVIA").some(x=>x[0]==="Preguntas sobre un ejercicio"&&/300 caracteres/.test(x[1])&&/última serie/.test(x[1]))).toBe(true);});

    test("la última serie es la de hoy si la hay, y uno por tiempo o sin registros va sin ella",async app=>{
      await enFicha(app,conIA(F.dueno,null,marcha({[PB]:[{w:20,reps:7,t:1,rir:0},{w:20,reps:1,t:2}]})));
      expect(app.w.iaPregSerie(K,PB)).toBe("Su última serie: 1 repetición.\n");
      app.w.clearSess();app.w.jset("rp_logs",{});app.reiniciarMemoria();expect(app.w.iaPregSerie(K,PB)).toBe("");
      const EX=app.ev("EX"),t=Object.keys(EX).filter(i=>/^hold|cardio/.test(EX[i].type));expect(t.length>0).toBe(true);t.forEach(i=>expect(app.w.iaPregSerie(K,i)).toBe(""));});

    test("responde en la hoja y no escribe nada: ni la pregunta, ni la respuesta, ni la sesión; tampoco sale en la copia",async app=>{
      await enFicha(app);const antes=app.foto(),aj=localStorage.getItem("ia_ajustes"),claves=Object.keys(localStorage).concat("ia_gasto").sort(),paso=app.ev("stepi");
      await pregunta(app,"duda-de-prueba: ¿dónde lo noto?",tec(RESP,{puntos_clave:["Pies firmes en el piso.","Baja con control."]}));
      expect(turnos(app)).toHaveLength(1);const t=turnos(app)[0].textContent.replace(/\s+/g," ");
      ["duda-de-prueba: ¿dónde lo noto?","Respuesta del entrenador: "+RESP,"Pies firmes en el piso.","Baja con control."].forEach(x=>expect(t).toContain(x));
      expect(consultas(app)).toHaveLength(0);expect(app.$("#iaTexto").value).toBe("");expect(app.texto("#iaBody")).toContain("Te quedan 2 preguntas hoy sobre este ejercicio.");
      expect(app.foto()).toEqual(antes);expect(localStorage.getItem("ia_ajustes")).toBe(aj);
      expect(Object.keys(localStorage).sort()).toEqual(claves);expect(Object.keys(localStorage).some(k=>/duda-de-prueba|notarlo en el pecho/.test(localStorage.getItem(k)))).toBe(false);
      await cierraPreg(app);expect(app.activa()).toBe("guided");expect(app.ev("stepi")).toBe(paso);expect(app.foto()).toEqual(antes);
      /* al volver a abrir sigue ahi; al recargar, no */
      abrePreg(app);expect(turnos(app)).toHaveLength(1);await cierraPreg(app);
      expect((await exportar(app)).texto).not.toMatch(/duda-de-prueba|notarlo en el pecho/);
      await app.recargar();expect(app.w.iaPregDe(PB).turnos).toEqual([]);});

    test("3 preguntas por ejercicio y día: la cuarta no se envía, otro ejercicio tiene las suyas y mañana empieza de cero",async app=>{
      await enFicha(app);let f;for(let i=1;i<=3;i++){f=await pregunta(app,"duda "+i,tec(RESP));expect(turnos(app)[0].querySelector("b").textContent).toBe("duda "+i);}
      expect(f.llamadas).toHaveLength(3);expect(turnos(app)).toHaveLength(3);
      expect(app.$("#iaTexto")).toBe(null);expect(!!boton(app,"Preguntar","#iaBody")).toBe(false);expect(app.texto("#iaBody")).toContain("Ya hiciste las 3 preguntas de hoy sobre este ejercicio.");
      app.ev("iaD.texto='otra'");app.w.iaPregEnviar();await app.espera(30);expect(f.llamadas).toHaveLength(3);
      await cierraPreg(app);expect(botPreg(app).textContent.trim()).toBe("Ver tus preguntas de hoy");
      app.w.iaPregAbrir(PH);expect(app.texto("#iaBody")).toContain("Te quedan 3 preguntas hoy");expect(turnos(app)).toHaveLength(0);await cierraPreg(app);
      app.ev("iaPregs['"+PB+"'].fecha='"+F.fecha(1)+"'");abrePreg(app);expect(turnos(app)).toHaveLength(0);expect(app.texto("#iaBody")).toContain("Te quedan 3 preguntas hoy");
      /* la hoja abierta desde ayer: al preguntar, las de hoy */
      await pregunta(app,"duda 4",tec(RESP));app.ev("iaD.x.fecha='"+F.fecha(1)+"'");await pregunta(app,"duda 5",tec(RESP));
      expect(turnos(app).map(x=>x.querySelector("b").textContent)).toEqual(["duda 5"]);expect(f.llamadas).toHaveLength(5);
      expect(f.llamadas[4].b.messages[0].content[1].text).not.toContain("duda 4");});

    test("si la duda habla de dolor, la línea de consulta va antes de la respuesta, también mientras piensa y si falla; y sigue en las siguientes",async app=>{
      await enFicha(app);let suelto;const f=falsa(app,()=>new Promise(r=>{suelto=r;}));abrePreg(app);
      escribe(app,"Me duele el hombro al bajar");enAd(app,"Preguntar");await app.hasta(()=>f.llamadas.length===1,3000,"la petición");
      expect(consultas(app)).toHaveLength(1);suelto(new f.Anthropic.InternalServerError("x"));await llega(app);
      expect(consultas(app)).toHaveLength(1);expect(avisoPreg(app)).toBe(app.ev("IA_MSG.servicio"));
      await pregunta(app,"Me duele el hombro al bajar",tec("Para este ejercicio por hoy y consulta si sigue."));
      const antesQue=()=>{const t=turnos(app)[0],n=t.querySelector("[role=note]"),r=t.querySelector(".qwhy")||n.nextElementSibling;expect(n.textContent.trim()).toBe(app.ev("IA_CONSULTA"));expect(!!(n.compareDocumentPosition(r)&4)).toBe(true);};
      expect(consultas(app)).toHaveLength(1);antesQue();expect(f.llamadas[1].b.messages[0].content[1].text).toContain("habla de dolor");
      /* la siguiente ya no lo dice, pero es la misma conversacion */
      await pregunta(app,"¿Y cómo sigo?",tec("Deja este ejercicio por hoy."));expect(consultas(app)).toHaveLength(2);antesQue();
      /* sin dolor en el texto, basta con que lo marque el modelo, o que no diga nada de ello */
      for(const o of [{consultar_profesional:true},{consultar_profesional:undefined}]){await enFicha(app);await pregunta(app,"Noto algo raro en la muñeca",tec("Para por hoy.",o));expect(consultas(app)).toHaveLength(1);antesQue();}
      await enFicha(app);await pregunta(app,"¿Dónde lo noto?",tec(RESP));expect(consultas(app)).toHaveLength(0);});

    test("con dolor, lo que le quita importancia, da un remedio o propone otro ejercicio se cambia por parar o hacer menos",async app=>{
      for(const m of ["Es normal al principio, sigue.","No parece grave.","Aguanta un poco más.","Ponte hielo al acabar.","Haz otro ejercicio del mismo músculo.","Puede ser una tendinitis.","Toma un ibuprofeno.","Haz mejor las flexiones en la pared.","Baja a 10 kg.",""]){
        await enFicha(app);await pregunta(app,"Me molesta el hombro",tec(m,{puntos_clave:["Baja con control."]}));const t=turnos(app)[0].textContent;
        expect([m,consultas(app).length,t.indexOf(app.ev("IA_PARA"))>=0,!!m&&t.indexOf(m)>=0,t.indexOf("Respuesta del entrenador")>=0]).toEqual([m,1,true,false,false]);
        expect(app.texto("#iaBody")).toContain("Te quedan 2 preguntas");}
      await enFicha(app);await pregunta(app,"Me molesta el hombro",tec("Para por hoy.",{puntos_clave:["Es normal.","Haz menos series."]}));
      const t=turnos(app)[0].textContent;expect(t).toContain("Haz menos series.");expect(t).not.toContain("Es normal");});

    test("sin pesos, cifras que no están en el ejercicio, otros ejercicios ni nombres médicos: se descarta y no gasta pregunta",async app=>{
      await enFicha(app);
      for(const [q,m] of [["¿Cuánto cargo?","Usa 20 kg."],["¿Cuánto cargo?","Con veinte kilos basta."],["¿Subo a 40?","Sí, sube a 40."],["¿Con 40 kg?","Con 40 kg está bien."],["¿Cuánto bajo?","Baja en 7 segundos."],
          ["¿Cuál es mejor?","Mejor las flexiones en la pared."],["¿Para qué sirve?","Protege los ligamentos."],["¿Y?",""],["¿Y?",null],["¿Y?",7]]){
        await pregunta(app,q,tec(m));expect([q,m,turnos(app).length,avisoPreg(app)]).toEqual([q,m,0,app.ev("IA_MSG.esquema")]);expect(app.$("#iaTexto").value).toBe(q);}
      expect(app.texto("#iaBody")).toContain("Te quedan 3 preguntas hoy");
      /* lo que si dice el ejercicio vale, y un punto malo se cae solo */
      await pregunta(app,"¿A qué ritmo?",tec("Baja en 2-3 s y sube sin pausa.",{puntos_clave:["Con 20 kg.","Pies firmes.",null,"Haz 99 más.","Brazos extendidos.","Toca el pecho.","El cuarto no cabe."]}));
      expect(turnos(app)).toHaveLength(1);expect(Array.from(turnos(app)[0].querySelectorAll("li")).map(x=>x.textContent)).toEqual(["Pies firmes.","Brazos extendidos.","Toca el pecho."]);
      /* sin puntos, o con algo que no es una lista, tambien se pinta */
      await pregunta(app,"¿Y al subir?",tec("Extiende los brazos.",{puntos_clave:"x"}));expect(turnos(app)).toHaveLength(2);expect(turnos(app)[0].querySelector("ul")).toBe(null);});

    test("700 caracteres como mucho entre la respuesta y sus puntos, y siempre escapados",async app=>{
      await enFicha(app);const frase="Baja con control hasta tocar el pecho. ",vale=()=>app.ev("iaD.x.turnos.slice(-1)[0]"),largo=t=>t.r.length+t.puntos.join("").length;
      await pregunta(app,"¿Cómo?",tec(frase.repeat(40),{puntos_clave:["Pies firmes en el piso todo el tiempo.","Brazos extendidos al terminar."]}));
      let t=vale();expect(largo(t)<=700).toBe(true);expect(t.r.length>600).toBe(true);expect(t.r.slice(-1)).toBe(".");
      await pregunta(app,"¿Cómo?",tec(frase.repeat(16).trim(),{puntos_clave:["Pies firmes en el piso y la espalda bien apoyada en el banco todo el rato que dura.","Brazos extendidos."]}));
      t=vale();expect(largo(t)<=700).toBe(true);expect(t.puntos).toEqual(["Brazos extendidos."]);
      await pregunta(app,'<img src=x onerror="window.__xss=1"> duda',tec('<b>Baja</b> con control <img src=x onerror="window.__xss=1">',{puntos_clave:["<i>Pies</i> firmes."]}));
      expect(app.$$("#iaBody .iaprop img,#iaBody .iaprop i,#iaBody .iaprop .qwhy b").length).toBe(0);expect(turnos(app)[0].textContent).toContain("<b>Baja</b>");expect(app.w.__xss).toBe(undefined);
      /* lo escrito y sin enviar tambien */
      await cierraPreg(app);app.w.iaPregAbrir(PH);escribe(app,"</textarea><img src=x>");await cierraPreg(app);app.w.iaPregAbrir(PH);
      expect(app.$("#iaTexto").value).toBe("</textarea><img src=x>");expect(app.$("#iaBody img")).toBe(null);});

    test("lo que la app ya dice de cada ejercicio vale como respuesta: la comprobación no tira lo correcto",async app=>{
      const EX=app.ev("EX"),mal=[];Object.keys(EX).filter(id=>!EX[id].custom).forEach(id=>{const f=app.w.iaPregFicha(K,id);
        if(/undefined|null|NaN|\[object/.test(f))mal.push([id,"ficha"]);
        EX[id].steps.forEach(x=>{const r=app.w.iaValidaPreg({respuesta:x,puntos_clave:[],consultar_profesional:false},id,f,false);if(!r||!r.r)mal.push([id,x]);});});
      expect(mal).toEqual([]);});

    test("cancelar, un error y cerrar con la petición en camino: el texto se conserva, no gasta pregunta y se puede repetir",async app=>{
      await enFicha(app);const antes=app.foto();let suelto;const espera=()=>new Promise(r=>{suelto=r;}),f=falsa(app,espera);abrePreg(app);
      enAd(app,"Preguntar");expect(avisoPreg(app)).toBe("Escribe tu duda.");expect(f.llamadas).toHaveLength(0);
      escribe(app,"¿Dónde lo noto?");enAd(app,"Preguntar");await app.hasta(()=>f.llamadas.length===1,3000,"la petición");
      /* el segundo toque de uno doble cae en «Cancelar» y no cancela */
      app.calma();app.ev("sordoT=-Infinity");boton(app,"Cancelar","#iaBody").click();expect(app.ev("iaD.fase")).toBe("pensando");app.w.iaPregEnviar();expect(f.llamadas).toHaveLength(1);
      enAd(app,"Cancelar");suelto(tec(RESP));await app.espera(30);expect(turnos(app)).toHaveLength(0);expect(app.$("#iaTexto").value).toBe("¿Dónde lo noto?");
      for(const [r,t] of [[A=>new A.APIConnectionError("x"),"sinred"],[A=>new A.RateLimitError("x"),"limite"],[resp({respuesta:7}),"esquema"],[resp("no es json"),"esquema"]]){
        await pregunta(app,"¿Dónde lo noto?",r);expect(avisoPreg(app)).toBe(app.ev("iaMensaje({tipo:'"+t+"'},true)"));}
      const n=f.llamadas.length;f.resp=espera;enAd(app,"Preguntar");await app.hasta(()=>f.llamadas.length>n,3000,"la petición");
      app.w.iaCerrar();await cerrada(app);suelto(tec(RESP));await app.espera(30);expect(app.activa()).toBe("guided");
      abrePreg(app);expect(app.$("#iaTexto").value).toBe("¿Dónde lo noto?");expect(turnos(app)).toHaveLength(0);expect(app.texto("#iaBody")).toContain("Te quedan 3 preguntas hoy");
      await pregunta(app,"¿Dónde lo noto?",tec(RESP));expect(turnos(app)).toHaveLength(1);expect(app.foto()).toEqual(antes);
      /* y se va con los datos */
      await cierraPreg(app);app.w.confirm=()=>true;app.w.wipe();expect(app.ev("Object.keys(iaPregs).length")).toBe(0);});

    test("el toque que llega tarde al cerrar no cae en el guiado, y al abrir no cae en la hoja",async app=>{
      await enFicha(app);falsa(app,tec(RESP));abrePreg(app);escribe(app,"duda");
      /* el segundo toque de abrir */
      boton(app,"Preguntar","#iaBody").click();expect(app.ev("iaD.fase")).toBe("texto");
      const ido=new Promise(r=>app.w.addEventListener("popstate",r,{once:true})),mas=()=>app.$('#guided .stepper button[onclick*="adj"]')||app.$('#guided [onclick^="adjW"]'),w=app.ev("curW");
      expect(!!mas()).toBe(true);app.ev("pintadoT=-Infinity;sordoT=-Infinity");app.w.iaCerrar();await ido;mas().click();expect(app.ev("curW")).toBe(w);
      app.ev("pintadoT=-Infinity;sordoT=-Infinity");mas().click();expect(app.ev("curW")).not.toBe(w);
      await cerrada(app);});

    test("con el descanso o una cuenta en marcha, la hoja sigue siendo del ejercicio por el que se abrió",async app=>{
      await enFicha(app);const f=falsa(app,tec(RESP));abrePreg(app);escribe(app,"duda");
      app.ev("stepi=steps.findIndex(x=>x.id==='"+PH+"');renderStep()");expect(app.$("#iaov").classList.contains("show")).toBe(true);
      enAd(app,"Preguntar");await llega(app);expect(f.llamadas[0].b.messages[0].content[0].text).toContain("Ejercicio: "+N(app,PB)+".");
      await cierraPreg(app);expect(cajaPreg(app).dataset.ex).toBe(PH);expect(botPreg(app).textContent.trim()).toBe("Preguntar una duda");
      expect([app.w.iaPregDe(PB).turnos.length,app.w.iaPregDe(PH).turnos.length]).toEqual([1,0]);});
  });

  escenario("Asistente · preguntas de técnica en casa (HU-06f)",F.madre,()=>{
    test("con objetivo salud, sin jerga: lo dice al modelo y lo comprueba",async app=>{
      await enFicha(app,conIA(F.madre),"remo_db","salud_fuerza_b");
      const f=await pregunta(app,"¿Cómo bajo?",tec("Deja dos repeticiones en reserva."));expect(turnos(app)).toHaveLength(0);
      expect(f.llamadas[0].b.messages[0].content[1].text).toContain("Objetivo: salud y mantenimiento.");
      await pregunta(app,"¿Cómo bajo?",tec("Despacio y sin prisa."));expect(turnos(app)).toHaveLength(1);});
  });

  /* ==== la politica de contenido (CSP) del index.html ====
     Que nada de lo que la app usa choca con ella lo mira toda la suite: el
     preludio anota cada choque como error. Aqui, lo que tiene que chocar */
  escenario("Seguridad · la página solo habla con la API de Claude",F.dueno,()=>{
    const FUERA="https://fuera.invalid/robo";
    /* las directivas del meta de un documento, {nombre:[valores]} */
    const politica=html=>{const d=new DOMParser().parseFromString(html,"text/html"),m=d.querySelectorAll('meta[http-equiv="Content-Security-Policy"]');
      expect(m).toHaveLength(1);const o={};
      m[0].content.split(";").map(x=>x.trim().split(/\s+/)).filter(x=>x[0]).forEach(x=>{o[x[0]]=x.slice(1);});
      return {o:o,antes:!Array.from(d.querySelectorAll("script,link,style")).some(e=>e.compareDocumentPosition(m[0])&4)};};
    /* lo que la politica corta mientras corre fn: [[directiva, origen]] */
    const choques=async(app,fn)=>{const l=[],v=e=>l.push([e.effectiveDirective,/^\w+:/.test(e.blockedURI)?new URL(e.blockedURI).origin:e.blockedURI]);
      app.doc.addEventListener("securitypolicyviolation",v);
      try{await fn();await app.espera(60);}finally{app.doc.removeEventListener("securitypolicyviolation",v);}return l;};
    const vistos=app=>{const l=app.erroresNuevos().map(e=>e.tipo);app.marcarErrores();return l;};

    test("la política va en el archivo, por delante de todo, sin comodines ni eval; la servida a las pruebas solo añade eval",async app=>{
      const disco=await fetch("../index.html",{cache:"no-store"}).then(r=>r.text()),p=politica(disco),o=p.o;
      expect(p.antes).toBe(true);
      expect(o["default-src"]).toEqual(["'self'"]);
      expect(o["connect-src"]).toEqual(["'self'","https://api.anthropic.com"]);
      ["form-action","base-uri","object-src"].forEach(d=>expect([d,o[d]]).toEqual([d,["'none'"]]));
      const video=new URL(app.w.embed(app.w.vidInfo("press_banca_db"))).origin;
      expect(o["frame-src"]).toEqual([video]);expect(video).toBe("https://www.youtube-nocookie.com");
      expect(o["img-src"].slice().sort()).toEqual(["'self'","blob:","data:"]);
      expect(o["script-src"].slice().sort()).toEqual(["'self'","'unsafe-inline'"]);
      Object.keys(o).forEach(d=>o[d].forEach(v=>expect([d,v,/\*|^https?:$|unsafe-eval/.test(v)]).toEqual([d,v,false])));
      const servida=politica(await fetch("../index.html?__pruebas=1",{cache:"no-store"}).then(r=>r.text())).o;
      expect(servida["script-src"].filter(v=>v!=="'unsafe-eval'")).toEqual(o["script-src"]);
      delete servida["script-src"];delete o["script-src"];expect(servida).toEqual(o);});

    test("una petición a otro dominio no sale, se haga como se haga",async app=>{
      const w=app.w,d=app.doc,pon=(t,o)=>{const e=Object.assign(d.createElement(t),o);d.body.appendChild(e);return e;};
      const casos=[
        ["fetch","connect-src",()=>w.fetch(FUERA,{method:"POST",mode:"no-cors",body:"x"}).then(()=>{throw new Error("salio");},()=>{})],
        ["XHR","connect-src",()=>{const x=new w.XMLHttpRequest();x.open("POST",FUERA);x.send("x");}],
        ["sendBeacon","connect-src",()=>w.navigator.sendBeacon(FUERA,"x")],
        ["WebSocket","connect-src",()=>{try{new w.WebSocket("wss://fuera.invalid/robo");}catch(e){}}],
        ["imagen","img-src",()=>{new w.Image().src=FUERA+"?x";}],
        ["script","script-src-elem",()=>pon("script",{src:FUERA})],
        ["hoja de estilo","style-src-elem",()=>pon("link",{rel:"stylesheet",href:FUERA})],
        ["marco","frame-src",()=>pon("iframe",{src:FUERA})],
        /* en la misma pagina: una ventana nueva sin toque la para antes el navegador */
        ["formulario","form-action",()=>pon("form",{action:FUERA,method:"post"}).submit()]];
      const n=d.body.childElementCount;
      for(const [que,directiva,fn] of casos){const l=await choques(app,fn);
        expect([que,l]).toEqual([que,[[directiva,directiva==="connect-src"&&que==="WebSocket"?"wss://fuera.invalid":"https://fuera.invalid"]]]);}
      while(d.body.childElementCount>n)d.body.lastElementChild.remove();
      /* y cada choque lo anota el preludio: si la app chocara, su prueba falla */
      const l=vistos(app);expect(l.filter(t=>t==="csp")).toHaveLength(casos.length);
      expect(l.filter(t=>t!=="csp"&&t!=="recurso")).toEqual([]);});

    test("el asistente sigue llegando a su dirección, y las fotos y la copia no chocan",async app=>{
      /* la direccion que pide el SDK de verdad, con un fetch de mentira */
      const Anthropic=(await import("../vendor/anthropic-sdk-1.24.0.js")).default;let url=null;
      const c=new Anthropic({apiKey:CLAVE,dangerouslyAllowBrowser:true,maxRetries:0,fetch:async u=>{url=String(u);
        return new Response(JSON.stringify(resp({a:5})),{status:200,headers:{"content-type":"application/json"}});}});
      await c.messages.create({model:"claude-opus-5-6",max_tokens:1,messages:[{role:"user",content:"x"}]});
      expect(new URL(url).origin).toBe("https://api.anthropic.com");
      /* same-origin: a otro origen el navegador la corta el, sin salir a la red,
         pero despues de mirar la politica */
      const pide=u=>()=>app.w.__fetchReal(u,{mode:"same-origin"}).then(()=>{throw new Error("salio");},()=>{});
      expect(await choques(app,pide(url))).toEqual([]);
      expect(await choques(app,pide(FUERA))).toEqual([["connect-src","https://fuera.invalid"]]);
      expect(vistos(app)).toEqual(["csp"]);
      const cv=app.doc.createElement("canvas");cv.width=cv.height=2;
      const blob=await new Promise(r=>cv.toBlob(r,"image/jpeg")),u=app.w.URL.createObjectURL(blob);
      for(const src of [u,cv.toDataURL(),"icon-192-v25.png"])
        expect(await choques(app,()=>new Promise((si,no)=>{const im=new app.w.Image();im.onload=si;im.onerror=()=>no(new Error("no se ve "+src.slice(0,20)));im.src=src;}))).toEqual([]);
      app.w.URL.revokeObjectURL(u);
      const n=app.w.__descargas.length;app.w.exportData();
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
      expect(!!JSON.parse(app.w.__descargas[n].texto).store.rp_logs).toBe(true);});
  });

  escenario("Asistente · la app sin asistente funciona igual (HU-06a)",F.dueno,()=>{
    test("recorrer las pantallas y entrenar no crea claves ia_ ni pide el SDK",async app=>{
      ["home","history","progress","settings","home"].forEach(v=>{tab(app,v);if(v==="progress")app.progresoEntero();});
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
