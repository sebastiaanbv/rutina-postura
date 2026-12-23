/* No perder datos nunca: copia de seguridad de ida y vuelta, importaciones
   que no deben tocar nada, sesiones que se cierran y sesiones que se rescatan. */
(function(){
  const F=Fixtures;
  /* exporta con la funcion real y devuelve el texto del archivo que bajaria */
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");
    return app.w.__descargas[n];}
  /* lo que hay en el telefono tal como va en la copia: igual, con la fecha de esta y no la de la anterior (HU-137) */
  const comoCopia=app=>Object.assign(app.foto(),{rp_lastexport:JSON.stringify(app.w.today())});
  /* importa con la funcion real, como si el archivo viniera del selector, y
     contesta a la hoja (HU-67) cuando sale: llega al terminar FileReader, y no
     sale si el archivo no vale ni en un telefono sin datos */
  let turno=0;
  function importar(app,texto,acepta){const yo=++turno;
    const f=new app.w.File([texto],"copia.json",{type:"application/json"}),input={files:[f],value:"copia.json"};
    app.w.importData(input);
    (async()=>{for(let i=0;i<120&&yo===turno&&app.frame;i++){
      if(preguntando(app)){boton(app,acepta===false?"Conservar":"Reemplazar").click();return;}
      await app.espera(25);}})();
    return input;}
  /* telefono lleno: parchea el Storage del iframe (el del arnes sigue normal).
     {margen:n} lanza QuotaExceededError si la escritura deja el total por
     encima de lo que habia + n caracteres; {solo:[claves]} solo para esas. */
  function lleno(app,o){const S=app.w.Storage.prototype,orig=S.setItem;
    const usado=ls=>{let t=0;for(let i=0;i<ls.length;i++){const k=ls.key(i);t+=k.length+ls.getItem(k).length;}return t;};
    const tope=o.margen!=null?usado(app.w.localStorage)+o.margen:Infinity;
    S.setItem=function(k,v){k=String(k);v=String(v);const prev=this.getItem(k);
      const total=usado(this)-(prev==null?0:k.length+prev.length)+k.length+v.length;
      if(o.solo?o.solo.indexOf(k)>=0:total>tope)throw new app.w.DOMException("sin espacio","QuotaExceededError");
      return orig.call(this,k,v);};
    return ()=>{S.setItem=orig;};}
  /* el aviso flotante conserva el texto al esconderse: se vacia antes de mirar */
  function sinAviso(app){app.$("#toast").innerHTML="";}
  /* HU-63: la hoja de conflicto vive en #planov; la de importar (HU-67), tambien */
  const hoja=app=>app.$("#planov").classList.contains("show");
  const preguntando=app=>!!app.doc&&!!app.$("#planov")&&hoja(app)&&app.texto("#planTitle")==="Restaurar una copia";
  const pregunto=(app,n)=>app.w.__dialogos.slice(n).filter(x=>x.tipo==="confirm").length+(preguntando(app)?1:0);
  const boton=(app,txt)=>app.$$("#planBody button").find(b=>b.textContent.indexOf(txt)>=0);

  escenario("Copia de seguridad (datos del dueño)",F.dueno,()=>{
    test("exportData → importData real: todas las claves rp_* vuelven identicas",async app=>{
      const antes=comoCopia(app);
      expect(Object.keys(antes).length).toBeGreaterThan(15);
      const d=await exportar(app),data=JSON.parse(d.texto);
      expect(d.nombre).toBe("mi-rutina-"+app.w.today()+".json");
      expect(data._app).toBe("rutina-postura");
      expect(data._v).toBe(app.ev("VERSION"));
      expect(Object.keys(data.store).sort()).toEqual(Object.keys(antes));
      expect(data.store).toEqual(antes);
      /* exportar deja constancia de la copia, despues de armar el archivo */
      expect(app.leer("rp_lastexport")).toBe(app.w.today());
      /* telefono nuevo: nada de la app, y una clave ajena que no se debe tocar */
      localStorage.clear();localStorage.setItem("otra_app","intacta");
      const recarga=app.cargo();importar(app,d.texto);
      await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);
      expect(localStorage.getItem("otra_app")).toBe("intacta");
      localStorage.removeItem("otra_app");
      expect(app.activa()).toBe("home");
      expect(app.$$(".rcard").length).toBe(9);});
    /* HU-137: la fecha se apuntaba despues de armar el archivo, y la copia de hoy llevaba la de la anterior */
    test("la copia lleva su propia fecha: restaurada en otro teléfono, Inicio no dice que hace 20 días que no hay; si no sale, este no la apunta",async app=>{
      const D=Object.assign(F.dueno(),{rp_lastexport:F.fecha(20)});app.sembrar(D);app.w.renderHome();expect(app.texto("#copiaCard")).toContain("Sin copia desde hace 20 días");
      const d=await exportar(app);expect(JSON.parse(JSON.parse(d.texto).store.rp_lastexport)).toBe(F.fecha(0));
      localStorage.clear();const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect([app.leer("rp_lastexport"),app.activa(),app.texto("#copiaCard")]).toEqual([F.fecha(0),"home",""]);
      /* cancelar el menu, o que no se pueda armar, no cuenta */
      app.sembrar(D);sinAviso(app);const w=app.w,nav=w.navigator,mm=w.matchMedia,B=w.Blob,manda=[];w.matchMedia=function(q){return /pointer/.test(q)?{matches:true,media:q}:mm.call(w,q);};
      Object.defineProperty(nav,"canShare",{value:()=>true,configurable:true});Object.defineProperty(nav,"share",{value:o=>{manda.push(o.files[0]);return Promise.reject(new w.DOMException("no","AbortError"));},configurable:true});
      try{w.exportData();await app.hasta(()=>/No se guardó la copia/.test(app.texto("#toast")),3000,"el aviso");expect(manda).toHaveLength(1);expect(app.leer("rp_lastexport")).toBe(F.fecha(20));
        w.Blob=function(){throw new w.Error("sin memoria");};w.exportData();expect(app.texto("#toast")).toContain("No se pudo hacer la copia");expect(app.leer("rp_lastexport")).toBe(F.fecha(20));
      }finally{w.Blob=B;w.matchMedia=mm;delete nav.canShare;delete nav.share;}
      app.sembrar(F.dueno);});
    test("un ejercicio propio vuelve entero: otros músculos, video, peso para empezar y de qué rutina salió (HU-43)",async app=>{
      const c={u_uno:{name:"Remo <b>x</b>",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"mancuerna",steps:["uno"],zonasS:["biceps","delt_posterior"],video:"aqz-KE_bpKQ|v",startKg:2.5,de:"salud_fuerza_b"},
        u_dos:{name:"Sin nada",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"pecho",eq:"",steps:[]}};
      localStorage.setItem("rp_custom",JSON.stringify(c));localStorage.setItem("rp_extras",JSON.stringify({gym_empuje:["u_uno","u_dos"]}));
      const d=await exportar(app);localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.leer("rp_custom")).toEqual(c);
      expect([app.w.vidInfo("u_uno").id,app.w.vidInfo("u_uno").vert,app.w.vidInfo("u_dos")]).toEqual(["aqz-KE_bpKQ",true,null]);
      expect(app.ev("MUSC").u_uno).toEqual({espalda:1,delt_posterior:.5,biceps:.5});
      expect([app.w.suggestLoad("u_uno","gym_empuje").w,app.w.suggestLoad("u_dos","gym_empuje").w]).toEqual([2.5,null]);
      localStorage.removeItem("rp_custom");localStorage.removeItem("rp_extras");});
    test("la copia incluye cualquier clave rp_* nueva y nada ajeno",async app=>{
      localStorage.setItem("rp_futura",JSON.stringify({a:1}));localStorage.setItem("ajena","x");
      const data=JSON.parse((await exportar(app)).texto);
      expect(data.store.rp_futura).toBe('{"a":1}');
      expect(data.store.ajena).toBe(undefined);
      localStorage.removeItem("rp_futura");localStorage.removeItem("ajena");});
    test("importar un archivo que no es copia no toca nada",async app=>{
      const antes=app.foto();
      ["no es json","{}",'{"store":{"otra":"1"}}','{"store":{"rp_logs":"{roto"}}'].forEach(t=>importar(app,t));
      await app.espera(400);
      expect(app.foto()).toEqual(antes);
      expect(app.texto("#toast")).toContain("no es una copia válida");});
    test("importar con datos en el teléfono pregunta antes, y «Conservar lo de este teléfono» no toca nada",async app=>{
      const antes=app.foto(),copia=JSON.stringify({store:{rp_logs:"{}",rp_history:"[]"}}),n=app.w.__dialogos.length;
      sinAviso(app);const input=importar(app,copia,false);
      await app.hasta(()=>app.texto("#toast").indexOf("tus datos siguen como estaban")>=0,3000,"el aviso de conservar");
      await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      expect(app.foto()).toEqual(antes);
      /* sin confirm(), y el mismo archivo se puede volver a elegir */
      expect(pregunto(app,n)).toBe(0);expect(input.value).toBe("");});
    test("la hoja de importar tiene las dos salidas escritas, y cerrarla sin elegir no toca nada",async app=>{
      const antes=app.foto();turno++;
      const f=new app.w.File([JSON.stringify({store:{rp_bw:"[]"}})],"copia.json");
      app.w.importData({files:[f],value:"copia.json"});
      await app.hasta(()=>preguntando(app),3000,"la hoja de importar");
      expect(app.$$("#planBody button").map(b=>b.textContent.trim())).toEqual(["Reemplazar con la copia","Conservar lo de este teléfono"]);
      expect(app.foto()).toEqual(antes);
      app.w.history.back();await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      expect(app.foto()).toEqual(antes);});
    test("«Reemplazar con la copia» deja exactamente lo de la copia, sin mezclar, y nada ajeno se toca",async app=>{
      const data=JSON.parse((await exportar(app)).texto);
      /* despues de la copia el telefono sigue: cambia una clave y nacen dos */
      localStorage.setItem("rp_bw","[]");localStorage.setItem("rp_hoy",JSON.stringify({date:F.fecha(0),key:"gym_pierna"}));
      localStorage.setItem("rp_inc",JSON.stringify({jalon_pecho:5}));localStorage.setItem("otra_app","intacta");
      const recarga=app.cargo();importar(app,JSON.stringify(data));await recarga;await app.listo();
      expect(app.foto()).toEqual(data.store);
      expect(localStorage.getItem("otra_app")).toBe("intacta");localStorage.removeItem("otra_app");});
    test("una copia con un valor de texto suelto (no JSON) se rechaza entera",async app=>{
      const antes=app.foto();importar(app,JSON.stringify({store:{rp_bw:[],rp_theme:"dark"}}));await app.espera(400);
      expect(app.foto()).toEqual(antes);
      expect(app.texto("#toast")).toContain("no es una copia válida");});
    test("una copia manipulada entra sin código: los textos de la persona quedan tal cual y lo demás, sin signos que se ejecuten",async app=>{
      const malo="'\"><img src=x onerror=window.__colado=1>`&\\",libres=[];
      /* cada texto y cada número de la copia, cambiado por código. Las fechas y los ids que hacen de clave se quedan: sin ellos no hay pantalla que mirar */
      const mete=(v,k,l)=>Array.isArray(v)?v.map(x=>mete(x,k,l)):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).map(q=>[q,mete(v[q],q,l)])):
        typeof v==="boolean"||v===null||k==="rp_schema"||["date","key","k","id","iso","t"].indexOf(k)>=0?v:malo;
      const D=F.dueno(),S={};
      D.rp_notes={press_banca_db:"n"};D.rp_custom={u_uno:{name:"Remo",steps:["uno","dos"],sets:3,reps:10,rest:60,load:true,group:"Espalda"}};
      D.rp_extras={gym_empuje:["u_uno"]};
      /* un id que se llama como un campo de texto no abre la puerta */
      D.rp_logs.name=[{date:F.fecha(1),k:"gym_empuje",t:3,sets:[{w:5,reps:9}]}];D.rp_custom.name={name:"Otro",steps:["uno"],sets:3,reps:"10"};
      Object.keys(D).forEach(q=>{S[q]=mete(D[q],q);});
      S.rp_logs.press_banca_db.push({date:malo,k:"gym_empuje",t:1,sets:[{w:1,reps:1}]},{k:"gym_empuje",sets:[{w:1,reps:1}]},null,{date:F.fecha(1),k:"gym_empuje",t:2,sets:[null,{w:21,reps:9}]});
      S.rp_logs["pec"+malo]=[{date:F.fecha(1),k:"gym_empuje",t:2,sets:[{w:5,reps:9}]}];S["rp_futura"+malo]=malo;
      const recarga=app.cargo();Object.keys(S).forEach(q=>{S[q]=JSON.stringify(S[q]);});
      importar(app,JSON.stringify({store:S}));await recarga;await app.listo();
      (function mira(v,r){if(typeof v==="string"){if(/[<>"'`&\\]/.test(v))libres.push(r.replace(/\.\d+/g,""));}
        else if(v&&typeof v==="object")Object.keys(v).forEach(q=>{if(/[<>"'`&\\]/.test(q))libres.push("clave "+q);mira(v[q],r+"."+q);});})(
        Object.fromEntries(app.claves().map(q=>[q,app.leer(q)])),"");
      expect([...new Set(libres)].sort()).toEqual([".rp_custom.name.name",".rp_custom.name.steps",".rp_custom.u_uno.name",".rp_custom.u_uno.steps",".rp_history.name",".rp_notes.press_banca_db"]);
      expect(app.leer("rp_notes")).toEqual({press_banca_db:malo});
      const l=app.leer("rp_logs").press_banca_db;
      expect(l.filter(r=>!r||!/^\d{4}-\d\d-\d\d$/.test(r.date))).toEqual([]);
      expect(l[l.length-1].sets).toEqual([{w:21,reps:9}]);
      /* y se pinta: ninguna pantalla crea la imagen ni ejecuta nada */
      const limpio=q=>expect([q,app.$$('img[src="x"]').length,app.w.__colado]).toEqual([q,0,undefined]);limpio("Inicio");
      ["progress","history","settings"].forEach(v=>{app.$$(".tab").find(b=>b.dataset.v===v).click();limpio(v);});
      app.w.openRoutine("gym_empuje");limpio("rutina");app.w.startRoutine();limpio("guiado");
      for(let i=0;i<app.ev("steps.length");i++){app.ev("stepi="+i);app.w.renderStep();limpio("paso "+i);}
      app.w.openFinish();limpio("finalizar");
      app.reiniciarMemoria();app.sembrar(F.dueno());app.w.show("home");app.w.renderHome();});
    test("una copia manipulada tampoco cuela código sin comillas, elementos nulos ni una clave disfrazada",async app=>{
      const D=F.dueno(),hoy=F.fecha(0).split("-").reverse().join("/"),S={};
      D.rp_history=[null,{key:"gym_empuje",name:"Empuje",date:hoy,manual:true,mid:"window.__colado=1"}].concat(D.rp_history);
      D.rp_bw=[null].concat(D.rp_bw||[],[{date:F.fecha(6),kg:70}]);D.rp_medidas=[null];D.rp_act=[null];
      /* en el plan el nulo si dice algo: ese dia no hay rutina */
      const plan=["gym_empuje",null,"gym_tiron",null,null,"gym_pierna","rest"];D.rp_plan=plan;
      delete D.rp_logs;
      Object.keys(D).forEach(q=>{S[q]=JSON.stringify(D[q]);});S["rp_lo<gs"]=JSON.stringify({press_banca_db:[{sets:[null]}]});
      const recarga=app.cargo();importar(app,JSON.stringify({store:S}));await recarga;await app.listo();
      ["rp_history","rp_bw","rp_medidas","rp_act"].forEach(q=>expect([q,app.leer(q).indexOf(null)]).toEqual([q,-1]));
      expect(app.leer("rp_plan")).toEqual(plan);
      expect(app.leer("rp_logs")).toEqual({press_banca_db:[]});
      app.w.__colado=undefined;app.w.__respuestaConfirm=false;
      ["home","progress","history"].forEach(v=>{app.$$(".tab").find(b=>b.dataset.v===v).click();if(v==="progress")app.progresoEntero();});
      app.$(".mdel").click();expect(app.w.__colado).toBe(undefined);
      app.reiniciarMemoria();app.sembrar(F.dueno());app.w.show("home");app.w.renderHome();});
    test("importar una copia con valores crudos (objetos, no texto) los guarda como JSON",async app=>{
      const antes=app.foto(),copia=JSON.stringify({store:{rp_bw:[{date:"2026-01-01",kg:70}],rp_rem:{enabled:false,times:["06:30"]}}});
      const recarga=app.cargo();importar(app,copia);await recarga;await app.listo();
      expect(app.leer("rp_bw")).toEqual([{date:"2026-01-01",kg:70}]);
      expect(app.leer("rp_rem")).toEqual({enabled:false,times:["06:30"]});
      /* el resto no estaba en el archivo: reemplazar es quedarse con lo de la
         copia y nada mas (HU-67). El esquema y la meta de la semana los pone
         la app al arrancar */
      expect(antes.rp_logs).toBeTruthy();
      expect(app.claves().filter(k=>k!=="rp_weekgoal")).toEqual(["rp_bw","rp_rem","rp_schema"]);
      app.sembrar({__crudo:antes});});
    test("borrar todo pide confirmacion y si se cancela no borra",app=>{
      const antes=app.foto();app.w.__respuestaConfirm=false;app.w.wipe();
      expect(app.foto()).toEqual(antes);
      expect(app.w.__dialogos.filter(x=>x.tipo==="confirm").length).toBeGreaterThan(0);});
  });

  escenario("Sesión de ayer sin cerrar",F.sinCerrar,()=>{
    test("al abrir, la app ofrece cerrar la sesion de ayer",app=>{
      expect(app.$("#finov").classList.contains("show")).toBe(true);
      expect(app.texto("#finTitle")).toBe("Entreno sin cerrar");
      expect(app.texto("#finBody")).toContain("Press de pecho");});
    test("cerrarla guarda las series con la fecha de AYER y limpia la sesion",async app=>{
      app.ev("confirmFinish()");await app.espera(100);
      const ayer=F.fecha(1),logs=app.leer("rp_logs"),h=app.leer("rp_history");
      expect(logs.press_banca_db.map(r=>[r.date,r.k,r.sets.map(s=>s.w+"x"+s.reps).join(" ")])).toEqual([[ayer,"gym_empuje","30x8 30x7"]]);
      expect(logs.caminadora[0].checked).toBe(true);
      expect(h.length).toBe(1);
      expect([h[0].key,h[0].sets,h[0].exDone]).toEqual(["gym_empuje",2,2]);
      expect(app.w.ds(new Date(h[0].iso))).toBe(ayer);
      expect(app.leer("rp_session")).toBe(null);
      expect(app.$("#finov").classList.contains("show")).toBe(false);});
  });

  escenario("Registrar en el modo guiado",F.vacio,()=>{
    test("registrar una serie la guarda en la sesion y cerrar la pasa a rp_logs",async app=>{
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
      expect(app.activa()).toBe("guided");
      /* el primer dia el peso se elige (HU-101): desde lo mas ligero, 2,5 y 5 */
      expect(app.texto("#lw")).toBe("Elige");
      app.w.adjW(2.5);app.w.adjW(2.5);app.w.adjR(-2);app.w.setRir(2);
      app.w.logSet();
      await app.hasta(()=>{const s=app.leer("rp_session");return s&&s.log.press_banca_db;},3000,"la serie en rp_session");
      const s=app.leer("rp_session");
      expect([s.key,s.date,s.src]).toEqual(["gym_empuje",app.w.today(),"guided"]);
      expect(s.log.press_banca_db.map(x=>[x.w,x.reps,x.rir])).toEqual([[5,6,2]]);
      const res=app.w.finishSession("gym_empuje","guided");
      expect(res.summary.sets).toBe(1);
      const l=app.leer("rp_logs").press_banca_db;
      expect(l.length).toBe(1);
      expect([l[0].date,l[0].k,l[0].sets[0].w,l[0].sets[0].reps,l[0].sets[0].rir]).toEqual([app.w.today(),"gym_empuje",5,6,2]);
      expect(app.leer("rp_history")[0].key).toBe("gym_empuje");
      expect(app.leer("rp_session")).toBe(null);
      /* cerrar dos veces la misma sesion no duplica */
      expect(app.w.finishSession("gym_empuje","guided")).toBe(null);
      expect(app.leer("rp_logs").press_banca_db.length).toBe(1);});
  });

  /* doble toque (v36): «Registrar serie» confirma 300 ms antes de pasar al
     descanso, y un segundo toque en esa ventana volvia a entrar en logSet:
     otra serie en la sesion (y al cerrar, en rp_logs) y otro afterAction,
     que en la ultima serie de un ejercicio saltaba dos pasos. */
  /* matchMedia se fija en cada prueba para no depender de como venga el
     navegador sin interfaz; el parche muere con el iframe */
  function movimiento(app,reducido){const w=app.w,orig=w.matchMedia;
    w.matchMedia=function(q){return /prefers-reduced-motion/.test(q)
      ?{matches:reducido,media:q,onchange:null,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}
      :orig.call(w,q);};}
  /* juego de datos de gimnasio, primera serie del press con una marca que es
     récord seguro. o.series:1 la deja como ultima serie, sin descanso detras */
  /* con series, la ultima no tiene descanso detras: tampoco el de cambiar de ejercicio (HU-132), que el siguiente descansa 0 */
  async function aLaSerie(app,o){await app.arrancar(F.dueno);movimiento(app,o.reducido);
    if(o.series){const l=app.w.effList("gym_empuje");app.w.setDose("gym_empuje","press_banca_db",{sets:o.series});app.w.setDose("gym_empuje",l[l.indexOf("press_banca_db")+1],{rest:0});}
    app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
    expect(app.ev("steps[stepi].setNo")).toBe(1);
    app.ev("curW=60;curReps=8");
    expect(app.w.isPR("press_banca_db",60,8)).toBe(true);
    return app.ev("stepi");}
  const anotadas=(app,id)=>(app.ev("sessionLog")[id]||[]).map(x=>x.w+"x"+x.reps);
  const deHoy=(app,id)=>(app.leer("rp_logs")[id]||[]).filter(r=>r.date===app.w.today()).map(r=>r.sets.map(x=>x.w+"x"+x.reps));
  const descanso=app=>app.hasta(()=>app.$("#guided .gbtn.rest"),3000,"el descanso");
  /* cerrar la sesion deja una serie en rp_logs y un récord en el historial
     y en el panel de progreso */
  function cierraConUna(app){const res=app.w.finishSession("gym_empuje","guided");
    expect(res.summary.sets).toBe(1);
    expect(deHoy(app,"press_banca_db")).toEqual([["60x8"]]);
    const h=app.leer("rp_history")[0];
    expect([h.key,h.sets]).toEqual(["gym_empuje",1]);
    expect(h.pr.map(p=>p.id+" "+p.w+"x"+p.reps)).toEqual(["press_banca_db 60x8"]);
    expect(app.w.prFeed(1).filter(p=>p.id==="press_banca_db"&&p.date===app.w.today())).toHaveLength(1);
    app.reiniciarMemoria();}

  escenario("Copia · el sonido elegido (HU-31)",F.dueno,()=>{
    test("exportar e importar conserva rp_prefs.sound, y sin él no se inventa",async app=>{
      for(const v of ["nada","vibra","todo",undefined]){await app.arrancar(F.dueno);if(v)app.w.prefSet("sound",v);
        const antes=comoCopia(app),d=await exportar(app);localStorage.clear();const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
        expect(app.foto()).toEqual(antes);expect(app.leer("rp_prefs").sound).toBe(v);expect(app.w.sonido()).toBe(v||"todo");}});
  });

  escenario("Doble toque en «Registrar serie»",F.vacio,()=>{
    test("mientras confirma, el botón está deshabilitado y sin pointer-events",async app=>{
      await aLaSerie(app,{reducido:false});
      const b=app.$("#guided .gbtn.go");b.scrollIntoView({block:"center"});
      const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      const bajoElDedo=()=>{const el=app.doc.elementFromPoint(x,y);return !!el&&(el===b||b.contains(el));};
      expect(bajoElDedo()).toBe(true);expect(b.disabled).toBe(false);
      b.click();
      expect(b.textContent).toContain("Serie registrada");
      /* aria-disabled y no disabled, que soltaba el foco (v47) */
      expect(b.getAttribute("aria-disabled")).toBe("true");
      expect(app.w.getComputedStyle(b).pointerEvents).toBe("none");
      expect(bajoElDedo()).toBe(false);
      b.click();
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      await descanso(app);
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      cierraConUna(app);});
    test("dos logSet dentro de la confirmación: una serie y un récord",async app=>{
      const i0=await aLaSerie(app,{reducido:false});
      app.w.logSet();app.w.logSet();
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      const s=app.leer("rp_session");
      expect(s.log.press_banca_db).toHaveLength(1);
      expect(s.pr).toHaveLength(1);
      await descanso(app);await app.espera(350);
      expect(app.ev("stepi")).toBe(i0);
      /* ya en el descanso, la serie de ese paso tampoco entra otra vez */
      app.w.logSet();
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      cierraConUna(app);});
    test("el doble toque en la última serie avanza un solo paso",async app=>{
      const i0=await aLaSerie(app,{reducido:false,series:1}),sig=app.ev("steps["+(i0+1)+"].id");
      expect(sig).toBe("fondos_paralelas");
      app.w.logSet();app.w.logSet();
      await app.hasta(()=>app.ev("stepi")!==i0,3000,"el ejercicio siguiente");
      await app.espera(350);
      expect(app.ev("stepi")).toBe(i0+1);
      expect(app.ev("steps[stepi].setNo")).toBe(1);
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      expect(anotadas(app,sig)).toEqual([]);
      cierraConUna(app);});
    /* HU-71: con menos movimiento tambien se confirma 300 ms. Lo que protegen
       estas cuatro sigue igual: el segundo toque no cuenta, ni durante la
       confirmacion ni en la pantalla que llega detras */
    test("con reducir movimiento también se confirma, y tampoco se duplica",async app=>{
      const i0=await aLaSerie(app,{reducido:true});
      app.w.logSet();
      expect(app.texto("#guided .gbtn.go")).toBe("Serie registrada");
      expect(app.$("#guided .gbtn.rest")).toBe(null);
      app.w.logSet();
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      await descanso(app);
      app.w.logSet();
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      expect(app.leer("rp_session").pr).toHaveLength(1);
      expect(app.ev("stepi")).toBe(i0);
      cierraConUna(app);});
    test("con reducir movimiento, el segundo toque no registra la serie del ejercicio siguiente",async app=>{
      const i0=await aLaSerie(app,{reducido:true,series:1}),sig=app.ev("steps["+(i0+1)+"].id");
      app.$("#guided .gbtn.go").click();app.$("#guided .gbtn.go").click();
      /* sin descanso detras, el segundo toque cae en el «Registrar serie» del
         ejercicio siguiente en cuanto se pinta */
      await app.hasta(()=>app.ev("stepi")===i0+1,3000,"el ejercicio siguiente");
      app.$("#guided .gbtn.go").click();
      expect(app.ev("stepi")).toBe(i0+1);
      expect(anotadas(app,sig)).toEqual([]);
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      /* pasado el doble toque (700 ms en el boton fijo, HU-25), la serie siguiente entra con normalidad */
      await app.espera(750);
      app.$("#guided .gbtn.go").click();
      expect(anotadas(app,sig)).toHaveLength(1);
      expect(app.ev("stepi")).toBe(i0+1);
      const res=app.w.finishSession("gym_empuje","guided");
      expect(res.summary.sets).toBe(2);
      expect(deHoy(app,"press_banca_db")).toEqual([["60x8"]]);
      expect(deHoy(app,sig)).toHaveLength(1);
      app.reiniciarMemoria();});
    /* el segundo toque tampoco cae en otro control de lo que se pinta detras:
       Molestia (marcaba dolor y congelaba la progresion), Nota fija (abria un
       prompt) o Saltar descanso */
    test("con reducir movimiento, el segundo toque no marca molestia ni abre la nota fija",async app=>{
      const i0=await aLaSerie(app,{reducido:true,series:1}),sig=app.ev("steps["+(i0+1)+"].id");
      const dolor=JSON.stringify(app.leer("rp_pain")),dialogos=app.w.__dialogos.length;
      /* el dedo sigue donde tocó: a cada momento se toca lo que haya ahi. En
         los primeros 300 ms no hay nada que tocar: el boton no recibe toques
         y la pantalla siguiente todavia no se ha pintado */
      const b=app.$("#guided .gbtn.go"),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      b.click();
      for(let i=0;i<4;i++){await app.espera(60);
        const el=app.doc.elementFromPoint(x,y);expect(!!el).toBe(true);
        expect(el.closest("button,summary,[onclick]")).toBe(null);el.click();
        expect(app.ev("stepi")).toBe(i0);}
      await app.hasta(()=>app.ev("stepi")===i0+1,3000,"el ejercicio siguiente");
      const el=app.doc.elementFromPoint(x,y);expect(!!el).toBe(true);el.click();
      expect(JSON.stringify(app.leer("rp_pain"))).toBe(dolor);
      expect(app.w.__dialogos.length).toBe(dialogos);
      expect(app.ev("stepi")).toBe(i0+1);
      expect(anotadas(app,sig)).toEqual([]);
      /* pasado el doble toque, los controles responden */
      await app.espera(350);
      expect(app.$("#masov").classList.contains("show")).toBe(false);
      app.$("#masBtn").click();expect(app.$("#masov").classList.contains("show")).toBe(true);
      await app.espera(750);app.$$("#masBody .exnote").find(b=>/Molestia/.test(b.textContent)).click();
      expect(app.leer("rp_pain")[sig]).toEqual([app.w.today()]);
      app.w.togglePain(sig);
      app.reiniciarMemoria();});
    test("con reducir movimiento, el segundo toque no salta el descanso",async app=>{
      const i0=await aLaSerie(app,{reducido:true});
      app.$("#guided .gbtn.go").click();await descanso(app);
      const b=app.$("#guided .gbtn.rest"),fin=app.ev("restEnds");
      expect(b).toBeTruthy();
      b.click();
      expect(app.ev("stepi")).toBe(i0);
      expect(app.ev("restEnds")).toBe(fin);
      expect(app.$("#guided .gbtn.rest")).toBe(b);
      await app.espera(750);
      app.$("#guided .gbtn.rest").click();
      expect(app.ev("stepi")).toBe(i0+1);
      cierraConUna(app);});
    test("tras el doble toque no hay claves nuevas y la copia va y vuelve idéntica",async app=>{
      await aLaSerie(app,{reducido:false});
      app.w.logSet();app.w.logSet();await descanso(app);
      /* rp_planes, desde cuando esta la semana puesta, la pone el arranque (HU-133) */
      const base=Object.keys(F.dueno()).concat("rp_schema","rp_planes").sort();
      expect(app.claves()).toEqual(base.concat("rp_session").sort());
      const idaYVuelta=async()=>{const antes=comoCopia(app),d=await exportar(app);
        expect(JSON.parse(d.texto).store).toEqual(antes);
        localStorage.clear();
        const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
        expect(app.foto()).toEqual(antes);};
      /* a mitad de sesion: la serie y el récord viajan en rp_session */
      await idaYVuelta();
      const s=app.leer("rp_session");
      expect(s.log.press_banca_db).toHaveLength(1);
      expect(s.pr).toHaveLength(1);
      cierraConUna(app);
      expect(app.claves()).toEqual(base);
      await idaYVuelta();
      expect(deHoy(app,"press_banca_db")).toEqual([["60x8"]]);});
    /* la confirmacion de 300 ms corria aunque se saliera, retrocediera o
       saltara en esa ventana, y actuaba sobre el paso que hubiera entonces */
    const sinDescanso=app=>{expect(app.$("#guided .gbtn.rest")).toBe(null);expect(app.ev("tId")).toBe(null);};
    test("saltar ejercicio mientras confirma: el siguiente empieza en su serie 1, sin descanso",async app=>{
      const i0=await aLaSerie(app,{reducido:false});
      app.w.logSet();
      app.abreMas().querySelector('[onclick*="guidedSkipExercise"]').click();
      const i1=app.ev("stepi");
      expect(app.ev("steps[stepi].id")).toBe("fondos_paralelas");
      expect(app.ev("steps[stepi].setNo")).toBe(1);
      await app.espera(450);
      sinDescanso(app);
      expect(app.ev("stepi")).toBe(i1);
      expect(app.ev("steps[stepi].setNo")).toBe(1);
      expect(i1).toBeGreaterThan(i0);
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      app.reiniciarMemoria();});
    /* HU-66: la flecha mientras confirma vuelve a esa serie, para corregirla;
       la siguiente flecha va al paso anterior */
    test("paso anterior mientras confirma: vuelve a esa serie y luego al anterior",async app=>{
      const i0=await aLaSerie(app,{reducido:false});
      app.w.logSet();app.w.guidedBack();
      expect(app.ev("stepi")).toBe(i0);
      await app.espera(450);
      expect(app.ev("stepi")).toBe(i0);
      sinDescanso(app);
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      app.w.guidedBack();expect(app.ev("stepi")).toBe(i0-1);
      expect(anotadas(app,"press_banca_db")).toEqual(["60x8"]);
      app.reiniciarMemoria();});
    /* en el paso 0 «Paso anterior» sale: paraba el reloj antes de salir y la
       sesion guardaba el paso ya anotado (al retomar, otra vez «Serie 1 de 1»).
       Sin peso ni reps que corregir (HU-66), la flecha sigue saliendo */
    test("paso anterior en el primer paso mientras confirma: la sesión guarda el paso que viene",async app=>{
      const D=F.madre();delete D.rp_session;delete D.rp_checks;
      await app.arrancar(D);movimiento(app,false);
      app.w.openRoutine("cuello_rostro");app.w.startRoutine();
      expect(app.ev("stepi")).toBe(0);
      expect(app.ev("steps[0].kind")).toBe("count");
      const id0=app.ev("steps[0].id");
      expect(app.ev("steps[1].id")).not.toBe(id0);
      expect(app.ev("steps[0].load")).toBe(undefined);
      app.w.logSet();app.w.guidedBack();
      await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      await app.espera(450);
      sinDescanso(app);
      const s=app.leer("rp_session");
      expect(s.log[id0]).toHaveLength(1);
      expect(s.stepi).toBe(1);
      await app.arrancar({__crudo:app.foto()},"#retomar");
      expect(app.ev("stepi")).toBe(1);
      expect(app.ev("steps[stepi].id")).not.toBe(id0);
      app.reiniciarMemoria();});
    test("salir mientras confirma: sin descanso de fondo y la sesión guarda la serie que viene",async app=>{
      const i0=await aLaSerie(app,{reducido:false});
      app.w.logSet();app.w.guidedExit();
      await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      await app.espera(450);
      expect(app.activa()).toBe("routine");
      sinDescanso(app);
      expect(app.ev("restEnds")).toBe(0);
      const s=app.leer("rp_session");
      expect(s.log.press_banca_db).toHaveLength(1);
      expect(s.stepi).toBe(i0+1);
      app.reiniciarMemoria();});
    test("salir mientras confirma la última serie de la rutina: la sesión no se cierra sola",async app=>{
      await app.arrancar(F.dueno);movimiento(app,false);
      app.w.openRoutine("gym_empuje");
      const st=app.w.buildSteps("gym_empuje"),last=st[st.length-1];
      app.w.effList("gym_empuje").forEach(id=>{if(id!==last.id)app.w.markCheck("gym_empuje",id,true);});
      app.w.startRoutine(last.id);app.ev("stepi=steps.length-1");app.w.renderStep();
      app.ev("curW=20;curReps=10");app.w.pintaW();
      expect(app.texto("#guided .gbtn.go")).toContain("Registrar");
      const h0=(app.leer("rp_history")||[]).length;
      app.w.logSet();app.w.guidedExit();
      await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      await app.espera(650);
      expect(app.activa()).toBe("routine");
      expect((app.leer("rp_history")||[]).length).toBe(h0);
      const s=app.leer("rp_session");
      expect(s.key).toBe("gym_empuje");
      expect(s.log[last.id]).toHaveLength(1);
      expect(app.texto("#guided")).not.toContain("Completada");
      app.reiniciarMemoria();});
  });

/* ==== HU-136: el entreno que pasa de las 00:00 es uno, y es del dia en que empezo ==== */
  escenario("Entrenar pasada la medianoche (HU-136)",F.vacio,()=>{
    const K="gym_pierna",Z="America/Bogota",L="2026-12-20",/* domingo */ en=(app,h,fn,d)=>app.enZona(Z,fn,(d||L)+"T"+h+":00-05:00"),
      sin=(D,mas)=>{["rp_session","rp_checks","rp_logged","rp_hoy","rp_semana"].forEach(k=>{delete D[k];});return Object.assign(D,{rp_history:[],rp_logs:{},rp_plan:["gym_empuje",K,"rest","gym_tiron","rest","rest","rest"]},mas);},
      hechas=()=>["2026-12-15","2026-12-17"].map((d,i)=>({date:d,name:"x",key:i?"gym_tiron":"gym_empuje",iso:d+"T23:00:00.000Z",exDone:12,exTotal:12,sets:30,vol:1})),
      ids=app=>app.ev("steps").map(x=>x.id).filter((x,i,l)=>l.indexOf(x)===i),
      marca=(app,l)=>l.forEach(id=>{const e=app.ev("EX")[id];if(e.load===true||e.load===false)for(let i=app.w.doseHoy(K,id).sets;i>0;i--)app.w.apuntaSerie(id,e.load?40:0,10,null,null);app.w.markCheck(K,id,true);});
    /* un entreno de Pierna que empieza a h1 y acaba a h2, del dia siguiente si pasa de las 12 */
    const entrena=async(app,h1,h2)=>{const D=sin(F.dueno(),{rp_history:hechas()}),de=h2<h1?"2026-12-21":L;let l;app.reiniciarMemoria();
      await en(app,h1,async()=>{app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(K);app.w.enterGuided();l=ids(app);marca(app,l.slice(0,5));expect(app.leer("rp_session").date).toBe(L);});
      await en(app,h2,async()=>{marca(app,l.slice(5));app.w.finish();},de);return de;};
    test("empezado el domingo a las 23:40 y acabado el lunes a las 00:30: un solo entreno, del domingo, y la semana cumplida; igual que a las 20:00",async app=>{
      const ve=async(h1,h2)=>{const de=await entrena(app,h1,h2);let r;
        await en(app,h2,async()=>{const h=app.leer("rp_history").filter(x=>x.key===K),fin=app.texto("#guided").replace(/\s+/g," ");
          expect(fin).toContain("Completada");expect(fin).toContain("Esta semana: 3 de 3");expect(fin).toContain("Semana cumplida");app.w.exitToHome();
          r=[h.length,app.w.ds(new app.w.Date(h[0].iso)),h[0].exDone===h[0].exTotal,Object.values(app.leer("rp_logs")).every(l=>l.every(x=>x.date===L)),app.leer("rp_session"),app.leer("rp_streak").last];},de);return r;};
      const bien=await ve("19:00","20:00");expect(bien.slice(0,4)).toEqual([1,L,true,true]);expect(await ve("23:40","00:30")).toEqual(bien);
      /* y el lunes es lunes: su rutina, y la semana nueva a cero, con la pasada contada */
      await en(app,"00:31",()=>{expect([app.w.today(),app.w.rutinaTarjeta(),app.w.weekStats().hechas,app.w.weekStats().racha>0]).toEqual(["2026-12-21","gym_empuje",0,true]);},"2026-12-21");app.reiniciarMemoria();});
    test("si el teléfono recarga la app a las 00:04, sigue donde iba y no pide cerrarlo",async app=>{
      const D=sin(F.dueno());app.reiniciarMemoria();
      await en(app,"23:50",()=>{app.sembrar(D);app.w.openRoutine(K);app.w.enterGuided();marca(app,ids(app).slice(0,3));});const foto=JSON.stringify(app.leer("rp_session"));
      await en(app,"00:04",async()=>{app.reiniciarMemoria();await app.w.entCarga();app.ev("entS={nov:[],m:[]}");expect(app.w.entContexto()).toContain("Ahora: domingo 2026-12-20, 00:04, pasada la medianoche: su entreno de hoy empezó antes y sigue abierto.");app.ev("entS=null");app.w.resumeSessionCheck();app.w.renderHome();expect(app.$("#finov").classList.contains("show")).toBe(false);
        expect(app.w.sessActive(K)).toBe(true);expect(app.texto("#todayCard")).toContain("Continuar");expect(JSON.stringify(app.leer("rp_session"))).toBe(foto);},"2026-12-21");app.reiniciarMemoria();});
    test("con uno abierto pasada la medianoche, lo que el entrenador registra «hoy» queda entero en el domingo, sin hora inventada, y borrarlo se lleva sus series",async app=>{
      const E="gym_empuje",sello=x=>app.w.ds(new app.w.Date(x));
      for(const con of [true,false]){const D=sin(F.dueno());app.reiniciarMemoria();
        await en(app,"23:20",()=>{app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(K);app.w.enterGuided();marca(app,ids(app).slice(0,3));});
        await en(app,"00:20",async()=>{await app.w.entCarga();const id=app.w.effList(E).find(i=>app.ev("EX")[i].load===true);
          app.ev("entAplica")([{tipo:"registrar_sesion",dia:L,rutina:E,ejercicios:con?[{ejercicio_id:id,series:[{peso_kg:30,reps:10,rir:null}]}]:[],hora:null,minutos:null,otra_vez:false,completa:true}],["x"]);
          const h=app.leer("rp_history").filter(x=>x.key===E);expect(h).toHaveLength(1);expect([sello(h[0].iso),h[0].date,h[0].time]).toEqual([L,"20/12/2026",""]);
          const r=(app.leer("rp_logs")[id]||[]);expect(r.map(x=>[x.date,sello(x.t)])).toEqual(con?[[L,L]]:[]);
          app.w.finish();app.w.exitToHome();expect([app.w.today(),app.w.weekStats().hechas]).toEqual(["2026-12-21",0]);
          const c=app.w.__respuestaConfirm;app.w.__respuestaConfirm=true;try{app.w.show("history");app.w.calSessDel(h[0].iso,E);}finally{app.w.__respuestaConfirm=c;}
          expect([app.leer("rp_history").some(x=>x.key===E),!!(app.leer("rp_logs")[id]||[]).length]).toEqual([false,false]);},"2026-12-21");}
      app.reiniciarMemoria();app.sembrar({});});
    test("lo que se empieza desde la pantalla de fin, pasada la medianoche, ya es del lunes",async app=>{
      const de=await entrena(app,"23:40","00:30");
      await en(app,"00:31",()=>{expect(app.w.today()).toBe(L);const s=app.w.startSess("gym_empuje","guided");expect([s.date,app.w.ds(new app.w.Date(s.startedAt)),app.w.today()]).toEqual([de,de,de]);},de);app.reiniciarMemoria();app.sembrar({});});
    test("con el Calendario abierto a las 00:00 y el entreno sin acabar, sigue en el domingo; al acabarlo, pasa al lunes",async app=>{
      const D=sin(F.dueno()),ve=()=>[app.ev("calSel"),(app.$('#history [aria-current="date"]')||{}).getAttribute("aria-label").split(",")[0].split(".")[0].trim()];app.reiniciarMemoria();
      await en(app,"23:50",()=>{app.sembrar(D);app.w.openRoutine(K);app.w.enterGuided();marca(app,ids(app).slice(0,3));app.w.exitToHome();app.ev("calSel=calDia=calY=calM=null");app.w.irA("history");expect(ve()[0]).toBe(L);});
      await en(app,"00:10",()=>{app.w.miraDia();expect(ve()[0]).toBe(L);expect(ve()[1]).toContain("Domingo 20");app.w.openRoutine(K);app.w.enterGuided();app.w.finish();app.w.exitToHome();app.w.irA("history");expect(ve()[0]).toBe("2026-12-21");expect(ve()[1]).toContain("Lunes 21");},"2026-12-21");
      app.reiniciarMemoria();app.sembrar({});});
    test("repasar de noche lo que ya estaba guardado no sujeta el día; en cuanto hay una serie nueva, sí",async app=>{
      const D=sin(F.dueno()),dia=()=>en(app,"00:30",()=>app.w.today(),"2026-12-21");app.reiniciarMemoria();
      await en(app,"21:00",()=>{app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(K);app.w.enterGuided();marca(app,ids(app));app.w.finish();app.w.exitToHome();expect(app.leer("rp_session")).toBe(null);});
      await en(app,"23:50",()=>{app.w.openRoutine(K);app.w.enterGuided();app.w.ensureSess(K,"guided");app.w.markCheck(K,ids(app)[0],true);expect([app.leer("rp_session").date,app.w.today()]).toEqual([L,L]);});
      expect(await dia()).toBe("2026-12-21");
      await en(app,"23:55",()=>{app.w.apuntaSerie(app.w.effList(K).find(i=>app.ev("EX")[i].load===true),40,10,null,null);});
      expect(await dia()).toBe(L);app.reiniciarMemoria();app.sembrar({});});
    /* HU-141: guardado a medias, y otro rato de la misma rutina con una sola cosa nueva antes de las 00:00 */
    const otroRato=async(app,fn)=>{const D=sin(F.dueno());app.reiniciarMemoria();
      await en(app,"21:00",()=>{app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(K);app.w.enterGuided();marca(app,ids(app).slice(0,5));app.w.finish();app.w.exitToHome();});
      await en(app,"23:55",()=>{app.w.openRoutine(K);app.w.enterGuided();app.w.ensureSess(K,"guided");return fn();});};
    test("otro rato de la misma rutina: quitar y volver a poner lo único nuevo pasada la medianoche no lo cambia de día",async app=>{
      let id;await otroRato(app,()=>{id=ids(app)[6];app.w.markCheck(K,id,true);expect(app.w.today()).toBe(L);});
      await en(app,"00:10",()=>{expect(app.w.today()).toBe(L);app.w.markCheck(K,id,false);expect(app.w.today()).toBe(L);app.w.markCheck(K,id,true);
        expect([app.w.today(),!!(app.leer("rp_checks")[L][K]||{})[id],Object.keys(app.leer("rp_checks"))]).toEqual([L,true,[L]]);app.w.finish();
        expect(app.leer("rp_history").filter(x=>x.key===K).map(x=>x.date)).toEqual([L,L].map(d=>d.split("-").reverse().join("/")));},"2026-12-21");app.reiniciarMemoria();app.sembrar({});});
    test("otro rato de la misma rutina: borrar la única serie nueva pasada la medianoche, y deshacerlo, no parte el entreno",async app=>{
      let id;await otroRato(app,()=>{id=ids(app).slice(5).find(i=>app.ev("EX")[i].load===true);app.w.apuntaSerie(id,40,10,null,null);});
      await en(app,"00:10",()=>{app.w.delSet(id,"s",0,0,1);expect(app.w.today()).toBe(L);app.w.deshacerSerie();app.w.apuntaSerie(id,40,9,null,null);
        const s=app.leer("rp_session");expect([s.date,s.log[id].map(x=>x.reps)]).toEqual([L,[10,9]]);},"2026-12-21");app.reiniciarMemoria();app.sembrar({});});
    test("otro rato de la misma rutina: un sostén a medias, con un solo lado hecho, también sujeta el día",async app=>{
      const M="postura_movilidad",id="elevador_escapula",D=sin(F.dueno());app.reiniciarMemoria();
      await en(app,"21:00",()=>{app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(M);app.w.enterGuided();ids(app).filter(x=>x!==id).slice(0,2).forEach(x=>app.w.markCheck(M,x,true));app.w.finish();app.w.exitToHome();expect(app.leer("rp_session")).toBe(null);});
      await en(app,"23:57",()=>{app.w.openRoutine(M);app.w.enterGuided();app.w.ensureSess(M,"guided");const i=app.ev("steps").findIndex(x=>x.id===id);app.ev("stepi="+i);expect(app.ev("steps[stepi].side")).toBe("izq");app.w.guardaHold(true,30);});
      await en(app,"00:02",()=>{expect(app.w.today()).toBe(L);app.ev("stepi++");app.w.guardaHold(true,30);app.w.markCheck(M,id,true);expect([Object.keys(app.leer("rp_checks")),app.leer("rp_holds")[id].map(x=>[x.date,x.side])]).toEqual([[L],[[L,"izq"],[L,"der"]]]);},"2026-12-21");
      app.reiniciarMemoria();app.sembrar({});});
    test("repetir de noche un cronómetro que ya estaba guardado es repasar: no sujeta el día",async app=>{
      const M="postura_movilidad",id="elevador_escapula",D=sin(F.dueno());app.reiniciarMemoria();
      await en(app,"21:00",()=>{app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(M);app.w.enterGuided();ids(app).forEach(x=>app.w.markCheck(M,x,true));app.w.finish();app.w.exitToHome();});
      await en(app,"23:50",()=>{app.w.openRoutine(M);app.w.enterGuided();app.w.ensureSess(M,"guided");app.ev("stepi="+app.ev("steps").findIndex(x=>x.id===id));app.w.guardaHold(true,30);});
      await en(app,"00:30",()=>{expect(app.w.today()).toBe("2026-12-21");},"2026-12-21");app.reiniciarMemoria();app.sembrar({});});
    test("«Deshacer» de una serie de anoche no la mete en el entreno de hoy: lo dice, y las dos listas quedan bien",async app=>{
      const D=sin(F.dueno());let id;app.reiniciarMemoria();
      await en(app,"23:35",()=>{app.sembrar(D);app.w.mergeCustom();app.w.openRoutine(K);app.w.enterGuided();id=ids(app).find(i=>app.ev("EX")[i].load===true);[10,11].forEach(r=>app.w.apuntaSerie(id,40,r,null,null));});
      await en(app,"02:50",()=>{app.w.delSet(id,"s",0,1,2);app.w.apuntaSerie(id,40,7,null,null);app.w.deshacerSerie();
        expect(app.texto("#toast")).toContain("Ese entreno ya se cerró");const s=app.leer("rp_session");expect([s.date,s.log[id].map(x=>x.reps)]).toEqual(["2026-12-21",[7]]);
        expect(app.leer("rp_logs")[id].map(r=>[r.date,r.sets.map(x=>x.reps)])).toEqual([[L,[10]]]);},"2026-12-21");app.reiniciarMemoria();app.sembrar({});});
    test("la noche en que el reloj se adelanta, lo de «hoy» pasada la medianoche también queda en su día",async app=>{
      const D=sin(F.dueno()),S="2026-03-29";app.reiniciarMemoria();await app.w.entCarga();
      await app.enZona("Europe/Madrid",()=>{app.sembrar(D);app.w.openRoutine(K);app.w.enterGuided();marca(app,ids(app).slice(0,2));},S+"T23:20:00+02:00");
      await app.enZona("Europe/Madrid",()=>{expect(app.w.today()).toBe(S);expect(app.w.ds(new app.w.Date(app.w.entSello(S)))).toBe(S);},"2026-03-30T00:20:00+02:00");app.reiniciarMemoria();app.sembrar({});});
    test("dejado sin cerrar más de tres horas, o visto por la mañana, ya es el día nuevo; y sin entreno abierto, siempre",async app=>{
      const D=sin(F.dueno()),dia=(h,d)=>en(app,h,()=>app.w.today(),d||"2026-12-21");app.reiniciarMemoria();
      await en(app,"23:50",()=>{app.sembrar(D);app.w.openRoutine(K);app.w.enterGuided();marca(app,ids(app).slice(0,3));});
      expect([await dia("00:01"),await dia("02:40"),await dia("03:10"),await dia("07:00"),await dia("00:30","2026-12-22")]).toEqual([L,L,"2026-12-21","2026-12-21","2026-12-22"]);
      app.w.localStorage.removeItem("rp_session");expect(await dia("00:01")).toBe("2026-12-21");
      app.w.localStorage.setItem("rp_session","{roto");expect(await dia("00:01")).toBe("2026-12-21");app.reiniciarMemoria();app.sembrar({});});
  });

  /* registrar justo pasada la medianoche cierra la sesion de ayer (touchSess
     abre la de hoy) y con ella se vacia la memoria: el numero de la serie se
     leia despues, de una lista que ya no estaba, y un record daba TypeError */
  escenario("Registrar una serie al cruzar la medianoche",F.vacio,()=>{
    /* seguido es el mismo entreno (HU-136); dejado mas de tres horas, el de ayer se cierra */
    for(const seguido of [true,false])test("un récord a las 00:00 se registra sin error y no se marca en una serie que no está en la sesión"+(seguido?", entrenando seguido":", tras más de tres horas"),async app=>{
      await aLaSerie(app,{reducido:true});
      const RD=app.w.Date;let t=0;
      app.w.Date=class extends RD{constructor(...a){if(a.length)super(...a);else super(t);}static now(){return t;}};
      try{
        /* el dia antes que la hora: un dia sin medianoche no se la lleva */
        const noche=new Date(),madrugada=new Date();noche.setHours(seguido?23:20,59,50,0);
        madrugada.setDate(madrugada.getDate()+1);madrugada.setHours(0,0,10,0);
        const ayer=F.ds(noche);
        t=noche.getTime();app.w.logSet();
        expect(app.leer("rp_session").date).toBe(ayer);
        app.w.skipRest();await app.espera(350);
        expect(app.ev("steps[stepi].setNo")).toBe(2);
        t=madrugada.getTime();expect(app.w.today()).toBe(seguido?ayer:F.ds(madrugada));
        app.ev("curW=62.5;curReps=8");expect(app.w.isPR("press_banca_db",62.5,8)).toBe(true);
        app.w.logSet();
        if(seguido){const s=app.leer("rp_session");expect([s.date,s.log.press_banca_db.map(x=>x.w+"x"+x.reps),(s.pr||[]).some(p=>p.i===1),(s.pr||[]).every(p=>(s.log[p.id]||[])[p.i])]).toEqual([ayer,["60x8","62.5x8"],true,true]);return;}
        /* las dos series quedan guardadas, en la sesion de ayer, que se cerro */
        const l=app.leer("rp_logs").press_banca_db.filter(r=>r.date===ayer);
        expect(l.map(r=>r.sets.map(x=>x.w+"x"+x.reps))).toEqual([["60x8","62.5x8"]]);
        const s=app.leer("rp_session")||{log:{}};
        expect((s.pr||[]).filter(p=>!(s.log[p.id]||[])[p.i])).toEqual([]);
      }finally{app.w.Date=RD;app.reiniciarMemoria();}});
  });

  /* almacenamiento dañado: la app tiene que seguir abriendo */
  const CLAVES=["rp_bw","rp_checks","rp_custom","rp_deload","rp_doses","rp_extras","rp_history","rp_hoy","rp_inc","rp_lastexport","rp_logged","rp_logs",
    "rp_medidas","rp_notes","rp_pain","rp_plan","rp_planes","rp_prefs","rp_rem","rp_reset","rp_rutinas","rp_semana","rp_session","rp_streak","rp_swaps","rp_theme","rp_weekgoal"];
  async function recorrer(app){["history","progress","settings","home"].forEach(v=>{
      app.$('.nav .tab[data-v="'+v+'"]').click();expect(app.activa()).toBe(v);});
    app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");expect(app.activa()).toBe("guided");}
  escenario("Datos dañados",F.vacio,()=>{
    test("JSON roto en todas las claves: arranca y recorre las pantallas",async app=>{
      const c={};CLAVES.forEach(k=>c[k]="{roto");await app.arrancar({__crudo:c});
      expect(app.$$("#routines .rcard").length).toBe(9);await recorrer(app);});
    test("null en todas las claves: arranca y recorre las pantallas",async app=>{
      const c={};CLAVES.forEach(k=>c[k]="null");await app.arrancar({__crudo:c});await recorrer(app);});
    /* antes de v36 una copia con rp_history:{} se importaba y al recargar
       Inicio lanzaba loadHist(...).forEach is not a function: app en blanco */
    test("una copia con la forma cambiada se rechaza entera, antes de preguntar",async app=>{
      await app.arrancar(F.dueno);const antes=app.foto(),n=app.w.__dialogos.length;
      /* de una en una: FileReader va a su ritmo y el aviso dice que esa ya se leyo */
      for(const t of ['{"store":{"rp_history":"{}"}}','{"store":{"rp_plan":{},"rp_bw":[]}}','{"store":{"rp_logs":[]}}',
        '{"store":{"rp_rem":[1]}}','{"store":{"rp_deload":[1]}}','{"store":{"rp_reset":[1]}}','{"store":{"rp_rutinas":[1]}}','{"store":{"rp_hoy":[]}}','{"store":{"rp_semana":[]}}','{"store":{"rp_planes":{}}}','{"store":{"rp_theme":5}}','{"store":{"rp_schema":"\\"1\\""}}',
        '{"store":{"rp_schema":-1}}']){sinAviso(app);importar(app,t);
        await app.hasta(()=>app.texto("#toast").indexOf("no es una copia válida")>=0,3000,"el rechazo de "+t);
        expect(app.foto()).toEqual(antes);}
      expect(pregunto(app,n)).toBe(0);});
    test("claves ya guardadas con otra forma: arranca y recorre las pantallas",async app=>{
      const c={rp_history:"{}",rp_plan:"{}",rp_bw:"{}",rp_medidas:"{}",rp_logs:"[]",rp_custom:"[]",rp_extras:"[]",
        rp_swaps:"[]",rp_doses:"[]",rp_checks:"[]",rp_logged:"[]",rp_pain:"[]",rp_notes:"[]",rp_inc:"[]",rp_prefs:"[]",
        rp_streak:"[]",rp_weekgoal:"[]",rp_rem:"[]",rp_hoy:"[]",rp_semana:"[]",rp_deload:"[]",rp_reset:"[]",rp_rutinas:"[]",rp_session:"[]",rp_theme:"5",rp_lastexport:"[]",rp_schema:"[]"};
      await app.arrancar({__crudo:c});
      expect(app.$$("#routines .rcard").length).toBe(9);await recorrer(app);
      /* leer con otra forma no reescribe nada: la copia lo exportaria tal cual */
      expect(localStorage.getItem("rp_history")).toBe("{}");});
  });

  /* registros raros por dentro de una clave con buena forma: copias tocadas a
     mano o de una version que fallo. Cada caso, sobre los datos del dueño:
     {claves}, y lo que la app tiene que leer de ellas. Lo bueno se queda, lo
     malo se arregla o se quita, y las demas claves ni se tocan */
  const RAROS=()=>{const h=F.fecha(0),a=F.fecha(3),ms=F.momento(3,18,30).getTime(),dma=f=>f.split("-").reverse().join("/"),
      serie={w:30,reps:8,t:Date.now()-60000},buena=F.dueno().rp_history[0],
      ses=mas=>Object.assign({v:1,key:"gym_empuje",date:h,startedAt:F.inicio(20),lastAt:F.inicio(5),stepi:0,src:"guided",log:{press_banca_db:[serie]}},mas),
      hist=mas=>Object.assign({},buena,mas),lee=k=>w=>JSON.parse(JSON.stringify(w.jget(k,null)));
    const s1=ses(),h1=hist({iso:F.momento(3,18,30).toISOString(),date:dma(a)});
    return [
    ["una serie nula en la sesión",{rp_session:ses({log:{press_banca_db:[null,serie],fondos_paralelas:[null],remo_maquina:"x"}})},w=>w.sessLog("gym_empuje"),{press_banca_db:[serie]}],
    ["la sesión con fecha numérica",{rp_session:ses({date:Date.now()})},w=>w.loadSess().date,h],
    ["las notas y los parones de la sesión",{rp_session:ses({notes:{press_banca_db:"Codos cerrados",remo_maquina:{a:1}},pausas:[null,5,[1],["x",2],[1,2]]})},
      w=>[w.loadSess().notes,w.loadSess().pausas],[{press_banca_db:"Codos cerrados"},[[1,2]]]],
    ["las notas y los parones con otra forma",{rp_session:ses({notes:[null],pausas:{a:1},pr:"x",swapHoy:[],dosis:5,stepi:null})},lee("rp_session"),(({stepi,...x})=>x)(s1)],
    ["las horas de aviso como objeto",{rp_rem:{enabled:false,times:{0:"07:00",1:5,2:"19:30"}}},w=>w.loadRem().times,["07:00","19:30"]],
    ["una hora de aviso que no lo es: se queda, para verla y poder quitarla",{rp_rem:{enabled:true,times:["<b>x</b>",null,"07:00"]}},w=>w.loadRem().times,["<b>x</b>","07:00"]],
    ["los avisos sin horas",{rp_rem:{}},w=>w.loadRem().times,[]],
    ["los pasos de uno propio como texto",{rp_custom:{u_l8k2x1:Object.assign({},F.dueno().rp_custom.u_l8k2x1,{steps:"Pecho apoyado\nTira con los codos"}),u_nulo:null}},
      w=>w.eval("EX").u_l8k2x1.steps,["Pecho apoyado","Tira con los codos"]],
    ["las series y repeticiones de uno propio",{rp_custom:{u_l8k2x1:Object.assign({},F.dueno().rp_custom.u_l8k2x1,{sets:"x",reps:{a:1},rest:60})}},
      w=>[w.eval("EX").u_l8k2x1.sets,w.eval("EX").u_l8k2x1.reps,w.eval("EX").u_l8k2x1.rest],[3,10,60]],
    ["sesiones del historial con fecha numérica, sin fecha o nulas",{rp_history:[null,5,hist({iso:h1.iso,date:ms}),hist({iso:null,date:ms}),hist({iso:"x",date:"y"}),h1]},
      w=>w.loadHist().map(x=>[x.date,w.ds(new w.Date(x.iso))]),[[dma(a),a],[dma(a),a],[dma(a),a]]],
    ["sesiones del historial sin ninguna fecha: se quedan, limpias por dentro",{rp_history:[{key:"gym_empuje",name:"Empuje",time:"07:10",ids:{}},h1]},
      w=>w.loadHist().map(x=>[x.time,x.ids||null]),[["07:10",null],[h1.time,h1.ids]]],
    ["una media sesión con ids que no es lista",{rp_history:[hist({iso:new Date(F.inicio(5)).toISOString(),date:dma(h),exBase:5,exBaseDone:2,ids:{},swapHoy:"x",pr:{}}),h1]},
      w=>w.loadHist().map(x=>[x.exBase||0,x.ids||null]),[[5,null],[0,h1.ids]]],
    ["las series que tocaban en una sesión, si no son números (HU-121)",{rp_history:[hist({iso:new Date(F.inicio(5)).toISOString(),date:dma(h),exBase:5,exBaseDone:2,serBase:"x",serBaseDone:{}}),Object.assign({},h1,{serBase:20,serBaseDone:13})]},
      w=>w.loadHist().map(x=>["serBase" in x,"serBaseDone" in x,x.serBase||0,w.trabajo([x])]),[[false,false,0,22-(+hist({}).sets||0)],[true,true,20,-1]]],
    ["pesajes que no lo son o con fecha numérica",{rp_bw:[5,null,{date:"ayer",kg:70},{date:a,kg:"x"},{date:ms,kg:71},{date:h,kg:72}]},w=>w.loadBW(),[{date:a,kg:71},{date:h,kg:72}]],
    ["medidas con fecha numérica",{rp_medidas:[5,{date:ms,brazo:36},{brazo:37}]},w=>w.loadMed(),[{date:a,brazo:36}]],
    ["segundos de los sostenes",{rp_holds:{equilibrio_unipodal:[null,5,{date:ms,sec:20,ok:true},{sec:9}],plancha:{a:1}}},w=>[w.holdsDe("equilibrio_unipodal"),w.holdsDe("plancha")],[[{date:a,sec:20,ok:true}],[]]],
    ["los agregados",{rp_extras:{gym_empuje:{a:1},gym_pierna:"x",gym_tiron:["curl_concentrado"]}},w=>w.loadExtras(),{gym_tiron:["curl_concentrado"]}],
    ["las rutinas propias",{rp_rutinas:{v:1,r:{gym_empuje:{name:{a:1},list:["press_banca_db",5,null],alt:{press_banca_db:["flexiones",7],fondos_paralelas:"x"}},gym_pierna:5,r_1:{name:"Mía",group:"Casa",list:["press_banca_db"],warm:"x",propia:true},"con espacio":{list:["press_banca_db"]}}}},
      lee("rp_rutinas"),{v:1,r:{gym_empuje:{list:["press_banca_db"],alt:{press_banca_db:["flexiones"]}},r_1:{name:"Mía",group:"Casa",list:["press_banca_db"],propia:true}}}],
    ["las molestias",{rp_pain:{press_banca_db:{a:1},hack_squat:5,prensa_inclinada:[a]}},w=>w.loadPain(),{prensa_inclinada:[a]}],
    ["las salidas del estancamiento",{rp_reset:{press_banca_db:null,hack_squat:5,curl_barra:{accion:"serie",date:a},prensa_inclinada:{accion:"bajar",date:5}}},lee("rp_reset"),{curl_barra:{accion:"serie",date:a}}],
    ["la descarga",{rp_deload:{from:5,to:h,hist:[null,5,{from:F.fecha(60),to:F.fecha(54)},{from:"x"}]}},w=>w.descargas(),[{from:F.fecha(60),to:F.fecha(54)}]],
    ["la descarga con hist que no es lista",{rp_deload:{from:F.fecha(60),to:F.fecha(54),hist:{a:1}}},w=>w.descargas().map(x=>[x.from,x.to]),[[F.fecha(60),F.fecha(54)]]],
    ["la banda y los aparatos",{rp_prefs:{goal:"masa",banda:{remo_banda:a,jalon_banda:5},equipo:[null,"mancuerna"],grupos:{a:1},pesosDB:[null,2,"x",4]}},
      lee("rp_prefs"),{goal:"masa",banda:{remo_banda:a},equipo:["mancuerna"],pesosDB:[2,4]}],
    ["la banda y los aparatos con otra forma",{rp_prefs:{goal:"masa",banda:[5],equipo:[null],grupos:["Gimnasio",5],pesosDB:{a:1}}},lee("rp_prefs"),{goal:"masa",grupos:["Gimnasio"]}],
    ["registros sin fecha o que no son lista",{rp_logs:Object.assign(F.dueno().rp_logs,{curl_barra:{a:1},pec_deck:[null,{sets:[]},{date:ms,k:"gym_tiron",t:ms,sets:[null,{w:40,reps:12,t:ms}]}]})},
      w=>[w.loadLogs().curl_barra||null,w.loadLogs().pec_deck],[null,[{date:a,k:"gym_tiron",t:ms,sets:[{w:40,reps:12,t:ms}]}]]]];};
  /* todas las pantallas que leen datos, y Ajustes hasta su ultima linea */
  async function recorrerTodo(app){await recorrer(app);
    app.w.openQueda();app.w.openFinish();app.w.show("history");app.w.calPick(F.fecha(0));app.w.calPick(F.fecha(3));
    app.w.openRoutine("gym_tiron");
    app.ajustes().forEach(t=>app.ajuste(t));app.ajuste("datos");expect(app.texto("#dataInfo")).toMatch(/en historial/);}
  escenario("Registros raros",F.vacio,()=>{
    /* los casos se rehacen en cada prueba: sus fechas salen de hoy */
    RAROS().forEach(([nombre],i)=>{
      test("ya en el teléfono: "+nombre,async app=>{const [,claves,lee,queda]=RAROS()[i];
        await app.arrancar(Object.assign(F.dueno(),claves));
        expect(JSON.parse(JSON.stringify(lee(app.w)))).toEqual(queda);
        await recorrerTodo(app);});});
    test("todos a la vez en una copia: entra, lo bueno de cada clave se queda y el resto llega idéntico",async app=>{
      await app.arrancar();const D=F.dueno(),raras={},ks={};
      /* de cada clave, su primer caso; las demas claves, como las escribe la app */
      RAROS().forEach(([n,c,lee,queda])=>{const k=Object.keys(c)[0];if(ks[k])return;ks[k]=[lee,queda];raras[k]=c[k];});
      const recarga=app.cargo();const S=Object.assign({},D,raras);Object.keys(S).forEach(k=>{S[k]=JSON.stringify(S[k]);});importar(app,JSON.stringify({store:S}));await recarga;await app.listo();
      Object.keys(D).filter(k=>!raras[k]&&k!=="rp_weekgoal").forEach(k=>expect([k,app.leer(k)]).toEqual([k,D[k]]));
      Object.keys(ks).forEach(k=>expect([k,JSON.parse(JSON.stringify(ks[k][0](app.w)))]).toEqual([k,ks[k][1]]));
      expect(/null/.test(["rp_session","rp_history","rp_bw","rp_logs","rp_holds"].map(k=>localStorage.getItem(k)).join())).toBe(false);
      await recorrerTodo(app);});
    test("una copia entera y buena, con todas las claves nuevas, va y vuelve sin que cambie una coma",async app=>{
      const h=F.fecha(0),a=F.fecha(3),D=F.aMedias();
      Object.assign(D.rp_session,{notes:{press_banca_db:"Codos cerrados"},pausas:[[1,2]],swapHoy:{cruce_poleas:"aperturas_db"},dosis:{press_banca_db:3},
        holds:{equilibrio_unipodal:[20]},pr:[{id:"press_banca_db",w:30,reps:8,lvl:1,i:0,kind:"w"}]});
      Object.assign(D.rp_prefs,{banda:{remo_banda:a},equipo:[],grupos:["Gimnasio"],pesosDB:[1.25,4]});
      Object.assign(D,{rp_holds:{equilibrio_unipodal:[{date:a,sec:20,ok:true},{date:h,sec:25,ok:false}]},
        rp_reset:{curl_barra:{accion:"bajar",date:a,w:20,t:1}},rp_deload:{from:a,to:h,hist:[{from:F.fecha(60),to:F.fecha(54)}]}});
      await app.arrancar(D);const antes=comoCopia(app),d=await exportar(app);
      localStorage.clear();const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);});
  });

  /* rp_schema (v36): las migraciones corren al arrancar, antes de cualquier
     lectura, en orden y una sola vez. La 1 solo declara el esquema. */
  escenario("Esquema de datos (rp_schema)",F.dueno,()=>{
    test("datos de v35 sin rp_schema: al arrancar quedan en el esquema actual",app=>{
      expect(app.ev("SCHEMA")).toBeGreaterThan(0);
      expect(app.ev("SCHEMA")).toBe(app.ev("MIGRACIONES.length"));
      expect(app.leer("rp_schema")).toBe(app.ev("SCHEMA"));});
    test("la migración 1 declara el esquema sin tocar ningún dato",app=>{
      localStorage.removeItem("rp_schema");const antes=app.foto();
      expect(app.w.migrarDatos()).toBe(app.ev("SCHEMA"));
      const despues=app.foto();expect(despues.rp_schema).toBe(String(app.ev("SCHEMA")));
      delete despues.rp_schema;expect(despues).toEqual(antes);});
    test("migrar dos veces deja el mismo estado, también tras recargar",async app=>{
      app.w.migrarDatos();const una=app.foto();
      app.w.migrarDatos();expect(app.foto()).toEqual(una);
      await app.recargar();expect(app.foto()).toEqual(una);});
    test("rp_schema dañado se rehace; uno de una versión más nueva no se toca",app=>{
      const S=app.ev("SCHEMA");
      ["{roto",'"1"',"-2","1.5","null"].forEach(v=>{localStorage.setItem("rp_schema",v);app.w.migrarDatos();
        expect(app.leer("rp_schema")).toBe(S);});
      localStorage.setItem("rp_schema","99");const antes=app.foto();
      expect(app.w.migrarDatos()).toBe(99);expect(app.foto()).toEqual(antes);
      localStorage.setItem("rp_schema",String(S));});
    test("las migraciones corren en orden, una sola vez, y la que falla no avanza el esquema",app=>{
      const M=app.w.MIGRACIONES,n=M.length,orden=()=>app.leer("rp_prueba_orden")||[];
      const anota=i=>{localStorage.setItem("rp_prueba_orden",JSON.stringify(orden().concat(i)));};
      let falla=true;
      M.push(()=>anota(n+1));M.push(()=>{if(falla)throw new Error("migración rota");anota(n+2);});
      try{let err=null;try{app.w.migrarDatos();}catch(e){err=e;}
        expect(err&&err.message).toBe("migración rota");
        expect(app.leer("rp_schema")).toBe(n+1);
        expect(orden()).toEqual([n+1]);
        falla=false;expect(app.w.migrarDatos()).toBe(n+2);
        expect(orden()).toEqual([n+1,n+2]);
        app.w.migrarDatos();expect(orden()).toEqual([n+1,n+2]);
      }finally{M.length=n;localStorage.removeItem("rp_prueba_orden");localStorage.setItem("rp_schema",String(n));}});
    test("una copia vieja sin rp_schema se importa y se migra en el acto",async app=>{
      const data=JSON.parse((await exportar(app)).texto),n=app.ev("SCHEMA");
      expect(data.store.rp_schema).toBe(String(n));
      delete data.store.rp_schema;
      /* una migracion de prueba demuestra que la copia pasa por la cadena,
         sin esperar a la recarga */
      app.w.MIGRACIONES.push(()=>{localStorage.setItem("rp_prueba_migrada","true");});
      localStorage.clear();sinAviso(app);
      const recarga=app.cargo();importar(app,JSON.stringify(data));
      await app.hasta(()=>app.texto("#toast").indexOf("Copia restaurada")>=0,3000,"el aviso de restaurada");
      expect(app.leer("rp_schema")).toBe(n+1);
      expect(app.leer("rp_prueba_migrada")).toBe(true);
      await recarga;await app.listo();
      /* tras recargar la app vuelve a su cadena real: un esquema mas nuevo no se toca */
      expect(app.leer("rp_schema")).toBe(n+1);
      const f=app.foto();delete f.rp_schema;delete f.rp_prueba_migrada;
      expect(f).toEqual(data.store);
      localStorage.removeItem("rp_prueba_migrada");localStorage.setItem("rp_schema",String(n));});
    test("una copia de una versión más nueva no se importa",async app=>{
      const antes=app.foto(),n=app.w.__dialogos.length;sinAviso(app);
      importar(app,JSON.stringify({store:{rp_schema:99,rp_history:[]}}));
      await app.hasta(()=>app.texto("#toast").indexOf("versión más nueva")>=0,3000,"el aviso de copia más nueva");
      expect(app.foto()).toEqual(antes);
      expect(pregunto(app,n)).toBe(0);});
  });

  /* rp_inc (v36): el salto de placa de cada maquina viaja en la copia */
  const SALTOS_GIMNASIO={jalon_pecho:5,extension_triceps_polea:4.5,pec_deck:7,remo_maquina:2.5};
  escenario("Copia de seguridad con saltos de máquina (rp_inc)",()=>Object.assign(F.dueno(),{rp_inc:SALTOS_GIMNASIO}),()=>{
    test("exportar → importar conserva rp_inc con sus valores",async app=>{
      const antes=comoCopia(app);
      expect(app.leer("rp_inc")).toEqual(SALTOS_GIMNASIO);
      const d=await exportar(app),data=JSON.parse(d.texto);
      expect(JSON.parse(data.store.rp_inc)).toEqual(SALTOS_GIMNASIO);
      localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);
      expect(app.leer("rp_inc")).toEqual(SALTOS_GIMNASIO);
      /* y la app los usa al volver */
      expect(["jalon_pecho","extension_triceps_polea","pec_deck","remo_maquina"].map(id=>app.w.stepFor(id,40))).toEqual([5,4.5,7,2.5]);});
    test("una copia con rp_inc que no es un objeto se rechaza entera, antes de preguntar",async app=>{
      const antes=app.foto(),n=app.w.__dialogos.length;
      for(const t of ['{"store":{"rp_inc":"[5]"}}','{"store":{"rp_inc":"5"}}']){sinAviso(app);importar(app,t);
        await app.hasta(()=>app.texto("#toast").indexOf("no es una copia válida")>=0,3000,"el rechazo de "+t);
        expect(app.foto()).toEqual(antes);}
      expect(pregunto(app,n)).toBe(0);});
  });

  escenario("Copia de seguridad (datos de la madre)",F.madre,()=>{
    test("ida y vuelta idéntica, con la sesión en curso y rp_schema",async app=>{
      const antes=comoCopia(app);
      expect(antes.rp_schema).toBe(String(app.ev("SCHEMA")));
      expect(antes.rp_session).toBeTruthy();
      const d=await exportar(app),data=JSON.parse(d.texto);
      expect(data.store).toEqual(antes);
      localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);
      /* y la copia de la copia sale igual */
      expect(JSON.parse((await exportar(app)).texto).store).toEqual(data.store);});
    /* HU-17: lo que va sin peso se mide en reps sin cambiar la forma de nada,
       asi que una copia de v35 (sin rp_schema) entra y cuenta igual */
    test("una copia de v35 importada cuenta las reps sin peso igual que antes de exportar",async app=>{
      const mide=()=>({ov:app.w.overloadIndex(9),st:app.w.stalled(),txt:app.progresoEntero().textContent.replace(/\s+/g," ").trim()});
      /* con los dos objetivos: en salud (el de este juego) mantenerse en el
         tope no es estancarse (HU-16), y las dos de banda se quedan en 12,
         su tope; el radar en reps sale con masa. rp_prefs vuelve tal cual */
      const conObjetivo=(g,fn)=>{const raw=localStorage.getItem("rp_prefs"),p=JSON.parse(raw);p.goal=g;
        localStorage.setItem("rp_prefs",JSON.stringify(p));try{return fn();}finally{localStorage.setItem("rp_prefs",raw);}};
      const mideAmbos=()=>({salud:conObjetivo("salud",mide),masa:conObjetivo("masa",mide)});
      const antes=mideAmbos(),claves=app.claves();
      expect(antes.salud.ov.detalle.filter(d=>d.m==="reps").length).toBeGreaterThan(0);
      expect(antes.masa.ov.detalle.filter(d=>d.m==="reps").length).toBeGreaterThan(0);
      expect(antes.masa.st.filter(x=>x.m==="reps").length).toBeGreaterThan(0);
      expect(antes.salud.st.filter(x=>x.m==="reps")).toEqual([]);
      const data=JSON.parse((await exportar(app)).texto);delete data.store.rp_schema;
      localStorage.clear();
      const recarga=app.cargo();importar(app,JSON.stringify(data));await recarga;await app.listo();
      expect(app.claves()).toEqual(claves);
      expect(app.leer("rp_schema")).toBe(app.ev("SCHEMA"));
      expect(mideAmbos()).toEqual(antes);});
  });

  /* HU-13: la reserva (s.rir) tambien se anota en las series sin carga, y
     mueve la propuesta: tiene que viajar en la copia, en rp_logs y en la
     sesion a medias, con 0 (que no es «sin anotar») y con 3 («3+») */
  const conReservaSinCarga=()=>{const D=F.madre();
    ["flexiones_pared","remo_banda"].forEach((id,j)=>D.rp_logs[id].forEach((r,i)=>r.sets.forEach((s,n)=>{
      if((i+n+j)%3!==2)s.rir=(i+n+j)%3===0?0:3;})));
    D.rp_session.log.remo_banda=[{w:0,reps:12,t:D.rp_session.startedAt+90000,rir:0},{w:0,reps:11,t:D.rp_session.startedAt+150000}];
    return D;};
  escenario("Copia de seguridad con reserva en series sin carga (HU-13)",conReservaSinCarga,()=>{
    test("exportar → importar conserva s.rir en las series sin carga, también el 0 y la serie sin anotar",async app=>{
      const antes=comoCopia(app),rirs=()=>{const l=app.leer("rp_logs");
        return ["flexiones_pared","remo_banda"].map(id=>l[id].map(r=>r.sets.map(s=>s.rir===undefined?"-":s.rir)));};
      const esperado=rirs(),prop=()=>[["salud_fuerza_a","flexiones_pared"],["salud_fuerza_b","remo_banda"]].map(([k,id])=>app.w.todayTarget(k,id)),
        propAntes=prop();
      /* hay de las tres clases: 0, 3+ y sin anotar, y son ejercicios sin carga */
      ["flexiones_pared","remo_banda"].forEach(id=>expect(app.ev("EX")[id].load).toBe(false));
      const planas=[].concat(...esperado.map(x=>[].concat(...x)));
      [0,3,"-"].forEach(v=>expect(planas.indexOf(v)>=0).toBe(true));
      const d=await exportar(app),data=JSON.parse(d.texto);
      expect(data.store).toEqual(antes);
      localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);
      expect(rirs()).toEqual(esperado);
      expect(app.leer("rp_session").log.remo_banda.map(x=>x.rir===undefined?"-":x.rir)).toEqual([0,"-"]);
      /* y la propuesta de despues de importar la lee igual que antes */
      expect(prop()).toEqual(propAntes);
      expect(JSON.parse((await exportar(app)).texto).store).toEqual(data.store);});
  });

  /* HU-11: en pantalla solo queda la racha de semanas (weekStats), pero
     rp_streak se sigue escribiendo igual: su total es «N sesiones en total» */
  escenario("Racha diaria guardada (rp_streak)",F.dueno,()=>{
    test("terminar una sesión escribe rp_streak como siempre (completeDay)",app=>{
      const s0=app.leer("rp_streak"),hoy=app.w.today();
      expect(s0.last).not.toBe(hoy);
      app.w.markCheck("gym_empuje","caminadora",true);
      const res=app.w.finishSession("gym_empuje","sheet");
      expect(!!res&&!res.lleno).toBe(true);
      const cuenta=s0.last===app.w.yesterday()?s0.count+1:1;
      expect(app.leer("rp_streak")).toEqual({count:cuenta,best:Math.max(s0.best,cuenta),last:hoy,total:s0.total+1});
      expect(res.streak).toEqual(app.leer("rp_streak"));
      /* una segunda sesion el mismo dia suma al total y no a la cuenta */
      app.w.markCheck("gym_tiron","caminadora",true);
      expect(!!app.w.finishSession("gym_tiron","sheet")).toBe(true);
      expect(app.leer("rp_streak")).toEqual({count:cuenta,best:Math.max(s0.best,cuenta),last:hoy,total:s0.total+1});
      app.reiniciarMemoria();});
    test("recalcStreak recuenta los días seguidos desde el historial sin bajar el total",app=>{
      const h=app.leer("rp_history"),dias=new Set(h.map(x=>F.ds(new Date(x.iso)))),s0=app.leer("rp_streak");
      let d=new Date(),n=0;if(!dias.has(F.ds(d)))d.setDate(d.getDate()-1);
      while(dias.has(F.ds(d))){n++;d.setDate(d.getDate()-1);}
      const s=app.w.recalcStreak();
      expect(Object.keys(s).sort()).toEqual(["best","count","last","total"]);
      expect([s.count,s.last,s.total]).toEqual([n,[...dias].sort().pop(),Math.max(s0.total,h.length)]);
      expect(s.best).not.toBeLessThan(s0.best);
      expect(app.leer("rp_streak")).toEqual(s);});
    test("exportar → importar conserva rp_streak intacto y la racha semanal sale igual",async app=>{
      const antes=localStorage.getItem("rp_streak"),w=app.w.weekStats(),d=await exportar(app);
      expect(JSON.parse(d.texto).store.rp_streak).toBe(antes);
      localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(localStorage.getItem("rp_streak")).toBe(antes);
      expect(app.w.weekStats()).toEqual(w);
      expect(app.texto("#stCount")).toBe(String(w.racha));});
  });

  /* v35 congelaba en rp_weekgoal solo la meta de la semana viva: las semanas
     anteriores no tienen foto y se miden con la meta actual. Con todas las
     sesiones del juego de gimnasio completas, cada semana entera lleva 3 de fuerza. */
  function semanasV35(){const D=F.dueno();D.rp_history.forEach(h=>{h.exTotal=h.exDone;});delete D.rp_weekgoal;return D;}
  escenario("Racha semanal con datos de v35 (sin rp_weekgoal de semanas viejas)",semanasV35,()=>{
    /* primero el dia y despues la hora (ver lunes() en pruebas_pantallas.js) */
    const lun=d=>{const x=new Date(d);x.setDate(x.getDate()-((x.getDay()+6)%7));x.setHours(0,0,0,0);return F.ds(x);};
    const haceSemanas=i=>{const x=new Date();x.setDate(x.getDate()-7*i);return lun(x);};
    /* cuenta aparte: semanas seguidas hacia atras desde la pasada con al
       menos su meta de sesiones de fuerza (60 % hecho), y la actual si ya
       la cumplio */
    function esperada(app,meta,fotos){const G=app.ev("GYMKEYS"),m={};
      app.leer("rp_history").forEach(h=>{if(G.indexOf(h.key)<0||(h.exTotal&&h.exDone/h.exTotal<0.6))return;
        const k=lun(new Date(h.iso));m[k]=(m[k]||0)+1;});
      const metaDe=k=>fotos&&fotos[k]!=null?fotos[k]:meta;let r=0;
      for(let i=1;i<300;i++){const k=haceSemanas(i);if((m[k]||0)>=metaDe(k))r++;else break;}
      return r+((m[lun(new Date())]||0)>=meta?1:0);}
    const plan4=["gym_empuje","gym_tiron","gym_pierna","gym_empuje",null,null,"rest"];
    test("la racha se mide con la meta actual y solo se congela la semana en curso",app=>{
      const w=app.w.weekStats();
      expect(w.goal).toBe(3);
      expect(w.racha).toBe(esperada(app,3));
      expect(w.racha).toBeGreaterThan(3);
      expect(w.mejor).not.toBeLessThan(w.racha);
      expect(app.leer("rp_weekgoal")).toEqual({[lun(new Date())]:3});
      expect(app.texto("#stCount")).toBe(String(w.racha));});
    test("con la meta subida a 4 las semanas sin foto se miden con 4; las congeladas guardan la suya",app=>{
      /* semanas cerradas cumplidas con 3: la actual no puede llegar a 4 (el
         juego de gimnasio entrena lunes, miercoles y viernes, y hoy aun no) */
      const plan=localStorage.getItem("rp_plan"),w3=app.w.weekStats(),cerradas=w3.racha-(w3.semanaOK?1:0);
      try{localStorage.setItem("rp_plan",JSON.stringify(plan4));
        expect(app.w.weekStats().goal).toBe(4);
        expect(app.w.weekStats().racha).toBe(esperada(app,4));
        expect(app.w.weekStats().racha).toBe(0);
        /* como si v36 hubiera congelado las semanas viejas con 3 */
        const fotos={};for(let i=1;i<=8;i++)fotos[haceSemanas(i)]=3;
        localStorage.setItem("rp_weekgoal",JSON.stringify(fotos));
        const w=app.w.weekStats();
        expect(w.racha).toBe(esperada(app,4,fotos));
        expect(w.racha).toBe(cerradas);
        expect(w.racha).toBeGreaterThan(3);
        /* y nada se rompe: las pantallas pintan la misma cifra */
        ["progress","settings","history","home"].forEach(v=>{app.$('.nav .tab[data-v="'+v+'"]').click();if(v==="progress")app.progresoEntero();expect(app.activa()).toBe(v);});
        expect(app.texto("#stCount")).toBe(String(w.racha));
        expect(app.texto("#stWeek")).toContain(" de 4 esta semana");
      }finally{localStorage.setItem("rp_plan",plan);localStorage.setItem("rp_weekgoal",JSON.stringify({}));app.w.weekStats();}});
  });

  /* la mejor racha de semanas no se parte en un cambio de hora. Se contaba
     restando milisegundos entre dos lunes, y con un cambio en medio salian
     7 dias +-1 h. CI corre en UTC, donde no pasa nunca: cada zona se emula
     con app.enZona y el reloj en el miercoles 4 de noviembre de 2026. Las
     cifras esperadas estan contadas a mano (Fixtures.cambioHora). */
  escenario("Racha semanal que cruza cambios de hora",F.cambioHora,()=>{
    test("en la zona del equipo la mejor racha son las 8 semanas de marzo y abril",app=>{
      expect(app.w.weekStats().mejor).toBe(8);});
    /* zona, dos lunes seguidos con su cambio de hora en medio y las horas
       que hay entre ellos (UTC no cambia nunca: es el control) */
    [["UTC","2026-03-23","2026-03-30",168],["Europe/Madrid","2026-03-23","2026-03-30",167],
     ["America/New_York","2026-03-02","2026-03-09",167],["America/Santiago","2026-03-30","2026-04-06",169],
     ["Australia/Sydney","2026-03-30","2026-04-06",169]].forEach(([zona,l1,l2,horas])=>{
      test("en "+zona+": racha 3 (las de octubre) y mejor 8 (marzo y abril)",async app=>{
        await app.enZona(zona,()=>{const D=app.w.Date;
          /* la zona emulada de verdad cambia de hora entre esos dos lunes */
          expect((new D(l2+"T00:00:00")-new D(l1+"T00:00:00"))/36e5).toBe(horas);
          expect(app.w.today()).toBe("2026-11-04");
          const w=app.w.weekStats();
          expect({goal:w.goal,hechas:w.hechas,racha:w.racha,mejor:w.mejor,semanaOK:w.semanaOK})
            .toEqual({goal:3,hechas:2,racha:3,mejor:8,semanaOK:false});
        },"2026-11-04T12:30:00Z");});
    });
  });

  /* v36: los saltados y el repaso de pendientes viven en rp_session. La copia
     los lleva, y al volver el guiado sigue donde estaba y en el mismo orden. */
  escenario("Copia de seguridad · sesión repasando pendientes (dueño)",Fixtures.largo(F.dueno),()=>{
    test("exportar → importar conserva saltados y repaso, y el guiado retoma en el mismo paso",async app=>{
      const R="gym_empuje",l=app.w.effList(R),id=()=>app.ev("steps[stepi].id");
      const avanzarHasta=x=>{for(let n=0;n<300&&id()!==x;n++)app.w.advance();expect(id()).toBe(x);};
      const hastaElFinal=()=>{const v=[];for(let n=0;n<300&&!app.$("#guided .done");n++){
        if(v[v.length-1]!==id())v.push(id());app.w.advance();}return v;};
      /* empieza por el 4.º, salta el press de pecho, llega al aviso y hace el 1.º pendiente */
      app.w.openRoutine(R);app.w.startRoutine(l[3]);
      avanzarHasta("press_banca_db");app.w.guidedSkipExercise();
      hastaElFinal();app.w.hacerPendientes();avanzarHasta(l[1]);
      const paso=app.ev("stepi"),s=app.leer("rp_session");
      expect([s.stepi,s.saltados,s.repaso]).toEqual([paso,["press_banca_db"],l.slice(0,3)]);
      const antes=comoCopia(app),d=await exportar(app);
      expect(JSON.parse(JSON.parse(d.texto).store.rp_session)).toEqual(s);
      localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);
      /* la recarga vuelve al guiado (resumeGuided) en el mismo paso... */
      expect(app.activa()).toBe("guided");
      expect([app.ev("stepi"),id()]).toEqual([paso,l[1]]);
      /* ...y salir y "Continuar" (startRoutine) tambien */
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      app.$("#routCta .btn:not(.sec)").click();
      expect([app.activa(),app.ev("stepi"),id()]).toEqual(["guided",paso,l[1]]);
      /* el repaso sigue: del 2.º al 3.º pendiente y al final, sin pasar por los
         hechos; el saltado no sale como pendiente ni cuenta como hecho */
      expect(hastaElFinal()).toEqual([l[1],l[2]]);
      expect(app.$("#guided .finlist")).toBe(null);
      expect(app.texto("#guided .done .mut")).toMatch(/^Completada/);
      const h=app.leer("rp_history")[0];
      expect([h.exDone,h.exTotal]).toEqual([13,14]);
      app.reiniciarMemoria();});
  });

  /* HU-47: la version corta de hoy vive en rp_session.recorte y, al terminar, en
     rp_history[].recorte: la copia lleva las dos y la rutina sale igual */
  escenario("Copia de seguridad · la rutina recortada hoy (HU-47)",F.dueno,()=>{
    test("exportar → importar conserva rp_session.recorte y el recorte de rp_history",async app=>{
      const E="gym_empuje",T="gym_tiron";app.reiniciarMemoria();
      app.w.openRoutine(T);expect(app.w.ponRecorte(T,45)).toBe(true);app.w.effList(T).forEach(id=>app.w.markCheck(T,id,true));app.w.finishSession(T,"sheet");
      expect(app.leer("rp_history")[0].recorte).toBe(45);
      app.w.openRoutine(E);expect(app.w.ponRecorte(E,30)).toBe(true);
      const rc=app.leer("rp_session").recorte,l=app.w.effList(E),m=app.w.estMinutes(E),series=l.map(id=>app.w.doseHoy(E,id).sets);
      expect([rc.min,rc.quitar.length>0,m<=30]).toEqual([30,true,true]);
      const antes=comoCopia(app),d=await exportar(app);localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);
      expect(app.leer("rp_session").recorte).toEqual(rc);expect(app.leer("rp_history")[0].recorte).toBe(45);
      expect([app.w.effList(E),app.w.estMinutes(E),l.map(id=>app.w.doseHoy(E,id).sets)]).toEqual([l,m,series]);
      /* y quitarlo despues de restaurar devuelve la completa */
      expect(app.w.ponRecorte(E)).toBe(true);expect(app.w.effList(E)).toEqual(app.w.listaEntera(E));
      app.reiniciarMemoria();});
  });

  escenario("Copia de seguridad · el periodo de las curvas (HU-48)",F.dueno,()=>{
    test("exportar → importar conserva rp_prefs.chartRange",async app=>{
      app.w.setRango("todo");const antes=comoCopia(app),p=app.leer("rp_prefs");expect(p.chartRange).toBe("todo");
      const d=await exportar(app);localStorage.clear();const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);expect(app.leer("rp_prefs")).toEqual(p);expect(app.w.rangoDe().k).toBe("todo");});
  });

  /* HU-50: las series y el cuerpo en dos CSV. Solo leen */
  escenario("Hoja de cálculo · series, peso y medidas en CSV (HU-50)",F.dueno,()=>{
    const filas=t=>{expect(t.charCodeAt(0)).toBe(0xFEFF);expect(t.slice(-2)).toBe("\r\n");return t.slice(1,-2).split("\r\n");},f=F.fecha,
      TIT="Fecha;Rutina;Ejercicio;Serie;Kg;Reps;Reserva;Seg",CUERPO="Fecha;Peso (kg);Cintura (cm);Brazo (cm);Pecho (cm);Muslo (cm);Cadera (cm)";
    /* lector de CSV aparte: comillas, comillas dobladas y ; dentro */
    const lee=l=>{const o=[];let c="",q=false;for(let i=0;i<l.length;i++){const x=l[i];
        if(q){if(x==='"'&&l[i+1]==='"'){c+='"';i++;}else if(x==='"')q=false;else c+=x;}
        else if(x==='"')q=true;else if(x===";"){o.push(c);c="";}else c+=x;}o.push(c);return o;};
    function movil(app,share,puede){const w=app.w,n=w.navigator,mm=w.matchMedia;
      w.matchMedia=function(q){return /pointer/.test(q)?{matches:true,media:q}:mm.call(w,q);};
      Object.defineProperty(n,"canShare",{value:()=>puede!==false,configurable:true});Object.defineProperty(n,"share",{value:share,configurable:true});
      return ()=>{w.matchMedia=mm;delete n.canShare;delete n.share;};}
    const aviso=app=>app.texto("#toast");
    test("series: una fila por cada una de rp_logs, en orden, con ; y coma decimal",app=>{
      for(const D of [F.dueno(),F.madre(),F.dosAnos()]){app.sembrar(D);app.reiniciarMemoria();
        const l=filas(app.w.seriesCSV()),L=D.rp_logs;let n=0;Object.keys(L).forEach(id=>L[id].forEach(r=>{n+=r.sets.length;}));
        expect(l[0]).toBe(TIT);expect(l.length-1).toBe(n);
        const c=l.slice(1).map(lee);expect(c.every(x=>x.length===8)).toBe(true);
        expect(c.map(x=>x[0])).toEqual(c.map(x=>x[0]).sort());
        /* los mismos kg movidos: nada se pierde ni se repite */
        const kg=s=>+s.replace(",",".");let vol=0;Object.keys(L).forEach(id=>L[id].forEach(r=>r.sets.forEach(s=>{vol+=s.w*s.reps;})));
        expect(Math.round(c.reduce((a,x)=>a+kg(x[4])*kg(x[5]),0))).toBe(Math.round(vol));
        expect(l.join()).not.toMatch(/undefined|null|NaN|\d\.\d/);}});
    test("series: cada fila dice lo que hay en su serie; sin reserva ni segundos (v35), vacías",app=>{
      app.sembrar({rp_logs:{press_banca_db:[{date:f(1),k:"gym_empuje",t:5e3,sets:[{w:22.5,reps:8,t:9e3},{w:20,reps:10,t:99e3,rir:0}]},{date:f(3),t:1,sets:[{w:0,reps:12}]}],
        aperturas_db:[{date:f(1),k:"gym_empuje",t:5e3,sets:[{w:7.25,reps:15,t:6e3,rir:3,seg:41}]},{date:f(2),k:"gym_empuje",t:1,sets:[],checked:true}]}});
      const n=id=>app.ev("EX")[id].name,r=app.ev("ROUTINES").gym_empuje.name;
      expect(filas(app.w.seriesCSV())).toEqual([TIT,f(3)+";;"+n("press_banca_db")+";1;0;12;;",f(1)+";"+r+";"+n("aperturas_db")+";1;7,25;15;3;41",
        f(1)+";"+r+";"+n("press_banca_db")+";1;22,5;8;;",f(1)+";"+r+";"+n("press_banca_db")+";2;20;10;0;"]);});
    test("cuerpo: el peso y las medidas del mismo día van en una fila, y lo que falta queda vacío",app=>{
      app.sembrar({rp_bw:[{date:f(1),kg:71.4},{date:f(9),kg:70}],rp_medidas:[{date:f(1),cintura:82.5,brazo:36},{date:f(4),cadera:97}]});
      expect(filas(app.w.cuerpoCSV())).toEqual([CUERPO,f(9)+";70;;;;;",f(4)+";;;;;;97",f(1)+";71,4;82,5;36;;;"]);});
    test("un nombre propio no se ejecuta en la hoja ni rompe la fila",app=>{
      const N={u_a:'=HYPERLINK("http://x";"y")',u_b:'+1; "dos"',u_c:"-press",u_d:"@SUM(A1)",u_e:"  =1+1",u_f:'Press\r\ninclinado; "mío"',u_g:"\t=2",u_h:"Remo a una mano"},D={rp_custom:{},rp_logs:{}};
      Object.keys(N).forEach((id,i)=>{D.rp_custom[id]={name:N[id],type:"reps",sets:3,reps:10,rest:60,load:true};D.rp_logs[id]=[{date:f(20-i),k:"=raro",sets:[{w:5,reps:5}]}];});
      app.sembrar(D);app.w.mergeCustom();const l=filas(app.w.seriesCSV()).slice(1),c=l.map(lee);
      try{expect(l).toHaveLength(8);expect(c.map(x=>x[2])).toEqual(['\'=HYPERLINK("http://x";"y")','\'+1; "dos"',"'-press","'@SUM(A1)","'=1+1",'Press inclinado; "mío"',"'=2","Remo a una mano"]);
        c.forEach(x=>{expect(x).toHaveLength(8);expect(x[1]).toBe("'=raro");x.forEach(v=>expect(v).not.toMatch(/^[=+\-@\s]/));});
      }finally{app.sembrar(F.dueno);app.w.mergeCustom();}});
    test("un registro raro no la rompe: se salta, y un dato que no es un número sale vacío",app=>{
      app.sembrar({rp_logs:{sentadilla_goblet:[null,{date:"ayer",sets:[{w:1,reps:1}]},{date:f(2)},{date:f(2),sets:[null,7,{w:"22.5",reps:{},rir:"<b>x</b>"}]}],press_banca_db:{},ya_no_esta:[{date:f(1),k:"otra",sets:[{w:1,reps:2}]}]},
        rp_bw:[null,{kg:70},{date:f(1),kg:"x"}],rp_medidas:[{date:f(1),cintura:null}]});
      expect(filas(app.w.seriesCSV()).slice(1)).toEqual([f(2)+";;"+app.ev("EX").sentadilla_goblet.name+";1;22,5;;;",f(1)+";otra;Ya no esta;1;1;2;;"]);
      expect(filas(app.w.cuerpoCSV()).slice(1)).toEqual([f(1)+";;;;;;"]);});
    test("el botón de Ajustes baja los dos archivos sin tocar ninguna clave: no cuenta como copia",async app=>{
      app.sembrar(F.dueno);app.ajuste("datos");const antes=app.foto(),n=app.w.__descargas.length,
        b=app.$$("#setBody button").find(x=>/hoja de cálculo/.test(x.textContent)),caja=b.closest(".field").textContent;
      expect(caja).toContain("No sirven para restaurar la app.");
      b.click();await app.hasta(()=>app.w.__descargas.length===n+2&&app.w.__descargas.slice(n).every(d=>d.texto!=null),5000,"los dos archivos");
      const d=app.w.__descargas.slice(n),h=app.w.today();expect(d.map(x=>x.nombre)).toEqual(["mi-rutina-series-"+h+".csv","mi-rutina-cuerpo-"+h+".csv"]);
      /* al leer el archivo como texto, la marca BOM ya no esta */
      expect(d.map(x=>x.texto.replace(/^\ufeff/,""))).toEqual([app.w.seriesCSV(),app.w.cuerpoCSV()].map(t=>t.slice(1)));
      expect(aviso(app)).toBe("Archivos listos: series y cuerpo");expect(app.foto()).toEqual(antes);});
    test("en el teléfono van juntos por el menú de compartir, con la marca BOM; si se cancela, lo dice",async app=>{
      const antes=app.foto();let van=null,no=null,si=null;const vuelve=movil(app,o=>{van=o;return new Promise((s,n)=>{si=s;no=n;});}),n=app.w.__descargas.length;
      try{app.$("#toast").innerHTML="";app.w.aHoja();await app.espera(20);
        expect([van.files.map(x=>[x.name.slice(0,16),x.type]),aviso(app)]).toEqual([[["mi-rutina-series","text/csv"],["mi-rutina-cuerpo","text/csv"]],""]);
        /* por tamaño y no leyendolos: esperar a los bytes con el reloj virtual a veces agotaba el tiempo.
           Quitarle la marca a cualquiera de los dos lo deja 3 bytes mas corto */
        const utf=[app.w.seriesCSV(),app.w.cuerpoCSV()].map(t=>new TextEncoder().encode(t));
        expect(utf.map(u=>Array.from(u.slice(0,3)))).toEqual([[0xEF,0xBB,0xBF],[0xEF,0xBB,0xBF]]);expect(van.files.map(x=>x.size)).toEqual(utf.map(u=>u.length));
        no(new app.w.DOMException("cancelado","AbortError"));await app.espera(20);expect(aviso(app)).toBe("No se guardaron los archivos");
        app.w.aHoja();await app.espera(20);si();await app.espera(20);expect(aviso(app)).toBe("Archivos listos: series y cuerpo");
        expect(app.w.__descargas).toHaveLength(n);
      }finally{vuelve();}
      /* un telefono que no sabe compartir estos archivos los descarga */
      const v2=movil(app,()=>{throw new Error("no se comparte");},false);
      try{app.w.aHoja();expect(app.w.__descargas).toHaveLength(n+2);await app.hasta(()=>app.w.__descargas.slice(n).every(d=>d.texto!=null),5000,"los dos archivos");}finally{v2();}
      expect(app.foto()).toEqual(antes);});
    test("sin pesajes ni medidas baja solo las series, y sin nada lo dice",async app=>{
      const D=F.dueno();delete D.rp_bw;delete D.rp_medidas;app.sembrar(D);const n=app.w.__descargas.length;app.w.aHoja();
      expect(app.w.__descargas.slice(n).map(d=>d.nombre)).toEqual(["mi-rutina-series-"+app.w.today()+".csv"]);expect(aviso(app)).toBe("Archivo listo: series");
      await app.hasta(()=>app.w.__descargas[n].texto!=null,5000,"el archivo");
      app.sembrar(F.vacio);app.w.aHoja();expect(app.w.__descargas).toHaveLength(n+1);expect(aviso(app)).toBe("Todavía no hay series, pesajes ni medidas.");app.sembrar(F.dueno);});
  });

  escenario("Ejercicio propio que cuenta el peso corporal (HU-51)",F.dueno,()=>{
    const K="gym_tiron",marca=(app,s,on)=>{const c=app.$(s);if(c.checked!==on)c.click();},ve=app=>app.w.getComputedStyle(app.$("#cx_bwl")).display!=="none",
      /* al guardar la app se queda sorda un momento (HU-43): aqui se guarda varias veces seguidas */
      guarda=async app=>{app.ev("sordoT=-Infinity");app.$$("#swapBody .btn")[0].click();await app.hasta(()=>!app.$("#swapov").classList.contains("show"),3000,"cerrar el formulario");await app.calma();},
      unico=app=>{const c=app.leer("rp_custom"),id=Object.keys(c).filter(x=>c[x].name==="Dominadas con lastre");expect(id).toHaveLength(1);return id[0];};
    test("el formulario lo ofrece si lleva peso, y lo guarda como bw:true",async app=>{
      app.w.openRoutine(K);app.w.openAddEx(K);app.w.openCustomForm(K);
      expect(app.$("#cx_bwl").textContent).toContain("Cuenta mi peso corporal");expect([ve(app),app.$("#cx_bw").checked]).toEqual([true,false]);
      /* la casilla no se encoge junto al texto largo */
      ["#cx_load","#cx_bw"].forEach(s=>expect([app.$(s).offsetWidth,app.$(s).offsetHeight]).toEqual([22,22]));
      marca(app,"#cx_load",false);expect(ve(app)).toBe(false);marca(app,"#cx_load",true);expect(ve(app)).toBe(true);
      app.$("#cx_type").value="hold";app.w.cxType();expect(ve(app)).toBe(false);app.$("#cx_type").value="reps";app.w.cxType();expect(ve(app)).toBe(true);
      app.$("#cx_name").value="Dominadas con lastre";marca(app,"#cx_bw",true);await guarda(app);
      const id=unico(app);expect(app.leer("rp_custom")[id].bw).toBe(true);expect(app.ev("EX")[id].bw).toBe(true);
      const kg=app.w.pesoEn(app.w.today());expect(kg).toBeGreaterThan(50);expect(app.w.cargaEf(id,5,app.w.today())).toBe(Math.round((kg+5)*100)/100);});
    test("exportar → importar conserva bw",async app=>{
      const id=unico(app),antes=comoCopia(app),d=await exportar(app);expect(JSON.parse(JSON.parse(d.texto).store.rp_custom)[id].bw).toBe(true);
      localStorage.clear();const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);expect(app.ev("EX")[id].bw).toBe(true);});
    test("al editarlo sale marcado; quitarlo, o quitar el peso, lo borra",async app=>{
      const id=unico(app),edita=()=>{app.ev("sordoT=-Infinity");app.w.openRoutine(K);app.w.openEditCustom(K,id);};
      edita();expect(app.$("#cx_bw").checked).toBe(true);await guarda(app);expect(app.leer("rp_custom")[id].bw).toBe(true);
      edita();marca(app,"#cx_load",false);await guarda(app);expect("bw" in app.leer("rp_custom")[id]).toBe(false);expect(app.ev("EX")[id].bw).toBe(undefined);
      edita();marca(app,"#cx_load",true);marca(app,"#cx_bw",true);await guarda(app);marca(app,"#cx_bw",true);
      edita();marca(app,"#cx_bw",false);await guarda(app);expect("bw" in app.leer("rp_custom")[id]).toBe(false);expect(app.w.cargaEf(id,5,app.w.today())).toBe(5);});
    test("con datos de v35 (sin bw), o con un bw que no es sí, se trata como siempre",app=>{
      const base={name:"Remo en T",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"",steps:[]};
      app.sembrar({rp_bw:[{date:F.fecha(3),kg:70}],rp_custom:{u_a:base,u_b:Object.assign({},base,{bw:"<b>x</b>"}),u_c:Object.assign({},base,{bw:1}),u_d:Object.assign({},base,{load:false,bw:true})},
        rp_logs:{u_a:[{date:F.fecha(2),k:K,sets:[{w:20,reps:10}]}]}});app.w.mergeCustom();
      ["u_a","u_b","u_c","u_d"].forEach(id=>{expect(app.ev("EX")[id].bw).toBe(undefined);expect(app.w.cargaEf(id,20,app.w.today())).toBe(20);});
      expect(app.w.exSeries("u_a","w").data).toEqual([{date:F.fecha(2),v:20}]);app.sembrar(F.dueno);});
  });

  /* HU-10: los records guardan el numero de la serie (i) y que se supero
     (kind). La copia va por prefijo y como texto, asi que viajan solos; la
     prueba lo fija. */
  escenario("Récords en la copia de seguridad",F.dueno,()=>{
    test("exportar → importar conserva i y kind en rp_history[].pr",async app=>{
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
      app.ev("curW=60;curReps=8");app.w.logSet();await app.espera(400);
      expect(app.w.finishSession("gym_empuje","guided").summary.sets).toBe(1);
      const pr=app.leer("rp_history")[0].pr;
      expect(pr.map(p=>[p.id,p.w,p.reps,p.i,p.kind])).toEqual([["press_banca_db",60,8,0,"Peso máximo"]]);
      const antes=comoCopia(app),d=await exportar(app);
      expect(JSON.parse(JSON.parse(d.texto).store.rp_history)[0].pr).toEqual(pr);
      localStorage.clear();
      const recarga=app.cargo();importar(app,d.texto);await recarga;await app.listo();
      expect(app.foto()).toEqual(antes);
      expect(app.leer("rp_history")[0].pr).toEqual(pr);
      app.reiniciarMemoria();});
  });

  /* datos de v35: sus pr son {id,w,reps,lvl}, sin i ni kind. El ultimo
     entrenamiento de F.dueno trae uno, y la sesion de hoy otro a medias. */
  function prV35(){const D=F.dueno(),t=Math.max(F.momento(0,0,1).getTime(),Date.now()-20*60000);
    D.rp_history[0].pr=[{id:"hack_squat",w:70,reps:9,lvl:2}];
    D.rp_session={v:1,key:"gym_empuje",date:F.fecha(0),startedAt:t,lastAt:t+60000,stepi:0,src:"guided",
      log:{press_banca_db:[{w:40,reps:8,t:t+30000},{w:40,reps:8,t:t+40000}]},pr:[{id:"press_banca_db",w:40,reps:8,lvl:2}]};
    return D;}
  const TIPOS=/Peso máximo|Mejor 1RM|Más reps/;
  escenario("Récords de v35 (sin i ni kind)",Fixtures.largo(prV35),()=>{
    test("el guiado y la pantalla de fin se pintan sin errores y sin etiqueta de tipo",app=>{
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
      expect(app.$$("#guided .setline").length).toBe(2);
      expect(app.$$("#guided .setline.pr, #guided .prtag").length).toBe(0);
      app.w.finish();
      /* con HU-09 terminar con ejercicios sin hacer guarda lo hecho y dice
         "Guardada · X de Y", nunca "Completada": aqui solo se hizo el pecho */
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 1 de 14 ejercicios");
      expect(app.$$("#guided .doneprs .r").length).toBe(1);
      expect(app.texto("#guided .doneprs .r")).toContain("40 kg c/u × 8");
      expect(app.$$("#guided .doneprs .k").length).toBe(0);
      expect(app.texto("#guided")).not.toMatch(TIPOS);
      /* el historial lo guarda tal cual vino: sin inventarle i ni kind */
      expect(app.leer("rp_history")[0].pr).toEqual([{id:"press_banca_db",w:40,reps:8,lvl:2}]);
      app.reiniciarMemoria();});
    test("el calendario pinta los días con records de v35 sin errores y sin etiqueta de tipo",app=>{
      app.$('.nav .tab[data-v="history"]').click();expect(app.activa()).toBe("history");
      const dias=app.leer("rp_history").filter(h=>h.pr).map(h=>app.w.ds(new Date(h.iso)));
      expect(dias.length).toBeGreaterThan(0);
      dias.forEach(d=>{app.w.calPick(d);
        expect(app.$$("#histBody .dayblock").length).toBeGreaterThan(0);
        expect(app.texto("#histBody")).not.toMatch(TIPOS);});});
  });

  /* almacenamiento lleno: jset devuelve false. Lo critico avisa y no pierde
     el dato: ni la serie en memoria ni la sesion guardada. */
  escenario("Almacenamiento lleno · anotar y terminar en el guiado",Fixtures.largo(F.vacio),()=>{
    test("anotar una serie sin espacio avisa y la serie sigue; al haber espacio se guarda",async app=>{
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");sinAviso(app);
      const libera=lleno(app,{margen:0});
      try{app.ev("curW=10");app.w.logSet();
        expect(app.texto("#toast")).toContain("No cupo en el teléfono");
        expect(app.ev("sessionLog").press_banca_db.length).toBe(1);
        await app.espera(400);   /* deja pasar el paso al descanso */
        const antes=app.foto();
        app.w.finish();
        expect(app.texto("#guided")).toContain("No cupo en el teléfono");
        expect(app.texto("#guided")).not.toContain("Completada");
        expect(app.foto()).toEqual(antes);
        expect(app.ev("sessionLog").press_banca_db.length).toBe(1);
      }finally{libera();}
      app.$("#guided .gbtn.go").click();
      /* guardada al reintentar. Quedan 13 sin hacer: desde v36 dice "Guardada", nunca "Completada" */
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 1 de 14 ejercicios");
      const l=app.leer("rp_logs").press_banca_db;
      expect(l.length).toBe(1);expect(l[0].sets.length).toBe(1);
      expect(app.leer("rp_history")[0].key).toBe("gym_empuje");
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
  });

  /* HU-10: el record se apuntaba leyendo rp_session y, si no cabia, se perdia
     para siempre; y su aviso tapaba el de «No cupo» */
  escenario("Almacenamiento lleno · récord en la propia serie",F.vacio,()=>{
    async function aLaMarca(app){await app.arrancar(F.dueno);movimiento(app,true);
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
      app.ev("curW=20;curReps=8");app.w.logSet();app.w.skipRest();await app.espera(400);
      app.ev("curW=60;curReps=8");
      expect(app.w.isPR("press_banca_db",60,8)).toBe(true);
      expect(app.w.prLevel("press_banca_db",60,8)).toBe(2);
      sinAviso(app);const libera=lleno(app,{margen:0});
      try{app.w.logSet();
        expect(app.texto("#toast")).toContain("No cupo en el teléfono");
        expect(app.texto("#toast")).not.toContain("Récord");
        expect(app.leer("rp_session").pr||[]).toEqual([]);}
      finally{libera();}
      await app.espera(400);app.w.skipRest();await app.espera(400);}
    test("al haber espacio, la siguiente serie guarda el récord en su serie y llega al historial",async app=>{
      await aLaMarca(app);
      app.ev("curW=20;curReps=8");app.w.logSet();await app.espera(400);
      const s=app.leer("rp_session");
      expect(s.log.press_banca_db.map(x=>x.w)).toEqual([20,60,20]);
      expect(s.pr.map(p=>[p.id,p.w,p.reps,p.i,p.lvl])).toEqual([["press_banca_db",60,8,1,2]]);
      app.w.skipRest();
      const res=app.w.finishSession("gym_empuje","guided");
      expect(res.summary.pr).toHaveLength(1);
      expect(app.leer("rp_history")[0].pr.map(p=>[p.w,p.i])).toEqual([[60,1]]);
      app.reiniciarMemoria();});
    test("al haber espacio, finalizar sin otra serie también guarda el récord",async app=>{
      await aLaMarca(app);
      const res=app.w.finishSession("gym_empuje","guided");
      expect(!!res&&!res.lleno).toBe(true);
      expect(app.leer("rp_logs").press_banca_db.slice(-1)[0].sets.map(x=>x.w)).toEqual([20,60]);
      expect(app.leer("rp_history")[0].pr.map(p=>[p.w,p.reps,p.i,p.lvl])).toEqual([[60,8,1,2]]);
      app.reiniciarMemoria();});
  });

  escenario("Almacenamiento lleno · sesión guardada de la madre",F.madre,()=>{
    test("finalizar sin espacio no escribe a medias ni borra la sesión",app=>{
      const antes=app.foto();expect(antes.rp_session).toBeTruthy();
      let libera=lleno(app,{margen:0});
      try{expect(app.w.finishSession("salud_fuerza_b","sheet")).toEqual({lleno:true});}finally{libera();}
      expect(app.foto()).toEqual(antes);
      /* las series caben pero el historial no: tambien se deshacen las series */
      libera=lleno(app,{solo:["rp_history"]});
      try{expect(app.w.finishSession("salud_fuerza_b","sheet")).toEqual({lleno:true});}finally{libera();}
      expect(app.foto()).toEqual(antes);});
    test("empezar otra rutina sin espacio no borra la sesión que estaba abierta",app=>{
      const antes=app.foto();sinAviso(app);const libera=lleno(app,{margen:0});
      let s;try{s=app.w.startSess("salud_fuerza_a","check");}finally{libera();}
      expect(s).toBe(null);
      expect(app.foto()).toEqual(antes);
      expect(app.leer("rp_session").key).toBe("salud_fuerza_b");
      expect(app.texto("#toast")).toContain("sigue abierto");});
    /* la que no cupo sigue en rp_session: cerrar o descartar la otra rutina
       no puede borrarla de paso (antes clearSess era incondicional) */
    test("finalizar la otra rutina no borra la sesión que no cupo",app=>{
      sinAviso(app);const libera=lleno(app,{margen:0});
      try{expect(app.w.startSess("salud_fuerza_a","check")).toBe(null);}finally{libera();}
      const sesion=app.foto().rp_session;
      app.w.markCheck("salud_fuerza_a","marcha_sitio",true);
      const res=app.w.finishSession("salud_fuerza_a","sheet");
      expect(res).toBeTruthy();expect(res.lleno).toBeFalsy();
      expect(app.leer("rp_history")[0].key).toBe("salud_fuerza_a");
      expect(app.leer("rp_session").key).toBe("salud_fuerza_b");
      expect(app.foto().rp_session).toBe(sesion);
      app.reiniciarMemoria();});
    test("descartar la otra rutina no borra la sesión que no cupo",async app=>{
      app.w.openRoutine("salud_fuerza_a");
      sinAviso(app);const libera=lleno(app,{margen:0});
      try{expect(app.w.startSess("salud_fuerza_a","check")).toBe(null);}finally{libera();}
      const sesion=app.foto().rp_session;
      app.w.markCheck("salud_fuerza_a","gato_camello",true);
      /* con la hoja abierta, el history.back() de descartar solo la cierra */
      app.w.openFinish();
      const resp=app.w.__respuestaConfirm;app.w.__respuestaConfirm=true;
      try{app.w.discardSession();}finally{app.w.__respuestaConfirm=resp;}
      await app.espera(50);
      expect(app.$("#finov").classList.contains("show")).toBe(false);
      expect(app.w.checksOn(app.w.today(),"salud_fuerza_a")).toEqual({});
      expect(app.leer("rp_session").key).toBe("salud_fuerza_b");
      expect(app.foto().rp_session).toBe(sesion);
      app.reiniciarMemoria();});
    test("marcar un visto sin espacio avisa",app=>{
      sinAviso(app);const libera=lleno(app,{margen:0});
      try{app.w.markCheck("salud_fuerza_b","remo_banda",true);}finally{libera();}
      expect(app.texto("#toast")).toContain("No cupo en el teléfono");});
    test("importar sin espacio deja los datos como estaban y lo dice",async app=>{
      const antes=app.foto(),copia=JSON.stringify({store:Object.assign({},app.foto(),{rp_notes:{remo_db:"x".repeat(5000)}})});
      sinAviso(app);const libera=lleno(app,{margen:1000});
      try{importar(app,copia);
        await app.hasta(()=>app.texto("#toast").indexOf("quedaron como estaban")>=0,3000,"el aviso");}
      finally{libera();}
      expect(app.foto()).toEqual(antes);
      expect(app.texto("#toast")).toContain("No cupo en el teléfono");});
    test("importar una copia que falla a mitad, ya quitadas las claves que no trae, las devuelve todas",async app=>{
      const antes=app.foto();expect(Object.keys(antes).length).toBeGreaterThan(5);
      sinAviso(app);const libera=lleno(app,{solo:["rp_theme"]});
      /* rp_theme va la ultima; las que no trae ya se fueron. Con ese tema
         bloqueado tampoco se podria devolver: el parche se quita al fallar */
      const S=app.w.Storage.prototype,tapa=S.setItem;
      S.setItem=function(k,v){try{return tapa.call(this,k,v);}catch(e){libera();throw e;}};
      try{importar(app,JSON.stringify({store:{rp_bw:"[]",rp_theme:"\"dark\""}}));
        await app.hasta(()=>app.texto("#toast").indexOf("quedaron como estaban")>=0,3000,"el aviso");}
      finally{libera();}
      expect(app.foto()).toEqual(antes);});
    test("la hoja de finalizar avisa y se queda abierta; con espacio, guarda",async app=>{
      app.w.openRoutine("salud_fuerza_b");app.w.openFinish();
      expect(app.$("#finov").classList.contains("show")).toBe(true);
      const antes=app.foto();sinAviso(app);const libera=lleno(app,{margen:0});
      try{app.w.confirmFinish();}finally{libera();}
      expect(app.$("#finov").classList.contains("show")).toBe(true);
      expect(app.texto("#toast")).toContain("No cupo en el teléfono");
      expect(app.foto()).toEqual(antes);
      app.w.confirmFinish();await app.espera(50);
      expect(app.$("#finov").classList.contains("show")).toBe(false);
      expect(app.leer("rp_session")).toBe(null);
      expect(app.leer("rp_logs").remo_db.slice(-1)[0].date).toBe(app.w.today());
      app.reiniciarMemoria();});
  });

  /* salir del guiado y volver a entrar (la rutina, Continuar, adelante en el
     historial) tomaba la copia de rp_session, o {}: la serie que no cupo y
     solo vivia en memoria se perdia sin aviso */
  const activa=(app,v)=>app.$("#"+v).classList.contains("active");
  async function salirDelGuiado(app){app.w.guidedExit();
    await app.hasta(()=>activa(app,"routine"),3000,"la pantalla de la rutina");}
  escenario("Almacenamiento lleno · salir del guiado y volver",Fixtures.largo(F.vacio),()=>{
    test("la serie que no cupo sobrevive a salir y volver a entrar; con espacio se guarda",async app=>{
      app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");
      /* HU-63: entrar no crea la sesion; el primer visto si, y queda en disco
         sin la serie que viene */
      expect(app.leer("rp_session")).toBe(null);
      app.w.markCheck("gym_empuje","caminadora",true);
      expect(app.leer("rp_session").key).toBe("gym_empuje");
      sinAviso(app);const libera=lleno(app,{margen:0});
      try{app.ev("curW=10");app.w.logSet();
        expect(app.texto("#toast")).toContain("No cupo en el teléfono");
        expect(app.leer("rp_session").log).toEqual({});
        await app.espera(400);
        /* atras: el popstate pinta la rutina (openRoutine) */
        await salirDelGuiado(app);
        expect(app.ev("sessionLog").press_banca_db.length).toBe(1);
        /* adelante en el historial: resumeGuided */
        app.w.history.forward();
        await app.hasta(()=>activa(app,"guided"),3000,"el guiado");
        expect(app.ev("sessionLog").press_banca_db.length).toBe(1);
        /* otra vez fuera y Continuar: startRoutine */
        await salirDelGuiado(app);
        app.$("#routCta .btn:not(.sec)").click();
        expect(activa(app,"guided")).toBe(true);
        expect(app.ev("sessionLog").press_banca_db.length).toBe(1);
        expect(app.leer("rp_session").log).toEqual({});
      }finally{libera();}
      app.w.finish();
      /* hechos: la caminadora (el visto que crea la sesion, HU-63) y el press
         con su serie. Quedan 12 sin hacer: "Guardada", nunca "Completada" */
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 2 de 14 ejercicios");
      const l=app.leer("rp_logs").press_banca_db;
      expect(l.length).toBe(1);expect(l[0].sets.length).toBe(1);
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
  });

  /* startSess devuelve null porque la sesion de otra rutina no cupo: la nueva
     no tiene rp_session propia y startRoutine dejaba la memoria en {} */
  escenario("Almacenamiento lleno · otra sesión sin cerrar y salir del guiado",F.madre,()=>{
    test("la serie en memoria sobrevive a salir y Continuar; con espacio se guarda y la otra sigue",async app=>{
      const sesion=app.foto().rp_session;expect(app.leer("rp_session").key).toBe("salud_fuerza_b");
      sinAviso(app);const libera=lleno(app,{margen:0});
      try{app.w.openRoutine("salud_fuerza_a");app.w.startRoutine("sentadilla_silla");
        /* HU-63: ya no la cierra sola; pregunta, y guardarla no cabe */
        expect(hoja(app)).toBe(true);
        expect(app.texto("#toast")).toBe("");
        boton(app,"Guardar Casa — Fuerza B y empezar Casa — Fuerza A").click();
        expect(app.texto("#toast")).toContain("sigue abierto");
        expect(app.ev("steps[stepi].id")).toBe("sentadilla_silla");
        app.w.logSet();
        expect(app.ev("sessionLog").sentadilla_silla.length).toBe(1);
        await app.espera(400);
        await salirDelGuiado(app);
        app.$("#routCta .btn:not(.sec)").click();
        expect(activa(app,"guided")).toBe(true);
        expect(app.ev("sessionLog").sentadilla_silla.length).toBe(1);
      }finally{libera();}
      expect(app.foto().rp_session).toBe(sesion);
      app.w.finish();
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 1 de 13 ejercicios");
      const l=app.leer("rp_logs").sentadilla_silla.slice(-1)[0];
      expect(l.date).toBe(app.w.today());expect(l.sets.length).toBe(1);
      expect(app.foto().rp_session).toBe(sesion);
      app.reiniciarMemoria();});
  });

  /* HU-63: mirar otra rutina no cierra la que esta a medias. Tocar una fila,
     su play o su visto en Tirón cerraba Empuje sola (finishSession "auto") y
     la guardaba como terminada. Ahora sale una hoja y nada cambia hasta elegir. */
  const fila=(app,id)=>app.$('#routine .ex[data-ex="'+id+'"]');
  async function cerrarHoja(app){app.w.history.back();await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");}
  escenario("Otra rutina con Empuje a medias",Fixtures.largo(F.aMedias),()=>{
    test("de partida: Empuje a medias, 3 de 14, y en curso en Inicio",app=>{
      expect(app.leer("rp_session").key).toBe("gym_empuje");
      const st=app.w.sessStats("gym_empuje");
      expect([st.exDone,st.exTotal,st.sets]).toEqual([3,14,3]);
      expect(app.texto("#todayCard")).toContain("En curso");
      expect(app.texto("#todayCard")).toContain("Empuje");});
    test("tocar una fila, su figura, su play, su visto o Empezar en Tirón abre la hoja en 1 toque y no cambia nada",async app=>{
      const antes=app.foto(),h0=app.leer("rp_history").length;
      app.w.openRoutine("gym_tiron");
      const toques=[["la fila",()=>fila(app,"jalon_pecho").querySelector(".nm")],
        ["la figura",()=>fila(app,"jalon_pecho").querySelector(".diag")],
        ["el play",()=>fila(app,"jalon_pecho").querySelector(".exstart")],
        ["el visto",()=>fila(app,"jalon_pecho").querySelector(".exck")],
        ["Empezar",()=>app.$("#routCta .btn:not(.sec)")]];
      for(const [que,el] of toques){
        el().click();
        expect(que+": "+hoja(app)).toBe(que+": true");
        expect(app.activa()).toBe("routine");
        expect(app.texto("#planTitle")).toBe("Tienes Empuje a medias");
        expect(app.texto("#planBody")).toContain("Empuje · 3 de 14 hechos · 3 series");
        expect(app.leer("rp_session").key).toBe("gym_empuje");
        expect(app.leer("rp_history").length).toBe(h0);
        expect(app.foto()).toEqual(antes);
        await cerrarHoja(app);
        expect(app.foto()).toEqual(antes);}
      /* el visto no quedo marcado ni en pantalla */
      expect(fila(app,"jalon_pecho").classList.contains("checked")).toBe(false);
      expect(fila(app,"jalon_pecho").querySelector(".exck").getAttribute("aria-checked")).toBe("false");});
    test("la hoja no tiene opción destructiva: dos botones con nombre, sin borrar ni descartar",async app=>{
      const n=app.w.__dialogos.length;
      app.w.openRoutine("gym_tiron");app.w.startRoutine("jalon_pecho");
      expect(app.$$("#planBody button").map(b=>b.textContent.replace(/\s+/g," ").trim()))
        .toEqual(["Volver a Empuje","Guardar Empuje y empezar Tirón"]);
      expect(app.$$("#planBody .danger,#planBody .fin").length).toBe(0);
      expect(/descart|borr|elimin/i.test(app.texto("#planov"))).toBe(false);
      expect(pregunto(app,n)).toBe(0);
      await cerrarHoja(app);});
    test("«Volver a Empuje» abre su detalle con los 3 hechos intactos",async app=>{
      await app.arrancar(F.aMedias);const antes=app.foto();
      app.w.openRoutine("gym_tiron");fila(app,"jalon_pecho").querySelector(".exstart").click();
      boton(app,"Volver a Empuje").click();
      expect(hoja(app)).toBe(false);
      expect(app.activa()).toBe("routine");
      expect(app.ev("curRoutine")).toBe("gym_empuje");
      expect(app.$$("#routine .ex.checked").map(e=>e.dataset.ex).sort()).toEqual(["caminadora","circulos_brazos","press_banca_db"]);
      expect(app.texto("#routProg")).toBe("3/14");
      expect(app.texto("#routCta")).toContain("Continuar");
      expect(app.foto()).toEqual(antes);
      /* atras vuelve a Tirón, y tampoco toca nada */
      app.w.history.back();
      await app.hasta(()=>app.ev("curRoutine")==="gym_tiron"&&app.activa()==="routine",3000,"el detalle de Tirón");
      expect(app.foto()).toEqual(antes);
      app.reiniciarMemoria();});
    test("tras «Volver a Empuje» y «Volver al inicio», el navegador vuelve a recordar dónde estaba Inicio",async app=>{
      await app.arrancar(F.aMedias);app.w.openRoutine("gym_tiron");app.w.startRoutine("jalon_pecho");
      boton(app,"Volver a Empuje").click();expect(app.ev("curRoutine")).toBe("gym_empuje");
      app.w.exitToHome();await app.hasta(()=>!app.ev("aInicio")&&(app.w.history.state||{}).v==="home",3000,"Inicio");
      expect(app.activa()).toBe("home");expect(app.w.history.scrollRestoration).toBe("auto");app.reiniciarMemoria();});
    test("«Guardar Empuje y empezar Tirón» guarda Empuje (1 entrada) y abre Tirón: 2 toques",async app=>{
      await app.arrancar(F.aMedias);const h0=app.leer("rp_history").length;
      app.w.openRoutine("gym_tiron");
      fila(app,"jalon_pecho").querySelector(".exstart").click();     /* toque 1 */
      boton(app,"Guardar Empuje y empezar Tirón").click();           /* toque 2 */
      expect(hoja(app)).toBe(false);
      expect(app.activa()).toBe("guided");
      expect(app.ev("curRoutine")).toBe("gym_tiron");
      expect(app.ev("steps[stepi].id")).toBe("jalon_pecho");
      const h=app.leer("rp_history");
      expect(h.length).toBe(h0+1);
      expect([h[0].key,h[0].exDone,h[0].exTotal,h[0].sets]).toEqual(["gym_empuje",3,14,3]);
      expect(app.leer("rp_logs").press_banca_db.slice(-1)[0].date).toBe(app.w.today());
      /* la de Tirón nace con lo primero que se registra */
      expect(app.leer("rp_session")).toBe(null);
      app.w.logSet();
      expect(app.leer("rp_session").key).toBe("gym_tiron");
      expect(app.leer("rp_history").length).toBe(h0+1);
      await app.espera(400);
      /* atras: el detalle de Tirón, no la hoja */
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.ev("curRoutine")).toBe("gym_tiron");
      expect(hoja(app)).toBe(false);
      app.reiniciarMemoria();});
    test("el visto de Tirón con Empuje a medias: guardar Empuje y queda marcado, en 2 toques",async app=>{
      await app.arrancar(F.aMedias);const h0=app.leer("rp_history").length;
      app.w.openRoutine("gym_tiron");
      fila(app,"jalon_pecho").querySelector(".exck").click();        /* toque 1 */
      boton(app,"Guardar Empuje y empezar Tirón").click();           /* toque 2 */
      await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      expect(app.activa()).toBe("routine");
      expect(app.ev("curRoutine")).toBe("gym_tiron");
      expect(fila(app,"jalon_pecho").classList.contains("checked")).toBe(true);
      expect(app.w.checksOn(app.w.today(),"gym_tiron")).toEqual({jalon_pecho:true});
      expect(app.leer("rp_session").key).toBe("gym_tiron");
      expect(app.leer("rp_history").length).toBe(h0+1);
      expect(app.leer("rp_history")[0].key).toBe("gym_empuje");
      app.reiniciarMemoria();});
    test("teléfono lleno al guardar: el aviso de siempre y las dos sesiones intactas",async app=>{
      await app.arrancar(F.aMedias);
      app.w.openRoutine("gym_tiron");fila(app,"jalon_pecho").querySelector(".exstart").click();
      const antes=app.foto(),h0=app.leer("rp_history").length;sinAviso(app);const libera=lleno(app,{margen:0});
      try{boton(app,"Guardar Empuje y empezar Tirón").click();
        expect(app.texto("#toast")).toBe("No cupo en el teléfono: el entreno de Empuje sigue abierto sin guardar. Libera espacio y finalízalo.");
        expect(app.foto()).toEqual(antes);
        expect(app.leer("rp_session").key).toBe("gym_empuje");
        expect(app.w.sessStats("gym_empuje").exDone).toBe(3);
        /* Empuje esta entera en disco: se sigue a Tirón solo en memoria, como
           antes, y no se vuelve a preguntar mientras tenga series */
        expect(app.activa()).toBe("guided");
        expect(app.ev("steps[stepi].id")).toBe("jalon_pecho");
        sinAviso(app);app.w.logSet();
        expect(app.texto("#toast")).toContain("Empuje sigue abierto");
        expect(app.foto()).toEqual(antes);
        await app.espera(400);
        await salirDelGuiado(app);
        fila(app,"jalon_pecho").querySelector(".exstart").click();
        expect(hoja(app)).toBe(false);
        expect(app.activa()).toBe("guided");
        expect(app.ev("steps[stepi].id")).toBe("jalon_pecho");
        expect(app.ev("sessionLog").jalon_pecho.length).toBe(1);
        expect(app.foto()).toEqual(antes);
      }finally{libera();}
      /* con espacio, la siguiente serie guarda Empuje, que ya se eligió
         guardar, y Tirón pasa a tener su sesion con las dos series */
      app.w.logSet();
      const h=app.leer("rp_history");
      expect(h.length).toBe(h0+1);
      expect([h[0].key,h[0].exDone]).toEqual(["gym_empuje",3]);
      const s=app.leer("rp_session");
      expect([s.key,s.log.jalon_pecho.length]).toEqual(["gym_tiron",2]);
      await app.espera(400);app.ev("clearTimer()");
      app.reiniciarMemoria();});
    test("teléfono lleno al guardar desde el visto: queda el aviso de Empuje, la hoja sigue y no se marca nada",async app=>{
      await app.arrancar(F.aMedias);const h0=app.leer("rp_history").length;
      app.w.openRoutine("gym_tiron");fila(app,"jalon_pecho").querySelector(".exck").click();
      expect(hoja(app)).toBe(true);
      const antes=app.foto();sinAviso(app);const libera=lleno(app,{margen:0});
      try{boton(app,"Guardar Empuje y empezar Tirón").click();
        expect(app.texto("#toast")).toBe("No cupo en el teléfono: el entreno de Empuje sigue abierto sin guardar. Libera espacio y finalízalo.");
        /* un visto no tiene memoria donde esperar: no se marca lo que no cabe */
        expect(hoja(app)).toBe(true);
        const f=fila(app,"jalon_pecho");
        expect(f.classList.contains("checked")).toBe(false);
        expect(f.querySelector(".exck").getAttribute("aria-checked")).toBe("false");
        expect(app.foto()).toEqual(antes);
        expect(app.leer("rp_session").key).toBe("gym_empuje");
      }finally{libera();}
      /* con espacio, volver a pulsar guarda Empuje y marca el visto */
      boton(app,"Guardar Empuje y empezar Tirón").click();
      await app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
      expect(fila(app,"jalon_pecho").classList.contains("checked")).toBe(true);
      expect(app.w.checksOn(app.w.today(),"gym_tiron")).toEqual({jalon_pecho:true});
      expect(app.leer("rp_history").length).toBe(h0+1);
      expect(app.leer("rp_history")[0].key).toBe("gym_empuje");
      app.reiniciarMemoria();});
    test("teléfono lleno con series de Empuje solo en pantalla: la hoja se queda y no se pierde ninguna",async app=>{
      await app.arrancar(F.aMedias);
      app.w.openRoutine("gym_empuje");app.w.startRoutine("fondos_paralelas");
      sinAviso(app);const libera=lleno(app,{margen:0});
      try{app.w.logSet();
        expect(app.texto("#toast")).toContain("No cupo en el teléfono");
        await app.espera(400);
        await salirDelGuiado(app);
        const antes=app.foto();
        app.w.openRoutine("gym_tiron");fila(app,"jalon_pecho").querySelector(".exstart").click();
        expect(hoja(app)).toBe(true);
        expect(app.texto("#planBody")).toContain("Empuje · 3 de 14 hechos · 4 series");
        sinAviso(app);boton(app,"Guardar Empuje y empezar Tirón").click();
        expect(app.texto("#toast")).toContain("el entreno de Empuje sigue abierto sin guardar");
        expect(hoja(app)).toBe(true);
        expect(app.activa()).toBe("routine");
        expect(app.ev("sessionLogKey")).toBe("gym_empuje");
        expect(app.ev("sessionLog").fondos_paralelas.length).toBe(1);
        expect(app.foto()).toEqual(antes);
        boton(app,"Volver a Empuje").click();
        expect(app.ev("curRoutine")).toBe("gym_empuje");
        expect(app.ev("sessionLog").fondos_paralelas.length).toBe(1);
        expect(app.foto()).toEqual(antes);
      }finally{libera();}
      /* con espacio, finalizar Empuje guarda tambien la serie que no cupo */
      const res=app.w.finishSession("gym_empuje","sheet");
      expect(!!res&&!res.lleno).toBe(true);
      expect(res.summary.exDone).toBe(4);
      expect(app.leer("rp_logs").fondos_paralelas.slice(-1)[0].sets.length).toBe(1);
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
    test("recarga en mitad del conflicto: nada cambia y Empuje sigue en curso",async app=>{
      await app.arrancar(F.aMedias);
      app.w.openRoutine("gym_tiron");fila(app,"jalon_pecho").querySelector(".exck").click();
      expect(hoja(app)).toBe(true);
      const antes=app.foto();
      await app.recargar();
      expect(hoja(app)).toBe(false);
      expect(app.foto()).toEqual(antes);
      /* HU-115: donde se estaba, y no en Inicio; ahi sigue diciendo la que esta en curso */
      expect([app.activa(),app.ev("curRoutine")]).toEqual(["routine","gym_tiron"]);
      app.w.exitToHome();await app.hasta(()=>!app.ev("aInicio")&&(app.w.history.state||{}).v==="home",3000,"Inicio");
      expect(app.activa()).toBe("home");
      expect(app.texto("#todayCard")).toContain("En curso");
      expect(app.texto("#todayCard")).toContain("Empuje");
      /* y la hoja vuelve a salir si se insiste */
      app.w.openRoutine("gym_tiron");fila(app,"jalon_pecho").querySelector(".exck").click();
      expect(hoja(app)).toBe(true);
      await cerrarHoja(app);
      expect(app.foto()).toEqual(antes);});
  });

  /* HU-63: entrar al guiado solo para mirar no deja rastro; la sesion nace
     con lo primero que se registra */
  escenario("Mirar el guiado sin registrar",F.dueno,()=>{
    test("abrir el guiado y salir sin registrar nada no crea rp_session ni pone la tarjeta «En curso»",async app=>{
      const antes=app.foto(),tarjeta=app.texto("#todayCard");
      expect(app.leer("rp_session")).toBe(null);
      app.w.openRoutine("gym_tiron");app.w.startRoutine("jalon_pecho");
      expect(app.activa()).toBe("guided");
      app.w.guidedSkipExercise();app.w.guidedBack();
      await salirDelGuiado(app);
      app.$("#routCta .btn:not(.sec)").click();
      expect(app.activa()).toBe("guided");
      await salirDelGuiado(app);
      expect(app.leer("rp_session")).toBe(null);
      expect(app.foto()).toEqual(antes);
      app.$('.nav .tab[data-v="home"]').click();
      expect(app.activa()).toBe("home");
      expect(app.texto("#todayCard")).toBe(tarjeta);
      expect(app.texto("#todayCard")).not.toContain("En curso");
      app.reiniciarMemoria();});
    test("lo primero que se registra sí la crea: una serie, un visto o el temporizador",async app=>{
      const sesion=()=>app.leer("rp_session");
      app.sembrar(F.dueno);app.reiniciarMemoria();
      app.w.openRoutine("gym_tiron");app.w.startRoutine("jalon_pecho");
      expect(sesion()).toBe(null);
      app.w.logSet();
      expect([sesion().key,sesion().src,sesion().log.jalon_pecho.length]).toEqual(["gym_tiron","guided",1]);
      await app.espera(400);app.ev("clearTimer()");
      app.sembrar(F.dueno);app.reiniciarMemoria();
      app.w.openRoutine("gym_tiron");
      expect(sesion()).toBe(null);
      fila(app,"jalon_pecho").querySelector(".exck").click();
      expect([sesion().key,sesion().src]).toEqual(["gym_tiron","check"]);
      app.sembrar(F.dueno);app.reiniciarMemoria();
      app.w.openRoutine("gym_tiron");app.w.startRoutine("caminadora");
      expect(app.ev("steps[stepi].kind")).toBe("timer");
      expect(sesion()).toBe(null);
      app.w.startTimer();
      expect([sesion().key,sesion().src]).toEqual(["gym_tiron","guided"]);
      app.ev("clearTimer()");app.reiniciarMemoria();});
  });

  /* criterio 5 de HU-63: las de otros dias siguen su camino de siempre */
  escenario("Sesión de ayer sin cerrar · otra rutina hoy",F.sinCerrar,()=>{
    test("se sigue rescatando al abrir; «Ahora no» la deja y vuelve a salir al recargar",async app=>{
      const antes=app.foto();
      expect(app.$("#finov").classList.contains("show")).toBe(true);
      expect(app.texto("#finTitle")).toBe("Entreno sin cerrar");
      app.$$("#finBody button").find(b=>b.textContent.indexOf("Ahora no")>=0).click();
      await app.hasta(()=>!app.$("#finov").classList.contains("show"),3000,"que se cierre el rescate");
      expect(app.foto()).toEqual(antes);
      await app.recargar();
      expect(app.$("#finov").classList.contains("show")).toBe(true);
      expect(app.texto("#finTitle")).toBe("Entreno sin cerrar");});
    test("no es «a medias»: no abre la hoja de conflicto y, como antes, se guarda con su fecha al entrar",app=>{
      app.ev("$('finov').classList.remove('show')");
      app.w.openRoutine("gym_tiron");
      expect(app.w.sessConflict("gym_tiron")).toBe(null);
      app.w.startRoutine("jalon_pecho");
      expect(hoja(app)).toBe(false);
      expect(app.activa()).toBe("guided");
      const h=app.leer("rp_history");
      expect(h.length).toBe(1);
      expect([h[0].key,h[0].sets]).toEqual(["gym_empuje",2]);
      expect(app.w.ds(new Date(h[0].iso))).toBe(F.fecha(1));
      expect(app.leer("rp_session")).toBe(null);
      app.reiniciarMemoria();});
  });

  /* Borrar una serie del guiado era un toque sin vuelta atras. Ahora sale
     «Serie borrada · Deshacer» unos segundos: deshacer deja la sesion
     identica, y dejarlo pasar la deja sin la serie. */
  function conSerie(){const ini=F.inicio(20);
    return {rp_session:{v:1,key:"gym_empuje",date:F.fecha(0),startedAt:ini,lastAt:ini,stepi:0,src:"guided",
      log:{press_banca_db:[{w:20,reps:10,t:ini+60000,rir:2},{w:22.5,reps:8,t:ini+240000},{w:22.5,reps:7,t:ini+420000,rir:0}]}}};}
  /* la sesion menos lastAt, que es el sello de la ultima escritura; en
     crudo, para que tambien cuente el orden de los ejercicios */
  const sinSello=app=>{const s=app.leer("rp_session");if(s)delete s.lastAt;return s;};
  const crudo=()=>String(localStorage.getItem("rp_session")).replace(/"lastAt":\d+,?/,"");
  const copia=x=>JSON.parse(JSON.stringify(x));
  const filas=app=>app.$$("#guided .sets .setline").map(l=>Array.from(l.children)
    .map(c=>c.textContent.replace(/\s+/g," ").trim()).filter(Boolean).join(" | "));
  /* cada prueba arranca con la sesion sembrada y el guiado en el press */
  function abrir(app,semilla){app.w.toastFuera();app.reiniciarMemoria();app.sembrar(semilla||conSerie);
    app.w.openRoutine("gym_empuje");app.w.startRoutine("press_banca_db");sinAviso(app);
    expect(app.activa()).toBe("guided");
    return {log:copia(app.ev("sessionLog")),ses:sinSello(app),crudo:crudo(),filas:filas(app)};}
  const borrar=(app,i)=>app.$("#sl_press_banca_db_"+i+" .del").click();
  const deshacer=app=>app.$("#toast .tact").click();
  escenario("Borrar una serie en el guiado",Fixtures.largo(conSerie),()=>{
    test("borrar y deshacer deja la sesión idéntica",app=>{
      const antes=abrir(app);
      expect(antes.filas).toHaveLength(3);
      borrar(app,1);
      expect(app.ev("sessionLog").press_banca_db.map(x=>x.reps)).toEqual([10,7]);
      expect(app.leer("rp_session").log.press_banca_db.map(x=>x.reps)).toEqual([10,7]);
      expect(filas(app)).toHaveLength(2);
      expect(app.texto("#toast")).toContain("Serie borrada");
      expect(app.$("#toast").classList.contains("show")).toBe(true);
      deshacer(app);
      expect(copia(app.ev("sessionLog"))).toEqual(antes.log);
      expect(sinSello(app)).toEqual(antes.ses);
      expect(crudo()).toBe(antes.crudo);
      expect(filas(app)).toEqual(antes.filas);
      expect(app.texto("#toast")).toContain("Serie recuperada");
      expect(app.$("#toast .tact")).toBeFalsy();
      /* y lo que se guarda al cerrar es lo de antes de borrar */
      const res=app.w.finishSession("gym_empuje","guided");
      expect(res.summary.sets).toBe(3);
      expect(app.leer("rp_logs").press_banca_db[0].sets).toEqual(antes.log.press_banca_db);
      app.reiniciarMemoria();});
    /* el click del Deshacer sube hasta el aviso: deshacerSerie() ya habia
       puesto «Serie recuperada» (sin boton) y toastToca lo cerraba en ese
       mismo click. Con el dedo, con .click() y con Enter, que es un click.
       Ahora se queda a la vista su tiempo, como cualquier aviso */
    /* HU-138: de otro dia, al borrar se cierra sola, y el aviso se iba callado con la serie perdida */
    test("si el entreno se cerró entre borrar y «Deshacer», lo dice en vez de callar",app=>{
      abrir(app);borrar(app,1);app.ev("sessionLogKey=null");deshacer(app);
      expect(app.texto("#toast")).toContain("Ese entreno ya se cerró: la serie no volvió. Puedes ponerla desde el Calendario.");app.reiniciarMemoria();});
    test("tocar Deshacer deja «Serie recuperada» a la vista su tiempo",async app=>{
      abrir(app);
      borrar(app,1);
      expect(app.$("#toast").classList.contains("show")).toBe(true);
      deshacer(app);
      expect(app.texto("#toast")).toContain("Serie recuperada");
      expect(app.$("#toast").classList.contains("show")).toBe(true);
      /* un aviso corto dura 3 s (HU-59 y HU-125; eran 4) */
      await app.espera(2500);
      expect(app.$("#toast").classList.contains("show")).toBe(true);
      expect(app.texto("#toast")).toContain("Serie recuperada");
      await app.espera(900);
      expect(app.$("#toast").classList.contains("show")).toBe(false);
      /* y el aviso sin boton se sigue cerrando al tocarlo */
      app.w.toast(app.w.ic("check","sm")+" Serie recuperada");
      app.$("#toast .tmsg").click();
      expect(app.$("#toast").classList.contains("show")).toBe(false);
      app.reiniciarMemoria();});
    /* HU-109: el aviso que queda es mas corto, y el segundo toque de uno doble ya no cae en el sino en
       lo que tapaba el boton: abria «Cómo se hace». Vale para cualquier aviso con boton */
    test("el segundo toque de uno doble en Deshacer no llega a lo de debajo; el siguiente, sí",async app=>{
      abrir(app);borrar(app,1);app.ev("sordoT=-Infinity");deshacer(app);
      const mas=app.$("#guided [onclick*=openMas]");mas.click();
      expect([!!app.$(".hoja.show"),filas(app).length]).toEqual([false,3]);
      await app.espera(app.ev("SORDO_MS")+20);mas.click();expect(app.$(".hoja.show").id).toBe("masov");await app.cierraMas();app.reiniciarMemoria();});
    /* HU-119: con el dedo, en su punto. Lo de antes ensordecia la app entera, y «Registrar serie» tocado al
       volver la serie se perdia sin aviso */
    test("tras Deshacer, un toque en otro sitio cuenta en el acto; en el mismo, no, aunque el dedo se corra unos píxeles (HU-119)",async app=>{
      const punto=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},
        toca=(x,y)=>{const el=app.doc.elementFromPoint(x,y);el.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,composed:true,view:app.w,detail:1,clientX:x,clientY:y}));return el;},
        van=()=>app.ev("sessionLog").press_banca_db.length;
      abrir(app);borrar(app,1);app.calma();app.quieto();let p=punto(app.$("#toast .tact"));toca(...p);expect(van()).toBe(3);
      const go=app.$("#guided .gpie .gbtn.go");expect(go.textContent).toContain("Registrar serie");toca(...punto(go));expect(van()).toBe(4);
      /* el segundo de uno doble: en el punto, y con el dedo corrido hasta 20 px a cada lado, no llega a nadie */
      let oidos=0;const oye=()=>{oidos++;};app.$("#guided").addEventListener("click",oye);app.$("#toast").addEventListener("click",oye);
      try{for(const [dx,dy] of [[0,0],[-20,0],[20,0],[0,-20],[0,20]]){abrir(app);borrar(app,1);app.calma();app.quieto();p=punto(app.$("#toast .tact"));toca(...p);oidos=0;
          toca(p[0]+dx,p[1]+dy);expect([dx,dy,oidos,van(),!!app.$(".hoja.show")]).toEqual([dx,dy,0,3,false]);}
        /* y pasado el rato, el mismo sitio vuelve a oir */
        await app.espera(app.ev("SORDO_MS")+20);toca(...p);expect(oidos>0).toBe(true);}
      finally{app.$("#guided").removeEventListener("click",oye);app.$("#toast").removeEventListener("click",oye);if(app.$("#masov.show"))await app.cierraMas();app.reiniciarMemoria();}});
    test("borrar y no deshacer la deja sin la serie",async app=>{
      const antes=abrir(app),ms=app.ev("DESHACER_MS");
      expect(ms).toBeGreaterThan(3999);
      /* con teclado, para ver tambien adonde va el foco cuando el aviso caduca */
      const x=app.$("#sl_press_banca_db_0 .del");x.focus();
      x.dispatchEvent(new app.w.KeyboardEvent("keydown",{key:"Enter",bubbles:true}));
      expect(app.doc.activeElement).toBe(app.$("#toast .tact"));
      await app.espera(ms+300);
      expect(app.$("#toast").classList.contains("show")).toBe(false);
      /* el boton escondido no se enfoca ni se pulsa, y el foco no se pierde */
      expect(app.w.getComputedStyle(app.$("#toast .tact")).visibility).toBe("hidden");
      expect(app.doc.activeElement).toBe(app.$("#guided .gbtn.go"));
      app.w.deshacerSerie();
      const queda=antes.log.press_banca_db.slice(1);
      expect(copia(app.ev("sessionLog"))).toEqual({press_banca_db:queda});
      expect(app.leer("rp_session").log).toEqual({press_banca_db:queda});
      expect(filas(app)).toEqual(["Serie 1 | 22,5 kg c/u × 8","Serie 2 | 22,5 kg c/u × 7 · reserva 0"]);
      const res=app.w.finishSession("gym_empuje","guided");
      expect(res.summary.sets).toBe(2);
      expect(app.leer("rp_logs").press_banca_db[0].sets).toEqual(queda);
      app.reiniciarMemoria();});
    test("dos toques seguidos en la X: Deshacer devuelve las dos, cada una a su sitio",app=>{
      const antes=abrir(app);
      /* la de abajo sube al sitio de la borrada: el segundo toque se la lleva */
      borrar(app,1);borrar(app,1);
      expect(app.ev("sessionLog").press_banca_db.map(x=>x.reps)).toEqual([10]);
      expect(app.texto("#toast")).toContain("2 series borradas");
      deshacer(app);
      expect(copia(app.ev("sessionLog"))).toEqual(antes.log);
      expect(crudo()).toBe(antes.crudo);
      expect(filas(app)).toEqual(antes.filas);
      expect(app.texto("#toast")).toContain("2 series recuperadas");
      app.reiniciarMemoria();});
    test("borrar la única serie de un ejercicio y deshacer: vuelve a su puesto en la sesión",app=>{
      const s=conSerie(),log=s.rp_session.log;
      log.press_banca_db=log.press_banca_db.slice(0,1);
      log.press_hombro_db=[{w:12,reps:10,t:s.rp_session.startedAt+600000}];
      const antes=abrir(app,s);
      expect(Object.keys(antes.ses.log)).toEqual(["press_banca_db","press_hombro_db"]);
      borrar(app,0);
      expect(Object.keys(app.leer("rp_session").log)).toEqual(["press_hombro_db"]);
      expect(filas(app)).toHaveLength(0);
      deshacer(app);
      expect(crudo()).toBe(antes.crudo);
      expect(Object.keys(app.ev("sessionLog"))).toEqual(["press_banca_db","press_hombro_db"]);
      expect(filas(app)).toEqual(antes.filas);
      app.reiniciarMemoria();});
    test("borrar, anotar otra y deshacer en el descanso: no se pierde ninguna",async app=>{
      const antes=abrir(app);
      /* se entra en la 4 de 4, sin descanso detras: aqui se mira desde la 3 */
      app.ev("stepi--");app.w.renderStep();
      borrar(app,1);
      app.w.logSet();
      await app.hasta(()=>app.$("#guided .isrest"),3000,"el descanso");
      deshacer(app);
      /* la borrada vuelve a su indice y la nueva se queda al final */
      const log=copia(app.ev("sessionLog")).press_banca_db;
      expect(log.slice(0,3)).toEqual(antes.log.press_banca_db);
      expect(log).toHaveLength(4);
      expect(app.leer("rp_session").log.press_banca_db).toEqual(log);
      /* deshacer no saca del descanso */
      expect(app.$("#guided .isrest")).toBeTruthy();
      app.w.skipRest();
      app.reiniciarMemoria();});
    test("borrar y anotar un récord de nivel 2: el aviso de récord no tapa el Deshacer",async app=>{
      /* con historial (30x8, e1RM 38): 35x8 es nuevo maximo de e1RM */
      const s=conSerie();s.rp_logs={press_banca_db:[{date:F.fecha(3),sets:[{w:30,reps:8}],k:"gym_empuje",t:1}]};
      const antes=abrir(app,s);
      /* se entra en la 4 de 4, sin descanso detras: aqui se mira desde la 3 */
      app.ev("stepi--");app.w.renderStep();
      borrar(app,1);
      app.ev("curW=35;curReps=8");
      app.w.logSet();
      const pr=app.leer("rp_session").pr.filter(p=>p.w===35&&p.reps===8);
      expect(pr).toHaveLength(1);
      expect(pr[0].lvl).toBe(2);
      /* el récord se ve en su serie; el aviso sigue siendo el de Deshacer */
      expect(app.texto("#toast")).toContain("Serie borrada");
      expect(app.$("#toast .tact")).toBeTruthy();
      expect(app.ev("deshacer.length")).toBe(1);
      await app.hasta(()=>app.$("#guided .isrest"),3000,"el descanso");
      deshacer(app);
      /* la borrada vuelve a su indice, la nueva se queda al final y sigue con su récord */
      const log=copia(app.ev("sessionLog")).press_banca_db;
      expect(log.slice(0,3)).toEqual(antes.log.press_banca_db);
      expect(log.map(x=>x.w+"x"+x.reps)).toEqual(["20x10","22.5x8","22.5x7","35x8"]);
      expect(app.leer("rp_session").pr.map(p=>p.w+"x"+p.reps+" "+p.i)).toContain("35x8 3");
      app.w.skipRest();
      app.reiniciarMemoria();});
    test("salir del guiado o finalizar retira el Deshacer y no toca nada",async app=>{
      abrir(app);
      borrar(app,0);
      app.w.guidedExit();
      await app.hasta(()=>app.activa()==="routine",3000,"la pantalla de la rutina");
      /* HU-66: el aviso que queda es el de «Guardado», sin Deshacer */
      expect(app.texto("#toast")).toBe("Guardado. Sigue cuando quieras");
      expect(app.$("#toast .tact")).toBe(null);
      const fuera=app.foto();
      app.w.deshacerSerie();
      expect(app.foto()).toEqual(fuera);
      /* finalizar con el aviso a la vista: la sesion cerrada no se reabre */
      abrir(app);
      borrar(app,0);
      app.w.finish();
      /* con HU-09 terminar con ejercicios sin hacer guarda lo hecho y dice
         "Guardada · X de Y", nunca "Completada": aqui solo se hizo el pecho */
      expect(app.texto("#guided .done .mut")).toBe("Guardada · 1 de 14 ejercicios");
      expect(app.$("#toast").classList.contains("show")).toBe(false);
      app.w.deshacerSerie();
      expect(app.leer("rp_session")).toBe(null);
      expect(app.leer("rp_logs").press_banca_db.slice(-1)[0].sets).toHaveLength(2);
      app.reiniciarMemoria();});
    test("teléfono lleno: Deshacer devuelve la serie a la memoria y avisa que no cupo",app=>{
      const antes=abrir(app);
      borrar(app,2);
      const libera=lleno(app,{margen:0});
      try{deshacer(app);
        expect(copia(app.ev("sessionLog"))).toEqual(antes.log);
        expect(app.texto("#toast")).toContain("No cupo en el teléfono");}
      finally{libera();}
      app.w.touchSess();
      expect(sinSello(app)).toEqual(antes.ses);
      app.reiniciarMemoria();});
    test("teléfono lleno al borrar la única serie de un ejercicio: avisa que no cupo y la borrada no vuelve",app=>{
      const s=conSerie(),log=s.rp_session.log;
      log.press_banca_db=log.press_banca_db.slice(0,1);
      log.press_hombro_db=[{w:12,reps:10,t:s.rp_session.startedAt+600000}];
      abrir(app,s);
      /* borrar encoge rp_session: el margen no la pararia, solo esa clave */
      const libera=lleno(app,{solo:["rp_session"]});
      try{borrar(app,0);
        /* el «No cupo» queda encima del Deshacer, como al deshacer */
        expect(app.texto("#toast")).toContain("No cupo en el teléfono");
        /* en disco sigue la serie, pero la memoria manda: ya no cuenta */
        expect(Object.keys(app.leer("rp_session").log)).toEqual(["press_banca_db","press_hombro_db"]);
        expect(Object.keys(app.w.sessLog("gym_empuje"))).toEqual(["press_hombro_db"]);
        expect(app.w.sessStats("gym_empuje").sets).toBe(1);
        expect(filas(app)).toHaveLength(0);}
      finally{libera();}
      /* con espacio, ni la sesion ni el historial la recuperan */
      app.w.touchSess();
      expect(Object.keys(app.leer("rp_session").log)).toEqual(["press_hombro_db"]);
      const res=app.w.finishSession("gym_empuje","guided");
      expect(!!res&&!res.lleno).toBe(true);
      expect(res.summary.sets).toBe(1);
      expect(app.leer("rp_logs").press_banca_db).toBe(undefined);
      expect(app.leer("rp_logs").press_hombro_db.slice(-1)[0].sets).toHaveLength(1);
      app.reiniciarMemoria();});
    test("una serie ya guardada en rp_logs: borrar y deshacer deja rp_logs idéntico",app=>{
      /* cada instante en el dia de su fecha: hace 7 dias no son 7×24 h si en
         medio hay un cambio de hora, y una hora antes de las 00:30 es ayer */
      const t=F.inicio(60),t7=F.momento(7,12,0).getTime(),logs={press_banca_db:[
        {date:F.fecha(7),sets:[{w:20,reps:10,t:t7}],k:"gym_empuje",t:t7},
        {date:F.fecha(0),sets:[{w:22.5,reps:8,t:t}],k:"gym_empuje",t:t}]};
      abrir(app,Object.assign(conSerie(),{rp_logs:logs}));
      const antes=localStorage.getItem("rp_logs");
      /* la unica serie del registro: se va el registro entero */
      app.w.delSet("press_banca_db","l",1,0,-1);
      expect(app.leer("rp_logs").press_banca_db).toHaveLength(1);
      expect(app.texto("#toast")).toContain("Serie borrada");
      deshacer(app);
      expect(localStorage.getItem("rp_logs")).toBe(antes);
      app.reiniciarMemoria();});
    /* HU-10 marca el record en su serie y lo rehace al borrar: deshacer lo
       devuelve con la serie, y la sesion queda identica, records en su orden */
    test("borrar una serie récord y deshacer: vuelve su récord, y los de la sesión en su orden",app=>{
      const s=conSerie(),ini=s.rp_session.startedAt,t=F.momento(3,18,0).getTime();
      /* hace 3 dias: 20 x 8 en el press de pecho y 10 x 8 en el de hombro */
      s.rp_logs={press_banca_db:[{date:F.fecha(3),sets:[{w:20,reps:8,t:t}],k:"gym_empuje",t:t}],
        press_hombro_db:[{date:F.fecha(3),sets:[{w:10,reps:8,t:t}],k:"gym_empuje",t:t}]};
      s.rp_session.log.press_hombro_db=[{w:12,reps:10,t:ini+600000}];
      abrir(app,s);
      /* los records como los deja el guiado: los del pecho y despues el del hombro */
      app.w.prRecalc("press_banca_db");app.w.prRecalc("press_hombro_db");app.w.renderStep();
      const prs=()=>(app.leer("rp_session").pr||[]).map(p=>[p.id,p.i]);
      expect(prs()).toEqual([["press_banca_db",0],["press_banca_db",1],["press_hombro_db",0]]);
      const antes={crudo:crudo(),filas:filas(app),log:copia(app.ev("sessionLog"))};
      const marcadas=()=>app.$$("#guided .sets .setline.pr").map(l=>l.id.replace("sl_press_banca_db_",""));
      expect(marcadas()).toEqual(["0","1"]);
      /* la primera se va: la de 22.5 x 8 pasa a ser la serie 1, y record */
      borrar(app,0);
      expect(prs()).toEqual([["press_hombro_db",0],["press_banca_db",0]]);
      expect(marcadas()).toEqual(["0"]);
      deshacer(app);
      expect(copia(app.ev("sessionLog"))).toEqual(antes.log);
      expect(crudo()).toBe(antes.crudo);
      expect(filas(app)).toEqual(antes.filas);
      expect(marcadas()).toEqual(["0","1"]);
      app.reiniciarMemoria();});
  });
  /* HU-57: el peso se veia con una decima (1,25 → «1.3») y corregir solo las
     reps reescribia el peso con lo que se veia: un peso que no existe */
  escenario("Pesos con centésimas (mancuernas de 1,25 y 3,75 kg)",F.madre,()=>{
    const EL="elevaciones_laterales";
    test("Ajustes, guiado y corregir la serie conservan 1.25 y 3.75",async app=>{
      app.ajuste("material");
      app.$("#pesosDB").value="1,25 2,5 3,75";app.w.savePesosDB();
      expect(app.leer("rp_prefs").pesosDB).toEqual([1.25,2.5,3.75]);
      expect(app.$("#pesosDB").value).toBe("1.25 2.5 3.75");
      app.w.openRoutine("salud_fuerza_b");app.w.startRoutine(EL);
      app.ev("curW=0");app.w.adjW(1);
      expect(app.ev("curW")).toBe(1.25);
      expect(app.texto("#lw")).toBe("1,25");
      app.ev("curReps=15");app.w.logSet();
      expect(app.ev("sessionLog")[EL][0].w).toBe(1.25);
      await app.hasta(()=>app.$("#guided .isrest"),3000,"el descanso");app.w.skipRest();app.calma();
      expect(app.texto("#sl_"+EL+"_0 .v")).toContain("1,25 kg");
      /* corregir solo las reps deja el peso tal cual */
      app.w.editSet(EL,"s",-1,0,-1,0);
      expect(app.$("#se_w").value).toBe("1,25");
      app.$("#se_r").value="14";app.$("#sl_"+EL+"_0 .setok").click();
      expect([app.ev("sessionLog")[EL][0].w,app.ev("sessionLog")[EL][0].reps]).toEqual([1.25,14]);
      expect(app.leer("rp_session").log[EL][0].w).toBe(1.25);
      /* escribirlo a mano tampoco lo redondea a la decima */
      app.w.editNum("w");const i=app.$("#numin");i.value="3.75";i.dispatchEvent(new app.w.Event("blur"));
      expect(app.ev("curW")).toBe(3.75);
      expect(app.texto("#lw")).toBe("3,75");
      app.reiniciarMemoria();});
    test("la corrección desde Historial no cambia los pesos que no se tocan",app=>{
      app.ev('logsWrite(l=>{l.elevaciones_laterales.slice(-1)[0].sets=[{w:3.75,reps:12},{w:1.25,reps:10}];})');
      const ri=app.leer("rp_logs")[EL].length-1;
      app.w.openSetEdit(EL,ri);
      const ins=app.$$("#sefix .sefrow input");
      expect(ins.map(x=>x.value)).toEqual(["3,75","12","1,25","10"]);
      ins[3].value="11";app.w.saveSetEdit(EL,ri);
      expect(app.leer("rp_logs")[EL][ri].sets.map(x=>[x.w,x.reps])).toEqual([[3.75,12],[1.25,11]]);
      app.reiniciarMemoria();});
  });

  /* ---- HU-52: las fotos de progreso viven en IndexedDB y viajan en la copia ----
     Todas son dibujos hechos aqui, en un canvas: ninguna es de nadie. El
     almacen se mira desde el arnes, no con las funciones de la app. IndexedDB y
     abrir imagenes tardan tiempo real: van con el reloj de verdad */
  const BASE="mi-rutina-fotos",real=(n,fn)=>test.pintado(n,async app=>{
    try{await fn(app);}finally{app.reiniciarMemoria();app.w.__respuestaConfirm=false;await sinFotos();}});
  function sinFotos(){return new Promise((si,no)=>{const q=indexedDB.deleteDatabase(BASE);q.onsuccess=()=>si();q.onerror=()=>no(q.error);});}
  /* lo guardado, {id:bytes}; con mete, ademas lo pone */
  function almacen(mete){return new Promise((si,no)=>{const q=indexedDB.open(BASE,1);
    q.onupgradeneeded=()=>q.result.createObjectStore("fotos");q.onerror=()=>no(q.error);
    q.onsuccess=()=>{const b=q.result,x=b.transaction("fotos","readwrite"),s=x.objectStore("fotos"),o={};
      Object.keys(mete||{}).forEach(k=>s.put(mete[k],k));
      s.openCursor().onsuccess=e=>{const c=e.target.result;if(c){o[c.key]=new Uint8Array(c.value);c.continue();}};
      x.oncomplete=()=>{b.close();si(o);};x.onabort=()=>{b.close();no(x.error);};};});}
  /* un dibujo con luz, formas y el grano de una camara; semilla lo hace distinto de los demas */
  function dibujo(w,h,semilla,tipo){const c=document.createElement("canvas"),g=c.getContext("2d");c.width=w;c.height=h;
    const f=g.createLinearGradient(0,0,w,h);f.addColorStop(0,"hsl("+semilla*47%360+",35%,72%)");f.addColorStop(1,"hsl("+(semilla*47+80)%360+",30%,38%)");
    g.fillStyle=f;g.fillRect(0,0,w,h);
    for(let i=0;i<14;i++){g.fillStyle="hsla("+(i*61+semilla*13)%360+",40%,"+(25+i*4)+"%,.5)";g.beginPath();
      g.ellipse(w*((i*37+semilla*11)%100)/100,h*((i*53+semilla*7)%100)/100,w*.16,h*.1,i,0,7);g.fill();}
    const d=g.getImageData(0,0,w,h);let r=semilla*7919+1;
    for(let i=0;i<d.data.length;i+=4){r=(r*1103515245+12345)&0x7fffffff;const n=(r>>16)%13-6;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n;}
    g.putImageData(d,0,0);
    return new Promise(si=>c.toBlob(b=>b.arrayBuffer().then(si),tipo||"image/jpeg",.85));}
  /* abre la imagen: medidas, y una muestra de 24x24 para comparar lo que se ve */
  async function abre(bytes){const u=URL.createObjectURL(new Blob([bytes])),im=new Image();
    await new Promise((si,no)=>{im.onload=si;im.onerror=()=>no(new Error("no es una imagen"));im.src=u;});URL.revokeObjectURL(u);
    const c=document.createElement("canvas"),g=c.getContext("2d");c.width=c.height=24;g.drawImage(im,0,0,24,24);
    return {w:im.naturalWidth,h:im.naturalHeight,m:Array.from(g.getImageData(0,0,24,24).data)};}
  const distinta=(a,b)=>a.m.reduce((s,v,i)=>s+Math.abs(v-b.m[i]),0)/a.m.length;
  const b64=b=>{let s="";new Uint8Array(b).forEach(x=>{s+=String.fromCharCode(x);});return btoa(s);},
    de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),letras=b=>Array.from(new Uint8Array(b),x=>String.fromCharCode(x)).join(""),
    esJPG=u=>[u[0],u[1],u[2]].join()==="255,216,255",
    /* un segmento APP1 con texto, como el que lleva la posicion en una foto de camara */
    conTexto=(j,txt)=>{const u=new Uint8Array(j),n=txt.length+2,s=[255,225,n>>8,n&255].concat(Array.from(txt,c=>c.charCodeAt(0)));
      const o=new Uint8Array(u.length+s.length);o.set(u.subarray(0,2));o.set(s,2);o.set(u.subarray(2),2+s.length);return o;};
  const foto=(id,n,pose)=>({id:id,date:F.fecha(n),pose:pose}),dia=n=>F.fecha(n).split("-").reverse().join("/"),
    aviso=app=>app.texto("#toast"),avisa=(app,txt)=>app.hasta(()=>aviso(app).indexOf(txt)>=0,12000,"el aviso «"+txt+"»");
  /* datos con estas fotos ya guardadas */
  async function conFotos(app,datos,l,w,h){const o={};for(let i=0;i<l.length;i++)o[l[i].id]=await dibujo(w||240,h||320,i+1);
    await sinFotos();await almacen(o);app.reiniciarMemoria();app.sembrar(Object.assign(datos(),{rp_fotos:l}));
    /* el esquema y la meta de la semana los pone la app sola: antes de mirar nada */
    app.w.migrarDatos();app.w.renderHome();app.w.renderProgress();sinAviso(app);return o;}
  const TRES=()=>[foto("uno",60,"frente"),foto("dos",4,"frente"),foto("tres",4,"perfil")];
  const restaura=async(app,texto)=>{const recarga=app.cargo();importar(app,texto);await recarga;await app.listo();};
  const cierra=async app=>{if(!hoja(app))return;app.w.closePlan();await app.hasta(()=>!hoja(app),5000,"que se cierre la hoja");};
  /* las fotos van en la vista Cuerpo (HU-81) */
  const progreso=app=>{app.$('.nav .tab[data-v="progress"]').click();return app.progreso("cuerpo");};

  escenario("Fotos de progreso · la copia y el borrado (HU-52)",F.dueno,()=>{
    real("exportar → importar en un teléfono nuevo devuelve el índice rp_fotos y cada foto",async app=>{
      const puse=await conFotos(app,F.dueno,TRES(),810,1080);app.w.apuntaPlan();   /* como al abrir la app (HU-133) */
      const antes=comoCopia(app),n=app.w.__descargas.length;
      app.w.exportData();
      expect(aviso(app)).toBe("Preparando la copia con tus 3 fotos…");
      await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,9000,"el archivo");
      const d=app.w.__descargas[n],data=JSON.parse(d.texto);
      expect(aviso(app)).toMatch(/^Copia lista con tus 3 fotos \(\d+(,\d)? MB\): mi-rutina-/);
      /* dentro va todo: los datos de siempre, sin cambiar, y las fotos byte a byte */
      expect(data.store).toEqual(antes);
      expect(Object.keys(data.fotos)).toEqual(["uno","dos","tres"]);
      for(const id in puse)expect([id,b64(puse[id])===data.fotos[id]]).toEqual([id,true]);
      localStorage.clear();await sinFotos();
      await restaura(app,d.texto);
      expect(app.foto()).toEqual(antes);
      const ya=await almacen();expect(Object.keys(ya).sort()).toEqual(["dos","tres","uno"]);
      for(const id in puse){const a=await abre(puse[id]),b=await abre(ya[id]);
        expect([id,esJPG(ya[id]),b.w,b.h]).toEqual([id,true,810,1080]);
        expect(distinta(a,b)).toBeLessThan(4);}
      expect(distinta(await abre(ya.uno),await abre(ya.dos))).toBeGreaterThan(8);});
    real("restaurar encima de otras fotos: la hoja dice cuántas hay y cuántas entran, y quedan solo las de la copia",async app=>{
      const puse=await conFotos(app,F.dueno,TRES()),una=[foto("uno",60,"frente")],otra=await dibujo(300,200,9);
      const t=JSON.stringify({store:{rp_history:"[]",rp_fotos:JSON.stringify(una)},fotos:{uno:b64(otra)}});
      importar(app,t,false);turno++;   /* sin contestar */
      await app.hasta(()=>preguntando(app),9000,"la hoja");
      expect(app.texto("#planBody")).toContain("La copia trae 2 fotos menos");
      expect(app.texto("#planBody")).toContain("Fotos de progreso: 3 aquí y 1 en la copia.");
      boton(app,"Conservar").click();await app.hasta(()=>!hoja(app),5000,"que se cierre");
      expect(app.leer("rp_fotos")).toEqual(TRES());expect(Object.keys(await almacen()).length).toBe(3);
      await restaura(app,t);
      expect(app.leer("rp_fotos")).toEqual(una);
      const ya=await almacen();expect(Object.keys(ya)).toEqual(["uno"]);
      /* mismo id, otra imagen: la de la copia */
      expect(distinta(await abre(ya.uno),await abre(otra))).toBeLessThan(5);
      expect(distinta(await abre(ya.uno),await abre(puse.uno))).toBeGreaterThan(8);});
    real("de una copia manipulada solo entran las que de verdad son JPEG, vueltas a codificar",async app=>{
      const jpg=await dibujo(300,400,3),png=await dibujo(60,80,4,"image/png"),malo='<script>window.__colado=1<\/script><img src=x onerror="window.__colado=1">';
      const pega=new Uint8Array(jpg.byteLength+malo.length);pega.set(new Uint8Array(jpg));pega.set(Array.from(malo,c=>c.charCodeAt(0)),jpg.byteLength);
      /* un JPEG que dice medir 60 000 px (la medida va tras el marcador FF C0), y otro
         bueno pero de 5000: los de la app no pasan de 1080 */
      const grande=new Uint8Array(jpg.slice(0)),i=letras(grande).indexOf("\xff\xc0");expect(i).toBeGreaterThan(0);
      [0xea,0x60,0xea,0x60].forEach((v,k)=>{grande[i+5+k]=v;});
      const X=(id,o)=>Object.assign(foto(id,3,"frente"),o||{}),l=[X("buena"),X("pegada",{date:F.fecha(9),extra:malo}),X("html"),X("png"),X("svg"),X("grande"),X("ancha"),X("rota"),X("sin"),X("num"),
        X('x"><img src=x>'),X("pose",{pose:malo}),X("fecha",{date:malo}),null,5,X("buena")];
      const fotos={buena:b64(jpg),pegada:b64(conTexto(pega,"GPS-"+malo)),html:btoa(malo),png:b64(png),grande:b64(grande),ancha:b64(await dibujo(5000,40,6)),rota:"%%%",num:7,pose:b64(jpg),fecha:b64(jpg),
        svg:btoa('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script>window.__colado=1<\/script></svg>'),'x"><img src=x>':b64(jpg)};
      const t=JSON.stringify({store:{rp_history:"[]",rp_fotos:JSON.stringify(l)},fotos:fotos});
      app.sembrar(F.dueno);importar(app,t,false);turno++;await app.hasta(()=>preguntando(app),9000,"la hoja");
      expect(app.texto("#planBody")).toContain("ninguna aquí y 2 en la copia. 12 fotos de la copia no se pudieron leer y no entran.");
      const recarga=app.cargo();boton(app,"Reemplazar").click();await avisa(app,"Copia restaurada, pero sin 12 fotos");
      await recarga;await app.listo();
      expect(app.leer("rp_fotos")).toEqual([X("buena"),{id:"pegada",date:F.fecha(9),pose:"frente"}]);
      const ya=await almacen();expect(Object.keys(ya).sort()).toEqual(["buena","pegada"]);
      for(const id in ya){expect([id,esJPG(ya[id]),/script|onerror|GPS/.test(letras(ya[id]))]).toEqual([id,true,false]);
        expect(distinta(await abre(ya[id]),await abre(jpg))).toBeLessThan(5);}
      progreso(app);app.w.openFotos();await app.hasta(()=>app.$$("#fcmp img").every(x=>x.naturalWidth),9000,"las fotos");
      expect([app.$$('img[src="x"]').length,app.w.__colado]).toEqual([0,undefined]);await cierra(app);});
    real("restaurar sin espacio a mitad: datos, índice e imágenes quedan como estaban",async app=>{
      const puse=await conFotos(app,F.dueno,TRES()),antes=app.foto(),otra=await dibujo(300,200,9);
      const t=JSON.stringify({store:{rp_history:"[]",rp_notes:JSON.stringify({press_banca_db:"x".repeat(JSON.stringify(antes).length+4000)}),rp_fotos:JSON.stringify([foto("uno",1,"espalda")])},fotos:{uno:b64(otra)}});
      const suelta=lleno(app,{margen:0});
      try{importar(app,t);await avisa(app,"No cupo en el teléfono: tus datos quedaron como estaban.");}finally{suelta();}
      expect(app.foto()).toEqual(antes);
      const ya=await almacen();expect(Object.keys(ya).sort()).toEqual(["dos","tres","uno"]);
      for(const id in puse)expect([id,b64(ya[id])===b64(puse[id])]).toEqual([id,true]);});
    real("si el teléfono no sabe guardar fotos, la copia entra igual sin ellas y lo dice; con fotos que perder, no se toca nada",async app=>{
      const t=JSON.stringify({store:{rp_bw:JSON.stringify([{date:"2026-01-01",kg:70}]),rp_fotos:JSON.stringify([foto("uno",1,"frente")])},fotos:{uno:b64(await dibujo(200,300,2))}});
      const rompe=()=>{app.w.IDBFactory.prototype.open=()=>{throw new app.w.DOMException("no","InvalidStateError");};};
      /* el prototipo es de la ventana de la app: al recargar, vuelve el de verdad */
      const abrir=app.w.IDBFactory.prototype.open;
      await conFotos(app,F.dueno,TRES());const antes=app.foto();rompe();
      importar(app,t);await avisa(app,"No se pudo restaurar la copia: tus datos quedaron como estaban.");
      expect(app.foto()).toEqual(antes);app.w.IDBFactory.prototype.open=abrir;expect(Object.keys(await almacen()).length).toBe(3);
      await sinFotos();app.sembrar(F.dueno);rompe();
      const recarga=app.cargo();importar(app,t);await avisa(app,"Copia restaurada, pero sin una foto: no se pudo guardar. Recargando…");
      await recarga;await app.listo();
      expect(app.leer("rp_bw")).toEqual([{date:"2026-01-01",kg:70}]);expect(app.leer("rp_fotos")).toEqual([]);});
    real("si no se pueden leer, la copia sale sin las fotos y lo dice; si falta alguna, dice cuántas lleva",async app=>{
      const saca=async()=>{const n=app.w.__descargas.length;app.w.exportData();
        await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,9000,"el archivo");return JSON.parse(app.w.__descargas[n].texto);};
      await conFotos(app,F.dueno,TRES());
      app.sembrar(Object.assign(F.dueno(),{rp_fotos:TRES().concat(foto("perdida",2,"espalda"))}));
      let d=await saca();expect(Object.keys(d.fotos)).toEqual(["uno","dos","tres"]);
      expect(JSON.parse(d.store.rp_fotos)).toEqual(TRES());
      expect(aviso(app)).toMatch(/^Copia lista con 3 de tus 4 fotos \(.+ MB\); las demás no se pudieron leer\. Archivo: mi-rutina-/);
      /* sin IndexedDB: todo lo demas va, y al restaurarla no promete fotos */
      const abrir=app.w.IDBFactory.prototype.open;app.w.IDBFactory.prototype.open=()=>{throw new app.w.DOMException("no","SecurityError");};
      try{d=await saca();}finally{app.w.IDBFactory.prototype.open=abrir;}
      const antes=app.foto();delete antes.rp_fotos;antes.rp_lastexport=d.store.rp_lastexport;
      expect(d.fotos).toBe(undefined);expect(d.store).toEqual(antes);
      expect(aviso(app)).toMatch(/^Copia lista, pero sin tus fotos: no se pudieron incluir\. Archivo: mi-rutina-/);});
    real("con el menú de compartir: si caduca el toque, pide otro; si el teléfono no la admite, ofrece la copia sin fotos",async app=>{
      await conFotos(app,F.dueno,TRES());const w=app.w,nav=w.navigator,mm=w.matchMedia,manda=[];let dice=[];
      w.matchMedia=function(q){return /pointer/.test(q)?{matches:true,media:q}:mm.call(w,q);};
      Object.defineProperty(nav,"canShare",{value:()=>true,configurable:true});
      Object.defineProperty(nav,"share",{value:o=>{manda.push(o.files[0]);const e=dice.shift();return e?Promise.reject(new w.DOMException("no",e)):Promise.resolve();},configurable:true});
      const boton=()=>app.$("#toast .tact"),antes=app.leer("rp_lastexport"),trae=async i=>{const d=JSON.parse(await manda[i].text());return [!!d.fotos,!!d.store.rp_fotos];};
      try{
        /* cancelar es cancelar */
        dice=["AbortError"];w.exportData();await avisa(app,"No se guardó la copia");expect(app.leer("rp_lastexport")).toBe(antes);
        dice=["NotAllowedError"];w.exportData();await avisa(app,"La copia con tus fotos está lista");
        expect(boton().textContent).toBe("Guardar");boton().click();await avisa(app,"Copia lista con tus 3 fotos");
        expect(await trae(2)).toEqual([true,true]);
        dice=["NotAllowedError","NotAllowedError"];w.exportData();await avisa(app,"está lista");app.ev("sordoT=-Infinity");boton().click();
        await avisa(app,"El teléfono no admite la copia con tus fotos");
        expect(boton().textContent).toBe("Guardar sin fotos");
        /* el segundo toque de uno doble en «Guardar» no la elige; el siguiente, si (HU-109) */
        boton().click();expect(manda).toHaveLength(5);app.ev("sordoT=-Infinity");boton().click();await avisa(app,"Copia lista, pero sin tus fotos");
        expect(manda).toHaveLength(6);expect(await trae(5)).toEqual([false,false]);
        /* y si ni asi deja compartir, queda en las descargas: el sordo del toque en el aviso no puede comerse el enlace */
        dice=["NotAllowedError","NotAllowedError","NotAllowedError"];const n=w.__descargas.length;w.exportData();await avisa(app,"está lista");app.ev("sordoT=-Infinity");boton().click();
        await avisa(app,"El teléfono no admite la copia con tus fotos");app.ev("sordoT=-Infinity");
        boton().click();await avisa(app,"Compartir falló: la copia está en tus descargas");
        expect(w.__descargas).toHaveLength(n+1);await app.hasta(()=>w.__descargas.length>n&&w.__descargas[n].texto!=null,9000,"el archivo");
        const d=JSON.parse(w.__descargas[n].texto);expect([!!d.fotos,!!d.store.rp_fotos]).toEqual([false,false]);
      }finally{w.matchMedia=mm;delete nav.canShare;delete nav.share;}});
    real("24 fotos de 810 × 1080: la copia pesa lo que las fotos y un tercio más, y vuelve entera",async app=>{
      const l=[];for(let i=0;i<24;i++)l.push(foto("f"+i,3+i*14,["frente","perfil","espalda"][i%3]));
      const puse=await conFotos(app,F.dueno,l,810,1080),suma=Object.keys(puse).reduce((a,k)=>a+puse[k].byteLength,0),n=app.w.__descargas.length;
      app.w.exportData();await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,15000,"el archivo");
      const t=app.w.__descargas[n].texto,datos=JSON.stringify(app.foto()).length;
      /* medido con estos dibujos: 100 KB por foto y 3,3 MB la copia */
      expect(t.length).toBeLessThan(suma*4/3+datos*2+24*40);
      expect(suma/24).toBeLessThan(400000);
      localStorage.clear();await sinFotos();await restaura(app,t);
      expect(app.leer("rp_fotos")).toHaveLength(24);expect(Object.keys(await almacen())).toHaveLength(24);});
    real("«Borrar todos mis datos» vacía también el almacén de fotos, y si no se deja lo dice y no pierde el índice",async app=>{
      await conFotos(app,F.dueno,TRES());const n=app.w.__dialogos.length;
      app.w.__respuestaConfirm=false;app.w.wipe();expect(app.w.__dialogos[n].msg).toContain("fotos de progreso");
      expect(Object.keys(await almacen()).length).toBe(3);
      app.w.__respuestaConfirm=true;
      const P=app.w.IDBFactory.prototype,borrar=P.deleteDatabase;
      P.deleteDatabase=()=>{const q={error:new app.w.DOMException("no","UnknownError")};setTimeout(()=>q.onerror(),0);return q;};
      try{app.w.wipe();await avisa(app,"Se borró todo menos tus fotos");}finally{P.deleteDatabase=borrar;}
      expect([app.leer("rp_fotos"),app.leer("rp_history")]).toEqual([TRES(),null]);
      app.w.wipe();await avisa(app,"Listo, este teléfono quedó en blanco.");
      expect(app.leer("rp_fotos")).toBe(null);
      expect((await indexedDB.databases()).filter(b=>b.name===BASE)).toEqual([]);});
    real("con datos de v35, sin rp_fotos: la copia, Ajustes y Progreso, como siempre y sin abrir el almacén",async app=>{
      let abiertas=0;const P=app.w.IDBFactory.prototype,abrir=P.open;P.open=function(){abiertas++;return abrir.apply(this,arguments);};
      try{for(const D of [F.dueno,F.madre,F.vacio]){app.reiniciarMemoria();app.sembrar(D);
          const b=progreso(app);
          /* solo el boton: ni titulo, ni explicacion, ni aviso en ninguna pantalla
             (el nombre de la version, que sale en Ajustes, puede llevar la palabra) */
          const VER=app.ev("VERSION");
          expect((app.progresoEntero().textContent.match(/[Ff]otos?/g)||[])).toEqual(["foto"]);progreso(app);
          expect(b.querySelectorAll(".fotosola button").length).toBe(1);
          ["home","history","settings"].forEach(v=>{app.$('.nav .tab[data-v="'+v+'"]').click();expect([v,/fotos?/i.test(app.texto("#"+v).replace(VER,""))]).toEqual([v,false]);});
          app.ajustes().forEach(v=>{app.ajuste(v);expect([v,/fotos?/i.test(app.texto("#settings").replace(VER,""))]).toEqual([v,false]);});
          app.w.migrarDatos();const antes=comoCopia(app),n=app.w.__descargas.length;app.w.exportData();expect(aviso(app)).toMatch(/^Copia lista: /);
          await app.hasta(()=>app.w.__descargas[n].texto!=null,9000,"el archivo");
          const d=JSON.parse(app.w.__descargas[n].texto);expect(Object.keys(d).sort()).toEqual(["_app","_date","_v","store"]);
          expect(d.store).toEqual(antes);Object.keys(D()).forEach(k=>expect([k,k in d.store]).toEqual([k,true]));}
        expect(abiertas).toBe(0);
      }finally{P.open=abrir;}});
  });

  escenario("Fotos de progreso · añadir y comparar (HU-52)",F.dueno,()=>{
    const btn=(app,txt,sel)=>app.$$((sel||"#planBody")+" button").find(b=>b.textContent.replace(/\s+/g," ").trim().indexOf(txt)>=0);
    /* el camino de verdad: Progreso → Añadir foto → la pose → el selector del telefono */
    async function anade(app,pose,bytes,o){o=o||{};app.ev("sordoT=-Infinity");const b=progreso(app);btn(app,"Añadir foto","#progBody").click();
      const inp=app.$("#fotoFile");let abierto=0;inp.click=()=>{abierto++;};btn(app,pose).click();expect(abierto).toBe(1);
      const dt=new app.w.DataTransfer();dt.items.add(new app.w.File([bytes],"imagen.jpg",{type:o.tipo||"image/jpeg"}));inp.files=dt.files;
      inp.dispatchEvent(new app.w.Event("change"));
      if(!o.falla){await avisa(app,"Foto guardada: "+pose.toLowerCase());await app.hasta(()=>!hoja(app),5000,"que se cierre la hoja");}
      return b;}
    const llegan=app=>app.hasta(()=>app.$$("#fcmp img").length>0&&app.$$("#fcmp img").every(x=>x.naturalWidth),9000,"las fotos"),
      ve=app=>app.$$("#fcmp img").map(x=>x.dataset.id),fechas=app=>app.$$("#planBody select").map(s=>Array.from(s.options).map(o=>o.textContent)),
      elegidas=app=>app.$$("#planBody select").map(s=>s.selectedOptions[0].textContent);
    real("se guarda en JPEG con 1080 px de lado mayor, sin agrandar las pequeñas y sin lo que la cámara apunta aparte",async app=>{
      app.sembrar(F.dueno);await sinFotos();
      const casos=[["Frente",conTexto(await dibujo(3000,2000,1),"LUGAR-SECRETO"),1080,720],["Perfil",await dibujo(1200,2400,2),540,1080],["Espalda",await dibujo(400,500,3,"image/png"),400,500]];
      for(const [pose,b,w,h] of casos){await anade(app,pose,b);const l=app.leer("rp_fotos"),e=l[l.length-1],ya=(await almacen())[e.id],im=await abre(ya);
        expect([e.date,e.pose,Object.keys(e).sort().join()]).toEqual([app.w.today(),pose.toLowerCase(),"date,id,pose"]);
        expect([esJPG(ya),im.w,im.h]).toEqual([true,w,h]);
        expect(distinta(im,await abre(b))).toBeLessThan(5);
        expect(letras(ya)).not.toContain("SECRETO");}
      /* la imagen no esta en localStorage, y Progreso dice cuantas hay sin ensenarlas */
      expect(JSON.stringify(app.foto()).length).toBeLessThan(JSON.stringify(F.dueno()).length*3);
      expect(app.activa()).toBe("progress");expect(app.$$("#progBody img")).toHaveLength(0);
      expect(app.texto("#progBody")).toContain("Frente1 fotoel "+dia(0));});
    real("la segunda del mismo día y pose cambia la primera; de otra pose, no",async app=>{
      await conFotos(app,F.dueno,TRES());
      await anade(app,"Frente",await dibujo(300,400,5));const una=app.leer("rp_fotos").find(f=>f.date===app.w.today()).id;
      app.ev("sordoT=-Infinity");progreso(app);btn(app,"Añadir foto","#progBody").click();
      expect(app.$$("#planBody .btn").map(b=>b.textContent.trim())).toEqual(["Frente · cambiar la de hoy","Perfil","Espalda"]);await cierra(app);
      await anade(app,"Frente",await dibujo(300,400,6));
      const l=app.leer("rp_fotos"),hoy=l.filter(f=>f.date===app.w.today());
      expect(hoy).toHaveLength(1);expect(hoy[0].id===una).toBe(false);
      expect(l.filter(f=>f.date!==app.w.today())).toEqual(TRES());
      expect(Object.keys(await almacen()).sort()).toEqual(l.map(f=>f.id).sort());});
    real("lo que no es una imagen, y sin espacio, no dejan nada a medias; la hoja sigue abierta",async app=>{
      await conFotos(app,F.dueno,TRES());const antes=app.foto(),igual=async()=>{expect(app.foto()).toEqual(antes);
        expect(Object.keys(await almacen()).sort()).toEqual(["dos","tres","uno"]);expect(hoja(app)).toBe(true);await cierra(app);};
      await anade(app,"Perfil",new TextEncoder().encode("hola"),{falla:true});await avisa(app,"Esa imagen no se pudo abrir");await igual();
      const suelta=lleno(app,{solo:["rp_fotos"]});
      try{await anade(app,"Perfil",await dibujo(200,300,7),{falla:true});await avisa(app,"No cupo en el teléfono: la foto no se guardó.");}finally{suelta();}
      await igual();
      /* el almacen se echa atras cuando el indice ya estaba escrito */
      const T=app.w.IDBDatabase.prototype,abre=T.transaction,G=app.w.Storage.prototype,pon=G.setItem;let tx=null;
      T.transaction=function(){return tx=abre.apply(this,arguments);};G.setItem=function(k){pon.apply(this,arguments);if(k==="rp_fotos")tx.abort();};
      try{await anade(app,"Perfil",await dibujo(200,300,7),{falla:true});await avisa(app,"Este navegador no pudo guardar la foto");}finally{T.transaction=abre;G.setItem=pon;}
      await igual();
      /* y se puede volver a intentar */
      await anade(app,"Perfil",await dibujo(200,300,7));expect(app.leer("rp_fotos")).toHaveLength(4);});
    real("cerrar la hoja mientras se guarda no saca de Progreso",async app=>{
      app.sembrar(F.dueno);await sinFotos();app.$('.nav .tab[data-v="home"]').click();
      const g=await dibujo(3000,2000,1);await anade(app,"Frente",g,{falla:true});await cierra(app);
      await avisa(app,"Foto guardada: frente");await app.espera(250);
      expect(app.activa()).toBe("progress");expect(app.texto("#progBody")).toContain("Frente1 foto");});
    real("el velo cierra «Añadir foto»; la de comparar no, que soltar la barra fuera cuenta como tocarlo",async app=>{
      await conFotos(app,F.dueno,TRES());progreso(app);
      for(const [abre,queda] of [["openFoto",false],["openFotos",true]]){app.w[abre]();app.ev("hojaT=-Infinity;sordoT=-Infinity");app.$("#planov").click();
        await app.espera(200);expect([abre,hoja(app)]).toEqual([abre,queda]);await cierra(app);}
      expect(app.activa()).toBe("progress");});
    real("comparar solo ofrece fechas de la misma pose, con la más antigua a la izquierda",async app=>{
      const l=[foto("f1",90,"frente"),foto("f2",50,"frente"),foto("f3",5,"frente"),foto("p1",40,"perfil"),foto("p2",20,"perfil"),foto("e1",7,"espalda")];
      await conFotos(app,F.dueno,l);progreso(app);btn(app,"Ver y comparar","#progBody").click();await llegan(app);
      expect(app.$$("#planBody [aria-pressed]").map(b=>[b.textContent,b.getAttribute("aria-pressed")])).toEqual([["Frente","true"],["Perfil","false"],["Espalda","false"]]);
      expect(ve(app)).toEqual(["f3","f1"]);expect(fechas(app)).toEqual([[dia(90),dia(50)],[dia(50),dia(5)]]);
      const pon=(i,id)=>{const s=app.$$("#planBody select")[i];s.value=id;s.dispatchEvent(new app.w.Event("change"));};
      pon(0,"f2");await llegan(app);expect(ve(app)).toEqual(["f3","f2"]);
      /* «Después» con una mas antigua que «Antes»: se colocan por fecha */
      pon(1,"f1");await llegan(app);expect(ve(app)).toEqual(["f2","f1"]);expect(elegidas(app)).toEqual([dia(90),dia(50)]);
      btn(app,"Perfil").click();await llegan(app);expect(ve(app)).toEqual(["p2","p1"]);expect(fechas(app)).toEqual([[dia(40)],[dia(20)]]);
      expect(app.$$("#fcmp img").map(x=>x.alt)).toEqual(["Perfil, "+dia(20),"Perfil, "+dia(40)]);
      /* de una pose con una sola, se ve y no hay con que comparar */
      btn(app,"Espalda").click();await llegan(app);expect(ve(app)).toEqual(["e1"]);
      expect([app.$$("#planBody select").length,app.$$("#planBody input").length]).toEqual([0,0]);await cierra(app);
      expect(app.activa()).toBe("progress");});
    real("deslizar descubre una u otra: con la barra, con el dedo sobre la foto y sin salirse",async app=>{
      await conFotos(app,F.dueno,TRES());progreso(app);app.w.openFotos();await llegan(app);
      const c=app.$("#fcmp"),r=c.getBoundingClientRect(),i=app.$("#fcmpR"),ant=app.$("#fcmp .fant");
      /* hasta donde llega la de antes, en % del ancho, medido en lo que se pinta */
      const corte=()=>{const m=/inset\(0(?:px|%)? (?:calc\()?([\d.-]+)(%|px)/.exec(app.w.getComputedStyle(ant).clipPath);return m?Math.round(100-(m[2]==="%"?+m[1]:100*m[1]/r.width)):null;};
      const dedo=(tipo,x,o)=>c.dispatchEvent(new app.w.PointerEvent(tipo,Object.assign({clientX:x,clientY:r.top+20,buttons:1,bubbles:true},o||{})));
      expect(corte()).toBe(50);
      i.value="80";i.dispatchEvent(new app.w.Event("input"));expect(corte()).toBe(80);
      dedo("pointerdown",r.left+r.width*.25);expect([corte(),i.value]).toEqual([25,"25"]);
      dedo("pointermove",r.left+r.width*.6);expect(corte()).toBe(60);
      dedo("pointermove",r.right+90);expect(corte()).toBe(100);
      dedo("pointermove",r.left+5,{buttons:0});expect(corte()).toBe(100);
      /* el dedo puede seguir desplazando la hoja hacia abajo */
      expect(app.w.getComputedStyle(c).touchAction).toBe("pan-y");await cierra(app);});
    real("quitar una foto pregunta, se lleva su imagen y, al quitar la última, Progreso vuelve al botón solo",async app=>{
      await conFotos(app,F.dueno,TRES());progreso(app);app.w.openFotos();await llegan(app);
      app.w.__respuestaConfirm=false;btn(app,"Quitar la del "+dia(60)).click();await app.espera(60);expect(app.leer("rp_fotos")).toHaveLength(3);
      app.w.__respuestaConfirm=true;const n=app.w.__dialogos.length;btn(app,"Quitar la del "+dia(60)).click();await avisa(app,"Foto quitada");
      expect(app.w.__dialogos[n].msg).toBe("¿Quitar la foto de frente del "+dia(60)+"? No se puede deshacer.");
      expect(app.leer("rp_fotos").map(f=>f.id)).toEqual(["dos","tres"]);expect(Object.keys(await almacen()).sort()).toEqual(["dos","tres"]);
      sinAviso(app);await llegan(app);expect(ve(app)).toEqual(["dos"]);btn(app,"Quitar la del").click();await avisa(app,"Foto quitada");
      sinAviso(app);await llegan(app);expect(ve(app)).toEqual(["tres"]);btn(app,"Quitar la del").click();await avisa(app,"Foto quitada");
      await app.hasta(()=>!hoja(app),5000,"que se cierre la hoja");
      expect([app.activa(),app.leer("rp_fotos"),Object.keys(await almacen()).length]).toEqual(["progress",[],0]);
      expect(app.$$("#progBody .fotosola button")).toHaveLength(1);});
    real("al cambiar de pose o de fecha y al quitar una, el foco se queda en la hoja (HU-59)",async app=>{
      await conFotos(app,F.dueno,TRES().concat(foto("p1",20,"perfil"),foto("f9",9,"frente")));progreso(app);app.w.openFotos();await llegan(app);
      const f=()=>app.doc.activeElement,toca=b=>{b.focus({preventScroll:true});b.click();},pose=n=>btn(app,n);
      toca(pose("Perfil"));await app.espera(30);expect(f()===pose("Perfil")).toBe(true);toca(pose("Frente"));await app.espera(30);expect(f()===pose("Frente")).toBe(true);
      const s=app.$$("#planBody select")[1];s.focus();s.selectedIndex=(s.selectedIndex+1)%s.options.length;s.dispatchEvent(new app.w.Event("change",{bubbles:true}));await app.espera(30);
      expect(f()===app.$$("#planBody select")[1]).toBe(true);
      app.w.__respuestaConfirm=true;sinAviso(app);toca(btn(app,"Quitar la del"));await avisa(app,"Foto quitada");await app.espera(30);
      expect([app.$("#planBody").contains(f()),f().tagName]).toEqual([true,"BUTTON"]);await cierra(app);});
    real("una foto sin su imagen, o un índice con cosas raras, no rompen la pantalla",async app=>{
      const malo='"><img src=x onerror=window.__colado=1>';
      await conFotos(app,F.dueno,TRES());
      app.sembrar(Object.assign(F.dueno(),{rp_fotos:[null,5,"x",[],{id:malo,date:F.fecha(1),pose:"frente"},{id:"a",date:[F.fecha(1)],pose:"frente"},{id:"b",date:F.fecha(1),pose:malo},{id:"c",date:malo,pose:"perfil"}].concat(foto("perdida",30,"perfil"),TRES())}));
      progreso(app);expect(app.texto("#progBody")).toContain("Frente2 fotosúltima, el "+dia(4)+"Perfil2 fotos");
      app.w.openFotos();app.w.fotosPose("perfil");await app.hasta(()=>app.$("#planBody .copiamenos"),9000,"el aviso de la que falta");
      expect(app.texto("#planBody")).toContain("No se encuentra la imagen: Perfil, "+dia(30));
      expect([app.$$('img[src="x"]').length,app.w.__colado]).toEqual([0,undefined]);await cierra(app);
      for(const v of ["{}","null","5",'"x"',"{roto"]){localStorage.setItem("rp_fotos",v);
        ["progress","settings","home"].forEach(q=>{app.$('.nav .tab[data-v="'+q+'"]').click();if(q==="progress")app.progresoEntero();expect(app.activa()).toBe(q);});}});
    real("a 320 px y con la letra al 200 % caben el bloque y las dos hojas, y cada control mide 44 px",async app=>{
      await conFotos(app,F.madre,[foto("a1",90,"frente"),foto("a2",5,"frente"),foto("b1",5,"perfil"),foto("c1",5,"espalda")]);
      const sale=(caja,raiz)=>Array.from(raiz.querySelectorAll("*")).filter(e=>!e.closest("svg")&&e.getClientRects().length).filter(e=>{
        const r=e.getBoundingClientRect(),c=caja.getBoundingClientRect();return r.right>c.right+1||r.left<c.left-1;}).map(e=>e.tagName+"."+e.className+": "+e.textContent.slice(0,40));
      const alto=el=>{const r=el.getBoundingClientRect(),d=app.w.getComputedStyle(el,":after"),y=d.content!=="none"?parseFloat(d.height)||0:0;return Math.max(r.height,y);};
      app.frame.style.width="320px";app.doc.documentElement.style.fontSize="200%";
      try{progreso(app);await app.espera(60);const bl=btn(app,"Ver y comparar","#progBody").closest(".chartcard");expect(sale(bl,bl)).toEqual([]);
        const mira=q=>{const caja=app.$("#planov .ovcard");expect([q,sale(caja,app.$("#planBody"))]).toEqual([q,[]]);expect(caja.scrollWidth).toBeLessThan(caja.clientWidth+1);
          app.$$("#planBody button,#planBody select,#fcmpR").forEach(x=>expect([q,x.textContent.trim().slice(0,30),alto(x)>=43.5]).toEqual([q,x.textContent.trim().slice(0,30),true]));};
        app.w.openFotos();await llegan(app);mira("comparar");await cierra(app);
        app.w.openFoto();mira("añadir");await cierra(app);
      }finally{app.frame.style.width="400px";app.doc.documentElement.style.fontSize="";}});
    real("el asistente no sabe que hay fotos: la petición es la misma con ellas y sin ellas",async app=>{
      const pide=async(l)=>{await conFotos(app,F.dueno,l);localStorage.setItem("ia_clave","prueba-0000-no-es-una-clave-abcd");
        localStorage.setItem("ia_ajustes",JSON.stringify({consentimiento:{v:app.ev("IA_CONSENT"),fecha:"2026-12-01"}}));let b=null;
        const crea=async x=>{b=JSON.stringify(x);return {content:[{type:"text",text:'{"series":[],"no_entendi":""}'}],stop_reason:"end_turn",usage:{input_tokens:1,output_tokens:1}};};
        class A extends Error{}const E={};["APIError","AuthenticationError","PermissionDeniedError","PaymentRequiredError","RateLimitError","InternalServerError","APIConnectionError","APIConnectionTimeoutError","BadRequestError","NotFoundError","APIUserAbortError"].forEach(n=>{E[n]=class extends A{};});
        app.w.__iaFalsa={Anthropic:E,cliente:{messages:{create:crea},beta:{messages:{create:crea}}}};
        app.w.openRoutine("gym_empuje");app.w.iaDictarAbrir();const c=app.$("#iaTexto");c.value="tres de diez";c.dispatchEvent(new app.w.Event("input"));app.w.iaEnviar();
        await app.hasta(()=>b,9000,"la petición");await app.hasta(()=>!app.ev("iaD")||app.ev("iaD.fase")!=="pensando",9000,"la respuesta");
        app.w.iaCerrar();await app.hasta(()=>!app.$("#iaov").classList.contains("show"),5000,"que se cierre");delete app.w.__iaFalsa;return b;};
      const con=await pide(TRES()),sin=await pide([]);
      expect(con).toBe(sin);expect(con).not.toMatch(/fotos?\b/i);});
  });
})();
