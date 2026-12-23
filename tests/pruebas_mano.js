/* HU-125: «A mano también, y sin tropiezos». Series, repeticiones y descanso en «Editar
   rutina»; los avisos, que no tapan ni se comen un toque; los textos enteros; la hoja de
   agregar y la serie, que no se mueven bajo el dedo; y las palabras. */
(function(){
  const F=Fixtures,E="gym_empuje",T="gym_tiron",P="gym_pierna",A="salud_fuerza_a",Q="salud_equilibrio",PB="press_banca_db",EL="elevaciones_laterales",HO="flexor_cadera",EQU="equilibrio_unipodal",CA="caminadora";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const siembra=(app,D)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;app.sembrar(d);app.w.mergeCustom();return d;};
  const oye=app=>app.ev("sordoT=hojaT=pintadoT=barraT=dolorT=-Infinity");
  const toca=(app,el)=>{if(!el)throw new Error("no está el botón");oye(app);el.focus({preventScroll:true});el.click();};
  /* corre fn a cada ancho y tamaño de letra, y deja el marco como estaba */
  const TAMANOS=[[320,640],[360,740],[390,844],[820,1180],[1366,768]];
  const aCada=async(app,tam,letras,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h] of tam)for(const pc of letras){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=pc+"%";await app.espera(40);await fn(w+"x"+h+" al "+pc+" %: ",w,pc);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(60);}};
  /* en cuantas lineas sale el texto de un elemento */
  const lineas=(app,el)=>{const g=app.doc.createRange();g.selectNodeContents(el);const y=[];[...g.getClientRects()].forEach(r=>{const m=(r.top+r.bottom)/2;if(r.width&&!y.some(q=>q.t<m&&m<q.b))y.push({t:r.top,b:r.bottom});});return y.length;};

  /* ---------- 1. series, repeticiones y descanso, a mano ---------- */
  escenario("A mano (HU-125) · la dosis en «Editar rutina»",F.vacio,()=>{
    const dd=(app,k,id)=>app.w.dose(k,id,true),guarda=app=>app.leer("rp_doses"),caja=app=>app.$("#editor .eddosis");
    const abre=async(app,k,id,D)=>{siembra(app,D||{});app.w.openRoutine(k);app.w.openEditor(k,id);await app.espera(30);};
    const b=(app,c,s)=>app.$('#editor .eddosis button[data-c="'+c+'"][data-s="'+s+'"]'),v=(app,c)=>txt(app.$('#editor .eddosis [data-v="'+c+'"]')),
      dale=(app,c,s,n)=>{for(let i=0;i<(n||1);i++)toca(app,b(app,c,s));},meta=(app,id)=>txt(app.$('#editor .ex[data-ex="'+id+'"] .meta')),
      accion=(app,t)=>app.$$("#editor .eddosis button").find(x=>txt(x).indexOf(t)===0),rotulos=app=>app.$$("#editor .eddosis .lab").map(txt);
    test("se ponen en la fila abierta; la fila, los minutos y la rutina lo dicen, y el foco se queda en el botón",async app=>{
      await abre(app,E,PB);const d=dd(app,E,PB),m=app.w.minutosCon(E,null,true);
      expect(rotulos(app)).toEqual(["Series","Repeticiones","Descanso"]);expect([v(app,"sets"),v(app,"reps"),v(app,"rest")]).toEqual([String(d.sets),String(d.reps),"2 min"]);
      expect(txt(caja(app))).toContain("~"+m+" min");expect(accion(app,"Deshacer")||accion(app,"Como venía")).toBeFalsy();
      dale(app,"sets",1);dale(app,"reps",1,4);dale(app,"rest",-1,2);
      expect(guarda(app)).toEqual({[E]:{[PB]:{sets:d.sets+1,reps:d.reps+4,rest:90}}});expect(app.doc.activeElement).toBe(b(app,"rest",-1));
      expect(meta(app,PB)).toContain((d.sets+1)+" × "+(d.reps+4));expect([v(app,"sets"),v(app,"reps"),v(app,"rest")]).toEqual([String(d.sets+1),String(d.reps+4),"1:30 min"]);
      const m2=app.w.minutosCon(E,null,true);expect(m2).not.toBe(m);expect(txt(caja(app))).toContain("~"+m2+" min");expect(txt(app.$("#dice"))).toContain("Descanso: 90 segundos. La rutina dura unos "+m2+" minutos");
      app.w.openRoutine(E);expect(txt(app.$('#routine .ex[data-ex="'+PB+'"]'))).toContain((d.sets+1)+" × "+(d.reps+4));app.reiniciarMemoria();});
    test("guarda lo mismo que guarda el entrenador, y la propuesta pide esas repeticiones (HU-112)",async app=>{
      await app.w.entCarga();const id="jalon_pecho";await abre(app,T,id);
      dale(app,"sets",-1);dale(app,"reps",1,2);dale(app,"rest",1,2);const mia=guarda(app);
      expect(app.w.rangoEn(T,id)).toEqual([12,16]);expect(app.w.suggestLoad(id).reps).toBe(12);
      siembra(app,{});app.w.crDosis(T,id,{series:3,reps:12,descanso_s:150});expect(guarda(app)).toEqual(mia);
      /* volver con − a lo que traia no deja nada escrito */
      await abre(app,T,id);dale(app,"reps",1);dale(app,"reps",-1);dale(app,"sets",1);dale(app,"sets",-1);expect(guarda(app)).toEqual({});app.reiniciarMemoria();});
    test("«Como venía» vuelve a lo del programa y «Deshacer» a como estaba al abrir la fila; lo de los demás no se toca",async app=>{
      const ya={[E]:{[PB]:{sets:3,reps:10},[EL]:{sets:2}},[P]:{hack_squat:{rest:90}}},copia=()=>JSON.parse(JSON.stringify(ya)),f=app.ev("EX")[PB];
      await abre(app,E,PB,{rp_doses:copia()});expect(accion(app,"Deshacer")).toBeFalsy();expect(txt(accion(app,"Como venía"))).toContain(f.sets+" × "+f.reps);
      dale(app,"sets",1);toca(app,accion(app,"Deshacer"));expect(guarda(app)).toEqual(ya);expect(v(app,"sets")).toBe("3");expect(accion(app,"Deshacer")).toBeFalsy();
      toca(app,accion(app,"Como venía"));const s=copia();delete s[E][PB];expect(guarda(app)).toEqual(s);expect(v(app,"sets")).toBe(String(f.sets));
      expect(accion(app,"Como venía")).toBeFalsy();expect(app.$('#editor .ex[data-ex="'+PB+'"]').contains(app.doc.activeElement)).toBe(true);
      toca(app,accion(app,"Deshacer"));expect(guarda(app)).toEqual(ya);app.reiniciarMemoria();});
    test("los topes son los del entrenador; en el tope el botón lo dice y no hace nada, y lo que ya pasaba no se recorta solo",async app=>{
      await app.w.entCarga();const mal=[],suyo={sets:"series",reps:"reps",holdSec:"segundos",rest:"descanso_s"};
      for(const [k,id] of [[E,PB],[A,HO],[Q,EQU],[E,CA]]){await abre(app,k,id);if(!caja(app))throw new Error(id+" no está en "+k);
        for(const c of ["sets","reps","holdSec","rest"])if(b(app,c,1))for(const s of [-1,1]){let n=0;while(b(app,c,s).getAttribute("aria-disabled")!=="true"&&n++<80)dale(app,c,s);
          const x=dd(app,k,id)[c],antes=JSON.stringify(guarda(app)),y=z=>app.w.crRango({[suyo[c]]:z},id);dale(app,c,s);
          if(JSON.stringify(guarda(app))!==antes)mal.push([id,c,s,"pasa del tope"]);
          /* un minuto es lo menos de caminadora: el entrenador deja menos, pero nadie camina cinco segundos */
          if(y(x)||!y(x+s)&&!(id===CA&&s<0))mal.push([id,c,x,y(x)||"el entrenador deja más"]);}}
      expect(mal).toEqual([]);
      await abre(app,E,PB,{rp_doses:{[E]:{[PB]:{sets:8}}}});expect(v(app,"sets")).toBe("8");dale(app,"sets",1);expect(dd(app,E,PB).sets).toBe(8);dale(app,"sets",-1);expect(dd(app,E,PB).sets).toBe(7);app.reiniciarMemoria();});
    test("un estiramiento lleva tiempo por lado; el cardio, solo sus minutos; y el que sube la app, sin tiempo y dice por qué",async app=>{
      await abre(app,A,HO);expect(rotulos(app)).toEqual(["Series","Tiempo por lado","Descanso"]);expect(v(app,"holdSec")).toBe("30 s");dale(app,"holdSec",1);expect(guarda(app)[A][HO]).toEqual({holdSec:35});
      await abre(app,E,CA);expect(rotulos(app)).toEqual(["Tiempo"]);expect(v(app,"holdSec")).toBe("5 min");dale(app,"holdSec",1);expect(dd(app,E,CA).holdSec).toBe(360);expect(meta(app,CA)).toContain("6 min");
      await abre(app,Q,EQU);expect(rotulos(app)).toEqual(["Series","Descanso"]);expect(txt(caja(app))).toContain("El tiempo lo sube la app");
      await abre(app,"salud_fuerza_b","remo_db");expect(rotulos(app)[1]).toBe("Repeticiones por lado");app.reiniciarMemoria();});
    test("los pasos caen en redondo: de 25 segundos de descanso, a 30 o a 15",async app=>{
      await abre(app,A,"dead_bug");expect(v(app,"rest")).toBe("25 s");dale(app,"rest",1);expect(v(app,"rest")).toBe("30 s");dale(app,"rest",-1);expect(v(app,"rest")).toBe("15 s");
      dale(app,"rest",-1);expect([v(app,"rest"),dd(app,A,"dead_bug").rest]).toEqual(["0 s",0]);app.reiniciarMemoria();});
    test("en semana de descarga se cambia lo de siempre, no la mitad de hoy, y lo dice",async app=>{
      const D=F.dueno(),f=n=>{const x=new Date();x.setDate(x.getDate()+n);return app.w.ds(x);};D.rp_deload={from:f(-1),to:f(5)};delete D.rp_doses;delete D.rp_session;await abre(app,E,PB,D);
      const n=app.ev("EX")[PB].sets;expect(app.w.dose(E,PB).sets).toBe(Math.ceil(n/2));expect(v(app,"sets")).toBe(String(n));expect(meta(app,PB)).toContain(n+" × ");expect(txt(caja(app))).toContain("Semana de descarga");
      dale(app,"sets",1);expect(guarda(app)[E][PB]).toEqual({sets:n+1});app.reiniciarMemoria();});
    test("sin sitio en el teléfono no cambia nada y se dice",async app=>{
      await abre(app,E,PB);const S=app.w.Storage.prototype,g=S.setItem;S.setItem=function(k){if(k==="rp_doses"){const e=new Error("lleno");e.name="QuotaExceededError";throw e;}return g.apply(this,arguments);};
      try{dale(app,"sets",1);}finally{S.setItem=g;}
      expect(v(app,"sets")).toBe(String(app.ev("EX")[PB].sets));expect(txt(app.$("#toast"))).toContain("No cupo en el teléfono");app.reiniciarMemoria();});
    test("arrastrar desde una fila abierta la cierra entera, con lo de la dosis",async app=>{
      await abre(app,E,PB);const a=app.$('#editor .ex[data-ex="'+EL+'"] .edasa'),r=a.getBoundingClientRect(),ev=(t,el)=>el.dispatchEvent(new app.w.PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,button:0,clientX:20,clientY:r.top+20}));
      ev("pointerdown",a);const queda=[caja(app),app.$("#editor .edops")];ev("pointerup",app.doc);expect(queda).toEqual([null,null]);app.reiniciarMemoria();});
    test("cabe y se toca de 320 a 1366 px, también con la letra al doble",async app=>{
      const mal=[],R=app.doc.documentElement;await aCada(app,TAMANOS,[100,130,200],async q=>{for(const [k,id] of [[E,PB],[A,HO]]){await abre(app,k,id);dale(app,"sets",1);dale(app,"rest",1,id===PB?1:8);app.quieto();
        const cj=caja(app).getBoundingClientRect();if(R.scrollWidth>R.clientWidth)mal.push(q+id+" se sale");
        app.$$("#editor .eddosis button").forEach(x=>{const r=x.getBoundingClientRect();if(r.width<44||r.height<44||r.left<cj.left-.5||r.right>cj.right+.5)mal.push(q+id+" "+(x.dataset.c||"")+txt(x)+" "+Math.round(r.width)+"x"+Math.round(r.height));});
        app.$$("#editor .eddosis .lab,#editor .eddosis [data-v]").forEach(x=>{if(x.scrollWidth>x.clientWidth+1)mal.push(q+id+" cortado "+txt(x));});
        app.$$("#editor .eddosis [data-v]").forEach(x=>{if(lineas(app,x)>1)mal.push(q+id+" partido "+txt(x));});}});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
  });

  /* ---------- 2. los avisos no tapan ni se comen un toque ---------- */
  escenario("A mano (HU-125) · los avisos",F.dueno,()=>{
    const Q=["button","[role=button]","[role=switch]","[role=checkbox]","input","select","textarea","summary","a"].map(x=>".view.active "+x).join(",")+",#nav .tab";
    const cajas=(app,q)=>app.$$(q||Q).map(e=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,n:(e.getAttribute("aria-label")||txt(e)).slice(0,30)};}).filter(r=>r.r-r.l>0);
    const pisa=(t,cs)=>cs.filter(c=>c.l<t.right-1&&c.r>t.left+1&&c.t<t.bottom-1&&c.b>t.top+1).map(c=>c.n);
    /* lo que tapa el aviso, si habia donde ponerlo sin tapar nada (de 2 en 2), ni rozarlo */
    const tapa=(app,q)=>{app.quieto();const el=app.$("#toast"),t=el.getBoundingClientRect(),cs=cajas(app,q),mal=pisa(t,cs);if(!mal.length)return "";
      const H=app.w.innerHeight;let hay=null;for(let y=8;y+t.height<=H&&hay==null;y+=2)if(!pisa({left:t.left-1,right:t.right+1,top:y-1,bottom:y+t.height+1},cs).length)hay=y;
      return hay==null?"":"tapa "+mal.join(", ")+" en "+Math.round(t.top)+", con sitio en "+hay;};
    const AVISOS={salta:app=>app.w.avisaVuelve(PB,true),vuelve:app=>app.w.avisaVuelve("extension_triceps_sobrecabeza_polea"),lleno:app=>app.w.toast(app.ev("NO_CUPO_LISTA"),7000),salto:app=>app.w.toast(app.w.ic("check","sm")+" Salto de 2,5 kg guardado"),deshacer:app=>app.w.avisaLista("Se queda en esta rutina",()=>true)};
    const calla=app=>{app.ev("clearTimeout(toastT);toastCierra()");app.$("#toast").classList.remove("show");};
    const serie=(app,n)=>{app.reiniciarMemoria();app.sembrar(F.dueno());app.w.openRoutine(E);app.w.startRoutine(PB);
      if(n)app.ev('sessionLog.'+PB+'=Array.from({length:'+n+'},(_,i)=>({w:30,reps:8,t:i+1}));stepi=steps.findIndex(s=>s.id==="'+PB+'"&&s.setNo==='+(n+1)+');renderStep()');};
    test("en la serie, ninguno tapa un control si hay dónde ponerlo, con cualquier letra; tampoco al desplazar",async app=>{
      const mal=[];await aCada(app,[[320,640],[360,740],[390,844]],[100,130,200],async q=>{for(const n of [0,3]){serie(app,n);
        for(const a in AVISOS){app.w.scrollTo(0,0);AVISOS[a](app);let x=tapa(app);if(x)mal.push(q+a+" con "+n+": "+x);
          /* ni la pregunta de las que quedaban, ni otro rotulo, si cabe en otra parte */
          x=tapa(app,Q+",#guided .rirrow>span,"+app.ev("ROTULOS"));if(x)mal.push(q+a+" con "+n+", rótulos: "+x);
          app.w.scrollTo(0,150);app.w.recolocaAviso(true);x=tapa(app);if(x&&a!=="deshacer")mal.push(q+a+" con "+n+", desplazado: "+x);calla(app);}}});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
    test("en la rutina, el editor, el calendario y Ajustes, igual; y nunca encima del botón fijo",async app=>{
      const mal=[];await aCada(app,[[320,640],[390,844],[820,1180]],[100,130],async q=>{app.reiniciarMemoria();app.sembrar(F.dueno());
        for(const [v,f] of [["rutina",()=>app.w.openRoutine(E)],["editor",()=>app.w.openEditor(E,PB)],["calendario",()=>{app.w.show("history");app.w.renderHistory();}],["ajustes",()=>{app.w.show("settings");app.w.renderSettings();}]]){f();app.w.scrollTo(0,0);
          for(const a in AVISOS){AVISOS[a](app);const x=tapa(app),t=app.$("#toast").getBoundingClientRect();if(x)mal.push(q+v+" "+a+": "+x);
            const fijos=app.$$(".view.active .cta .btn").map(b=>{const r=b.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,n:"el botón fijo"};});
            if(pisa(t,fijos).length)mal.push(q+v+" "+a+": tapa el botón fijo");calla(app);}}});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
    test("el que sale justo cuando el dedo iba a un control no se queda el toque; a la vista un rato, se cierra y nada más",async app=>{
      serie(app);const t=app.$("#toast"),bot=t=>app.$$("#guided .sq.rep").find(b=>b.getAttribute("aria-label")===t),reps=()=>app.ev("curReps");
      const encima=(f,b)=>{f();const r=bot(b||"Más reps").getBoundingClientRect();t.classList.add("arriba");t.style.bottom="";t.style.top=(r.top-4)+"px";t.style.left="8px";t.style.right="8px";t.style.minHeight=(r.height+8)+"px";t.style.width="auto";app.quieto();
        const x=r.left+r.width/2,y=r.top+r.height/2,e=app.doc.elementFromPoint(x,y);expect(t.contains(e)).toBe(true);return ()=>e.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,detail:1,clientX:x,clientY:y}));};
      try{app.calma();const n=reps();encima(()=>app.w.avisaVuelve(PB,true))();expect([reps(),t.classList.contains("show")]).toEqual([n+1,false]);
        const pulsa=encima(()=>app.w.avisaVuelve(PB,true));app.calma();pulsa();expect([reps(),t.classList.contains("show")]).toEqual([n+1,false]);
        /* con Deshacer sigue a la vista: lo que se puede deshacer no se pierde por eso */
        encima(()=>app.w.avisaLista("Se queda",()=>true),"Menos reps")();expect([reps(),t.classList.contains("show")]).toEqual([n,true]);}
      finally{t.style.minHeight=t.style.width="";calla(app);app.reiniciarMemoria();}});
    test("saltar desde «Lo que queda» lo dice corto",app=>{serie(app);app.w.avisaVuelve("extension_triceps_sobrecabeza_polea",true);expect(app.texto("#toast")).toBe("Luego, el que dejaste");calla(app);app.reiniciarMemoria();});
  });

  /* ---------- 3. los textos, enteros y sin encimarse ---------- */
  escenario("A mano (HU-125) · los textos enteros",F.sinDibujo(F.dueno),()=>{
    const RM="remo_sentado_maquina",entero=(app,id)=>app.w.sinParentesis?app.w.sinParentesis(id):app.ev("sinParentesis('"+id+"')");
    /* lo que sale en mas de una linea de entre lo que casa con re, a la vista */
    const partidos=(app,raiz,re)=>{const out=[],g=app.doc.createRange();app.$$(raiz).forEach(z=>{const w=app.doc.createTreeWalker(z,4);let n;
        while((n=w.nextNode())){if(!n.parentElement.getClientRects().length)continue;let m;re.lastIndex=0;while((m=re.exec(n.data))){g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);const c=[...g.getClientRects()].filter(r=>r.width);
          if(c.length>1&&c[c.length-1].top>c[0].top+3)out.push(m[0]);}}});return out;};
    const KG=/\d[\d,]*\s(?:kg|reps?)(?![a-z])(?:\sc\/u)?(?:\s×\s\d+)?/g,PAL=/[\p{L}\d][\p{L}\d,.]+/gu;
    const larga=app=>app.w.effList(T).concat(app.w.effList(E)).filter(id=>entero(app,id).length>22);
    const hechas=(app,k)=>{app.reiniciarMemoria();const D=F.dueno();D.rp_logs={};const h=F.fecha(0),t=Date.now();app.sembrar(D);
      const ids=app.w.effList(k).filter(id=>app.ev("EX")[id].load===true);ids.forEach(id=>D.rp_logs[id]=[{date:h,k:k,t:t,sets:[{w:62.5,reps:10},{w:62.5,reps:10},{w:62.5,reps:9},{w:60,reps:10}]}]);
      D.rp_history=[{iso:new Date(t).toISOString(),date:h,key:k,name:"Tirón",group:"gym",day:"",time:"10:00",sets:4}];app.reiniciarMemoria();app.sembrar(D);return ids;};
    test("al cerrar el entreno y en el Calendario, el nombre va entero, y «kg × reps» no se parte",async app=>{
      const mal=[];await aCada(app,[[320,640],[360,740],[390,844]],[100,130],async q=>{
        const ids=hechas(app,T);expect(ids.some(id=>entero(app,id).length>22)).toBe(true);
        app.w.show("history");app.ev("calSel=today()");app.w.renderHistory();app.$("#histBody .hitem").click();
        const dn=app.$$("#histBody .ddrow .dn").map(txt);ids.forEach(id=>{if(dn.indexOf(entero(app,id))<0)mal.push(q+"calendario: falta «"+entero(app,id)+"»");});
        partidos(app,"#histBody .daydet",KG).forEach(x=>mal.push(q+"calendario: "+x));
        app.w.openRoutine(T);app.w.startRoutine(ids[0]);app.ev("sessionLog={};"+JSON.stringify(ids)+".forEach(id=>sessionLog[id]=[{w:62.5,reps:10,t:1},{w:62.5,reps:10,t:2},{w:62.5,reps:9,t:3},{w:60,reps:10,t:4}])");
        app.w.openFinish();const f=app.$$("#finov .setline.fin .n").map(txt);ids.forEach(id=>{if(f.indexOf(entero(app,id))<0)mal.push(q+"al cerrar: falta «"+entero(app,id)+"»");});
        partidos(app,"#finov",KG).forEach(x=>mal.push(q+"al cerrar: "+x));app.$("#finov").classList.remove("show");app.ev("sessionLog={}");});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
    test("en la serie, ni la pista ni lo hecho parten «kg × reps»",async app=>{
      const mal=[];await aCada(app,[[320,640],[340,700],[360,740],[375,740],[390,844]],[100,115,130,200],async q=>{app.reiniciarMemoria();app.sembrar(F.dueno());app.w.openRoutine(E);app.w.startRoutine(PB);
        for(const n of [0,1,3]){app.ev('sessionLog.'+PB+'=Array.from({length:'+n+'},(_,i)=>({w:32.5,reps:10,t:i+1}));stepi=steps.findIndex(s=>s.id==="'+PB+'"&&s.setNo==='+(n+1)+');renderStep()');
          partidos(app,"#guided",KG).forEach(x=>mal.push(q+n+" hechas: "+x));}
        app.ev('sessionLog={}');
        ["Llegaste a 62,5 kg × 10 con reserva 3+: hoy 11 con ese peso","Aquí son 12 repeticiones y venías de 62,5 kg × 10: hoy 60 kg"].forEach(t=>{const g=app.$("#guided .gayuda,#guided .previo");if(!g)return;g.outerHTML=app.ev("lineaAyuda('bulb',"+JSON.stringify(t)+")");partidos(app,"#guided .gayuda",KG).forEach(x=>mal.push(q+"pista: "+x));});});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
    test("«Cómo se hace» y «Ver todo» van en una línea y no se montan sobre el primer paso",async app=>{
      const mal=[];await aCada(app,[[320,640],[360,740],[390,844]],[100,130,160,200],async q=>{
        for(const [k,id] of [["cuello_rostro","cuello_flexion_supina"],["cuello_rostro","cuello_extension_manual"],["postura_completa","chin_tuck"]]){app.reiniciarMemoria();const D=F.madre();delete D.rp_session;app.sembrar(D);app.w.openRoutine(k);app.w.startRoutine(id);await app.espera(60);
          const g=app.$("#guided .gpasos");if(!g){mal.push(q+id+": sin pasos");continue;}
          const li=[...g.querySelectorAll("li")].find(x=>x.getClientRects().length),r=app.doc.createRange();r.selectNodeContents(li);const y=Math.min(...[...r.getClientRects()].map(c=>c.top));
          g.querySelectorAll(".gvl b,.gvl i").forEach(x=>{if(!x.getClientRects().length)return;r.selectNodeContents(x);const c=[...r.getClientRects()];
            if(c[c.length-1].top>c[0].top+3)mal.push(q+id+": «"+txt(x)+"» en dos líneas");if(Math.max(...c.map(z=>z.bottom))>y+.5)mal.push(q+id+": «"+txt(x)+"» pisa el primer paso "+Math.round(Math.max(...c.map(z=>z.bottom))-y));});}});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
    test("en Progreso ninguna palabra se parte; el campo del peso y el de una serie dicen lo suyo entero",async app=>{
      const mide=(app,el,t)=>{const s=app.w.getComputedStyle(el),c=app.doc.createElement("canvas").getContext("2d");c.font=s.fontWeight+" "+s.fontSize+" "+s.fontFamily;return c.measureText(t).width;},
        util=(app,el)=>{const s=app.w.getComputedStyle(el);return el.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);};
      const mal=[];await aCada(app,[[320,640],[360,740],[390,844]],[100,115,130,200],async (q,w,pc)=>{for(const D of ["madre","dueno"]){
          app.reiniciarMemoria();const d=F[D]();app.sembrar(d);app.w.show("progress");app.progreso("resumen");if(pc<200)partidos(app,"#progBody .pgn",PAL).forEach(x=>mal.push(q+D+": «"+x+"»"));
          for(const bw of [[],[{date:F.fecha(3),kg:102.4}],[{date:F.fecha(0),kg:102.4}]]){app.reiniciarMemoria();app.sembrar(Object.assign({},d,{rp_bw:bw}));app.progreso("cuerpo");const i=app.$("#bwin"),s=app.w.getComputedStyle(i,"::placeholder"),k=parseFloat(s.fontSize)/parseFloat(app.w.getComputedStyle(i).fontSize);
            if(mide(app,i,i.placeholder)*k>util(app,i)+.5)mal.push(q+D+": campo «"+i.placeholder+"» "+Math.round(mide(app,i,i.placeholder)*k)+" en "+Math.round(util(app,i)));}}
        app.reiniciarMemoria();app.sembrar(F.dueno());app.w.openRoutine(P);app.w.startRoutine("prensa_inclinada");app.ev('sessionLog.prensa_inclinada=[{w:142.5,reps:12,t:1}];stepi=steps.findIndex(s=>s.id==="prensa_inclinada"&&s.setNo===2);renderStep();editSet("prensa_inclinada","s",-1,0,-1,0)');
        const e=app.$("#se_w");if(mide(app,e,"142,5")>util(app,e)+.5)mal.push(q+"al corregir una serie «142,5» "+Math.round(mide(app,e,"142,5"))+" en "+Math.round(util(app,e)));app.ev("sessionLog={}");});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
  });

  /* ---------- 4. la hoja de agregar ---------- */
  escenario("A mano (HU-125) · la hoja de agregar",F.dueno,()=>{
    const abre=async(app,k,D)=>{app.reiniciarMemoria();const d=D||F.dueno();delete d.rp_session;app.sembrar(d);await app.ev("bibCarga()");app.w.openRoutine(k);oye(app);app.w.openAddEx(k);app.quieto();};
    const cierra=async app=>{app.w.closeSwap?app.w.closeSwap():app.w.history.back();await app.espera(320);};
    const grupos=app=>{const o=[];[...app.$("#addList").children].forEach(e=>{if(e.matches("h2"))o.push([txt(e),[]]);else if(e.matches(".planopt")&&o.length)o[o.length-1][1].push(e.querySelector(".chip[data-ex]").dataset.ex);});return o;};
    test("abre por los músculos de esa rutina, en su orden; lo demás, después; y lo que carga lo que duele no va delante",async app=>{
      const vistos=[];for(const [k,D] of [[E],[T],[P],[A,F.madre()],[Q,F.madre()]]){await abre(app,k,D);
        const EX=app.ev("EX"),m=app.ev("musculoDe"),calor=app.ev("ROUTINES")[k].warm||[],M=[...new Set(app.w.effList(k).filter(id=>calor.indexOf(id)<0).map(m).filter(Boolean))],
          g=grupos(app).filter(x=>x[0]!=="Tus ejercicios"),nom=app.ev("zonaLabel"),tit=g.map(x=>x[0]),mios=M.map(nom).filter(t=>tit.indexOf(t)>=0);
        expect(g.length).toBeGreaterThan(1);expect([k,tit]).toEqual([k,mios.concat("Otros músculos")]);
        g.slice(0,-1).forEach(([t,l])=>{l.forEach(id=>expect([k,id,nom(m(id)),app.ev("sinDolor")(id),app.ev("esDeCalentar")(id,app.ev("ROUTINES")[k].group)]).toEqual([k,id,t,true,false]));
          expect(l).toEqual(l.slice().sort((a,b)=>EX[a].name.localeCompare(EX[b].name,"es")));});
        /* no se pierde ninguno ni sale dos veces */
        const todos=[].concat(...g.map(x=>x[1])),ya=app.ev("yaEnK")(k),no=app.ev("noHaces()");expect(todos.length).toBe(new Set(todos).size);
        const debe=Object.keys(EX).filter(id=>app.ev("esEj")(id)&&!EX[id].custom&&ya.indexOf(id)<0&&!no[id]&&app.ev("aptoEquipo")(id));expect(todos.slice().sort()).toEqual(debe.sort());
        vistos.push(g[0][0]);await cierra(app);}
      expect(new Set(vistos).size).toBeGreaterThan(2);app.reiniciarMemoria();});
    test("al escribir, borrar o filtrar, ni la hoja ni el buscador se mueven, y «Cerrar» sigue abajo",async app=>{
      const mal=[];await aCada(app,[[320,640],[390,844],[820,1180],[1366,768]],[100,130],async q=>{await abre(app,T);
        const y=()=>{app.quieto();const r=s=>{const b=app.$(s).getBoundingClientRect();return Math.round(b.top)+"-"+Math.round(b.height);};return [r("#swapov .ovcard"),r("#addq"),r("#addEq"),r("#swapov .ovpie")].join(" ");},y0=y(),i=app.$("#addq");
        for(const t of ["r","remo","remo gironda","zancada bulgara","zzzzqq",""]){i.value=t;i.dispatchEvent(new app.w.Event("input",{bubbles:true}));if(y()!==y0)mal.push(q+"con «"+t+"»: "+y()+", era "+y0);}
        app.$$("#addEq button").forEach(b=>{b.click();if(y()!==y0)mal.push(q+"con el filtro «"+txt(b)+"»: "+y());b.click();});
        const p=app.$("#swapov .ovpie").getBoundingClientRect(),c=app.$("#swapov .ovcard").getBoundingClientRect();if(Math.abs(p.bottom-c.bottom)>2)mal.push(q+"«Cerrar» no está abajo");await cierra(app);});
      app.reiniciarMemoria();expect(mal).toEqual([]);});
  });

  /* ---------- 5. la serie, quieta ---------- */
  escenario("A mano (HU-125) · la serie, quieta",F.dueno,()=>{
    const limpia=(app,D)=>{app.reiniciarMemoria();const d=D();delete d.rp_session;app.sembrar(d);};
    const donde=app=>{app.quieto();const g=app.$("#guided .gver").getBoundingClientRect(),y=app.w.scrollY;return [g.top+y,g.height].concat(app.$$("#guided .stepper .sq").map(b=>b.getBoundingClientRect().top+y)).map(v=>Math.round(v));};
    const hechas=(app,id,n,w)=>app.ev("sessionLog['"+id+"']=Array.from({length:"+n+"},(_,i)=>({w:"+(w||20)+",reps:8,t:i+1}));stepi=steps.findIndex(s=>s.id==='"+id+"'&&s.setNo==="+(n+1)+");renderStep()");
    test("de una serie a otra del mismo ejercicio, la figura mide lo mismo y los − y + no se mueven",async app=>{
      /* en un telefono la barra de desplazar no quita ancho; en este marco si, y partia el nombre */
      const mal=[],R=app.doc.documentElement.style;let vistos=0;R.scrollbarWidth="none";await aCada(app,[[320,568],[320,640],[360,740],[375,667],[390,844],[412,915],[844,390],[820,1180],[1366,768]],[100,130],async q=>{
        for(const [D,k] of [[F.dueno,E],[F.dueno,P],[F.madre,A]]){limpia(app,D);app.w.openRoutine(k);const EX=app.ev("EX"),ids=app.w.effList(k).filter(id=>EX[id].load!=null&&app.w.dose(k,id).sets>1&&!/hold/.test(EX[id].type)).slice(0,4);
          for(const id of ids){app.ev("sessionLog={}");app.w.startRoutine(id);const n=app.ev("steps.filter(s=>s.id==='"+id+"').length");let y0=null;
            for(let i=0;i<n;i++){hechas(app,id,i);const y=donde(app);vistos++;if(!y0)y0=y;else if(y.some((v,j)=>Math.abs(v-y0[j])>1))mal.push(q+id+" serie "+(i+1)+": "+y+", era "+y0);}
            /* y al volver a la primera, igual */
            hechas(app,id,0);if(String(donde(app))!==String(y0))mal.push(q+id+" al volver: "+donde(app)+", era "+y0);}
          app.ev("sessionLog={}");}});
      R.scrollbarWidth="";app.reiniciarMemoria();app.sembrar({});expect(vistos).toBeGreaterThan(200);expect(mal).toEqual([]);});
    test("lo que falta se ve como hueco, no se anuncia ni se toca, y lo registrado lo ocupa",async app=>{
      const R=app.doc.documentElement.style,fr=app.frame.style,h0=fr.height;R.scrollbarWidth="none";fr.height="1000px";limpia(app,F.dueno);app.w.openRoutine(E);app.w.startRoutine(PB);const n=app.ev("steps.filter(s=>s.id==='"+PB+"').length"),h=()=>app.$$("#guided .sets .porhacer:not([hidden])"),f=()=>app.$$("#guided .sets .setline");
      for(let i=0;i<n;i++){hechas(app,PB,i);expect([i,f().length,h().length]).toEqual([i,i,n-i]);h().forEach((x,j)=>expect([x.getAttribute("aria-hidden"),x.querySelector("button,[role],[tabindex]"),x.innerText.trim()]).toEqual(["true",null,String(i+j+1)]));}
      hechas(app,PB,1);const y=app.$("#guided .sets").getBoundingClientRect().height;oye(app);app.ev("serieAbierta=true");app.w.logSet();app.quieto();
      expect([f().length,h().length]).toEqual([2,n-2]);expect(Math.abs(app.$("#guided .sets").getBoundingClientRect().height-y)).toBeLessThan(1);
      /* y en el descanso, la cuenta va en su sitio: lo guardado es de la serie */
      app.ev("serieTO&&clearTimeout(serieTO)");app.w.renderRest(90);expect(app.$("#guided .gctl").style.minHeight).toBe("");app.w.skipRest();R.scrollbarWidth="";fr.height=h0;app.reiniciarMemoria();app.sembrar({});});
    test("el sitio de las que faltan no deja la figura pequeña: ahí no se guarda, y arriba tampoco se mueve nada",async app=>{
      const mal=[],vis=()=>app.$$("#guided .sets .porhacer:not([hidden])").length;let sin=0;await aCada(app,[[320,568],[360,740],[375,667],[390,844]],[100,130],async q=>{limpia(app,F.dueno);app.w.openRoutine(E);
        for(const id of app.w.effList(E).filter(id=>/^reps/.test(app.ev("EX")[id].type)&&app.ev("EX")[id].load!=null)){app.w.startRoutine(id);const g=app.$("#guided .gver");if(!g||g.matches(".gpasos"))continue;
          const n=app.ev("steps.filter(s=>s.id==='"+id+"').length"),h=g.getBoundingClientRect().height;if(vis()<n)sin++;if(vis()&&h<149)mal.push(q+id+": guarda "+vis()+" y la figura mide "+h);}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);expect(sin).toBeGreaterThan(5);});
    test("un récord se dice una vez, en su aviso: su fila lleva el trofeo, mide lo mismo que las demás y el lector lo oye",async app=>{
      const mal=[];await aCada(app,[[360,740],[390,844]],[100,130],async q=>{limpia(app,F.dueno);app.w.openRoutine(E);app.w.startRoutine(PB);app.ev("curW=90;curReps=10;serieAbierta=true");oye(app);app.w.logSet();app.quieto();
        expect(app.texto("#toast")).toBe("Récord de peso: 90 kg c/u × 10");const l=app.$("#guided .setline.pr"),t=l.querySelector(".prtag");expect(!!t.querySelector("svg.ic")).toBe(true);
        expect([t.getAttribute("role"),t.getAttribute("aria-label"),txt(t)]).toEqual(["img","Peso máximo",""]);
        app.ev("sessionLog['"+PB+"'].push({w:20,reps:8,t:9});stepi=steps.findIndex(s=>s.id==='"+PB+"'&&s.setNo===3);renderStep()");const [a,b]=app.$$("#guided .setline").map(x=>x.getBoundingClientRect().height);
        if(Math.abs(a-b)>1)mal.push(q+"la fila del récord mide "+a+" y la otra "+b);
        const x=app.$("#guided .setline.pr .del").getBoundingClientRect(),c=app.$("#guided .setline.pr").getBoundingClientRect();if(x.right>c.right+1||x.width<43.5)mal.push(q+"la X se sale");});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test("«¿Cuántas más podías hacer?» no se pregunta al calentar; en lo demás, sí",app=>{
      let c=0,s=0;for(const [D,k] of [[F.dueno,E],[F.dueno,T],[F.dueno,P],[F.madre,A],[F.madre,"salud_fuerza_b"]]){limpia(app,D);app.w.openRoutine(k);app.w.startRoutine();const EX=app.ev("EX"),W=app.ev("ROUTINES")[k].warm||[];
        app.w.effList(k).filter(id=>EX[id].load!=null&&/^reps/.test(EX[id].type)).forEach(id=>{app.ev("stepi=steps.findIndex(s=>s.id==='"+id+"');renderStep()");const cal=W.indexOf(id)>=0||EX[id].tag==="calent";
          expect([k,id,!!app.$("#guided .rirrow")]).toEqual([k,id,!cal]);if(cal)c++;else s++;});}
      expect([c>4,s>15]).toEqual([true,true]);app.reiniciarMemoria();app.sembrar({});});
  });

  /* ---------- 6. dicho como lo diria una persona ---------- */
  escenario("A mano (HU-125) · las palabras",Fixtures.largo(F.dueno),()=>{
    const pon=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);},lee=e=>txt(e).replace(/\u00a0/g," ");
    test("ni «1RM» ni «Sobrecarga»: «Más fuerza», «Fuerza estimada» y «Subidas de la semana»; lo guardado no cambia",app=>{
      pon(app,F.dueno());const dice=app.ev("prDice");expect([dice("Mejor 1RM est."),dice("Peso máximo"),dice("Más reps con 22.5 kg")]).toEqual(["Más fuerza","Peso máximo","Más reps con 22,5 kg"]);
      for(const D of [F.dueno,F.madre,F.dosAnos])for(const g of ["masa","salud"]){const d=D();d.rp_prefs=Object.assign({},d.rp_prefs,{goal:g});delete d.rp_session;pon(app,d);app.w.show("progress");
        for(const v of ["resumen","ejercicios","cuerpo"]){app.progreso(v);expect(lee(app.$("#progBody"))).not.toMatch(/1RM|Sobrecarga/);}
        app.progreso("ejercicios");expect(lee(app.$("#progBody"))).toContain("Subidas de la semana");
        for(const id of Object.keys(app.leer("rp_logs")).filter(id=>app.ev("EX")[id]).slice(0,12)){const h=app.w.fichaHTML(id,app.leer("rp_logs"));expect(h).not.toMatch(/1RM/);}}
      pon(app,F.dueno());expect(app.w.fichaHTML(PB,app.leer("rp_logs"))).toContain("La fuerza estimada es lo que podrías levantar una sola vez");app.reiniciarMemoria();app.sembrar({});});
    test("cuántos entrenos, cuántos de fuerza y cuántos a medias: una frase que no parece una suma, en el Calendario y en tu historial",app=>{
      const W=app.w,C=(n,f,m)=>W.cuentaEntrenos(n,f,m,x=>x).replace(/\u00a0/g," ");
      expect([C(13,9,6),C(9,9,1),C(1,1,1),C(4,0,0),C(3,1,0),C(0,0,0)]).toEqual(["13 entrenos, 9 de fuerza · 6 quedaron a medias","9 entrenos de fuerza · 1 quedó a medias","1 entreno de fuerza · 1 quedó a medias","4 entrenos","3 entrenos, 1 de fuerza","0 entrenos"]);
      pon(app,F.dueno());W.show("history");W.renderHistory();expect(lee(app.$("#histBody .calsum"))).toMatch(/^\S+: \d+ entrenos?( de fuerza|, \d+ de fuerza)?( · \d+ qued\S+ a medias)?( · \d+ actividad\S*)?$/);
      W.show("progress");app.progreso("resumen");expect(lee(app.$("#pgHistorial"))).toMatch(/\d+ entrenos( de fuerza|, \d+ de fuerza)/);app.reiniciarMemoria();app.sembrar({});});
    test("de a cuánto sube, y si falta quitar ejercicios: se pregunta y se contesta con las mismas palabras",async app=>{
      const D=F.dueno();delete D.rp_session;delete D.rp_inc;pon(app,D);app.w.openRoutine("gym_pierna");app.w.startRoutine("prensa_inclinada");app.abreMas();
      expect(app.texto("#incchip")).toBe("¿De a cuánto sube?");expect(app.$("#incpick").getAttribute("aria-label")).toBe("De a cuánto sube el peso");expect(app.texto("#incpick span")).toBe("De a cuánto sube, en kg");
      oye(app);app.w.setInc(5);expect(app.texto("#incchip")).toBe("Sube de a 5 kg");expect(app.texto("#toast")).toBe("Ahora sube de a 5 kg");
      oye(app);app.w.setInc(5);expect(app.texto("#incchip")).toBe("¿De a cuánto sube?");expect(app.texto("#toast")).toBe("Vuelve a subir como antes");await app.cierraMas();
      const n=app.w.ofertaVetos().length;app.w.show("settings");app.w.renderSettings();if(n)expect(txt(app.$("#setBody"))).toContain("¿Quitamos "+n+"?");expect(txt(app.$("#setBody"))).not.toContain("por decidir");app.reiniciarMemoria();app.sembrar({});});
    /* el segundo toque de uno doble caia en el − o el + que se acababa de abrir debajo, y cambiaba la dosis sin decir nada */
    test("en «Editar rutina», dos toques seguidos sobre un ejercicio lo abren y no le cambian nada (v59)",async app=>{
      const mal=[];let n=0;await aCada(app,[[390,844]],[100,130],async q=>{pon(app,F.dueno());oye(app);app.w.openEditor(E);
        const de=()=>JSON.stringify([app.leer("rp_rutinas"),app.leer("rp_prefs")]),toca=(x,y,d)=>{const el=app.doc.elementFromPoint(x,y);if(el)el.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,clientX:x,clientY:y,detail:d}));};
        for(let i=0;i<app.$$("#editor .edt").length;i++)for(const f of [.15,.5,.85]){oye(app);if(app.ev("edId"))app.w.edToca(app.ev("edId"));oye(app);
          const el=app.$$("#editor .edt")[i];el.scrollIntoView({block:"center"});const r=el.getBoundingClientRect(),x=r.left+r.width*f,y=r.top+r.height*f,a=de();toca(x,y,1);const id=app.ev("edId");toca(x,y,2);n++;
          if(de()!==a||app.$("#swapov").classList.contains("show")||app.ev("edId")!==id||!id)mal.push(q+" fila "+i+" a "+f+": "+(de()!==a?"cambia la dosis":"abre otra cosa o se cierra"));}});
      app.reiniciarMemoria();app.sembrar({});expect([n>20,mal]).toEqual([true,[]]);});
    test("dos toques seguidos en «Cerrar» cierran la hoja y no tocan el − o el + que queda debajo (v59)",async app=>{
      const mal=[];let sobre=0;await aCada(app,[[390,844]],[100],async()=>{pon(app,F.dueno());const h=()=>app.$("#swapov"),de=()=>JSON.stringify([app.leer("rp_rutinas"),app.leer("rp_prefs"),app.$("#editor").textContent]);
        for(const k of [E,T,P])for(const id of app.w.effList(k).filter(x=>app.ev("EX")[x].tag!=="calent").slice(1,4))for(const abre of [()=>app.w.openAlt(id),()=>app.w.openAddEx(k)])for(const n of [0,1]){
          /* el − o el + de la dosis, justo donde va a estar «Cerrar» */
          oye(app);app.w.openEditor(k,id,true);const b=()=>app.$$('#editor .ex[data-ex="'+id+'"] .eddosis .rep')[n];
          b().scrollIntoView({block:"end"});app.w.scrollBy(0,60);oye(app);abre();app.quieto();await app.espera(20);oye(app);
          const a=de(),c=h().querySelector(".ovpie .btn").getBoundingClientRect(),r=b().getBoundingClientRect(),x=r.left+r.width/2,y=Math.max(c.top+4,Math.min(c.bottom-4,r.top+r.height/2)),
            toca=d=>{const el=app.doc.elementFromPoint(x,y);if(el)el.dispatchEvent(new app.w.MouseEvent("click",{bubbles:true,cancelable:true,clientX:x,clientY:y,detail:d}));};
          toca(1);await app.hasta(()=>!h().classList.contains("show"),3000,"que cierre");app.quieto();await app.espera(5);
          if(b().contains(app.doc.elementFromPoint(x,y)))sobre++;toca(2);if(de()!==a)mal.push(k+" "+id+" "+n);}});
      app.reiniciarMemoria();app.sembrar({});expect([sobre>5,mal]).toEqual([true,[]]);});
    /* se cerraba a media lista y la siguiente salia desplazada: sin titulo y sin «pasarlo a otro dia» */
    test("una hoja se abre siempre por arriba, aunque la anterior se cerrara a media lista (v59)",async app=>{
      const mal=[];await aCada(app,[[320,480]],[130],async()=>{pon(app,F.dueno());app.w.show("home");app.w.renderHome();
        for(const [o,b,abre] of [["planov","planBody",()=>app.w.openHoy()],["swapov","swapBody",()=>app.w.openAddEx(E)]]){
          const q=()=>[app.$("#"+b),app.$("#"+b).closest(".ovcard")];abre();await app.espera(30);q().forEach(x=>{x.scrollTop=400;});const y=Math.max(...q().map(x=>x.scrollTop));if(y<60)mal.push(o+" no se desplaza: "+y);
          app.w.history.back();await app.hasta(()=>!app.$("#"+o).classList.contains("show"),3000,"que cierre "+o);abre();await app.espera(30);
          q().forEach(x=>{if(x.scrollTop)mal.push(o+" abre a "+x.scrollTop+" px");});app.w.history.back();await app.hasta(()=>!app.$("#"+o).classList.contains("show"),3000,"que cierre "+o);}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
    test("la tarjeta de hoy dice cuánto dura, lo mismo que la lista de rutinas, y no crece",async app=>{
      const mal=[];await aCada(app,[[320,640],[390,844],[1440,900]],[100,130,200],async (q,w,pc)=>{for(const [D,k] of [[F.dueno,E],[F.madre,A]]){const d=D();delete d.rp_session;d.rp_history=[];d.rp_checks={};d.rp_plan=[k,k,k,k,k,k,k];pon(app,d);app.w.show("home");app.w.renderHome();
        const c=app.$("#todayCard .kick"),m=app.w.estMinutes(k);if(lee(c)!=="Hoy · unos "+m+" min")mal.push(q+k+": «"+lee(c)+"»");if(pc<200&&lineas(app,c)>1)mal.push(q+k+" en "+lineas(app,c)+" lineas");
        if(app.doc.documentElement.scrollWidth>app.doc.documentElement.clientWidth)mal.push(q+k+" desborda");}});
      app.reiniciarMemoria();app.sembrar({});expect(mal).toEqual([]);});
  });
})();
