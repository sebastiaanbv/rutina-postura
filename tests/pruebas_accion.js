/* HU-128: «La acción a la vista, y los días pasados se completan». El pie de las hojas que
   piden una acción; completar un día que ya tiene series; las casillas de la serie; alargar el
   descanso; «¿Menos tiempo?»; el aviso al crear un ejercicio; y deshacer la semana armada. */
(function(){
  const F=Fixtures,E="gym_empuje",T="gym_tiron",P="gym_pierna",A="salud_fuerza_a",PB="press_banca_db";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,D)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;app.sembrar(d);app.w.mergeCustom();return d;};
  const oye=app=>app.ev("sordoT=hojaT=pintadoT=barraT=dolorT=-Infinity;pieEn=null;typeof entToque==='undefined'||(entToque=-Infinity)");
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");oye(app);el.focus({preventScroll:true});el.click();};
  const aCada=async(app,tam,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h,pc] of tam){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=pc+"%";await app.espera(40);await fn(w+"x"+h+" al "+pc+" %: ",w,pc);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(60);}};
  const cierra=async(app,id)=>{if(!app.$("#"+id).classList.contains("show"))return;oye(app);app.w.history.back();await app.hasta(()=>!app.$("#"+id).classList.contains("show"),3000,"que cierre "+id);await app.espera(30);};

  /* ---------- 1. la accion, a la vista ---------- */
  escenario("La acción a la vista (HU-128) · el pie de las hojas",Fixtures.largo(F.dueno),()=>{
    const D=F.fecha(3),dueno=()=>{const d=F.dueno();delete d.rp_session;d.rp_checks={};return d;},
      ultimo=app=>{const L=app.leer("rp_logs"),id=Object.keys(L).find(x=>app.ev("EX")[x]&&app.ev("EX")[x].load===true&&(L[x][L[x].length-1].sets||[]).length>2);return [id,L[id].length-1,L[id][L[id].length-1].date];};
    /* lo que hay en el pie de una propuesta ya aplicada */
    const queda=app=>[...app.$$("#arCard .ordpie>*")].map(txt).join("|");
    /* [nombre, abrirla, la hoja, el boton] */
    const HOJAS=[
      ["armar",async app=>{app.w.openNueva();await app.w.armaAbre();},"planov",/^Armar$/],
      ["la semana armada",async app=>{app.w.openNueva();await app.w.armaAbre();oye(app);app.w.arHaz();},"planov",/^Aplicar$/],
      ["más corta",async app=>{await app.w.entCarga();app.w.openRoutine(E);app.w.openEditor(E);app.w.openCorta(E);},"planov",/^Aplicar$/],
      ["nueva rutina",async app=>{app.w.openNueva();},"planov",/^Crear$/],
      ["los días",async app=>{app.w.pideSemana();},"planov",/^Listo$/],
      ["ordenar",async app=>{app.w.openRoutine(E);const l=app.w.puestosFijos(E);app.w.mueveEnRutina(E,l[l.length-1].id,l.filter(x=>x.w).length,{});app.w.openEditor(E);app.w.verOrden(E);},"planov",/^Ordenar$/],
      ["una actividad",async app=>{app.w.show("history");app.w.calPick(D);app.w.openActLog();},"planov",/^Guardar$/],
      ["corregir series",async app=>{const [id,i,f]=ultimo(app);app.w.show("history");app.w.calPick(f);app.w.openSetEdit(id,i);},"planov",/^Guardar corrección$/],
      ["añadir series",async app=>{const h=app.leer("rp_history");h.unshift({key:P,name:"Pierna",iso:new Date(D+"T12:00:00").toISOString(),day:"",date:D.split("-").reverse().join("/"),time:"",manual:true,mid:5});app.w.jset("rp_history",h);
        app.w.show("history");app.w.calPick(D);await app.w.manoAbre(P,5);},"planov",/^Guardar \d+ ejercicios$/],
      ["crear un ejercicio",async app=>{app.w.openRoutine(E);app.w.openAddEx(E);app.w.openCustomForm(E);await app.w.bibCarga();},"swapov",/^Crear y agregar a la rutina$/],
      ["finalizar",async app=>{const l=app.w.effList(E),t=F.inicio(20);app.reiniciarMemoria();app.sembrar(Object.assign(dueno(),{rp_session:{v:1,key:E,date:F.fecha(0),startedAt:t,lastAt:t+6e5,stepi:3,src:"guided",log:l.filter(x=>app.ev("EX")[x].load===true).reduce((o,x)=>{o[x]=[0,1,2,3].map(i=>({w:20,reps:10,t:t+i}));return o;},{})}}));app.w.openRoutine(E);app.w.openFinish();},"finov",/^Finalizar y guardar$/]];
    test.pintado("en las once hojas que piden una acción, su botón y la × se ven desde cualquier altura, y «Cerrar» no ocupa su sitio",async app=>{
      const mal=[];await aCada(app,[[360,740,130],[320,640,200],[844,390,100],[1440,900,100]],async q=>{for(const [n,abre,id,re] of HOJAS){siembra(app,dueno());app.w.show("home");oye(app);await abre(app);await app.espera(30);app.quieto();
          const h=app.$("#"+id),c=h.querySelector(".ovcard"),b=[...h.querySelectorAll(".btn")].find(x=>re.test(txt(x))),x=h.querySelector(".ovhead .x"),pie=h.querySelector(".ovpie");
          if(!b){mal.push(q+n+": no está el botón");await cierra(app,id);continue;}
          const ve=e=>{const r=e.getBoundingClientRect(),k=c.getBoundingClientRect(),en=app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.height>=39.5&&r.top>=k.top-1&&r.bottom<=k.bottom+1&&!!en&&e.contains(en);};
          for(const [t,y] of [["arriba",0],["a la mitad",.5],["abajo",1]]){c.scrollTop=y*(c.scrollHeight-c.clientHeight);if(!ve(b)&&!(y===1&&n==="finalizar"))mal.push(q+n+", "+t+": no se ve «"+txt(b)+"»");if(!ve(x))mal.push(q+n+", "+t+": no se ve la ×");}
          if(pie&&pie.offsetParent)mal.push(q+n+": sigue «Cerrar»");if(c.scrollWidth>c.clientWidth+1)mal.push(q+n+": desborda");
          /* lo que se toca entre la cabecera y el pie: al menos un tercio de la hoja */
          const alto=b.closest(".ordpie")?b.closest(".ordpie").getBoundingClientRect().height:0,cab=h.querySelector(".ovhead").getBoundingClientRect().height;if(c.scrollHeight>c.clientHeight+1&&c.clientHeight-alto-cab<c.clientHeight/3)mal.push(q+n+": quedan "+Math.round(c.clientHeight-alto-cab)+" de "+c.clientHeight);
          await cierra(app,id);}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test("la que solo se mira o guarda al tocar sigue con «Cerrar» abajo; la semana ya aplicada, con «Hecho» y «Deshacer»",async app=>{
      const pie=()=>{const e=app.$("#planov .ovpie");return !!e.offsetParent;};
      siembra(app,dueno());const [id]=ultimo(app),b=app.doc.createElement("div");b.dataset.ex=id;app.w.openFicha(b);expect(pie()).toBe(true);await cierra(app,"planov");
      app.w.openHoy();expect(pie()).toBe(true);await cierra(app,"planov");
      app.w.openNueva();await app.w.armaAbre();expect(pie()).toBe(false);oye(app);app.w.arHaz();expect(pie()).toBe(false);
      toca(app,app.$("#arCard .acc .btn"));await app.hasta(()=>app.$("#arCard .entest"),3000,"que quede hecho");expect(queda(app)).toBe("Hecho|Deshacer");expect(pie()).toBe(false);await cierra(app,"planov");app.reiniciarMemoria();app.sembrar({});});
    test.pintado("se aplica sin bajar a leerlo todo, y lo que queda a la vista es «Hecho» con su Deshacer",async app=>{
      await aCada(app,[[360,740,130]],async()=>{siembra(app,dueno());app.w.show("home");app.w.openNueva();await app.w.armaAbre();oye(app);app.w.arHaz();await app.espera(30);app.quieto();const c=app.$("#planov .ovcard");c.scrollTop=0;expect(c.scrollHeight>c.clientHeight*1.5).toBe(true);
        toca(app,app.$("#arCard .acc .btn"));await app.hasta(()=>app.$("#arCard .entest"),3000,"que quede hecho");await app.espera(60);
        const k=c.getBoundingClientRect();expect(c.scrollTop).toBe(0);   /* y no mueve lo que se estaba leyendo */
        for(const y of [0,.5,1]){c.scrollTop=y*(c.scrollHeight-c.clientHeight);[app.$("#arCard .entest"),app.$("#arCard .ordpie .btn")].forEach(e=>{const r=e.getBoundingClientRect(),en=app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);expect([y,txt(e),r.top>=k.top&&r.bottom<=k.bottom+1,e.contains(en)]).toEqual([y,txt(e),true,true]);});}await cierra(app,"planov");});
      app.reiniciarMemoria();app.sembrar({});});
    /* revision de la v59: el segundo toque en «Aplicar» caia en «Cerrar», y se iba sin ver «Hecho» ni «Deshacer» */
    const guardado=()=>JSON.stringify(Object.keys(localStorage).filter(k=>/^(rp_|ia_)/.test(k)&&k!=="rp_ui_racha").sort().map(k=>[k,localStorage.getItem(k)])),
      dedo=(app,x,y,n)=>{const el=app.doc.elementFromPoint(x,y);if(el)el.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,clientX:x,clientY:y,detail:n||1}));return el;};
    /* ms despues: se espera lo justo para que la hoja acabe de cerrarse o de pintarse y se atrasa lo demas en los relojes de la app */
    const luego=async(app,ms)=>{const n=Math.min(ms,120);await app.espera(n);app.quieto();app.ev("[sordoT,hojaT,entToque]=[sordoT,hojaT,entToque].map(v=>v-"+(ms-n)+");if(toque)toque.t-="+(ms-n)+";if(pieEn)pieEn.t-="+(ms-n));};
    [[360,740,130],[320,640,200],[390,844,100],[820,1180,100],[1440,900,100]].forEach(T=>test.pintado("dos toques seguidos en «Aplicar», también un segundo después: sigue abierta, con «Hecho» y «Deshacer», y el segundo no hace nada ("+T[0]+" px al "+T[2]+" %)",async app=>{
      const mal=[];await aCada(app,[T],async q=>{
        for(const [n,abre] of HOJAS.slice(1,3))for(const [ms,dx] of [[800,.5],[2000,.08],[2000,.92]].concat(/^390/.test(q)?[[120,.5],[800,.92]]:[])){siembra(app,dueno());app.w.show("home");oye(app);await abre(app);await app.espera(30);app.quieto();oye(app);
          const h=app.$("#planov"),b=app.$("#arCard .acc .btn"),r=b.getBoundingClientRect(),x=r.left+r.width*dx,y=r.top+r.height/2,p=q+n+" a los "+ms+" ms, al "+dx*100+" %: ";
          dedo(app,x,y);await app.hasta(()=>app.$("#arCard .entest"),3000,"que quede hecho");app.quieto();const g=guardado();await luego(app,ms);const en=dedo(app,x,y,2);await app.espera(40);
          if(!h.classList.contains("show")){mal.push(p+"se cerró");continue;}
          if(guardado()!==g)mal.push(p+"cambió algo en "+(en&&txt(en)));if(queda(app)!=="Hecho|Deshacer")mal.push(p+"queda «"+queda(app)+"»");
          /* y «Deshacer», tocado dos veces, deshace una y se queda a decirlo */
          if(ms===800&&dx===.5){oye(app);const d=app.$("#arCard .ordpie .btn").getBoundingClientRect(),u=d.left+d.width/2,v=d.top+d.height/2;dedo(app,u,v);await luego(app,ms);dedo(app,u,v,2);await app.espera(40);if(!h.classList.contains("show")||queda(app)!=="Deshecho")mal.push(p+"tras deshacer, «"+queda(app)+"» "+h.className);}
          await cierra(app,"planov");}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);}));
    [[360,740,130],[390,844,100],[1440,900,100]].forEach(T=>test.pintado("dos toques seguidos en «Armar» no aplican lo que sale debajo del dedo, y en «Guardar» no tocan lo que queda al cerrarse ("+T[0]+" px al "+T[2]+" %)",async app=>{
      const mal=[];await aCada(app,[T],async q=>{
        for(const [n,abre,id,re] of [HOJAS[0]].concat(HOJAS.slice(3,10)))for(const ms of [120,800]){siembra(app,dueno());app.w.show("home");oye(app);await abre(app);await app.espera(30);
          if(n==="nueva rutina")app.$("#planBody input").value="Prueba";if(n==="crear un ejercicio"){app.$("#cx_name").value="Press inventado";app.ev("cx.m='pecho'");}app.quieto();oye(app);
          const h=app.$("#"+id),b=[...h.querySelectorAll(".btn")].find(x=>re.test(txt(x))),p=q+n+" a los "+ms+" ms: ";if(!b){mal.push(p+"no está el botón");continue;}const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
          dedo(app,x,y);await luego(app,ms);const f=()=>guardado()+[...app.$$(".view.active,.hoja.show")].map(v=>v.id).join()+txt(app.$("#toast"))+app.$("#toast").classList.contains("show"),g=f(),en=dedo(app,x,y,2);await app.espera(5);
          if(f()!==g)mal.push(p+"el segundo hizo algo en «"+(en&&txt(en).slice(0,40))+"»");
          await cierra(app,id);await cierra(app,"planov");await cierra(app,"swapov");}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);}));
    test.pintado("si no se puede, el porqué sale pegado al botón, no al final de la hoja",async app=>{
      await aCada(app,[[360,740,130]],async()=>{siembra(app,dueno());const h=app.leer("rp_history");h.unshift({key:P,name:"Pierna",iso:new Date(D+"T12:00:00").toISOString(),day:"",date:D.split("-").reverse().join("/"),time:"",manual:true,mid:5});app.w.jset("rp_history",h);
        app.w.show("history");app.w.calPick(D);await app.w.manoAbre(P,5);app.quieto();const c=app.$("#planov .ovcard");
        app.$$("#manoL .mano").forEach(e=>{e.dataset.on=0;});app.w.manoPinta();c.scrollTop=0;toca(app,app.$("#manoGo"));
        const e=app.$("#manoErr"),r=e.getBoundingClientRect(),b=app.$("#manoGo").getBoundingClientRect();expect(txt(e)).toBe("Toca al menos un ejercicio de los que hiciste.");
        expect([r.height>0,r.bottom<=b.top+1,b.top-r.bottom<20,b.bottom<=c.getBoundingClientRect().bottom+1]).toEqual([true,true,true,true]);await cierra(app,"planov");
        /* y al armar, con lo que no se puede */
        app.w.openNueva();await app.w.armaAbre();const f=app.w.arArma;try{app.w.arArma=()=>({e:"Con lo que no haces no queda con qué armarla."});oye(app);app.w.arHaz();}finally{app.w.arArma=f;}
        const m=app.$("#planBody .caveatbox"),q=m.getBoundingClientRect(),k=c.getBoundingClientRect();expect([txt(m),q.top>=k.top,q.bottom<=k.bottom]).toEqual(["Con lo que no haces no queda con qué armarla.",true,true]);await cierra(app,"planov");});
      app.reiniciarMemoria();app.sembrar({});});
  });

  /* ---------- 2. un dia que ya tiene series se completa ---------- */
  escenario("La acción a la vista (HU-128) · completar un día que ya tiene series",F.dueno,()=>{
    const N=4,D=F.fecha(N),dm=D.split("-").reverse().join("/"),CL=["rp_history","rp_logs","rp_streak","rp_checks","rp_logged","rp_session","rp_weekgoal","rp_prefs"],
      foto=()=>JSON.stringify(CL.map(k=>localStorage.getItem(k))),
      limpia=(de,D1)=>{const d=de();delete d.rp_session;d.rp_checks={};d.rp_history=(d.rp_history||[]).filter(x=>x.date!==(D1||dm));Object.keys(d.rp_logs||{}).forEach(id=>{d.rp_logs[id]=d.rp_logs[id].filter(r=>r.date!==(D1?D1.split("/").reverse().join("-"):D));});return d;},
      ser=(app,id,l)=>l.map(([w,r])=>({peso_kg:app.w.iaMedida(id)==="reps"?null:w,reps:r,podia_mas:null})),
      anota=(app,k,l,mas)=>{app.w.eval("sessCommitted=0");expect(app.ev("ENT_TIPOS").registrar_sesion.h(Object.assign({tipo:"registrar_sesion",dia:D,rutina:k,ejercicios:l.map(([id,s])=>({ejercicio_id:id,series:ser(app,id,s)})),hora:null,minutos:null,otra_vez:false,completa:null},mas))).toBe(true);},
      pesos=(app,k)=>{const b=app.w.routineBuckets(k,D),l=b.ent.concat(b.se,b.fin).filter(x=>!x.calienta).map(x=>x.id);return app.w.effList(k,D).filter(id=>l.indexOf(id)>=0&&app.w.iaRegistrable(id));},
      dia=app=>{app.w.show("history");app.w.calPick(D);},boton=app=>app.$$("#histBody button").find(b=>txt(b)==="Añadir series"),
      abre=async app=>{dia(app);const b=boton(app);expect(!!b).toBe(true);toca(app,b);await app.hasta(()=>app.$("#manoGo"),5000,"la hoja");},
      de=(app,id)=>app.$('#manoL .mano[data-id="'+id+'"]'),dice=(app,id)=>txt(de(app,id).querySelector(".optsub")),
      abierto=async(app,id)=>{const e=de(app,id);if(!e.open){e.querySelector("summary").click();await app.hasta(()=>e.open,2000,"que se abra "+id);await app.espera(0);}return e;},
      mas=async(app,id)=>{const e=await abierto(app,id);toca(app,[...e.querySelectorAll("button")].find(b=>txt(b)==="Añadir serie"));return e;},
      pone=(app,i,v)=>{i.value=v;i.dispatchEvent(new app.w.Event("input",{bubbles:true}));},
      guarda=async app=>{toca(app,app.$("#manoGo"));await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"que cierre");await app.espera(30);},
      ent=(app,k)=>app.w.histIndex()[D].find(x=>x.key===k);
    test("la 4.ª serie y un ejercicio olvidado: lo que ya estaba sale escrito y no cambia, se suma en la misma sesión, y Deshacer lo quita",async app=>{
      siembra(app,limpia(F.dueno));await app.w.entCarga();const l=pesos(app,P),[a,b,c]=l.filter(id=>app.w.iaMedida(id)==="peso");
      anota(app,P,[[a,[[80,10],[80,10],[80,9]]],[b,[[40,12],[40,12]]]]);const L0=app.leer("rp_logs"),ra=L0[a].find(r=>r.date===D);Object.assign(ra.sets[2],{rir:1});ra.note="asiento en 4";app.w.jset("rp_logs",L0);
      const antes=foto(),r0=JSON.stringify(ra),h0=ent(app,P);await abre(app);
      expect(txt(app.$("#planTitle"))).toBe("Pierna · "+D.slice(8)+"/"+D.slice(5,7));expect([...app.$$("#manoL .mano")].filter(e=>e.dataset.on==="1").length).toBe(0);
      expect(dice(app,a)).toBe("Ya tiene 3 series: 2 series de 80 kg × 10, 80 kg × 9 (podía 1 más)");expect(dice(app,c)).toBe("Sin apuntar. Toca para añadirlo");
      /* nada escrito, nada que guardar: lo dice y sigue ahi */
      toca(app,app.$("#manoGo"));expect(txt(app.$("#manoErr"))).toBe("Todavía no has añadido nada: toca un ejercicio.");
      const e=await abierto(app,a);expect([e.querySelectorAll(".serya").length,e.querySelectorAll("input").length,e.dataset.on]).toEqual([3,0,"0"]);
      await mas(app,a);expect([...e.querySelectorAll(".sefrow")].map(f=>[txt(f.querySelector("b")),...[...f.querySelectorAll("input")].map(i=>i.value)])).toEqual([["4","80","9"]]);
      pone(app,e.querySelectorAll(".sefrow input")[1],"8");expect(dice(app,a)).toBe("Tenía 3, y añades 80 kg × 8");
      const z=await abierto(app,c);expect(z.dataset.on).toBe("1");const n=z.querySelectorAll(".sefrow").length;[...z.querySelectorAll(".sefrow")].forEach(f=>{const i=f.querySelectorAll("input");pone(app,i[0],"30");pone(app,i[1],"12");});
      expect(foto()).toBe(antes);await guarda(app);
      const L=app.leer("rp_logs"),r=L[a].find(x=>x.date===D),q=L[c].find(x=>x.date===D),h=ent(app,P);
      expect(JSON.stringify(Object.assign({},r,{sets:r.sets.slice(0,3)}))).toBe(r0);expect(r.sets.map(s=>[s.w,s.reps])).toEqual([[80,10],[80,10],[80,9],[80,8]]);expect(new Set(r.sets.map(s=>s.t)).size).toBe(4);
      expect([q.sets.length,q.k,q.t]).toEqual([n,P,r.t]);expect(L[b]).toEqual(L0[b]);
      expect([app.w.histIndex()[D].filter(x=>x.key===P).length,h.iso,h.exDone,h.sets,h.vol]).toEqual([1,h0.iso,3,6+n,h0.vol+640+n*360]);
      expect(txt(app.$("#toast"))).toContain("Series guardadas");expect(L[a].map(x=>x.date)).toEqual(L[a].map(x=>x.date).sort());
      app.$$("#toast button").find(x=>txt(x)==="Deshacer").click();await app.espera(30);expect(foto()).toBe(antes);expect(!!boton(app)).toBe(true);app.reiniciarMemoria();});
    /* HU-141: lo añadido despues llevaba la hora de inicio, y salia en medio como si se hubiera hecho alli */
    test("lo que se añade después va detrás de lo que ya había, y al entrenador no se le dice que se hizo en ese puesto",async app=>{
      siembra(app,limpia(F.dueno));await app.w.entCarga();const [c,b,a,d]=pesos(app,P).filter(id=>app.w.iaMedida(id)==="peso"),ss=[[40,10],[40,9]];
      anota(app,P,[[a,ss],[b,ss]]);const filas=()=>app.w.dayRows(D,P,Date.parse(ent(app,P).iso)).map(r=>r.id),otra=(id,s)=>expect(app.w.entCallado(()=>app.w.manoSuma({D:D,k:P,iso:ent(app,P).iso},app.w.entEjs([{ejercicio_id:id,series:ser(app,id,s)}]).l))).toBe(true);
      expect(filas()).toEqual([a,b]);otra(c,ss);expect(filas()).toEqual([a,b,c]);otra(a,[[40,8]]);expect(filas()).toEqual([a,b,c]);
      expect(app.leer("rp_logs")[a].find(r=>r.date===D).sets.map(s=>s.reps)).toEqual([10,9,8]);
      app.w.eval("sessCommitted=0");expect(app.ev("ENT_TIPOS").corregir_series.h({tipo:"corregir_series",dia:D,rutina:P,ejercicio_id:d,series:ser(app,d,ss),hora:null})).toBe(true);expect(filas()).toEqual([a,b,c,d]);
      const t=app.w.entDiaTxt(D,ent(app,P));expect(t).toContain("en el orden en que se apuntó");expect(t).not.toContain("en que lo hizo");app.reiniciarMemoria();});
    test("completarla la hace contar en la semana y en la racha de semanas, y con una serie de más en cada uno los ejercicios siguen siendo los mismos",async app=>{
      siembra(app,limpia(F.dueno));await app.w.entCarga();const l=pesos(app,E),ss=[[20,10],[20,10],[20,10]],sem=()=>{const m=app.w.gymSessionsByWeek();return m[app.w.wkKey(new Date(D+"T12:00:00"))]||0;},s0=sem();
      anota(app,E,l.slice(0,3).map(id=>[id,ss]));expect([app.w.quedaMedia(ent(app,E)),sem()]).toEqual([true,s0]);const x0=ent(app,E);
      await abre(app);for(const id of l.slice(0,3))await mas(app,id);await guarda(app);let x=ent(app,E);
      expect([x.exBase,x.exBaseDone,x.serBase,x.serBaseDone,x.sets,app.w.quedaMedia(x),sem()]).toEqual([x0.exBase,x0.exBaseDone,x0.serBase,x0.serBaseDone+3,x0.sets+3,true,s0]);
      await abre(app);for(const id of l.slice(3)){const e=await abierto(app,id);[...e.querySelectorAll(".sefrow")].forEach(f=>{const i=f.querySelectorAll("input");if(i.length>1)pone(app,i[0],"20");pone(app,i[i.length-1],"10");});}await guarda(app);x=ent(app,E);
      expect([x.exBase,x.exBaseDone>x0.exBaseDone+3,app.w.quedaMedia(x),sem()]).toEqual([x0.exBase,true,false,s0+1]);app.reiniciarMemoria();});
    test("con historiales al azar, completarla en dos veces deja lo mismo que haberla apuntado entera: entrada, récords, semana y lo que se propone después",async app=>{
      let z=7;const az=n=>{z=(z*1103515245+12345)%2147483648;return Math.floor(z/65536)%n;},mal=[];let cambian=0;
      for(let i=0;i<48;i++){const [k,de0]=[[P,F.dueno],[E,F.dueno],[T,F.dueno],[A,F.madre],[E,F.vacio],[P,F.dosAnos]][i%6],base=limpia(de0);siembra(app,base);if(!i)await app.w.entCarga();
        const l=pesos(app,k),toda=l.filter(()=>az(4)>0).map(id=>[id,Array.from({length:1+az(5)},()=>[10+az(30)*2.5,5+az(12)])]);if(toda.length<2)continue;
        const parte=toda.map(([id,s])=>[id,s.slice(0,az(s.length+1))]).filter(x=>x[1].length);if(!parte.length)parte.push([toda[0][0],toda[0][1].slice(0,1)]);
        const falta=toda.map(([id,s])=>{const p=parte.find(x=>x[0]===id);return [id,s.slice(p?p[1].length:0)];}).filter(x=>x[1].length);
        const ve=()=>{const x=Object.assign({},ent(app,k)),L=app.leer("rp_logs");x.ids=x.ids.slice().sort();x.pr=(x.pr||[]).slice().sort((a,b)=>a.id<b.id?-1:1);delete x.iso;
          return JSON.stringify([Object.keys(x).sort().map(c=>[c,x[c]]),Object.keys(L).sort().map(id=>[id,L[id].map(r=>[r.date,r.k,r.reps,(r.sets||[]).map(s=>[s.w,s.reps,s.a])])]),app.w.gymSessionsByWeek(),app.leer("rp_streak"),app.w.cuentaDe(ent(app,k)),toda.map(([id])=>app.w.todayTarget(k,id))]);};
        anota(app,k,parte);const a=ve(),x=ent(app,k),ejs=app.w.entEjs(falta.map(([id,s])=>({ejercicio_id:id,series:ser(app,id,s)}))).l;
        if(falta.length)expect(app.w.entCallado(()=>app.w.manoSuma({D:D,k:k,iso:x.iso},ejs))).toBe(true);const dos=ve();if(a!==dos)cambian++;
        siembra(app,limpia(de0));anota(app,k,toda);if(ve()!==dos)mal.push([i,k,dos,ve()].join("\n").slice(0,900));}
      app.reiniciarMemoria();expect(mal).toEqual([]);expect(cambian).toBeGreaterThan(30);});
    test("dos sesiones de la misma rutina el mismo día: se completa la que se toca, y la otra no se entera",async app=>{
      siembra(app,limpia(F.dueno));await app.w.entCarga();const [a,b]=pesos(app,P).filter(id=>app.w.iaMedida(id)==="peso");anota(app,P,[[a,[[80,10]]]]);anota(app,P,[[b,[[40,10]]]],{otra_vez:true,hora:"18:00"});
      dia(app);const bt=app.$$("#histBody button").filter(x=>txt(x)==="Añadir series");expect(bt.length).toBe(2);const x=app.w.histIndex()[D].find(e=>e.time==="18:00"),otra=JSON.stringify(app.w.histIndex()[D].find(e=>e.iso!==x.iso));
      toca(app,bt.find(e=>e.getAttribute("onclick").indexOf(x.iso)>0));await app.hasta(()=>app.$("#manoGo"),5000,"la hoja");expect([dice(app,b).indexOf("Ya tiene 1 serie"),de(app,a).dataset.ya]).toEqual([0,undefined]);await mas(app,b);await guarda(app);
      expect(app.w.histIndex()[D].map(e=>[e.iso===x.iso,e.sets]).sort()).toEqual([[false,1],[true,2]]);expect(JSON.stringify(app.w.histIndex()[D].find(e=>e.iso!==x.iso))).toBe(otra);app.reiniciarMemoria();});
    test("no sale hoy, ni en postura, ni en lo de antes de los sellos, y si no cabe lo dice y no se pierde nada",async app=>{
      siembra(app,limpia(F.dueno));await app.w.entCarga();const [a]=pesos(app,P).filter(id=>app.w.iaMedida(id)==="peso");anota(app,P,[[a,[[80,10]]]]);
      dia(app);expect(!!boton(app)).toBe(true);const L=app.leer("rp_logs"),r=L[a].find(x=>x.date===D);delete r.t;app.w.jset("rp_logs",L);app.w.renderHistory();expect(boton(app)).toBe(undefined);
      siembra(app,limpia(F.dueno));anota(app,P,[[a,[[80,10]]]]);const antes=foto(),S=app.w.Storage.prototype.setItem;await abre(app);await mas(app,a);
      try{app.w.Storage.prototype.setItem=function(k,v){if(k==="rp_history")throw new app.w.DOMException("x","QuotaExceededError");return S.call(this,k,v);};toca(app,app.$("#manoGo"));}finally{app.w.Storage.prototype.setItem=S;}
      expect(app.$("#planov").classList.contains("show")).toBe(true);expect(txt(app.$("#manoErr"))).toContain("No cupo en el teléfono");expect(foto()).toBe(antes);await cierra(app,"planov");
      const H=F.fecha(0);siembra(app,limpia(F.dueno,H.split("-").reverse().join("/")));app.w.eval("sessCommitted=0");expect(app.ev("ENT_TIPOS").registrar_sesion.h({tipo:"registrar_sesion",dia:H,rutina:P,ejercicios:[{ejercicio_id:a,series:ser(app,a,[[80,10]])}],hora:null,minutos:null,otra_vez:false,completa:null})).toBe(true);
      app.w.show("history");app.w.calPick(H);expect(app.w.histIndex()[H].some(x=>x.key===P)).toBe(true);expect(boton(app)).toBe(undefined);app.reiniciarMemoria();});
    test("un ejercicio que quedó solo con el visto, al añadirle sus series deja de ser un visto (HU-131)",async app=>{
      siembra(app,limpia(F.dueno));await app.w.entCarga();const [a,b]=pesos(app,P).filter(id=>app.w.iaMedida(id)==="peso");
      anota(app,P,[[a,[[80,10]]],[b,[]]]);const r=()=>app.leer("rp_logs")[b].filter(x=>x.date===D);expect(r().map(x=>[(x.sets||[]).length,!!x.checked])).toEqual([[0,true]]);
      await abre(app);const e=await abierto(app,b),i=e.querySelectorAll("input");pone(app,i[0],"40");pone(app,i[1],"12");await guarda(app);
      expect(r().map(x=>[x.sets[0].w,x.sets[0].reps,"checked" in x])).toEqual([[40,12,false]]);});
    test("«Dejarlo como estaba» y la × de una serie quitan solo lo añadido",async app=>{
      siembra(app,limpia(F.dueno));await app.w.entCarga();const [a,b]=pesos(app,P).filter(id=>app.w.iaMedida(id)==="peso");anota(app,P,[[a,[[80,10],[80,10]]]]);await abre(app);const esta=dice(app,a);
      const e=await mas(app,a);await mas(app,a);expect([...e.querySelectorAll(".sefrow b")].map(txt)).toEqual(["3","4"]);toca(app,e.querySelector(".sefrow .minibtn"));expect([...e.querySelectorAll(".sefrow b")].map(txt)).toEqual(["3"]);
      toca(app,[...e.querySelectorAll("button")].find(x=>txt(x)==="Dejarlo como estaba"));expect([e.dataset.on,e.open,e.querySelectorAll(".sefrow").length,e.querySelectorAll(".serya").length,dice(app,a)]).toEqual(["0",false,0,2,esta]);
      await mas(app,a);toca(app,e.querySelector(".sefrow .minibtn"));expect([e.dataset.on,e.querySelectorAll(".serya").length]).toEqual(["0",2]);
      const f=await abierto(app,b);toca(app,[...f.querySelectorAll("button")].find(x=>txt(x)==="Dejarlo como estaba"));expect([f.dataset.on,dice(app,b)]).toEqual(["0","Sin apuntar. Toca para añadirlo"]);await cierra(app,"planov");app.reiniciarMemoria();});
    test.pintado("a 320 px y con la letra al 200 % la hoja con lo que ya estaba no se sale, y todo se toca con 44 px",async app=>{
      const mal=[];await aCada(app,[[320,640,100],[320,640,200],[390,844,130]],async q=>{siembra(app,limpia(F.dueno));await app.w.entCarga();const [a]=pesos(app,P).filter(id=>app.w.iaMedida(id)==="peso");anota(app,P,[[a,[[80,10],[80,10],[82.5,10]]]]);await abre(app);await mas(app,a);app.quieto();
        const c=app.$("#planBody");if(c.scrollWidth>c.clientWidth+1)mal.push(q+"desborda "+c.scrollWidth+"/"+c.clientWidth+" "+[...c.querySelectorAll("*")].filter(e=>e.getBoundingClientRect().right>c.getBoundingClientRect().right+1).map(e=>e.tagName+"."+e.className+":"+txt(e).slice(0,20)).slice(0,6));
        app.$$("#planBody summary,#planBody button,#planBody .mano[open] input").forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.height<43.5||r.width<(e.matches("input")?40:43.5)))mal.push(q+txt(e)+" "+Math.round(r.width)+"x"+Math.round(r.height));});await cierra(app,"planov");});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
  });

  /* ---------- 3. tantas casillas como series ---------- */
  escenario("La acción a la vista (HU-128) · las casillas de la serie",F.dueno,()=>{
    /* los numeros que dicen las casillas a la vista: «3», «3 y 4», «2 a 5» */
    const dicen=app=>app.$$("#guided .sets>*:not([hidden])").filter(e=>e.matches(".setline,.porhacer")).map(e=>txt(e.querySelector(".n")).replace(/^Serie /,"").split(/ [ya] /).map(Number)).reduce((l,[a,b])=>{for(let i=a;i<=(b||a);i++)l.push(i);return l;},[]);
    test("«Serie 1 de 4» enseña las cuatro, y donde no caben la última dice cuáles faltan: nunca una menos",async app=>{
      const mal=[];let todas=0,juntas=0;const R=app.doc.documentElement.style;R.scrollbarWidth="none";
      await aCada(app,[[320,568,100],[360,740,100],[360,740,130],[375,667,100],[390,844,100],[412,915,100],[844,390,100],[1440,900,100]],async q=>{siembra(app,F.dueno);app.w.openRoutine(E);const EX=app.ev("EX");
        for(const id of app.w.effList(E).filter(id=>EX[id].load!=null&&app.w.dose(E,id).sets>1&&!/hold/.test(EX[id].type)).slice(0,6)){app.ev("sessionLog={}");app.w.startRoutine(id);const n=app.ev("steps.filter(s=>s.id==='"+id+"').length");
          for(let i=0;i<n;i++){app.ev("sessionLog={'"+id+"':Array.from({length:"+i+"},(x,j)=>({w:20,reps:10,t:j+1}))};stepi=steps.findIndex(s=>s.id==='"+id+"'&&s.setNo==="+(i+1)+");renderStep()");app.quieto();
            const d=dicen(app),v=app.$$("#guided .sets>.porhacer:not([hidden])").length;if(!v)continue;   /* sin sitio para ninguna no hay cuenta que descuadre */
            if(String(d)!==String(Array.from({length:n},(x,j)=>j+1)))mal.push(q+id+" serie "+(i+1)+" de "+n+": "+d);if(d.length===app.$$("#guided .sets>*:not([hidden])").length)todas++;else juntas++;}}
        app.ev("sessionLog={}");});
      R.scrollbarWidth="";app.reiniciarMemoria();app.sembrar({});expect(mal.slice(0,8)).toEqual([]);expect([todas>20,juntas>5]).toEqual([true,true]);});
  });

  /* ---------- 4. el descanso se alarga ---------- */
  escenario("La acción a la vista (HU-128) · alargar el descanso",F.dueno,()=>{
    const b30=app=>app.$$("#guided .gctl button").find(b=>txt(b)==="+30 s"),voz=app=>app.texto("#dice"),
      descansa=(app,sec)=>{siembra(app,()=>{const d=F.dueno();delete d.rp_session;d.rp_checks={};return d;});app.w.openRoutine(E);app.w.startRoutine(PB);app.w.renderRest(sec||90);app.quieto();oye(app);},
      quedan=app=>Math.round((app.ev("restEnds")-Date.now())/1000),pon=(app,s)=>app.ev("restEnds=Date.now()+"+s*1000+";tickFn()"),
      arco=app=>1-parseFloat(app.$("#rarc").style.strokeDashoffset)/(2*Math.PI*90);
    test("«+30 s» suma treinta a lo que queda sin volver a empezar: la cifra, el anillo, el pitido y el aviso del final van con la hora nueva",app=>{
      descansa(app);const paso=app.ev("stepi"),fig=app.$("#guided .gsig"),reloj=app.ev("tId"),an=app.$("#guided .ring.rest");pon(app,40);expect(app.texto("#rv")).toBe("40");
      const l=[],f=app.w.scheduleRestNotif;app.w.scheduleRestNotif=ms=>l.push(Math.round(ms/1000));try{toca(app,b30(app));}finally{app.w.scheduleRestNotif=f;}
      expect([quedan(app),app.texto("#rv"),app.texto("#guided .ring.rest .val span"),l]).toEqual([70,"1:10","minutos",[70]]);expect(Math.abs(arco(app)-70/120)).toBeLessThan(.02);
      expect([app.ev("stepi"),app.$("#guided .gsig")===fig,app.ev("tId")===reloj,app.$("#guided .ring.rest")===an,app.doc.activeElement===b30(app)]).toEqual([paso,true,true,true,true]);
      expect(voz(app)).toBe("30 segundos más: quedan 70 segundos");
      /* otra vez, y desde los ultimos segundos: vuelve a contar 10 y a pitar */
      pon(app,9);expect(voz(app)).toBe("Quedan 9 segundos");pon(app,3);expect([app.$("#guided .ring.rest").matches(".last"),app.ev("ticR")]).toEqual([true,3]);toca(app,b30(app));
      expect([quedan(app),app.$("#guided .ring.rest").matches(".last"),app.ev("ticR"),app.ev("diezV")]).toEqual([33,false,4,false]);pon(app,10);expect(voz(app)).toBe("Quedan 10 segundos");
      /* y se acaba como siempre */
      pon(app,-.01);expect([app.ev("stepi"),app.$("#guided .ring.rest")]).toEqual([paso+1,null]);app.reiniciarMemoria();app.sembrar({});});
    test("es solo esa vez: no cambia la rutina ni lo guardado, y pasados los diez minutos ya no se ofrece",app=>{
      descansa(app);const antes=app.foto();toca(app,b30(app));toca(app,b30(app));expect(quedan(app)).toBe(150);expect(app.foto()).toEqual(antes);
      pon(app,565);toca(app,b30(app));expect([quedan(app),b30(app).hidden]).toEqual([595,true]);pon(app,560);expect(b30(app).hidden).toBe(false);
      const s=app.ev("stepi");app.w.skipRest();expect(app.ev("stepi")).toBe(s+1);expect(app.w.doseHoy(E,PB).rest).toBe(app.w.dose(E,PB).rest);app.reiniciarMemoria();app.sembrar({});});
    test.pintado("se ve sin desplazar, mide 44 px y no se pega a «Saltar descanso», del teléfono pequeño con letra grande al computador",async app=>{
      const mal=[];await aCada(app,[[320,568,100],[320,640,130],[360,640,130],[360,740,130],[390,844,100],[844,390,100],[667,375,100],[820,1180,100],[1440,900,100]],async q=>{descansa(app,180);const b=b30(app),r=b.getBoundingClientRect(),s=app.$("#guided .gbtn.rest").getBoundingClientRect(),a=app.$("#guided .ring.rest").getBoundingClientRect();
        if(r.height<43.5||r.width<43.5)mal.push(q+"mide "+Math.round(r.width)+"x"+Math.round(r.height));
        if(r.top<0||r.bottom>s.top-7&&r.right>s.left&&r.left<s.right)mal.push(q+"no se ve entero o toca la barra: "+[r.top,r.bottom,s.top].map(Math.round));
        /* del centro del circulo al punto mas cercano del boton */
        const X=(a.left+a.right)/2,Y=(a.top+a.bottom)/2,dx=X-Math.max(r.left,Math.min(X,r.right)),dy=Y-Math.max(r.top,Math.min(Y,r.bottom));if(Math.hypot(dx,dy)<a.width/2+2)mal.push(q+"pisa el anillo");
        const t=app.$("#guided .phaselab"),g=app.doc.createRange();g.selectNodeContents(t);const L=g.getBoundingClientRect();if(L.right>r.left-4&&L.bottom>r.top&&L.top<r.bottom)mal.push(q+"pisa «Descanso»");const c=app.doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!b.contains(c))mal.push(q+"algo lo tapa");});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
  });

  /* ---------- 5. «¿Menos tiempo?» con un punto medio ---------- */
  escenario("La acción a la vista (HU-128) · «¿Menos tiempo?» en una rutina larga",Fixtures.largo(F.dueno),()=>{
    test("una de más de una hora ofrece 60: cabe, se queda con más que la de 45 y es la misma regla; una de menos, no",async app=>{
      const D=()=>{const d=F.dueno();delete d.rp_session;d.rp_checks={};return d;};let largas=0;
      for(const k of [E,T,P]){siembra(app,D);const M=app.w.estMinutes(k,null),n=rc=>app.w.effList(k,undefined,undefined,rc),ser=rc=>n(rc).reduce((a,id)=>a+app.w.doseHoy(k,id,null,rc).sets,0);if(M>60)largas++;
        app.w.openRoutine(k);oye(app);app.$("#menosT").click();await app.espera(320);const l=app.$$("#planBody .planopt").map(txt);expect([k,l.map(t=>t.split(" min")[0])]).toEqual([k,["60","45","30","20"].filter(x=>+x<M)]);
        const a=app.w.calculaRecorte(k,60),b=app.w.calculaRecorte(k,45);expect([k,app.w.estMinutes(k,a)<=60,app.w.estMinutes(k,a)>app.w.estMinutes(k,b),ser(a)>ser(b),n(b).every(id=>n(a).indexOf(id)>=0),app.w.sinSuEjercicio(k,a)]).toEqual([k,true,true,true,true,[]]);
        toca(app,app.$$("#planBody .planopt").find(x=>txt(x).indexOf("60 min")===0));await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"que cierre");await app.espera(40);
        expect([app.leer("rp_session").recorte.min,app.w.estMinutes(k)<=60]).toEqual([60,true]);expect(app.texto("#routine .subttl")).toContain("Recortado hoy");
        /* se guarda, vuelve a leerse y se deshace como las otras */
        app.reiniciarMemoria();expect(app.w.recorteDe(app.w.sesionDe(k)).min).toBe(60);expect(app.w.ponRecorte(k)).toBe(true);expect(app.w.estMinutes(k)).toBe(M);}
      expect(largas).toBe(3);siembra(app,()=>{const d=F.madre();delete d.rp_session;d.rp_checks={};return d;});expect(app.w.opcionesRecorte(A).map(x=>x.min)).toEqual([20]);app.reiniciarMemoria();app.sembrar({});});
  });

  /* ---------- 6. la pregunta del musculo, sin nada encima ---------- */
  escenario("La acción a la vista (HU-128) · crear un ejercicio sin decir el músculo",F.dueno,()=>{
    test.pintado("al tocar «Crear», «¿Qué músculo trabaja más?» y sus opciones quedan a la vista y nada las tapa",async app=>{
      const mal=[];await aCada(app,[[360,740,130],[320,640,200],[390,844,100],[1440,900,100]],async(q,w,pc)=>{siembra(app,F.dueno);app.w.openRoutine(E);app.w.openAddEx(E);app.w.openCustomForm(E);await app.w.bibCarga();await app.espera(90);   /* al abrir, el foco va al nombre */
        const n=app.$("#cx_name");n.value="Press hammer";n.dispatchEvent(new app.w.Event("input",{bubbles:true}));const c=app.$("#swapov .ovcard");c.scrollTop=0;
        toca(app,app.$$("#swapBody .btn").find(b=>/^Crear/.test(txt(b))));await app.espera(120);app.quieto();
        const B=app.$$("#cx_pide .mchip"),pr=app.$("#cx_pideT"),k=c.getBoundingClientRect();if(B.length!==4)mal.push(q+B.length+" opciones");
        /* al 200 % en 320 px las cuatro no caben entre la cabecera y el pie: la pregunta y la primera, si */
        [pr,app.$("#cx_pide .optsub"),...B.slice(0,pc>150?1:4)].forEach(e=>{const r=e.getBoundingClientRect(),y=[r.top+3,(r.top+r.bottom)/2,r.bottom-3];if(r.top<k.top||r.bottom>k.bottom||y.some(v=>{const x=app.doc.elementFromPoint(r.left+Math.min(20,r.width/2),v);return !x||!app.$("#cx_pide").contains(x);}))mal.push(q+"no se ve «"+txt(e)+"»");});
        const t=app.$("#toast");if(t.classList.contains("show"))mal.push(q+"sale el aviso «"+txt(t)+"»");
        B[0].click();await app.hasta(()=>!app.$("#swapov").classList.contains("show"),3000,"que se cree");expect(Object.values(app.leer("rp_custom")).map(x=>[x.name,x.zona]).pop()).toEqual(["Press hammer","pecho"]);await app.espera(60);});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
  });

  /* ---------- 7. deshacer la semana armada con el boton del entrenador oculto ---------- */
  escenario("La acción a la vista (HU-128) · deshacer la semana armada más tarde",F.dueno,()=>{
    const D=o=>()=>{const d=F.dueno();delete d.rp_session;d.rp_checks={};return Object.assign(d,o);},
      rp=()=>{const o={};Object.keys(localStorage).filter(k=>k.indexOf("rp_")===0&&k!=="rp_ui_racha").sort().forEach(k=>{o[k]=localStorage.getItem(k);});return o;},
      fila=app=>app.$("#ajCambios"),hoja=(app,id)=>app.$("#"+id).classList.contains("show"),
      aplica=async app=>{app.w.openNueva();await app.w.armaAbre();oye(app);app.w.arHaz();toca(app,app.$("#arCard .acc .btn"));await app.hasta(()=>app.$("#arCard .entest"),3000,"que quede hecho");};
    test("con el botón del entrenador oculto, cerrada la hoja sigue habiendo salida: Ajustes, «Últimos cambios», y queda todo como estaba",async app=>{
      siembra(app,D({ia_ajustes:{sinBoton:true}}));app.w.entBotones();app.ajuste();expect(fila(app)).toBe(null);app.w.show("home");app.w.weekStats();app.w.apuntaPlan();   /* la meta de esta semana se apunta al mirarla, y el plan, al abrir la app */
      const antes=rp();await aplica(app);
      expect(txt(app.$("#planBody .hint"))).toBe("Para deshacerlo más tarde: Ajustes, «Últimos cambios».");await cierra(app,"planov");expect(rp()).not.toEqual(antes);
      expect(app.$$(".entrb,.entr").filter(b=>b.offsetParent).length).toBe(0);app.ajuste();expect(txt(fila(app))).toBe("Últimos cambios 1 aplicado");
      /* tambien al volver otro dia: la app abre de nuevo, sin entrenador.js cargado todavia */
      toca(app,fila(app));await app.hasta(()=>app.$("#entLog .enthist"),5000,"los cambios");expect(txt(app.$("#entTitle"))).toBe("Últimos cambios");expect(txt(app.$("#entLog"))).toMatch(/^Tu semana, con \d rutinas? nuevas?/);expect(txt(app.$("#entLog"))).not.toContain("ha costado");
      toca(app,[...app.$$("#entLog button")].find(b=>txt(b)==="Deshacer"));const q=rp();expect(Object.keys(Object.assign({},q,antes)).filter(k=>q[k]!==antes[k]).map(k=>[k,antes[k],q[k]])).toEqual([]);expect(txt(app.$("#entLog"))).toContain("Todavía no has aplicado ninguno.");
      toca(app,[...app.$$("#entLog button")].find(b=>txt(b)==="Cerrar"));await app.hasta(()=>!hoja(app,"entov"),3000,"que cierre");await app.espera(40);expect([app.activa(),fila(app)]).toEqual(["settings",null]);app.reiniciarMemoria();app.sembrar({});});
    test("con el botón a la vista no se repite en Ajustes: está en el entrenador",async app=>{
      siembra(app,D());app.w.entBotones();await aplica(app);expect(txt(app.$("#planBody .hint"))).toBe("Para deshacerlo más tarde: Entrenador, «Cambios».");await cierra(app,"planov");app.ajuste();expect(fila(app)).toBe(null);
      await app.w.entHabla();app.w.entPanel(true);expect(txt(app.$("#entLog"))).toContain("ha costado");expect([...app.$$("#entLog button")].some(b=>txt(b)==="Volver")).toBe(true);await cierra(app,"entov");app.reiniciarMemoria();app.sembrar({});});
  });
})();
