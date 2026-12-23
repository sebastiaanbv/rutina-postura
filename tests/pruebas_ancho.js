/* HU-130: «que sí se vea bien en pantalla completa». El muñeco de los músculos, tan grande como el
   sitio deje, y las pantallas de 1000 px o más: qué se pone en el ancho que sobraba, y que por
   debajo no cambia nada. */
(function(){
  const F=Fixtures,T="gym_tiron",P="gym_pierna",GA="gato_camello_pie",JA="jalon_pecho";
  const siembra=(app,D)=>{app.reiniciarMemoria();const d=typeof D==="function"?D():D;delete d.rp_session;app.sembrar(d);app.w.mergeCustom();return d;};
  const aTam=async(app,tam,fn)=>{const fr=app.frame.style,w0=fr.width,h0=fr.height,R=app.doc.documentElement,z=R.style.fontSize;
    try{for(const [w,h,pc] of tam){fr.width=w+"px";fr.height=h+"px";R.style.fontSize=(pc||100)+"%";await app.espera(80);await fn(w+"x"+h+(pc?" al "+pc+" %":"")+": ",w,h);}}
    finally{fr.width=w0;fr.height=h0;R.style.fontSize=z;await app.espera(80);}};
  const caja=e=>e.getBoundingClientRect(),
    /* lo que mide el cuerpo pintado, no su caja: la silueta es el primer <use> */
    dibujado=(app,sel)=>{const u=app.$$(sel).filter(e=>e.getClientRects().length).map(e=>e.querySelector("use")).filter(Boolean)[0];return u?caja(u):{width:0,height:0};},
    aLaVista=(app,e)=>{const r=caja(e);return r.height>0&&r.top>=-1&&r.bottom<=app.w.innerHeight+1;};

  /* ---------- 1. el muñeco ---------- */
  escenario("Ancho (HU-130) · el muñeco, grande",F.sinDibujo(F.vacio),()=>{
    test.pintado("en «Cómo se hace» el cuerpo mide 140 px o más en el teléfono, sin quitarle alto a la figura, y en grande salen los dos lados",async app=>{
      const w=app.w,mal=[];for(const id of [JA,"prensa_inclinada","vuelos_posteriores_ligeros"])await w.figuraLista(w.figuraDe(id));
      await aTam(app,[[390,844],[360,740,130],[820,1180],[1440,900]],async(q,an)=>{for(const [k,id] of [[T,JA],[P,"prensa_inclinada"],[T,"vuelos_posteriores_ligeros"]]){siembra(app,F.dueno);w.openRoutine(k);w.startRoutine(id);w.openMas("como");await app.espera(60);
        const m=dibujado(app,"#masBody .gmap svg"),f=caja(app.$("#masBody .gfig svg")),g=caja(app.$("#masBody .gdiag"));
        if(m.height<(an<700?140:190))mal.push(q+id+": el cuerpo mide "+Math.round(m.height));if(f.height<(an<700?115:190))mal.push(q+id+": la figura mide "+Math.round(f.height));
        const n=app.$$("#masBody .gmap svg").filter(e=>e.getClientRects().length).map(e=>e.querySelectorAll("use.mpiel").length).join();if(n!==(an<700?"1":"2"))mal.push(q+id+": cuerpos "+n);
        app.$$("#masBody .gmap,#masBody .gfig,#masBody .ginfo").forEach(e=>{const r=caja(e);if(r.right>g.right+.5||r.bottom>g.bottom+.5||r.top<g.top-.5)mal.push(q+id+": se sale "+e.className);});
        await app.cierraMas();}});
      siembra(app,{});expect(mal).toEqual([]);});
    test.pintado("sin dibujo, el muñeco crece junto a los pasos sin que la letra encoja ni se escape un control",async app=>{
      const w=app.w,mal=[];await aTam(app,[[390,844],[412,915],[360,740,130],[360,640],[320,568]],async(q,an,al)=>{siembra(app,F.dueno);w.openRoutine(T);w.startRoutine(GA);await app.espera(60);
        const h=dibujado(app,"#guided .gpb .gvf svg").height,li=app.$$("#guided .gpt li"),b=app.$("#guided .gbtn"),t=caja(app.$("#guided .target"));
        if(!li.every(x=>x.getClientRects().length))mal.push(q+"falta un paso");if(!aLaVista(app,b)||t.bottom>caja(b).top+1)mal.push(q+"un control queda fuera");
        if(al>800&&!(h>=205))mal.push(q+"el cuerpo mide "+Math.round(h));if(al>800&&!app.$("#guided .gpt.g2"))mal.push(q+"la letra encogió");
        const o=app.$("#guided .gpt"),m=caja(app.$("#guided .gpb .gvf"));if(m.width&&m.right>caja(o).left+.5)mal.push(q+"el cuerpo pisa los pasos");});
      siembra(app,{});expect(mal).toEqual([]);});
  });

  /* ---------- 2. las pantallas ---------- */
  const E="gym_empuje",PB="press_banca_db",A="salud_fuerza_a";
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"",ve=e=>!!e&&e.getClientRects().length>0,pon=(app,f,x)=>siembra(app,()=>Object.assign(f(),x)),
    dow=()=>(new Date().getDay()+6)%7,plan=(...l)=>{const p=[null,null,null,null,null,null,null];l.forEach(([d,k])=>{p[(dow()+d)%7]=k;});return p;},
    inicio=async app=>{app.$('#nav .tab[data-v="home"]').click();app.quieto();await app.espera(60);},cal=async app=>{app.$('#nav .tab[data-v="history"]').click();app.quieto();await app.espera(60);},
    desborda=app=>app.doc.documentElement.scrollWidth-app.w.innerWidth,GR=[[1024,768],[1280,800],[1440,900],[1920,1080]];
  escenario("Ancho (HU-130) · Inicio",F.vacio,()=>{
    test.pintado("desde 1000 px sale al lado lo de hoy: qué se trabaja y cada ejercicio, en su orden; por debajo ni se pinta",async app=>{
      const w=app.w,mal=[];await aTam(app,[[390,844],[820,1180],[999,800]].concat(GR),async(q,an)=>{pon(app,F.dueno,{rp_history:[],rp_plan:plan([0,E])});await inicio(app);
        const l=app.$("#homeLado"),c=s=>caja(app.$(s));if(an<1000){if(ve(l)||l.children.length)mal.push(q+"se pinta");if(c("#home").width>1040.5)mal.push(q+"mide "+c("#home").width);return;}
        const b=app.$$("#homeLado .hlf"),h=c("#homeLado .hlq"),e=c("#homeLado .hle"),r=c("#routines"),t=c("#todayCard"),s=c("#home .hlado");
        expect([q,b.map(x=>x.dataset.ex)]).toEqual([q,w.effList(E)]);expect(b.map(x=>txt(x.querySelector(".nm")))).toEqual(w.effList(E).map(id=>app.ev("EX")[id].name));
        if(b.some(x=>caja(x).height<44||!x.querySelector(".diag").firstElementChild))mal.push(q+"una fila sin dibujo o baja");
        if(dibujado(app,"#homeLado .hlm svg").height<170)mal.push(q+"el cuerpo mide "+Math.round(dibujado(app,"#homeLado .hlm svg").height));
        if(an<1200?!(h.left>=t.right&&h.top>=s.bottom):!(s.left>=t.right&&h.left>=s.right&&Math.abs(h.top-s.top)<24))mal.push(q+"no va en su columna: "+[h.left,h.top,s.right,s.bottom]);
        /* la lista llena lo de abajo sin pisar nada ni dejar un hueco encima */
        [t,s,h,r].forEach((x,i)=>{if(e.left<x.right-1&&x.left<e.right-1&&e.top<x.bottom-1&&x.top<e.bottom-1)mal.push(q+"la lista pisa "+i);});if(e.top-Math.max(h.bottom,an<1200?r.bottom:s.bottom)>40)mal.push(q+"hueco sobre la lista");
        if(an>1200&&e.width<c("#home").width*.6)mal.push(q+"la lista mide "+e.width);
        if(an>1200&&c("#home").width<Math.min(an-160,1300))mal.push(q+"solo usa "+c("#home").width);if(desborda(app)>0)mal.push(q+"se sale "+desborda(app));});
      expect(mal).toEqual([]);siembra(app,{});});
    test.pintado("un ejercicio abre su rutina; con el día hecho o de descanso es lo próximo, con su fecha; y sin nada puesto no queda el hueco",async app=>{
      const w=app.w;await aTam(app,[[1440,900]],async()=>{
        pon(app,F.dueno,{rp_history:[],rp_plan:plan([0,E])});await inicio(app);expect(txt(app.$("#homeLado h2"))).toBe("Lo de hoy");app.$$("#homeLado .hlf")[2].click();await app.espera(60);
        expect([app.$("#routine").classList.contains("active"),app.ev("curRoutine")]).toEqual([true,E]);
        pon(app,F.dueno,{rp_history:[],rp_plan:plan([0,"rest"],[1,"rest"],[2,P])});await inicio(app);
        expect(txt(app.$("#homeLado h2"))).toBe("Lo próximo");expect(txt(app.$("#homeLado .hlt"))).toContain(w.mayus(w.diaLargo(w.masDias(w.today(),2))));expect(app.$$("#homeLado .hlf").map(x=>x.dataset.ex)).toEqual(w.effList(P));
        /* elegir otra solo para hoy cambia la tarjeta, y esto con ella */
        w.openHoy();w.setHoy(T);app.quieto();expect([txt(app.$("#homeLado h2")),app.$$("#homeLado .hlf").map(x=>x.dataset.ex)]).toEqual(["Lo de hoy",w.effList(T)]);await app.hasta(()=>!app.$("#planov.show"),3000,"que se cierre la hoja");
        pon(app,F.dueno,{rp_history:[],rp_plan:plan([0,"rest"])});await inicio(app);expect(app.$("#homeLado").children).toHaveLength(0);
        expect(caja(app.$("#home .hlado")).right).toBeGreaterThan(caja(app.$("#home")).right-40);});
      siembra(app,{});});
    test.pintado("lo que ya se hizo hoy lleva su visto, para el ojo y para el lector, y al cambiar el ancho de la ventana aparece y se va",async app=>{
      const w=app.w,fr=app.frame.style,w0=fr.width,h0=fr.height;try{fr.width="1440px";fr.height="900px";await app.espera(80);
        pon(app,F.dueno,{rp_history:[],rp_plan:plan([0,E])});w.openRoutine(E);w.startRoutine(PB);app.ev("curW=20;curReps=10;serieAbierta=true;sordoT=-Infinity");w.logSet();app.quieto();w.clearTimer();await inicio(app);
        expect(txt(app.$("#homeLado h2"))).toBe("Lo de hoy");const v=app.$$("#homeLado .hlf").filter(x=>x.querySelector(".hlv")).map(x=>x.dataset.ex);expect(v).toEqual(w.hechosVista(E));
        app.$$("#homeLado .hlv").forEach(x=>expect([x.getAttribute("role"),x.getAttribute("aria-label")]).toEqual(["img","Hecho"]));
        fr.width="900px";await app.hasta(()=>!app.$("#homeLado").children.length,3000,"que se vaya lo de hoy");expect(app.$("#homeLado").children).toHaveLength(0);fr.width="1300px";await app.hasta(()=>app.$("#homeLado").children.length,3000,"que vuelva lo de hoy");expect(app.$$("#homeLado .hlf").length).toBeGreaterThan(3);}
      finally{fr.width=w0;fr.height=h0;await app.espera(80);siembra(app,{});}});
  });
  escenario("Ancho (HU-130) · Calendario y rutina",F.vacio,()=>{
    test.pintado("el mes dice el nombre de lo hecho y de lo que toca; por debajo de 1000 px, los puntos de siempre",async app=>{
      const w=app.w,mal=[];await aTam(app,[[390,844],[999,800]].concat(GR),async(q,an)=>{pon(app,F.dueno,{rp_plan:plan([0,"rest"],[1,P])});await cal(app);
        const n=app.$$("#histBody .calcell .cn");if(an<1000){if(n.length||app.$("#calSem"))mal.push(q+"se pinta de más");if(!app.$$("#histBody .calcell .dots").some(ve))mal.push(q+"sin puntos");return;}
        const hechas=app.$$("#histBody .calcell.has");expect(hechas.length).toBeGreaterThan(0);hechas.forEach(c=>{if(!ve(c.querySelector(".cn:not(.toca)")))mal.push(q+c.getAttribute("aria-label")+": sin nombre");});
        const m=w.masDias(w.today(),1);if(m.slice(0,7)===w.today().slice(0,7)){const c=app.$('#histBody .calcell[onclick*="'+m+'"]');expect([q,txt(c.querySelector(".cn.toca"))]).toEqual([q,w.planShort(P)]);expect(c.getAttribute("aria-label")).toContain("toca "+w.planShort(P));}
        const c=app.$$("#histBody .calcell:not(.empty)").map(caja);if(c.some(r=>r.height<72))mal.push(q+"celdas de "+Math.round(c[0].height));
        app.$$("#histBody .calcell").forEach(x=>{const r=caja(x);x.querySelectorAll(".cn").forEach(y=>{const t=caja(y);if(t.right>r.right+.5||t.bottom>r.bottom+.5)mal.push(q+"«"+txt(y)+"» se sale de su día");});});
        const mes=caja(app.$("#histBody .cal")),dia=caja(app.$("#calDay"));if(!(dia.left>=mes.right&&mes.width>dia.width*1.3))mal.push(q+"mes "+mes.width+", día "+dia.width);if(desborda(app)>0)mal.push(q+"se sale "+desborda(app));});
      expect(mal).toEqual([]);siembra(app,{});});
    test.pintado("con el entreno de hoy sin cerrar, el día no sale vacío; y al cruzar los 1000 px el Calendario se repinta",async app=>{
      const d=F.dueno(),h=F.fecha(0);app.reiniciarMemoria();app.sembrar(Object.assign({},d,{rp_plan:[null,null,null,null,null,null,null],rp_semana:{},rp_session:{v:1,key:P,date:h,startedAt:Date.now()-6e5,lastAt:Date.now(),stepi:3,src:"guided",log:{prensa_inclinada:[{w:100,reps:8,t:Date.now()}]}}}));app.w.mergeCustom();
      app.w.show("history");app.w.calPick(h);const q=()=>app.$$("#histBody .calcell.sel .cn").map(e=>e.textContent).join();
      await aTam(app,[[1440,900]],async()=>{app.w.renderHistory();expect([q(),/Pierna/.test(app.$('#calSem [data-d="'+h+'"]').textContent),/Pierna/.test(app.$("#histBody .calcell.sel").getAttribute("aria-label"))]).toEqual(["Pierna",true,true]);});
      app.w.renderHistory();expect(app.$("#calSem")).toBe(null);
      await aTam(app,[[1100,800]],async()=>{await app.hasta(()=>app.$("#calSem"),2000,"la semana al ensanchar");});await app.hasta(()=>!app.$("#calSem"),2000,"sin ella al estrechar");siembra(app,{});});
    test.pintado("y bajo el día elegido, su semana: de lunes a domingo, lo hecho y lo que toca; tocar uno lo elige",async app=>{
      const w=app.w;await aTam(app,[[1440,900]],async()=>{pon(app,F.dueno,{rp_plan:plan([0,"rest"],[1,P])});await cal(app);
        const b=()=>app.$$("#calSem button"),lun=w.masDias(w.today(),-dow());expect(b()).toHaveLength(7);expect(b().map(x=>x.dataset.d)).toEqual([0,1,2,3,4,5,6].map(i=>w.masDias(lun,i)));
        expect(b().filter(x=>x.getAttribute("aria-pressed")==="true").map(x=>x.dataset.d)).toEqual([w.today()]);b().forEach(x=>expect(caja(x).height).toBeGreaterThan(43));
        const ayer=w.masDias(w.today(),-7);app.w.calPick(ayer);expect(b().map(x=>x.dataset.d)).toContain(ayer);const o=b()[2],d=o.dataset.d;o.focus();o.click();
        expect([app.ev("calSel"),app.doc.activeElement.dataset.d]).toEqual([d,d]);const man=b().find(x=>x.dataset.d===w.masDias(w.today(),1));if(man)expect(man.getAttribute("aria-label")).toBe(w.mayus(w.diaLargo(man.dataset.d))+": toca "+w.planShort(P));});
      siembra(app,{});});
    test.pintado("la rutina reparte sus bloques en tres columnas desde 1300 px, enteros",async app=>{
      await aTam(app,[[1024,768],[1440,900],[1920,1080]],async(q,an)=>{siembra(app,F.dueno);app.w.openRoutine(E);app.quieto();const g=app.$$("#routine .exgroup"),x=new Set(g.map(e=>Math.round(caja(e).left)));
        expect([q,x.size]).toEqual([q,an<1300?2:Math.min(3,g.length)]);g.forEach(e=>expect(e.getClientRects()).toHaveLength(1));expect([q,desborda(app)<=0]).toEqual([q,true]);});siembra(app,{});});
  });
  escenario("Ancho (HU-130) · con la letra grande",F.vacio,()=>{
    test.pintado("de 1000 a 1920 px y hasta el 200 %, nada se sale de lado ni se monta, para quien entrena masa y para quien cuida la salud",async app=>{
      const w=app.w,mal=[];await aTam(app,[[1000,768,130],[1024,768,200],[1200,800,130],[1300,800,200],[1440,900,200],[1920,1080,200]],async q=>{for(const D of [F.dueno,F.madre]){siembra(app,D);
        for(const v of ["home","history","progress","rutina","descanso"]){
          if(v==="rutina")w.openRoutine(D===F.dueno?E:A);else if(v==="descanso"){w.startRoutine();app.quieto();w.renderRest(90);}else app.$('#nav .tab[data-v="'+v+'"]').click();
          app.quieto();await app.espera(40);if(desborda(app)>0)mal.push(q+v+" se sale "+desborda(app));
          const hijos=v==="home"?app.$$("#todayCard,#home .hlado,.hlq,.hle,#routines"):v==="history"?app.$$("#histBody .cal,#calDay"):v==="descanso"?app.$$("#guided .gsig,#guided .gctl,#guided .gpie"):[],c=hijos.filter(ve).map(caja);
          c.forEach((x,i)=>c.forEach((y,j)=>{if(i<j&&x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)mal.push(q+v+": "+i+" pisa "+j);}));
          app.$$(".hlf,.csl button").filter(ve).forEach(e=>{if(e.scrollWidth>e.clientWidth+1)mal.push(q+v+": «"+txt(e).slice(0,30)+"» no cabe");});}
        w.clearTimer();}});
      expect(mal).toEqual([]);siembra(app,{});});
  });
  escenario("Ancho (HU-130) · la guía",F.sinDibujo(F.vacio),()=>{
    const abre=(app,D,k,id)=>{siembra(app,D);app.w.openRoutine(k);app.w.startRoutine(id);app.quieto();},
      /* el mayor hueco de la columna de la derecha, entre lo que se ve */
      hueco=app=>{const x=app.w.innerWidth/2,l=app.$$("#guided .gcab,#guided .glado,#guided .gctl,#guided .gacts,#guided .gpie").filter(e=>ve(e)&&caja(e).left>=x-8&&caja(e).height>1).map(caja).sort((a,b)=>a.top-b.top);let m=0;l.forEach((r,i)=>{if(i)m=Math.max(m,r.top-l[i-1].bottom);});return Math.round(m);};
    test.pintado("entre el nombre y los controles van los músculos y los pasos, sin hueco, sin desplazar y sin tapar nada; por debajo de 1000 px, no",async app=>{
      const w=app.w,mal=[];await w.figuraLista(w.figuraDe(PB));
      await aTam(app,[[390,844],[820,1180],[999,700],[1024,768],[1280,800],[1440,900],[1920,1080],[1440,900,130],[1920,1080,130]],async(q,an,al)=>{for(const [D,k,id] of [[F.dueno,E,PB],[F.dueno,T,"vuelos_posteriores_ligeros"],[F.dueno,T,GA],[F.madre,A,null]]){
          abre(app,D,k,id||undefined);await app.espera(60);const s=app.ev("steps[stepi]"),l=app.$("#guided .glado"),que=q+s.id+": ";if(an<1000){if(l)mal.push(que+"se pinta");continue;}
          if(app.doc.documentElement.scrollHeight>al+1)mal.push(que+"se desplaza "+(app.doc.documentElement.scrollHeight-al));if(desborda(app)>0)mal.push(que+"se sale");
          const f=caja(app.$("#guided .stage>.gver")),c=caja(app.$("#guided .gctl"));if(f.right>c.left)mal.push(que+"la figura no va al lado");if(an>1200&&f.height<al*.6)mal.push(que+"la caja de la figura mide "+f.height);
          if(q.indexOf("130")<0&&al>=800){if(!ve(l)){mal.push(que+"sin lo del lado");continue;}if(hueco(app)>40)mal.push(que+"hueco de "+hueco(app));
            const li=[...l.querySelectorAll("li")];if(li.length!==s.steps.length||!li.every(ve))mal.push(que+"faltan pasos");}
          /* si no caben ni solos (1024 x 768 con la letra ancha), se callan: su sitio queda, sin verse, y siguen en «Cómo se hace» */
          if(!ve(l)||w.getComputedStyle(l).visibility==="hidden"){if(!app.$$("#guided .gpasos li").some(ve)&&!app.w.figuraDe(s.id))mal.push(que+"sin pasos en ninguna parte");continue;}
          const r=caja(l),mm=l.querySelector(".glm"),pp=caja(l.querySelector(".glp"));if(ve(mm)){const v=caja([...mm.querySelectorAll("svg")].find(ve)),x=caja(mm);if(v.left<x.left||v.right>x.right||x.right>pp.left)mal.push(que+"el cuerpo se sale de su caja");if(v.height<80)mal.push(que+"cuerpo de "+Math.round(v.height));}
          l.querySelectorAll("li,svg,.gvv").forEach(e=>{if(ve(e)&&(caja(e).bottom>r.bottom+1||caja(e).right>r.right+1))mal.push(que+"se corta "+(e.id||e.tagName));});}});
      expect(mal).toEqual([]);siembra(app,{});});
    test.pintado("de una serie a otra nada cambia de sitio, y al estrechar la ventana lo del lado se va sin perder lo puesto",async app=>{
      const w=app.w;await aTam(app,[[1440,900]],async()=>{abre(app,F.dueno,E,PB);await app.espera(60);const mide=()=>[".gver",".glado",".logrow",".gpie"].map(x=>{const r=caja(app.$("#guided "+x));return [Math.round(r.top),Math.round(r.height)].join();}),a=mide();
        app.ev("curW=20;curReps=10;serieAbierta=true;sordoT=-Infinity");w.logSet();app.quieto();w.skipRest();app.quieto();await app.espera(60);expect(app.ev("steps[stepi].setNo")).toBe(2);expect(mide()).toEqual(a);
        w.adjR(1);const v=app.ev("curReps");app.frame.style.width="900px";await app.hasta(()=>!app.$("#guided .glado"),3000,"que se vaya lo del lado");expect(app.$("#guided .glado")).toBe(null);expect(app.ev("curReps")).toBe(v);
        app.frame.style.width="1440px";await app.hasta(()=>app.$("#guided .glado"),3000,"que vuelva lo del lado");expect(ve(app.$("#guided .glado"))).toBe(true);});
      siembra(app,{});});
    test.pintado("sin dibujo, el cuerpo grande a la izquierda por los dos lados y los pasos a la derecha; al estrechar vuelven juntos",async app=>{
      await aTam(app,[[1440,900]],async()=>{abre(app,F.dueno,T,GA);await app.espera(60);const n=app.ev("steps[stepi].steps").length;
        expect([app.$$("#guided .gver li").length,app.$$("#guided .glado li").length,app.$$("#guided .glado svg.mapa").length]).toEqual([0,n,0]);expect(dibujado(app,"#guided .gver svg").height).toBeGreaterThan(450);
        app.frame.style.width="900px";await app.hasta(()=>!app.$("#guided .glado"),3000,"que se vaya lo del lado");expect([app.$$("#guided .gver li").length,!!app.$("#guided .glado")]).toEqual([n,false]);});
      siembra(app,{});});
  });
})();
