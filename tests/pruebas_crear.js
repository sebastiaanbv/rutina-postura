/* El entrenador crea ejercicios, rutinas y semanas (HU-90), con el mismo cliente falso
   que pruebas_entrenador.js. Lo que «responde el modelo» lo escribe cada prueba, y casi
   todas prueban lo que la app hace con una respuesta mala. Datos inventados. */
(function(){
  const F=Fixtures,CLAVE="prueba-0000-no-es-una-clave-abcd",USO={input_tokens:300,output_tokens:400};let serie=0;
  const conIA=base=>{const d=base();d.__crudo=Object.assign({},d.__crudo||{},{ia_clave:CLAVE});d.ia_ajustes={consentimiento:{v:3,fecha:"2026-12-01"}};return d;};
  const pide=(i,o)=>Object.assign({content:[{type:"tool_use",id:"tu_"+(++serie),name:"proponer",input:i}],stop_reason:"tool_use",usage:USO},o||{}),
    propon=(...c)=>pide({mensaje:"Te lo dejo listo.",cambios:c}),dice=t=>({content:[{type:"text",text:t}],stop_reason:"end_turn",usage:USO});
  /* HU-111: si un cambio recorta mucho, la app se lo devuelve una vez; este modelo lo manda igual. Con f.piensa, contesta lo de la cola */
  const insiste=(f,b)=>!f.piensa&&[].concat(b.messages[b.messages.length-1].content).some(x=>x.type==="tool_result"&&/^No se enseñó todavía\. /.test(x.content))&&f.r;
  function falsa(app){const f={cola:[],ll:[],Anthropic:{APIError:class extends Error{}}},crea=async b=>{f.ll.push(JSON.parse(JSON.stringify(b)));const r=f.r=insiste(f,b)||f.cola.shift();if(!r)throw new Error("el modelo de mentira no tenia mas respuestas");return r;};
    f.cliente={messages:{create:crea},beta:{messages:{create:crea}},models:{list:async()=>({data:[]})}};app.w.__iaFalsa=f;return f;}
  const suelta=app=>app.ev("sordoT=-Infinity;hojaT=-Infinity;typeof entToque==='undefined'||(entToque=-Infinity)");
  async function abre(app){suelta(app);app.$(".nav .entrb").click();await app.hasta(()=>app.$("#entTxt"),5000,"la hoja del entrenador");suelta(app);}
  async function listo(app,base,cambia){const d=conIA(base||F.dueno);if(cambia)cambia(d);await app.arrancar(d);const f=falsa(app);await abre(app);return f;}
  async function di(app,t,...r){app.w.__iaFalsa.cola.push(...r);suelta(app);const el=app.$("#entTxt");el.value=t;el.dispatchEvent(new app.w.Event("input"));app.$("#entGo").click();
    await app.hasta(()=>!app.ev("entS.fase"),8000,"la respuesta");suelta(app);}
  const boton=(app,txt)=>app.$$("#entov button").filter(x=>x.textContent.replace(/\s+/g," ").trim().indexOf(txt)===0).pop();
  const toca=(app,txt)=>{suelta(app);const b=boton(app,txt);if(!b)throw new Error("no hay boton «"+txt+"» en: "+app.texto("#entBody"));b.click();};
  const ultima=app=>app.ev("entS.vista.filter(x=>x.q==='prop').pop()"),llano=t=>t.replace(/\s+/g," ").trim();
  const aplica=async app=>{conTarjeta(app);toca(app,"Aplicar");await app.hasta(()=>ultima(app).e!=="pend"||app.$("#entov .entcard [role=alert]"),3000,"que se aplique");};
  const tarjeta=app=>{const l=app.$$("#entLog .entcard");return l.length?llano(l.pop().textContent):"";};
  const conTarjeta=app=>{const n=app.$$("#entLog .entcard").length;if(!n)throw new Error("no salio la tarjeta: "+vuelve(app.w.__iaFalsa)+" "+app.texto("#entLog"));};
  /* lo que recibio el modelo tras su ultima propuesta */
  const vuelve=f=>f.ll[f.ll.length-1].messages.slice(-1)[0].content.filter(b=>b.type==="tool_result").map(b=>b.content).join("\n");
  const rp=()=>{const o={};Object.keys(localStorage).filter(k=>k.indexOf("rp_")===0).sort().forEach(k=>{o[k]=localStorage.getItem(k);});return o;},cambio=a=>{const b=rp();return Object.keys(Object.assign({},a,b)).filter(k=>a[k]!==b[k]);};
  const nueva=app=>{const r=(app.leer("rp_rutinas")||{r:{}}).r;return Object.keys(r).filter(k=>/^r_/.test(k)&&!r[k].del);},propios=app=>Object.keys(app.leer("rp_custom")||{}).filter(i=>i!=="u_l8k2x1");
  /* el del dueño ya trae un ejercicio propio */
  const enMemoria=app=>app.ev("Object.keys(EX).filter(i=>EX[i].custom&&i!=='u_l8k2x1').length");
  const amedias=(app,k,log)=>app.w.jset("rp_session",{v:1,key:k,date:app.w.today(),startedAt:Date.now(),log:log});
  const lista=(app,k)=>app.w.effList(k,"9999-12-31");

  const ej=(e,o)=>Object.assign({ejercicio:e,series:null,reps:null,segundos:null,descanso_s:null,alternativas:null},o||{}),todos=(...l)=>l.map(x=>typeof x==="string"?ej(x):x);
  const DEF={biblioteca:null,musculo:null,ayudan:null,aparato:null,funcion:null,medida:null,lleva_peso:null,pasos:null},
    uno=(n,o)=>Object.assign({tipo:"crear_ejercicio",nombre:n},DEF,{series:null,reps:null,segundos:null,descanso_s:null,rutina:null,como:null,con:null},o||{}),
    RARO=Object.assign({},DEF,{nombre:"Remo de foca en caja",musculo:"espalda",ayudan:["biceps","delt_posterior"],aparato:"mancuerna",funcion:"traccion_h",medida:"reps",lleva_peso:true,pasos:["Boca abajo sobre la caja, una mancuerna en cada mano.","Lleva los codos hacia la cadera y baja despacio."]}),
    rutina=(n,l,o)=>Object.assign({tipo:"crear_rutina",nombre:n,grupo:"Gimnasio",minutos:60,aparatos:null,lista:l,nuevos:[],dias:null,hoy:false,primero:null,a_proposito:false},o||{}),
    rehace=(k,l,o)=>Object.assign({tipo:"rehacer_rutina",rutina:k,minutos:null,aparatos:null,lista:l,nuevos:[],primero:null,a_proposito:false},o||{}),
    CUERPO=()=>todos(ej("caminadora",{segundos:180}),"elevaciones_laterales",ej("curl_predicador",{series:2}),"hack_squat","press_banca_db",ej("remo_maquina",{series:3}),"curl_femoral_sentado");
  /* lo pide, y dice lo que se le devolvio al modelo: "" si salio la tarjeta */
  async function prueba(app,c,t){const f=app.w.__iaFalsa,antes=rp(),n=app.$$("#entLog .entcard").length;f.cola.length=0;await di(app,t||"hazlo",propon(c),dice("No se puede."));
    expect(cambio(antes)).toEqual([]);return app.$$("#entLog .entcard").length>n?"":vuelve(f);}

  escenario("Crear · un ejercicio (HU-90)",Fixtures.largo(F.dueno),()=>{
    test("de la biblioteca: la tarjeta dice dónde va y por qué, al proponer no se escribe nada, y al aplicar entra entero en su sitio y se deshace",async app=>{
      const f=await listo(app),antes=rp(),n=lista(app,"gym_tiron").length,M=app.w.estMinutes("gym_tiron",null);
      await di(app,"agrega face pull a la rutina de espalda",propon(uno("Face pull",{biblioteca:"face-pull",rutina:"gym_tiron"})));
      expect(f.ll.length).toBe(1);const t=tarjeta(app);expect(cambio(antes)).toEqual([]);expect(enMemoria(app)).toBe(0);
      expect(t).toContain("después de Contractora inversa");expect(t).toContain("Va junto a Contractora inversa");expect(t).toContain("Hombro posterior");expect(t).toMatch(new RegExp(M+" min .*"+(M+4)+" min"));expect(t).toContain("Pon la cuerda en la polea");
      expect(!!app.$("#entLog .crfig svg, #entLog .crfig .fighueco")).toBe(true);
      await aplica(app);const id=propios(app)[0],c=app.leer("rp_custom")[id],l=lista(app,"gym_tiron");
      expect([propios(app).length,c.fig,c.zona,c.eq,c.pat,c.steps.length,c.de,c.load]).toEqual([1,"face-pull","delt_posterior","polea","aisla_hombro",3,"gym_tiron",true]);
      expect(l.length).toBe(n+1);expect(l[l.indexOf(id)-1]).toBe("pec_deck_inverso");expect(app.w.estMinutes("gym_tiron",null)).toBe(M+4);
      toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);expect(app.ev("!!EX['"+id+"']")).toBe(false);});

    test("lo que ya está en la app o en la biblioteca no se duplica, aunque lo describa como nuevo",async app=>{
      const f=await listo(app);
      /* con otro nombre, pero es el de la app: ese, sin crear nada */
      await di(app,"agrega aperturas en máquina a empuje",propon(uno("Pec deck",{rutina:"gym_empuje",musculo:"pecho",funcion:"aisla_pecho",aparato:"maquina",medida:"reps",lleva_peso:true,pasos:["Siéntate.","Junta los brazos."]})));
      expect(tarjeta(app)).toContain("Ya lo tenías en la app");await aplica(app);expect(propios(app)).toEqual([]);expect(lista(app,"gym_empuje").indexOf("pec_deck")>0).toBe(true);
      /* descrito entero, pero es de la biblioteca: sale con su dibujo y sus pasos */
      await di(app,"y dominadas en la de espalda",propon(uno("Dominada",{rutina:"gym_tiron",musculo:"espalda",funcion:"traccion_v",aparato:"pullbar",medida:"reps",lleva_peso:false,pasos:["Sube.","Baja."]})));
      await aplica(app);expect(app.leer("rp_custom")[propios(app)[0]].fig).toBe("pull-up");
      /* la segunda vez ya es suya */
      expect(await prueba(app,uno("Dominadas",{biblioteca:"pull-up",rutina:"gym_tiron"}))).toContain("ya está en Tirón");expect(await prueba(app,uno("Dominadas"))).toContain("no hace falta crearlo");});

    test("los otros nombres de la búlgara son la búlgara, con su animación, y no uno nuevo sin dibujo (HU-139)",async app=>{
      await listo(app);for(const n of ["Zancada búlgara","Desplante búlgaro","Sentadilla dividida búlgara"]){
        await di(app,"crea "+n,propon(uno(n,{rutina:"gym_pierna",musculo:"cuadriceps",ayudan:["gluteo"],funcion:"zancada",aparato:"mancuerna",medida:"reps",lleva_peso:true,pasos:["Un pie atrás, en el banco.","Baja y sube."]})));
        expect([n,tarjeta(app).indexOf("Agregar Sentadilla búlgara")>=0,/Sin dibujo/.test(tarjeta(app))]).toEqual([n,true,false]);}});
    test("uno que no existe de verdad: entra con todo, sin dibujo y sin kilos; la app decide con qué peso empieza",async app=>{
      await listo(app,F.dueno,d=>{delete d.rp_prefs;});const gym=()=>uno(RARO.nombre,Object.assign({},RARO,{rutina:"gym_pierna",series:3,reps:9,descanso_s:100}));
      await di(app,"créame algo para la espalda",propon(gym()),dice("x"));expect(tarjeta(app)).toBe("");   /* espalda con mancuernas en el gimnasio: la app no la pone sola */
      await di(app,"créame un remo de foca",propon(gym()));expect(tarjeta(app)).toMatch(/Remo de foca en caja: en gimnasio la app no lo propone/);toca(app,"Ahora no");   /* HU-111: por su nombre, si */
      await di(app,"créame un remo de foca",propon(uno(RARO.nombre,Object.assign({},RARO,{rutina:"salud_fuerza_a",series:3,reps:9,descanso_s:100}))));
      expect(tarjeta(app)).toContain("3 × 9, descansa 1:40 min");expect(tarjeta(app)).toContain("Sin dibujo todavía");expect(tarjeta(app)).not.toMatch(/kg/);
      await aplica(app);const id=propios(app)[0],c=app.leer("rp_custom")[id];expect([c.name,c.type,c.sets,c.reps,c.rest,c.load,c.fig,c.startKg,c.de]).toEqual([RARO.nombre,"reps",3,9,100,true,undefined,undefined,"salud_fuerza_a"]);
      expect(c.zonasS).toEqual(["biceps","delt_posterior"]);expect(lista(app,"salud_fuerza_a").indexOf(id)>0).toBe(true);/* lo demas ya es suyo; las repeticiones dichas se guardan en la rutina, que son las que se piden (HU-112), y no salen como «ajustado» */
      expect(app.leer("rp_doses").salud_fuerza_a[id]).toEqual({reps:9});expect(app.w.dose("salud_fuerza_a",id).custom).toBe(false);
      expect(app.w.arranquePropio(id,"salud_fuerza_a")<10).toBe(true);});

    test("a medio describir, con claves inventadas, con kilos o lesiones, o que no cuadra: vuelve al modelo con lo que falta",async app=>{
      await listo(app);const mal=async(o,re,n)=>{const r=await prueba(app,uno("",Object.assign({},RARO,{rutina:"gym_empuje",aparato:"polea"},o,n==null?{}:{nombre:n})));expect([JSON.stringify(o),re.test(r),r]).toEqual([JSON.stringify(o),true,r]);};
      await mal({musculo:null,pasos:["Uno solo."],medida:"kilos"},/falta el músculo principal, cómo se mide, de 2 a 6 pasos/);await mal({biblioteca:"remo-de-foca-supremo"},/no está en la biblioteca/);
      await mal({pasos:["Toma 20 kg.","Sube."]},/sin kilos/);await mal({pasos:["Pon un disco de 20 por lado.","Sube."]},/sin kilos/);await mal({},/sin kilos/,"Remo de foca a 30 kilos");await mal({pasos:["Bueno para la hernia.","Sube."]},/ni lesiones/);
      await mal({funcion:"aisla_biceps"},/el músculo principal es biceps/);await mal({series:12},/de 1 a 6 series/);await mal({segundos:30},/va por repeticiones/);await mal({rutina:"gym_brazos"},/esa rutina no existe/);await mal({aparato:"cohete"},/un aparato que exista/);
      await mal({},/falta el nombre/,"");await mal({rutina:null,como:"alternativa",con:"remo_maquina"},/en qué rutina/);await mal({como:"alternativa",con:"hack_squat"},/no está en esa rutina/);
      await mal({como:"reemplazo",con:"press_banca_db"},/no hace lo mismo que Press de pecho/);});

    test("se turna con otro, o lo reemplaza y el de antes queda para elegir",async app=>{
      await listo(app);const antes=rp(),n=lista(app,"gym_tiron").length;
      await di(app,"me gustan más las dominadas que el jalón",propon(uno("Dominadas",{biblioteca:"pull-up",rutina:"gym_tiron",como:"reemplazo",con:"jalon_pecho"})));
      expect(tarjeta(app)).toMatch(/Jalón al pecho .*Dominadas/);await aplica(app);const id=propios(app)[0];
      expect([lista(app,"gym_tiron").length,lista(app,"gym_tiron").indexOf("jalon_pecho"),app.w.candidatosCambio("gym_tiron","jalon_pecho").length>0]).toEqual([n,-1,true]);expect(app.leer("rp_swaps").gym_tiron.jalon_pecho).toBe(id);toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);
      await di(app,"el jalón siempre está ocupado",propon(uno("Dominadas",{biblioteca:"pull-up",rutina:"gym_tiron",como:"alternativa",con:"jalon_pecho"})));
      expect(tarjeta(app)).toContain("se turna con Jalón al pecho");await aplica(app);expect(lista(app,"gym_tiron").length).toBe(n);expect(app.w.altDe("gym_tiron","jalon_pecho")[0]).toBe(propios(app)[0]);toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);});

    /* HU-99: decia «pide el mismo aparato: si está ocupado, no resuelve» de la dominada asistida por el jalon */
    test("dos máquinas distintas se turnan sin aviso; dos cosas en la misma estación, avisan",async app=>{
      await listo(app);const turna=async(n,b,con,k)=>{await di(app,"que "+con+" se turne con "+n,propon(uno(n,{biblioteca:b,rutina:k||"gym_tiron",como:"alternativa",con:con})));return /pide el mismo aparato/.test(tarjeta(app));};
      expect(await turna("Dominadas asistidas","assisted-pull-up","jalon_pecho")).toBe(false);expect(tarjeta(app)).toContain("se turna con Jalón al pecho");
      expect(await turna("Jalón cerrado","close-grip-lat-pulldown","jalon_pecho")).toBe(true);expect(tarjeta(app)).toContain("pide el mismo aparato que Jalón al pecho: si está ocupado, no resuelve.");
      expect(await turna("Press inclinado con mancuernas","incline-dumbbell-press","press_banca_db","gym_empuje")).toBe(true);
      const cr=app.ev("crMismo"),EX=app.ev("EX"),nuevo=s=>{const x=app.w.creaEjercicio({fig:s,de:"gym_empuje"});app.w.mergeCustom();return typeof x==="string"?x:x.id;},id=x=>EX[x]?x:nuevo(x),av=l=>l.map(([a,b])=>[a,b,!!cr(id(a),id(b))]).filter(x=>x[2]).map(x=>x[0]+" y "+x[1]),
        otras=[["prensa_inclinada","hack_squat"],["remo_maquina","jalon_pecho"],["curl_femoral","curl_femoral_sentado"],["caminadora","cycling"],["remo_polea","pullover_polea"],["bench-press","squat"],["curl_barra","curl_predicador"],["fondos_paralelas","pull-up"],["press_banca_db","bench-press"],["press_banca_db","elevaciones_laterales"],
          ["hiperextension_banco","fondos_banco"],["sentadilla_smith","squat"],["flexiones","press_banca_db"]],
        misma=[["extension_triceps_polea","pullover_polea"],["cruce_poleas","face-pull"],["press_banca_db","aperturas_db"],["prensa_inclinada","leg-press-calf-raise"],["sentadilla_smith","smith-machine-split-squat"],["caminadora","running"],["pec_deck","pec_deck_inverso"],["pull-up","colgado_escapular"],["fondos_paralelas","chest-dip"],["squat","overhead-press"]];
      expect(av(otras)).toEqual([]);expect(av(misma)).toHaveLength(misma.length);
      /* las que pone sola la app al armar una rutina: otra estación, y las que no se sabe, no */
      expect(app.ev("crOtras")("gym_tiron","jalon_pecho",()=>false)[0]).toBe(Object.keys(app.leer("rp_custom")).find(x=>EX[x].fig==="pull-up"));app.reiniciarMemoria();});

    /* a quien le toca el destello, y los fotogramas que tarda en llegar, con el reloj de verdad */
    const cuadros=app=>Pruebas.tiempoReal(async()=>{for(let i=0;i<4;i++)await new Promise(ok=>app.w.requestAnimationFrame(ok));});
    const destellos=(app,v)=>{const l=[];new app.w.MutationObserver(m=>m.forEach(x=>{if(x.target.classList.contains("justdone"))l.push(x.target.dataset.ex);})).observe(app.$("#"+v),{subtree:true,attributes:true,attributeFilter:["class"]});return l;};
    /* «Ver la rutina» dejaba arriba del todo, y el recien agregado cuatro pantallas mas abajo */
    test.pintado("«Ver la rutina» baja hasta el ejercicio que se agregó, por encima del botón, y lo resalta; el que ya existía y la alternativa, igual",async app=>{
      const ve=async(k,id)=>{const l=destellos(app,"routine");toca(app,"Ver la rutina");await app.hasta(()=>app.activa()==="routine",3000,"la rutina");const f=()=>app.$('#routine .ex[data-ex="'+id+'"]');
        await cuadros(app);const q=f().getBoundingClientRect(),c=app.$("#routCta").getBoundingClientRect();
        expect([app.ev("curRoutine"),q.top>=0&&q.bottom<=c.top+1,[...new Set(l)]]).toEqual([k,true,Pruebas.reducido?[]:[id]]);};
      await listo(app);await di(app,"agrega face pull a la de espalda",propon(uno("Face pull",{biblioteca:"face-pull",rutina:"gym_tiron"})));await aplica(app);await ve("gym_tiron",propios(app)[0]);
      await listo(app);await di(app,"agrega pec deck a empuje",propon(uno("Pec deck",{rutina:"gym_empuje"})));await aplica(app);expect(propios(app)).toEqual([]);await ve("gym_empuje","pec_deck");
      await listo(app);await di(app,"que el jalón se turne",propon(uno("Dominadas",{biblioteca:"pull-up",rutina:"gym_tiron",como:"alternativa",con:"jalon_pecho"})));await aplica(app);await ve("gym_tiron","jalon_pecho");
      /* una rutina entera se ve desde arriba, como siempre */
      await listo(app);await di(app,"rutina",propon(rutina("Completa",CUERPO())));await aplica(app);const l=destellos(app,"routine");toca(app,"Ver la rutina");await app.hasta(()=>app.activa()==="routine",3000,"la rutina");await cuadros(app);
      expect([app.w.scrollY,l]).toEqual([0,[]]);});

    test("dos a la vez en la misma rutina, y quitar uno de la tarjeta deja el otro",async app=>{
      await listo(app);await di(app,"agrega face pull y dominadas",propon(uno("Face pull",{biblioteca:"face-pull",rutina:"gym_tiron"}),uno("Dominadas",{biblioteca:"pull-up",rutina:"gym_tiron"})));
      expect(ultima(app).c.length).toBe(2);suelta(app);app.$("#entLog .entcam .del").click();await aplica(app);expect(propios(app).map(i=>app.leer("rp_custom")[i].fig)).toEqual(["pull-up"]);});

    test("con un dolor dicho, no crea nada para esa zona ni arma una rutina: recomienda consultar",async app=>{
      await listo(app);await prueba(app,{tipo:"ajuste",cual:"tema",valor:"claro"},"me duele el hombro");
      expect(await prueba(app,uno("Face pull",{biblioteca:"face-pull",rutina:"gym_tiron"}))).toContain("recomienda consultar");
      expect(await prueba(app,rutina("Torso",CUERPO()))).toContain("recomienda consultar");});
  });

  escenario("Crear · la dosis no cambia según la puerta (HU-123)",F.dueno,()=>{
    /* nombre: musculo, aparato, funcion, medida, si lleva kilos. Ninguno esta en la app ni en la biblioteca */
    const L={"Remo Kroc":["espalda","mancuerna","traccion_h","reps",true],"Press inclinado hammer":["pecho","maquina","empuje_h","reps",true],"Sentadilla péndulo":["cuadriceps","maquina","rodilla","reps",true],"Curl en máquina":["biceps","maquina","aisla_biceps","reps",true],
        "Press de hombro con banda":["delt_anterior","banda","empuje_v","reps",false],"Zancada con banda":["cuadriceps","banda","zancada","reps",false],"Plancha con rodillas apoyadas":["core",null,"core","tiempo",false]},
      SITIOS={gimnasio:"gym_tiron",casa:"salud_fuerza_a"},
      /* a mano: lo que trae puesto el formulario con solo el nombre */
      mano=async(app,k,n)=>{app.w.openCustomForm(k);await app.w.bibCarga();await null;const e=app.$("#cx_name");e.value=n;e.dispatchEvent(new app.w.Event("input",{bubbles:true}));if(n==="Remo Kroc"){const q=app.$("#cx_eq");q.value="mancuerna";q.dispatchEvent(new app.w.Event("change",{bubbles:true}));}
        const v=i=>+app.$("#"+i).value;return [v("cx_sets"),v("cx_amt"),v("cx_rest")];},
      /* el entrenador, sin decir series, repeticiones ni descanso: lo que quedaria guardado */
      suya=async(app,k,n)=>{const [m,q,p,u,kg]=L[n];await di(app,"agrega "+n,propon(uno(n,{musculo:m,aparato:q,funcion:p,medida:u,lleva_peso:kg,pasos:["Colócate firme.","Hazlo despacio."],rutina:k})));conTarjeta(app);
        const t=/Se hace ?(\d+) × (\d+)(?: ?(s|seg)\b)?[^,]*, descansa (?:(\d+)(?::(\d+))? min|(\d+) s)/.exec(tarjeta(app));if(!t)throw new Error(n+": "+tarjeta(app));toca(app,"Ahora no");return [+t[1],+t[2],t[4]?t[4]*60+(+t[5]||0):+t[6]];},
      todas=async(app,goal,f)=>{const r={};for(const s in SITIOS)for(const n in L)r[goal+" · "+s+" · "+n]=(await f(app,SITIOS[s],n)).join(" · ");return r;};
    for(const goal of ["masa","salud"])test("con objetivo de "+(goal==="masa"?"ganar músculo":"salud")+", lo que crea el entrenador sin fijar la dosis sale con la misma que a mano, en gimnasio y en casa",async app=>{
      await listo(app,F.dueno,d=>{d.rp_prefs=Object.assign({},d.rp_prefs,{goal:goal});d.rp_pain={};});const e=await todas(app,goal,suya);
      app.w.history.back();await app.hasta(()=>!app.$("#entov").classList.contains("show"),3000,"cerrar");suelta(app);
      const m=await todas(app,goal,mano);expect(e).toEqual(m);
      /* series · repeticiones · descanso */
      const D=goal==="masa"?{gimnasio:["3 · 10 · 120","3 · 12 · 60"],casa:["3 · 12 · 90","3 · 12 · 60"]}:{gimnasio:["2 · 12 · 75","2 · 12 · 60"],casa:["2 · 12 · 45","2 · 12 · 45"]};
      for(const s in D)expect([s,m[goal+" · "+s+" · Remo Kroc"],m[goal+" · "+s+" · Curl en máquina"]]).toEqual([s,...D[s]]);app.reiniciarMemoria();});

    test("lo que se dice manda, y lo que ya estaba creado no cambia de dosis",async app=>{
      await listo(app,F.dueno,d=>{d.rp_pain={};});const antes=JSON.stringify(app.leer("rp_custom")),[m,q,p,u,kg]=L["Remo Kroc"];
      await di(app,"agrega remo kroc, 4 de 8",propon(uno("Remo Kroc",{musculo:m,aparato:q,funcion:p,medida:u,lleva_peso:kg,pasos:["Colócate firme.","Hazlo despacio."],rutina:"gym_tiron",series:4,reps:8})));
      expect(tarjeta(app)).toContain("4 × 8, descansa 2 min");await aplica(app);const id=propios(app)[0],c=app.leer("rp_custom");expect([c[id].sets,c[id].reps,c[id].rest]).toEqual([4,8,120]);
      const o=JSON.parse(antes);for(const i in o)expect(c[i]).toEqual(o[i]);
      /* dentro de una rutina nueva de casa, la de casa */
      await di(app,"una de casa",propon(rutina("Patio",todos("marcha_sitio","sentadilla_silla","flexiones_pared","Remo Meadows del patio"),{grupo:"Casa",minutos:null,nuevos:[Object.assign({},DEF,{nombre:"Remo Meadows del patio",musculo:m,aparato:q,funcion:p,medida:u,lleva_peso:kg,pasos:["Colócate firme.","Hazlo despacio."]})]})));
      expect(tarjeta(app)).toMatch(/Remo Meadows del patio ?3 × 12/);});
  });

  escenario("Crear · una rutina (HU-90)",F.dueno,()=>{
    test("la alternativa que pone la app no carga lo anotado con molestia, aunque sea una vez (HU-117)",async app=>{
      const alt=async()=>{await di(app,"rutina",propon(rutina("Con remo",CUERPO(),{minutos:null,a_proposito:true})));await aplica(app);const k=nueva(app)[0];return app.ev("misAlt('"+k+"',puestosFijos('"+k+"').find(x=>x.id==='remo_maquina').o)");};
      await listo(app);expect((await alt()).indexOf("remo_polea")>=0).toBe(true);
      await listo(app,null,d=>{d.rp_pain={remo_polea:[F.fecha(2)]};});expect((await alt()).indexOf("remo_polea")).toBe(-1);});

    test("el orden, los minutos y las alternativas los pone la app; lo que dice la tarjeta es lo que queda, y se deshace entero",async app=>{
      await listo(app);const antes=rp(),R=app.ev("JSON.stringify(Object.keys(ROUTINES).map(k=>[k,ROUTINES[k].list]))");
      await di(app,"ármame un cuerpo completo de una hora para los sábados",propon(rutina("Cuerpo completo",CUERPO(),{dias:["sábado"],a_proposito:true})));
      expect(cambio(antes)).toEqual([]);expect(app.ev("JSON.stringify(Object.keys(ROUTINES).map(k=>[k,ROUTINES[k].list]))")).toBe(R);
      const t=tarjeta(app),M=+/, (\d+) min/.exec(t)[1],filas=app.$$("#entLog .entcam>.crej li").map(x=>llano(x.textContent));expect(t).toMatch(/Sábado ?Descanso Cuerpo completo/);
      await aplica(app);const [k]=nueva(app),l=lista(app,k);expect(nueva(app).length).toBe(1);
      expect(l[0]).toBe("caminadora");expect(l.indexOf("elevaciones_laterales")>Math.max(...["hack_squat","press_banca_db","remo_maquina"].map(x=>l.indexOf(x)))).toBe(true);
      expect(app.w.estMinutes(k,null)).toBe(M);expect(filas.length).toBe(l.length);l.slice(1).forEach((id,i)=>{expect(filas[i+1]).toContain(app.ev("sinParentesis('"+id+"')"));expect(filas[i+1]).toContain(app.w.dose(k,id,true).sets+" × "+app.w.dose(k,id,true).reps);});
      expect(app.leer("rp_plan")[5]).toBe(k);expect(app.w.dose(k,"caminadora",true).holdSec).toBe(180);expect(app.w.dose("gym_empuje","caminadora",true).holdSec).toBe(300);
      ["hack_squat","remo_maquina","curl_femoral_sentado"].forEach(id=>{const a=app.w.misAlt(k,id);expect([id,a.length<=2,a.every(x=>x!==id&&!app.w.mismaEstacion(id,x)&&app.w.otraEstacion(x,id)&&app.w.mismaFuncion(id,x,true)&&!app.w.vetoGym(k,x))]).toEqual([id,true,true]);});expect(["hack_squat","remo_maquina","curl_femoral_sentado"].map(id=>app.w.misAlt(k,id))).toEqual([["prensa_inclinada","sentadilla_smith"],["u_l8k2x1","remo_polea"],["curl_femoral"]]);
      expect(JSON.stringify(app.leer("rp_rutinas"))).not.toMatch(/kg/i);
      toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);expect(app.ev("JSON.stringify(Object.keys(ROUTINES).map(k=>[k,ROUTINES[k].list]))")).toBe(R);});

    test("lo que trae una rutina recién creada no sale como «ajustado»; en una de la app que cambió la persona, sí",async app=>{
      await listo(app);await di(app,"ármame un cuerpo completo",propon(rutina("Cuerpo completo",CUERPO())));await aplica(app);const [k]=nueva(app);
      expect(Object.keys(app.leer("rp_doses")[k]).length).toBeGreaterThan(1);toca(app,"Ver la rutina");await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.$$("#routine .ex .chip.tiny").map(x=>llano(x.textContent))).toEqual([]);
      app.w.jset("rp_doses",Object.assign(app.leer("rp_doses"),{gym_empuje:{press_banca_db:{sets:5}}}));app.w.openRoutine("gym_empuje");
      expect(app.$$("#routine .ex .chip.tiny").map(x=>[x.closest(".ex").dataset.ex,llano(x.textContent)])).toEqual([["press_banca_db","ajustado"]]);});

    test("con ejercicios de la biblioteca, uno descrito y otro de la app; los que crea arrancan en esa rutina, y la tarjeta ofrece verla",async app=>{
      await listo(app);await di(app,"torso",propon(rutina("Torso raro",todos("caminadora","press_banca_db",ej("pull-up",{series:4,reps:6}),ej("Empuje de foca",{series:2,reps:14}),"elevaciones_laterales"),
        {minutos:null,nuevos:[Object.assign({},RARO,{nombre:"Empuje de foca",musculo:"pecho",ayudan:["triceps"],aparato:"polea",funcion:"aisla_pecho"})]})));
      await aplica(app);const [k]=nueva(app),C=app.leer("rp_custom"),ids=propios(app);expect(ids.map(i=>[C[i].name,C[i].sets,C[i].reps,C[i].de])).toEqual([["Dominadas",4,6,k],["Empuje de foca",2,14,k]]);
      expect(ids.every(i=>lista(app,k).indexOf(i)>0)).toBe(true);expect(app.leer("rp_doses")[k]).toEqual({[ids[0]]:{reps:6},[ids[1]]:{reps:14}});
      toca(app,"Ver la rutina");await app.hasta(()=>app.activa()==="routine",3000,"la rutina");expect(app.ev("curRoutine")).toBe(k);expect(app.texto("#routine")).toContain("Empuje de foca");});

    test("si pide empezar por uno, va el primero tras el calentamiento, también al rehacer",async app=>{
      await listo(app);await di(app,"empieza por los hombros",propon(rutina("Hombros antes",CUERPO(),{primero:"elevaciones_laterales"})));await aplica(app);expect(lista(app,nueva(app)[0]).slice(0,2)).toEqual(["caminadora","elevaciones_laterales"]);
      const l=lista(app,"gym_empuje"),w=app.w.puestosFijos("gym_empuje").filter(x=>x.w).length;await di(app,"en empuje, primero el hombro",propon(rehace("gym_empuje",todos(...l),{primero:"press_hombro_db"})));await aplica(app);
      const q=lista(app,"gym_empuje");expect(q[w]).toBe("press_hombro_db");expect(q.filter(x=>x!=="press_hombro_db")).toEqual(l.filter(x=>x!=="press_hombro_db"));});

    test("el motivo de la rutina va el primero, y al entrenador se le dice así",async app=>{
      const f=await listo(app,F.madre),SS="sentadilla_silla";await di(app,"una rutina en casa, que me cuesta levantarme de la silla",
        propon(rutina("Levantarme mejor",todos("marcha_sitio","peso_muerto_rumano_db","puente_gluteo_banda","remo_banda","flexiones_pared",SS),{grupo:"Casa",minutos:null,primero:SS,a_proposito:true})));
      expect(tarjeta(app)).toMatch(/Marcha en el sitio.*Sentarse y levantarse.*Peso muerto/);await aplica(app);expect(lista(app,nueva(app)[0]).slice(0,3)).toEqual(["marcha_sitio",SS,"peso_muerto_rumano_db"]);
      const b=f.ll[0],regla=b.system.map(x=>x.text).join("\n").split("\n").find(l=>l.indexOf("«primero»")>=0),d=b.tools.map(t=>JSON.stringify(t)).join("").match(/"primero":\{[^}]*"description":"([^"]*)"/)[1];
      expect(regla).not.toMatch(/No des «primero» salvo/);[regla,d].forEach(t=>{expect(t).toMatch(/pidió/);expect(t).toMatch(/motivo/);});});

    test("respuestas malas: ids inventados, de más de tres horas, excluidos, repetidos y dosis imposibles vuelven con todo lo que falla, y nada se enseña",async app=>{
      await listo(app,F.dueno,d=>{d.rp_excluidos={fondos_paralelas:{date:F.fecha(3),motivo:"gusto"}};});
      const mal=async(c,...re)=>{const r=await prueba(app,c);re.forEach(x=>expect([x.test(r),r]).toEqual([true,r]));};
      await mal(rutina("X",todos("press_banca_db","press_de_pecho_magico","fondos_paralelas","press_banca_db",ej("remo_maquina",{series:14}),ej("curl_barra",{reps:0}))),/magico/,/no existe/);
      await mal(rutina("X",todos("press_banca_db","fondos_paralelas","press_banca_db",ej("remo_maquina",{series:14}),ej("curl_barra",{reps:0}),"constructor")),/constructor/);
      await mal(rutina("X",todos("press_banca_db","fondos_paralelas","press_banca_db",ej("remo_maquina",{series:14}),ej("curl_barra",{reps:0}))),/Fondos en paralelas está entre los que no hace/,/Press de pecho con mancuernas está dos veces/,/de 1 a 6 series/,/de 1 a 60 repeticiones/);
      await mal(rutina("X",CUERPO(),{minutos:180}),/de 5 a 120 minutos/);
      const LARGA=app.ev("Object.keys(EX).filter(i=>EX[i].tag==='carga'&&ZONAS[i].eq==='maquina')").map(i=>ej(i,{series:6,descanso_s:180}));
      await mal(rutina("X",LARGA,{minutos:null}),/dura \d{3} min/,/no pasa de 90/);await mal(rutina("X",LARGA,{minutos:45}),/pidió 45/,/Lo que más ocupa/);
      await mal(rutina("X",todos("press_banca_db"),{minutos:60}),/se queda en \d+ min de los 60/);
      await mal(rutina("Empuje",CUERPO()),/Ya tienes una rutina que se llama Empuje/);await mal(rutina("",CUERPO()),/Ponle un nombre/);await mal(rutina("X",[]),/falta la lista/);await mal(rutina("X",todos("caminadora"),{minutos:null}),/no sea de calentamiento/);
      await mal(rutina("X",CUERPO(),{primero:"pec_deck"}),/primero/);await mal(rutina("X",CUERPO(),{dias:["lunez"]}),/dias: lunes/);await mal(rutina("X",todos("remo_db"),{minutos:null}),/la app no pone/);
      await mal(rutina("X",todos("caminadora",ej("press_banca_db",{alternativas:["hack_squat"]})),{minutos:null}),/Sentadilla en máquina inclinada.* no hace lo mismo que Press de pecho/,/Valen: /);
      expect(nueva(app)).toEqual([]);expect(app.$$("#entLog .entcard").length).toBe(0);});

    test("lo que no tiene forma tampoco rompe nada: listas que no lo son, nulos y JSON a medias",async app=>{
      const f=await listo(app),antes=rp();
      for(const c of [rutina("X","press"),rutina("X",null),rutina("X",[null,5,"x"]),rutina("X",CUERPO(),{nuevos:"no",aparatos:"todos"}),rutina(null,CUERPO()),{tipo:"crear_rutina"},{tipo:"crear_semana"},{tipo:"crear_semana",rutinas:[null],reparto:7},{tipo:"rehacer_rutina",rutina:{}},{tipo:"crear_ejercicio",nombre:{a:1},rutina:"gym_empuje"},{tipo:"crear_ejercicio"},rutina("X",CUERPO(),{lista:[ej({})]})]){
        const n=app.$$("#entLog .entcard").length;f.cola.length=0;await di(app,"x",propon(c),dice("No."));const s=app.$$("#entLog .entcard").length>n;
        if(!s)expect([JSON.stringify(c).slice(0,60),/Falla:/.test(vuelve(f))]).toEqual([JSON.stringify(c).slice(0,60),true]);expect(cambio(antes)).toEqual([]);}
      /* cortada a mitad: no se ejecuta lo que se alcanzo a leer */
      f.cola.length=0;const n=app.$$("#entLog .entcard").length;await di(app,"la semana",Object.assign(propon(rutina("Media",CUERPO().slice(0,3),{minutos:null})),{stop_reason:"max_tokens"}));
      expect(app.$$("#entLog .entcard").length).toBe(n);expect(app.texto("#entLog")).toContain("quedó a medias");expect(app.$("#entTxt").value).toBe("la semana");expect(cambio(antes)).toEqual([]);});

    test("a la tercera que no vale se queda sin herramientas y lo explica: no insiste sin fin",async app=>{
      const f=await listo(app),m=()=>propon(rutina("X",todos("no_existe")));await di(app,"rutina",m(),m(),m(),dice("No encontré con qué armarla."));
      expect(f.ll.length).toBe(4);expect(f.ll[3].tool_choice).toEqual({type:"none"});expect(app.$$("#entLog .entcard").length).toBe(0);expect(app.texto("#entLog")).toContain("No encontré con qué armarla.");});

    test("lo dudoso se le pregunta al modelo, y si la persona lo quiere así sale en la tarjeta",async app=>{
      await listo(app,F.dueno,d=>{delete d.rp_plan;});const l=todos("press_banca_db","fondos_paralelas","flexiones",ej("cruce_poleas",{series:4}),"press_hombro_db"),r=await prueba(app,rutina("Pecho",l,{minutos:null}));
      expect(r).toContain("ojo: no trae calentamiento");expect(r).toContain("series de pecho en un día");expect(r).toContain("3 hacen lo mismo");expect(r).toContain("a_proposito");
      expect(await prueba(app,rutina("Pecho",l,{minutos:null,a_proposito:true}))).toBe("");expect(tarjeta(app)).toContain("Ojo: no trae calentamiento.");
      /* un fallo de verdad no se salta con eso */
      expect(await prueba(app,rutina("Pecho",l,{minutos:20,a_proposito:true}))).toContain("pidió 20");});

    test("el material: solo con lo que tiene, o con lo que dice que hay para esta; y con lo de hoy, queda como la de hoy",async app=>{
      await listo(app,F.dueno,d=>{d.rp_prefs=Object.assign({},d.rp_prefs,{equipo:["banda","silla","wall"],material:"casa"});});
      expect(await prueba(app,rutina("Casa",todos("marcha_sitio","sentadilla_goblet","remo_banda"),{grupo:"Casa",minutos:null}))).toContain("no tiene el aparato que pide Sentadilla copa (goblet)");
      const H=todos("sentadilla_aire","sentadilla_goblet","press_banca_db","remo_db","peso_muerto_rumano_db","elevaciones_laterales"),o={grupo:null,minutos:30,aparatos:["mancuerna"],hoy:true};
      /* con menos de los que hacen falta, no; con mancuernas y banco, si */
      expect(await prueba(app,rutina("Hotel",H.concat(ej("prensa_inclinada")),o))).toContain("Prensa inclinada");
      expect(await prueba(app,rutina("Hotel",H,o),"estoy en un hotel con mancuernas")).toBe("");await aplica(app);const [k]=nueva(app);expect([app.ev("ROUTINES['"+k+"'].group"),app.w.rutinaTarjeta(),app.w.seVe(k)]).toEqual(["Casa",k,true]);
      expect(await prueba(app,rutina("Sin nada",todos("sentadilla_aire","flexiones","glute_bridge","remo_banda"),{grupo:"Casa",minutos:null,aparatos:[]}))).toContain("Remo con banda");});

    test("un grupo que no salía en Inicio vuelve a salir, y lo dice; al deshacer, se vuelve a ocultar",async app=>{
      await listo(app,F.dueno,d=>{d.rp_prefs=Object.assign({},d.rp_prefs,{grupos:["Gimnasio"]});});const antes=rp();
      await di(app,"una corta para casa",propon(rutina("Casa corta",todos("marcha_sitio","sentadilla_silla","remo_banda","flexiones_pared","elevacion_talones_pie","equilibrio_unipodal"),{grupo:"Casa",minutos:20})));
      expect(tarjeta(app)).toContain("vuelve a salir el grupo Casa");await aplica(app);expect(app.w.seVe(nueva(app)[0])).toBe(true);toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);});

    test("dos toques en «Aplicar» crean una sola; sin espacio no queda nada a medias, y al hacer sitio se puede",async app=>{
      await listo(app);const antes=rp();await di(app,"rutina",propon(rutina("Completa",CUERPO().concat(ej("pull-up")))));
      const P=app.w.Storage.prototype,o=P.setItem;P.setItem=function(k,v){if(k==="rp_rutinas")throw new app.w.DOMException("sin espacio","QuotaExceededError");return o.call(this,k,v);};
      try{await aplica(app);}finally{P.setItem=o;}
      expect(cambio(antes)).toEqual([]);expect(propios(app)).toEqual([]);expect(app.texto("#entLog .entcard [role=alert]")).toMatch(/No cupo/);expect(enMemoria(app)).toBe(0);
      suelta(app);const b=boton(app,"Aplicar");b.click();b.click();await app.espera(60);expect(nueva(app).length).toBe(1);expect(propios(app).length).toBe(1);expect(app.leer("ia_cambios").length).toBe(1);});

    test("deshacer una que ya se usó: deja de salir, y el calendario y las series conservan su nombre; a medias, espera",async app=>{
      await listo(app);await di(app,"rutina",propon(rutina("Completa",CUERPO().filter(x=>x.ejercicio!=="remo_maquina").concat(ej("pull-up",{series:3})),{dias:["domingo"],a_proposito:true})));await aplica(app);
      const [k]=nueva(app),[id]=propios(app),h=app.leer("rp_history"),f=new Date(),L=app.leer("rp_logs");f.setDate(f.getDate()-1);
      /* a medias hoy: no se pierde lo hecho */
      amedias(app,k,{hack_squat:[{w:40,reps:8}]});let antes=rp();toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);expect(tarjeta(app)).toContain("Después cambió el entreno de hoy");
      app.w.localStorage.removeItem("rp_session");h.unshift({date:F.fecha(1).split("-").reverse().join("/"),iso:f.toISOString(),key:k,name:"Completa",sets:3,ids:["hack_squat",id]});app.w.jset("rp_history",h);L[id]=[{date:F.fecha(1),sets:[{reps:5}]}];app.w.jset("rp_logs",L);
      app.$("#entMas").click();toca(app,"Deshacer");expect(nueva(app)).toEqual([]);expect(app.ev("ROUTINES['"+k+"'].name")).toBe("Completa");expect(app.ev("Object.keys(ROUTINES)").indexOf(k)).toBe(-1);
      expect(app.ev("[EX['"+id+"'].name,EX['"+id+"'].del]")).toEqual(["Dominadas",true]);expect(app.leer("rp_plan")[6]).not.toBe(k);});

    test("con la rutina abierta debajo, al deshacerla se vuelve a Inicio y no a una pantalla que ya no existe",async app=>{
      await listo(app);await di(app,"rutina",propon(rutina("Completa",CUERPO())));await aplica(app);toca(app,"Ver la rutina");await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      suelta(app);app.$("#routine .entr").click();await app.hasta(()=>app.$("#entov").classList.contains("show"),3000,"la hoja");toca(app,"Deshacer");suelta(app);app.w.history.back();
      await app.hasta(()=>app.activa()==="home",3000,"Inicio");expect(nueva(app)).toEqual([]);});

    test("se propone hoy y se aplica tras recargar, sin la biblioteca en memoria",async app=>{
      await listo(app);await di(app,"rutina",propon(rutina("Completa",CUERPO().concat(ej("pull-up"),ej("Remo de foca",{alternativas:["remo_polea"]})),{minutos:null,a_proposito:true,nuevos:[Object.assign({},RARO,{nombre:"Remo de foca",aparato:"maquina"})]})));
      expect(tarjeta(app)).toContain("Remo de foca");await app.recargar();falsa(app);await abre(app);expect(app.ev("!!window.BIB")).toBe(false);await aplica(app);
      expect(app.leer("rp_custom")&&propios(app).map(i=>[app.leer("rp_custom")[i].name,app.leer("rp_custom")[i].fig||"",app.leer("rp_custom")[i].steps.length])).toEqual([["Dominadas","pull-up",3],["Remo de foca","",2]]);expect(app.ev("!!window.BIB")).toBe(false);
      /* con las series que decia la tarjeta (HU-123) */
      const c=Object.values(app.leer("rp_custom")).find(x=>x.name==="Remo de foca");expect([c.sets,c.reps,c.rest]).toEqual([3,10,120]);});

    test("lo que sabe después: la clave de lo que creó va en el siguiente mensaje",async app=>{
      const f=await listo(app);await di(app,"rutina",propon(rutina("Completa",CUERPO())));await aplica(app);const [k]=nueva(app);
      await di(app,"ponla los martes",propon({tipo:"plan_semana",dias:[{dia:"martes",toca:k}]}));expect(JSON.stringify(f.ll[1].messages)).toContain(k+" es Completa");await aplica(app);expect(app.leer("rp_plan")[1]).toBe(k);});
  });

  escenario("Crear · la semana (HU-90)",F.dueno,()=>{
    const A={nombre:"Completo A",minutos:60,primero:null,lista:CUERPO()},B={nombre:"Completo B",minutos:60,primero:null,lista:todos(ej("caminadora",{segundos:180}),"hip_thrust_db","jalon_pecho","press_hombro_db","extension_cuadriceps","curl_predicador","elevacion_pantorrilla")},
      semana=(r,p,o)=>Object.assign({tipo:"crear_semana",rutinas:r,grupo:"Gimnasio",aparatos:null,nuevos:[],reparto:p.map(x=>({dia:x[0],toca:x[1]})),a_proposito:false},o||{}),
      REP=[["lunes","Completo A"],["martes","descanso"],["miércoles","descanso"],["jueves","Completo B"],["viernes","descanso"]];
    test("varias rutinas y su reparto en un solo toque; las que tenía se quedan y los días no citados también; se deshace entera",async app=>{
      await listo(app);const antes=rp(),p0=app.leer("rp_plan"),n=app.ev("Object.keys(ROUTINES).length");
      /* les sobra tiempo: la app lo devuelve una vez, y si insiste, sale */
      await di(app,"organízame la semana en dos días",propon(semana([A,B],REP)),propon(semana([A,B],REP)));expect(vuelve(app.w.__iaFalsa)).toMatch(/^No se enseñó nada\. Falla:\n- 1 \(crear_semana\): Completo B dura \d+ min de los 60 que tiene.*sobra tiempo/);const t=tarjeta(app);expect(t).toContain("con 2 rutinas nuevas");expect(t).toMatch(/Completo A · 6 ejercicios, \d+ min/);expect(t).toContain("siguen guardadas");expect(t).toContain("La meta pasa a 2 días");expect(app.$$("#entLog .entcard details[open]").length).toBe(0);
      await aplica(app);const ks=nueva(app),p=app.leer("rp_plan");expect(ks.length).toBe(2);expect(app.ev("Object.keys(ROUTINES).length")).toBe(n+2);expect([p[0],p[3],p[1],p[2],p[4],p[5],p[6]]).toEqual([ks[0],ks[1],"rest","rest","rest",p0[5],p0[6]]);
      ks.forEach((k,i)=>expect(t).toContain("Completo "+"AB"[i]+" · "+app.w.puestosFijos(k).filter(x=>!x.w).length+" ejercicios, "+app.w.estMinutes(k,null)+" min"));
      toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);});

    test("lo que no cuadra: una sin día, un día con lo que no existe, dos con el mismo nombre, demasiadas series y un músculo grande olvidado",async app=>{
      await listo(app);const mal=async(c,re)=>{const r=await prueba(app,c);expect([re.test(r),r]).toEqual([true,r]);};
      await mal(semana([A,B],REP.filter(x=>x[0]!=="jueves")),/sin día en el reparto: Completo B/);await mal(semana([A],[["lunes","Completo Z"]]),/reparto: .*Completo Z/);await mal(semana([A,A],REP),/Completo A: Ya tienes una rutina/);
      await mal(semana([A,Object.assign({},B,{lista:todos("no_existe")})],REP),/Completo B: el ejercicio/);await mal(semana([],REP),/de 1 a 6 rutinas/);
      const E=n=>({nombre:n,minutos:null,primero:null,lista:todos("caminadora",ej("remo_maquina",{series:6}),ej("jalon_pecho",{series:6}))});
      await mal(semana([E("E1"),E("E2"),E("E3")],[["lunes","E1"],["martes","E2"],["miércoles","E3"],["jueves","descanso"],["viernes","descanso"]],{a_proposito:true}),/36 series de espalda: 25 como mucho/);
      await mal(semana([Object.assign(E("E1"),{lista:todos("caminadora",ej("remo_maquina"),ej("jalon_pecho"))})],[["lunes","E1"],["martes","descanso"],["miércoles","descanso"],["jueves","descanso"],["viernes","descanso"]]),/ojo: la semana no trabaja el pecho/);});
  });

  escenario("Crear · rehacer una que ya tiene (HU-90)",Fixtures.largo(F.dueno),()=>{
    const CORTA=()=>todos(ej("caminadora",{segundos:180}),"elevaciones_laterales","press_hombro_db","press_banca_db",ej("fondos_paralelas",{series:2}),"extension_triceps_db");
    test("los descansos que cambian se ven con el de antes, también si es lo único; y calentar dice cuánto",async app=>{
      await listo(app);const l=lista(app,"gym_empuje"),d=id=>app.w.dose("gym_empuje",id,true).rest,con=o=>l.map(x=>ej(x,o[x]?{descanso_s:o[x]}:{})),antes=rp();
      expect([d("press_banca_db"),d("elevaciones_laterales")]).toEqual([120,60]);
      expect(await prueba(app,rehace("gym_empuje",con({press_banca_db:180,elevaciones_laterales:45})))).toBe("");
      /* a la vista, no en un pliegue */
      const t=app.$$("#entLog .entcard").pop().querySelector(".crej").textContent.replace(/\s+/g," ");
      expect(t).toMatch(/Press de pecho con mancuernas, descanso ?2 min 3 min/);expect(t).toMatch(/Elevaciones laterales, descanso ?1 min 45 s/);expect(t).toMatch(/Dura ?\d+ min \d+ min/);
      await aplica(app);expect([d("press_banca_db"),d("elevaciones_laterales")]).toEqual([180,45]);toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);
      expect(await prueba(app,rehace("gym_empuje",con({press_banca_db:120})))).toContain("queda igual que ahora: ni ejercicios, ni series, ni descansos");
      expect(await prueba(app,rutina("Completa",CUERPO(),{a_proposito:true}))).toBe("");expect(tarjeta(app)).toContain("Calentar: Caminadora (3 min)");});

    /* HU-119: 31 de 30 devolvía la semana entera al modelo, y era otra llamada por un minuto que nadie nota */
    test("pasarse un minuto o dos de lo pedido no vuelve al modelo, y la tarjeta dice los minutos de verdad; tres, sí",async app=>{
      await listo(app);const n=()=>app.$$("#entLog .entcard").length;
      expect(await prueba(app,rutina("Medida",CUERPO(),{a_proposito:true}))).toBe("");const M=+/Rutina nueva: Medida, (\d+) min/.exec(tarjeta(app))[1];expect(M>=35&&M<60).toBe(true);
      for(const [t,pasa] of [[M,true],[M-1,true],[M-2,true],[M-3,false]]){const c=n(),r=await prueba(app,rutina("Corta "+t,CUERPO(),{minutos:t,a_proposito:true}));
        expect([t,n()-c,/dura \d+ min y pidió/.test(r)]).toEqual([t,pasa?1:0,!pasa]);
        if(pasa){expect(tarjeta(app)).toContain("Rutina nueva: Corta "+t+", "+M+" min");expect([t,/Dura \d+ min, no los/.test(tarjeta(app))]).toEqual([t,t<M]);if(t<M)expect(tarjeta(app)).toContain("Dura "+M+" min, no los "+t+" que pediste");}}
      /* una semana entera: una llamada, y dice de cual habla */
      const g=await listo(app,F.dueno,d=>{delete d.rp_plan;});await di(app,"dos días de "+(M-1)+" minutos",propon({tipo:"crear_semana",rutinas:["Uno","Dos"].map(q=>({nombre:q,minutos:q==="Uno"?M-1:M+5,lista:CUERPO(),primero:null})),grupo:"Gimnasio",aparatos:null,nuevos:[],
        reparto:[{dia:"sábado",toca:"Uno"},{dia:"domingo",toca:"Dos"}],a_proposito:true}));
      expect([g.ll.length,g.ll.length>1?vuelve(g):""]).toEqual([1,""]);const t=tarjeta(app);expect(t).toContain("Uno dura "+M+" min, no los "+(M-1)+" que pediste");expect(t).not.toContain("Dos dura");
      /* con 5 % cuando es mas que dos: una de 90 puede llegar a 94 y no a 96 */
      expect([30,40,60,90,120].map(x=>app.ev("crTope("+x+")"))).toEqual([32,42,63,94,126]);});
    test("«hazla de 40 minutos»: dice cuánto dura antes y después, qué sale y qué entra, conserva su orden y las demás no cambian",async app=>{
      await listo(app);const antes=rp(),M0=app.w.estMinutes("gym_empuje",null),l0=lista(app,"gym_empuje"),otra=JSON.stringify(lista(app,"gym_tiron"));
      /* recorta de mas y deja musculos por debajo de su meta: vuelve una vez */
      await di(app,"hazme empuje de 40 minutos",propon(rehace("gym_empuje",CORTA(),{minutos:40})),propon(rehace("gym_empuje",CORTA(),{minutos:40})));expect(vuelve(app.w.__iaFalsa)).toMatch(/Empuje dura \d+ min de los 40 que tiene: sobra tiempo/);const t=tarjeta(app),m=/Dura.*?(\d+) min.*?(\d+) min/.exec(t);expect(+m[1]).toBe(M0);expect(+m[2]<=40).toBe(true);
      expect(t).toContain("Entra: Extensión de tríceps sobre la cabeza");expect(t).toMatch(/Sale: .*Remo sentado en máquina/);expect(t).toMatch(/Fondos en paralelas ?3 × 9 2 × 9/);
      await aplica(app);const l=lista(app,"gym_empuje");expect(app.w.estMinutes("gym_empuje",null)).toBe(+m[2]);expect(l.slice().sort()).toEqual(CORTA().map(x=>x.ejercicio).sort());
      const v=l.filter(x=>l0.indexOf(x)>=0);expect(v).toEqual(l0.filter(x=>l.indexOf(x)>=0));expect(l[0]).toBe("caminadora");expect(JSON.stringify(lista(app,"gym_tiron"))).toBe(otra);expect(app.w.dose("gym_empuje","press_banca_db",true)).toEqual(app.w.dose("gym_empuje","press_banca_db",true));
      toca(app,"Deshacer");expect(cambio(antes)).toEqual([]);expect(lista(app,"gym_empuje")).toEqual(l0);});

    test("«sin poleas»: si deja alguna o la mete, vuelve; y si queda igual o la tiene a medias hoy, también",async app=>{
      await listo(app);const l=lista(app,"gym_empuje"),SIN=["mancuerna","maquina","barra","banco","pullbar"];
      expect(await prueba(app,rehace("gym_empuje",todos(...l),{aparatos:SIN}))).toMatch(/en polea pide un aparato que no quiere/);
      expect(await prueba(app,rehace("gym_empuje",todos(...l)))).toContain("queda igual que ahora");expect(await prueba(app,rehace("gym_empuje",CORTA(),{minutos:15}))).toContain("pidió 15");
      expect(await prueba(app,rehace("gym_empuje",CORTA(),{aparatos:SIN}))).toBe("");
      amedias(app,"gym_empuje",{press_banca_db:[{w:30,reps:8}]});
      expect(await prueba(app,rehace("gym_empuje",CORTA()))).toContain("a medias");});

    test("subir una serie no se discute; subir tres en un día que ya va lleno, sí",async app=>{
      await listo(app,F.dueno,d=>{delete d.rp_plan;delete d.rp_doses;});const l=lista(app,"gym_empuje"),con=n=>todos(...l.map(x=>x==="press_banca_db"?ej(x,{series:n}):x)),n=app.w.dose("gym_empuje","press_banca_db",true).sets;
      expect(await prueba(app,rehace("gym_empuje",con(n+1)))).toBe("");expect(tarjeta(app)).toMatch(/Press de pecho con mancuernas ?4 × 8 5 × 8/);
      expect(await prueba(app,rehace("gym_empuje",todos(...l.map(x=>x==="extension_triceps_polea"?ej(x,{series:6}):x))))).toMatch(/ojo: \d+(,5)? series de tríceps en un día/);});

    test("una suya, con sus cambios: lo que no se toca sigue como estaba, y lo nuevo entra en su sitio",async app=>{
      await listo(app);app.w.setDose("gym_empuje","press_banca_db",{sets:5,rest:150});app.w.ponAlt("gym_empuje","press_banca_db",["pec_deck"]);const l=lista(app,"gym_empuje");
      await di(app,"mete face pull y quita el remo",propon(rehace("gym_empuje",todos(...l.filter(x=>x!=="remo_maquina")).concat(ej("face-pull")))));expect(llano(app.$$("#entLog .entcam>.crej").pop().textContent)).not.toContain("5 × 8");await aplica(app);
      const [id]=propios(app),q=lista(app,"gym_empuje"),d=app.w.dose("gym_empuje","press_banca_db",true);expect([d.sets,d.rest]).toEqual([5,150]);expect(app.w.misAlt("gym_empuje","press_banca_db")).toEqual(["pec_deck"]);
      expect(q.filter(x=>x!==id)).toEqual(l.filter(x=>x!=="remo_maquina"));expect(q.indexOf(id)>q.indexOf("press_banca_db")&&q.indexOf(id)<=q.length-1).toBe(true);});
  });

  escenario("Crear · con objetivo de salud (HU-90)",F.madre,()=>{
    test("una corta para casa entra; una con lo de los avanzados o sin equilibrio en la semana, se avisa; y no hay jerga",async app=>{
      await listo(app,F.madre);const l=todos("marcha_sitio","sentadilla_silla","remo_banda","flexiones_pared","puente_gluteo_banda","elevacion_talones_pie"),
        sem=x=>({tipo:"crear_semana",rutinas:[{nombre:"Moverme",minutos:25,primero:null,lista:x}],grupo:"Casa",aparatos:null,nuevos:[],reparto:["lunes","martes","miércoles","jueves","viernes","sábado","domingo"].map((d,i)=>({dia:d,toca:i%2?"descanso":"Moverme"})),a_proposito:false});
      expect(await prueba(app,sem(l))).toContain("no trae equilibrio");expect(await prueba(app,sem(l.concat(ej("equilibrio_unipodal"))))).toBe("");
      expect(tarjeta(app)).not.toMatch(/\b(rir|hipertrofia|volumen|al fallo)\b/i);await aplica(app);const k=nueva(app)[0],q=lista(app,k);expect(q.indexOf("equilibrio_unipodal")<q.indexOf("sentadilla_silla")).toBe(true);
      /* la dosis de casa, no la del gimnasio */
      expect(app.w.dose(k,"sentadilla_silla",true).sets).toBe(app.w.dose("salud_fuerza_a","sentadilla_silla",true).sets);
      expect(await prueba(app,{tipo:"crear_rutina",nombre:"Fuerte",grupo:"Casa",minutos:null,aparatos:null,lista:todos("marcha_sitio","sentadilla_silla","pistol-squat"),nuevos:[],dias:null,hoy:false,primero:null,a_proposito:false})).toMatch(/es de los avanzados/);});
  });

  escenario("Crear · lo que se lee antes de aplicar es lo que queda (HU-111)",Fixtures.largo(F.dueno),()=>{
    /* tres dias de cuerpo entero de una hora, que recortan casi todo */
    const D3=[["lunes","Cuerpo A"],["martes","descanso"],["miércoles","Cuerpo B"],["jueves","descanso"],["viernes","Cuerpo C"],["sábado","descanso"],["domingo","descanso"]],
      TRES=()=>[["Cuerpo A",["press_banca_db","jalon_pecho","elevaciones_laterales","curl_predicador"]],["Cuerpo B",["prensa_inclinada","press_hombro_db","remo_maquina","curl_femoral_sentado","extension_triceps_polea"]],["Cuerpo C",["hip_thrust_db","fondos_paralelas","remo_polea","extension_cuadriceps","elevacion_pantorrilla"]]].map(x=>({nombre:x[0],minutos:null,primero:null,lista:todos(ej("caminadora",{segundos:180}),"hack_squat",...x[1])})),
      semana=()=>({tipo:"crear_semana",rutinas:TRES(),grupo:"Gimnasio",aparatos:null,nuevos:[],reparto:D3.map(x=>({dia:x[0],toca:x[1]})),a_proposito:true}),
      con=(m,...c)=>pide({mensaje:m,cambios:c}),dicho=app=>{const l=app.$$("#entLog .entel");return l.length?llano(l.pop().textContent):"";},pie=app=>{const l=app.$$("#entLog .entcard").pop().querySelectorAll(".entcu .fh");return [...l].map(x=>llano(x.textContent));},
      num=t=>+String(t).replace(",","."),series=app=>Object.fromEntries(app.w.CXZONAS?app.w.CXZONAS.map(z=>[z,app.w.plannedSets(z)]):app.ev("Object.keys(MUSCGOAL)").map(z=>[z,app.w.plannedSets(z)])),nombre=(app,m)=>app.w.zonaLabel(m),
      quita=(k,id)=>({tipo:"quitar_ejercicio",rutina:k,ejercicio_id:id}),pone=(k,id,d)=>({tipo:"poner_ejercicio",rutina:k,ejercicio_id:id,detras_de:d||null,series:null});
    /* los que pierden una serie o mas y quedan por debajo de su meta */
    const bajan=(app,a,b)=>{const G=app.w.muscGoal();return Object.keys(G).filter(m=>b[m]<=a[m]-1&&b[m]<G[m]);};

    test("una semana nueva que recorta: vuelve una vez con cada músculo, la tarjeta lo dice corto y con todos en el pliegue, y es lo que queda",async app=>{
      const f=await listo(app),a=series(app),M="Te propongo tres días de cuerpo entero. Pecho y brazos se mantienen.";f.piensa=true;
      await di(app,"cámbiame a tres días de cuerpo entero",con(M,semana()),con(M,semana()));expect(f.ll.length).toBe(2);
      const v=vuelve(f);expect(v).toMatch(/^No se enseñó todavía\. Bajan sus series de la semana y no llegan a su meta: .*no digas que se mantiene/);
      /* la frase del modelo que lo niega no sale; lo demas, si */
      expect(dicho(app)).toBe("Te propongo tres días de cuerpo entero.");
      const p=pie(app).find(x=>/^Bajan sus series/.test(x)),t=app.$$("#entLog .entcard").pop(),d=t.querySelector(".entcu details");expect(p).toMatch(/^Bajan sus series de la semana y no llegan a su meta: .* de [\d,]+ a [\d,]+ \(meta \d+\).* y \d+ más\.$/);expect(p.length<170).toBe(true);
      const F0=[...d.querySelectorAll("li")].map(x=>llano(x.textContent));await aplica(app);const b=series(app),q=bajan(app,a,b);expect(q.length>4).toBe(true);expect(F0.length).toBe(q.length);
      q.forEach(m=>{const n=[nombre(app,m),app.w.fmtC(a[m]),app.w.fmtC(b[m])];expect([n,F0.some(x=>x.indexOf(n[0])===0&&x.indexOf(n[1])>0&&x.lastIndexOf(n[2])>=n[0].length)]).toEqual([n,true]);expect(v).toContain(n[0].toLowerCase()+" de "+n[1]+" a "+n[2]);});
      /* y en el siguiente mensaje el modelo lo sigue sabiendo */
      await di(app,"¿y el pecho?",dice("Baja un poco."));expect(JSON.stringify(f.ll[2].messages.slice(-1)[0])).toContain("Bajan sus series de la semana");});

    test("la misma línea en todo lo que quita series: quitar, bajar, cambiar, rehacer, borrar, dejar de hacer y repartir los días; y si se quita de la tarjeta, se va",async app=>{
      await listo(app,F.dueno,d=>{d.rp_pain={};});const L=lista(app,"gym_tiron"),R=/(Baja sus series de la semana y no llega|Bajan sus series de la semana y no llegan) a su meta: /;
      async function mira(c){const a=series(app),antes=rp();expect([c.tipo,await prueba(app,c)]).toEqual([c.tipo,""]);const p=pie(app).filter(x=>R.test(x));expect([c.tipo,p.length]).toEqual([c.tipo,1]);
        await aplica(app);expect([c.tipo,ultima(app).e]).toEqual([c.tipo,"hecho"]);const q=bajan(app,a,series(app));expect([c.tipo,q.length>0]).toEqual([c.tipo,true]);
        q.slice(0,1).forEach(m=>expect([c.tipo,q.length>4||p[0].indexOf(nombre(app,m).toLowerCase()+" de ")>0]).toEqual([c.tipo,true]));toca(app,"Deshacer");expect([c.tipo,cambio(antes)]).toEqual([c.tipo,[]]);}
      for(const c of [quita("gym_tiron","pec_deck_inverso"),{tipo:"dosis",rutina:"gym_empuje",ejercicio_id:"press_banca_db",series:2,descanso_s:null},{tipo:"no_hacer",ejercicio_id:"pec_deck_inverso",motivo:"gusto"},
          {tipo:"plan_semana",dias:[{dia:app.ev("DOWLONG")[app.leer("rp_plan").indexOf("gym_tiron")],toca:"descanso"}]},rehace("gym_tiron",todos(...L.filter(x=>x!=="pec_deck_inverso")))])await mira(c);
      /* una que creo, y con ella llegaba */
      expect(await prueba(app,rutina("Completa",CUERPO(),{dias:["domingo"],a_proposito:true}))).toBe("");expect(pie(app)).toEqual([]);await aplica(app);await mira({tipo:"cambiar_rutina",rutina:nueva(app)[0],accion:"borrar",nombre:null});toca(app,"Deshacer");
      app.w.__iaFalsa.cola.length=0;await di(app,"dos cosas",propon(quita("gym_tiron","pec_deck_inverso"),{tipo:"ajuste",cual:"tema",valor:"claro"}));expect(tarjeta(app)).toMatch(R);suelta(app);app.$$("#entLog .entcard").pop().querySelector(".entcam .del").click();expect(tarjeta(app)).not.toMatch(R);});

    test("lo que pidió subir y no sube se dice, con sus palabras; si sube, o si no lo pidió, no",async app=>{
      const f=await listo(app,F.dueno,d=>{d.rp_pain={};});f.piensa=true;const P=t=>pie(app).filter(x=>/^Pediste más/.test(x)),pesa=(k,id,s)=>({tipo:"dosis",rutina:k,ejercicio_id:id,series:s,descanso_s:null});
      await di(app,"quiero que me crezca más la espalda, cámbiame a tres días",propon(semana()),propon(semana()));expect(vuelve(f)).toMatch(/Pediste más y no sube: espalda de [\d,]+ a [\d,]+ \(meta 16\)/);expect(P()[0]).toMatch(/^Pediste más y no sube: espalda de [\d,]+ a [\d,]+/);
      /* dicho una vez: no sale otra vez entre los que bajan */
      expect(pie(app).filter(x=>/espalda/.test(x)).length).toBe(1);
      toca(app,"Ahora no");await di(app,"mejor súbele a la espalda en tirón",propon(pesa("gym_tiron","jalon_pecho",app.w.dose("gym_tiron","jalon_pecho",true).sets+1)));expect(P()).toEqual([]);
      /* lo que ya se aplico, o lo que pregunto antes, no se le recuerda en un cambio suelto; en una semana si cuenta */
      await aplica(app);await di(app,"y quita el curl predicador",propon(quita("gym_tiron","curl_predicador")));expect(P()).toEqual([]);toca(app,"Ahora no");
      await di(app,"¿cómo hago para que me crezca más el pecho?",dice("Con más series."));await di(app,"quita el curl predicador",propon(quita("gym_tiron","curl_predicador")));expect(P()).toEqual([]);toca(app,"Ahora no");
      await di(app,"bueno, ármame los tres días",propon(semana()),propon(semana()));expect(P()[0]).toMatch(/^Pediste más y no sube: pecho de /);
      const mas=t=>app.ev("entMas")({vista:[{q:"yo",t:t}]});
      for(const [t,m] of [["cuatro días con prioridad en el hombro lateral",["delt_lateral"]],["quiero brazos más grandes",["biceps triceps"]],["dale más a la pierna",["cuadriceps isquios gluteo"]],["que crezcan los glúteos",["gluteo"]],["enfócate en el pecho",["pecho"]],["súbele a las piernas",["cuadriceps isquios gluteo"]],["súbele el peso a la espalda",[]],
        ["cámbiame a tres días de cuerpo entero",[]],["me duele más la espalda",[]],["no quiero más pierna",[]],["pasa la pierna al domingo",[]],["más corto el día de pecho",[]],["media hora de empuje, no más",[]],["hoy hice pecho y más tarde espalda",[]]])expect([t,mas(t)]).toEqual([t,m]);});

    /* HU-119: el mensaje decía 18 series de espalda y quedaban 19,5, y la tarjeta callaba cuánto subía lo que se pidió subir */
    test("lo que pidió subir y sube, la tarjeta dice cuánto; y una cifra de series que no es la que queda no se lee",async app=>{
      await listo(app,F.dueno,d=>{d.rp_pain={};});const W=app.w,n=m=>W.plannedSets(m),D=W.dose("gym_tiron","jalon_pecho",true).sets,una=x=>app.ev("fmtC")(x),
        dos=s=>({tipo:"dosis",rutina:"gym_tiron",ejercicio_id:"jalon_pecho",series:s,descanso_s:null}),a=n("espalda");
      /* cuanto queda de verdad, puesto a mano */
      const antes=rp();W.setDose("gym_tiron","jalon_pecho",{sets:D+1});const b=n("espalda"),b1=n("biceps");W.jset("rp_doses",JSON.parse(antes.rp_doses||"{}"));expect(b>=a+1).toBe(true);expect(n("espalda")).toBe(a);
      const dilo=async(m,t)=>{await di(app,t||"súbele series a la espalda",con(m,dos(D+1)));const r=dicho(app),p=pie(app).filter(x=>/^Sube:/.test(x));toca(app,"Ahora no");return [r,p];},S="Sube: espalda de "+una(a)+" a "+una(b)+", en series por semana.";
      expect((await dilo("Va una serie más al jalón."))[1]).toEqual([S]);
      expect((await dilo("Va una serie más al jalón.","ponle una serie más al jalón"))[1]).toEqual([]);   /* si no pidio subir un musculo, no */
      for(const [m,q] of [["Va una serie más al jalón. Tu espalda queda en "+una(b+3)+" series a la semana. Es lo que más te falta.","Va una serie más al jalón. Es lo que más te falta."],
        ["Hecho. Tu espalda queda en veintinueve series por semana.","Hecho."],["Listo. Subo la espalda de "+una(a)+" a "+una(b+2)+" series.","Listo."],["Listo. La espalda queda en 2 series a la semana.","Listo."],["Más espalda para ti. Queda en 29 series.","Más espalda para ti."],["Te agrego una serie al jalón, así la espalda queda en 29 series.","Te agrego una serie al jalón."],["Va más espalda: 29 series de espalda y 12 de pecho.","Va más espalda."],["Listo. Son 4 días de 60 minutos con 29 series de espalda y 12 de pecho por semana.","Listo."],
        ["Subo la espalda de "+una(a)+" a "+una(b)+" series a la semana.",null],["La espalda sube a unas "+Math.round(b)+" series semanales.",null],["Tu espalda pide 16 series por semana y ya las tiene.",null],
        ["Le sumo 1 serie al jalón: 4 series de 8 a 12 repeticiones para la espalda, con 2 minutos de descanso.",null],["Con 3 días por semana y 60 minutos, la espalda recibe más series.",null],["Los bíceps quedan en "+una(b1)+" series.",null],["Esta semana llevas 9 series de espalda.",null],["Tirón queda con 14 series de espalda.",null],["La espalda crece con 10 a 20 series a la semana.",null],["Subo el jalón de 3 a 4 series para la espalda.",null],["Tu espalda lo agradece: el jalón va dos veces por semana.",null]])
        expect([m,(await dilo(m))[0]]).toEqual([m,q===null?m:q]);
      app.reiniciarMemoria();});

    test("lo que la app no pone sola en gimnasio, si lo pide por su nombre entra, con su aviso; por iniciativa del modelo, no",async app=>{
      const f=await listo(app,F.dueno,d=>{d.rp_pain={};}),A=/Peso muerto rumano: en gimnasio la app no lo propone, porque hay máquinas y poleas para ese músculo\. Va porque lo pediste\./,c=pone("gym_pierna","peso_muerto_rumano_db");
      expect(await prueba(app,c,"dame algo para el femoral")).toMatch(/la app no pone Peso muerto rumano en rutinas de gimnasio.*salvo que ella lo pida por su nombre/);expect(await prueba(app,c,"no me pongas peso muerto rumano con mancuernas")).toContain("la app no pone");
      expect(await prueba(app,c,"agrégame peso muerto rumano con mancuernas, que es lo que más me gusta")).toBe("");expect(pie(app).join(" ")).toMatch(A);const antes=rp();
      await aplica(app);expect(ultima(app).e).toBe("hecho");expect(lista(app,"gym_pierna").indexOf("peso_muerto_rumano_db")>0).toBe(true);
      /* ya puesto, subirle series no se le niega ni se le repite */
      expect(await prueba(app,{tipo:"dosis",rutina:"gym_pierna",ejercicio_id:"peso_muerto_rumano_db",series:4,descanso_s:null},"súbele una serie")).toBe("");expect(pie(app).join(" ")).not.toMatch(A);app.$("#entMas").click();toca(app,"Deshacer");app.ev("entPanel(false)");expect(cambio(antes)).toEqual([]);
      /* con el nombre con que se conoce, en lugar de otro, y en casa sin aviso */
      expect(await prueba(app,{tipo:"cambiar_ejercicio",rutina:"gym_tiron",ejercicio_id:"remo_maquina",por_id:"remo_db",series:null},"cambia el remo en máquina por el remo a una mano")).toBe("");expect(pie(app).join(" ")).toMatch(/Remo con mancuerna: en gimnasio la app no lo propone/);
      const nom=(t,id)=>app.ev("entNombra")({vista:[{q:"yo",t:t}]},id);await app.w.bibCarga();
      for(const [t,id,si] of [["quiero remo con mancuerna","remo_db",true],["ponme el serrucho","remo_db",true],["métele rumano con mancuernas","peso_muerto_rumano_db",true],["agrega encogimientos con mancuernas","encogimientos_db",true],["pon encogimientos","encogimientos_db",true],["un remo","remo_db",false],["quiero trabajar más el trapecio","encogimientos_db",false],["ponme remo en máquina","remo_db",false],["algo con mancuernas para la espalda","remo_db",false],["peso muerto rumano con barra","peso_muerto_rumano_db",false],["¿cuánto peso le pongo?","peso_muerto_rumano_db",false]])expect([t,nom(t,id)]).toEqual([t,si]);});

    /* HU-119: para siempre ya entraba y para solo hoy no, que es donde menos cuesta */
    test("para solo hoy, igual: si lo pide por su nombre entra, con su aviso, y la rutina no cambia; por iniciativa del modelo, no",async app=>{
      await listo(app,F.dueno,d=>{d.rp_pain={};});const K="gym_tiron",hoy=por=>({tipo:"adaptar_hoy",rutina:K,minutos:null,ajustes:[{ejercicio_id:"remo_maquina",accion:"cambiar",series:null,por_id:por}]}),
        fijo=()=>app.w.effList(K,"9999-12-31").join(),l0=fijo(),antes=rp();
      expect(app.w.effList(K).indexOf("remo_maquina")>0).toBe(true);
      expect(await prueba(app,hoy("remo_db"),"hoy el remo en máquina está ocupado, cámbiamelo")).toMatch(/la app no pone Remo con mancuerna en rutinas de gimnasio.*salvo que ella lo pida por su nombre/);
      expect(await prueba(app,hoy("remo_db"),"hoy no quiero remo con mancuerna, cámbiame el de máquina")).toContain("la app no pone");
      expect(await prueba(app,hoy("remo_db"),"solo por hoy, cambia el remo en máquina por el remo a una mano")).toBe("");
      expect(tarjeta(app)).toMatch(/Remo con mancuerna: en gimnasio la app no lo propone, porque hay máquinas y poleas para ese músculo\. Va porque lo pediste\./);
      await aplica(app);expect(ultima(app).e).toBe("hecho");const l=app.w.effList(K);expect([l.indexOf("remo_db")>0,l.indexOf("remo_maquina"),fijo()]).toEqual([true,-1,l0]);
      /* ya puesto hoy, bajarle una serie no se niega ni se repite */
      expect(await prueba(app,{tipo:"adaptar_hoy",rutina:K,minutos:null,ajustes:[{ejercicio_id:"remo_db",accion:"series",series:1,por_id:null}]},"y bájale series a ese")).toBe("");expect(tarjeta(app)).not.toContain("la app no lo propone");toca(app,"Ahora no");
      /* lo que ni aun nombrado vale en ese puesto, sigue sin valer */
      expect(await prueba(app,{tipo:"adaptar_hoy",rutina:"gym_empuje",minutos:null,ajustes:[{ejercicio_id:"press_banca_db",accion:"cambiar",series:null,por_id:"remo_db"}]},"hoy cambia el press de pecho por remo con mancuerna")).not.toBe("");
      app.reiniciarMemoria();});

    test("el sitio lo dice la tarjeta: del mensaje se quita lo que diga de él, y se le cuenta al modelo; si lo pidió la persona, se queda",async app=>{
      const f=await listo(app),x=uno("Face pull",{biblioteca:"face-pull",rutina:"gym_tiron"});
      await di(app,"métele face pull",con("Te propongo el face pull en Tirón, después del jalón: es para el hombro de atrás y todavía pide fuerza, por eso va antes de los remos.",x));
      expect(dicho(app)).toBe("Te propongo el face pull en Tirón: es para el hombro de atrás y todavía pide fuerza.");expect(tarjeta(app)).toContain("después de Contractora inversa");
      await di(app,"¿y dónde va?",dice("Tras la contractora."));expect(JSON.stringify(f.ll[1].messages.slice(-1)[0])).toContain("por eso va antes de los remos");
      const C=(t,c)=>app.ev("entCuadra")(t,{c:[c||x],v:[{ori:[false,true]}],bm:[]},{});
      for(const [t,q] of [["Lo puse antes del curl, el jalón y los remos. Hazlo sin prisa.","Hazlo sin prisa."],["Va después del jalón, para llegar con fuerza.",""],["Lo sumo en Tirón, antes de las sentadillas en silla.","Lo sumo en Tirón."],["Entra en Tirón, después de lo de brazos.","Entra en Tirón."],["Empieza en 12, y que subas hasta 15 antes de poner más peso.","Empieza en 12, y que subas hasta 15 antes de poner más peso."],["Sube a 15 después de dos semanas con ese peso.","Sube a 15 después de dos semanas con ese peso."],["Lo sumo, antes del peso muerto.","Lo sumo."],["Lo sumo en Tirón, después del remo: es de espalda, por lados, y entra antes de los bíceps.","Lo sumo en Tirón: es de espalda, por lados."],["Queda al final, con 3 series.","Queda al final, con 3 series."],["Queda al principio. Son 3 series.","Son 3 series."],["Suma 3 series. Va primero, antes del jalón, porque pide más.","Suma 3 series."],["Deja 2 minutos entre series de remo.","Deja 2 minutos entre series de remo."],["Descansa 1,5 min entre series y para dos repeticiones antes de fallar.","Descansa 1,5 min entre series y para dos repeticiones antes de fallar."],["Son 13,5 series, dos más que antes.","Son 13,5 series, dos más que antes."]])expect([t,C(t)]).toEqual([t,q]);
      /* de las series, solo lo que niega lo que baja */
      const I=t=>app.ev("entCuadra")(t,{c:[{tipo:"crear_semana"}],v:[{}],bm:["pecho","biceps"]},{});
      for(const [t,q] of [["Son tres días. Pecho y brazos se mantienen.","Son tres días."],["Mantienes el volumen con menos días.",""],["No pierdes nada de pecho.",""],["La espalda se mantiene en 16 series.","La espalda se mantiene en 16 series."],["El pecho no se mantiene: baja a 7 series.","El pecho no se mantiene: baja a 7 series."],["El pecho baja; la pierna y todo lo demás sigue igual.","El pecho baja; la pierna y todo lo demás sigue igual."],["Tus rutinas de antes se conservan.","Tus rutinas de antes se conservan."]])expect([t,I(t)]).toEqual([t,q]);
      expect(C("Lo puse antes del jalón.",pone("gym_tiron","face_pull","remo_maquina"))).toBe("Lo puse antes del jalón.");});
  });

  escenario("Crear · lo que ve la persona (HU-90)",F.dueno,()=>{
    test("a 320 px y con la letra al 130 % las tarjetas caben a lo ancho, los pliegues se tocan bien y lo de la rutina cabe entero",async app=>{
      await listo(app);app.frame.style.width="320px";app.doc.documentElement.style.fontSize="130%";await app.espera(50);
      try{for(const c of [uno("Face pull",{biblioteca:"face-pull",rutina:"gym_tiron"}),rutina("Cuerpo completo del sábado",CUERPO(),{dias:["sábado"],a_proposito:true}),
          /* HU-111: si bajan muchos músculos, van en su pliegue */
          {tipo:"plan_semana",dias:app.leer("rp_plan").map((k,i)=>[k,i]).filter(x=>/^gym_(tiron|pierna)$/.test(x[0])).map(x=>({dia:app.ev("DOWLONG")[x[1]],toca:"descanso"}))},rehace("gym_empuje",todos("caminadora","press_banca_db","press_hombro_db","elevaciones_laterales"),{minutos:null})]){
        await di(app,"x",propon(c));app.$$("#entLog .entcard details").forEach(d=>{d.open=true;});await app.espera(30);const L=app.$("#entLog"),t=app.$$("#entLog .entcard").pop();
        if(c.tipo==="plan_semana"){const u=t.querySelector(".entcu details ul");expect([u.children.length>4,u.getBoundingClientRect().left-t.querySelector(".entcu").getBoundingClientRect().left<1]).toEqual([true,true]);}
        expect([c.tipo,L.scrollWidth<=L.clientWidth]).toEqual([c.tipo,true]);[...t.querySelectorAll("li,summary,.fh,b")].forEach(x=>{const r=x.getBoundingClientRect(),z=t.getBoundingClientRect();expect([x.textContent,r.right<=z.right+.5&&r.left>=z.left-.5]).toEqual([x.textContent,true]);});
        [...t.querySelectorAll("summary")].forEach(x=>expect([x.textContent,x.getBoundingClientRect().height>=43.5]).toEqual([x.textContent,true]));}
        /* la ultima, ya aplicada, con sus dos botones */
        await aplica(app);const z=app.$$("#entLog .entcard").pop().getBoundingClientRect(),B=app.$$("#entLog .entest .minibtn");expect(B.length).toBe(2);
        B.forEach(b=>{const r=b.getBoundingClientRect();expect([b.textContent,r.right<=z.right-8,r.height>=43.5]).toEqual([b.textContent,true,true]);});
      }finally{app.frame.style.width="400px";app.doc.documentElement.style.fontSize="";}});

    test("todo lo que sale se pinta como texto, también un nombre con etiquetas",async app=>{
      await listo(app);await di(app,"x",propon(rutina("<img src=x onerror=window.__mal=1>",CUERPO())));expect(tarjeta(app)).toContain("<img src=x");await aplica(app);await app.espera(50);expect(app.w.__mal).toBe(undefined);expect(app.$$("#entLog img").length).toBe(0);});
  });
})();
