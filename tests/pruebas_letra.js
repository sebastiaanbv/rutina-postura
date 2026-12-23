/* HU-55 · Zoom y letra del sistema. Quien necesita letra grande la sube en el
   telefono, y la app tiene que crecer con ella sin cortar ni pisar nada, de
   320 a 430 px de ancho, y dejarse ampliar con dos dedos.
   La letra del sistema se simula agrandando la raiz (<html>): es justo lo que
   hacen <meta name="text-scale"> en Android, -apple-system-body en iOS y el
   ajuste de letra del navegador. Toda la escala va en rem, asi que crece. */
(function(){
  const F=Fixtures;
  const tab=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  /* el telefono: px de ancho y la letra del sistema al pct %. Sin barras de
     scroll que ocupen sitio, como en el telefono (alli van superpuestas): el
     Chrome de tests/run.py y de la CI las pinta de 15 px, y la pagina de
     "412 px" mediria 397 y una hoja con scroll propio, 15 menos */
  async function telefono(app,px,pct){app.frame.style.width=px+"px";
    if(!app.doc.getElementById("sinbarras")){const st=app.doc.createElement("style");st.id="sinbarras";
      st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);}
    app.doc.documentElement.style.fontSize=pct===100?"":pct+"%";await app.espera(30);}
  function deVuelta(app){app.frame.style.width="400px";app.doc.documentElement.style.fontSize="";
    app.doc.documentElement.style.removeProperty("--fk");const st=app.doc.getElementById("sinbarras");if(st)st.remove();}
  const px=(app,el)=>parseFloat(app.w.getComputedStyle(el).fontSize);
  /* mide un token en px con un elemento de prueba */
  function token(app,t){const d=app.doc.createElement("div");d.style.fontSize="var("+t+")";
    app.doc.body.appendChild(d);const v=px(app,d);d.remove();return v;}

  /* Los once pasos de DISENO 3 con la letra de serie */
  const ESCALA={"--t-mega":50,"--t-display":30,"--t-xl":26,"--t-title":22,"--t-lg":20,"--t-md":16,
    "--t-lead":15,"--t-base":14,"--t-sm":12.5,"--t-xs":11,"--t-2xs":10};

  /* La cifra mas larga que puede tener el peso: la que la fila de steppers
     deja caber siempre, sea cual sea el peso de ahora, tambien en el campo */
  const LARGA="142.5";
  /* lo que se teclea va con punto (un campo numerico); la cifra se pinta con
     coma decimal (HU-66) */
  const coma=v=>String(v).replace(".",",");

  /* Recortes con "…" que el diseño decide: el riel de la semana (el nombre
     entero esta a un toque, en la hoja del plan) y el titulo de una hoja.
     Cualquier otro texto tiene que verse entero. */
  const RECORTE_ADREDE=".day .tag,.ovhead .t";

  /* Filas que el diseño desliza de lado (los aparatos de «Agregar ejercicio», HU-88): lo que
     sobresale no esta perdido si la fila esta entera en la pantalla y su recorrido llega a ello */
  const DESLIZA_ADREDE="#addEq .filtros";

  /* Revisa el texto de una raiz y devuelve los problemas, legibles:
     - cortado: un texto que una caja con overflow oculto no deja ver entero;
     - se sale: un texto que pasa del borde de su tarjeta, boton o pastilla;
     - solape: dos textos que se pisan, o un texto encima de una caja ajena
       (una cifra montada sobre el boton +);
     - fuera de pantalla / desborda: una caja que pasa del ancho del telefono o
       de la caja que la contiene;
     - no cabe: el valor o el texto de ayuda de un campo, recortado. */
  function revisar(app,raiz){
    const doc=app.doc,w=app.w,vw=doc.documentElement.clientWidth,out=[];
    const seDesliza=el=>{const f=el.parentElement.closest(DESLIZA_ADREDE);if(!f||!/auto|scroll/.test(w.getComputedStyle(f).overflowX))return false;
      const r=f.getBoundingClientRect(),q=el.getBoundingClientRect(),x=q.left-r.left+f.scrollLeft;return r.left>=-1&&r.right<=vw+1&&x>=-1&&x+q.width<=f.scrollWidth+1;};
    const nombre=el=>{let s=el.tagName.toLowerCase();if(el.id)s+="#"+el.id;
      if(el.classList&&el.classList.length)s+="."+[...el.classList].join(".");return s;};
    const plegado=el=>{const d=el.closest("details");return !!(d&&!d.open&&!el.closest("summary"))&&raiz.contains(d);};
    const capaDe=el=>{for(let a=el;a&&a!==doc.body;a=a.parentElement){const p=w.getComputedStyle(a).position;
      if(p==="fixed"||p==="sticky")return a;}return null;};
    const superficie=c=>(c.backgroundColor!=="rgba(0, 0, 0, 0)"&&c.backgroundColor!=="transparent")||c.backgroundImage!=="none"
      ||parseFloat(c.borderTopWidth)>0||parseFloat(c.borderLeftWidth)>0;
    const trozos=[];
    const tw=doc.createTreeWalker(raiz,w.NodeFilter.SHOW_TEXT);let n;
    while((n=tw.nextNode())){
      if(!n.nodeValue.trim())continue;
      const el=n.parentElement;if(!el||!el.getClientRects().length||plegado(el))continue;
      const cs=w.getComputedStyle(el);if(cs.visibility==="hidden")continue;
      const r=doc.createRange();r.selectNodeContents(n);
      const fs=parseFloat(cs.fontSize)||14,tolV=Math.max(2,fs*.25),capa=capaDe(el),txt=n.nodeValue.trim().slice(0,32);
      [...r.getClientRects()].filter(q=>q.width>.5&&q.height>.5).forEach(q0=>{
        let q={left:q0.left,right:q0.right,top:q0.top,bottom:q0.bottom},dicho=false;
        for(let a=el;a&&a!==doc.body&&a!==raiz.parentElement;a=a.parentElement){
          if(!(a instanceof w.HTMLElement))continue;
          const c=w.getComputedStyle(a),b=a.getBoundingClientRect();
          if(/auto|scroll/.test(c.overflowX+c.overflowY))break;
          const corta=/hidden|clip/.test(c.overflowX+c.overflowY);
          if(!corta&&!superficie(c))continue;
          const L=b.left+(parseFloat(c.borderLeftWidth)||0),R=b.right-(parseFloat(c.borderRightWidth)||0),
            T=b.top+(parseFloat(c.borderTopWidth)||0),B=b.bottom-(parseFloat(c.borderBottomWidth)||0);
          if(!dicho&&(q.left<L-2||q.right>R+2||q.top<T-tolV||q.bottom>B+tolV)){dicho=true;
            const adrede=corta&&c.textOverflow==="ellipsis"&&a.matches(RECORTE_ADREDE);
            if(!adrede)out.push((corta?"cortado":"se sale")+": «"+txt+"» ("+nombre(el)+") por "+nombre(a));}
          if(corta)q={left:Math.max(q.left,L),right:Math.min(q.right,R),top:Math.max(q.top,T),bottom:Math.min(q.bottom,B)};
        }
        if(q.right-q.left<=.5||q.bottom-q.top<=.5)return;
        if((q.left<-1||q.right>vw+1)&&!seDesliza(el))out.push("fuera de pantalla: «"+txt+"» ("+nombre(el)+")");
        trozos.push({q:q,h:q0.bottom-q0.top,n:n,el:el,capa:capa,txt:txt});});
    }
    /* cajas visibles: ni fuera de la pantalla ni fuera de su contenedor */
    const cajas=[];
    raiz.querySelectorAll("*").forEach(a=>{
      if(!(a instanceof w.HTMLElement)||!a.getClientRects().length||plegado(a))return;
      const c=w.getComputedStyle(a);if(c.visibility==="hidden"||!superficie(c))return;
      const b=a.getBoundingClientRect();
      if(b.width>0&&(b.left<-1||b.right>vw+1)&&!seDesliza(a))out.push("fuera de pantalla: "+nombre(a));
      const pa=a.parentElement;
      if(pa&&(c.position==="static"||c.position==="relative")&&c.float==="none"){
        const pc=w.getComputedStyle(pa),pb=pa.getBoundingClientRect();
        const L=pb.left+(parseFloat(pc.borderLeftWidth)||0)+(parseFloat(pc.paddingLeft)||0),
          R=pb.right-(parseFloat(pc.borderRightWidth)||0)-(parseFloat(pc.paddingRight)||0);
        if(pc.overflowX==="visible"&&(b.left<L-1.5||b.right>R+1.5))out.push("desborda: "+nombre(a)+" en "+nombre(pa));}
      if(c.position!=="fixed"||a===raiz)cajas.push({a:a,b:b,capa:capaDe(a)});});
    const pisa=(p,q)=>Math.min(p.right,q.right)-Math.max(p.left,q.left)>2&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>2;
    trozos.forEach(t=>cajas.forEach(k=>{if(k.capa===t.capa&&!k.a.contains(t.el)&&pisa(t.q,k.b))
      out.push("solape: «"+t.txt+"» ("+nombre(t.el)+") sobre "+nombre(k.a));}));
    for(let i=0;i<trozos.length;i++)for(let j=i+1;j<trozos.length;j++){const A=trozos[i],B=trozos[j];
      if(A.n===B.n||A.capa!==B.capa)continue;
      const ix=Math.min(A.q.right,B.q.right)-Math.max(A.q.left,B.q.left),iy=Math.min(A.q.bottom,B.q.bottom)-Math.max(A.q.top,B.q.top);
      if(ix>2&&iy>.35*Math.min(A.h,B.h))out.push("solape: «"+A.txt+"» ("+nombre(A.el)+") con «"+B.txt+"» ("+nombre(B.el)+")");}
    /* un campo: su valor, o el texto de ayuda si esta vacio, entero. De
       una lista, cualquiera de sus opciones y no solo la elegida: la persona
       puede elegir otra (con DejaVu Sans, «Repeticiones por lado» no cabia
       a 320 px y al 130 %, y la prueba solo veia «Repeticiones») */
    const cv=doc.createElement("canvas").getContext("2d");
    raiz.querySelectorAll("input,select").forEach(i=>{
      if(!i.getClientRects().length||plegado(i)||/checkbox|file|time/.test(i.type))return;
      const c=w.getComputedStyle(i),ts=i.tagName==="SELECT"?[...i.options].map(o=>o.text):[i.value||i.placeholder];
      /* con el espaciado del campo: la cifra del stepper va algo junta,
         dentro del campo igual que fuera */
      cv.font=c.fontWeight+" "+c.fontSize+" "+c.fontFamily;cv.letterSpacing=c.letterSpacing;
      const util=i.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-(i.tagName==="SELECT"?20:0);
      ts.forEach(t=>{if(t&&cv.measureText(t).width>util+1)out.push("no cabe: «"+t+"» en "+nombre(i));});});
    return [...new Set(out)];}

  /* Recorre las pantallas principales como lo haria la persona y devuelve los
     problemas de cada una. Deja los datos y la memoria como estaban. */
  /* el asistente (HU-06a, HU-06b, HU-06i) encendido con una clave de mentira y
     un cliente falso, sin red: Ajustes y la hoja de dictar con
     un aviso, revisando (con la linea de consulta y "No entendi") y eligiendo
     otro ejercicio. Los datos vuelven como estaban con el finally de recorrido */
  async function asistente(app,o,mira){
    localStorage.setItem("ia_clave","prueba-0000-no-es-una-clave-abcd");
    localStorage.setItem("ia_ajustes",JSON.stringify({consentimiento:{v:3,fecha:"2026-12-01"}}));
    const perm=app.w.iaCandidatos(o.rutina),med=id=>app.w.iaMedida(id);
    const S=(id,x)=>Object.assign({ejercicio_id:id,peso_kg:null,reps:null,segundos:null,rir:null},x);
    const series=[perm.find(id=>med(id)==="peso"),perm.find(id=>med(id)==="reps"),perm.find(id=>med(id)==="tiempo")].filter(Boolean)
      .map(id=>S(id,med(id)==="peso"?{peso_kg:142.5,reps:12,rir:3}:med(id)==="reps"?{reps:15}:{segundos:45}));
    let n=0;const crea=async()=>(++n===1)?{content:[],stop_reason:"refusal",usage:{input_tokens:1,output_tokens:1}}
      :{content:[{type:"text",text:JSON.stringify({series:series,no_entendi:["y después unos estiramientos largos de espalda y de cuello"]})}],
        stop_reason:"end_turn",usage:{input_tokens:1,output_tokens:1}};
    app.w.__iaFalsa={Anthropic:{},cliente:{messages:{create:crea},beta:{messages:{create:crea}}}};
    try{
      app.ajuste();await mira("Ajustes, con el asistente");app.ajuste("asistente");app.$("#iaDetalle").open=true;await mira("Ajustes · asistente, con el detalle");
      app.w.openRoutine(o.rutina);expect(!!app.$("#iaDictarBox button")).toBe(true);await mira("Rutina, con el asistente");
      app.w.iaDictarAbrir();const t=app.$("#iaTexto");
      t.value="press de banca, tres series de 10 con 40 kilos, en la última podía hacer 1 más, y me molesta un poco el hombro derecho";
      t.dispatchEvent(new app.w.Event("input"));await mira("Hoja de dictar","#iaov .ovcard");
      const responde=async()=>{app.w.iaEnviar();await app.hasta(()=>app.ev("iaD&&iaD.fase")!=="pensando",3000,"la respuesta");};
      await responde();expect(app.texto("#iaBody .caveatbox")).toContain("no procesó");await mira("Hoja de dictar, con un aviso","#iaov .ovcard");
      await responde();expect(app.$$("#iaBody .iafila").length).toBe(series.length);await mira("Hoja de dictar, revisando","#iaov .ovcard");
      app.w.iaElegirEj(0);await mira("Hoja de dictar, eligiendo el ejercicio","#iaov .ovcard");
      app.$("#iaov").classList.remove("show");app.ev("iaAlCerrar()");await adaptar(app,o,mira);await tecnica(app,o,mira);await revision(app,mira);await entrenador(app,o,mira);
    }finally{app.$("#iaov").classList.remove("show");app.ev("iaAlCerrar()");app.w.__iaFalsa=undefined;}}

  /* HU-89: vacia, con todo lo que puede salir en una conversacion (la tarjeta, con los
     nombres mas largos), «Cambios» y sin clave */
  async function entrenador(app,o,mira){const hoja="#entov .ovcard",EX=app.ev("EX"),antes=Object.fromEntries(Object.keys(localStorage).map(c=>[c,localStorage.getItem(c)]));
    app.ev("sordoT=-Infinity");await app.w.entHabla();
    /* la conversacion se desplaza dentro de la hoja: se mira entera, sin lo que tapa el titulo */
    const caja=app.$(hoja),log=app.$("#entLog");caja.style.cssText="height:auto;max-height:none";log.style.overflow="visible";
    await mira("Entrenador, vacío",hoja);
    const largo=app.w.effList(o.rutina).filter(app.w.iaRegistrable).sort((a,b)=>EX[b].name.length-EX[a].name.length).slice(0,2),ses=x=>({ejercicio_id:x,series:[12,12,10].map(r=>({peso_kg:app.w.iaMedida(x)==="peso"?142.5:null,reps:r,podia_mas:2}))});
    /* un dia sin sesion de esa rutina: «hace 40 dias» la tiene o no segun el dia en que se corre */
    let n=40;while((app.w.histIndex()[app.w.dOffset(n)]||[]).some(h=>h.key===o.rutina))n++;const libre=app.w.dOffset(n);
    const c=[{tipo:"plan_semana",dias:[{dia:"miércoles",toca:"postura_movilidad"},{dia:"jueves",toca:"gym_empuje"}]},{tipo:"ajuste",cual:"pantalla_encendida",valor:app.w.keepAwakeOn()?"no":"si"}];
    if(largo.length)c.unshift({tipo:"registrar_sesion",dia:libre,rutina:o.rutina,ejercicios:largo.map(ses),hora:null,minutos:75,otra_vez:false});
    const pr=app.ev("entPropone")({mensaje:"Te dejo lista la sesión de ese día y el cambio de semana, para que los descansos queden repartidos.",cambios:c},{kg:new Set(),reps:new Set()});if(pr.e)throw new Error(pr.e);const card=pr.card;expect(card.c.length).toBe(c.length);
    app.w.__card=card;app.ev("entS.vista=[{q:'yo',t:'el otro día hice esto con 142,5 y quiero cambiar mi semana'},{q:'dolor'},{q:'ent',t:'Mira lo que hay:\\n- Hiciste 3 de 12 con 142,5 kg.\\n- Te falta espalda esta semana.'},{q:'urge'},__card];entPinta(true)");
    await mira("Entrenador, con una propuesta",hoja);
    app.ev("entToque=-Infinity");await app.w.entSi(card.id);expect(app.ev("entS.vista.slice(-1)[0].e")).toBe("hecho");await mira("Entrenador, aplicada",hoja);
    app.ev("entS.vista.push({q:'err',t:IA_MSG.retencion,tipo:'retencion'});entPinta(true)");await mira("Entrenador, con un aviso",hoja);
    localStorage.setItem("ia_notas",JSON.stringify([{t:"Solo puede entrenar martes y jueves antes de las 6:30 de la mañana, porque después lleva a los niños al colegio",date:libre},{t:"Prefiere "+"supercalifragilisticoespialidoso".repeat(2),date:""}]));
    app.w.entPanel(true);await mira("Entrenador, cambios",hoja);app.w.entNotaAbre(0);await mira("Entrenador, corrigiendo una nota",hoja);app.w.entPanel(false);
    localStorage.removeItem("ia_clave");app.w.entPinta();await mira("Entrenador, sin clave",hoja);
    app.$("#entov").classList.remove("show");caja.style.cssText=log.style.overflow="";app.w.__card=undefined;app.w.entBorra(true);localStorage.clear();app.sembrar({__crudo:antes});app.reiniciarMemoria();}

  /* HU-06e: la hoja vacia, con un aviso y con las tres clases de propuesta (la
     de nombre mas largo de cada una), con la consulta, y la rutina ya adaptada */
  async function adaptar(app,o,mira){const k=o.rutina,hoja="#iaov .ovcard",EX=app.ev("EX"),antes=Object.fromEntries(Object.keys(localStorage).map(c=>[c,localStorage.getItem(c)])),largo=(a,b)=>EX[b.id].name.length-EX[a.id].name.length;
    app.w.clearSess();app.reiniciarMemoria();app.w.openRoutine(k);await mira("Rutina, con adaptar");
    app.w.iaAdAbrir();expect(app.ev("iaD.modo")).toBe("adaptar");await mira("Adaptar, vacía",hoja);
    app.ev("iaD.texto='No está libre la polea y tengo 30 minutos';iaD.error=IA_MSG.retencion;iaD.tipo='retencion';iaPinta()");await mira("Adaptar, con un aviso",hoja);
    const D=app.w.iaAdDatos(k),mot="No necesita el aparato que hoy está ocupado y trabaja el mismo músculo: así no pierdes lo ganado en las últimas semanas de entrenamiento.",p=[];
    const va=(a,f,mas)=>{if(f)p.push(Object.assign({a:a,id:f.id,o:f.o,de:f.sets,motivo:mot},mas));},l=D.filas.filter(f=>!f.cal).sort(largo),c=l.find(f=>D.perm.some(f.sirve)),b=l.find(f=>f!==c&&f.sets>1),q=l.find(f=>f!==c&&f!==b);
    if(c)va("cambiar",c,{por:D.perm.filter(c.sirve).sort((x,y)=>EX[y].name.length-EX[x].name.length)[0],series:Math.max(1,c.sets)});
    va("series",b,{series:b&&b.sets-1});va("quitar",q);expect(p.length>1).toBe(true);
    app.w.__adp=p;app.ev("iaD.p=__adp;iaD.fase='ver';iaD.error='';iaD.tipo=null;iaD.min=30;iaD.nota='Cambia lo de la polea por mancuernas, baja una serie y recorta el final para acercarte al tiempo que tienes.';iaPinta()");
    app.w.__adp=undefined;expect(app.$$("#iaBody .iaprop").length).toBe(p.length);await mira("Adaptar, con las propuestas",hoja);
    app.ev("iaD.t=-Infinity");app.w.iaAdAplica(p.length-1);expect(app.texto("#iaBody")).toContain("Hecho:");await mira("Adaptar, con una aplicada",hoja);
    app.ev("iaD.dolor=true;iaPinta()");expect(!!app.$("#iaBody [role=note]")).toBe(true);await mira("Adaptar, con la consulta",hoja);
    app.ev("iaD.dolor=false");app.w.iaAdHaz(app.ev("iaD"),p);app.$("#iaov").classList.remove("show");app.ev("iaAlCerrar()");
    expect(!!app.$("#routine .adaptada")).toBe(true);await mira("Rutina, adaptada");
    app.ev("iaAdAntes=null");app.w.clearSess();app.sembrar({__crudo:antes});app.reiniciarMemoria();}

  /* HU-06f: la ficha del guiado con su boton (el de nombre mas largo) y la hoja
     vacia, pensando, con un aviso, con las respuestas (una con dolor) y sin mas
     preguntas por hoy */
  async function tecnica(app,o,mira){const hoja="#iaov .ovcard",EX=app.ev("EX"),antes=Object.fromEntries(Object.keys(localStorage).map(c=>[c,localStorage.getItem(c)]));
    app.w.clearSess();app.reiniciarMemoria();app.w.openRoutine(o.rutina);
    const id=app.w.effList(o.rutina).filter(i=>!EX[i].custom).sort((a,b)=>EX[b].name.length-EX[a].name.length)[0];
    app.w.startRoutine(id);app.ev("gInfoOpen=true");app.abreMas();expect(!!app.$("#masBody .exinfo[open] #iaPregBox button")).toBe(true);await mira("Más, con la pregunta","#masov .ovcard");
    app.w.iaPregAbrir(id);expect(app.ev("iaD.modo")).toBe("pregunta");await mira("Preguntar, vacía",hoja);
    app.ev("iaD.texto='Me molesta el hombro al bajar, ¿lo hago bien?';iaD.dolor=true;iaD.fase='pensando';iaPinta()");await mira("Preguntar, pensando",hoja);
    app.ev("iaD.fase='texto';iaD.error=IA_MSG.retencion;iaD.tipo='retencion';iaPinta()");await mira("Preguntar, con un aviso",hoja);
    app.w.__tur=[{q:"¿Dónde debería notarlo?",r:"Sobre todo en el músculo que trabaja. Si lo notas más en otra parte, baja más despacio y con control.",puntos:["Los pies, firmes en el piso.","La espalda, apoyada todo el recorrido."],dolor:false},
      {q:"Me molesta el hombro al bajar, ¿lo hago bien?",r:"Para este ejercicio por hoy o haz menos series, y consulta si sigue.",puntos:["Descansa antes de probar otra vez."],dolor:true}];
    app.ev("iaD.x.turnos=__tur.slice();iaD.texto='';iaD.dolor=false;iaD.error='';iaD.tipo=null;iaD.fase='ver';iaPinta()");expect(app.$$("#iaBody .iaprop").length).toBe(2);await mira("Preguntar, con las respuestas",hoja);
    app.ev("iaD.x.turnos.push({q:'¿Y mañana?',r:'',puntos:[],dolor:true});iaPinta()");expect(app.$("#iaTexto")).toBe(null);await mira("Preguntar, sin más por hoy",hoja);
    app.w.__tur=undefined;app.$("#iaov").classList.remove("show");app.ev("iaAlCerrar()");app.abreMas();await mira("Más, con las preguntas hechas","#masov .ovcard");await app.cierraMas();
    app.ev("iaPregs={};gInfoOpen=null");app.w.clearSess();app.sembrar({__crudo:antes});app.reiniciarMemoria();}

  /* HU-06d: la tarjeta de Progreso con el boton, pensando, con dos propuestas y
     con una ya aplicada, si los datos dan para dos semanas de registros */
  async function revision(app,mira){const dosis=localStorage.getItem("rp_doses");
    if(app.w.goalPref()==="salud"){app.ajuste("asistente");expect(!!app.$("#iaRevTog")).toBe(true);app.w.iaRevCambia();
      /* con su plan de siempre llega a todo y no hay que sumar: con una serie de pecho cada dia, si (HU-105) */
      ["salud_fuerza_a","salud_equilibrio"].forEach(k=>app.w.setDose(k,"flexiones_pared",{sets:1}));}
    if(!app.w.iaRevDias(app.w.loadLogs()))return;
    tab(app,"progress");expect(!!app.$("#iaRevCaja button")).toBe(true);await mira("Progreso, con la revisión");
    app.ev("iaR.fase='pensando';iaRevPinta()");await mira("Progreso, revisando");app.ev("iaR.fase='boton'");
    const salud=app.w.goalPref()==="salud",D=app.w.iaRevDatos(),p=D.filas.map(f=>({k:f.k,id:f.id,de:f.sets,a:f.sets+(salud?1:-1),
      motivo:"Este músculo ya pasa de su meta de la semana y la marca lleva varias sesiones igual: con una serie menos recuperas mejor y no pierdes lo ganado."})).filter(x=>app.w.iaRevVale(x,D))
      .sort((a,b)=>app.ev("EX")[b.id].name.length-app.ev("EX")[a.id].name.length).slice(0,2);
    expect(p.length).toBe(2);
    /* HU-105: sin nada que proponer, con el resumen y lo que dice la app debajo */
    app.w.iaGuardaAjustes({revision:{semana:app.w.wkKey(new app.w.Date()),obj:app.w.goalPref(),resumen:"El pecho va cerca de su meta, pero la espalda y las piernas se quedaron cortas esta semana.",p:[]}});
    app.ev("iaR.vista=true;iaRevPinta()");expect(app.texto("#iaRevCaja")).toContain("La próxima revisión, desde el lunes.");await mira("Progreso, sin propuestas");
    app.w.iaGuardaAjustes({revision:{semana:app.w.wkKey(new app.w.Date()),obj:app.w.goalPref(),resumen:"El pecho va cerca de su meta, pero la espalda y las piernas se quedaron cortas esta semana.",p:p}});
    app.w.iaRevPinta();expect(app.$$("#iaRevCaja .iaprop").length).toBe(2);await mira("Progreso, con las propuestas");
    app.ev("iaR.t=-Infinity");app.w.iaRevAplica(0);expect(app.texto("#iaRevCaja")).toContain("Hecho: ahora");await mira("Progreso, con una propuesta aplicada");
    if(dosis===null)localStorage.removeItem("rp_doses");else localStorage.setItem("rp_doses",dosis);app.ev("iaRevNuevo()");}

  /* HU-06c: la pantalla de fin con el aviso mas largo y con un comentario al
     limite, con la linea de consulta. Se pinta el estado, sin pedir nada */
  async function comentarioFin(app,mira){
    app.ev("iaF.error=IA_MSG.retencion;iaF.tipo='retencion';iaFinPinta()");expect(app.$$("#iaFinBox button").length).toBe(2);await mira("Fin, con un aviso del asistente");
    app.ev(`iaF.fase="listo";iaF.r={consulta:true,titular:"Buena sesión: subiste en casi todos los ejercicios y mantuviste el ritmo hasta el final",
      puntos:["logro","atencion","proxima_vez"].map(t=>({tipo:t,texto:"En la extensión de tríceps sobre la cabeza en polea repetiste las 12 repeticiones con 142,5 kg en todas las series: la próxima vez busca la misma técnica hasta la última."}))};iaFinPinta()`);
    expect(app.$$("#iaFinBox li").length).toBe(3);await mira("Fin, con el comentario");}

  /* HU-18: la ficha abierta, la hoja con sus rutinas, la rutina con uno
     sustituido y dos ocultos, la hoja de cambio con el original excluido y
     Ajustes con la lista y con la oferta. Al acabar, los datos de antes */
  async function excluidos(app,o,mira){
    app.abreMas();app.$("#masBody .exinfo").open=true;expect(app.texto("#masBody .exinfo")).toContain("No volver a proponer");await mira("Ficha del ejercicio","#masov .ovcard");await app.cierraMas();
    app.$("#guided .gver").click();expect(app.texto("#masTitle")).toBe("Cómo se hace");await mira("Cómo se hace, desde la figura","#masov .ovcard");await app.cierraMas();
    app.w.openExcluir("elevaciones_laterales");expect(app.$$("#swapBody .finlist .setline").length).toBeGreaterThan(2);await mira("No volver a proponer","#swapov .ovcard");
    app.$("#swapov").classList.remove("show");app.w.clearTimer();
    const datos=app.foto(),R=app.ev("ROUTINES")[o.rutina],sin=JSON.parse(JSON.stringify(datos));["rp_session","rp_checks","rp_excluidos"].forEach(k=>{delete sin[k];});
    app.reiniciarMemoria();app.sembrar({__crudo:sin});
    const f=app.w.filasDe(o.rutina),cs=f.filter(x=>(R.swaps||{})[x.origin])[0],oc=f.filter(x=>app.ev("MUSC")[x.id]&&!(R.swaps||{})[x.origin]).slice(-2);
    app.w.jset("rp_excluidos",Object.fromEntries([cs].concat(oc).map(x=>[x.id,{date:"2026-01-01",motivo:"gusto"}])));
    app.w.openRoutine(o.rutina);app.$("#routine .ocultos").open=true;
    expect([app.$$("#routine .expor").length,app.$$("#routine .ocufila").length]).toEqual([1,2]);await mira("Rutina, con excluidos");
    app.w.openSwap(o.rutina,cs.origin);expect(app.texto("#swapBody")).toContain("entre los que no haces");await mira("Cambiar ejercicio, con el original excluido","#swapov .ovcard");
    app.$("#swapov").classList.remove("show");
    app.ajuste("nohago");expect(app.$$("#setNoHago .nohago").length).toBe(3);await mira("Ajustes, con ejercicios que no haces");
    app.$("#setNoHago .nohago button").click();await mira("Aviso de vuelve a tus rutinas","#toast");
    delete sin.rp_excluidos;sin.rp_history=JSON.stringify([{key:"gym_tiron",name:"Tirón",iso:"2026-01-05T12:00:00.000Z",date:"05/01/2026",time:"12:00"}]);
    app.reiniciarMemoria();app.sembrar({__crudo:sin});app.ajuste("nohago");expect(!!app.$("#ofertaVetos")).toBe(true);await mira("Ajustes, con la oferta");
    app.reiniciarMemoria();app.sembrar({__crudo:datos});app.w.openRoutine(o.rutina);app.w.startRoutine(o.cargado);}
  async function recorrido(app,o){
    const p=[],mira=async(que,sel)=>{await app.espera(40);const r=sel?app.$(sel):app.$(".view.active");
      if(!r)throw new Error("no se ve "+que);revisar(app,r).forEach(x=>p.push(que+" · "+x));};
    try{
      tab(app,"home");await mira("Inicio");await mira("Barra inferior","#nav");
      /* HU-84: lo plegado de Inicio (la semana pasada, los grupos), abierto */
      app.$$("#home details").forEach(d=>{d.open=true;});expect(app.$$("#routines details").length).toBeGreaterThan(1);await mira("Inicio, desplegado");
      /* la pantalla de primera vez (HU-58) sale con el telefono vacio: tal
         cual sale y con las dos respuestas, que en casa abren el campo de
         las mancuernas. Despues, los datos de este juego como estaban */
      const datos=app.foto();app.sembrar({});tab(app,"home");
      expect(app.$("#bienvenida").classList.contains("show")).toBe(true);
      await mira("Primera vez","#bienvenida");
      app.w.bvElige("goal","salud");app.w.bvElige("material","casa");app.$("#bvPesos").value="1.25 2.5 3.75 5";
      await mira("Primera vez, en casa","#bienvenida");
      /* HU-66: la pista de la primera sesion guiada, bajo la barra */
      app.$("#bienvenida").classList.remove("show");app.w.openRoutine(o.rutina);app.w.startRoutine(o.cargado);
      expect(!!app.$("#guided .gpista")).toBe(true);await mira("Guiado, primera vez");
      app.sembrar({__crudo:datos});app.reiniciarMemoria();
      /* el recorrido entra en la serie 1: sin las que el juego trae hechas hoy de ese ejercicio */
      const ses=app.leer("rp_session");if(ses&&ses.log&&ses.log[o.cargado]){delete ses.log[o.cargado];localStorage.setItem("rp_session",JSON.stringify(ses));}
      tab(app,"home");app.w.openRoutine(o.rutina);await mira("Rutina");
      app.w.startRoutine(o.cargado);expect(app.ev("steps[stepi].id")).toBe(o.cargado);await mira("Guiado");
      /* HU-33: la nota de hoy con sus 120 caracteres, y lo que dice debajo antes de la primera serie */
      const nh=app.abreMas().querySelector("#notaHoy");nh.value=("Asiento en 4, respaldo en la segunda muesca, agarre neutro y "+"codos".repeat(12)).slice(0,120);nh.dispatchEvent(new app.w.Event("input"));
      expect(app.texto("#notaPie")).toContain("no se guarda");await mira("Más, con la nota de hoy","#masov .ovcard");
      /* HU-83: la hoja con todo abierto */
      app.$("#masBody .exinfo").open=true;const ci=app.$("#incchip");if(ci)ci.click();const gc=app.$("#masBody .last.tap");if(gc)gc.click();await mira("Más, con todo abierto","#masov .ovcard");await app.cierraMas();
      /* HU-24: la pastilla de la ultima vez en su caso mas largo, con el nombre de otra rutina */
      const lg=app.leer("rp_logs"),otra=Object.assign({},lg);otra[o.cargado]=[{date:"2019-01-07",k:"postura_movilidad",sets:[{w:142.5,reps:12},{w:142.5,reps:12}]}];
      const conOtra=async(raiz,que,sel)=>{app.w.jset("rp_logs",otra);app.w.renderStep();if(sel)app.abreMas();expect(app.texto(raiz+" .previo")).toContain("(en ");await mira(que,sel);
        if(sel)await app.cierraMas();app.w.jset("rp_logs",lg||{});app.w.renderStep();};
      await conOtra("#masBody","Más, la última vez en otra rutina","#masov .ovcard");
      /* el campo ocupa el sitio de la cifra: la mas larga que puede tener
         el peso cabe entera; una mas larga se desplaza dentro (lo mira el
         stepper) */
      app.w.editNum("w");app.$("#numin").value=LARGA;
      await mira("Guiado, escribiendo el peso");app.w.renderStep();
      app.$("#guided .gbtn.go").click();
      await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");await mira("Descanso");
      /* HU-66: la flecha en el descanso vuelve a esa serie, para corregirla */
      app.w.guidedBack();expect(!!app.$("#guided .last.corrige")).toBe(true);await mira("Guiado, corrigiendo con la flecha");
      await app.espera(320);app.calma();app.$("#guided .gbtn.go").click();await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
      app.w.toast(app.w.ic("trophy","sm")+" Récord en Prensa inclinada: <b>142.5 kg × 12</b>");await mira("Aviso flotante","#toast");
      app.w.skipRest();app.calma();await mira("Guiado, segunda serie");await conOtra("#guided","Guiado, la última vez en otra rutina");
      const v=app.$("#guided .setline .v");expect(!!v).toBe(true);v.click();
      expect(app.$$("#guided .setin").length).toBeGreaterThan(0);await mira("Guiado, corrigiendo una serie");
      app.w.renderStep(true);app.w.editExNote(o.cargado);await mira("Nota fija","#planov .ovcard");app.$("#planov").classList.remove("show");
      /* HU-19: la hoja de cambiar el ejercicio, con sus dos pasos y el aviso de las series hechas */
      const con=app.w.filasDe(o.rutina).map(app.w.huecoDe).find(h=>app.w.candidatosCambio(o.rutina,h).length&&app.w.candidatosCambio(o.rutina,h)[0]!==h);
      app.w.openSwap(o.rutina,con);await mira("Cambiar ejercicio","#swapov .ovcard");
      app.w.pideCambio(o.rutina,app.w.origenDe(o.rutina,o.cargado),app.ev("Object.keys(EX).sort((a,b)=>EX[b].name.length-EX[a].name.length)[0]"));expect(app.texto("#swapBody")).toContain("ya hecha");await mira("Cambiar ejercicio, hoy o siempre","#swapov .ovcard");
      app.$("#swapov").classList.remove("show");
      await excluidos(app,o,mira);
      /* HU-65: «Lo que queda» desde el contador, y descartar con su confirmacion */
      app.$("#guided .gcount").click();await mira("Lo que queda","#planov .ovcard");app.$("#planov").classList.remove("show");
      app.w.openFinish();await mira("Hoja de finalizar","#finov .ovcard");
      app.w.pideDescartar();await mira("Hoja de finalizar, descartar","#finov .ovcard");app.$("#finov").classList.remove("show");
      /* al final con pendientes (HU-65), con sus nombres enteros */
      app.w.alFinal();expect(app.$$("#guided .finlist .setline").length).toBeGreaterThan(1);await mira("Lo que falta, al final");
      app.w.finish();await mira("Fin de la rutina");await comentarioFin(app,mira);
      tab(app,"history");
      const h=app.leer("rp_history");
      if(h&&h.length){const d=h[0].date.split("/");app.w.calPick(d[2]+"-"+d[1]+"-"+d[0]);
        const s=app.$("#histBody .dayblock .hitem");if(s)s.click();}
      await mira("Calendario");
      /* HU-33: el dia con la nota de hoy, y su correccion */
      app.w.calPick(app.w.today());app.$$("#histBody .daydet").forEach(d=>d.classList.add("open"));
      expect(!!app.$("#histBody .ddnota")).toBe(true);await mira("Calendario, con una nota");
      app.$("#histBody .ddrow:has(+.ddnota) .ddfix").click();await mira("Corregir series, con nota","#planov .ovcard");app.$("#planov").classList.remove("show");
      app.w.calPick(app.w.today());app.w.openCalLog();await mira("Hoja de registrar rutina","#planov .ovcard");
      app.w.calLogPick("cuello_rostro");await mira("Aviso de rutina registrada","#toast");app.w.calLogDeshace();
      /* HU-26: la hoja de actividad, con su error, y el dia con una intensa */
      app.w.openActLog();app.w.actGuarda();expect(app.texto("#actErr").length).toBeGreaterThan(0);await mira("Hoja de registrar actividad","#planov .ovcard");
      app.w.actElige("tipo","otra");app.w.actElige("int","intensa");app.$("#actMin").value="300";app.w.actGuarda();
      app.$("#planov").classList.remove("show");expect(app.$$("#histBody .actblock").length).toBe(1);await mira("Calendario, con una actividad");
      /* sin soltar la guarda de guardar la actividad, la pestaña no recibe el toque y se miraba Calendario */
      app.ev("sordoT=-Infinity");tab(app,"progress");expect(app.activa()).toBe("progress");
      /* cada vista, como sale y con todo desplegado (HU-81) */
      for(const v of ["resumen","cuerpo","ejercicios"]){app.progreso(v);await mira("Progreso, "+v);
        app.$$("#progBody details").forEach(d=>{d.open=true;});await mira("Progreso, "+v+", desplegado");}
      app.reiniciarMemoria();app.progreso("ejercicios");
      /* HU-30: la lista entera, y la ficha de uno con peso y la de uno solo con visto */
      const mas=app.$("#ejHechos .vertodas");if(mas){mas.click();await mira("Progreso, con todos los ejercicios");}
      const LG=app.leer("rp_logs")||{},ids=Object.keys(LG).filter(id=>LG[id].length),series=id=>LG[id].filter(r=>(r.sets||[]).length);
      for(const id of [ids.find(id=>series(id).some(r=>r.sets.some(s=>s.w>0))),ids.find(id=>!series(id).length)].filter(Boolean)){
        app.w.openFicha(app.$$("#ejHechos .prrow").find(f=>f.dataset.ex===id));await mira("Ficha de "+id,"#planov .ovcard");
        app.$("#planov").classList.remove("show");app.ev("fichaCierra()");}
      app.ev("ejTodos=false;sordoT=-Infinity");
      for(const t of app.ajustes()){app.ajuste(t);await mira("Ajustes · "+t);}app.ajuste();await mira("Ajustes");
      await asistente(app,o,mira);
      tab(app,"home");app.w.openPlan(0);await mira("Hoja del plan","#planov .ovcard");app.$("#planov").classList.remove("show");
      app.w.openHoy();await mira("Hoja de otra rutina hoy","#planov .ovcard");app.$("#planov").classList.remove("show");
      /* HU-21: con grupos ocultos, las tres listas llevan su enlace */
      app.w.cambiaGrupo("Gimnasio");app.w.renderHome();expect(!!app.$("#routines .vertodas")).toBe(true);await mira("Inicio, con un grupo oculto");
      app.w.openPlan(0);await mira("Hoja del plan, con un grupo oculto","#planov .ovcard");app.$("#planov").classList.remove("show");
      app.w.cambiaGrupo("Gimnasio");app.w.renderHome();
      app.ev('copia={rp_history:"[]"}');app.w.openImport("2019-09-28T12:00:00.000Z");await mira("Hoja de importar","#planov .ovcard");app.$("#planov").classList.remove("show");
      app.w.toast(app.w.ic("checkc","sm")+" Copia lista: mi-rutina-2026-10-28.json");await mira("Aviso de copia lista","#toast");
      app.w.openRoutine(o.rutina);app.w.openAddEx(o.rutina);await mira("Hoja de agregar ejercicio","#swapov .ovcard");
      app.ev("sordoT=-Infinity");app.$("#addList .chip[data-ex]").click();await mira("Ficha antes de agregar","#planov .ovcard");app.$("#planov").classList.remove("show");app.ev("fichaCierra();sordoT=-Infinity");
      app.w.openCustomForm(o.rutina);await mira("Ejercicio propio","#swapov .ovcard");app.$("#swapov").classList.remove("show");
    }finally{app.sembrar(o.semilla);app.reiniciarMemoria();tab(app,"home");}
    return p;}

  /* el humo de HU-55: cada ancho con la letra de serie y al 130 % */
  function humoLetra(o){
    [320,375,430].forEach(ancho=>[100,130].forEach(pct=>{
      test("a "+ancho+" px con la letra al "+pct+" %: las pantallas principales sin cortes ni solapes",async app=>{
        await telefono(app,ancho,pct);
        try{expect(await recorrido(app,o)).toEqual([]);}finally{deVuelta(app);}});}));}

  escenario("Letra grande · sin datos",F.vacio,()=>{
    test("el viewport deja ampliar con pellizco: sin user-scalable=no ni maximum-scale",app=>{
      const m=app.$$('meta[name="viewport"]');
      expect(m).toHaveLength(1);
      const v=m[0].getAttribute("content");
      expect(v).toContain("width=device-width");
      expect(v).toContain("initial-scale=1");
      expect(v).not.toMatch(/user-scalable\s*=\s*(no|0)/i);
      expect(v).not.toMatch(/maximum-scale/i);
      expect(v).not.toMatch(/minimum-scale/i);});
    test("pide la letra del sistema: meta text-scale y la raiz sin tamaño propio",async app=>{
      expect(app.$('meta[name="text-scale"]').getAttribute("content")).toBe("scale");
      /* si la app fijara el tamaño de <html>, 1rem dejaria de ser la letra
         del telefono y nada creceria: la raiz mide lo que diga el navegador */
      expect(px(app,app.doc.documentElement)).toBe(16);
      app.doc.documentElement.style.fontSize="20px";
      try{expect(px(app,app.doc.body)).toBe(17.5);}finally{deVuelta(app);}
      expect(px(app,app.doc.body)).toBe(14);});
    test("la escala de DISENO 3 sigue en sus px con la letra de serie y crece entera al 130 %",async app=>{
      const raiz=app.w.getComputedStyle(app.doc.documentElement);
      Object.keys(ESCALA).forEach(t=>{
        expect(raiz.getPropertyValue(t)).toContain("rem");
        expect(token(app,t)).toBeCloseTo(ESCALA[t],2);});
      await telefono(app,400,130);
      try{Object.keys(ESCALA).forEach(t=>expect(token(app,t)).toBeCloseTo(ESCALA[t]*1.3,2));}
      finally{deVuelta(app);}});
    test("ningun tamaño de letra fijo en px en el CSS",app=>{
      const malos=[],ver=rs=>[...rs].forEach(r=>{if(r.cssRules)ver(r.cssRules);
        if(!r.style)return;
        ["font-size","font"].forEach(p=>{const v=r.style.getPropertyValue(p);if(/\d(\.\d+)?px/.test(v))malos.push(r.selectorText+" {"+p+":"+v+"}");});
        /* la escala va en rem; el unico px es el suelo de 16 de --t-campo */
        [...r.style].filter(p=>/^--t-/.test(p)).forEach(p=>{const v=r.style.getPropertyValue(p);
          if(p==="--t-barra"){if(!/^\s*min\(var\(--t-2xs\),\s*4\.7cqw\)\s*$/.test(v))malos.push(p+": "+v);return;}   /* el unico tope, el de los nombres de la barra (HU-119) */
          if(p==="--t-campo"?!/^\s*max\(16px,\s*var\(--t-md\)\)\s*$/.test(v):/px/.test(v))malos.push(r.selectorText+" {"+p+":"+v+"}");});});
      [...app.doc.styleSheets].forEach(s=>ver(s.cssRules));
      expect(malos).toEqual([]);});
    test("todo tamaño de letra del CSS es un paso de la escala, ni px ni rem sueltos",app=>{
      /* la prueba de arriba no ve un calc(1.5rem) escrito a mano: crece con
         la letra, pero queda fuera de los once pasos de DISENO 3 */
      const PASO=/^var\(--t-(mega|display|xl|title|lg|md|lead|base|sm|xs|2xs|campo|barra)\)$/;
      const malos=[];let vistos=0;
      const ver=rs=>[...rs].forEach(r=>{if(r.cssRules)ver(r.cssRules);if(!r.style)return;
        const v=r.style.getPropertyValue("font-size").trim();if(!v)return;vistos++;
        if(v!=="inherit"&&!PASO.test(v))malos.push(r.selectorText+" {font-size:"+v+"}");});
      [...app.doc.styleSheets].forEach(s=>ver(s.cssRules));
      expect(vistos).toBeGreaterThan(100);
      expect(malos).toEqual([]);});
    test("los controles no amplian con doble toque y la pagina se sigue pudiendo pellizcar",async app=>{
      /* touch-action:manipulation quita solo el doble toque para ampliar: dos
         toques rapidos en − o + son dos toques. En la pagina, nada: el
         pellizco y el doble toque sobre el texto siguen */
      const ta=el=>app.w.getComputedStyle(el).touchAction,malos=[];let vistos=0;
      const mira=que=>app.$$('.view.active button,.view.active [role="button"],.view.active [role="checkbox"],.view.active [role="switch"],#nav button')
        .filter(e=>e.getClientRects().length).forEach(e=>{vistos++;
          if(ta(e)!=="manipulation")malos.push(que+" · "+e.tagName.toLowerCase()+"."+[...e.classList].join(".")+": "+ta(e));});
      try{tab(app,"home");mira("Inicio");
        app.w.openRoutine("gym_empuje");mira("Rutina");
        app.w.startRoutine("press_banca_db");mira("Guiado");
        expect(app.$$("#guided .sq").length).toBeGreaterThan(3);
        app.ajustes().concat(null).forEach(t=>{app.ajuste(t);mira("Ajustes · "+(t||"lista"));});}
      finally{app.sembrar({});app.reiniciarMemoria();tab(app,"home");}
      expect(vistos).toBeGreaterThan(30);
      expect(malos).toEqual([]);
      [app.doc.documentElement,app.doc.body,app.$(".view.active"),app.$(".view.active h1")].forEach(e=>expect(ta(e)).toBe("auto"));});
    test("iOS: con su letra de serie (17 px) y --fk la escala mide lo mismo que en Android",async app=>{
      /* el bloque existe y solo aplica en iOS: Safari de escritorio no tiene
         -webkit-touch-callout y alli la fuente del sistema mide 13 px */
      const bloques=[];const ver=rs=>[...rs].forEach(r=>{if(r.conditionText!=null&&/apple-system-body/.test(r.conditionText))bloques.push(r);
        if(r.cssRules)ver(r.cssRules);});
      [...app.doc.styleSheets].forEach(s=>ver(s.cssRules));
      expect(bloques).toHaveLength(1);
      expect(bloques[0].conditionText).toContain("-webkit-touch-callout");
      expect(bloques[0].cssText).toContain("--fk: .9412");
      /* lo que hace ese bloque en un iPhone: raiz a 17 px y --fk de iOS */
      const h=app.doc.documentElement;h.style.fontSize="17px";h.style.setProperty("--fk",".9412");
      try{Object.keys(ESCALA).forEach(t=>expect(Math.abs(token(app,t)-ESCALA[t])).toBeLessThan(.05));
        /* y con la letra de iOS al maximo sin accesibilidad (23 px) crece un 35 % */
        h.style.fontSize="23px";expect(token(app,"--t-base")).toBeCloseTo(14*23/17,1);}
      finally{deVuelta(app);}});
    test("los campos de texto nunca bajan de 16 px: iOS no amplia la pantalla al enfocarlos",async app=>{
      /* con maximum-scale fuera, un campo de menos de 16 px vuelve a provocar
         el zoom al tocarlo; con la letra del sistema por debajo de la de
         serie tampoco deben bajar */
      await telefono(app,375,87.5);
      const vistos=[];
      try{
        const mide=que=>app.$$("input,select,textarea").filter(i=>i.getClientRects().length&&!/checkbox|file/.test(i.type))
          .forEach(i=>vistos.push([que+" "+(i.id||i.className||i.type),px(app,i)]));
        ["material","asistente","recordatorios"].forEach(t=>{app.ajuste(t);mide("Ajustes");});
        tab(app,"progress");["resumen","ejercicios","cuerpo"].forEach(v=>{app.progreso(v).querySelectorAll("details").forEach(d=>{d.open=true;});mide("Progreso, "+v);});
        app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");app.w.editNum("w");mide("Guiado");app.w.renderStep();
        app.w.adjW(1);app.w.logSet();await app.espera(400);app.w.skipRest();app.$("#guided .setline .v").click();mide("Serie");
        app.w.openAddEx("gym_empuje");mide("Agregar");
        app.w.openCustomForm("gym_empuje");mide("Propio");app.$("#swapov").classList.remove("show");
      }finally{deVuelta(app);app.sembrar({});app.reiniciarMemoria();tab(app,"home");}
      expect(vistos.length).toBeGreaterThan(12);
      expect(vistos.filter(v=>v[1]<16)).toEqual([]);});
    humoLetra({semilla:F.vacio,rutina:"gym_empuje",cargado:"press_banca_db"});
  });

  escenario("Letra grande · gimnasio con seis semanas de historial",F.dueno,()=>{
    test("todo el texto de las seis pantallas crece con la letra del sistema, sin excepciones",async app=>{
      /* mismo render dos veces: con la letra de serie y al 130 %. Cada elemento
         con texto propio tiene que crecer un 30 %; uno escrito en px, o un
         boton con la letra del navegador (13,33 px), se quedaria igual */
      const pantallas=[["Inicio",()=>tab(app,"home")],["Rutina",()=>app.w.openRoutine("gym_pierna")],
        ["Guiado",()=>app.w.startRoutine("prensa_inclinada")],["Calendario",()=>tab(app,"history")],
        ["Progreso",()=>{tab(app,"progress");app.progreso("resumen");}],["Progreso, ejercicios",()=>app.progreso("ejercicios")],["Progreso, cuerpo",()=>app.progreso("cuerpo")],
        ["Ajustes",()=>app.ajuste()]].concat(app.ajustes().map(t=>["Ajustes · "+t,()=>app.ajuste(t)]));
      const tamanos=()=>{const v=app.$(".view.active");return [...v.querySelectorAll("*"),...app.$$("#nav *")]
        .filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()))
        .map(e=>[e.tagName.toLowerCase()+"."+[...e.classList].join(".")+" «"+e.textContent.trim().slice(0,20)+"»",px(app,e)]);};
      const fallos=[];let total=0;
      try{for(const [nom,ir] of pantallas){
        await telefono(app,400,100);ir();const a=tamanos();
        await telefono(app,400,130);ir();const b=tamanos();
        expect(b.length).toBe(a.length);total+=a.length;
        a.forEach((x,i)=>{const k=b[i][1]/x[1];if(Math.abs(k-1.3)>.02)fallos.push(nom+" · "+x[0]+": "+x[1]+" → "+b[i][1]+" px");});}}
      finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
      expect(total).toBeGreaterThan(300);
      expect(fallos).toEqual([]);});
    test("a 320 px y 200 % la barra de abajo cabe y la pagina no se ensancha",async app=>{
      try{await telefono(app,320,200);
        for(const v of ["home","history","progress","settings"]){tab(app,v);
          /* la letra es la del sistema, y cada equipo tiene la suya: se mide el exceso, y no el ancho exacto */
          const fin=Math.max.apply(null,app.$$("#nav .tab").map(b=>b.getBoundingClientRect().right)),
            t=app.$("#"+v+" .bar .ttl"),ttl=t?t.scrollWidth-t.clientWidth:0;
          expect({v,barra:Math.max(0,Math.round(fin-320)),titulo:ttl}).toEqual({v,barra:0,titulo:0});}
        /* con la letra del equipo y con una mas ancha: en unos cabia y en otros no */
        for(const ls of ["","*{letter-spacing:.1em!important}","*{letter-spacing:.2em!important}"]){const st=app.doc.createElement("style");st.textContent=ls;app.doc.head.appendChild(st);
          /* en la lista la tarjeta recorta lo que se sale: se mira cada nombre y cada valor */
          try{app.ajuste();expect([ls,app.$$("#setBody .ajfila :is(.n,.v,.x)").filter(e=>e.getBoundingClientRect().right>e.closest(".ajfila").getBoundingClientRect().right-14).map(e=>e.textContent)]).toEqual([ls,[]]);
            for(const t of app.ajustes()){app.ajuste(t);const h=app.$("#setBar h1"),d=app.doc.documentElement;
            expect([ls,t,h.scrollWidth<=h.clientWidth,d.scrollWidth<=d.clientWidth]).toEqual([ls,t,true,true]);}}finally{st.remove();}}}
      finally{deVuelta(app);}});
    test("a 320 px y 200 % el título de la tarjeta de hoy cabe en ella, con cualquier rutina y en descanso",async app=>{
      const plan=app.w.loadPlan();
      try{await telefono(app,320,200);tab(app,"home");
        for(const v of ["rest",null].concat(Object.keys(app.ev("ROUTINES")))){app.w.jset("rp_plan",Array(7).fill(v));app.w.renderHome();
          const t=app.$("#todayCard .tt");if(t)expect({v,sale:Math.max(0,t.scrollWidth-t.clientWidth)}).toEqual({v,sale:0});}}
      finally{app.w.jset("rp_plan",plan);deVuelta(app);app.w.renderHome();}});
    /* HU-119: «Inici/o», «Calendar/io». El nombre crece hasta donde los cuatro caben enteros con el entrenador al lado, y ahí se queda */
    test("a 320 y 360 px y hasta el 200 % los cuatro nombres de la barra se leen enteros, en una línea y dentro, con el entrenador puesto (HU-119)",async app=>{
      const W=app.w,mal=[],r=app.doc.createRange(),letra={};W.localStorage.setItem("ia_clave","sk-ant-de-mentira");W.iaRefresca();
      try{expect(app.$("#nav .entrb").hidden).toBe(false);
        for(const an of [320,360])for(const pct of [100,130,160,200])for(const v of ["home","history","progress","settings"]){await telefono(app,an,pct);tab(app,v);const que=an+" "+pct+" "+v;
          app.$$("#nav .tab").forEach(b=>{r.selectNodeContents(b.lastChild);const c=[...r.getClientRects()].filter(q=>q.width>.5),m=b.getBoundingClientRect(),t=b.textContent.trim();letra[an+" "+pct]=px(app,b);
            if(c.length!==1)mal.push(que+": «"+t+"» en "+c.length+" líneas");
            if(c[0].left<m.left-.5||c[c.length-1].right>m.right+.5)mal.push(que+": «"+t+"» se sale de su botón");
            if(m.left<0||m.right>an+.5||m.height<44||m.width<44)mal.push(que+": «"+t+"» "+[m.left,m.right,m.width,m.height].map(Math.round));
            if((b.dataset.v===v)!==(b.getAttribute("aria-current")==="page")||(b.dataset.v===v)===(W.getComputedStyle(b).backgroundColor==="rgba(0, 0, 0, 0)"))mal.push(que+": «"+t+"» no dice si es la de ahora");});}
        /* en el riel de la izquierda (desde 640 px) no hay tope: van uno bajo otro */
        for(const pct of [100,200]){await telefono(app,820,pct);expect(px(app,app.$("#nav .tab"))).toBe(pct/10);}
        /* hasta el 130 % es la de siempre; de ahí en adelante crece y no vuelve atrás */
        for(const an of [320,360]){expect([letra[an+" 100"],letra[an+" 130"]]).toEqual([10,13]);expect(letra[an+" 200"]>=letra[an+" 160"]&&letra[an+" 160"]>13).toBe(true);}}
      finally{W.localStorage.removeItem("ia_clave");W.iaRefresca();deVuelta(app);tab(app,"home");}
      expect(mal).toEqual([]);});
    /* HU-119: las palabras de cada pantalla, enteras. Con guion solo puede ir la que no cabe ni sola en su línea: de doce letras o más,
       y donde el CSS deja ponerlo. Se mira todo lo que hay a la vista, no una lista de sitios */
    const enteras=(app,que,raiz,mal)=>{const W=app.w,r=app.doc.createRange(),w=app.doc.createTreeWalker(raiz,W.NodeFilter.SHOW_TEXT);let n,vistas=0;
      while(n=w.nextNode()){const e=n.parentElement;if(!n.data.trim()||!e.getClientRects().length||e.closest(".soloVoz,script,style,svg,textarea,select"))continue;const cs=W.getComputedStyle(e);if(cs.visibility==="hidden")continue;
        const re=/[^\s\u00a0\-–—/·]+/g;for(let m;m=re.exec(n.data);){r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);vistas++;
          const c=[...r.getClientRects()].filter(q=>q.width>.5);if(c.length<2||Math.max(...c.map(q=>q.top))-Math.min(...c.map(q=>q.top))<c[0].height/2)continue;
          if(m[0].length<12||cs.hyphens!=="auto")mal.push(que+": «"+m[0]+"» de «"+n.data.trim().slice(0,30)+"»");}}
      const d=app.doc.documentElement;if(d.scrollWidth>d.clientWidth+1)mal.push(que+": la página se sale "+(d.scrollWidth-d.clientWidth)+" px");return vistas;};
    test("a 320 y 360 px y al 160 y 200 % ninguna palabra se parte: rutina, editor, calendario, ajustes, progreso, biblioteca y avisos; y al 130 %, los ejercicios (HU-119)",async app=>{
      const W=app.w,antes=app.foto(),mal=[],act=()=>app.$(".view.active"),suelta=()=>app.ev("sordoT=hojaT=-Infinity");let vistas=0;const ve=(q,r)=>{vistas+=enteras(app,q,r||act(),mal);};
      await W.bibCarga();
      const DIAS=q=>{W.show("history");W.renderHistory();for(const d of [2,5,7]){W.calPick(W.dOffset(d));app.$$("#calDay .hitem[aria-expanded]").forEach(b=>b.click());ve(q+"día "+d,app.$("#calDay"));}};
      try{for(const an of [320,360]){const q=an+"/130 ";await telefono(app,an,130);
          for(const k of ["gym_empuje","gym_tiron","postura_completa","cuello_rostro"]){W.show("home");W.openRoutine(k,true);if(an===320)ve(q+k,app.$("#routine .bar"));app.$$("#routine .ex:not(.off)").forEach(e=>ve(q+k,e));   /* las opcionales llevan además su «+»: con la letra más ancha «mancuernas» no cabe ahí ni sola */
W.openEditor(k,null,true);ve(q+"editor "+k);}DIAS(q);}
        for(const [an,pct] of [[320,160],[320,200],[360,160],[360,200]]){const q=an+"/"+pct+" ";await telefono(app,an,pct);W.show("home");W.renderHome();ve(q+"inicio");
          for(const k of ["gym_empuje","gym_pierna","postura_movilidad","salud_fuerza_a","salud_equilibrio","cuello_rostro"]){W.show("home");W.openRoutine(k,true);ve(q+k);W.openEditor(k,null,true);ve(q+"editor "+k);}
          DIAS(q);ve(q+"calendario",app.$("#history .bar"));W.show("settings");W.verAjuste(null);ve(q+"ajustes",app.$("#setBody"));for(const t of app.$$("#setBody .ajfila[data-t]").map(f=>f.dataset.t)){W.verAjuste(t);ve(q+"ajuste "+t,app.$("#setBody"));}W.verAjuste(null);
          tab(app,"progress");for(const v of ["resumen","ejercicios","cuerpo"]){app.progreso(v);app.$$("#progBody details").forEach(d=>{d.open=true;});await app.espera(20);ve(q+"progreso "+v);}
          if(!app.$("#swapov.show")){W.show("home");W.openRoutine("gym_empuje",true);suelta();W.openAddEx("gym_empuje");}   /* una vez: cerrarla en cada medida gasta el historial, y Chrome lo frena */
          ve(q+"agregar",app.$("#swapBody"));for(const b of ["press","elevaciones","desplazamiento","contractora","encogimientos","hiperextension","diafragmatica"]){app.$("#addq").value=b;W.addExList("gym_empuje");ve(q+"agregar "+b,app.$("#swapBody"));}
          for(const t of ["Semana de descanso puesta","Serie borrada","Elevaciones laterales fuera de la rutina","Hiperextensión en banco romano fuera de la rutina"]){
            W.toast(W.ic("checkc","sm")+'<span class="tmsg">'+t+'</span><button type="button" class="tact">Deshacer</button>',9000,()=>{});ve(q+"aviso",app.$("#toast"));
            const a=app.$("#toast").getBoundingClientRect(),b=app.$("#toast .tact").getBoundingClientRect();if(b.right>a.right-8||b.bottom>a.bottom-8||a.right>an)mal.push(q+"«Deshacer» se sale del aviso");}
          W.toastFuera();}}
      finally{deVuelta(app);suelta();W.toastFuera();if(app.$("#swapov.show")){W.closeSwap();await app.hasta(()=>!app.$("#swapov.show"),3000,"que se cierre la hoja");}suelta();W.show("home");app.sembrar({__crudo:antes});}
      expect(vistas).toBeGreaterThan(4000);expect(mal).toEqual([]);});
    /* HU-109: lo que no cabe se parte, y con la letra al doble partia palabras de todos los dias, letra a letra */
    test("a 320 y 360 px y al 200 % ninguna palabra corriente se parte: el aviso de copia, las rutinas, la serie y su contador",async app=>{
      const W=app.w,antes=app.foto(),mal=[],r=app.doc.createRange(),
        mira=(que,...ss)=>ss.forEach(s=>{const es=app.$$(s).filter(e=>e.getClientRects().length);if(!es.length)mal.push(que+": no está "+s);
          es.forEach(e=>{const w=app.doc.createTreeWalker(e,W.NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const re=/[^\s\u00a0·—–-]+/g;for(let m;m=re.exec(n.data);){r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);
            if(new Set([...r.getClientRects()].filter(q=>q.width>.5).map(q=>Math.round(q.top))).size>1)mal.push(que+": «"+m[0]+"» en "+s);}}
            if(e.scrollWidth>e.clientWidth+1)mal.push(que+": se sale "+s+" «"+e.textContent.trim().slice(0,30)+"»");});});
      try{W.jset("rp_lastexport",W.dOffset(20));
        for(const an of [320,360]){await telefono(app,an,200);tab(app,"home");W.renderHome();app.$$("#home details").forEach(d=>{d.open=true;});await app.espera(30);
          mira(an+" inicio",".bknag",".rlist .nm",".rlist .ds");
          for(const [k,id] of [["gym_pierna","hiperextension_banco"],["gym_pierna","curl_femoral_sentado"],["postura_movilidad","bisagra_cadera_pie"]]){
            W.show("home");W.openRoutine(k);W.startRoutine(id);app.calma();await app.espera(30);mira(an+" "+id,"#guided .gcount","#guided .exname",...(k==="gym_pierna"?[]:["#guided .target"]));}}}
      finally{deVuelta(app);W.show("home");app.sembrar({__crudo:antes});}
      expect(mal).toEqual([]);});
    test("las etiquetas de las curvas (SVG) crecen con la letra y su margen tambien",async app=>{
      const curva=()=>{tab(app,"progress");app.progreso("cuerpo");const s=app.$$("#progBody .chartcard svg").find(x=>x.querySelector("text"));
        return {h:parseFloat(s.getAttribute("height")),f:[...s.querySelectorAll("text")].map(t=>parseFloat(t.getAttribute("font-size")))};};
      const a=curva();
      await telefono(app,400,130);
      let b;try{b=curva();}finally{deVuelta(app);tab(app,"home");}
      expect(a.f.length).toBeGreaterThan(1);
      a.f.forEach((f,i)=>expect(b.f[i]).toBeCloseTo(f*1.3,1));
      /* la curva gana el alto de las etiquetas mas grandes, no lo pierde */
      expect(b.h).toBeGreaterThan(a.h);});
    test("el riel de la semana: nombres con la letra de serie; cuando ya no caben ni cuatro letras, la sigla de cada rutina, y un icono en el descanso y sin asignar; en dos filas caben más tiempo",async app=>{
      const ve=(t,c)=>{const x=t.querySelector("."+c);return !!x&&x.getClientRects().length>0;},
        riel=()=>app.$$("#weekCard .day .tag").map(t=>(ve(t,"tx")?"texto":"")+(ve(t,"ab")?"sigla":"")+(ve(t,"ic")?"icono":""));
      try{await telefono(app,375,100);expect(riel()).toEqual(Array(7).fill("texto"));
        await telefono(app,320,100);expect(riel()).toEqual(Array(7).fill("texto"));
        const SG=["sigla","sigla","sigla","icono","sigla","icono","icono"];
        await telefono(app,360,130);expect(riel()).toEqual(SG);
        /* a 320 px van en dos filas (HU-110): con la columna de 71 px el nombre cabe al 130 %, y al 200 % ya no */
        await telefono(app,320,130);expect(riel()).toEqual(Array(7).fill("texto"));
        await telefono(app,320,200);expect(riel()).toEqual(SG);
        await telefono(app,430,130);expect(riel()).toEqual(Array(7).fill("texto"));}
      finally{deVuelta(app);}
      /* el nombre sigue ahi para quien lo necesite: la hoja del plan lo dice entero */
      expect(app.texto("#weekCard .day .tag .tx")).toBe("Empuje");});
    test("el nombre de cada día se lee entero en el riel (también «Descanso»), siempre que el riel lleve texto",async app=>{
      const mal=[];
      try{for(const [w,pct] of [[320,100],[320,130],[360,100],[375,100],[390,100],[430,130]]){await telefono(app,w,pct);
          const ks=Object.keys(app.ev("ROUTINES")).concat("rest","next:gym");
          for(let i=0;i<ks.length;i+=7){app.w.jset("rp_plan",[0,1,2,3,4,5,6].map(j=>ks[i+j]||null));app.w.renderWeek();
            app.$$("#weekCard .day .tag").forEach(x=>{const tx=x.querySelector(".tx");expect(tx.getClientRects().length).toBeGreaterThan(0);
              if(x.scrollWidth>x.clientWidth||x.scrollHeight>x.clientHeight+1)mal.push(w+" px al "+pct+" %: "+tx.textContent+" "+x.scrollWidth+" en "+x.clientWidth);});}}}
      finally{app.sembrar(F.dueno);deVuelta(app);}
      expect(mal).toEqual([]);});
    test("cada día de «Tu semana» y de «¿Qué días entrenas?» mide 44 px o más, sin que nada se salga (HU-110)",async app=>{
      const mal=[],d=app.doc.documentElement,mide=(q,s)=>{const l=app.$$(s),filas=[...new Set(l.map(b=>Math.round(b.getBoundingClientRect().top)))];expect([q,l.length]).toEqual([q,7]);
        l.forEach((b,i)=>{const r=b.getBoundingClientRect();if(r.width<44||r.height<44||r.left<0||r.right>d.clientWidth)mal.push([q,s,i,r.left,r.width,r.height].join(" "));});
        if(d.scrollWidth>d.clientWidth)mal.push(q+" se sale "+d.scrollWidth);return filas.map(y=>l.filter(b=>Math.round(b.getBoundingClientRect().top)===y).length);};
      try{for(const D of [F.dueno,F.madre]){app.sembrar(D);app.reiniciarMemoria();tab(app,"home");app.w.pideSemana();   /* una vez: la semana se pinta y se mide igual detras */
          for(const w of [320,348,349,360,390,430,820,1180])for(const pct of [100,130,200]){await telefono(app,w,pct);app.w.renderHome();const q=w+"/"+pct,f=mide(q,"#weekCard .day");
            /* cuatro y tres, no seis y uno; y en una sola fila en cuanto caben */
            if(w<349)expect([q,f]).toEqual([q,[4,3]]);else if(w<=430)expect([q,f]).toEqual([q,[7]]);else expect(["4,3","7"]).toContain(f.join());
            mide(q,".semdias button");}
          app.w.closePlan();await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");}}
      finally{app.sembrar(F.dueno);deVuelta(app);}
      expect(mal).toEqual([]);});
    test("en la curva, el mínimo del eje y la última fecha no se pisan",async app=>{
      const mal=[];
      try{for(const pct of [100,130,200]){await telefono(app,375,pct);
          const d=app.doc.createElement("div");d.innerHTML=app.w.chart([{date:F.fecha(40),v:30},{date:F.fecha(2),v:22.5}],"kg");app.$("#home").appendChild(d);
          const t=Array.from(d.querySelectorAll("svg text")).map(x=>({x:x.textContent,c:x.getBBox()})),min=t.find(x=>/^22[.,]5 kg$/.test(x.x));
          expect(t).toHaveLength(4);
          const pisa=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
          t.filter(x=>x!==min&&pisa(x.c,min.c)).forEach(x=>mal.push(pct+" %: "+min.x+" con "+x.x));d.remove();}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);});
    /* en el indice de fuerza, el ultimo punto, que era el mas alto, caia encima de «114,7 pts» */
    test("en la curva, el punto final y el del récord no pisan las cifras; si no estorban, la cifra sigue en su esquina",async app=>{
      const mal=[],curvas={"acaba en lo más alto":[100,104,109,114.7],"acaba en lo más bajo":[30,28,26,22.5],"dos iguales arriba":[20,30,28,30],"casi arriba":[20,30,29.6,29.8],"el récord, penúltimo":[20,24,30,26],"dos puntos":[80,92.5]};
      try{for(const pct of [100,130,200]){await telefono(app,375,pct);
          for(const [que,l] of Object.entries(curvas))for(const datos of [l,l.map((v,i)=>({date:F.fecha(40-i*9),v:v}))]){
            const d=app.doc.createElement("div");d.innerHTML=app.w.chart(datos,"pts",{fmt:app.w.fmtC});app.$("#home").appendChild(d);const W=300;
            const t=Array.from(d.querySelectorAll("svg text")).filter(x=>/pts$/.test(x.textContent)),c=Array.from(d.querySelectorAll("circle")).filter(x=>+x.getAttribute("r")>=4);
            expect(t).toHaveLength(2);
            t.forEach(x=>{const b=x.getBBox();if(b.x<0||b.x+b.width>W)mal.push(pct+" %, "+que+": «"+x.textContent+"» se sale");
              c.forEach(o=>{const r=+o.getAttribute("r")+(o.getAttribute("stroke-width")||0)/2,cx=+o.getAttribute("cx"),cy=+o.getAttribute("cy");
                if(cx+r>b.x&&cx-r<b.x+b.width&&cy+r>b.y&&cy-r<b.y+b.height)mal.push(pct+" %, "+que+": el punto pisa «"+x.textContent+"»");});});
            d.remove();}}}
      finally{deVuelta(app);}
      expect(mal).toEqual([]);
      const x=(l,i)=>+[...app.w.chart(l,"kg").matchAll(/<text x="([\d.]+)"[^>]*text-anchor="end"/g)][i][1];
      expect([x([30,20,25],0),x([30,20,25],1),x([20,30,25],0)]).toEqual([294,294,294]);expect(x([20,25,30],0)<290).toBe(true);});
    /* El stepper del guiado, la pieza que se toca en cada serie. En cada
       fila de steppers: los botones miden 48 px y van en la misma linea, y la
       cifra o esta encima de los dos o entre ellos con 4 px de aire a cada
       lado. Los steppers de una misma fila, igual los dos. Devuelve los
       problemas y si la cifra va encima. */
    function steppers(app,que){
      const out=[],encima=[];
      app.$$("#guided .logrow").forEach(fila=>{const aqui=[];
        fila.querySelectorAll(".stepper").forEach(st=>{
          const r=st.querySelector(".row"),sq=r.querySelectorAll(".sq"),c=r.querySelector("b,.numin");
          const nom=que+" · "+st.querySelector(".lab").textContent+" «"+(c.value||c.textContent)+"»";
          const a=sq[0].getBoundingClientRect(),b=sq[1].getBoundingClientRect(),s=st.getBoundingClientRect();
          let q=c.getBoundingClientRect();
          if(c.tagName==="B"){const rg=app.doc.createRange();rg.selectNodeContents(c);q=rg.getBoundingClientRect();}
          [a,b].forEach(x=>{
            if(Math.abs(x.width-48)>.5||Math.abs(x.height-48)>.5)out.push(nom+": boton de "+x.width.toFixed(1)+"×"+x.height.toFixed(1)+" px");
            if(x.left<s.left-.5||x.right>s.right+.5)out.push(nom+": boton fuera del stepper");});
          if(Math.abs(a.top-b.top)>1)out.push(nom+": − y + en lineas distintas");
          const arriba=q.bottom<=Math.min(a.top,b.top)+1;
          if(!arriba){const i=q.left-a.right,d=b.left-q.right;
            if(i<3.95||d<3.95)out.push(nom+": aire de "+i.toFixed(1)+" y "+d.toFixed(1)+" px junto a los botones");
            if(q.top>a.bottom||q.bottom<a.top)out.push(nom+": la cifra ni encima ni a la altura de los botones");}
          aqui.push(arriba);});
        if(new Set(aqui).size>1)out.push(que+": en la misma fila, un stepper con la cifra encima y otro no");
        encima.push(aqui[0]);});
      return {out:out,encima:encima[0]};}
    /* escribe el peso como la persona: toca la cifra, teclea y Enter */
    function escribePeso(app,v){app.w.editNum("w");const i=app.$("#numin");i.value=v;
      i.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));}
    /* la fila de steppers y lo que va debajo: cajas de la fila, de sus filas
       de botones, de cada boton, de cada cifra (o su campo) y de "Registrar
       serie" */
    function forma(app){const caja=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.width,b.height];},f=app.$("#guided .logrow");
      /* del campo, el sitio que ocupa en la fila: con sus margenes, que son negativos (HU-119) */
      const sitio=e=>{const c=caja(e),s=app.w.getComputedStyle(e),a=parseFloat(s.marginTop),b=parseFloat(s.marginBottom);return [c[0],c[1]-a,c[2],c[3]+a+b];};
      return [caja(f),...[...f.querySelectorAll(".stepper .row,.sq,.row>b,.numin")].map(sitio),caja(app.$("#guided .gbtn.go"))];}
    const misma=(a,b)=>a.length===b.length&&a.every((x,i)=>x.every((v,j)=>Math.abs(v-b[i][j])<.5));
    /* HU-119: medía 38. El sitio que la fila le reserva no cambia: crece hacia el aire de arriba y de abajo */
    test("el campo abierto del peso y de las reps mide 44 px o más de alto y no pisa ni el rótulo ni los botones (HU-119)",async app=>{
      const mal=[],W=app.w;
      try{W.openRoutine("gym_pierna");W.startRoutine("prensa_inclinada");
        for(const an of [320,375,412,430])for(const pct of [100,130,200])for(const k of ["w","r"]){await telefono(app,an,pct);W.renderStep(true);W.editNum(k);
          const i=app.$("#numin"),c=i.getBoundingClientRect(),st=i.closest(".stepper"),l=st.querySelector(".lab").getBoundingClientRect(),que=an+"/"+pct+" "+k;
          if(c.height<44)mal.push(que+": "+c.height.toFixed(1)+" de alto");
          st.querySelectorAll(".sq").forEach(b=>{const q=b.getBoundingClientRect();if(q.left<c.right&&q.right>c.left&&q.top<c.bottom&&q.bottom>c.top)mal.push(que+": pisa un botón");});
          if(l.left<c.right&&l.right>c.left&&l.bottom>c.top+1&&l.top<c.bottom)mal.push(que+": pisa el rótulo");i.blur();}}
      finally{deVuelta(app);app.reiniciarMemoria();}
      expect(mal).toEqual([]);});
    test("el stepper del peso: botones de 48 px y la cifra encima o con 4 px de aire, de 320 a 430 px y hasta el 130 %",async app=>{
      /* una cifra de cada largo: bajo 10 kg ("7.5"), de 10 a 100 ("57.5") y
         desde 100 ("142.5"); y tambien mientras se escribe el peso o las
         reps: el campo ocupa el sitio de la cifra (entre - y + o encima, como
         ella), la fila no cambia de forma ni se mueve nada de debajo, y la
         cifra de ese largo cabe en el campo sin desplazarse. Y la fila tiene
         la misma forma con las tres: lo decide el ancho y la letra */
      app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
      const fallos=[];let vistas=0;
      try{for(const ancho of [320,360,375,390,412,430])for(const pct of [100,115,130]){
          await telefono(app,ancho,pct);let primera=null;
          for(const v of ["7.5","57.5","142.5"]){const que=ancho+" px al "+pct+" % con «"+v+"»";
            escribePeso(app,v);expect(app.texto("#lw")).toBe(coma(v));
            const c=steppers(app,que);fallos.push(...c.out);vistas++;
            if(!primera)primera=forma(app);
            else if(!misma(forma(app),primera))fallos.push(que+": la fila no tiene la misma forma que con «7.5»");
            for(const k of ["w","r"]){const antes=forma(app),cual=que+", escribiendo "+(k==="w"?"el peso":"las reps");
              app.w.editNum(k);const i=app.$("#numin");if(k==="w")i.value=v;
              const e=steppers(app,cual);fallos.push(...e.out);
              if(!misma(forma(app),antes))fallos.push(cual+": la fila cambia de forma al abrir el campo");
              if(e.encima!==c.encima)fallos.push(cual+": el campo "+(e.encima?"sube encima de":"baja entre")+" los botones y la cifra no");
              const r=i.parentElement,sq=r.querySelectorAll(".sq"),ci=i.getBoundingClientRect();
              const ocupa=e.encima?Math.abs(ci.width-r.clientWidth)<1
                :Math.abs(ci.left-sq[0].getBoundingClientRect().right-4)<.5&&Math.abs(sq[1].getBoundingClientRect().left-ci.right-4)<.5;
              if(!ocupa)fallos.push(cual+": el campo no ocupa el sitio de la cifra");
              if(i.scrollWidth>i.clientWidth)fallos.push(cual+": «"+i.value+"» no cabe en el campo");
              i.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));
              if(!misma(forma(app),antes))fallos.push(cual+": la fila cambia de forma al cerrar el campo");}}}}
      finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
      expect(vistas).toBe(54);
      expect(fallos).toEqual([]);});
    test("una cifra mas larga que «142.5» se desplaza dentro del campo, sin salirse del stepper ni cambiar la fila",async app=>{
      /* lo que se teclea no tiene largo previsto: una cifra mas larga que
         "142.5" no cabe en el sitio que la fila le reserva, y no por eso
         cambia la fila. Que cifra es "mas larga que el campo" depende de la
         letra (con Roboto "1002.5" cabia entre − y + a 412 px): se busca la
         primera de 1002.5, 10002.5… que no cabe en el campo, con su letra.
         Se mira entre − y + y apilada; con cualquier letra, a 430 px y la
         letra de serie la cifra va entre − y + (cabe "142.5" con su aire) */
      app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
      const fallos=[],formas=[],cv=app.doc.createElement("canvas").getContext("2d");
      try{for(const [ancho,pct] of [[412,100],[430,100],[430,115],[375,100]]){
          await telefono(app,ancho,pct);escribePeso(app,"7.5");const que=ancho+" px al "+pct+" %",antes=forma(app);
          formas.push(ancho+"/"+pct+":"+(steppers(app,que).encima?"encima":"entre"));
          app.w.editNum("w");const i=app.$("#numin"),c=app.w.getComputedStyle(i);
          cv.font=c.fontWeight+" "+c.fontSize+" "+c.fontFamily;cv.letterSpacing=c.letterSpacing;
          let v="1002.5";while(cv.measureText(v).width<=i.clientWidth+2)v="1"+v;
          i.value=v;
          fallos.push(...steppers(app,que+", escribiendo «"+v+"»").out);
          if(!misma(forma(app),antes))fallos.push(que+": la fila cambia de forma al escribir «"+v+"»");
          if(!(i.scrollWidth>i.clientWidth))fallos.push(que+": «"+v+"» no se desplaza dentro del campo");
          i.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));
          expect(app.texto("#lw")).toBe(coma(v));
          if(!misma(forma(app),antes))fallos.push(que+": la fila cambia de forma con «"+v+"»");}}
      finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
      expect(formas).toContain("430/100:entre");
      expect(formas).toContain("375/100:encima");
      expect(fallos).toEqual([]);});
    /* Un toque de verdad en el centro de el, con los eventos en el orden en
       que los manda el navegador:
       - con el dedo: pointerdown y pointerup al tocar y soltar; despues,
         seguidos, mousedown (el campo abierto pierde el foco y se cierra),
         mouseup y click;
       - con el raton: pointerdown y mousedown al apretar (el campo se cierra)
         y, un rato despues, pointerup, mouseup y click al soltar.
       mousedown y mouseup van a lo que haya bajo ese punto en su momento, y
       el click al ancestro comun de los dos: si la pantalla se movio entre
       medias, el click cae en otro sitio y el toque se pierde. Cerrar el campo
       con Enter o con renderStep, como el resto de pruebas, no lo veria. */
    async function toca(app,el,modo){
      el.scrollIntoView({block:"center"});
      const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
      await tocaEn(app,x,y,modo);}
    /* el mismo toque en un punto de la pantalla, sin volver a buscar el
       control: dos toques seguidos caen donde estaba el dedo */
    async function tocaEn(app,x,y,modo){
      const w=app.w,doc=app.doc;
      const manda=(t,tipo)=>{const o={bubbles:true,cancelable:true,composed:true,view:w,clientX:x,clientY:y,button:0};
        t.dispatchEvent(/^pointer/.test(tipo)?new w.PointerEvent(tipo,Object.assign(o,{pointerId:1,isPrimary:true,pointerType:modo==="dedo"?"touch":"mouse"}))
          :new w.MouseEvent(tipo,o));};
      /* lo que hace el navegador en el mousedown: el campo pierde el foco */
      const desenfoca=()=>{const i=doc.getElementById("numin");if(!i)return;i.blur();
        if(i.isConnected)i.dispatchEvent(new w.FocusEvent("blur"));};
      const abajo=doc.elementFromPoint(x,y);
      manda(abajo,"pointerdown");if(modo==="dedo")manda(abajo,"pointerup");
      manda(abajo,"mousedown");desenfoca();
      if(modo==="raton")await app.espera(25);
      const arriba=doc.elementFromPoint(x,y);
      if(modo==="raton")manda(arriba,"pointerup");
      manda(arriba,"mouseup");
      let c=abajo;while(c&&!c.contains(arriba))c=c.parentElement;
      if(c)manda(c,"click");
      /* y lo que el toque deja para despues corre ya, como en el navegador,
         y no en mitad del toque siguiente */
      await app.espera(10);}
    function tocarEscribiendo(modo){
      test("escribir el peso o las reps y tocar «Registrar serie» o + "+(modo==="dedo"?"con el dedo":"con el raton")+": el toque llega y cuenta lo escrito, de 320 a 430 px y al 100 y al 130 %",async app=>{
        /* [lo que habia, lo que se escribe]: del mismo orden, y subiendo o
           bajando de orden, que es cuando la cifra cambia de largo y la fila
           podria cambiar de forma bajo el dedo (DISENO 10) */
        const CASOS=[["55","57.5"],["140","142.5"],["7.5","5"],["97.5","100"],["100","97.5"],["7.5","10"]];
        const empieza=()=>{app.sembrar(F.dueno);app.reiniciarMemoria();app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");};
        const series=()=>app.ev("sessionLog").prensa_inclinada||[];
        const mas=k=>app.$("#l"+k).parentElement.querySelectorAll(".sq")[1];
        /* sin la pausa de "Serie registrada": el descanso entra al momento y
           cada caso empieza de cero (la pausa la mira la prueba de abajo) */
        const mm=app.w.matchMedia;app.w.matchMedia=q=>/reduced-motion/.test(q)?{matches:true}:mm.call(app.w,q);
        const fallos=[];let toques=0;
        try{for(const ancho of [320,360,375,390,412,430])for(const pct of [100,130]){
            await telefono(app,ancho,pct);const que=ancho+" px al "+pct+" %";
            for(const [antes,v] of CASOS){
              empieza();escribePeso(app,antes);app.w.editNum("w");app.$("#numin").value=v;
              await toca(app,app.$("#guided .gbtn.go"),modo);toques++;
              const s=series(),u=s[s.length-1];
              if(s.length!==1||u.w!==+v)fallos.push(que+": de "+antes+" a "+v+" y «Registrar serie»: "+(s.length?"registro "+u.w+" kg":"no se registro"));}
            empieza();app.w.editNum("r");app.$("#numin").value="11";
            await toca(app,app.$("#guided .gbtn.go"),modo);toques++;
            const s=series();
            if(s.length!==1||s[0].reps!==11)fallos.push(que+": 11 reps y «Registrar serie»: "+(s.length?"registro "+s[0].reps+" reps":"no se registro"));
            empieza();escribePeso(app,"97.5");let b=mas("w");app.w.editNum("w");app.$("#numin").value="100";
            await toca(app,b,modo);toques++;
            if(app.ev("curW")!==102.5||app.texto("#lw")!=="102,5")fallos.push(que+": de 97.5 a 100 y +: queda en "+app.texto("#lw"));
            empieza();b=mas("r");app.w.editNum("r");app.$("#numin").value="11";
            await toca(app,b,modo);toques++;
            if(app.ev("curReps")!==12)fallos.push(que+": 11 reps y +: quedan "+app.texto("#lr"));}}
        finally{app.w.matchMedia=mm;deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
        expect(toques).toBe(108);
        expect(fallos).toEqual([]);});}
    tocarEscribiendo("dedo");
    tocarEscribiendo("raton");
    test("al registrar con el campo abierto un peso de otro orden, «Serie registrada» no salta antes del descanso",async app=>{
      /* la fila no cambia de forma con el peso nuevo: el boton ya dice "Serie
         registrada" y se queda quieto hasta que en 300 ms entra el descanso,
         que se pinta de cero */
      app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
      try{await telefono(app,390,100);
        /* que acaben las animaciones de entrada (fade y stageIn, 220 ms).
           Se dan por acabadas, no se esperan: con el tiempo virtual de la CI
           espera(300) no deja pasar 300 ms de verdad, y con la maquina
           cargada la fila seguia entrando (6 + 8 px) al medir «antes»; al
           volver a medir ya habia llegado y la prueba veia un salto de 7 a
           13 px que no era del boton (3 de cada 8 con cuatro bucles
           ocupando la CPU). Lo que pase desde el toque si se mide tal cual */
        await app.espera(300);
        app.doc.getAnimations().forEach(a=>{const f=a.effect&&a.effect.getComputedTiming().endTime;if(isFinite(f))a.finish();});
        escribePeso(app,"97.5");app.w.editNum("w");app.$("#numin").value="100";
        const go=app.$("#guided .gbtn.go");go.scrollIntoView({block:"center"});const antes=go.getBoundingClientRect().top;
        await toca(app,go,"dedo");expect(go.textContent).toContain("Serie registrada");
        /* scale(.985) de .done lo mueve menos de medio px; una fila que se
           apilara, 46 */
        await app.espera(60);expect(go.isConnected).toBe(true);expect(Math.abs(go.getBoundingClientRect().top-antes)).toBeLessThan(1);
        await app.hasta(()=>app.$("#guided .ring.rest"),3000,"el descanso");
        const s=app.ev("sessionLog").prensa_inclinada;expect(s[s.length-1].w).toBe(100);}
      finally{await app.espera(350);deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}});
    test("un peso de cinco caracteres (142.5 desde 140 con +) va encima de − y + o, con la letra grande, entre los dos, y el + no se mueve de un toque al siguiente",async app=>{
      /* el caso de la revision: con 2,5 de salto la cifra alterna "140",
         "142.5" y "145". Si la forma dependiera de la cifra de cada momento,
         el + subiria y bajaria bajo el dedo en cada toque */
      app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
      const mas=()=>{const r=app.$("#lw").parentElement.querySelectorAll(".sq")[1].getBoundingClientRect();
        return [Math.round(r.left),Math.round(r.top)];};
      try{expect(app.texto("#lw")).toBe("140");
        /* desde HU-98, donde la letra es grande para el ancho, cada cifra tiene su fila y cabe */
        for(const [ancho,pct,encima] of [[375,100,true],[412,115,true],[430,130,false],[360,130,false],[320,130,false]]){
          await telefono(app,ancho,pct);const que=ancho+" px al "+pct+" %",antes=mas();
          app.w.adjW(2.5);expect(app.texto("#lw")).toBe("142,5");
          const r=steppers(app,que);expect(r.out).toEqual([]);expect([que,r.encima]).toEqual([que,encima]);
          expect(mas()).toEqual(antes);
          app.w.adjW(2.5);expect(app.texto("#lw")).toBe("145");expect(mas()).toEqual(antes);
          app.w.adjW(-2.5);app.w.adjW(-2.5);expect(app.texto("#lw")).toBe("140");expect(mas()).toEqual(antes);}}
      finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}});
    test("la cifra va entre − y + donde cabe «142.5» con su aire y encima donde no, con la letra del telefono y sea cual sea el peso",async app=>{
      /* donde cabe un "142.5" con 4 px de aire a cada lado, la forma de
         siempre; donde no, apilada con cualquier peso, para que la fila no
         cambie de forma al cambiar el peso. Donde se pasa de una a otra
         depende de la letra: con la letra de serie, desde unos 409 px con
         Inter, 425 con DejaVu Sans y 395 con Roboto. Por eso no se fija un
         ancho: se mide "142.5" con la letra que pinta y el hueco que dejan
         − y + (con 1 px de holgura, la que deja la app). A 320 px no cabe con
         ninguna letra y a 430 con todas las que se prueban (README) */
      app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
      const fallos=[],visto={};
      try{for(const ancho of [320,360,375,390,400,406,412,420,430])for(const pct of [100,115,130]){
          await telefono(app,ancho,pct);const que=ancho+" px al "+pct+" %";
          const formas=["0","7.5","57.5","142.5"].map(v=>{escribePeso(app,v);return steppers(app,que).encima;});
          if(new Set(formas).size>1)fallos.push(que+": la forma cambia con el peso "+JSON.stringify(formas));
          /* "142.5" puesto: su ancho con la letra de la cifra y el hueco
             entre − y + menos los 4 px de aire de cada lado */
          const b=app.$("#lw"),r=b.parentElement,sq=r.querySelectorAll(".sq"),rg=app.doc.createRange();rg.selectNodeContents(b);
          const cifra=rg.getBoundingClientRect().width,hueco=r.clientWidth-sq[0].offsetWidth-sq[1].offsetWidth-8;
          const encima=formas[3];
          if(encima&&hueco>=cifra+1.5)fallos.push(que+": apilada y «142.5» cabia ("+cifra.toFixed(1)+" en "+hueco.toFixed(1)+" px)");
          if(!encima&&hueco<cifra)fallos.push(que+": entre − y + y «142.5» no cabe ("+cifra.toFixed(1)+" en "+hueco.toFixed(1)+" px)");
          if(pct===100)visto[ancho]=encima;}}
      finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
      expect([visto[320],visto[430]]).toEqual([true,false]);
      expect(fallos).toEqual([]);});
    test("la fila del guiado no cambia de forma con la cifra: de 0 a 142.5 kg, de 1 a 100 reps, con − y + y al escribir, de 320 a 430 px y hasta el 130 %",async app=>{
      /* tres revisiones encontraron variantes del mismo fallo: la fila de
         peso y reps cambiaba de forma o de tamaño segun la cifra, y un toque
         en el mismo sitio caia en otro control. Aqui se mide la fila entera
         (botones, cifras, campo y "Registrar serie") con cada cifra, al
         cruzar 97.5→100 y 9→10 reps con + y −, y con el campo abierto */
      app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
      const fallos=[];let vistas=0;
      const reps=v=>{app.w.editNum("r");const i=app.$("#numin");i.value=v;i.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));};
      try{for(const ancho of [320,360,375,390,412,430])for(const pct of [100,115,130]){
          await telefono(app,ancho,pct);const que=ancho+" px al "+pct+" %";
          escribePeso(app,"0");reps("1");const base=forma(app);
          const mira=(como,esperado)=>{vistas++;
            if(esperado!=null&&app.texto(como[0]==="r"?"#lr":"#lw")!==coma(esperado))fallos.push(que+", "+como+": la cifra es «"+app.texto(como[0]==="r"?"#lr":"#lw")+"» y no «"+coma(esperado)+"»");
            if(!misma(forma(app),base))fallos.push(que+", "+como+": la fila cambia de forma");};
          for(const v of ["0","5","7.5","10","57.5","97.5","100","142.5","999.5"]){escribePeso(app,v);mira("peso "+v,v);}
          for(const v of ["1","9","10","99","100"]){reps(v);mira("reps "+v,v);}
          escribePeso(app,"97.5");app.w.adjW(2.5);mira("peso de 97.5 a 100 con +","100");
          app.w.adjW(-2.5);mira("peso de 100 a 97.5 con −","97.5");
          escribePeso(app,"7.5");app.w.adjW(2.5);mira("peso de 7.5 a 10 con +","10");
          app.w.adjW(-2.5);mira("peso de 10 a 7.5 con −","7.5");
          reps("9");app.w.adjR(1);mira("reps de 9 a 10 con +","10");
          app.w.adjR(-1);mira("reps de 10 a 9 con −","9");
          reps("99");app.w.adjR(1);mira("reps de 99 a 100 con +","100");
          for(const [k,v] of [["w","142.5"],["w","5"],["r","100"],["r","7"]]){
            app.w.editNum(k);app.$("#numin").value=v;vistas++;
            if(!misma(forma(app),base))fallos.push(que+", escribiendo «"+v+"» en "+(k==="w"?"el peso":"las reps")+": la fila cambia de forma");
            app.$("#numin").dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));}}}
      finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
      expect(vistas).toBe(18*25);
      expect(fallos).toEqual([]);});
    function dosToques(modo){
      test("dos toques seguidos en el mismo punto de + o − "+(modo==="dedo"?"con el dedo":"con el raton")+" cuentan los dos aunque la cifra cambie de largo, de 360 a 412 px y hasta el 130 %",async app=>{
        /* el caso de la tercera revision: de 97.5 a 100 con + la fila se
           apilaba y el segundo toque abria el campo; de 100 a 97.5 con − se
           desapilaba y el segundo caia en la fila de la reserva. El dedo no
           se mueve: el segundo toque va al mismo punto que el primero.
           Cada telefono pinta el paso una vez y da por acabada su entrada
           (fade y stageIn): la animacion tambien moveria el boton, y con el
           tiempo virtual de la CI no se sabe cuando acaba */
        const CASOS=[["w","97.5",1,"102.5"],["w","100",0,"95"],["w","7.5",1,"12.5"],["w","10",0,"5"],
          ["r","9",1,"11"],["r","10",0,"8"],["r","99",1,"101"]];
        const fallos=[];let toques=0;
        /* el aviso que dejo puesto una prueba anterior no es de esta: tapaba el + y el primer toque era para cerrarlo */
        app.$("#toast").classList.remove("show");
        try{for(const ancho of [360,375,390,412])for(const pct of [100,115,130]){
            await telefono(app,ancho,pct);
            app.sembrar(F.dueno);app.reiniciarMemoria();app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
            app.quieto();
            for(const [k,ini,cual,fin] of CASOS){const que=ancho+" px al "+pct+" %, "+(k==="w"?"peso":"reps")+" desde "+ini+" con "+(cual?"+":"−")+" "+(cual?"+":"−");
              app.w.editNum(k);const i=app.$("#numin");i.value=ini;i.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter"}));
              const boton=()=>app.$("#l"+k).parentElement.querySelectorAll(".sq")[cual];
              boton().scrollIntoView({block:"center"});
              const b=boton().getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
              await tocaEn(app,x,y,modo);toques++;
              const d=boton().getBoundingClientRect();
              if(Math.abs(d.left-b.left)>.5||Math.abs(d.top-b.top)>.5)fallos.push(que+": el boton se mueve "+(d.left-b.left).toFixed(1)+", "+(d.top-b.top).toFixed(1)+" px tras el primer toque");
              await tocaEn(app,x,y,modo);toques++;
              if(app.$("#numin"))fallos.push(que+": el segundo toque abre el campo");
              if(app.texto("#l"+k)!==coma(fin))fallos.push(que+": queda en «"+app.texto("#l"+k)+"» y no en «"+coma(fin)+"»");}}}
        finally{deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
        expect(toques).toBe(12*7*2);
        expect(fallos).toEqual([]);});}
    dosToques("dedo");
    dosToques("raton");
    /* El aviso usa el ancho que declara, el 86 % de la pantalla: si su texto
       cabe en una linea, va en una; si no, el aviso llega a ese 86 % antes de
       partirse, y se parte en las lineas que pide su largo. Que quepa o no
       depende de la letra (con DejaVu Sans, «Salto quitado: vuelven los de
       siempre» no cabe a 320 px), asi que se mide con la que pinta: el largo
       del texto en una sola linea y las lineas que ocupa. El largo se compara
       con el sitio que el aviso deja al texto (su contenido menos el icono,
       los huecos y el boton), no con lo que mide el texto: medido contra su
       propia caja, un texto metido en una columna estrecha dentro de una
       pildora del 86 % cuadraba (5 lineas en una columna de 40 %). Con el
       texto entero en ese sitio, una linea; si no, las que pide mas una (el
       corte va por palabras). max es el ancho declarado. Devuelve los
       problemas */
    function usaElAncho(app,el,max){const w=app.w,s=el.querySelector(".tmsg"),out=[],txt="«"+el.textContent.trim()+"»";
      const cs=w.getComputedStyle(s),linea=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.45;
      const lineas=Math.round(s.getBoundingClientRect().height/linea);
      const rg=app.doc.createRange();s.style.whiteSpace="nowrap";rg.selectNodeContents(s);
      const entero=rg.getBoundingClientRect().width;s.style.whiteSpace="";
      const ce=w.getComputedStyle(el),hijos=[...el.children],
        resto=hijos.filter(h=>h!==s).reduce((a,h)=>{const c=w.getComputedStyle(h);
          return a+h.getBoundingClientRect().width+parseFloat(c.marginLeft)+parseFloat(c.marginRight);},0),
        util=el.clientWidth-parseFloat(ce.paddingLeft)-parseFloat(ce.paddingRight)-resto-(parseFloat(ce.columnGap)||0)*(hijos.length-1);
      if(max==null)max=w.innerWidth*0.86;const caja=el.getBoundingClientRect().width;
      if(caja>max+0.5)out.push(txt+": el aviso mide "+caja.toFixed(1)+" px, mas de lo que declara ("+max.toFixed(1)+")");
      if(lineas>1&&caja<max-1)out.push(txt+": en "+lineas+" lineas con "+caja.toFixed(1)+" px de los "+max.toFixed(1)+" que tiene");
      const pide=entero<=util+0.5?1:Math.ceil(entero/util)+1;
      if(lineas>pide)out.push(txt+": "+lineas+" lineas para "+entero.toFixed(0)+" px de texto con "+util.toFixed(0)+" px de sitio (pide "+pide+")");
      return out;}
    test("un aviso largo con «Deshacer» no se vuelve un óvalo que recorta su texto",async app=>{
      const fuera=[];
      for(const [an,z] of [[320,200],[320,130],[390,100]]){await telefono(app,an,z);
        try{app.w.toast(app.w.ic("checkc","sm")+" Solo hoy: Sentadilla búlgara con mancuernas en lugar de Prensa inclinada a una pierna",{t:"Deshacer",f:()=>{}});await app.espera(30);
          const t=app.$("#toast"),c=t.getBoundingClientRect(),r=Math.min(parseFloat(app.w.getComputedStyle(t).borderTopLeftRadius),c.height/2,c.width/2),R=app.doc.createRange();R.selectNodeContents(t.querySelector(".tmsg"));
          /* las cuatro esquinas de cada renglon, dentro de la forma */
          [...R.getClientRects()].forEach(q=>[[q.left,q.top],[q.right,q.top],[q.left,q.bottom],[q.right,q.bottom]].forEach(([x,y])=>{
            const dx=Math.max(c.left+r-x,x-c.right+r,0),dy=Math.max(c.top+r-y,y-c.bottom+r,0);if(dx&&dy&&Math.hypot(dx,dy)>r+1)fuera.push([an,z,Math.round(x-c.left),Math.round(y-c.top)]);}));
          /* corto sigue siendo una pastilla */
          expect(r).toBeGreaterThan(20);
        }finally{app.w.toastFuera();}}
      expect(fuera).toEqual([]);});
    test("el aviso flotante es un solo bloque de texto y usa el ancho de la pantalla",async app=>{
      /* con left:50% el aviso solo tenia media pantalla, y suelto cada <b> era
         otra columna: «Récord en / Jalón al / pecho:» al lado de «55 / kg ×» */
      await telefono(app,320,130);
      try{app.w.toast(app.w.ic("trophy","sm")+" Récord en Prensa inclinada: <b>142.5 kg × 12</b>");await app.espera(30);
        const t=app.$("#toast"),hijos=[...t.children].map(e=>e.tagName.toLowerCase());
        expect(hijos).toEqual(["svg","span"]);
        expect(app.texto("#toast")).toBe("Récord en Prensa inclinada: 142.5 kg × 12");
        /* las lineas que pide su largo con la letra que pinta, y no antes de
           usar el 86 %: «menos de 2,5 lineas» valia con Inter y no con
           DejaVu Sans, que pide tres */
        expect(usaElAncho(app,t)).toEqual([]);}
      finally{deVuelta(app);}});
    /* la tinta de cada letra (no su caja, que lleva aire) dentro del hueco que deja el trazo:
       el circulo mide 90 de radio y 13 de trazo, sobre 200 */
    test("en el descanso y en un sostén, la cifra y su unidad caben dentro del anillo, dure lo que dure, a 320 y 390 px y con la letra hasta el 200 %",async app=>{
      const mal=[],cv=app.doc.createElement("canvas").getContext("2d");
      const mide=que=>{const g=app.$("#guided .ring"),R=g.getBoundingClientRect(),X=R.left+R.width/2,Y=R.top+R.height/2,libre=(90-6.5)*R.width/200;let lejos=0,alto=0;
        g.querySelectorAll(".val b,.val span").forEach(e=>{const c=app.w.getComputedStyle(e),n=e.firstChild;cv.font=c.fontWeight+" "+c.fontSize+" "+c.fontFamily;if(e.tagName==="B")alto=parseFloat(c.fontSize);
          for(let i=0;i<n.data.length;i++){const r=app.doc.createRange();r.setStart(n,i);r.setEnd(n,i+1);const b=r.getBoundingClientRect(),m=cv.measureText(n.data[i]),base=b.top+m.fontBoundingBoxAscent;
            for(const x of [b.left-m.actualBoundingBoxLeft,b.left+m.actualBoundingBoxRight])for(const y of [base-m.actualBoundingBoxAscent,base+m.actualBoundingBoxDescent])lejos=Math.max(lejos,Math.hypot(x-X,y-Y));}});
        if(lejos>libre)mal.push(que+": llega a "+lejos.toFixed(1)+" de "+libre.toFixed(1));if(R.left<0||R.right>app.w.innerWidth)mal.push(que+": el anillo se sale de la pantalla");return alto;};
      try{for(const [ancho,altura] of [[320,568],[390,844]]){const base={};for(const pct of [100,130,160,200]){app.frame.style.height=altura+"px";await telefono(app,ancho,pct);
            app.w.clearTimer();app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");
            /* con la letra de serie, el anillo de siempre; en segundos, pedir mas letra nunca da una cifra menor */
            const cifra=(q,seg,alto)=>{const c=q+" "+seg;if(pct===100){base[c]=alto;expect([c,alto,app.$("#guided .ring").offsetWidth]).toEqual([c,50,200]);}else if(seg<100&&alto<base[c])mal.push(c+" al "+pct+" %: la cifra encoge");};
            for(const seg of [8,60,110,180,600]){app.w.renderRest(seg);app.w.clearTimer();expect(app.texto("#rv")).toBe(app.w.fmtDur(seg));cifra("descanso",seg,mide(ancho+" px al "+pct+" %, descanso de "+seg+" s"));}
            app.reiniciarMemoria();app.w.openRoutine("salud_equilibrio");app.w.startRoutine("caminata_granjero");
            for(const seg of [30,300]){app.ev("steps[stepi].seconds="+seg);app.w.renderStep();cifra("sostén",seg,mide(ancho+" px al "+pct+" %, sostén de "+seg+" s"));}}}}
      finally{app.frame.style.height="800px";deVuelta(app);app.sembrar(F.dueno);app.reiniciarMemoria();tab(app,"home");}
      expect(mal).toEqual([]);});
    humoLetra({semilla:F.dueno,rutina:"gym_pierna",cargado:"prensa_inclinada"});
  });

  escenario("Letra grande · casa con una sesion a medias",F.madre,()=>{
    humoLetra({semilla:F.madre,rutina:"salud_fuerza_b",cargado:"remo_db"});
  });
})();
