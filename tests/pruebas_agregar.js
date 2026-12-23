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
  const bib=app=>app.$$("#addBib .chip").map(b=>b.dataset.bib);
  const fila=(app,s)=>app.$$("#addBib .planopt").find(f=>f.querySelector(".chip").dataset.bib===s);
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
      /* al escribir vuelve a ser corta */
      busca(app,"con");expect(bib(app).length).toBe(30);expect(txt(app.$("#addBib .vertodas"))).toMatch(/^Ver los \d+$/);});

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
      chip("Banda elástica");expect([ya(),crea()]).toEqual([[],[false,false]]);expect(app.texto("#addList")).toContain("Hay uno más con otro aparato: quita el filtro «Banda elástica» para verlo.");
      /* tambien cuando con ese aparato no queda nada que enseñar */
      chip("Pared");expect([ya(),bib(app),crea()]).toEqual([[],[],[false,false]]);expect(app.texto("#addList")).toContain("Hay uno más con otro aparato");
      chip("Máquina");expect(ya()).toEqual(["jalon_pecho"]);chip("Máquina");expect(ya()).toEqual(["jalon_pecho"]);app.reiniciarMemoria();});

    test("si hoy quedó fuera, lo dice y no lleva a una fila que no está",async app=>{
      limpio(app,Object.assign(masa(),{rp_session:{v:1,key:K,date:F.fecha(0),startedAt:Date.now(),lastAt:Date.now(),log:{},recorte:{min:30,quitar:["elevaciones_laterales"],series:{}}}}));await abre(app);
      expect(!!app.$('#routine .ex[data-ex="elevaciones_laterales"]')).toBe(false);busca(app,"elevaciones laterales");const f=app.$('#addList [data-ya="elevaciones_laterales"]');
      expect(txt(f)).toContain("Ya está en esta rutina; hoy queda fuera");f.click();await app.espera(60);expect(visible(app,"swapov")).toBe(true);expect(!!app.$("#addFin button")).toBe(false);app.reiniciarMemoria();});

    test("si solo está en la biblioteca, no invita a crearlo",async app=>{
      limpio(app,masa());await abre(app);busca(app,"pendlay");expect(bib(app).length).toBeGreaterThan(0);expect(app.texto("#addList")).toBe("");});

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
      limpio(app,masa());await abre(app);busca(app,"pendlay");const f=app.$("#addBib .planopt");f.click();f.click();await seCierra(app,"swapov");await app.espera(60);
      expect(Object.keys(app.leer("rp_custom"))).toHaveLength(1);expect(app.$("#routine").classList.contains("active")).toBe(true);});

    test("el que ya creaste sale arriba, y no otra vez en la biblioteca",async app=>{
      limpio(app,masa());await abre(app);busca(app,"pendlay");const s=bib(app)[0];app.w.addBibTo(K,s);await seCierra(app,"swapov");await app.espera(30);
      await abre(app,"gym_tiron");busca(app,"pendlay");expect(bib(app)).toEqual([]);const f=app.$$("#addList .planopt");expect(f).toHaveLength(1);
      f[0].click();await seCierra(app,"swapov");await app.espera(30);expect(Object.keys(app.leer("rp_custom"))).toHaveLength(1);
      expect(lista(app,"gym_tiron")).toContain(Object.keys(app.leer("rp_custom"))[0]);});

    test("si no cupo, lo dice y no queda creado a medias",async app=>{
      limpio(app,masa());const antes=app.foto();await abre(app);busca(app,"pendlay");const P=app.w.Storage.prototype,o=P.setItem;
      P.setItem=function(k,x){if(k==="rp_rutinas")throw new app.w.DOMException("sin espacio","QuotaExceededError");return o.call(this,k,x);};
      try{app.$("#addBib .planopt").click();await seCierra(app,"swapov");await app.espera(30);}finally{P.setItem=o;}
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
      expect([c.name,c.sets,c.reps,c.rest,c.steps,c.fig]).toEqual(["Mío",6,7,33,["Uno"],s]);});

    test("un error en lo plegado lo abre y lleva hasta él",async app=>{
      limpio(app,masa());await form(app);escribe(app,"cx_name","Uno mío");app.$("#cx_video").value="hola";app.w.saveCustom(K);
      expect(app.$("#cx_mas").open).toBe(true);expect(app.doc.activeElement.id).toBe("cx_video");expect(visible(app,"swapov")).toBe(true);});
  });
})();
