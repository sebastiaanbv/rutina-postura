/* Agregar un ejercicio en dos toques (HU-88): la biblioteca en la hoja de agregar, la
   ficha de uno que aun no esta en la app y el formulario corto, que elige su dibujo. */
(function(){
  const F=Fixtures,K="gym_empuje";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const oye=app=>app.ev("sordoT=hojaT=-Infinity");
  const visible=(app,id)=>app.$("#"+id).classList.contains("show");
  const seCierra=(app,id)=>app.hasta(()=>!visible(app,id),3000,"cerrar "+id);
  const limpio=(app,D)=>{["planov","swapov"].forEach(i=>app.$("#"+i).classList.remove("show","sale"));app.sembrar(D);app.reiniciarMemoria();app.w.mergeCustom();oye(app);};
  const abre=async(app,k)=>{app.w.openRoutine(k||K);oye(app);app.w.openAddEx(k||K);oye(app);await app.w.bibCarga();await null;};
  const busca=(app,t)=>{app.$("#addq").value=t;app.$("#addq").dispatchEvent(new app.w.Event("input",{bubbles:true}));};
  /* las de la biblioteca: sin buscar, en su sitio; buscando, en la lista de todos (HU-99) */
  const filasBib=app=>app.$$("#addList .planopt,#addBib .planopt").filter(f=>f.querySelector("[data-bib]"));
  const bib=app=>filasBib(app).map(f=>f.querySelector(".chip").dataset.bib);
  const fila=(app,s)=>filasBib(app).find(f=>f.querySelector(".chip").dataset.bib===s);
  /* las filas de la hoja, en orden: el id de la app, o la clave de la biblioteca */
  const salen=app=>app.$$("#addList .planopt,#addBib .planopt").map(f=>f.dataset.ya||f.querySelector(".chip").dataset.ex||f.querySelector(".chip").dataset.bib);
  const lista=(app,k)=>app.w.puestosFijos(k||K).map(x=>x.id);
  const escribe=(app,id,v)=>{const e=app.$("#"+id);e.value=v;e.dispatchEvent(new app.w.Event("input",{bubbles:true}));};
  const v=(app,id)=>app.$("#"+id).value;
  const form=async(app,k)=>{await abre(app,k);app.w.openCustomForm(k||K);oye(app);await app.w.bibCarga();await null;};
  const masa=o=>Object.assign({rp_prefs:{goal:"masa"}},o);

  escenario("Agregar · la biblioteca en la hoja (HU-88)",F.vacio,()=>{
    test("sin buscar no se vuelca: dice cuántos hay más y los enseña al pedirlo, con el foco en el primero nuevo",async app=>{
      limpio(app,masa());await abre(app);const n=app.w.BIB.filter(b=>!b.yaEs).length;
      expect(bib(app)).toEqual([]);const b=app.$("#addBib .vertodas");expect(txt(b)).toBe("Ver "+n+" ejercicios más");
      b.click();expect(bib(app)).toHaveLength(n);expect(app.doc.activeElement===app.$("#addBib .planopt")).toBe(true);
      /* al escribir vuelve a ser corta, y pedir el resto lleva al primero nuevo */
      busca(app,"pierna");const l=salen(app),v=app.$("#addList .vertodas"),t=txt(v);expect(l).toHaveLength(30);expect(bib(app).length).toBeGreaterThan(3);expect(t).toMatch(/^Ver los \d+$/);
      v.click();const m=salen(app);expect(m).toHaveLength(+t.slice(8));expect(m.slice(0,30)).toEqual(l);expect(app.doc.activeElement===app.$$("#addList .planopt")[30]).toBe(true);});

    test("busca por nombre, músculo y aparato; lo que la app ya trae sale una vez, arriba",async app=>{
      limpio(app,masa());await abre(app);busca(app,"press landmine");expect(bib(app)[0]).toBe("landmine-press");
      busca(app,"hack");expect(app.texto("#addList")).toContain(app.ev("EX.hack_squat.name"));
      expect(bib(app).filter(s=>app.w.BIB.find(b=>b.s===s).yaEs)).toEqual([]);
      busca(app,"remo");app.$('#addEq [data-q="banda"]').click();expect(bib(app).length).toBeGreaterThan(0);
      expect(bib(app).every(s=>app.w.BIB.find(b=>b.s===s).eq==="banda")).toBe(true);
      app.$('#addEq [data-q="banda"]').click();busca(app,"zzzz");expect(app.texto("#addList")).toBe("Nada con «zzzz». Créalo con el botón de arriba.");expect(app.texto("#addBib")).toBe("");});

    test("buscando, los resultados van primero y crear uno propio, al final; sin ninguno, vuelve arriba",async app=>{
      limpio(app,masa());await abre(app);const arriba=()=>app.$("#addNueva").getClientRects().length>0,fin=()=>app.$("#addFin button");
      expect([arriba(),!!fin()]).toEqual([true,false]);busca(app,"remo");expect([arriba(),!!fin()]).toEqual([false,true]);
      busca(app,"zzzz");expect([arriba(),!!fin()]).toEqual([true,false]);busca(app,"pendlay");fin().click();expect(app.texto("#swapTitle")).toBe("Nuevo ejercicio");expect(v(app,"cx_name")).toBe("pendlay");});

    /* a quien le toca el destello, y los fotogramas que tarda en llegar, con el reloj de verdad */
    const cuadros=app=>Pruebas.tiempoReal(async()=>{for(let i=0;i<4;i++)await new Promise(ok=>app.w.requestAnimationFrame(ok));});
    const destellos=(app,v)=>{const l=[];new app.w.MutationObserver(m=>m.forEach(x=>{if(x.target.classList.contains("justdone"))l.push(x.target.dataset.ex);})).observe(app.$("#"+v),{subtree:true,attributes:true,attributeFilter:["class"]});return l;};
    /* buscar «jalón al pecho» en Tirón enseñaba solo los parecidos y ofrecia crear otro igual */
    test.pintado("lo que ya está en la rutina se dice arriba y lleva hasta él, sin invitar a crear un repetido",async app=>{
      const T="gym_tiron",J="jalon_pecho",filas=()=>app.$$("#addList [data-ya]"),crea=()=>[app.$("#addNueva").getClientRects().length>0,!!app.$("#addFin button")];
      limpio(app,masa());const antes=app.foto();await abre(app,T);expect(filas()).toHaveLength(0);
      for(const t of ["jalón al pecho","Jalon pecho"]){busca(app,t);expect([t,filas().map(x=>x.dataset.ya),crea()]).toEqual([t,[J],[false,false]]);}
      expect(txt(filas()[0])).toContain("Ya está en esta rutina");expect(app.$("#addList .planopt")===filas()[0]).toBe(true);expect(bib(app).length).toBeGreaterThan(0);
      /* una palabra suelta puede ser otro: se dice igual, y crear uno queda al final */
      busca(app,"remo");expect([filas().length>0,crea()]).toEqual([true,[false,true]]);
      /* lo que no esta, como siempre */
      busca(app,"press landmine");expect([filas().length,crea()]).toEqual([0,[false,true]]);busca(app,"zzzz");expect([filas().length,crea()]).toEqual([0,[true,false]]);
      /* un toque cierra la hoja y baja hasta su fila, sin escribir nada; tambien desde el editor */
      const v=()=>app.activa(),llega=async()=>{const l=destellos(app,v());busca(app,"jalón al pecho");filas()[0].click();await seCierra(app,"swapov");const f=()=>app.$("#"+v()+' .ex[data-ex="'+J+'"]');
        await cuadros(app);const q=f().getBoundingClientRect(),c=v()==="routine"?app.$("#routCta").getBoundingClientRect().top:app.w.innerHeight;
        expect([v(),q.top>=0&&q.bottom<=c+1,[...new Set(l)]]).toEqual([v(),true,Pruebas.reducido?[]:[J]]);};
      await llega();expect(v()).toBe("routine");app.w.openEditor(T);oye(app);app.w.openAddEx(T);oye(app);await llega();expect(v()).toBe("editor");expect(app.foto()).toEqual(antes);});

    test("con un aparato elegido, lo que ya está y no es de ese aparato no sale: se dice dónde está, sin invitar a repetirlo",async app=>{
      const ya=()=>app.$$("#addList [data-ya]").map(x=>x.dataset.ya),chip=t=>app.$$("#addEq button").find(b=>txt(b)===t).click(),crea=()=>[app.$("#addNueva").getClientRects().length>0,!!app.$("#addFin button")];
      limpio(app,masa());await abre(app,"gym_tiron");busca(app,"jalón al pecho");expect(ya()).toEqual(["jalon_pecho"]);
      chip("Banda elástica");expect([ya(),crea()]).toEqual([[],[false,false]]);expect(app.texto("#addList")).toContain("Hay 4 más con otro aparato: quita el filtro «Banda elástica» para verlos.");
      /* tambien cuando con ese aparato no queda nada que enseñar */
      chip("Pared");expect([ya(),bib(app),crea()]).toEqual([[],[],[false,false]]);expect(app.texto("#addList")).toContain("Hay 5 más con otro aparato");
      chip("Máquina");expect(ya()).toEqual(["jalon_pecho"]);chip("Máquina");expect(ya()).toEqual(["jalon_pecho"]);app.reiniciarMemoria();});

    test("si hoy quedó fuera, lo dice y no lleva a una fila que no está",async app=>{
      limpio(app,Object.assign(masa(),{rp_session:{v:1,key:K,date:F.fecha(0),startedAt:Date.now(),lastAt:Date.now(),log:{},recorte:{min:30,quitar:["elevaciones_laterales"],series:{}}}}));await abre(app);
      expect(!!app.$('#routine .ex[data-ex="elevaciones_laterales"]')).toBe(false);busca(app,"elevaciones laterales");const f=app.$('#addList [data-ya="elevaciones_laterales"]');
      expect(txt(f)).toContain("Ya está en esta rutina; hoy queda fuera");f.click();await app.espera(60);expect(visible(app,"swapov")).toBe(true);expect(!!app.$("#addFin button")).toBe(false);app.reiniciarMemoria();});

    test("si solo está en la biblioteca, no invita a crearlo",async app=>{
      limpio(app,masa());await abre(app);busca(app,"pendlay");expect(salen(app)).toEqual(["pendlay-row"]);expect(app.texto("#addList")).not.toContain("Nada con");expect(app.$("#addNueva").getClientRects().length).toBe(0);});

    test("con el material de casa no ofrece lo que pide otro aparato ni otro material; con «Ver todos», sí",async app=>{
      const CASA=["mancuerna","banda","silla","wall"];limpio(app,{rp_prefs:{goal:"salud",equipo:CASA}});await abre(app,"salud_fuerza_a");
      app.$("#addBib .vertodas").click();const l=bib(app).map(s=>app.w.BIB.find(b=>b.s===s));expect(l.length).toBeGreaterThan(20);
      expect(l.filter(b=>b.mat||b.eq&&CASA.indexOf(b.eq)<0).map(b=>b.s)).toEqual([]);
      busca(app,"kettlebell");expect(bib(app)).toEqual([]);app.w.addVer("salud_fuerza_a",false);expect(bib(app).length).toBeGreaterThan(0);});

    test("un toque lo crea entero y lo pone en su sitio, no al final; y se deshace del todo",async app=>{
      limpio(app,masa());const antes=app.foto(),l0=lista(app);await abre(app);busca(app,"press declinado con barra");
      const s="decline-bench-press",b=app.w.BIB.find(x=>x.s===s);fila(app,s).click();await seCierra(app,"swapov");await app.espera(30);
      const C=app.leer("rp_custom"),ids=Object.keys(C);expect(ids).toHaveLength(1);const id=ids[0],c=C[id];
      expect([c.name,c.fig,c.pat,c.zona,c.eq,c.sets,c.reps,c.rest,c.steps]).toEqual([b.n,s,b.pat,b.p[0],b.eq,b.sets,b.reps,b.rest,b.pasos]);
      const l=lista(app),i=l.indexOf(id);expect(l.filter(x=>x!==id)).toEqual(l0);expect(i).toBeGreaterThan(-1);expect(i<l.length-1).toBe(true);
      expect(txt(app.$("#routine .exsitio p")).length).toBeGreaterThan(10);
      expect(txt(app.$("#toast"))).toContain("agregado");oye(app);app.$("#toast .tact").click();await app.espera(30);
      expect(lista(app)).toEqual(l0);expect(app.leer("rp_custom")||{}).toEqual(antes.rp_custom?JSON.parse(antes.rp_custom):{});});

    test("dominadas y fondos con peso cuentan también el cuerpo; un press, no",async app=>{
      limpio(app,masa());await app.w.bibCarga();const crea=f=>{const id=app.w.creaEjercicio({fig:f,de:"gym_tiron"});return app.w.loadCustom()[id];};
      expect(["weighted-pull-up","weighted-dip","weighted-chin-up"].map(f=>{const c=crea(f);return [c.load,c.bw];})).toEqual([[true,true],[true,true],[true,true]]);
      expect("bw" in crea("landmine-press")).toBe(false);app.reiniciarMemoria();});
    test("deshacer uno al que ya le registraste una serie lo saca de la rutina, pero la serie conserva su nombre",async app=>{
      limpio(app,masa());const l0=lista(app);await abre(app);busca(app,"pendlay");app.w.addBibTo(K,bib(app)[0]);await seCierra(app,"swapov");await app.espera(30);
      const id=Object.keys(app.leer("rp_custom"))[0],n=app.ev("EX")[id].name,s=app.w.ensureSess(K,"guided");s.log[id]=[{w:40,reps:10,t:Date.now()}];app.w.jset("rp_session",s);app.ev("sessionLog=loadSess().log");
      app.w.deshaceLista();await app.espera(30);expect(lista(app)).toEqual(l0);expect(app.leer("rp_session").log[id]).toHaveLength(1);
      expect([app.leer("rp_custom")[id].del,app.ev("EX")[id].name]).toEqual([true,n]);app.reiniciarMemoria();});
    test("deshacer solo quita lo agregado: las series que cambiaste después en otro se quedan",async app=>{
      limpio(app,masa());await abre(app);busca(app,"pendlay");app.w.addBibTo(K,bib(app)[0]);await seCierra(app,"swapov");await app.espera(30);
      const n=app.w.dose(K,"press_banca_db",true).sets+1;app.w.jset("rp_doses",Object.assign({},app.leer("rp_doses"),{[K]:Object.assign({},(app.leer("rp_doses")||{})[K],{press_banca_db:{sets:n}})}));
      app.w.deshaceLista();await app.espera(30);expect(app.leer("rp_custom")||{}).toEqual({});expect(app.w.dose(K,"press_banca_db",true).sets).toBe(n);app.reiniciarMemoria();});
    test("el segundo toque de uno doble no lo crea dos veces",async app=>{
      limpio(app,masa());await abre(app);busca(app,"pendlay");const f=filasBib(app)[0];f.click();f.click();await seCierra(app,"swapov");await app.espera(60);
      expect(Object.keys(app.leer("rp_custom"))).toHaveLength(1);expect(app.$("#routine").classList.contains("active")).toBe(true);});

    test("el que ya creaste sale arriba, y no otra vez en la biblioteca",async app=>{
      limpio(app,masa());await abre(app);busca(app,"pendlay");const s=bib(app)[0];app.w.addBibTo(K,s);await seCierra(app,"swapov");await app.espera(30);
      await abre(app,"gym_tiron");busca(app,"pendlay");expect(bib(app)).toEqual([]);const f=app.$$("#addList .planopt");expect(f).toHaveLength(1);
      f[0].click();await seCierra(app,"swapov");await app.espera(30);expect(Object.keys(app.leer("rp_custom"))).toHaveLength(1);
      expect(lista(app,"gym_tiron")).toContain(Object.keys(app.leer("rp_custom"))[0]);});

    test("si no cupo, lo dice y no queda creado a medias",async app=>{
      limpio(app,masa());const antes=app.foto();await abre(app);busca(app,"pendlay");const P=app.w.Storage.prototype,o=P.setItem;
      P.setItem=function(k,x){if(k==="rp_rutinas")throw new app.w.DOMException("sin espacio","QuotaExceededError");return o.call(this,k,x);};
      try{filasBib(app)[0].click();await seCierra(app,"swapov");await app.espera(30);}finally{P.setItem=o;}
      expect(txt(app.$("#toast"))).toContain("No cupo");expect(app.foto()).toEqual(antes);});

    test("si la biblioteca no llega, la hoja sigue como siempre",async app=>{
      limpio(app,masa());const B=app.w.BIB;app.w.BIB=undefined;
      try{app.w.openRoutine(K);app.w.openAddEx(K);expect(app.$$("#addList .planopt").length).toBeGreaterThan(30);expect(app.texto("#addBib")).toBe("");
        busca(app,"zzzz");expect(app.texto("#addList")).toContain("Nada con «zzzz»");}finally{app.w.BIB=B;}});

    test("«Ver» enseña dibujo, músculo y pasos sin crear nada; y desde ahí se agrega igual",async app=>{
      limpio(app,masa());const antes=app.foto();await abre(app);busca(app,"landmine");const s="landmine-press",b=app.w.BIB.find(x=>x.s===s);
      await app.w.figuraLista(s);fila(app,s).querySelector(".chip").click();oye(app);expect(app.texto("#planTitle")).toBe(b.n);
      const P=app.$("#planBody");expect(!!P.querySelector(".gdiag .gfig .figmov")).toBe(true);expect(!!P.querySelector(".gdiag .gmap svg")).toBe(true);
      expect(Array.from(P.querySelectorAll(".glist li")).map(txt)).toEqual(b.pasos);expect(txt(P)).not.toMatch(/undefined|NaN|null/);expect(app.foto()).toEqual(antes);
      Array.from(P.querySelectorAll(".btn")).pop().click();await seCierra(app,"planov");await seCierra(app,"swapov");await app.espera(30);
      expect(Object.values(app.leer("rp_custom")).map(c=>c.fig)).toEqual([s]);});

    test("la ficha de las 237 se pinta entera, con su dibujo o su mapa",async app=>{
      const mal=[];await app.w.bibCarga();app.w.BIB.filter(b=>!b.yaEs).forEach(b=>{const h=app.w.fichaBib(K,b);
        if(/undefined|NaN|null/.test(h)||!/class="gz1">[^<]/.test(h)||(h.match(/<li>/g)||[]).length!==b.pasos.length)mal.push(b.s);});expect(mal).toEqual([]);});
  });

  escenario("Agregar · el formulario corto (HU-88)",F.vacio,()=>{
    test("trae el nombre que se buscaba, encuentra su dibujo y rellena lo demás",async app=>{
      limpio(app,masa());await abre(app);busca(app,"press con landmine");app.w.openCustomForm(K);await app.w.bibCarga();await null;
      const b=app.w.BIB.find(x=>x.s==="landmine-press");expect(v(app,"cx_name")).toBe("press con landmine");
      expect(["cx_type","cx_sets","cx_amt","cx_rest","cx_zona","cx_eq","cx_steps"].map(i=>v(app,i))).toEqual([b.t,String(b.sets),String(b.reps),String(b.rest),b.p[0],b.eq,b.pasos.join("\n")]);
      expect(app.texto("#cx_fig")).toContain(b.n);expect(app.$("#cx_mas").open).toBe(false);
      app.w.saveCustom(K);await seCierra(app,"swapov");await app.espera(30);const c=Object.values(app.leer("rp_custom"))[0];
      expect([c.name,c.fig,c.pat,c.zona]).toEqual(["press con landmine",b.s,b.pat,b.p[0]]);});

    test("lo que la persona ya tocó no se le cambia, y lo demás sigue al nombre",async app=>{
      limpio(app,masa());await form(app);escribe(app,"cx_name","Press con landmine");escribe(app,"cx_sets","5");escribe(app,"cx_zona","pecho");
      escribe(app,"cx_name","Press declinado con barra");expect(v(app,"cx_sets")).toBe("5");expect(v(app,"cx_zona")).toBe("pecho");
      expect(v(app,"cx_rest")).toBe(String(app.w.BIB.find(x=>x.s==="decline-bench-press").rest));
      /* un nombre que no es de ninguno: sin dibujo y como al abrir */
      escribe(app,"cx_name","Invento de la casa");expect(app.texto("#cx_fig")).toContain("Sin animación");
      expect([v(app,"cx_sets"),v(app,"cx_amt"),v(app,"cx_rest"),v(app,"cx_steps"),v(app,"cx_eq")]).toEqual(["5","10","60","",""]);});

    test("elegir la animación a mano: no la cambia el nombre, y «Quitar» la quita",async app=>{
      limpio(app,masa());await form(app);escribe(app,"cx_name","Curl martillo raro");app.$("#cx_fig .minibtn").click();oye(app);expect(app.texto("#planTitle")).toBe("Elige la animación");
      /* sin ninguna que lo tenga todo, las que se parecen */
      expect(app.texto("#figList")).toContain("Estas se parecen");expect(txt(app.$("#figList .planopt")).toLowerCase()).toContain("martillo");
      const f=app.$("#figList .planopt"),s=f.dataset.fig;f.click();await seCierra(app,"planov");expect(visible(app,"swapov")).toBe(true);
      const nom=app.w.BIB.find(b=>b.s===s).n;expect(app.texto("#cx_fig")).toContain(nom);expect(v(app,"cx_name")).toBe("Curl martillo raro");
      escribe(app,"cx_name","Press declinado con barra");expect(app.texto("#cx_fig")).toContain(nom);oye(app);
      app.$$("#cx_fig .minibtn")[1].click();expect(app.texto("#cx_fig")).toContain("Sin animación");
      app.w.saveCustom(K);await seCierra(app,"swapov");await app.espera(30);expect("fig" in Object.values(app.leer("rp_custom"))[0]).toBe(false);});

    test("salir de la lista de animaciones sin elegir deja el formulario como estaba",async app=>{
      limpio(app,masa());await form(app);escribe(app,"cx_name","Press con landmine");escribe(app,"cx_amt","7");const antes=app.texto("#cx_fig");
      app.$("#cx_fig .minibtn").click();oye(app);app.w.closePlan();await seCierra(app,"planov");expect(app.texto("#cx_fig")).toBe(antes);expect(v(app,"cx_amt")).toBe("7");
      expect(app.$("#swapov").inert).toBe(false);});

    test("ponerle animación a uno que ya tenías no le toca sus series ni sus pasos",async app=>{
      limpio(app,masa({rp_custom:{u_x:{name:"Mío",type:"reps",sets:6,reps:7,rest:33,load:true,zona:"espalda",eq:"barra",steps:["Uno"]}},rp_extras:{[K]:["u_x"]}}));
      app.w.openRoutine(K);app.w.openEditCustom(K,"u_x");oye(app);await app.w.bibCarga();await null;expect(app.texto("#cx_fig")).toContain("Sin animación");
      app.w.abreFigs(app.$("#cx_fig .minibtn"));oye(app);escribe(app,"figq","remo pendlay");const s=app.$("#figList .planopt").dataset.fig;app.$("#figList .planopt").click();await seCierra(app,"planov");
      app.w.saveCustom(K,"u_x");await seCierra(app,"swapov");await app.espera(30);const c=app.leer("rp_custom").u_x;
      /* «Mío» no es ese remo: se guarda como la de otro, con su nombre (HU-124) */
      expect([c.name,c.sets,c.reps,c.rest,c.steps,c.par,"fig" in c]).toEqual(["Mío",6,7,33,["Uno"],{s:s,n:app.w.BIB.find(b=>b.s===s).n},false]);});

    test("un error en lo plegado lo abre y lleva hasta él",async app=>{
      limpio(app,masa());await form(app);escribe(app,"cx_name","Uno mío");app.$("#cx_video").value="hola";app.w.saveCustom(K);
      expect(app.$("#cx_mas").open).toBe(true);expect(app.doc.activeElement.id).toBe("cx_video");expect(visible(app,"swapov")).toBe(true);});
  });

  /* «remo mancuerna» y «caminar» daban «Nada con…», y desde ahi se creaba otra vez el que ya estaba */
  escenario("Agregar · encontrarlo aunque se escriba distinto (HU-99)",F.vacio,()=>{
    /* lo que se escribe en Colombia, en el gimnasio y en casa, y el que tiene que salir el primero.
       Con dos, los dos primeros, en cualquier orden */
    const REAL={"remo mancuerna":"remo_db","remo con mancuerna a una mano":"remo_db","hacer remo con la mancuerna":"remo_db","remo mancuena":"remo_db","caminar":"caminadora","trotadora":"caminadora","trotar":"running",
      "caminar con mancuernas":"caminata_granjero","subir escaleras":"stair-climber","bicicleta":"cycling","saltar lazo":"jump-rope","sentarse y pararse de la silla":"sentadilla_silla","levantarse de la silla":"sentadilla_silla",
      "sentadilla con silla":"sentadilla_silla","pararse en un pie":"equilibrio_unipodal","subir talones":"elevacion_talones_pie","marchar en el puesto":"marcha_sitio","respirar":"respiracion_diafragmatica","mover el cuello":"movilidad_cervical",
      "estirar el pecho":"pec_puerta","sentadilla en la pared":"wall-sit","remo con caucho":"remo_banda","gato vaca":"gato_camello","prensa de pierna":"prensa_inclinada","zancada búlgara":"sentadilla_bulgara","desplante búlgaro":"sentadilla_bulgara","prensa":"prensa_inclinada","jaca":"hack_squat","sentadilla hack":"hack_squat",
      "extensión de pierna":"extension_cuadriceps","femoral acostado":"curl_femoral","abrir piernas":"abductores_maquina","maquina de abductores":"abductores_maquina","cerrar piernas":"aductores_maquina","pantorrilla":"elevacion_pantorrilla",
      "elevacion de gemelo en la prensa":"leg-press-calf-raise","bulgaras":"sentadilla_bulgara","desplantes":"zancadas_db","sentadilla con mancuerna":"dumbbell-squat","patada de gluteo":"cable-kickback","press banca":"bench-press",
      "pecho inclinado":["incline-bench-press","incline-dumbbell-press"],"máquina de pecho":"machine-chest-press","mariposa":"pec_deck","polea al pecho":"jalon_pecho","REMO EN POLEA":"remo_polea","remo sentado":["remo_maquina","remo_polea"],
      "dominadas asistidas":"assisted-pull-up","vuelos laterales":"elevaciones_laterales","press militar":["overhead-press","press_hombro_db"],"hombro con mancuernas":"press_hombro_db","tríceps en polea":"extension_triceps_polea",
      "triceps con lazo":"rope-tricep-pushdown","copa de triceps":"extension_triceps_db","rompecraneo":"press_frances","biceps martillo":"curl_martillo_cruzado","banco scott":"curl_predicador","lagartijas":"flexiones","plancha":"plank",
      "peso muerto con mancuernas":["dumbbell-deadlift","dumbbell-sumo-deadlift"],"papada":"mandibula_platisma",
      "empujar la pared":"flexiones_pared","caminar en el puesto":"marcha_sitio","pararse en puntas":"elevacion_talones_pie","abrir los brazos con banda":"banda_pull_apart","meter la barbilla":"chin_tuck","jalar la banda":"banded-lat-pulldown",
      "cinta":"caminadora","correr en la cinta":"running","puntillas":"elevacion_talones_pie","pararse de puntillas":"elevacion_talones_pie","agacharse":"sentadilla_aire","leg press":"prensa_inclinada"};
    test("sesenta búsquedas de verdad: cada una da primero el que se buscaba",async app=>{
      limpio(app,masa());await abre(app,"cuello_rostro");const mal=[];expect(Object.keys(REAL).length).toBeGreaterThan(60);
      for(const t in REAL){busca(app,t);const l=salen(app),x=[].concat(REAL[t]);if(l.slice(0,x.length).sort().join()!==x.slice().sort().join()||/¿Es este|Nada con/.test(app.texto("#addList")))mal.push([t,l.slice(0,3)]);}
      expect(mal).toEqual([]);});
    test("lo que más casa va delante, sea de la app o de la biblioteca, y a igual parecido lo de la app",async app=>{
      limpio(app,masa());await abre(app,"cuello_rostro");
      busca(app,"plancha");expect(salen(app).slice(0,2)).toEqual(["plank","side-plank"]);busca(app,"sentadilla");expect(salen(app).slice(0,2)).toEqual(["sentadilla_aire","squat"]);
      /* un musculo solo: los que lo trabajan de lleno, y los de estirar no van delante */
      busca(app,"pecho");const l=salen(app);expect(l.slice(0,3).sort()).toEqual(["flexiones","pec_deck","press_banca_db"]);
      /* «leg press» es la prensa, y no cuenta como «press»: antes salia sola en «press declinado maquina» */
      busca(app,"press declinado maquina");expect(app.texto("#addList")).toContain("¿Es este?");const pi=salen(app);expect(pi.length).toBeGreaterThan(2);expect(pi.slice(0,3)).not.toContain("prensa_inclinada");
      /* lo que se pega entero no cuelga el telefono */
      expect(app.$("#addq").maxLength).toBe(80);
      /* una palabra que existe no se corrige: «prensa» no es «press» */
      busca(app,"prensa horizontal");expect(app.texto("#addList")).toContain("¿Es este?");expect(salen(app)[0]).toBe("prensa_inclinada");});
    test("si ninguno lo tiene todo, enseña los más parecidos bajo «¿Es este?»; solo sin nada parecido dice «Nada con»",async app=>{
      limpio(app,masa());await abre(app);const tit=()=>app.$$("#addList h2").map(txt),crea=()=>[app.$("#addNueva").getClientRects().length>0,!!app.$("#addFin button")];
      for(const [t,x] of [["sentadilla agarrada de la silla","sentadilla_silla"],["curl nordico invertido raro","nordic-hamstring-curl"],["jalón tras nuca","jalon_pecho"]]){busca(app,t);const l=salen(app);
        expect([t,tit(),l.slice(0,2).includes(x),l.length<=6,crea()]).toEqual([t,["¿Es este?"],true,true,[false,true]]);}
      /* el aparato solo no dice que ejercicio es */
      for(const t of ["máquina nueva","zzzz"]){busca(app,t);expect([t,tit(),salen(app),crea()]).toEqual([t,[],[],[true,false]]);}
      expect(app.texto("#addList")).toBe("Nada con «zzzz». Créalo con el botón de arriba.");
      /* solo palabras vacias: lo que empieza asi */
      busca(app,"con");expect(salen(app)).toContain("curl_concentrado");});
    test("lo que ya está en la rutina se reconoce aunque se escriba distinto",async app=>{
      limpio(app,masa({rp_extras:{[K]:["remo_db"]}}));await abre(app);const ya=()=>app.$$("#addList [data-ya]").map(x=>x.dataset.ya);
      for(const [t,id] of [["caminar","caminadora"],["remo mancuerna","remo_db"],["remo con mancuerna a una mano","remo_db"],["hombro con mancuernas","press_hombro_db"]]){busca(app,t);expect([t,ya()[0],salen(app)[0]]).toEqual([t,id,id]);}});
    test("lo que solo está en la biblioteca y pide otro material dice dónde está, en vez de «Nada con»",async app=>{
      limpio(app,{rp_prefs:{goal:"salud",equipo:["mancuerna","banda","silla","wall"]}});await abre(app,"salud_fuerza_a");busca(app,"press landmine");
      expect([salen(app),app.texto("#addList")]).toEqual([[],"Hay uno más que pide otro material: búscalo en «Ver todos»."]);});
    test("uno que agregaste de la biblioteca se encuentra también por sus otros nombres",async app=>{
      limpio(app,masa());await abre(app);busca(app,"pendlay");app.w.addBibTo(K,"pendlay-row");await seCierra(app,"swapov");await app.espera(30);
      const id=Object.keys(app.leer("rp_custom"))[0];await abre(app,"gym_tiron");busca(app,"remo con barra desde el piso");expect(salen(app)[0]).toBe(id);app.reiniciarMemoria();});
    test("sin la biblioteca todavía, busca igual palabra por palabra en los de la app",async app=>{
      limpio(app,masa());await abre(app,"cuello_rostro");const B=app.w.BIB;app.w.BIB=undefined;
      try{busca(app,"remo mancuerna");expect(salen(app)).toEqual(["remo_db","remo_inclinado"]);busca(app,"Mancuerna, remo con");expect(salen(app)).toContain("remo_db");}finally{app.w.BIB=B;}});
    test("al crear uno propio que ya existe con otras palabras, ofrece primero ese, y tocarlo no crea nada",async app=>{
      limpio(app,masa());await form(app);const ya=()=>app.$$("#cx_ya .planopt").map(f=>f.dataset.ya||f.querySelector(".chip").dataset.ex);
      for(const [t,id] of [["Remo con mancuerna a una mano","remo_db"],["mancuerna remo","remo_db"],["Sentarse y pararse","sentadilla_silla"],["Prensa de pierna","prensa_inclinada"]]){escribe(app,"cx_name",t);expect([t,ya()]).toEqual([t,[id]]);}
      expect(app.texto("#cx_ya h2")).toBe("¿Es este?");
      /* uno que no es ninguno, que solo se parece o que puede ser cualquiera, no molesta */
      for(const t of ["Invento de la casa","Remo raro con mancuerna y giro","Pecho","Remo","Sentadilla"]){escribe(app,"cx_name",t);expect([t,app.texto("#cx_ya")]).toEqual([t,""]);}
      /* el que ya esta en esta rutina, y el que esta entre los que no se hacen */
      escribe(app,"cx_name","caminar");expect(app.texto("#cx_ya")).toContain("Ya está en esta rutina");
      app.w.jset("rp_excluidos",{hack_squat:{date:F.fecha(0),motivo:""}});escribe(app,"cx_name","jaca");expect(app.texto("#cx_ya")).toBe(app.ev("EX").hack_squat.name+" está en «Ejercicios que no haces», en Ajustes.");expect(ya()).toEqual([]);
      escribe(app,"cx_name","remo mancuerna");app.$("#cx_ya .planopt").click();await seCierra(app,"swapov");await app.espera(30);
      expect(lista(app)).toContain("remo_db");expect(app.leer("rp_custom")||{}).toEqual({});app.reiniciarMemoria();});
    test("editando uno tuyo no pregunta si es otro",async app=>{
      limpio(app,masa({rp_custom:{u_x:{name:"Remo mancuerna",type:"reps",sets:3,reps:10,rest:60,load:true,zona:"espalda",eq:"mancuerna"}},rp_extras:{[K]:["u_x"]}}));
      app.w.openRoutine(K);app.w.openEditCustom(K,"u_x");oye(app);await app.w.bibCarga();await null;expect(app.texto("#cx_ya")).toBe("");
      /* ni al escribirle el nombre, que tampoco le cambia nada de lo suyo ni le pregunta el musculo */
      const campos=()=>["cx_type","cx_sets","cx_amt","cx_rest","cx_zona","cx_eq","cx_steps"].map(i=>v(app,i)),antes=campos();
      for(const t of ["Remo con mancuerna a una mano","caminar","Curl en máquina","Ejercicio del profe"]){escribe(app,"cx_name",t);await app.espera(1000);
        expect([t,app.texto("#cx_ya"),app.texto("#cx_voz"),app.texto("#cx_pide"),campos(),app.texto("#cx_fig")]).toEqual([t,"","","",antes,"Sin animación: se verá el mapa de músculos Elegir animaciónPoner un video"]);}
      await abre(app,"gym_tiron");busca(app,"remo mancuerna");expect(salen(app).slice(0,2).sort()).toEqual(["remo_db","u_x"]);app.reiniciarMemoria();});
    /* los que se crearon antes de que el nombre dijera el musculo no suman a la semana, y nada lo decia */
    test("al editar uno tuyo sin músculo ofrece el que dice su nombre: con un toque, y sin tocar lo demás",async app=>{
      const abre1=async c=>{limpio(app,masa({rp_custom:{u_x:Object.assign({name:"Curl en máquina",type:"reps",sets:4,reps:9,rest:75,load:true},c)},rp_extras:{[K]:["u_x"]}}));
        app.w.openRoutine(K);app.w.openEditCustom(K,"u_x");oye(app);await app.w.bibCarga();await null;};
      await abre1();expect(app.texto("#cx_pide")).toBe("Sin músculo no suma a tu semanaPor su nombre: Bíceps · Máquina. Ponerlo");
      app.$("#cx_pide button").click();expect([v(app,"cx_zona"),v(app,"cx_eq"),v(app,"cx_sets"),v(app,"cx_amt"),v(app,"cx_rest"),app.texto("#cx_pide")]).toEqual(["biceps","maquina","4","9","75",""]);
      /* nada se guarda hasta «Guardar cambios» */
      expect(app.leer("rp_custom").u_x.zona).toBe(undefined);app.w.saveCustom(K,"u_x");const c=app.leer("rp_custom").u_x;expect([c.zona,c.eq,c.sets,c.reps,c.rest]).toEqual(["biceps","maquina",4,9,75]);
      /* el aparato que ya tenia se respeta */
      await abre1({name:"Curl de bíceps",eq:"polea"});app.$("#cx_pide button").click();expect([v(app,"cx_zona"),v(app,"cx_eq")]).toEqual(["biceps","polea"]);
      /* si el nombre no lo aclara, o ya lo tiene, no dice nada; y elegirlo a mano lo quita */
      for(const c of [{name:"Ejercicio del profe"},{name:"Press hammer"},{zona:"espalda"}]){await abre1(c);expect([c,app.texto("#cx_pide")]).toEqual([c,""]);}
      await abre1();app.$("#cx_zona").value="espalda";app.$("#cx_zona").dispatchEvent(new app.w.Event("change",{bubbles:true}));expect(app.texto("#cx_pide")).toBe("");app.reiniciarMemoria();});
    test("en «Alternativas» también busca palabra por palabra",async app=>{
      const H="press_hombro_db";limpio(app,masa());await app.w.bibCarga();app.w.openRoutine(K);app.w.openEditor(K,H);app.w.openAlt(H);oye(app);
      const l=t=>{app.$("#altq").value=t;app.w.pintaAlt();return app.$$("#altList .planopt").map(f=>f.dataset.ex||f.dataset.bib);};
      expect(l("sentadilla mancuerna")[0]).toBe("sentadilla_goblet");expect(l("press militar maquina")[0]).toBe("machine-shoulder-press");
      expect(l("curl nordico invertido raro")[0]).toBe("curl_concentrado");expect(app.texto("#altList h2")).toBe("¿Es este?");l("zzzz");expect(app.texto("#altList")).toContain("Nada con «zzzz»");});
    test("a 320 px, con la letra al 200 %, ni los parecidos ni la pregunta del formulario se salen",async app=>{
      limpio(app,masa());const fr=app.frame,an=fr.style.width,raiz=app.doc.documentElement,mal=[];
      const mira=(z,q)=>app.$$("#swapBody *").forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>321||b.left<-1)&&!e.closest(".filtros")&&!e.closest("svg"))mal.push([z,q,e.className]);});
      try{fr.style.width="320px";for(const z of ["100%","200%"]){raiz.style.fontSize=z;await abre(app);busca(app,"curl nordico invertido raro");mira(z,"parecidos");busca(app,"remo mancuerna");mira(z,"remo");
        app.w.openCustomForm(K);await app.w.bibCarga();await null;expect(app.$$("#cx_ya .planopt")).toHaveLength(1);mira(z,"form");app.$$("#cx_ya .planopt,#cx_ya .chip").forEach(b=>{const h=Math.max(b.getBoundingClientRect().height,parseFloat(app.w.getComputedStyle(b,":after").height)||0);if(h<44)mal.push([z,"bajo",b.className,h]);});}
      }finally{raiz.style.fontSize="";fr.style.width=an;}expect(mal).toEqual([]);app.reiniciarMemoria();});
  });

  /* «Con su nombre basta: lo demás viene puesto», y de 11 nombres de gimnasio que no estan en el
     catalogo 10 quedaban sin musculo, sin aparato y en 3 x 10 */
  escenario("Crear · completo con su nombre (HU-102)",F.vacio,()=>{
    const CASA="salud_fuerza_a",campos=app=>[v(app,"cx_zona"),v(app,"cx_eq"),v(app,"cx_sets")+" x "+v(app,"cx_amt"),+v(app,"cx_rest")],
      /* HU-124: los que se hacen igual que uno de la biblioteca enseñan el suyo y lo dicen; «=», los que solo se llaman de otra forma */
      DIB={"Press de hombro hammer":"~Press de hombro en máquina","Prensa de hombro en máquina":"=Press de hombro en máquina","Remo hammer a una mano":"~Remo sentado en máquina","Jalón a una mano en polea":"~Jalón al pecho","Prensa a una pierna":"~Prensa inclinada",
        "Curl 21 con barra Z":"~Curl con barra de pie","Remo al mentón en polea":"~Remo al mentón con barra","Pantorrilla en máquina Smith":"~Elevación de gemelos","Buenos días en Smith":"~Buenos días con barra","Fondos en máquina hammer":"~Fondos sentado en máquina",
        "Press cerrado en Smith":"~Press de banca con agarre cerrado","Vuelos frontales con barra":"~Elevaciones frontales con mancuernas","Elevación de talones en el escalón":"~Elevación de talones de pie","Curl de bíceps con banda":"~Curl de bíceps de pie con mancuernas"},
      nada=(app,t)=>{/* no esta en ninguna lista, y un dibujo de otro gesto no se pone */
        const d=DIB[t]||"",suyo=d[0]==="=";expect([t,app.w.mismoEj(t),app.w.figuraPara({nombre:t}),app.w.BIB.some(b=>b.n===t),app.texto("#cx_ya"),!!app.ev("cx.fig"),app.ev("(cx.par||{}).n")||"",txt(app.$('#cx_fig [role="status"]'))])
          .toEqual([t,"",null,false,"",suyo,suyo?"":d.slice(1),!d?"Sin animación: se verá el mapa de músculos":(suyo?"Animación: ":"Parecida a: ")+d.slice(1)]);},
      chips=app=>app.$$("#cx_pide .mchip").map(txt),propios=app=>Object.values(app.leer("rp_custom")||{});
    /* nombre: musculo, aparato, series x repeticiones (o segundos), descanso */
    const GYM={"Press inclinado hammer":["pecho","maquina","3 x 10",120],"Curl en máquina":["biceps","maquina","3 x 12",60],"Remo alto en máquina":["espalda","maquina","3 x 10",120],"Sentadilla péndulo":["cuadriceps","maquina","3 x 10",150],
      "Femoral de pie en máquina":["isquios","maquina","3 x 12",75],"Press de hombro hammer":["delt_anterior","maquina","3 x 10",120],"Jalón a una mano en polea":["espalda","polea","3 x 10",120],"Remo hammer a una mano":["espalda","maquina","3 x 10",120],
      "Prensa a una pierna":["cuadriceps","maquina","3 x 10",150],"Patada de tríceps en polea":["triceps","polea","3 x 12",60],"Curl bayesiano en polea":["biceps","polea","3 x 12",60],"Curl 21 con barra Z":["biceps","barra","3 x 12",60],
      "Press declinado en máquina":["pecho","maquina","3 x 10",120],"Remo al mentón en polea":["delt_lateral","polea","3 x 15",60],"Encogimientos en máquina":["trapecio_cuello","maquina","3 x 15",60],"Pantorrilla en máquina Smith":["gemelo","maquina","4 x 15",45],
      "Buenos días en Smith":["isquios","maquina","3 x 10",150],"Sentadilla Zercher":["cuadriceps","","3 x 10",150],"Press francés en polea":["triceps","polea","3 x 12",60],"Extensión lumbar en máquina":["lumbar","maquina","3 x 12",60],
      "Aductores en polea sentado":["aductores","polea","3 x 15",60],"Fondos en máquina hammer":["triceps","maquina","3 x 10",120],"Press cerrado en Smith":["triceps","maquina","3 x 10",120],"Curl de muñeca en polea":["antebrazo","polea","3 x 15",45],
      "Vuelos frontales con barra":["delt_anterior","barra","3 x 15",60],"Prensa de hombro en máquina":["delt_anterior","maquina","3 x 10",120],"Contractora inversa a una mano":["delt_posterior","maquina","3 x 15",60],"Jaca invertida":["cuadriceps","maquina","3 x 10",150],
      "Zancada búlgara para glúteo":["gluteo","","3 x 10",90],"Elevación lateral acostado en banco":["delt_lateral","","3 x 15",60]};
    /* en casa, como las rutinas de casa: 12 repeticiones y minuto y medio como mucho (HU-123) */
    const HOGAR={"Sentadilla con garrafa de agua":["cuadriceps","","3 x 12",90],"Remo con garrafa":["espalda","","3 x 12",90],"Zancada con banda":["cuadriceps","banda","3 x 10",90],"Puente de glúteo en el sofá":["gluteo","","3 x 15",60],
      "Elevación de talones en el escalón":["gemelo","","4 x 15",45],"Curl de bíceps con banda":["biceps","banda","3 x 12",60],"Press de hombro con banda":["delt_anterior","banda","3 x 12",90],"Tríceps con banda":["triceps","banda","3 x 12",60],
      "Plancha con rodillas apoyadas":["core","","3 x 30",45],"Levantarse del sofá":["cuadriceps","","3 x 12",90],"Lagartijas con banda":["pecho","banda","3 x 12",90],"Estiramiento de tríceps":["triceps","","2 x 30",15]};
    /* lo que el nombre no aclara: entre cuales se pregunta, o entre todos */
    const NO={"Press hammer":["pecho","delt_anterior"],"Press en máquina":["pecho","delt_anterior"],"Extensión en máquina":["triceps","cuadriceps","lumbar"],"Hombro en máquina":["delt_lateral","delt_anterior","delt_posterior"],"Pullover en máquina":["pecho","espalda"],
      "Brazo en polea":["biceps","triceps"],"Pierna en máquina":["cuadriceps","isquios","gluteo"],"Pecho y tríceps en polea":["pecho","triceps"],"Curl acostado con banda":["isquios","biceps"],"Remo alto con mancuernas":["espalda","delt_lateral"],
      "Máquina nueva":[],"Ejercicio del profe":[],"Invento de la casa":[],"Elevaciones en máquina":[],"Crossfit":[],"Pilates":[],"Sentadilla con press de hombro":[],"Flexión de cadera con banda":[],"Rotación externa con banda":[],"Elevación de brazos":[]};
    /* los encontro el revisor de la v54, con nombres que no eran los de las pruebas */
    test("nombres corrientes que salían con el músculo, el aparato o el dibujo de otro",async app=>{
      limpio(app,masa());await app.w.bibCarga();const W=app.w,d=t=>{const x=W.deduceEj(t,{});return [x.p[0]||"",x.eq,x.pat];};
      expect([d("Remo al cuello"),d("Remo al cuello con barra")]).toEqual([["delt_lateral","barra","aisla_hombro"],["delt_lateral","barra","aisla_hombro"]]);
      /* HU-119: dicho a secas es el de barra, como en la biblioteca; con otro aparato, ese */
      expect(["Remo al mentón","Remo vertical","Remo al cuello con mancuernas","Remo al cuello en polea","Remo al cuello con banda"].map(t=>d(t)[1])).toEqual(["barra","barra","mancuerna","polea","banda"]);expect(d("Cuello con banda")).toEqual(["cuello","banda","cuello"]);
      /* la banda de caminar no es una liga */
      ["Banda caminadora","Banda sin fin","Banda trotadora"].forEach(t=>expect([t,d(t),W.mismoEj(t)]).toEqual([t,["","maquina","cardio"],"caminadora"]));expect(d("Curl con banda")[1]).toBe("banda");
      expect(d("Caminar en puntas")).toEqual(["gemelo","","gemelo"]);expect(d("Caminar rápido")[2]).toBe("cardio");
      expect([d("Rodilla al pecho acostada"),d("Rodillas al pecho colgado")]).toEqual([["lumbar","","estiramiento"],["core","","core"]]);
      /* un dibujo ajeno enseña mal: mejor ninguno */
      const f=t=>W.figuraPara({nombre:t});expect([f("Escaladores"),f("Mountain climbers"),f("Escaladora"),f("Máquina escaladora")]).toEqual(["mountain-climber","mountain-climber","stair-climber","stair-climber"]);
      expect([f("Aductores sentado"),W.mismoEj("Aductores sentado")]).not.toContain("butterfly-stretch");expect(f("Estirar ingle")).toBe("butterfly-stretch");
      expect([f("Flexión de rodillas"),f("Flexión de piernas"),f("Flexiones de rodillas")]).toEqual([null,null,"knee-push-up"]);expect(W.deduceEj("Flexión de rodillas",{}).entre).toEqual(["isquios","cuadriceps"]);
      app.reiniciarMemoria();});
    test("42 nombres de gimnasio y de casa que no están en el catálogo salen con su músculo, su aparato, sus series y su descanso",async app=>{
      limpio(app,masa());let n=0;
      for(const [k,L] of [[K,GYM],[CASA,HOGAR]]){await form(app,k);
        for(const t in L){n++;escribe(app,"cx_name",t);nada(app,t);expect([t,campos(app),app.w.cxFalta()]).toEqual([t,L[t],false]);
          /* y se lee entero en la linea */
          const l=app.texto("#cx_lin");expect([t,l.indexOf(app.w.zonaLabel(L[t][0]))===0,!L[t][1]||l.includes(app.ev("EQ")[L[t][1]][1]),l.includes(L[t][2].replace("x","×")),/descanso/.test(l)]).toEqual([t,true,true,true,true]);}
        expect(app.$("#cx_mas").open).toBe(false);}
      expect(n).toBe(42);
      /* de un lado, por tiempo, con kilos o sin ellos */
      const mira=(k,t)=>{escribe(app,"cx_name",t);return [v(app,"cx_type"),app.$("#cx_load").checked&&!/^hold/.test(v(app,"cx_type"))];};
      for(const [t,x] of [["Sentadilla con garrafa de agua",["reps",true]],["Levantarse del sofá",["reps",false]],["Plancha con rodillas apoyadas",["hold",false]],["Zancada con banda",["reps",false]]])expect([t,mira(CASA,t)]).toEqual([t,x]);
      await form(app);for(const [t,x] of [["Prensa a una pierna",["reps_side",true]],["Sentadilla Zercher",["reps",true]],["Dominada lastrada con cadena",["reps",true]]])expect([t,mira(K,t)]).toEqual([t,x]);
      expect(app.$("#cx_bw").checked).toBe(true);});
    test("lo que el nombre no dice no se adivina: pregunta solo el músculo, entre los que pueden ser",async app=>{
      limpio(app,masa());await form(app);expect(Object.keys(NO)).toHaveLength(20);
      for(const t in NO){escribe(app,"cx_name",t);nada(app,t);expect([t,v(app,"cx_zona"),app.w.cxFalta(),app.ev("cx.d.entre")]).toEqual([t,"",true,NO[t]]);}
      /* a media palabra no salta: espera a que se pare */
      escribe(app,"cx_name","Press");escribe(app,"cx_name","");expect(chips(app)).toEqual([]);
      escribe(app,"cx_name","Press hammer");expect(chips(app)).toEqual([]);await app.espera(800);expect(app.texto("#cx_pideT")).toBe("¿Qué músculo trabaja más?");expect(chips(app)).toEqual(["Pecho","Hombro frontal","Otro","No lo sé"]);
      /* con todos, los mas corrientes; «Otro» los enseña enteros, con el foco en el primero */
      app.$$("#cx_pide .mchip")[2].click();expect(chips(app)).toHaveLength(app.ev("CXZONAS").length+1);expect(app.doc.activeElement===app.$("#cx_pide .mchip")).toBe(true);
      /* y se quita sola si el nombre ya lo dice */
      escribe(app,"cx_name","Press hammer de pecho");expect(chips(app)).toEqual([]);expect(v(app,"cx_zona")).toBe("pecho");});
    test("cardio, movilidad y equilibrio no preguntan músculo ni suman series",async app=>{
      limpio(app,masa());for(const [t,p] of [["Caminar en el parque","cardio"],["Movilidad de tobillo","movilidad"],["Estirar los brazos","estiramiento"],["Equilibrio con ojos cerrados","equilibrio"]]){
        await form(app);escribe(app,"cx_name",t);await app.espera(800);expect([t,chips(app),app.w.cxFalta()]).toEqual([t,[],false]);app.w.saveCustom(K);await seCierra(app,"swapov");await app.espera(30);
        const c=app.leer("rp_custom"),id=Object.keys(c).find(i=>c[i].name===t);expect([t,c[id].pat,c[id].zona,app.ev("MUSC")[id]]).toEqual([t,p,"",undefined]);}
      app.reiniciarMemoria();});
    test("contra la biblioteca entera: cuando el nombre dice un músculo, es uno de los suyos",async app=>{
      await app.w.bibCarga();let n=0;const mal=[];app.w.BIB.forEach(b=>{const d=app.w.deduceEj(b.n,{});if(d.p[0]){n++;/* las de cuello lo dicen mas fino: que flexor o extensor */
        if(b.p.indexOf(d.p[0])<0&&!(d.p[0]==="cuello"&&b.pat==="cuello"))mal.push(b.n+": "+d.p[0]);}});
      expect(mal).toEqual([]);expect(n).toBeGreaterThan(230);});
    test("se crea de una vez: con su músculo suma a la semana, tiene función y se ve el mapa, no un dibujo ajeno",async app=>{
      limpio(app,masa());await form(app);escribe(app,"cx_name","Press inclinado hammer");expect(app.$$("#cx_fig svg").length).toBeGreaterThan(0);app.$("#swapBody .cxf .btn").click();await seCierra(app,"swapov");await app.espera(30);
      const c=app.leer("rp_custom"),id=Object.keys(c)[0];expect([c[id].name,c[id].zona,c[id].zonasS.slice().sort(),c[id].eq,c[id].pat,"fig" in c[id]]).toEqual(["Press inclinado hammer","pecho",["delt_anterior","triceps"],"maquina","empuje_h",false]);
      expect(app.ev("MUSC")[id]).toEqual({pecho:1,delt_anterior:.5,triceps:.5});expect(app.w.mismaFuncion(id,"press_banca_db")).toBe(true);expect(lista(app)).toContain(id);app.reiniciarMemoria();});
    test("«Crear» sin músculo no crea a medias: pregunta, y al contestar crea; «No lo sé» también vale",async app=>{
      limpio(app,masa());const crea=()=>app.$("#swapBody .cxf .btn").click(),toca=t=>app.$$("#cx_pide .mchip").find(b=>txt(b)===t).click();
      await form(app);escribe(app,"cx_name","Press hammer");crea();expect(propios(app)).toEqual([]);expect(visible(app,"swapov")).toBe(true);/* HU-128: lo que falta se dice en la pregunta; el aviso caia encima de ella */
      expect([app.$("#toast").classList.contains("show"),app.texto("#cx_pide .optsub"),app.texto("#cx_voz")]).toEqual([false,"Toca uno y queda creado.","Toca el músculo que más trabaja y queda creado."]);expect(app.doc.activeElement===app.$("#cx_pide .mchip")).toBe(true);
      toca("Pecho");await seCierra(app,"swapov");await app.espera(30);expect(propios(app).map(c=>[c.name,c.zona,c.pat,c.eq,c.rest])).toEqual([["Press hammer","pecho","empuje_h","maquina",120]]);
      app.reiniciarMemoria();limpio(app,masa());await form(app);escribe(app,"cx_name","Ejercicio del profe");crea();toca("No lo sé");await seCierra(app,"swapov");await app.espera(30);
      expect(propios(app).map(c=>[c.name,c.zona,"pat" in c])).toEqual([["Ejercicio del profe","",false]]);
      /* contestar mientras se escribe no crea: solo lo pone, y el foco queda en la linea */
      app.reiniciarMemoria();limpio(app,masa());await form(app);escribe(app,"cx_name","Press hammer");await app.espera(800);toca("Hombro frontal");expect(propios(app)).toEqual([]);expect(chips(app)).toEqual([]);
      expect([v(app,"cx_zona"),v(app,"cx_rest"),app.doc.activeElement===app.$("#cx_mas>summary")]).toEqual(["delt_anterior","120",true]);expect(app.texto("#cx_lin")).toBe("Hombro frontal · también hombro lateral y tríceps · Máquina · 3 × 10 · descanso 2 min");app.reiniciarMemoria();});
    test("la línea se corrige: lo tocado se queda, lo demás sigue al músculo elegido, y quitar el dibujo vuelve a lo del nombre",async app=>{
      limpio(app,masa());await form(app);expect(app.texto("#cx_lin")).toBe("Más detalles");escribe(app,"cx_name","Sentadilla péndulo");expect(app.texto("#cx_lin")).toBe("Cuádriceps · también glúteo · Máquina · 3 × 10 · descanso 2:30 min");
      escribe(app,"cx_sets","5");expect(app.texto("#cx_lin")).toContain("5 × 10");const z=app.$("#cx_zona");z.value="gluteo";z.dispatchEvent(new app.w.Event("change",{bubbles:true}));
      expect([v(app,"cx_zona"),v(app,"cx_sets"),app.texto("#cx_otros")]).toEqual(["gluteo","5","(opcional)"]);escribe(app,"cx_name","Curl en máquina");expect([v(app,"cx_zona"),v(app,"cx_sets")]).toEqual(["gluteo","5"]);
      await form(app);escribe(app,"cx_name","Press con landmine");expect(app.ev("cx.fig")).toBe("landmine-press");app.$$("#cx_fig .minibtn")[1].click();expect(app.ev("cx.fig")).toBe("");
      escribe(app,"cx_name","Curl en máquina");expect([app.ev("cx.fig"),v(app,"cx_zona"),v(app,"cx_eq")]).toEqual(["","biceps","maquina"]);
      /* con otro aparato, los kilos van con el; el peso ya escrito no se pierde */
      await form(app,CASA);escribe(app,"cx_name","Remo raro del profe");const q=app.$("#cx_eq"),pon=t=>{q.value=t;q.dispatchEvent(new app.w.Event("change",{bubbles:true}));return app.$("#cx_load").checked;};
      expect([app.$("#cx_load").checked,pon("mancuerna"),pon("banda"),pon("mancuerna")]).toEqual([false,true,false,true]);escribe(app,"cx_kg","4");escribe(app,"cx_name","Remo raro");expect(app.$("#cx_load").checked).toBe(true);
      /* con los kilos puestos, un nombre que no suele llevar peso no los quita */
      await form(app,CASA);escribe(app,"cx_name","Remo con mancuerna raro del profe");expect(app.$("#cx_load").checked).toBe(true);app.$("#cx_kg").value="4";escribe(app,"cx_name","Plancha rara");expect([app.$("#cx_load").checked,app.$("#cx_kg").value]).toEqual([true,"4"]);
      app.$$("#cx_fig .minibtn")[1].click();expect([app.$("#cx_mas").open,app.doc.activeElement.id]).toEqual([true,"cx_video"]);});
    test("«¿Es este?» se anuncia una vez, al dejar de escribir, y no con cada tecla",async app=>{
      limpio(app,masa());await form(app);const el=app.$("#cx_voz"),dijo=[];expect(el.getAttribute("role")).toBe("status");
      const o=new app.w.MutationObserver(()=>{if(el.textContent)dijo.push(el.textContent);});o.observe(el,{childList:true,characterData:true,subtree:true});
      try{const t="remo mancuerna";for(let i=1;i<=t.length;i++){escribe(app,"cx_name",t.slice(0,i));await app.espera(60);}
        expect(app.texto("#cx_ya h2")).toBe("¿Es este?");expect(dijo).toEqual([]);await app.espera(1000);const una=["¿Es este? "+app.ev("EX").remo_db.name+", debajo del nombre."];expect(dijo).toEqual(una);
        /* seguir escribiendo el mismo, o pasar por otro y volver, no lo repite */
        for(const x of ["remo mancuerna a","remo mancuerna a una","remo mancuerna a una mano"]){escribe(app,"cx_name",x);await app.espera(1000);}expect(app.texto("#cx_ya h2")).toBe("¿Es este?");expect(dijo).toEqual(una);
        escribe(app,"cx_name","Invento de la casa");await app.espera(1000);expect(el.textContent).toBe("");}finally{o.disconnect();}});
    test("con el entrenador activo, «Que lo complete el entrenador» le deja la frase; sin clave no sale",async app=>{
      const pide=()=>app.$$("#swapBody .cxf .minibtn").find(b=>txt(b)==="Que lo complete el entrenador");
      limpio(app,masa());await form(app);expect(pide()).toBe(undefined);
      limpio(app,masa({ia_clave:"@@prueba-0000-no-es-una-clave-abcd",ia_ajustes:{consentimiento:{v:app.ev("IA_CONSENT"),fecha:F.fecha(1)}}}));app.w.localStorage.setItem("ia_clave","prueba-0000-no-es-una-clave-abcd");
      await form(app);expect(app.w.iaDisponible()).toBe(true);expect(!!pide()).toBe(true);
      escribe(app,"cx_name","");pide().click();expect(visible(app,"swapov")).toBe(true);expect(app.doc.activeElement.id).toBe("cx_name");
      escribe(app,"cx_name","Press hammer");pide().click();await app.hasta(()=>app.$("#entTxt")&&app.$("#entTxt").value,3000,"la frase");
      expect(app.$("#entTxt").value).toBe("Agrega a "+app.ev("ROUTINES")[K].name+" este ejercicio: Press hammer. ");expect(app.leer("rp_custom")||{}).toEqual({});
      /* editando uno tuyo tampoco: el entrenador haria otro */
      app.w.history.back();await app.espera(400);app.reiniciarMemoria();app.sembrar({});});
    test("a 320 px y con la letra al 200 %, la línea y la pregunta caben y se tocan bien",async app=>{
      const fr=app.frame,an=fr.style.width,raiz=app.doc.documentElement,mal=[];
      try{fr.style.width="320px";for(const z of ["100%","130%","200%"]){raiz.style.fontSize=z;for(const t of ["Press de hombro hammer","Ejercicio del profe"]){limpio(app,masa());await form(app);escribe(app,"cx_name",t);await app.espera(800);
        app.$$("#swapBody .cxf>*,#cx_pide *,#cx_fig :not(svg *),#cx_mas>summary *").forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>320.5||b.left<-.5)&&!e.closest("svg"))mal.push([z,t,e.tagName,e.className]);});
        app.$$("#cx_pide .mchip,#cx_mas>summary").forEach(b=>{const r=b.getBoundingClientRect();if(r.height<43.5||r.width<43.5)mal.push([z,"bajo",txt(b),r.height]);});}}
      }finally{raiz.style.fontSize="";fr.style.width=an;}expect(mal).toEqual([]);app.reiniciarMemoria();app.sembrar({});});
  });

  /* ---- HU-110: con una molestia anotada, la biblioteca ofrecia sin aviso lo que carga esa zona ---- */
  escenario("Agregar y cambiar · con una molestia anotada (HU-110)",F.vacio,()=>{
    const P="gym_pierna",MOL="Molestia anotada en esa zona ",con=(id,n)=>masa({rp_pain:id?{[id]:[F.fecha(n)]}:{}}),
      sub=f=>txt(f.querySelector(".optsub")),de=f=>{const c=f.querySelector("[data-ex],[data-bib]")||f;return f.dataset.ex||f.dataset.bib||c.dataset.ex||c.dataset.bib;},
      /* la regla de siempre: lo que carga lo que duele, o trabaja de frente lo que lo que duele carga de paso */
      toca=(app,s,l)=>{const Z=app.ev("ZONAS"),b=app.w.BIB.find(b=>b.s===s),z=b?{p:b.p,s:b.s2||[]}:Z[s];return !b&&l.includes(s)||l.some(x=>Z[x].p.some(m=>z.p.concat(z.s||[]).includes(m))||z.p.some(m=>Z[x].p.concat(Z[x].s||[]).includes(m)));};
    test("al agregar, lo que carga esa zona sale igual, con el aviso y detrás de lo demás; sin molestia, o de hace más de 28 días, como siempre",async app=>{
      const ve=async(D,q)=>{limpio(app,D);await abre(app,P);app.$('#addEq [data-q="'+q+'"]').click();const b=app.$("#addBib .vertodas");if(b)b.click();return ["#addList","#addBib"].map(r=>app.$$(r+" .planopt"));};
      for(const q of ["maquina",""]){const antes=(await ve(con(),q)).map(l=>l.map(f=>[de(f),sub(f)]));expect(antes[1].length).toBeGreaterThan(20);
        for(const [id,n] of [["hack_squat",40],["hack_squat",3],["press_banca_db",28]]){const ya=n>28,l=await ve(con(id,n),q);
          l.forEach((fs,i)=>{const a=antes[i],mal=x=>!ya&&toca(app,x[0],[id]);
            /* las mismas, ni una menos, y en cada parte el orden que tenian */
            expect(fs.map(f=>[de(f),sub(f)])).toEqual(a.filter(x=>!mal(x)).concat(a.filter(mal).map(x=>[x[0],MOL+x[1]])));if(!ya&&i)expect(a.filter(mal).length).toBeGreaterThan(3);});}}
      limpio(app,{});});
    test("buscándolo por su nombre no se mueve de sitio, pero lleva el aviso; el que ya está en la rutina, no",async app=>{
      const ve=async D=>{limpio(app,D);await abre(app,P);busca(app,"sentadilla");return app.$$("#addList .planopt");},a=(await ve(con())).map(f=>f.dataset.ya||de(f)),l=await ve(con("prensa_inclinada",1));
      expect(l.map(f=>f.dataset.ya||de(f))).toEqual(a);const otros=l.filter(f=>!f.dataset.ya);
      expect(otros.map(f=>[de(f),sub(f).startsWith(MOL)])).toEqual(otros.map(f=>[de(f),toca(app,de(f),["prensa_inclinada"])]));expect(otros.filter(f=>sub(f).startsWith(MOL)).length).toBeGreaterThan(5);
      expect(l.filter(f=>f.dataset.ya).map(sub).join()).not.toContain("Molestia");limpio(app,{});});
    test("al cambiar un ejercicio y al elegir sus alternativas, igual: avisa en los de la app y en los de la biblioteca, y estos van detrás",async app=>{
      const E="gym_empuje",A="press_banca_db",hoja=async(D,fn)=>{limpio(app,D);app.w.openRoutine(E);oye(app);fn();await app.w.bibCarga();await null;const l=app.$$("#swapBody .planopt").map(f=>[de(f),sub(f).startsWith(MOL)]);app.$("#swapov").classList.remove("show");return l;};
      for(const fn of [()=>app.w.openSwap(E,A),()=>app.w.openAlt(A)]){
        expect((await hoja(con(),fn)).some(x=>x[1])).toBe(false);let si=0,no=0;
        for(const id of ["extension_triceps_polea","elevaciones_laterales","press_hombro_db"]){const l=await hoja(con(id,2),fn);expect(l.length).toBeGreaterThan(4);
          l.forEach(x=>{expect([id,x[0],x[1]]).toEqual([id,x[0],toca(app,x[0],[id])]);if(x[1])si++;else no++;});
          const b=l.filter(x=>app.w.BIB.some(y=>y.s===x[0])).map(x=>+x[1]);expect(b).toEqual(b.slice().sort((p,q)=>p-q));}
        expect([si>3,no>3]).toEqual([true,true]);}
      limpio(app,{});});
    test("el aviso cabe entero a 320 px, también con la letra al doble",async app=>{
      const h=app.doc.documentElement,mal=[];
      try{for(const pct of [100,200]){app.frame.style.width="320px";h.style.fontSize=pct+"%";limpio(app,con("hack_squat",3));await abre(app,P);app.$('#addEq [data-q="maquina"]').click();app.quieto();
        const c=app.$("#swapov .ovcard");if(c.scrollWidth>c.clientWidth+1)mal.push([pct,"ancho"]);const m=app.$$("#swapBody .mol");expect(m.length).toBeGreaterThan(3);
        m.forEach(x=>{const r=x.getBoundingClientRect(),f=x.closest(".planopt").getBoundingClientRect();if(r.left<f.left||r.right>f.right+.5)mal.push([pct,Math.round(r.right),Math.round(f.right)]);});}}
      finally{app.frame.style.width="400px";h.style.fontSize="";}
      expect(mal).toEqual([]);limpio(app,{});});
  });
})();
