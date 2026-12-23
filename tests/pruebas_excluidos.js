/* HU-18 · No volver a proponer: tu lista de ejercicios que no haces.
   rp_excluidos {id:{date,motivo}} es la unica lista; lo que hubiera en
   rp_prefs.evitar («No proponer» del asistente) se lee como parte de ella.
   La lista se aplica al leer la rutina: nada se reescribe, nada de lo hecho se
   pierde y todo se deshace. */
(function(){
  const F=Fixtures,HOY=F.fecha(0),AYER=F.fecha(1);
  const B="salud_fuerza_b",A="salud_fuerza_a",T="gym_tiron",E="gym_empuje";
  const RM="remo_maquina",RP="remo_polea",RI="remo_invertido",RMR="peso_muerto_rumano_db",RDB="remo_db",PB="press_banca_db",FX="flexiones";
  const VETOS=["remo_db","remo_inclinado","peso_muerto_rumano_db","encogimientos_db"];
  const lista=(...l)=>Object.fromEntries(l.map(id=>[id,{date:AYER,motivo:"gusto"}]));
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const ids=(app,k,t)=>app.w.effList(k,t),ocultos=(app,k)=>app.w.routineBuckets(k).ocu.map(x=>x.id);
  const siembra=(app,D,ex)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;if(ex)d.rp_excluidos=ex;app.sembrar(d);app.w.mergeCustom();return d;};
  /* la madre sin su sesion de hoy a medias */
  const madre=()=>{const D=F.madre();delete D.rp_session;delete D.rp_checks;return D;};
  const boton=(app,t,raiz)=>app.$$((raiz||"#guided")+" button").find(b=>txt(b)===t);
  const NO="No volver a proponer",VOLVER="Volver a incluir";
  const abre=(app,D,k,id,ex)=>{siembra(app,D,ex);app.w.openRoutine(k);app.w.startRoutine(id);expect(app.ev("steps[stepi].id")).toBe(id);};
  const paso=app=>[app.ev("steps[stepi].id"),app.ev("steps[stepi].setNo")];
  const reps=(app,id)=>((app.leer("rp_session")||{log:{}}).log[id]||[]).map(x=>x.w+"x"+x.reps);
  const registra=async(app,w,r)=>{app.ev("curW="+w+";curReps="+r);app.w.renderStep(true);await app.espera(320);app.calma();const i=app.ev("stepi");app.$("#guided .gbtn.go").click();
    await app.hasta(()=>app.$("#guided .ring.rest")||app.ev("stepi")!==i,3000,"el descanso o el paso siguiente");if(app.$("#guided .ring.rest"))app.w.skipRest();};
  const hoja=app=>app.$("#swapov").classList.contains("show"),sinHoja=app=>app.hasta(()=>!hoja(app),3000,"que se cierre la hoja");
  /* desde la ficha del ejercicio de ahora: abre la hoja y acepta; devuelve lo que decia */
  const ficha=app=>{app.abreMas();app.$("#masBody .exinfo").open=true;return boton(app,NO,"#masBody .exinfo");};
  const excluye=async app=>{await app.espera(320);ficha(app).click();expect(app.$("#masov.show")).toBe(null);
    expect(hoja(app)).toBe(true);await app.espera(320);const t=txt(app.$("#swapBody")),b=boton(app,NO,"#swapBody");if(!b)throw new Error("no se puede excluir: "+t);
    b.click();await sinHoja(app);await app.hasta(()=>app.$("#toast .tact"),3000,"el aviso con Deshacer");await app.espera(620);return t;};
  const deshaz=async app=>{await app.espera(620);expect(!!app.$("#toast.show .tact")).toBe(true);app.$("#toast .tact").click();await app.espera(620);};
  const fila=(app,id)=>app.$('#routine .ex:not(.off)[data-ex="'+id+'"]');
  const sinSitio=async(app,fn)=>{const S=app.w.Storage.prototype,orig=S.setItem;S.setItem=function(){throw new app.w.DOMException("sin espacio","QuotaExceededError");};
    try{await fn();}finally{S.setItem=orig;}};
  async function exportar(app){const n=app.w.__descargas.length;app.w.exportData();
    await app.hasta(()=>app.w.__descargas.length>n&&app.w.__descargas[n].texto!=null,5000,"el archivo de la copia");return app.w.__descargas[n].texto;}
  async function importar(app,t){app.sembrar({});app.reiniciarMemoria();
    app.w.importData({files:[new app.w.File([t],"copia.json",{type:"application/json"})],value:"copia.json"});await app.cargo();await app.espera(60);}
  /* la lista de una rutina sin excluidos, con su regla escrita aqui aparte:
     calentamiento, entrenamiento (y agregados) y secundario, con los cambios */
  const deV35=(app,k)=>{const r=app.ev("ROUTINES")[k],EX=app.ev("EX"),sw=(app.leer("rp_swaps")||{})[k]||{},ex=(app.leer("rp_extras")||{})[k]||[],
      l=r.list.map(o=>({o:o,id:sw[o]||o})),cal=x=>(r.warm||[]).indexOf(x.o)>=0||EX[x.id].tag==="calent",sec=x=>!cal(x)&&(r.secondary||[]).indexOf(x.o)>=0;
    return [].concat(l.filter(cal).map(x=>x.id),l.filter(x=>!cal(x)&&!sec(x)).map(x=>x.id),ex.filter(id=>EX[id]&&!l.some(x=>x.id===id)),l.filter(sec).map(x=>x.id));};
  const TODAS=app=>Object.keys(app.ev("ROUTINES"));

  escenario("Ejercicios que no haces · la rutina, los cambios y la cuenta (HU-18)",F.dueno,()=>{
    test("sin alternativa, el excluido no sale en la rutina y queda como oculto; con ella, su sitio lo ocupa la alternativa",app=>{
      siembra(app,madre);const antes=ids(app,B);expect(antes).toContain(RDB);
      siembra(app,madre,lista(RDB));
      expect(app.ev("ROUTINES")[B].swaps[RDB]).toBe(undefined);
      expect(ids(app,B)).toEqual(antes.filter(x=>x!==RDB));expect(ocultos(app,B)).toEqual([RDB]);
      /* remo con banda declara el inclinado */
      siembra(app,madre,lista("remo_banda"));
      expect(ids(app,B)).toEqual(antes.map(x=>x==="remo_banda"?"remo_inclinado":x));expect(ocultos(app,B)).toEqual([]);
      /* en Tiron: la primera, si no la segunda, y si tampoco, oculto */
      siembra(app,F.dueno);const t=ids(app,T);
      siembra(app,F.dueno,lista(RM));expect(ids(app,T)).toEqual(t.map(x=>x===RM?RP:x));
      siembra(app,F.dueno,lista(RM,RP));expect(ids(app,T)).toEqual(t.map(x=>x===RM?RI:x));
      siembra(app,F.dueno,lista(RM,RP,RI));expect(ids(app,T)).toEqual(t.filter(x=>x!==RM));expect(ocultos(app,T)).toEqual([RM]);
      app.reiniciarMemoria();});
    test("un cambio que ya tenías a otra válida se respeta, y excluida esa vuelve el original",app=>{
      const D=()=>Object.assign(F.dueno(),{rp_swaps:{[T]:{[RM]:RI}}});
      siembra(app,D);const con=ids(app,T);expect(con).toContain(RI);
      siembra(app,D,lista(RM));expect(ids(app,T)).toEqual(con);
      siembra(app,D,lista(RI));expect(ids(app,T)).toEqual(con.map(x=>x===RI?RM:x));
      siembra(app,D,lista(RI,RM));expect(ids(app,T)).toEqual(con.map(x=>x===RI?RP:x));
      expect(app.leer("rp_swaps")).toEqual({[T]:{[RM]:RI}});app.reiniciarMemoria();});
    test("en todas las rutinas: excluir uno nunca lo deja en la lista, ni repite ejercicio, ni mueve a los demás",app=>{
      siembra(app,F.dueno);const EX=app.ev("EX");let n=0;
      TODAS(app).forEach(k=>{siembra(app,F.dueno);const l=ids(app,k);
        l.forEach(id=>{app.w.jset("rp_excluidos",lista(id));const d=ids(app,k),nuevos=d.filter(x=>l.indexOf(x)<0),i=l.indexOf(id);n++;
          expect([k,id,d.indexOf(id),new Set(d).size,nuevos.length<=1]).toEqual([k,id,-1,d.length,true]);
          if(nuevos.length)expect([k,id,d.filter(x=>x!==nuevos[0]).concat(ocultos(app,k))]).toEqual([k,id,l.filter(x=>x!==id)]);
          else expect([k,id,d,ocultos(app,k)]).toEqual([k,id,l.filter(x=>x!==id),[id]]);
          expect(app.w.buildSteps(k).some(s=>s.id===id)).toBe(false);expect(i>=0&&!!EX[id]).toBe(true);});});
      expect(n).toBeGreaterThan(90);app.reiniciarMemoria();});
    test("la alternativa que ya está en la rutina no se duplica: el excluido queda oculto",app=>{
      const PI="pec_deck_inverso",RF="reverse_fly";
      siembra(app,Object.assign(F.dueno(),{rp_extras:{[T]:[RF]}}),lista(PI));
      expect(ids(app,T).filter(x=>x===RF)).toHaveLength(1);expect(ids(app,T)).not.toContain(PI);expect(ocultos(app,T)).toEqual([PI]);
      siembra(app,Object.assign(F.dueno(),{rp_extras:{}}),lista(PI));expect(ids(app,T)).toContain(RF);expect(ocultos(app,T)).toEqual([]);
      app.reiniciarMemoria();});
    test("dos excluidos con la misma alternativa: la toma el primero, y el segundo pasa a la siguiente o queda oculto",app=>{
      /* hoy ninguna rutina declara la misma para dos huecos: se declara aqui */
      siembra(app,F.vacio);const R=app.ev("ROUTINES")[T],guarda=R.swaps,l=ids(app,T),a=RM,b="pec_deck_inverso",X=RP;expect([l.indexOf(a)>=0&&l.indexOf(b)>l.indexOf(a),l.indexOf(X)]).toEqual([true,-1]);
      const con=(sa,sb,...ex)=>{R.swaps=Object.assign({},guarda,{[a]:sa,[b]:sb});app.w.jset("rp_excluidos",lista(...ex));return [ids(app,T),ocultos(app,T)];},
        da=(x,y)=>l.map(z=>z===a?x:z===b?y:z).filter(Boolean);
      try{
        expect(con([X],[X],a,b)).toEqual([da(X,null),[b]]);
        expect(con([X],[X,RI],a,b)).toEqual([da(X,RI),[]]);
        /* solo uno de los dos: la toma el que toque, y el otro sigue en su sitio */
        expect(con([X],[X],a)).toEqual([da(X,b),[]]);expect(con([X],[X],b)).toEqual([da(a,X),[]]);
        /* con la comun tambien excluida, ninguno */
        expect(con([X],[X],a,b,X)).toEqual([da(null,null),[a,b]]);
        /* si ya esta en el hueco del otro por un cambio, el primero no se la quita; y con ese original excluido, tampoco vuelve */
        app.w.jset("rp_swaps",{[T]:{[b]:X}});expect(con([X],[X],a)).toEqual([da(null,X),[a]]);expect(con([X],[X],a,b)).toEqual([da(null,X),[a]]);
        /* los dos cambiados a la misma: el segundo hueco vuelve a su original, salvo que este excluido */
        app.w.jset("rp_swaps",{[T]:{[a]:X,[b]:X}});expect(con([X],[X])).toEqual([da(X,b),[]]);expect(con([X],[X],b)).toEqual([da(X,null),[b]]);expect(con([X],[X,RI],b)).toEqual([da(X,RI),[]]);
        /* y excluida la comun, cada uno vuelve al suyo */
        expect(con([X],[X],X)).toEqual([l,[]]);
        /* a mano tampoco se ofrece en el hueco del segundo la que tomo el primero */
        localStorage.removeItem("rp_swaps");con([X],[X],a,b);expect([app.w.candidatosCambio(T,b).indexOf(X),app.w.opcionesCambio(T,b).indexOf(X)]).toEqual([-1,-1]);
      }finally{R.swaps=guarda;app.reiniciarMemoria();}});
    test("la vuelta al original no resucita un excluido: si el cambio ya sale en otro hueco, entra su alternativa o queda oculto",app=>{
      /* remo en maquina cambiado al jalon, que sigue en su sitio: el hueco es del remo */
      const D=()=>Object.assign(F.dueno(),{rp_swaps:{[T]:{[RM]:"jalon_pecho"}}});
      siembra(app,D);const l=ids(app,T);expect([l.indexOf(RM)>=0,l.filter(x=>x==="jalon_pecho").length]).toEqual([true,1]);
      siembra(app,D,lista(RM));expect(ids(app,T)).toEqual(l.map(x=>x===RM?RP:x));
      siembra(app,D,lista(RM,RP,RI));expect(ids(app,T)).toEqual(l.filter(x=>x!==RM));expect(ocultos(app,T)).toEqual([RM]);
      /* y si el excluido es el jalon, el remo sigue en el suyo y no se repite nada */
      siembra(app,D,lista("jalon_pecho"));const d=ids(app,T);expect(d.filter(x=>x===RM)).toHaveLength(1);expect(d).not.toContain("jalon_pecho");expect(new Set(d).size).toBe(d.length);
      /* un ejercicio propio borrado: vuelve el original, y si esta excluido, no */
      const P=()=>Object.assign(F.dueno(),{rp_custom:Object.assign(F.dueno().rp_custom,{c_uno:{name:"Remo de prueba",type:"reps",load:true,sets:3,reps:10,del:true}}),rp_swaps:{[T]:{[RM]:"c_uno"}}});
      siembra(app,P);expect(ids(app,T)).toContain(RM);siembra(app,P,lista(RM));expect(ids(app,T)).toEqual(l.map(x=>x===RM?RP:x));app.reiniciarMemoria();});
    test("la alternativa de un excluido nunca es la de otro hueco, ni hoy ni en el programa: se mire como se mire, cada hueco sale o queda oculto",app=>{
      siembra(app,F.dueno);const R=app.ev("ROUTINES");let n=0;
      TODAS(app).forEach(k=>{const sw=R[k].swaps||{},os=R[k].list.filter(o=>sw[o]&&sw[o].length),L=R[k].list;
        os.forEach((o,i)=>{sw[o].concat(L[(i+1)%L.length]).forEach((x,j)=>{
          /* el hueco o cambiado a x, hoy o para siempre, y excluidos por turnos los demas de dos en dos */
          [false,true].forEach(hoy=>{const base=()=>{const D=F.vacio();if(hoy)D.rp_session={v:1,key:k,date:HOY,startedAt:F.momento(0,11,0).getTime(),lastAt:1,stepi:0,src:"guided",log:{},swapHoy:{[o]:x}};
              else D.rp_swaps={[k]:{[o]:x}};return D;};
            siembra(app,base);const sin=app.w.filasDe(k),de=y=>app.w.huecoDe(y),pr=app.w.filasDe(k,"9999-12-31");
            [[o],[x],[o,x],[os[(i+1)%os.length],o],[os[(i+1)%os.length],x],[os[(i+1)%os.length],os[(i+2)%os.length]]].forEach(ex=>{n++;app.w.jset("rp_excluidos",lista(...ex));
              const q=JSON.stringify([k,o,x,hoy,ex]),con=app.w.filasDe(k),ocu=app.w.routineBuckets(k).ocu,d=con.map(y=>y.id);
              expect([q,d.filter(y=>ex.indexOf(y)>=0),new Set(d).size]).toEqual([q,[],d.length]);
              expect([q,con.concat(ocu).map(de).sort()]).toEqual([q,sin.map(de).sort()]);
              /* los que no se excluyen, en su sitio y con el mismo ejercicio */
              sin.filter(y=>ex.indexOf(y.id)<0).forEach(y=>expect([q,(con.find(z=>de(z)===de(y))||{}).id]).toEqual([q,y.id]));
              con.filter(y=>y.por).forEach(y=>expect([q,y.id,sin.concat(pr).filter(z=>z.id===y.id&&de(z)!==de(y)).length]).toEqual([q,y.id,0]));});});});});});
      expect(n).toBeGreaterThan(300);app.reiniciarMemoria();});
    test("un agregado y un opcional excluidos tampoco salen, y lo agregado sigue agregado",app=>{
      const D=siembra(app,F.dueno,lista("curl_concentrado"));expect(ids(app,T)).not.toContain("curl_concentrado");expect(ocultos(app,T)).toEqual(["curl_concentrado"]);
      expect(app.leer("rp_extras")).toEqual(D.rp_extras);
      siembra(app,F.dueno,lista("press_frances"));app.w.openRoutine(E);
      expect(app.$('#routine .ex.off[data-ex="reverse_fly"]')).toBeTruthy();expect(app.$('#routine [data-ex="press_frances"]')).toBe(null);
      app.reiniciarMemoria();});
    test("ni «Agregar ejercicio» ni «Cambiar ejercicio» ofrecen nunca uno excluido, en ninguna rutina ni hueco",app=>{
      siembra(app,F.dueno);const R=app.ev("ROUTINES"),EX=app.ev("EX");let n=0;
      TODAS(app).forEach(k=>{siembra(app,F.dueno);app.w.openRoutine(k);
        const alts=[].concat(...Object.values(R[k].swaps||{})),cat=Object.keys(EX).filter((id,i)=>i%4===0),ex=[...new Set(alts.concat(cat,VETOS))];
        app.w.jset("rp_excluidos",lista(...ex));app.w.openAddEx(k);
        const html=app.$("#addList").innerHTML;ex.forEach(id=>expect([k,id,html.indexOf("'"+id+"'")]).toEqual([k,id,-1]));
        expect(app.$$("#addList .planopt").length).toBeGreaterThan(20);
        R[k].list.concat(app.w.extrasOn(k)).forEach(o=>{n++;
          expect([k,o,app.w.candidatosCambio(k,o).filter(id=>ex.indexOf(id)>=0)]).toEqual([k,o,[]]);
          expect([k,o,app.w.opcionesCambio(k,o).filter(id=>ex.indexOf(id)>=0)]).toEqual([k,o,[]]);
          app.w.pintaCambio(k,o);expect([k,o,app.$$("#swapBody .planopt").filter(f=>ex.indexOf(f.dataset.ex)>=0).length]).toEqual([k,o,0]);});
        app.$("#swapov").classList.remove("show");});
      expect(n).toBeGreaterThan(90);app.reiniciarMemoria();});
    test("buscando uno excluido en «Agregar ejercicio», dice dónde está en vez de «Nada con»",app=>{
      siembra(app,F.dueno,lista("curl_concentrado"));app.w.openRoutine(E);app.w.openAddEx(E);
      app.$("#addq").value=app.ev("EX.curl_concentrado.name");app.w.addExList(E);
      expect(txt(app.$("#addList"))).toContain("Ejercicios que no haces");expect(txt(app.$("#addList"))).not.toContain("Nada con");
      app.$("#addq").value="zzzz";app.w.addExList(E);expect(txt(app.$("#addList"))).toContain("Nada con");
      app.$("#swapov").classList.remove("show");app.reiniciarMemoria();});
    test("los pasos, los minutos y el total guardado salen de la lista ya filtrada: con todo lo visible hecho, la sesión cuenta en la semana",app=>{
      siembra(app,madre);const min=app.w.estMinutes(B),base=app.w.cuentaBase(B,[]).exBase,sem=app.w.gymSessionsByWeek()[app.w.wkKey(new app.w.Date())]||0;
      /* cinco de los principales, fuera: contandolos, lo visible no llegaria al 60 % */
      const EX=app.ev("EX"),R=app.ev("ROUTINES")[B],fuera=R.list.filter(id=>R.warm.indexOf(id)<0&&EX[id].tag!=="calent"&&!(R.swaps||{})[id]).slice(0,5);
      expect(fuera).toHaveLength(5);expect(base-fuera.length<app.w.minimoSemana(base)).toBe(true);
      siembra(app,madre,lista(...fuera));const l=ids(app,B);
      expect(l.filter(id=>fuera.indexOf(id)>=0)).toEqual([]);expect(app.w.buildSteps(B).filter(s=>fuera.indexOf(s.id)>=0)).toEqual([]);
      expect([...new Set(app.w.buildSteps(B).map(s=>s.id))]).toEqual(l);expect(app.w.estMinutes(B)).toBeLessThan(min);
      l.forEach(id=>app.w.markCheck(B,id,true));const r=app.w.finishSession(B,"sheet");expect(!!r&&!r.lleno).toBe(true);
      const h=app.leer("rp_history")[0];expect([h.exDone,h.exTotal,h.exBase,h.exBaseDone]).toEqual([l.length,l.length,base-5,base-5]);
      expect(app.w.aMedias(h)).toBe(false);expect(app.w.gymSessionsByWeek()[app.w.wkKey(new app.w.Date())]).toBe(sem+1);
      app.reiniciarMemoria();});
    test("excluir algo que ya hiciste no quita una semana que contaba: dos medias sesiones del mismo día siguen juntas",app=>{
      const wk=app.w.wkKey(new app.w.Date());
      [[E,"press_hombro_db"],[T,RM]].forEach(([k,id])=>{
        siembra(app,F.vacio);const b=app.w.routineBuckets(k),base=b.ent.concat(b.se).map(x=>x.id),min=app.w.minimoSemana(base.length),hechos=[id].concat(base.filter(x=>x!==id)).slice(0,min);
        const d=new app.w.Date(),h=(l,i)=>{const s=new app.w.Date(d.getTime()-i*60000);return Object.assign({key:k,name:k,iso:s.toISOString(),date:HOY.split("-").reverse().join("/"),time:"12:00",
          sets:1,vol:1,exDone:l.length,exTotal:base.length,exBase:base.length,exBaseDone:l.length,ids:l});};
        app.w.jset("rp_history",[h(hechos.slice(0,2),0),h(hechos.slice(2),90)]);
        expect([k,app.w.gymSessionsByWeek()[wk]]).toEqual([k,1]);
        app.w.jset("rp_excluidos",{[id]:{date:HOY,motivo:"gusto"}});expect(ids(app,k)).not.toContain(id);
        expect([k,app.w.gymSessionsByWeek()[wk]]).toEqual([k,1]);});
      app.reiniciarMemoria();});
    /* al reves: cerrada en dos medias sesiones con uno excluido (y otro en su
       sitio, o sin nadie), volver a incluirlo borraba desde cuando lo estuvo y la
       semana, medida con la lista de siempre, dejaba de llegar */
    test("volver a incluir uno no descuenta una semana ya cerrada en dos medias sesiones, ni al ir y volver la copia; si se borra una mitad, sí",async app=>{
      const ayer=F.momento(1,18,0),wk=app.w.wkKey(ayer),sem=()=>app.w.gymSessionsByWeek()[wk]||0,G=x=>x.key+"|"+x.date;
      for(const [k,id,donde] of [[T,RM,"rp_excluidos"],[E,"press_hombro_db","rp_excluidos"],[T,RM,"evitar"]]){
        const quita=D=>{if(donde==="evitar")D.rp_prefs=Object.assign({},D.rp_prefs,{evitar:[id]});else D.rp_excluidos={[id]:{date:F.fecha(9),motivo:"gusto"}};return D;};
        siembra(app,()=>quita(F.vacio()));
        const b=app.w.routineBuckets(k,AYER),base=b.ent.concat(b.se),otro=(base.find(x=>x.por===id)||{}).id,min=app.w.minimoSemana(base.length),
          hechos=(otro?[otro]:[]).concat(base.map(x=>x.id).filter(x=>x!==otro)).slice(0,min);
        const h=(l,i)=>({key:k,name:k,iso:new app.w.Date(ayer.getTime()-i*60000).toISOString(),date:AYER.split("-").reverse().join("/"),time:"12:00",
          sets:1,vol:1,exDone:l.length,exTotal:base.length,exBase:base.length,exBaseDone:l.length,ids:l});
        app.w.jset("rp_history",[h(hechos.slice(0,1),0),h(hechos.slice(1),90)]);
        expect([k,donde,sem()]).toEqual([k,donde,1]);
        expect(app.w.incluir(id)).toBe(true);expect(app.w.noHaces()[id]).toBe(undefined);
        expect([k,donde,sem()]).toEqual([k,donde,1]);
        const antes=app.leer("rp_history");await importar(app,await exportar(app));
        expect(app.leer("rp_history")).toEqual(antes);expect([k,donde,sem()]).toEqual([k,donde,1]);
        /* sin una de las dos ya no llega */
        app.w.jset("rp_history",antes.slice(1));expect([k,donde,sem()]).toEqual([k,donde,0]);}
      /* sin nada que se pierda, el historial no se toca */
      siembra(app,F.dueno,lista(RM));const h0=JSON.stringify(app.leer("rp_history"));app.w.incluir(RM);expect(JSON.stringify(app.leer("rp_history"))).toBe(h0);
      app.reiniciarMemoria();});
    test("un día ya pasado conserva la lista que tuvo: excluir hoy no toca la sesión de ayer sin cerrar",app=>{
      const D=madre();D.rp_session={v:1,key:B,date:AYER,startedAt:F.momento(1,18,0).getTime(),lastAt:1,stepi:0,src:"guided",log:{[RDB]:[{w:2,reps:12,t:1}]}};
      D.rp_checks={[AYER]:{[B]:{[RMR]:true}}};siembra(app,D);const antes=ids(app,B,AYER),st=app.w.sessStats(B,AYER);
      app.w.excluir([RMR,RDB],"gusto");expect(ids(app,B,AYER)).toEqual(antes);expect(app.w.sessStats(B,AYER)).toEqual(st);
      const r=app.w.finishSession(B,"auto");expect(!!r&&!r.lleno).toBe(true);
      expect(app.leer("rp_history")[0].ids.slice().sort()).toEqual([RDB,RMR].sort());
      expect(app.leer("rp_logs")[RMR].slice(-1)[0].checked).toBe(true);expect(app.leer("rp_logs")[RDB].slice(-1)[0].sets).toHaveLength(1);
      expect(ids(app,B)).not.toContain(RMR);app.reiniciarMemoria();});
    test("con los datos de v35, sin la lista, todas las rutinas dan lo mismo que siempre y las pantallas se pintan",app=>{
      [F.dueno,madre,F.sinCerrar,F.vacio].forEach((f,i)=>{siembra(app,f);
        TODAS(app).forEach(k=>{expect([i,k,ids(app,k)]).toEqual([i,k,deV35(app,k)]);expect(ocultos(app,k)).toEqual([]);
          app.w.openRoutine(k);expect(app.$("#routine .ocultos")).toBe(null);expect(app.$("#routine .expor")).toBe(null);});
        ["home","history","progress","settings"].forEach(v=>{app.$('.nav .tab[data-v="'+v+'"]').click();if(v==="progress")app.progresoEntero();expect(app.activa()).toBe(v);});
        expect(app.leer("rp_excluidos")).toBe(null);});
      app.reiniciarMemoria();});
    test("una lista dañada o con ids que no existen no rompe nada y no se pierde",app=>{
      siembra(app,F.dueno);const l=ids(app,T);
      [[],"x",5,{no_existe:{date:AYER,motivo:"gusto"}},{[RM]:null}].forEach(v=>{siembra(app,F.dueno);app.w.jset("rp_excluidos",v);
        expect([JSON.stringify(v),ids(app,T)]).toEqual([JSON.stringify(v),l]);app.w.openRoutine(T);app.w.renderSettings();expect(app.leer("rp_excluidos")).toEqual(v);});
      /* sin fecha ni motivo, vale igual */
      app.w.jset("rp_excluidos",{[RM]:true});expect(ids(app,T)).toContain(RP);app.reiniciarMemoria();});
    test("lo guardado en «No proponer» es la misma lista: se aplica igual, sale en Ajustes y volver a incluirlo lo quita de los dos sitios",app=>{
      const D=F.dueno();D.rp_prefs.evitar=[RM,"no_existe",7];siembra(app,D,lista("curl_barra"));
      expect(ids(app,T)).toContain(RP);expect(ids(app,T)).not.toContain(RM);expect(ids(app,T)).not.toContain("curl_barra");
      app.ajuste("nohago");expect(app.$$("#setNoHago .nohago").map(f=>f.dataset.ex).sort()).toEqual(["curl_barra",RM]);
      app.w.jset("rp_excluidos",Object.assign(app.leer("rp_excluidos"),lista(RM)));
      app.w.incluir(RM);expect(ids(app,T)).toContain(RM);
      expect(app.leer("rp_prefs")).toEqual(Object.assign({},D.rp_prefs,{evitar:["no_existe"]}));expect(Object.keys(app.leer("rp_excluidos"))).toEqual(["curl_barra"]);
      app.reiniciarMemoria();});
    test("las series que se van: las del ejercicio por lo que cuentan para cada músculo, el más tocado delante",app=>{
      siembra(app,madre);const M=app.ev("MUSC")[RMR],n=app.w.dose(B,RMR).sets;expect([M.isquios,M.gluteo,n]).toEqual([1,.5,2]);
      expect(app.w.seriesQueSeVan(B,[RMR]," con este cambio")).toBe("Isquios: −2 series/semana con este cambio (también Glúteo: −1)");
      expect(app.w.seriesQueSeVan(B,[RMR,RDB])).toContain("Bíceps: −1");
      /* dos dias a la semana, el doble; y lo que no cuenta para ningun musculo, nada */
      app.w.jset("rp_plan",[B,null,B,null,null,null,null]);expect(app.w.seriesQueSeVan(B,[RMR])).toContain("Isquios: −4 series/semana");
      expect(app.w.seriesQueSeVan(B,["bird_dog"])).toBe("");app.reiniciarMemoria();});
  });

  escenario("Ejercicios que no haces · desde la serie y con la sesión a medias (HU-18)",Fixtures.largo(F.dueno),()=>{
    test("en la ficha: la hoja dice qué pasa en cada rutina que lo lleva, y al aceptar se sigue en el que ocupa su sitio",async app=>{
      abre(app,F.dueno,T,RM);const f=app.foto(),t=await excluye(app);
      expect(t).toContain("Tirónentra "+app.ev("EX."+RP+".name"));expect(t).toContain("Empujeentra "+app.ev("EX."+RP+".name"));expect(t).not.toContain("Pierna");
      expect(paso(app)).toEqual([RP,1]);expect(app.leer("rp_excluidos")).toEqual({[RM]:{date:HOY,motivo:"gusto"}});
      /* nada mas cambia: ni sesion, ni cambios, ni dosis, ni historial */
      const d=app.foto();delete d.rp_excluidos;expect(d).toEqual(f);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(txt(fila(app,RP))).toContain("Excluido: "+app.ev("EX."+RM+".name")+" · ahora:"+app.ev("EX."+RP+".name"));
      expect(fila(app,RM)).toBe(null);app.reiniciarMemoria();});
    test("se deshace desde el aviso y todo queda como estaba, en el mismo ejercicio",async app=>{
      abre(app,F.dueno,T,RM);await registra(app,60,10);const f=app.foto(),l=ids(app,T),p=paso(app);
      await excluye(app);expect(ids(app,T)).not.toEqual(l);await deshaz(app);
      expect(ids(app,T)).toEqual(l);expect(paso(app)).toEqual(p);
      const d=app.foto(),s=JSON.parse(d.rp_session),a=JSON.parse(f.rp_session);[s,a].forEach(x=>{delete x.lastAt;});expect(s).toEqual(a);
      delete d.rp_session;delete f.rp_session;expect(d).toEqual(f);app.reiniciarMemoria();});
    test("un toque doble en el botón, en la hoja o en aceptar no hace nada más, y cancelar no cambia nada",async app=>{
      abre(app,F.dueno,T,RM);const f=app.foto();await app.espera(320);ficha(app).click();
      boton(app,NO,"#swapBody").click();expect(app.foto()).toEqual(f);
      await app.espera(320);boton(app,"Cancelar","#swapBody").click();await sinHoja(app);expect(app.foto()).toEqual(f);expect(paso(app)).toEqual([RM,1]);
      await app.espera(320);ficha(app).click();await app.espera(320);const b=boton(app,NO,"#swapBody");b.click();b.click();
      await sinHoja(app);await app.hasta(()=>app.$("#toast .tact"),3000,"el aviso");app.$("#toast .tact").click();app.$("#guided .gbtn.go").click();
      expect(Object.keys(app.leer("rp_excluidos"))).toEqual([RM]);expect(app.leer("rp_session")).toBe(null);expect(paso(app)).toEqual([RP,1]);app.reiniciarMemoria();});
    test("con series ya hechas hoy: se quedan a la vista, hechas, y se guardan en su ejercicio; el que ocupa su sitio se pide aparte",async app=>{
      abre(app,F.dueno,T,RM);const n0=app.leer("rp_logs")[RM].length;await registra(app,60,10);await registra(app,60,9);
      const t=await excluye(app);expect(t).toContain("Las 2 series de hoy se quedan guardadas.");
      expect(reps(app,RM)).toEqual(["60x10","60x9"]);expect(paso(app)).toEqual([RP,1]);
      const l=ids(app,T);expect(l.slice(l.indexOf(RM),l.indexOf(RM)+2)).toEqual([RM,RP]);expect(app.w.pendientes(T,true)).not.toContain(RM);
      await registra(app,50,12);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(txt(fila(app,RM))).toContain("excluido");expect(fila(app,RM).querySelector(".chip:not(.tiny)")).toBe(null);
      /* recargar no cambia nada; en su paso solo se corrigen */
      app.reiniciarMemoria();app.w.resumeGuided(T);expect(paso(app)).toEqual([RP,2]);app.w.openRoutine(T);
      app.w.startRoutine(RM);expect(paso(app)[0]).toBe(RM);expect(txt(app.$("#guided"))).toContain("estas series se quedan aquí");expect(!!app.mas(".exinfo")).toBe(true);expect(app.mas(".nopro")).toBe(null);
      app.w.finish();const L=app.leer("rp_logs");
      expect(L[RM]).toHaveLength(n0+1);expect(L[RM].slice(-1)[0].sets.map(x=>x.reps)).toEqual([10,9]);expect(L[RP].slice(-1)[0].sets).toHaveLength(1);
      expect(app.leer("rp_history")[0].ids.slice().sort()).toEqual([RM,RP].sort());app.reiniciarMemoria();});
    test("si hoy ya lo habías terminado, no se pide otro: el que ocupa su sitio entra la próxima vez",async app=>{
      abre(app,F.dueno,T,RM);const n=app.w.dose(T,RM).sets,l=ids(app,T);for(let i=0;i<n;i++)await registra(app,60,10);
      expect(app.w.isChecked(T,RM)).toBe(true);expect(app.w.excluir([RM],"gusto")).toBe(true);
      expect(ids(app,T)).toEqual(l);expect(ids(app,T,"9999-12-31")).toContain(RP);
      app.w.finish();expect(ids(app,T)).toEqual(l);app.reiniciarMemoria();});
    test("dar por hecho el excluido no quita de la vista el sustituto ya empezado, ni cambia la cuenta",async app=>{
      abre(app,F.dueno,T,RM);await registra(app,60,10);await excluye(app);expect(paso(app)).toEqual([RP,1]);await registra(app,50,12);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      const l=ids(app,T),c=app.w.cuentaBase(T,[RM,RP]),n=app.w.sessStats(T).sets;expect(n).toBe(2);
      app.w.toggleCheck(RM);app.w.openRoutine(T);
      expect(ids(app,T)).toEqual(l);expect(!!fila(app,RP)).toBe(true);expect(app.w.cuentaBase(T,[RM,RP])).toEqual(c);expect(app.w.pendientes(T,true)).toContain(RP);
      /* sin empezar el sustituto, terminado el excluido no se pide otro */
      siembra(app,F.dueno);app.w.openRoutine(T);app.w.toggleCheck(RM);app.w.excluir([RM],"gusto");expect(ids(app,T)).not.toContain(RP);
      app.reiniciarMemoria();});
    test("lo hecho de un excluido sale en su hueco, aunque otro de antes también lo declare",app=>{
      let n=0;siembra(app,F.dueno);const RO=app.ev("ROUTINES");
      TODAS(app).forEach(k=>{const r=RO[k],sw=r.swaps||{};r.list.forEach((a,i)=>(sw[a]||[]).forEach(x=>r.list.slice(i+1).forEach(b=>{
        if(r.list.indexOf(x)>=0||n>=40)return;n++;
        siembra(app,()=>Object.assign(F.dueno(),{rp_swaps:{[k]:{[b]:x}},rp_checks:{[HOY]:{[k]:{[x]:true}}}}),lista(x));
        expect([k,a,b,x,app.w.filasDe(k).filter(f=>f.id===x).map(app.w.huecoDe)]).toEqual([k,a,b,x,[b]]);})));});
      expect(n).toBeGreaterThan(9);app.reiniciarMemoria();});
    test("lo hecho en el sustituto tampoco se pierde al volver a incluir el original",async app=>{
      abre(app,F.dueno,T,RM,lista("curl_barra"));await excluye(app);await registra(app,50,12);expect(reps(app,RP)).toEqual(["50x12"]);
      expect(app.w.incluir(RM)).toBe(true);const l=ids(app,T);expect(l.slice(l.indexOf(RP),l.indexOf(RP)+2)).toEqual([RP,RM]);
      expect(app.w.sessStats(T).sets).toBe(1);expect(app.w.pendientes(T)).toContain(RM);
      app.w.finish();expect(app.leer("rp_logs")[RP].slice(-1)[0].sets).toHaveLength(1);app.reiniciarMemoria();});
    test("sin alternativa se sigue en el siguiente que falte, y la rutina dice cuántos hay ocultos y qué series se van",async app=>{
      abre(app,madre,B,RMR);const l=ids(app,B),sig=l[l.indexOf(RMR)+1];const t=await excluye(app);
      expect(t).toContain("se oculta · Isquios: −2 series/semana");expect(paso(app)[0]).toBe(sig);
      app.w.guidedExit();await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(txt(app.$("#routine .ocultos summary"))).toBe("Oculto en esta rutina: 1 · ver");
      expect(txt(app.$("#routine .ocuaviso"))).toContain("Isquios: −2 series/semana con este cambio");
      app.$("#routine .ocultos summary").click();const f=app.$('#routine .ocufila[data-ex="'+RMR+'"]');expect(f.getClientRects().length).toBe(1);
      [...f.querySelectorAll("button")].find(b=>txt(b)===VOLVER).click();
      expect(ids(app,B)).toEqual(l);expect(app.$("#routine .ocultos")).toBe(null);expect(app.leer("rp_excluidos")).toEqual({});
      await deshaz(app);expect(ids(app,B)).not.toContain(RMR);expect(app.$("#routine .ocultos")).toBeTruthy();app.reiniciarMemoria();});
    test("dos ocultos se cuentan y se suman, y en su lugar se puede elegir otro ejercicio",async app=>{
      const PH="press_hombro_db";siembra(app,F.dueno,lista(PB,FX,PH));app.w.openRoutine(E);
      expect(txt(app.$("#routine .ocultos summary"))).toBe("Ocultos en esta rutina: 2 · ver");expect(txt(app.$("#routine .ocuaviso"))).toContain("con estos cambios");
      app.$("#routine .ocultos summary").click();const b=[...app.$$('#routine .ocufila[data-ex="'+PB+'"] button')].find(x=>txt(x)==="Elegir otro");b.click();
      expect(txt(app.$("#swapBody"))).toContain(app.ev("EX."+PB+".name")+" está entre los que no haces.");
      /* los de la rutina: con la biblioteca ya cargada, los suyos van delante (HU-95) */
      const o=app.$("#swapBody .planopt[data-ex]");expect(!!o&&[PB,FX,PH].indexOf(o.dataset.ex)<0).toBe(true);const id=o.dataset.ex;await app.espera(320);
      boton(app,"Siempre en esta rutina","#swapBody").click();app.$('#swapBody .planopt[data-ex="'+id+'"]').click();await sinHoja(app);await app.espera(60);
      expect(ids(app,E)).toContain(id);expect(ocultos(app,E)).toEqual([PH]);expect(app.leer("rp_swaps")[E][PB]).toBe(id);
      expect(txt(fila(app,id))).not.toContain("Excluido");app.reiniciarMemoria();});
    test("excluir el último que faltaba no cierra la sesión: se vuelve a la rutina, con el aviso que lo deshace",async app=>{
      const l=(siembra(app,madre),ids(app,B)),n=l.length;app.w.openRoutine(B);
      l.filter(id=>id!==RMR).forEach(id=>app.w.markCheck(B,id,true));app.w.startRoutine(RMR);const h=app.leer("rp_history").length;
      await excluye(app);await app.hasta(()=>app.activa()==="routine",3000,"la rutina");
      expect(app.leer("rp_history")).toHaveLength(h);expect(app.w.sessActive(B)).toBe(true);expect(txt(app.$("#routProg"))).toBe((n-1)+"/"+(n-1));
      await deshaz(app);expect(ids(app,B)).toEqual(l);expect(app.w.firstPending(B)).toBe(RMR);expect(txt(app.$("#routProg"))).toBe((n-1)+"/"+n);app.reiniciarMemoria();});
    test("desde «Cambiar ejercicio»: excluye el de ahora; el original excluido no se ofrece, pero se puede traer de vuelta",async app=>{
      siembra(app,F.dueno);app.w.openRoutine(E);app.w.openSwap(E,PB);
      boton(app,NO+" "+app.ev("sinParentesis")(PB),"#swapBody").click();expect(txt(app.$("#swapTitle"))).toBe(NO);
      /* volver deja la hoja de cambio como estaba */
      await app.espera(320);boton(app,"Volver","#swapBody").click();expect(txt(app.$("#swapTitle"))).toBe("Cambiar ejercicio");expect(app.leer("rp_excluidos")).toBe(null);
      await app.espera(320);boton(app,NO+" "+app.ev("sinParentesis")(PB),"#swapBody").click();await app.espera(320);boton(app,NO,"#swapBody").click();await sinHoja(app);
      await app.hasta(()=>fila(app,FX),3000,"la lista repintada");expect(fila(app,PB)).toBe(null);
      await app.espera(620);fila(app,FX).querySelector(".chip").click();
      expect(app.$('#swapBody .planopt[data-ex="'+PB+'"]')).toBe(null);expect(app.$('#swapBody .planopt.sel').dataset.ex).toBe(FX);
      await app.espera(320);boton(app,VOLVER,"#swapBody").click();await sinHoja(app);await app.hasta(()=>fila(app,PB),3000,"la lista repintada");
      expect(app.leer("rp_excluidos")).toEqual({});expect(fila(app,FX)).toBe(null);app.reiniciarMemoria();});
    test("convive con el cambio de solo hoy (HU-19): excluido el de hoy, vuelve el original; el cambio de hoy no se borra",async app=>{
      abre(app,F.dueno,E,PB);await registra(app,40,10);expect(app.w.cambiaEj(E,PB,"pec_deck",true)).toBe(true);app.w.startRoutine("pec_deck");await registra(app,30,12);
      const t=await excluye(app);expect(t).toContain("Empujeentra "+app.ev("EX."+PB+".name"));
      expect(paso(app)[0]).toBe(PB);expect(app.leer("rp_session").swapHoy).toEqual({[PB]:"pec_deck"});
      expect([reps(app,PB),reps(app,"pec_deck")]).toEqual([["40x10"],["30x12"]]);
      const l=ids(app,E);expect(l.filter(x=>x===PB||x==="pec_deck").sort()).toEqual(["pec_deck",PB].sort());expect(new Set(l).size).toBe(l.length);
      app.w.finish();const L=app.leer("rp_logs");expect([L[PB].slice(-1)[0].sets.length,L.pec_deck.slice(-1)[0].sets.length]).toEqual([1,1]);app.reiniciarMemoria();});
    test("convive con dejarlo para después (HU-22): el que ocupa su sitio sale donde salía hoy, y al deshacer vuelve el suyo",async app=>{
      abre(app,F.dueno,T,"jalon_pecho");await registra(app,50,10);app.w.startRoutine(RM);await app.espera(320);app.abreMas();boton(app,"Dejar para después","#masBody").click();await app.espera(60);
      const l=ids(app,T),R=app.ev("ROUTINES."+T+".list");expect(l.indexOf(RM)).toBe(R.indexOf(RM)+1);
      app.w.startRoutine(RM);await excluye(app);expect(ids(app,T)).toEqual(l.map(x=>x===RM?RP:x));
      await deshaz(app);expect(ids(app,T)).toEqual(l);app.reiniciarMemoria();});
    test("convive con las molestias (HU-20): la alternativa que se ofrece nunca es una excluida, y el motivo queda anotado",async app=>{
      const D=()=>Object.assign(F.dueno(),{rp_pain:{[RM]:[F.fecha(3),F.fecha(10)]}});
      siembra(app,D);expect(app.w.alternaDe(T,RM)).toBe(RP);siembra(app,D,lista(RP));expect(app.w.alternaDe(T,RM)).toBe(RI);
      siembra(app,D,lista(RP,RI));expect(app.w.alternaDe(T,RM)).toBe(null);
      abre(app,D,T,RM);await excluye(app);expect(app.leer("rp_excluidos")[RM].motivo).toBe("molestia");
      /* una molestia en el que ocupa su sitio no lo cambia sola: se ofrece otro */
      app.w.jset("rp_pain",{[RP]:[F.fecha(3),F.fecha(10)]});expect(ids(app,T)).toContain(RP);expect(app.w.alternaDe(T,RP)).toBe(RI);app.reiniciarMemoria();});
    test("con grupos ocultos (HU-21), la hoja solo habla de las rutinas que usas",async app=>{
      const D=F.dueno();D.rp_prefs.grupos=["Gimnasio"];abre(app,D,E,"elevaciones_laterales");await app.espera(320);app.w.openExcluir("elevaciones_laterales");
      expect(app.$$("#swapBody .finlist .setline").map(x=>x.dataset.k)).toEqual(["gym_empuje","gym_tiron","gym_pierna"]);
      app.w.closeSwap();await sinHoja(app);
      app.w.cambiaGrupo("Casa");app.w.openExcluir("elevaciones_laterales");expect(app.$$("#swapBody .finlist .setline").map(x=>x.dataset.k)).toContain(B);
      app.w.closeSwap();await sinHoja(app);app.reiniciarMemoria();});
    test("con el teléfono lleno no cambia nada a medias: avisa y sigue todo como estaba",async app=>{
      abre(app,F.dueno,T,RM);await registra(app,60,10);const f=app.foto(),l=ids(app,T),p=paso(app);await app.espera(320);
      await sinSitio(app,async()=>{app.w.openExcluir(RM);await app.espera(320);boton(app,NO,"#swapBody").click();await sinHoja(app);expect(txt(app.$("#toast"))).toContain("No cupo");});
      expect(app.foto()).toEqual(f);expect(ids(app,T)).toEqual(l);expect(paso(app)).toEqual(p);
      /* si solo falla la sesion, tampoco queda la lista a medias */
      const S=app.w.Storage.prototype,orig=S.setItem;S.setItem=function(k){if(k==="rp_session")throw new app.w.DOMException("sin espacio","QuotaExceededError");return orig.apply(this,arguments);};
      try{expect(app.w.excluir([RM],"gusto")).toBe(false);}finally{S.setItem=orig;}
      expect(app.foto()).toEqual(f);app.reiniciarMemoria();});
    test("excluir desde Ajustes, con la rutina a medias en otra pestaña, no mueve el paso por el que se sigue",async app=>{
      abre(app,F.dueno,T,"curl_barra");await registra(app,20,10);const p=paso(app);app.w.excluir([RM],"gusto");app.reiniciarMemoria();
      app.w.resumeGuided(T);expect(paso(app)).toEqual(p);
      /* y si el paso era el excluido, se sigue por lo que falte */
      app.w.startRoutine(RP);await registra(app,50,10);app.w.excluir([RP],"gusto");app.reiniciarMemoria();app.w.openRoutine(T);
      expect(app.w.siguienteEj(T)).toBe(RI);expect(reps(app,RP)).toEqual(["50x10"]);app.reiniciarMemoria();});
    test("al quitar varios a la vez con el paso guardado en uno de ellos, se sigue por el que iba detrás, sin saltarse series",async app=>{
      /* con otra ya empezada, y en la primera o en la segunda serie de remo_db;
         el peso muerto, que va delante y tambien se quita, corre los numeros */
      const hasta=async n=>{abre(app,madre,B,"remo_banda");await registra(app,4,12);app.w.startRoutine(RDB);if(n)await registra(app,2,12);else app.w.touchSess(app.ev("stepi"));};
      for(const hechas of [0,1])for(const v35 of [false,true]){await hasta(hechas);const s=app.leer("rp_session"),l=ids(app,B),sig=l[l.indexOf(RDB)+1];
        expect([l.indexOf(RMR)<l.indexOf(RDB),s.paso.id]).toEqual([true,RDB]);
        /* una sesion de v35 solo guardaba el numero de paso */
        app.reiniciarMemoria();if(v35){delete s.paso;app.w.jset("rp_session",s);}
        expect(app.w.excluir([RMR,RDB],"perfil")).toBe(true);app.w.openRoutine(B);app.w.resumeGuided(B);
        expect([hechas,v35,paso(app)]).toEqual([hechas,v35,[sig,1]]);expect(reps(app,RDB)).toHaveLength(hechas);}
      app.reiniciarMemoria();});
    test("al aceptar, el ejercicio nuevo sale desde arriba, aunque la página estuviera desplazada",async app=>{
      /* la serie cabe entera en un telefono normal (HU-83): solo se desplaza en uno bajo */
      const fr=app.frame.style,alto=fr.height;
      try{fr.height="420px";abre(app,F.dueno,T,RM);await app.espera(320);app.w.scrollTo(0,app.doc.documentElement.scrollHeight);
        await app.espera(60);expect(app.w.scrollY).toBeGreaterThan(100);await excluye(app);expect(paso(app)[0]).toBe(RP);expect(app.w.scrollY).toBe(0);}
      finally{fr.height=alto;}app.reiniciarMemoria();});
  });

  escenario("Ejercicios que no haces · nunca una rutina vacía (HU-18)",F.dueno,()=>{
    const M="postura_movilidad";
    test("el último ejercicio principal de una rutina no se puede excluir: dice por qué y qué hacer",async app=>{
      siembra(app,F.dueno);const l=ids(app,M),queda=l[l.length-1];app.w.jset("rp_excluidos",lista(...l.slice(0,-1)));expect(ids(app,M)).toEqual([queda]);
      app.w.openRoutine(M);app.w.openExcluir(queda);
      expect(txt(app.$("#swapBody"))).toContain("Es el último ejercicio principal que queda en Postura — Movilidad");expect(boton(app,NO,"#swapBody")).toBe(undefined);
      boton(app,"Cancelar","#swapBody").click();await sinHoja(app);
      /* con otro agregado, ya se puede */
      expect(app.w.ponEnRutina(M,"curl_barra").ok).toBe(true);app.w.openExcluir(queda);expect(!!boton(app,NO,"#swapBody")).toBe(true);app.w.closeSwap();await sinHoja(app);
      app.reiniciarMemoria();});
    test("los calentamientos solos no cuentan como rutina",app=>{
      siembra(app,F.dueno);const b=app.w.routineBuckets(E),pr=b.ent.concat(b.se).map(x=>x.id),R=app.ev("ROUTINES")[E],ex=pr.concat(...pr.map(id=>R.swaps[id]||[]),["cruce_poleas"]),q="press_hombro_db";
      app.w.jset("rp_excluidos",lista(...ex.filter(x=>x!==q)));expect(ids(app,E).length).toBeGreaterThan(3);
      expect(app.w.dejaVacia(Object.assign(app.w.noHaces(),{[q]:1}))).toBe(E);expect(app.w.dejaVacia(app.w.noHaces())).toBe(null);app.reiniciarMemoria();});
    test("si aun así llega vacía (una copia), la rutina lo dice, deja volver atrás y «Empezar» no rompe nada",async app=>{
      siembra(app,F.dueno);const l=ids(app,M);siembra(app,F.dueno,lista(...l));app.w.openRoutine(M);
      expect(ids(app,M)).toEqual([]);expect(app.$("#routine .ocultos").open).toBe(true);expect(app.$$("#routine .ocufila")).toHaveLength(l.length);
      expect(txt(app.$("#routine"))).toContain("Esta rutina se quedó sin ejercicios");expect(!!app.$("#routine .addexbtn")).toBe(true);
      app.$("#routCta .btn").click();expect(app.activa()).toBe("routine");expect(txt(app.$("#toast"))).toContain("no tiene ejercicios");
      app.w.goToday(M);expect(app.activa()).toBe("routine");["home","history","progress","settings"].forEach(v=>app.$('.nav .tab[data-v="'+v+'"]').click());
      app.w.openRoutine(M);app.$("#routine .ocufila button").click();expect(ids(app,M)).toEqual([l[0]]);app.reiniciarMemoria();});
  });

  escenario("Ejercicios que no haces · Ajustes, oferta, copia y asistente (HU-18)",F.dueno,()=>{
    const ajustes=app=>{app.ajuste("nohago");return app.$("#setNoHago");};
    test("Ajustes lista los que no haces y cada uno se vuelve a incluir; sin ninguno, dice cómo se excluye",async app=>{
      siembra(app,F.dueno,{});expect(txt(ajustes(app))).toContain("Ninguno. Para quitar uno");expect(app.$$("#setNoHago button")).toHaveLength(0);
      siembra(app,F.dueno,lista(RM,"curl_barra","no_existe"));ajustes(app);expect(app.$$("#setNoHago .nohago")).toHaveLength(2);
      const b=app.$('#setNoHago .nohago[data-ex="'+RM+'"] button');b.focus();b.click();
      expect(Object.keys(app.leer("rp_excluidos"))).toEqual(["curl_barra","no_existe"]);expect(app.$$("#setNoHago .nohago").map(f=>f.dataset.ex)).toEqual(["curl_barra"]);
      expect(ids(app,T)).toContain(RM);expect(app.doc.activeElement.id).toBe("setNoHago");
      /* el segundo toque de un toque doble cae en el de debajo, y no lo incluye */
      app.$("#setNoHago .nohago button").click();expect(app.$$("#setNoHago .nohago")).toHaveLength(1);
      await deshaz(app);expect(app.$$("#setNoHago .nohago")).toHaveLength(2);expect(ids(app,T)).not.toContain(RM);app.reiniciarMemoria();});
    test("la oferta de vetos solo sale con entrenos de Gimnasio y sin lista todavía; nada se aplica sin aceptarla",async app=>{
      const hay=(D,ex)=>{siembra(app,D,ex);ajustes(app);return !!app.$("#ofertaVetos");};
      expect(hay(F.dueno)).toBe(true);expect(hay(madre)).toBe(false);expect(hay(F.vacio)).toBe(false);expect(hay(F.dueno,{})).toBe(false);expect(hay(F.dueno,lista(RM))).toBe(false);
      siembra(app,F.dueno);const l=ids(app,B),f=app.foto();VETOS.filter(id=>id!=="remo_inclinado"&&id!=="encogimientos_db").forEach(id=>expect(l).toContain(id));
      ajustes(app);expect(app.$$("#ofertaVetos li").map(txt)).toEqual(VETOS.map(id=>app.ev("EX."+id+".name")));
      expect(app.leer("rp_excluidos")).toBe(null);expect(ids(app,B)).toEqual(l);
      /* aceptarla: los cuatro, uno a uno deshacibles */
      boton(app,"Quitarlos","#ofertaVetos").click();expect(Object.keys(app.leer("rp_excluidos")).sort()).toEqual(VETOS.slice().sort());
      VETOS.forEach(id=>{expect(app.leer("rp_excluidos")[id].motivo).toBe("perfil");TODAS(app).forEach(k=>expect([k,id,ids(app,k).indexOf(id)]).toEqual([k,id,-1]));});
      expect(app.$("#ofertaVetos")).toBe(null);expect(app.$$("#setNoHago .nohago")).toHaveLength(4);
      await deshaz(app);expect(app.leer("rp_excluidos")).toBe(null);expect(!!app.$("#ofertaVetos")).toBe(true);
      const d=app.foto();["rp_weekgoal"].forEach(k=>{delete d[k];delete f[k];});expect(d).toEqual(f);
      boton(app,"Quitarlos","#ofertaVetos").click();for(const id of VETOS){await app.espera(620);app.$('#setNoHago .nohago[data-ex="'+id+'"] button').click();}
      expect(app.leer("rp_excluidos")).toEqual({});expect(ids(app,B)).toEqual(l);expect(app.$("#ofertaVetos")).toBe(null);app.reiniciarMemoria();});
    test("rechazar la oferta no quita nada y ya no vuelve a salir; también se deshace",async app=>{
      siembra(app,F.dueno);const l=TODAS(app).map(k=>ids(app,k));ajustes(app);boton(app,"Dejarlos","#ofertaVetos").click();
      expect(app.leer("rp_excluidos")).toEqual({});expect(TODAS(app).map(k=>ids(app,k))).toEqual(l);expect(app.$("#ofertaVetos")).toBe(null);
      await deshaz(app);expect(!!app.$("#ofertaVetos")).toBe(true);app.reiniciarMemoria();});
    test("volver a incluir uno que cambiaste para siempre no promete que vuelve a la rutina",app=>{
      siembra(app,()=>Object.assign(F.dueno(),{rp_swaps:{[T]:{curl_barra:"curl_biceps_db"}}}),lista("curl_barra"));app.w.openRoutine(T);
      app.w.vuelveAIncluir("curl_barra");expect(txt(app.$("#toast"))).toContain("se puede volver a elegir");expect(ids(app,T)).not.toContain("curl_barra");
      siembra(app,F.dueno,lista(RM));app.w.openRoutine(T);app.w.vuelveAIncluir(RM);expect(txt(app.$("#toast"))).toContain("vuelve a tus rutinas");app.reiniciarMemoria();});
    test("en la rutina, volver a incluir y deshacer dejan la página donde estaba",async app=>{
      siembra(app,F.dueno,lista(RM,RP,RI));app.w.openRoutine(T);await app.espera(60);app.w.scrollTo(0,400);await app.espera(60);const y=app.w.scrollY;expect(y>200).toBe(true);
      app.w.vuelveAIncluir(RM);await app.espera(60);expect(Math.abs(app.w.scrollY-y)<=2).toBe(true);
      await deshaz(app);expect(Math.abs(app.w.scrollY-y)<=2).toBe(true);app.reiniciarMemoria();});
    test("un registro antiguo, sin rutina apuntada, de un excluido sigue saliendo en su día",app=>{
      const D=()=>{const d=F.dueno();d.rp_logs={[RM]:[{date:F.fecha(6),t:1,sets:[{w:50,reps:10}]}]};return d;};
      siembra(app,D);const filas=()=>app.w.dayRows(F.fecha(6),T,0).map(x=>x.id);expect(filas()).toEqual([RM]);
      siembra(app,D,lista(RM));expect(filas()).toEqual([RM]);app.reiniciarMemoria();});
    test("los textos no dan motivos ni hablan de nadie",async app=>{
      /* fuera los nombres de los ejercicios, que son del catalogo */
      const N=Object.values(app.ev("EX")).map(e=>e.name).sort((a,b)=>b.length-a.length),txt=el=>N.reduce((t,n)=>t.split(n).join(""),el.textContent.replace(/\s+/g," "));
      const MAL=/dolor|duel|lesi|salud|m[eé]dic|hombro|manguito|rodilla|espalda te|perfil|restricci|peligr|riesgo|segur/i;
      siembra(app,F.dueno);expect(txt(ajustes(app))).not.toMatch(MAL);siembra(app,F.dueno,{[RMR]:{date:HOY,motivo:"molestia"},encogimientos_db:{date:HOY,motivo:"perfil"}});expect(txt(ajustes(app))).not.toMatch(MAL);
      app.w.openRoutine(B);expect(txt(app.$("#routine .ocultos"))).not.toMatch(MAL);
      app.w.openExcluir("bird_dog");expect(txt(app.$("#swapBody"))).not.toMatch(MAL);app.w.closeSwap();await sinHoja(app);app.reiniciarMemoria();});
    test("exportar e importar conserva la lista tal cual; excluir no toca series, dosis ni cambios, y su historial sigue en Progreso",async app=>{
      const D=siembra(app,F.dueno);const antes=app.foto();
      app.w.excluir(["press_hombro_db"],"material");app.w.excluir([RM],"gusto");const f=app.foto();
      ["rp_logs","rp_history","rp_doses","rp_swaps","rp_extras","rp_logged","rp_prefs"].forEach(k=>expect([k,f[k]]).toEqual([k,antes[k]]));
      app.$('.nav .tab[data-v="progress"]').click();expect(txt(app.progreso("ejercicios"))).toContain(app.ev("EX.press_hombro_db.name"));
      expect(app.w.exSeries("press_hombro_db","w")).toBeTruthy();
      const t=await exportar(app);expect(JSON.parse(JSON.parse(t).store.rp_excluidos)).toEqual({press_hombro_db:{date:HOY,motivo:"material"},[RM]:{date:HOY,motivo:"gusto"}});
      await importar(app,t);expect(localStorage.getItem("rp_excluidos")).toBe(f.rp_excluidos);expect(app.leer("rp_logs")).toEqual(D.rp_logs);
      expect(ids(app,T)).toContain(RP);app.reiniciarMemoria();});
    test("una copia de antes, sin la lista, se restaura y la deja sin excluidos; una con la lista rota no entra",async app=>{
      siembra(app,F.dueno);const l=ids(app,T);
      for(const v of [undefined,1]){siembra(app,F.dueno);localStorage.removeItem("rp_schema");if(v!=null)app.w.jset("rp_schema",v);
        const t=await exportar(app);app.w.jset("rp_excluidos",lista(RM));await importar(app,t);expect(app.leer("rp_excluidos")).toBe(null);expect(ids(app,T)).toEqual(l);}
      siembra(app,F.dueno);const c=JSON.parse(await exportar(app));c.store.rp_excluidos="[1]";const f=app.foto();
      app.w.importData({files:[new app.w.File([JSON.stringify(c)],"copia.json",{type:"application/json"})],value:"copia.json"});
      await app.hasta(()=>txt(app.$("#toast")).indexOf("no es una copia válida")>=0,3000,"el aviso");expect(app.foto()).toEqual(f);app.reiniciarMemoria();});
    test("dictar uno excluido lo registra y no lo devuelve a la rutina: ni ese día en otra, ni el siguiente",async app=>{
      const IA=D=>{const d=D();d.__crudo={ia_clave:"prueba-0000-no-es-una-clave-abcd"};d.ia_ajustes={consentimiento:{v:3,fecha:"2026-12-01"}};return d;};
      const dicta=async(k,f)=>{app.w.openRoutine(k);app.w.iaDictarAbrir();app.ev("Object.assign(iaD,{fase:'confirmar',perm:iaCandidatos(iaD.k),filas:"+JSON.stringify(f)+"});iaPinta()");
        const t=txt(app.$("#iaBody"));app.w.iaGuardar();await app.hasta(()=>!app.$("#iaov.show"),3000,"que se cierre la hoja");await app.espera(320);return t;};
      const S=(id,w,r)=>({ejercicio_id:id,peso_kg:w,reps:r,segundos:null,rir:null});
      siembra(app,IA(F.dueno));const perm=app.w.iaCandidatos(T);
      siembra(app,IA(F.dueno),lista(RM,"press_hombro_db"));const ex=app.leer("rp_extras"),e0=app.leer("rp_excluidos");
      /* se pueden dictar los mismos, con lo que toca hoy delante */
      const cand=app.w.iaCandidatos(T),hoy=ids(app,T);expect(cand.slice().sort()).toEqual(perm.slice().sort());expect(cand.slice(0,hoy.length)).toEqual(hoy);
      const t=await dicta(T,[S(RM,60,10),S(RM,60,9),S("press_hombro_db",16,10)]);
      expect(t).toContain("Está entre los que no haces: se registra hoy");expect(t).not.toContain("al guardar se agrega");
      expect([reps(app,RM),reps(app,"press_hombro_db")]).toEqual([["60x10","60x9"],["16x10"]]);
      expect(app.leer("rp_extras")).toEqual(ex);expect(app.leer("rp_excluidos")).toEqual(e0);
      expect(txt(fila(app,RM))).toContain("excluido");expect(txt(fila(app,"press_hombro_db"))).toContain("excluido");
      const st=app.w.sessStats(T);expect([st.exDone,st.sets]).toEqual([2,3]);
      app.w.finishSession(T,"sheet");expect(app.leer("rp_logs")[RM].slice(-1)[0].sets).toHaveLength(2);expect(app.leer("rp_logs").press_hombro_db.slice(-1)[0].k).toBe(T);
      expect(ids(app,T,"9999-12-31")).not.toContain(RM);expect(ids(app,T,"9999-12-31")).not.toContain("press_hombro_db");
      /* lo que solo se marca (por tiempo), tambien */
      siembra(app,IA(madre),lista("bird_dog","respiracion_diafragmatica"));const id=app.w.iaMedida("respiracion_diafragmatica")==="tiempo"?"respiracion_diafragmatica":"bird_dog";
      await dicta(B,[{ejercicio_id:id,peso_kg:null,reps:null,segundos:60,rir:null}]);expect(ids(app,B)).toContain(id);
      app.w.finishSession(B,"sheet");expect(app.leer("rp_logs")[id].slice(-1)[0].checked).toBe(true);app.reiniciarMemoria();});
    /* dictado y vuelto a incluir el mismo dia: su rutina no lo lleva, y sin estar
       ya entre los excluidos no salia ni en la lista ni en la hoja de fin */
    test("lo dictado de uno excluido sigue a la vista ese día al volver a incluirlo, y al deshacerlo; mañana no",app=>{
      const X="press_hombro_db",D=F.dueno();
      D.rp_session={v:1,key:T,date:HOY,startedAt:F.inicio(20),lastAt:F.inicio(5),stepi:0,src:"guided",log:{[X]:[{w:16,reps:10,t:F.inicio(5)}]}};delete D.rp_checks;
      siembra(app,D,lista(X));expect(ids(app,T)).toContain(X);
      const ve=que=>{app.w.openRoutine(T);expect([que,ids(app,T).filter(x=>x===X).length,!!fila(app,X)]).toEqual([que,1,true]);
        expect([que,app.w.sessStats(T).exDone]).toEqual([que,1]);
        app.w.openFinish(T);expect([que,txt(app.$("#finov")).indexOf(app.w.esc(app.ev("sinParentesis")(X)))>=0]).toEqual([que,true]);app.$("#finov").classList.remove("show");
        app.w.startRoutine(X);const g=txt(app.$("#guided"));expect([que,app.ev("steps[stepi].id")]).toEqual([que,X]);
        expect([que,/Seguir con/.test(g)]).toEqual([que,false]);return g;};
      expect(ve("excluido")).toContain("Está entre los que no haces");
      app.w.openRoutine(T);app.w.vuelveAIncluir(X);expect(app.w.noHaces()[X]).toBe(undefined);
      expect(ve("incluido")).toContain("Hoy lo hiciste aparte de la rutina");
      expect(app.leer("rp_extras")).toEqual(F.dueno().rp_extras||null);
      expect(ids(app,T,"9999-12-31")).not.toContain(X);
      app.w.excluir([X],"gusto");expect(ve("excluido otra vez")).toContain("Está entre los que no haces");
      app.w.incluir(X);app.w.finishSession(T,"sheet");expect(app.leer("rp_logs")[X].slice(-1)[0].sets).toHaveLength(1);
      expect(app.leer("rp_history")[0].ids).toEqual([X]);app.reiniciarMemoria();});
  });
})();
